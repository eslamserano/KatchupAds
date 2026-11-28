// Copies the Firebase browser bundles into www/vendor so the app works without a CDN.
const fs = require("fs"), path = require("path");
const out = path.join(__dirname, "..", "www", "vendor");
fs.mkdirSync(out, { recursive: true });
for (const f of ["firebase-app-compat.js", "firebase-auth-compat.js", "firebase-firestore-compat.js"]) {
  const dir = path.join(__dirname, "..", "node_modules", "firebase");
  fs.writeFileSync(path.join(out, f), fs.readFileSync(path.join(dir, f), "utf8").replace(/\/\/# sourceMappingURL=.*$/m, ""));
}
console.log("vendor ready:", fs.readdirSync(out).join(", "));
