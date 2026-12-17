ZAX AI OFFICE V2.1 — iOS qo‘shimchasi

Bu ZIP tayyor IPA emas. Mavjud Android/Windows GitHub repository uchun iOS manbalari va alohida workflow.
1. ZIP arxivdan chiqaring. GitHub repository asosiy sahifasida Add file > Upload files ni oching. Faqat ios papkasini butunlay sudrab tashlang va commit qiling. Repository ildizida ios/project.yml, ios/prepare-web.mjs va ios/ZaxOffice/App.swift bo‘lishi kerak.
2. Add file > Create new file: nomi .github/workflows/build-ios.yml. ZIP ichidagi build-ios.yml faylini Notepad orqali ochib, barcha kodini nusxalang va GitHub fayliga joylashtiring. Commit changes.
3. Actions > Build ZAX iOS (unsigned) > Run workflow > main > Run workflow. Android/Windows workflow o‘zgarmaydi.
4. Yashil natija bo‘lsa Summary > Artifacts > ZAX_AI_OFFICE_iOS_unsigned (ZIP ichida imzolanmagan IPA) va ZAX_AI_OFFICE_Xcode_Project (Mac uchun Xcode loyiha).
5. iPhone iOS 16+ talab qilinadi. Imzolanmagan IPA to‘g‘ridan-to‘g‘ri o‘rnatilmaydi. Mac/Xcode Personal Team orqali yoki Windows AltStore Classic yordamida shaxsiy Apple Account bilan imzolashni sinash mumkin. Bepul imzo 7 kun; har hafta yangilash kerak. AltStore rasmiy qo‘llanmasi: https://faq.altstore.io/altstore-classic/how-to-install-altstore-windows
6. App Store/TestFlight uchun odatda Apple Developer Program ($99/yil) va tegishli imzo talab qilinadi.
7. Ilovadagi AI / Telegram sozlamalari orqali kalitlarni kiriting. GitHub yoki build fayllariga haqiqiy API kalit/token kiritmang. Bepul API kvotasidan foydalaning. Telegram faqat sozlanganda ishlaydi.

Cheklovlar: Swift parser, YAML va JS sintaksisi, web resurslarini nusxalash sinovi va avvalgi 12 backend sinovi o‘tdi. Xcode build, Keychain, WKWebView, haqiqiy AI/Telegram va iPhone’da ishlash tekshirilmagan. iOS ilovasi yopiq yoki fon rejimida bo‘lganda AUTO WORK/hisobotlar doimiy ishlashi kafolatlanmaydi. Boshqa platformadagi ma’lumotlar avtomatik sinxronlanmaydi. Apple Account ma’lumotlarini hech kimga yubormang.
