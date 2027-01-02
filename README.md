<div align="center">
  <img src="./src/assets/icon.png" alt="شعار سَعْي" width="96" />
  <h1>سَعْي (Sa3y)</h1>
  <p>تطبيق Desktop عائم لويندوز يجمع بين تنظيم المهام وجلسات التركيز داخل عالم «رحلة سَعْي»، متابعة العادات اليومية، مواقيت الصلاة، قراءة الأذكار، ومذكرة للتذكيرات — مجاني، Open Source، وبيشتغل بالكامل Offline.</p>

  <p>
    <a href="https://github.com/omarayaman/Sa3y/releases"><strong>التحميل (Releases)</strong></a>
    ·
    <a href="#نظرة-على-الـ-ui">نظرة على الـ UI</a>
    ·
    <a href="#المميزات-الأساسية">المميزات</a>
    ·
    <a href="#for-developers">For Developers</a>
    ·
    <a href="./CHANGELOG.md">Changelog</a>
  </p>
</div>

---

## عن المشروع

بدأ تطوير **«سَعْي»** من حاجة عملية بسيطة: البحث عن برنامج `To-Do List` مجاني لتقسيم المذاكرة والشغل من غير اشتراكات أو تعقيد، وفي نفس الوقت يكون فيه مكان واحد لمتابعة العادات اليومية، العبادات، مواقيت الصلاة، والأذكار بدل التنقّل بين أكتر من تطبيق.

النتيجة `Desktop App` خفيف يفضل جنبك على الشاشة بهوية بصرية كاملة مستوحاة من الرحلة والبوصلة وجواز السفر، بيحفظ بياناتك محلياً (`Offline`) من غير حساب أو سيرفرات خارجية، وبيساعدك توازن بين شغلك وصلاتك.

---

## نظرة على الـ UI

<p align="center">
  <img src="./docs/screenshots/widget-light.png" alt="البوصلة السداسية ومحطات اليوم — الوضع النهاري" width="46%" />
  <img src="./docs/screenshots/widget-night.png" alt="البوصلة السداسية بخامة شفق سيناء — الوضع الليلي" width="46%" />
</p>

<p align="center">
  <img src="./docs/screenshots/journey-passport.png" alt="خريطة الرحلة وجواز سفر سَعْي — الوضع النهاري" width="48%" />
  <img src="./docs/screenshots/journey-passport-night.png" alt="خريطة الرحلة وجواز سفر سَعْي — الوضع الليلي" width="48%" />
</p>

<p align="center">
  <img src="./docs/screenshots/dashboard.png" alt="ملخص رحلة الأسبوع وتتبع الصلوات" width="76%" />
</p>

<p align="center">
  <img src="./docs/screenshots/boarding-pass.png" alt="تذكرة الواحة واختيار الاستراحة" width="44%" />
  <img src="./docs/screenshots/settings-studio.png" alt="إعدادات رحلة سَعْي ورفيق الرحلة" width="48%" />
</p>

<p align="center">
  <img src="./docs/screenshots/adhkar-reader.png" alt="قارئ الأذكار بعدّاد مثبّت وانتقال تلقائي" width="76%" />
</p>

---

## المميزات الأساسية

### عالم «رحلة سَعْي» والبوصلة
- **بوصلة سداسية عائمة (`Always on Top`):** قابلة للسحب لأي مكان مع حفظ موقعها تلقائياً، ووضع مصغّر (`Ctrl+M`)، و4 خامات تقدر تبدّل بينهم: **نحاس ملكي**، **زمرد أندلسي**، **ليل صحراوي**، وخامة **شفق سيناء** النادرة.
- **خريطة الـ 8 محطات وجواز سفر سَعْي:** كل دقيقة تركيز بتحركك على الخريطة من الإسكندرية لحد **قمة السَّعْي**، ومعاك جواز سفر مفتوح بصفحتين فيه **13 ختم** (8 أختام محطات + 5 أختام تميّز ذهبية نادرة)، وإمكانية **حفظ بطاقة مشاركة PNG** عالية الدقة.
- **متجر الإنجاز (مجاني بمجهودك فقط):** تكسب عملات سَعْي من التركيز وإنهاء المحطات والصلوات والأذكار، وتفتح بيها تذكرة حماية السلسلة، خامة **شفق سيناء**، و3 ألقاب ذهبية للجواز — مع بقاء كل أطقم وألوان رفيق الرحلة **مجانية 100%**.
- **تذكرة الواحة (`Boarding Pass`) و`Break Timer`:** بعد كل جلسة تركيز أو إنهاء محطة، بتوصلك تذكرة استراحة مثقّبة تختار منها استراحتك وتحدد مدتها (الافتراضي 15 دقيقة) مع تنبيه لما وقت الواحة يخلص.
- **محطات اليوم (`Daily Stations`):** إضافة المهام بمدد سريعة (`15 / 30 / 45 / 60` دقيقة)، تصنيفات (`مذاكرة / شغل / شخصي`)، خطوات فرعية، `Countdown Timer` مستقل لكل محطة، وتذكير حركة دقيقتين كل 30 دقيقة.

