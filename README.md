# ١. منتجك. — إصدار ٠١

> صفحة عرض وطلب (landing page) احترافية، RTL، مستوحاة من Material Design 3 — تصميم Editorial مع أنيميشن متغير مع السكرول.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-savecodee.github.io%2FLandingpage-ff7a55?style=for-the-badge)](https://savecodee.github.io/Landingpage/)
[![GitHub](https://img.shields.io/badge/GitHub-savecodee%2FLandingpage-181717?style=for-the-badge&logo=github)](https://github.com/savecodee/Landingpage)

![معاينة الصفحة](https://image.thum.io/get/width/1200/crop/900/noanimate/https://savecodee.github.io/Landingpage/)

---

## ✨ المميزات

- **RTL كامل** (العربية) مع خطوط `Noto Kufi Arabic` / `IBM Plex Sans Arabic` / `Space Grotesk`.
- **هيرو سينمائي**: صورة Ken Burns + Parallax خفيف + عنوان ضخم (clamp responsive).
- **مانيفستو بتنوّر**: كلمات تنوّر تدريجياً مع تقدّم السكرول.
- **سكشن Sticky بـ ٣ لقطات**: القصّة / التفاصيل / الحركة، مع شريط تقدّم وعدّاد.
- **ماركي متحرك** + **Lookbook** (معرض ٩ صور بسحب/أسهم/كيبورد).
- **فيديو** مع زر تشغيل مخصص.
- **فورم طلب سريع (Quick Checkout)**:
  - حقلان فقط (الاسم + الهاتف) في صفين.
  - Quantity stepper (±) مع animation.
  - ملاحظات قابلة للطي.
  - تحقق on-blur + submit، تطبيع أرقام عربية→لاتينية.
  - لوحة نجاح (success panel) مع إيصال: رقم طلب `MD3-XXXXXX`، الكمية، الحالة.
  - زر “طلب جديد” لإعادة تعيين.
- **تبديل Dark / Light** بأنيميشن دايرة (View Transitions API).
- **شريط طلب سريع** (mobile): ثابت أسفل الشاشة، يظهر/يختفي مع السكرول.
- **احترام `prefers-reduced-motion`** + نسخة بدون JavaScript.
- **Accessibility**: Lighthouse 1.0 / 1.0 / 1.0 (A11y / Best Practices / SEO).

## 🛠️ التقنيات

- HTML5 semantic + ARIA
- CSS (design tokens، responsive، animations، reduced-motion)
- Vanilla JavaScript (بدون مكتبات)
- Google Fonts

## 🚀 التشغيل محلياً

```powershell
python -m http.server 3000 --bind 127.0.0.1 --directory D:\ai\md3-landing
```
ثم افتح: http://127.0.0.1:3000

## 📁 هيكل المشروع

```
md3-landing/
├── index.html
├── styles.css
├── app.js
├── assets/
│   ├── images/   (p1.jpg … p9.jpg)
│   └── video/    (product-video.mp4)
└── v1-backup/    (النسخة الأولى)
```

## 📝 ملاحظات

- **Placeholder**: اسم المنتج/النصوص/الأسعار placeholder (لم أستطع مشاهدة الصور). استبدلها قبل النشر.
- **فورم تجريبي**: لا يُرسل لخادم، ولا يوجد دفع. لربطه بخدمة (WhatsApp/Telegram/Google Sheets) أخبرني.
- **النسخة القديمة** محفوظة في `v1-backup/`.

## 📄 الترخيص

مشروع تجريبي — استخدمه/عدّله بحرية.

---

**تم التصميم والتطوير بواسطة:** [savecodee](https://github.com/savecodee)
