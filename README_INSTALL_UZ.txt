ZAX AI OFFICE V2.1 — WINDOWS VA ANDROID
======================================
Bu paket V2 manba kodini saqlaydi: CEO, 10 AI xodim, chatlar,
loyihalar, vazifalar, AUTO WORK, Telegram hisobotlari.

1. WINDOWS: alohida berilgan ZAX_AI_OFFICE_Windows_x64.exe
   ------------------------------------------------------
   - Eski ZAX serverini CMD oynasida Ctrl+C bilan to'xtating.
   - EXE faylni oching. Windows x64 va Node.js 22.12+ kerak.
   - Birinchi ochilishda loyiha %LOCALAPPDATA%\ZAX AI OFFICE\V2.1
     papkasiga joylanadi. Npm paketlari internetdan yuklanadi.
   - Notepad oynasida GEMINI_API_KEY= qatoriga kalitingizni kiriting.
     Model qatorini avval o'zgartirmang. Ctrl+S, oynani yoping va
     qora CMD oynasida Enter bosing.
   - Brauzer avtomatik ochiladi. CMD ochiq qolishi shart.
   - Keyingi safar shu EXE ni ochish kifoya. Eski papka o'chirilmaydi.
   - API sozlamalarini keyin yuqoridagi papkaning .env.local faylida
     o'zgartirish mumkin. Kalitni hech kimga bermang.
   - EXE oddiy o'rnatish/ishga tushirish vositasi, mustaqil desktop
     installer emas; Node va birinchi o'rnatishda internet kerak.
   - EXE imzolanmagan; Windows SmartScreen ogohlantirishi mumkin.
     Himoyani o'chirmang. Istasangiz, manba kodidan yig'ing.

2. WINDOWS: mustaqil o'rnatuvchi EXE yig'ish
   ----------------------------------------
   - Ushbu BUILD_KIT ZIP ni alohida papkaga oching.
   - Node.js 22.12+ va internet kerak.
   - BUILD_WINDOWS.bat faylini oching. U React va Electron dasturini
     yig'adi. Muvaffaqiyatli yakunda desktop\release ichida
     ZAX_AI_OFFICE_Setup_2.1.0.exe chiqishi kerak.
   - O'rnatuvchi yig'ilsa, tayyor dasturga Node.js alohida kerak emas.
   - Desktop dasturida ZAX AI OFFICE menyusi > API / Telegram
     sozlamalari, kalitni saqlash, so'ng shu menyudan qayta ishga tushirish.
   - Eski ZAX CMD serveri 5173 portini band qilmasin.

3. ANDROID: APK yig'ish
   --------------------
   - Tayyor APK ushbu arxivga kiritilmagan. Android SDK mavjud bo'lmagani
     sababli bu yerda kompilyatsiya qilinmadi.
   - Eng oson yo'l: GitHub Actions (4-bo'lim).
   - Mahalliy yo'l: Node.js 22.12+, JDK 17, Gradle 8.9 va Android SDK 35
     (ANDROID_HOME/PATH sozlangan, litsenziyalari qabul qilingan) kerak.
   - BUILD_ANDROID.bat ni ishga tushiring. Yig'ish muvaffaqiyatli bo'lsa,
     loyiha ildizida ZAX_AI_OFFICE.apk chiqadi.
   - APK ni Android telefonga yuboring va o'rnating. Bu debug imzolangan
     sinov APK, Play Store uchun release emas. Faqat o'zingiz yig'gan
     ishonchli APK ni o'rnating. Qayta yig'ishda imzo o'zgarishi mumkin;
     yangilashdan oldin ma'lumotlarni zaxiralang.
   - Ilova ochilgach tepadagi AI / Telegram sozlamalari tugmasidan Gemini
     kaliti va ixtiyoriy Telegram ma'lumotlarini kiriting. Ulanishni
     tekshiring. Android kalitlari Keystore bilan shifrlanadigan qurilma
     sozlamasida saqlanishi uchun kod yozilgan. APK ichida kalit yo'q.
   - Windows kompyuteri ishlab turishi shart emas, ammo Gemini uchun
     telefonda internet kerak. Android ilovasi hali qurilmada sinovdan o'tmagan.

4. GITHUB ACTIONS ORQALI IKKALA INSTALLERNI YIG'ISH
   ------------------------------------------------
   - Yangi PRIVATE GitHub repository oching (eski loyihani almashtirmang).
   - ZIP ichidagi ZAXAAIOFFICE-main papkasining ICHIDAGI fayllarni,
     shu jumladan .github/workflows/build-apps.yml ni repository ildiziga
     yuklang. .env.local, kalitlar, node_modules va shaxsiy zaxiralar yo'q.
   - GitHub > Actions > Build ZAX Android and Windows > Run workflow.
   - Yig'ish muvaffaqiyatli bo'lsa, run sahifasidagi Artifacts bo'limida
     ZAX_AI_OFFICE_Android_APK va ZAX_AI_OFFICE_Windows_Setup chiqadi.
   - Artifact ZIP fayllarini yuklab, ichidan APK va Setup EXE ni oling.
   - GitHub hisobining Actions bepul kvotasi yetarli bo'lishi kerak.
     Pullik billingni yoqmang. Build xato bersa, logni tekshiring.

5. MUHIM CHEKLOVLAR
   ----------------
   - Sinov: 12 ta mock backend/navbat testi, 24 ta TypeScript sintaksis
     tekshiruvi. EXE Windows x64 uchun cross-compile qilindi. Bu muhitda
     npm/Android SDK yuklanmagani uchun React build, haqiqiy Electron
     installer, Android APK, Windows/Android qurilmada ishga tushirish va
     haqiqiy Gemini/Telegram so'rovlari sinovdan o'tmagan.
   - Browser versiyasida eski ma'lumotlar faqat bir xil browser profili
     va 127.0.0.1:5173 origin orqali saqlanishi mumkin. Electron va Android
     o'z alohida localStorage xotirasiga ega. Qurilmalararo sinxronlash va
     zaxira importi mavjud emas. V2 JSON eksport bilan zaxira oling.
   - AUTO WORK ilova faol bo'lgandagina ishlaydi; fon rejimi kafolatlanmagan.
   - AI xodimlar matn, reja, kod va tahlil loyihalarini beradi, tashqi
     dasturlarni o'zlari mustaqil ishga tushirmaydi. Internetda qidirish,
     video render va to'liq avtonom ishlash uchun alohida vositalar kerak.
   - Gemini bepul kvotasi cheklangan. Billing yoqilmagan kalitni ishlating.
   - Windows .env.local mahalliy matn fayli; uni ulashmang.
   - Bu shaxsiy lokal loyiha, internetga ochiq serverga joylamang.