### بداية اليوم والصلاة والأذكار والمذكرة
- **بداية يوم متدرجة بدون تداخل تنبيهات:** لما تفتح البرنامج بيمشي معاك بالترتيب: تشيك **الصلوات أولاً** ← تحديد **محطات اليوم** وهدف الأسبوع ← **الأذكار المستحقة** ← **دعاء بداية السَّعْي** المنفصل ← بعدها البوصلة تبدأ تعد. وفيه طابور تنبيهات موحّد يمنع ظهور أكتر من نافذة مع بعض.
- **مواقيت الصلاة `Offline`:** حساب محلي دقيق للصلوات الخمس عبر مكتبة `adhan` (مدن مصرية مع تعديل الدقائق `+ / -` لكل صلاة)، وتنبيهات قبل الأذان ووقته ومتابعة اختيارية بعده.
- **قارئ أذكار مدمج (`alazkar.today` Offline):** 4 تبويبات (**الصباح، المساء، النوم، بعد الصلاة**) مضبوطة بالتشكيل مع فضل الذكر، **عدّاد مثبّت (`Sticky`)** ظاهر أثناء التمرير، و**انتقال تلقائي (`Auto-scroll`)** للذكر التالي بمجرد ما تخلّص الذكر الحالي.
- **مذكرة الرحلة والتذكيرات (`Notes & Reminders`):** ملاحظات لاصقة بـ 4 ألوان هادية، تثبيت بالأعلى، بحث وفلترة، وتذكيرات بمواعيد سريعة أو وقت مخصص.
- **عادات يومية متكررة وعدّاد تسبيح:** إدارة ورد وعادات يومية ثابتة، وبطاقة جانبية خفيفة للصلاة على النبي ﷺ.

### رفيق الرحلة والتخصيص
- **رفيق الرحلة (`Pixar 3D` — ولد أو بنت):** 3 ستايلات لبس (كاجوال، بيتي، صايع) و6 ألوان مجانية بالكامل، واسم مخصص، وبيتغيّر تلقائياً لجلابية أو إسدال وقت الصلاة والأذكار مع حركات 2D هادية وخفيفة على الجهاز.
- **الوضع النهاري والليلي (`Light / Midnight Mode`):** تبديل تلقائي حسب وقتي الفجر والمغرب، أو اختيار يدوي من الإعدادات.
- **شعار سَعْي المحدّث وتصميم `Responsive`:** أيقونة سداسية زمردية بنحاس ملكي وعلامات اتجاه البوصلة، خط `Cairo` مدمج محلياً، نوافذ قابلة لتغيير الحجم، وتلميحات `Hover` بالعربي أو الإنجليزي.
- **بدء تلقائي مع ويندوز (`Auto-Start`):** يفتح تلقائياً عند تشغيل الجهاز ويعمل في الخلفية عبر الـ `System Tray`.

---

## التحميل والتثبيت (Windows 10 / 11)

