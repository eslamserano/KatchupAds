# KatchupAds — دفتر إعلانات كاتشب

تطبيق أندرويد لدفتر الإعلانات: الإعلانات والميزانيات والأرباح، أرصدة العملاء، مديونية ميتا، ورسوم التحويل.
مبني بـ [Capacitor](https://capacitorjs.com) (صفحة الويب جوه تطبيق أندرويد)، والبيانات على **Firebase Firestore** فبتتزامن بين كل أجهزتك وبتشتغل أوفلاين.

## الإعداد (مرة واحدة)

### 1. مشروع Firebase
1. ادخل [console.firebase.google.com](https://console.firebase.google.com) واعمل مشروع جديد (الخطة المجانية Spark كفاية).
2. **Build → Authentication → Get started → Sign-in method** وفعّل **Email/Password**.
3. **Build → Firestore Database → Create database** (اختار أقرب منطقة، مثلاً `eur3`).
4. في تاب **Rules** بتاع Firestore، الصق محتوى ملف [`firestore.rules`](firestore.rules) واضغط **Publish**.
   القواعد دي بتخلي كل حساب يشوف بياناته هو بس.
5. **Project settings ⚙ → General → Your apps → أيقونة الويب `</>`**، سجل تطبيق ويب، وانسخ قيم `firebaseConfig`.
6. حط القيم دي في [`www/firebase-config.js`](www/firebase-config.js).
   (القيم دي مش سرية، عادي تتحط في الريبو. الحماية من قواعد Firestore.)

### 2. نزّل الـ APK
مع كل push على `main`، الـ GitHub Action [`Build Android APK`](.github/workflows/android.yml) بتبني التطبيق:
- **Actions → آخر run → Artifacts → `katchup-ads-apk`** نزّله وفك الضغط وسطّب `katchup-ads.apk` على الموبايل
  (هتحتاج توافق على "تثبيت من مصادر غير معروفة").
- أو أسهل: آخر نسخة دايماً على الرابط ده، افتحه من الموبايل:
  **https://github.com/eslamserano/KatchupAds/releases/latest/download/katchup-ads.apk**

### 3. أول تشغيل ونقل البيانات القديمة
1. افتح التطبيق ← **حساب جديد** بإيميلك وباسورد.
2. روح تاب **الإعدادات ← نسخة احتياطية ← استيراد ملف** واختار ملف `katchup-backup-from-claude.json` (ملف بياناتك القديمة من claude.ai).
   ⚠️ **ماتحطش ملف البيانات ده في الريبو** — الريبو public.

## التطوير على الكمبيوتر
```bash
npm install
npm run serve        # يفتح التطبيق في المتصفح على http://localhost:8080
npm run sync         # ينسخ www لمشروع الأندرويد
npx cap open android # يفتحه في Android Studio
```

## هيكل المشروع
| الملف | الوظيفة |
|---|---|
| `www/index.html` | التطبيق كله (الواجهة والحسابات) |
| `www/store.js` | الربط بـ Firebase (تسجيل الدخول، البيانات، الاستيراد والتصدير) |
| `www/firebase-config.js` | إعدادات مشروع Firebase بتاعك |
| `firestore.rules` | قواعد حماية البيانات |
| `android/` | مشروع أندرويد (Capacitor) |
| `.github/workflows/android.yml` | بناء الـ APK أوتوماتيك |
