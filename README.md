<div align="center">
  <img src="./src/assets/icon.png" alt="شعار سَعْي" width="96" />
  <h1>سَعْي (Sa3y)</h1>
  <p>تطبيق Desktop عائم لويندوز يجمع بين تنظيم المهام وجلسات التركيز، متابعة العادات اليومية، مواقيت الصلاة، وقراءة الأذكار — مجاني، Open Source، وبيشتغل بالكامل Offline.</p>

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

النتيجة `Desktop App` خفيف يفضل جنبك على الشاشة، بيحفظ بياناتك محلياً (`Offline`) من غير حساب أو سيرفرات خارجية، وبيساعدك توازن بين شغلك وصلاتك.

---

## نظرة على الـ UI

<p align="center">
  <img src="./docs/screenshots/widget-light.png" alt="Floating Widget - Light Mode" width="46%" />
  <img src="./docs/screenshots/widget-night.png" alt="Floating Widget - Dark Mode" width="46%" />
</p>

<p align="center">
  <img src="./docs/screenshots/tasks-drawer.png" alt="Tasks Drawer & Daily Habits" width="38%" />
  <img src="./docs/screenshots/adhan-3d.png" alt="3D Adhan Notification Scene" width="42%" />
</p>

<p align="center">
  <img src="./docs/screenshots/dashboard.png" alt="Weekly Dashboard & Prayer Tracker" width="76%" />
</p>

<p align="center">
  <img src="./docs/screenshots/adhkar-reader.png" alt="Interactive Adhkar Reader" width="76%" />
</p>

---

## المميزات الأساسية

### التركيز والمهام
- **ويدجت عائم فوق البرامج (`Always on Top`):** قابل للسحب لأي مكان على الشاشة مع حفظ موقعه تلقائياً، ووضع `Mini Mode` سريع بضغطة واحدة (`Ctrl+M`).
- **درج مهام يومي (`Tasks Drawer`):** إضافة المهام بمدد سريعة (`15 / 30 / 45 / 60` دقيقة)، `Countdown Timer` مستقل لكل مهمة، تعديل مباشر للاسم، وشريط بيوضح نسبة إنجاز اليوم.
- **مكافآت و`Break Timer` اختياري:** بعد كل جلسة تركيز أو إنهاء مهمة، تختار مكافأتك من قائمة قابلة للتخصيص وتحدد مدة الاستراحة (الافتراضي 15 دقيقة) مع تنبيه لما الوقت يخلص.
- **تذكير حركة (`Stretch Timer`):** تنبيه كل 30 دقيقة مصحوب بمؤقّت دقيقتين لراحة العينين والضهر.

### الصلاة والأذكار والعادات اليومية
- **مواقيت الصلاة `Offline`:** حساب محلي دقيق للصلوات الخمس عبر مكتبة `adhan` (مدن مصرية مع دعم تعديل الدقائق `+ / -` لكل صلاة)، وتنبيهات قبل الأذان ووقته ومتابعة اختيارية بعده.
- **تتبّع سريع للصلوات:** خمس أيقونات محاريب في الشريط السفلي لتسجيل الصلوات بضغطة واحدة، ومزامنتها مباشرة مع الـ `Dashboard`.
- **قارئ أذكار مدمج:** أذكار الصباح والمساء وبعد الصلاة مضبوطة بالتشكيل، مع عدّاد تفاعلي لكل ذكر وتسجيل الإتمام تلقائياً ضمن الورد اليومي.
- **عادات يومية متكررة وعدّاد تسبيح:** إدارة ورد وعادات يومية ثابتة، وبطاقة جانبية خفيفة للصلاة على النبي ﷺ.
- **لوحة إنجاز أسبوعية (`Dashboard`):** ملخص الأسبوع كامل — ساعات التركيز، المهام، الصلوات، الورد اليومي، هدف الأسبوع، وسلسلة الالتزام (`Streak`).

### التخصيص والـ UI
- **اختيار الشخصية والمظهر:** شخصية **ولد** أو **بنت** بتغيّر ملابسها تلقائياً لجلابية أو إسدال وقت الصلاة والأذكار.
- **الوضع النهاري والليلي (`Dark / Light Mode`):** تبديل تلقائي حسب وقتي الفجر والمغرب، أو اختيار يدوي من الإعدادات.
- **الخط والتلميحات (`Hover Tooltips`):** واجهة عربية بخط `Cairo` المدمج محلياً، مع خيار تبديل لغة التلميحات بين العربية والإنجليزية.
- **بدء تلقائي مع ويندوز (`Auto-Start`):** يفتح تلقائياً عند تشغيل الجهاز ويعمل في الخلفية من خلال الـ `System Tray`.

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
- **Offline-First Persistence:** Local JSON storage under `userData` using atomic writes with automatic backup recovery (`src/atomic-fs.js`) to prevent corruption on unexpected shutdowns.
- **Prayer Calculation:** Local astronomical calculation via [`adhan`](https://github.com/batoulapps/adhan-js) with zero external API dependencies.
- **UI & Assets:** Lightweight vanilla HTML/CSS/JS (no heavy framework), volumetric SVG scenes with `60fps` CSS animations, and locally bundled `Cairo` WOFF2 fonts (`src/assets/fonts/`).
- **Packaging & Auto-Update:** Automated Windows NSIS installer builds and GitHub Releases publishing triggered on `v*` tags via [`.github/workflows/release.yml`](./.github/workflows/release.yml), `electron-builder`, and `electron-updater`.

### Project Structure

```text
Sa3y/
├── main.js                 # Main process: lifecycle, windows, tray, timers, IPC, auto-updater
├── preload.js              # Isolated IPC bridge (window.timerAPI)
├── rewards.txt             # Default editable rewards list
├── scripts/
│   └── make-icon.js        # Generates app icon PNG/SVG/tray-icon and Windows .ico
└── src/
    ├── widget.html/js      # Floating timer widget, mini mode & daily tasks drawer
    ├── dashboard.html/js   # Weekly analytics, daily tracker & interactive Adhkar reader
    ├── popup.html/js       # Adhan, Adhkar, rewards, break & 2-min stretch popups
    ├── welcome.html/js     # Startup check-in (prayers, weekly goal, daily tasks)
    ├── salawat.html/js     # Side Salawat counter card
    ├── settings.html/js    # Preferences, reward editor & prayer time offsets
    ├── prayer-times.js     # Offline prayer schedule wrapper around `adhan`
    ├── prayer-scene.js     # Dynamic 3D-shaded mosque & sky scenes per prayer time
    ├── ahwagi-3d.js        # 3D-shaded boy/girl character (casual & prayer outfits)
    ├── reward-art.js       # Animated 3D-shaded reward scenes
    ├── duas.js             # Adhkar library & verified Duas
    ├── journal-store.js    # Daily archive, recurring habits & streak computation
    ├── app-settings.js     # Sanitized UI/prayer/salawat settings store
    ├── config-loader.js    # Rewards & timer intervals loader
    ├── atomic-fs.js        # Atomic JSON write + backup recovery helper
    ├── theme-sync.js       # Theme sync + custom bilingual hover tooltip engine
    ├── updater.js          # electron-updater integration
    └── style.css           # Unified design system & themes (light/night)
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
- تطبيق موبايل مرافق لمتابعة المهام والعادات في أي مكان.
- أوضاع موسمية اختيارية (زي وضع مخصص لشهر رمضان).

لو عندك اقتراح أو لقيت Bug، افتح [Issue](https://github.com/omarayaman/Sa3y/issues).