1. افتح صفحة [Releases](https://github.com/omarayaman/Sa3y/releases) وحمّل أحدث ملف تثبيت (`Sa3y-Setup-*.exe`).
2. شغّل المثبّت واتبع خطوات التثبيت العادية.
3. يدعم التطبيق الـ `Auto-Update` عبر GitHub Releases؛ أول ما ينزل إصدار جديد التطبيق بيكتشفه تلقائياً ويتيح لك التحديث من جواه.

> **ملاحظة بخصوص Windows SmartScreen:** بما إن التطبيق Open Source ومن غير شهادة توقيع مدفوعة، ويندوز ممكن يطلع تحذير في أول تشغيل — اختار **More info** وبعدها **Run anyway**.

*(لو ملف التثبيت مش ظاهر في صفحة Releases دلوقتي، فالبناء لسه شغال أو في قائمة الانتظار على [GitHub Actions](https://github.com/omarayaman/Sa3y/actions).)*

---

## For Developers

### Tech Stack & Architecture
- **Runtime:** [Electron](https://www.electronjs.org/) with `contextIsolation: true` and strict separation between the `Main Process` and `Renderer` via `contextBridge` in [preload.js](./preload.js).
- **Offline-First Persistence:** Local JSON storage under `userData` (`journal.json`, `journey.json`, `notes.json`, `app-settings.json`) using atomic writes with automatic backup recovery (`src/atomic-fs.js`).
- **Prayer Calculation & Adhkar:** Local astronomical calculation via [`adhan`](https://github.com/batoulapps/adhan-js) + offline bundled dataset (`src/adhkar-alazkar.json`) with zero external API dependencies.
- **UI & Assets:** Lightweight vanilla HTML/CSS/JS (modular stylesheets under `src/styles/`), Pixar-style 3D WebP sprites (`src/assets/buddy/{boy,girl}/`), volumetric SVG scenes, and locally bundled `Cairo` WOFF2 fonts (`src/assets/fonts/`).
- **Packaging & Auto-Update:** Automated Windows NSIS installer builds and GitHub Releases publishing triggered on `v*` tags via [`.github/workflows/release.yml`](./.github/workflows/release.yml), `electron-builder`, and `electron-updater`.

### Project Structure

```text
Sa3y/
├── main.js                   # Main process: lifecycle, startup gate, alert queue, tray, IPC, updater
├── preload.js                # Isolated IPC bridge (window.timerAPI)
├── rewards.txt               # Default editable Oasis breaks list
├── scripts/
│   └── make-icon.js          # Generates app icon PNG/SVG/tray-icon and Windows .ico
└── src/
    ├── widget.html/js        # Hex compass widget, mini mode & daily stations drawer
    ├── dashboard.html/js     # Weekly log, Journey Map, Passport, Shop & Adhkar reader
    ├── popup.html/js         # Boarding Pass breaks, Adhan, Adhkar, note & 2-min stretch popups
    ├── welcome.html/js       # 2-step startup check-in (prayers first, then today's stations)
    ├── notes.html/js         # Dedicated notes & reminders board
    ├── salawat.html/js       # Side Salawat counter card
    ├── settings.html/js      # Buddy studio, compass finishes, breaks & prayer offsets
    ├── journey-store.js      # 8 stations, 5 ranks, 13 stamps, coins & progression shop
    ├── notes-store.js        # Persistent notes & scheduled reminders store
    ├── journal-store.js      # Daily archive, recurring habits & streak computation
    ├── app-settings.js       # Sanitized UI/prayer/salawat settings store
    ├── prayer-times.js       # Offline prayer schedule wrapper around `adhan`
    ├── prayer-scene.js       # Dynamic 3D-shaded mosque & sky scenes per prayer time
    ├── ahwagi-3d.js          # Boy/girl companion controller, outfits & color shader
    ├── reward-art.js         # Animated 3D-shaded Oasis break art
    ├── duas.js               # Adhkar library loader & verified Duas
    ├── adhkar-alazkar.json   # Offline alazkar.today dataset (morning/evening/sleep)
    ├── config-loader.js      # Breaks & timer intervals loader
    ├── atomic-fs.js          # Atomic JSON write + backup recovery helper
    ├── theme-sync.js         # Theme sync + custom bilingual hover tooltip engine
    ├── updater.js            # electron-updater integration
    ├── style.css             # Ordered stylesheet manifest
    └── styles/               # Modular CSS: base, koshkol, settings-studio, night-mode,
                              # buddy-3d, adhkar, notes, journey, responsive
```

### Local Development & Build

**Prerequisites:** `Node.js 20+` (Windows 10 / 11)

```powershell
git clone https://github.com/omarayaman/Sa3y.git
cd Sa3y
npm install
npm start
```

| Script | Description |
| :--- | :--- |
| `npm start` | Launch the app locally in normal mode |
| `npm run test-mode` | Launch with `--test` for fast timer & notification testing |
| `npm run make:icon` | Regenerate app icons (`src/assets/*` and `build/icon.ico`) |
| `npm run build:installer` | Build the Windows NSIS installer into `dist/` |
| `npm run build:exe` | Build a portable `.exe` into `dist/` |

---

## الخطوات القادمة والمساهمة (Roadmap)

أفكار مخطط لها في الإصدارات الجاية:
- ربط تذكرة حماية السلسلة (`Streak Freeze`) تلقائياً بحساب السلسلة في `journal-store.js`.
- تطبيق موبايل مرافق لمتابعة المهام والعادات في أي مكان.
- أوضاع موسمية اختيارية (زي وضع مخصص لشهر رمضان).

لو عندك اقتراح أو لقيت Bug، افتح [Issue](https://github.com/omarayaman/Sa3y/issues).
