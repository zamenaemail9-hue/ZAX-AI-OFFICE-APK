# ZAX AI OFFICE V2 — lokal yangilanish

V1 asosidagi yangilanish. Virtual ofis, 1 CEO, 10 xodim va mavjud sahifalar saqlangan.

## O'rnatish
1. Eski serverni CMD oynasida Ctrl+C bilan to'xtating. Eski papkani o'chirmang.
2. V2 ZIP faylini yangi papkaga oching. `START_ZAX.bat` faylini ishga tushiring. Node.js 22.12+ kerak.
3. Notepad ochilsa `GEMINI_API_KEY=` qatoriga o'zingizning oldingi Gemini API kalitingizni kiriting va saqlang. Eski .env.local faylini yangi papkaga mahalliy nusxalash ham mumkin. API kalitini hech kimga yubormang.
4. Paketlar npm orqali bepul o'rnatiladi (internet zarur). Vite tayyor bo'lgach, aynan http://127.0.0.1:5173 manzilini avvalgi brauzer profilida oching. Brauzer localStorage yozuvlari bir xil origin va profil bilan saqlanadi; sayt ma'lumotlarini tozalamang. Oldingi Bolt Cloud ma'lumotlari avtomatik ko'chmaydi.
5. AI Manager chatini sinang. Virtual Ofis > CEO buyruq markazida loyiha yarating. Vazifalar yoki Virtual Ofis sahifasidagi AUTO WORK V2 panelida loyihani tanlang va START bosing. Faqat pending vazifalar olinadi, har navbatda ko'pi bilan 10 ta. Vazifalar orasida 8 soniyalik tanaffus bor. Xato chiqsa navbat to'xtaydi. STOP joriy so'rov tugagach navbatni to'xtatadi. Natijalarni Vazifalar sahifasida ko'rib, tasdiqlang yoki qaytaring. Natijani .md fayl sifatida yuklash mumkin. JSON zaxira tugmasi chatlar va loyiha yozuvlarini eksport qiladi; bu fayl maxfiy bo'lishi mumkin. Import funksiyasi yo'q.

## Telegram (ixtiyoriy)
1. Telegram botingizning shaxsiy chatida Start bosing. Bot tokeni BotFather'dan olingan kalit, chat ID esa avval Make Watch Updates > Message > Chat > ID da ko'rilgan raqam. Bot tokeni yoki .env.local faylini boshqalarga bermang.
2. Serverni to'xtating. SETUP_TELEGRAM.bat ni oching; TELEGRAM_BOT_TOKEN va TELEGRAM_CHAT_ID maydonlarini to'ldiring. Saqlang va START_ZAX.bat bilan qayta ishga tushiring.
3. AUTO WORK panelidagi Hisobot yuborish tugmasi bilan sinang. CONFIGURED faqat sozlama mavjudligini bildiradi; haqiqiy yetkazish sinovda aniqlanadi. Hisobot yuborish tugmasi ishlasa, ixtiyoriy avtomatik hisobot checkboxini yoqing. Navbat tugaganda va Toshkent vaqti bilan 20:00 dan keyingi birinchi tekshiruvda kuniga bir marta yuborish urinishi bo'ladi. Faqat brauzer va server ochiq bo'lganda; uyqu rejimida kechikishi mumkin. Hisobotda loyiha soni va xodimlar bo'yicha vazifa holati sonlari bor; maxfiy chat yoki natija matni Telegramga yuborilmaydi.

## Cheklovlar
- Bu lokal, bitta foydalanuvchi uchun versiya. Bir vaqtning o'zida bitta brauzer tabidan foydalaning. Avtomatik navbat ishlayotganda boshqa AI so'rovlarini boshlamang. Brauzer yopilsa navbat davom etmaydi; to'xtab qolgan vazifani qo'lda qayta ishga tushirish mumkin.
- Xodimlar Gemini orqali matn, kod loyihasi va tahlil tayyorlaydi, oldingi jamoa draftlaridan cheklangan kontekst oladi. Bu real dastur bajarish, internetda mustaqil izlash, video render, tashqi tizimlarni o'zgartirish yoki deploy emas. AI natijalarini CEO tekshiradi. Ma'lumotlar localStorage'da saqlanadi; navbat server tomonida doimiy emas. Bu jamoaviy kontekst almashish, erkin agentlararo suhbat emas.
- Gemini API'ga chat va kerakli vazifa ma'lumotlari yuboriladi. Maxfiy ma'lumotlarni kiritmang. Billing yoqilmagan bepul API loyihasidan foydalaning. Lokal 30 so'rov/24 soat chegarasi va bir vaqtda bitta so'rov bor; restartda limit qayta boshlanadi. Gemini provayderining kvotasi alohida. Telegram faqat konfiguratsiyadagi bitta chatga yuboradi; 20 so'rov/24 soat lokal limit bor. Pullik xizmat avtomatik yoqilmaydi.
- Internetga ochiq serverga joylamang: autentifikatsiya va cloud DB xavfsizligi alohida tekshiruv talab qiladi. Lokal serverlar 5173 va 5174 portlarini ishlatadi.
- Test: npm run test:backend — 12 ta mock backend va queue testi. Haqiqiy Gemini va Telegram so'rovlari bajarilmagan. Bu muhitda npm paketlari yuklanmagani sababli React build va to'liq brauzer testi bajarilmadi.
