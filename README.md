# 🌙 Hasnaa Host

موقع استضافة احترافي مع لوحة تحكم كاملة (Admin Dashboard).

## ✨ المميزات

- 🎨 تصميم Dark Mode خرافي
- 🔐 لوحة تحكم كاملة (Admin)
- 💾 قاعدة بيانات (PostgreSQL في الإنتاج / SQLite للتطوير)
- 📊 إدارة خطط، خدمات، رسائل
- ⚙️ إعدادات الموقع القابلة للتعديل
- 📱 تصميم متجاوب 100%

## 🛠️ التقنيات

- **Backend:** Node.js + Express
- **Templating:** EJS
- **Database:** PostgreSQL (production) / SQLite (dev)
- **Auth:** bcrypt + sessions
- **Frontend:** Vanilla CSS + JavaScript

## 🚀 التشغيل محلياً

```bash
npm install
npm start
```

ثم افتح: `http://localhost:3000`

**Admin Login:** `admin` / `admin123`

## 🌐 النشر على Render

1. ارفع المشروع على GitHub
2. اربطه مع Render
3. أنشئ PostgreSQL database
4. حط `DATABASE_URL` في Environment Variables
5. Done! ✨

## 📁 هيكل المشروع

```
hasnaa-host/
├── server.js          # نقطة البداية
├── data/db.js         # قاعدة البيانات
├── routes/
│   ├── public.js      # راوتات الموقع العام
│   ├── admin.js       # راوتات لوحة التحكم
│   └── api.js         # REST API
├── views/             # قوالب EJS
│   ├── public/        # صفحات الموقع العام
│   └── admin/         # صفحات الأدمن
├── public/            # ملفات ثابتة (CSS, JS, images)
└── package.json
```

## 🔐 معلومات الأمان

- كلمة مرور الأدمن الافتراضية: `admin123` - **غيّرها فوراً بعد أول دخول!**
- غيّر `SESSION_SECRET` في الإنتاج

## 📝 الترخيص

© 2026 Hasnaa Host. جميع الحقوق محفوظة.
