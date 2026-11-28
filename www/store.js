/* Firebase backend for the ads ledger.
 * Exposes window.KA with the same db API shape the page used on claude.ai:
 *   db.collection(name).onSnapshot/add/doc(id).set/update/delete, db.doc("config/fees")
 * Every user's data lives under users/{uid}/... so accounts never see each other's data. */
(function () {
  const cfg = window.FIREBASE_CONFIG || {};
  const configured = !!(cfg.apiKey && cfg.projectId);
  let auth = null, fs = null;
  if (configured) {
    firebase.initializeApp(cfg);
    auth = firebase.auth();
    fs = firebase.firestore();
    // Android WebView often can't keep Firestore's default streaming connection open
    // (stays "offline" forever); long polling works everywhere.
    fs.settings({ experimentalForceLongPolling: true, experimentalAutoDetectLongPolling: false, merge: true });
    // Offline cache: the app keeps working without internet and syncs later.
    fs.enablePersistence({ synchronizeTabs: true }).catch(() => {});
  }

  function userDb(uid) {
    const root = fs.collection("users").doc(uid);
    return {
      collection: (name) => root.collection(name),
      doc: (path) => { const [c, d] = path.split("/"); return root.collection(c).doc(d); },
    };
  }

  async function importBackup(data) {
    if (!data || typeof data !== "object") throw new Error("bad file");
    const uid = auth.currentUser.uid, db = userDb(uid);
    const writes = [];
    for (const col of ["ads", "deposits", "metaDebts"]) {
      const items = data[col] || {};
      const entries = Array.isArray(items) ? items.map((x) => [x.id, x]) : Object.entries(items);
      for (const [id, doc] of entries) {
        if (!id || !doc || typeof doc !== "object") continue;
        const { id: _drop, ...rest } = doc;
        writes.push([db.collection(col).doc(String(id)), rest]);
      }
    }
    const fees = data.config && data.config.fees;
    if (fees && (fees.client || fees.meta || fees.fawry)) writes.push([db.doc("config/fees"), fees]);
    for (let i = 0; i < writes.length; i += 400) {
      const b = fs.batch();
      writes.slice(i, i + 400).forEach(([ref, d]) => b.set(ref, d, { merge: true }));
      await b.commit();
    }
    return writes.length;
  }

  // Save/share a file: native share sheet inside the Android app, normal download in a browser.
  async function saveFile(name, text, mime) {
    const P = window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform() && window.Capacitor.Plugins;
    if (P && P.Filesystem && P.Share) {
      const r = await P.Filesystem.writeFile({ path: name, data: text, directory: "CACHE", encoding: "utf8" });
      await P.Share.share({ title: name, files: [r.uri] });
      return;
    }
    const url = URL.createObjectURL(new Blob([text], { type: mime }));
    const a = Object.assign(document.createElement("a"), { href: url, download: name });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  window.KA = {
    configured,
    db: userDb,
    onAuth(cb) {
      if (!configured) {
        cb(null);
        const e = document.getElementById("lErr");
        if (e) e.textContent = "لسه محطتش إعدادات Firebase في ملف www/firebase-config.js";
        return;
      }
      auth.onAuthStateChanged(cb);
    },
    signIn: (e, p) => auth.signInWithEmailAndPassword(e, p),
    signUp: (e, p) => auth.createUserWithEmailAndPassword(e, p),
    reset: (e) => auth.sendPasswordResetEmail(e),
    signOut: () => auth.signOut(),
    importBackup,
    saveFile,
  };
})();
