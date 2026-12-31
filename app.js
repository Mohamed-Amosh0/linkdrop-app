/* ==========================================================================
   LinkDrop Landing Page — Client Application
   - Bilingual AR (RTL) / EN (LTR) persisted in localStorage
   - Dark (#0D0F14) / Light (#F8FAFC) theme toggle persisted in localStorage
   - Dynamic version.json loader with v1.8.4 fallback & plain-language notes
   - Smart lightweight arm64-v8a (~32 MB) primary download + Universal & armv7 fallbacks
   - Native <dialog> 3-step visual sideload install guide with top-layer transitions
   - Live CORS-safe public download counter (CounterAPI + localStorage fallback)
   ========================================================================== */

(function () {
  'use strict';

  const COUNTER_API_BASE = 'https://api.counterapi.dev/v1/linkdrop-app/downloads';
  const COUNTER_API_UP = `${COUNTER_API_BASE}/up`;

  const STORAGE_LANG = 'linkdrop_lang';
  const STORAGE_THEME = 'linkdrop_theme';
  const STORAGE_LAST_COUNT = 'linkdrop_download_count_v1';

  const DEFAULT_APK_SIZES = {
    'arm64-v8a': '~32 MB',
    'armeabi-v7a': '~29 MB',
    universal: '~80 MB',
  };

  const DEFAULT_APK_MAP = {
    'arm64-v8a': {
      filename: 'app-arm64-v8a-release.apk',
      href: './app-arm64-v8a-release.apk',
      sizeLabel: '~32 MB',
      sha256: 'b5238749c51db8dc9ac36e740ecc3d6a35f9bc6d55dd3fc332d9c59e41e9ac73',
    },
    'armeabi-v7a': {
      filename: 'app-armeabi-v7a-release.apk',
      href: './app-armeabi-v7a-release.apk',
      sizeLabel: '~29 MB',
      sha256: '47ac6f915d0006fe01dc50b3a27846ea415fe82011a2b495d9ca9e3518a68c20',
    },
    universal: {
      filename: 'app-release.apk',
      href: './app-release.apk',
      sizeLabel: '~80 MB',
      sha256: '19311d1913bd45ace21f2b3574a0ee5b3ab036063366f6791c5985f3d413cc72',
    },
  };

  const FALLBACK_VERSION_DATA = {
    version: '1.8.4',
    latest_version: '1.8.4',
    version_code: 18,
    features: {
      en: [
        'Curated multi-color themes with live previews—pick from Emerald & Burgundy, Midnight Gold, Terracotta & Teal, or Plum & Sage, or keep your own custom accent color in both Light and Dark mode.',
        'Faster downloads and up to 70% smaller app updates that automatically pick the lightest package made for your phone.',
        'Update alerts now arrive in your chosen language (English or Arabic) as soon as a new release is ready.',
      ],
      ar: [
        'سمات ألوان متعددة ومختارة مع معاينة مباشرة—اختر بين الأخضر مع النبيتي والبيج، الكحلي والذهبي، التركواز والطوبي، أو البرقوقي والأخضر الهادئ، أو احتفظ بلونك المخصص في الوضعين الفاتح والداكن.',
        'تنزيلات أسرع وتحديثات أصغر حجماً بنسبة تصل إلى 70% تختار تلقائياً النسخة الأخف والأسرع لهاتفك.',
        'إشعارات التحديثات أصبحت تصلك باللغة التي اخترتها (العربية أو الإنجليزية) فور توفر الإصدار الجديد.',
      ],
    },
    fixes: {
      en: [
        'Reliable Gallery and Studio saving across Android 10–15—saved photos and videos appear right away in your phone gallery without unnecessary permission prompts.',
        'Audio downloads now save as true high-quality M4A files, and Wi-Fi Only mode reliably pauses downloads when you are on mobile data.',
        'Stronger Private Vault PIN security requiring your current PIN or fingerprint before changing it, plus faster app launch and smoother scrolling.',
      ],
      ar: [
        'حفظ موثوق ومباشر في المعرض والاستوديو عبر هواتف أندرويد 10 إلى 15—تظهر الصور والفيديوهات المحفوظة فوراً في معرض هاتفك دون طلب أذونات غير ضرورية.',
        'تنزيلات الصوت أصبحت تُحفظ كملفات M4A حقيقية عالية الجودة، وخيار التنزيل عبر Wi-Fi فقط يعمل بدقة عند استخدام بيانات الهاتف.',
        'أمان أقوى لرمز الخزنة السرية عبر التحقق من الرمز الحالي أو البصمة قبل تغييره، إلى جانب فتح أسرع للتطبيق وتمرير أكثر سلاسة.',
      ],
    },
    history: [
      {
        version: 'v1.8.4',
        isCurrent: true,
        notes: {
          en: [
            'Curated multi-color themes with live previews in Light and Dark mode.',
            'Faster downloads and up to 70% smaller updates tailored to your phone.',
            'Reliable Gallery and Studio saving across Android 10–15.',
            'True high-quality M4A audio saving and stronger Private Vault PIN security.',
          ],
          ar: [
            'سمات ألوان متعددة ومختارة مع معاينة مباشرة في الوضعين الفاتح والداكن.',
            'تنزيلات أسرع وتحديثات أصغر حجماً بنسبة تصل إلى 70% ومصممة لهاتفك.',
            'حفظ موثوق ومباشر في المعرض والاستوديو عبر هواتف أندرويد 10 إلى 15.',
            'حفظ الصوت كملفات M4A حقيقية عالية الجودة وأمان أقوى لرمز الخزنة السرية.',
          ],
        },
      },
      {
        version: 'v1.8.3',
        notes: {
          en: [
            'Instant update alerts even when LinkDrop is closed—tap to update right away.',
            'Upgraded in-app video player with 10-second skip controls and automatic widescreen rotation.',
            'Fixed duplicate download notifications so each download shows one clean notification.',
          ],
          ar: [
            'إشعارات فورية للتحديثات حتى عند إغلاق التطبيق—اضغط للتحديث مباشرة.',
            'تطوير مشغل الفيديو داخل التطبيق بأزرار تقديم وترجيع 10 ثوانٍ وتدوير تلقائي بملء الشاشة.',
            'إصلاح تكرار إشعارات التنزيل لعرض إشعار واحد فقط لكل تنزيل.',
          ],
        },
      },
    ],
  };

  const COPY = {
    ar: {
      pageTitle: 'LinkDrop — تحميل الفيديوهات والصوتيات بخصوصية وبدون إعلانات على أندرويد',
      pageDescription:
        'تطبيق LinkDrop للأندرويد لحفظ الفيديوهات والصوتيات بجودة عالية مباشرة على هاتفك بدون إعلانات، مع المشاركة المباشرة من أي تطبيق، خزنة سرية بالبصمة، وتشغيل بدون إنترنت.',
      skipToContent: 'انتقل إلى المحتوى الرئيسي',
      navFeatures: 'المميزات',
      navWhatsNew: 'ما الجديد',
      navInstall: 'التثبيت',
      langSwitchLabel: 'EN',
      langSwitchAria: 'Switch language to English',
      themeToLightAria: 'التبديل إلى الوضع الفاتح',
      themeToDarkAria: 'التبديل إلى الوضع الداكن',

      downloadsMetric: (num) => `${num} تحميل`,
      downloadsLoading: 'جاري تحميل الإحصائيات…',
      downloadsUnavailable: 'تحميل مباشر ومجاني',

      heroTitle: 'احفظ فيديوهاتك وصوتياتك بهدوء وبدون إعلانات',
      heroSubtitle:
        'تطبيق أندرويد خفيف ومجاني لحفظ الفيديوهات بجودة عالية والصوت مباشرة على هاتفك — شارك الرابط من أي تطبيق، شغّل ملفاتك بدون إنترنت، واحفظ ما يخصك في خزنة محمية بالبصمة.',
      downloadPrimary: 'تحميل LinkDrop للأندرويد',
      fallbackPrompt: 'جهاز قديم أو محاكي؟',
      fallbackUniversalLabel: 'النسخة الشاملة',
      fallbackArmv7Label: 'armeabi-v7a',
      downloadMetaAndroid: 'أندرويد 8.0 فأحدث',
      downloadMetaFree: 'مجاني وبدون إعلانات',
      downloadMetaInstall: 'دليل التثبيت',
      abiToggleTitle: 'جميع النسخ والتحقق من الملفات',
      abiRecommended: 'الافتراضي الأخف',
      abiDownloadBtn: 'تحميل APK',
      abiItems: {
        'arm64-v8a': {
          label: 'arm64-v8a',
          desc: 'معظم هواتف أندرويد الحديثة (64-بت • الأخف والأسرع)',
        },
        'armeabi-v7a': {
          label: 'armeabi-v7a',
          desc: 'الهواتف الأقدم (32-بت)',
        },
        universal: {
          label: 'Universal APK',
          desc: 'النسخة الشاملة للهواتف القديمة والمحاكيات',
        },
      },

      /* Android Mockup */
      mockupTabs: ['الرئيسية', 'التنزيلات', 'الخزنة'],
      mockupBadge: 'بدون إعلانات',
      mockupClipDetected: 'تم اكتشاف رابط في الحافظة — اضغط للصق',
      mockupUrlLabel: 'الرابط أو المشاركة المباشرة',
      mockupQualityLabel: 'الجودة',
      mockupSaveBtn: 'تحميل على الهاتف',
      mockupOfflineTag: 'يعمل بدون إنترنت',
      mockupVideoTitle: 'ملخص تصميم واجهات أندرويد.mp4',
      mockupVideoSub: '1080p HD • 28.4 MB • محفوظ محلياً',
      mockupExtractAudio: 'استخراج الصوت (M4A)',
      mockupShareFile: 'مشاركة الملف',
      mockupVaultTitle: 'الخزنة السرية',
      mockupVaultSub: 'مخفية عن المعرض • محمية بالبصمة',
      mockupVaultItem1: 'محاضرة مسجلة.mp4',
      mockupVaultItem2: 'بودكاست صوتي.m4a',

      /* Features (5 Real User Benefits) */
      featuresEyebrow: 'مصمم للاستخدام اليومي',
      featuresTitle: 'ميزات عملية بدون تعقيد أو إعلانات',
      featuresSubtitle:
        'كل ما تحتاجه لحفظ محتواك المفضل وتشغيله وقتما تشاء، بسرعة وخصوصية كاملة على جهازك.',
      features: [
        {
          title: 'تجربة خالية تماماً من الإعلانات',
          desc: 'لا نوافذ منبثقة، لا إعلانات مزعجة، ولا تتبع. واجهة نظيفة وسريعة تركز على تحميل ملفاتك فقط.',
        },
        {
          title: 'مشاركة مباشرة من أي تطبيق',
          desc: 'اضغط «مشاركة» من يوتيوب، إنستغرام، تيك توك، فيسبوك أو X واختر LinkDrop ليبدأ الاستخراج فوراً.',
          platforms: ['YouTube', 'Instagram', 'TikTok', 'Facebook', 'X'],
        },
        {
          title: 'خزنة سرية محمية بالبصمة',
          desc: 'احفظ الفيديوهات الخاصة داخل مساحة معزولة ومخفية عن معرض الصور، لا تُفتح إلا ببصمتك أو رمز PIN.',
        },
        {
          title: 'تحميل سلس للفيديو HD والصوت',
          desc: 'اختر الدقة المناسبة حتى 1080p بتشغيل سلس بدون تقطيع، أو استخرج الصوت النقي بصيغة M4A مباشرة.',
        },
        {
          title: 'تشغيل كامل بدون إنترنت',
          desc: 'شغّل فيديوهاتك وصوتياتك المحفوظة في أي وقت عبر المشغل المدمج حتى عند انقطاع الاتصال تماماً.',
        },
      ],

      /* What's New */
      whatsNewEyebrow: 'آخر التحديثات',
      whatsNewTitle: (v) => `ما الجديد في الإصدار v${v}`,
      whatsNewSubtitle: 'ملخص واضح لأهم الإضافات والتحسينات في أحدث إصدار من LinkDrop.',
      whatsNewFeaturesHeading: 'الميزات الجديدة',
      whatsNewFixesHeading: 'التحسينات وإصلاح الأخطاء',
      whatsNewEmptyFeatures: 'تركيز كامل على تحسين الأداء والاستقرار في هذا الإصدار.',
      whatsNewEmptyFixes: 'تحسينات عامة للاستقرار وسرعة الاستجابة.',
      historySummary: 'سجل الإصدارات السابقة',
      historyCurrentBadge: 'الإصدار الحالي',
      historyEmpty: 'أنت تستعرض أحدث إصدار متاح من LinkDrop.',

      /* Install Guide (On-Page + Modal) */
      installEyebrow: 'تثبيت مباشر',
      installTitle: 'ثبّت التطبيق في 3 خطوات',
      installSubtitle: 'ملف APK رسمي وموقّع جاهز للتثبيت المباشر على أندرويد.',
      installSteps: [
        {
          title: 'افتح ملف LinkDrop المحمّل',
          parts: [
            { text: 'افتح ملف ' },
            { text: 'LinkDrop', strong: true },
            { text: ' الذي تم تنزيله من قائمة تنزيلات المتصفح أو شريط الإشعارات.' },
          ],
        },
        {
          title: 'اسمح بالتثبيت من هذا المصدر',
          parts: [
            { text: 'اضغط ' },
            { text: 'الإعدادات ← السماح من هذا المصدر', strong: true },
            { text: ' إذا طلب أندرويد ذلك.' },
          ],
        },
        {
          title: 'ثبّت وافتح LinkDrop',
          parts: [
            { text: 'اضغط ' },
            { text: 'تثبيت', strong: true },
            { text: ' ثم افتح LinkDrop وابدأ الحفظ والتشغيل بدون إعلانات.' },
          ],
        },
      ],
      modalTitleDownload: 'بدأ تحميل LinkDrop — ثبّته في 3 خطوات',
      modalSubDownload: 'بعد انتهاء التنزيل، اتبع هذه الخطوات السريعة لتثبيت التطبيق:',
      modalTitleGuide: 'كيفية تثبيت LinkDrop في 3 خطوات',
      modalSubGuide: 'خطوات بسيطة لتثبيت التطبيق مباشرة على هاتفك الأندرويد:',
      modalRetryPromptDownload: 'لم يبدأ التحميل؟',
      modalRetryActionDownload: 'أعد التحميل المباشر',
      modalRetryPromptGuide: 'جاهز للتحميل؟',
      modalRetryActionGuide: 'حمّل LinkDrop الآن',
      modalDoneBtn: 'حسناً',
      modalCloseAria: 'إغلاق نافذة التثبيت',

      /* Footer & Ads */
      adLabel: 'إعلان',
      footerNote: 'تطبيق أندرويد مجاني وخالٍ من الإعلانات يعمل مباشرة على جهازك.',
      footerReleases: 'آخر التحديثات',
    },

    en: {
      pageTitle: 'LinkDrop — Ad-Free Video & Audio Downloader for Android',
      pageDescription:
        'A clean, ad-free Android app to save HD videos and audio directly on your phone — Direct Share from any app, Biometric Private Vault, and full offline playback.',
      skipToContent: 'Skip to main content',
      navFeatures: 'Features',
      navWhatsNew: "What's New",
      navInstall: 'Install',
      langSwitchLabel: 'عربي',
      langSwitchAria: 'التبديل إلى اللغة العربية',
      themeToLightAria: 'Switch to light mode',
      themeToDarkAria: 'Switch to dark mode',

      downloadsMetric: (num) => `${num} Downloads`,
      downloadsLoading: 'Loading stats…',
      downloadsUnavailable: 'Direct APK Download',

      heroTitle: 'Save HD videos & audio, completely ad-free',
      heroSubtitle:
        'A lightweight, private Android app for saving videos and audio directly to your phone — share from any app, watch offline anytime, and lock personal files in a biometric Private Vault.',
      downloadPrimary: 'Download LinkDrop for Android',
      fallbackPrompt: 'Older device or emulator?',
      fallbackUniversalLabel: 'Universal APK',
      fallbackArmv7Label: 'armeabi-v7a',
      downloadMetaAndroid: 'Android 8.0+',
      downloadMetaFree: 'Free & Ad-Free',
      downloadMetaInstall: 'Install guide',
      abiToggleTitle: 'All builds & file verification',
      abiRecommended: 'Recommended',
      abiDownloadBtn: 'Download APK',
      abiItems: {
        'arm64-v8a': {
          label: 'arm64-v8a',
          desc: 'Modern Android phones (64-bit • lightest & fastest)',
        },
        'armeabi-v7a': {
          label: 'armeabi-v7a',
          desc: 'Older Android phones (32-bit)',
        },
        universal: {
          label: 'Universal APK',
          desc: 'All-in-one build for older devices & emulators',
        },
      },

      /* Android Mockup */
      mockupTabs: ['Home', 'Downloads', 'Vault'],
      mockupBadge: 'Ad-Free',
      mockupClipDetected: 'Link copied — tap to paste',
      mockupUrlLabel: 'Paste link or share directly',
      mockupQualityLabel: 'Quality',
      mockupSaveBtn: 'Save to Device',
      mockupOfflineTag: 'Ready Offline',
      mockupVideoTitle: 'Android Design Workshop.mp4',
      mockupVideoSub: '1080p HD • 28.4 MB • Saved locally',
      mockupExtractAudio: 'Extract Audio (M4A)',
      mockupShareFile: 'Share File',
      mockupVaultTitle: 'Private Vault',
      mockupVaultSub: 'Hidden from gallery • Biometric lock',
      mockupVaultItem1: 'Saved Lecture.mp4',
      mockupVaultItem2: 'Audio Podcast.m4a',

      /* Features (5 Real User Benefits) */
      featuresEyebrow: 'Built for Everyday Use',
      featuresTitle: 'Focused features, zero clutter',
      featuresSubtitle:
        'Everything you need to save videos and audio cleanly, privately, and reliably on your Android device.',
      features: [
        {
          title: 'Ad-Free Experience',
          desc: 'No popups, no banners, and no trackers. A quiet, responsive interface focused solely on your downloads.',
        },
        {
          title: 'Direct Share from Any App',
          desc: 'Tap Share inside YouTube, Instagram, TikTok, Facebook, or X and pick LinkDrop to fetch immediately.',
          platforms: ['YouTube', 'Instagram', 'TikTok', 'Facebook', 'X'],
        },
        {
          title: 'Biometric Private Vault',
          desc: 'Keep personal videos hidden from your system gallery inside an isolated vault protected by Fingerprint or PIN.',
        },
        {
          title: 'Smooth HD Video & Audio Downloads',
          desc: 'Save crisp 1080p HD videos with stutter-free playback, or extract clean M4A audio directly on-device.',
        },
        {
          title: 'Offline Playback',
          desc: 'Play your saved videos and audio anytime with the built-in player, even with zero internet connection.',
        },
      ],

      /* What's New */
      whatsNewEyebrow: 'Latest Release',
      whatsNewTitle: (v) => `What's New in v${v}`,
      whatsNewSubtitle: 'A clear summary of the newest features and improvements in LinkDrop.',
      whatsNewFeaturesHeading: 'New Features',
      whatsNewFixesHeading: 'Improvements & Fixes',
      whatsNewEmptyFeatures: 'This release focuses on performance, reliability, and polish.',
      whatsNewEmptyFixes: 'General stability and responsiveness improvements.',
      historySummary: 'Version History',
      historyCurrentBadge: 'Current',
      historyEmpty: 'You are viewing the latest available LinkDrop release.',

      /* Install Guide (On-Page + Modal) */
      installEyebrow: 'Direct Install',
      installTitle: 'Install LinkDrop in 3 steps',
      installSubtitle: 'Official signed APK ready for direct installation on Android.',
      installSteps: [
        {
          title: 'Open the downloaded file',
          parts: [
            { text: 'Open the downloaded ' },
            { text: 'LinkDrop', strong: true },
            { text: ' file from your browser downloads or notification bar.' },
          ],
        },
        {
          title: 'Allow browser installs',
          parts: [
            { text: 'Tap ' },
            { text: 'Settings → Allow from this source', strong: true },
            { text: ' if prompted by Android.' },
          ],
        },
        {
          title: 'Install & open LinkDrop',
          parts: [
            { text: 'Tap ' },
            { text: 'Install', strong: true },
            { text: ' and open LinkDrop to start saving videos and audio.' },
          ],
        },
      ],
      modalTitleDownload: 'LinkDrop is downloading — install in 3 steps',
      modalSubDownload: 'Once the download finishes, follow these quick steps on Android:',
      modalTitleGuide: 'How to install LinkDrop in 3 steps',
      modalSubGuide: 'Follow these quick steps to install the official APK on Android:',
      modalRetryPromptDownload: "Didn't start?",
      modalRetryActionDownload: 'Download again',
      modalRetryPromptGuide: 'Ready to install?',
      modalRetryActionGuide: 'Download LinkDrop now',
      modalDoneBtn: 'Got it',
      modalCloseAria: 'Close installation guide',

      /* Footer & Ads */
      adLabel: 'Advertisement',
      footerNote: 'Free, ad-free Android app running directly on your device.',
      footerReleases: 'Release Notes',
    },
  };

  /* ------------------------------------------------------------------------
     State
  ------------------------------------------------------------------------ */
  const state = {
    lang: getInitialLang(),
    theme: getInitialTheme(),
    version: '1.8.4',
    versionData: FALLBACK_VERSION_DATA,
    apkMap: cloneDefaultApkMap(),
    totalDownloads: getLastSavedDownloadTotal(),
    downloadsStatus: 'loading', // 'loading' | 'ready' | 'unavailable'
    activeMockupTab: 0,
    activeMockupQuality: '1080p',
    modalArch: 'arm64-v8a',
    modalMode: 'download', // 'download' | 'guide'
  };

  function cloneDefaultApkMap() {
    const out = {};
    Object.entries(DEFAULT_APK_MAP).forEach(([k, v]) => {
      out[k] = { ...v };
    });
    return out;
  }

  function getInitialLang() {
    try {
      const saved = localStorage.getItem(STORAGE_LANG);
      if (saved === 'ar' || saved === 'en') return saved;
    } catch {}
    return 'ar';
  }

  function getInitialTheme() {
    try {
      const saved = localStorage.getItem(STORAGE_THEME);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {}
    return 'dark';
  }

  function getLastSavedDownloadTotal() {
    try {
      const raw = localStorage.getItem(STORAGE_LAST_COUNT);
      if (raw !== null) {
        const parsed = parseInt(raw, 10);
        if (Number.isFinite(parsed) && parsed > 0) return parsed;
      }
    } catch {}
    return null;
  }

  /* ------------------------------------------------------------------------
     Consumer-Friendly Jargon Sanitizer & Release Notes Parser
  ------------------------------------------------------------------------ */
  const JARGON_PATTERNS_EN = [
    [/\b(MediaMuxer|MediaStore|fMP4|ctts|SHA-256|FLAG_SECURE|R8|ProGuard|CI\/CD|CI|Gradle|APK signature|byte-bounds|interleaving|buffer-bounds|timestamp alignment)\b/gi, ''],
    [/\b(data-sjs|GraphQL|mobile API|itag\s*\d+|DASH|avc1|mp4a|H\.264|AAC)\b/gi, ''],
    [/\(such as [^)]*\)/gi, ''],
    [/\(\s*\)/g, ''],
    [/\s*,\s*,+/g, ', '],
    [/\s+\+/g, ''],
    [/\s{2,}/g, ' '],
  ];

  const JARGON_PATTERNS_AR = [
    [/\b(MediaMuxer|MediaStore|fMP4|ctts|SHA-256|FLAG_SECURE|R8|ProGuard|CI\/CD|CI|Gradle|data-sjs|GraphQL|mobile API|itag\s*\d+|DASH|avc1|mp4a|H\.264|AAC)\b/gi, ''],
    [/\(مثل [^)]*\)/g, ''],
    [/\(\s*\)/g, ''],
    [/\s*،\s*،+/g, '، '],
    [/\s{2,}/g, ' '],
  ];

  function rewriteConsumerLine(rawLine, lang) {
    let text = String(rawLine || '')
      .replace(/^[\s•\-\*#]+/, '')
      .replace(/\*\*(.*?)\*\*/g, '$1')
      .replace(/`([^`]+)`/g, '$1')
      .trim();

    if (!text) return '';

    const patterns = lang === 'ar' ? JARGON_PATTERNS_AR : JARGON_PATTERNS_EN;
    for (const [regex, replacement] of patterns) {
      text = text.replace(regex, replacement);
    }

    text = text
      .replace(/\s+([.,،:;])/g, '$1')
      .replace(/:\s*$/, '')
      .trim();

    return text;
  }

  function isFixOrImprovement(line, lang) {
    const lower = line.toLowerCase();
    if (lang === 'ar') {
      return /(إصلاح|تحسين|تقطيع|استقرار|أسرع|سلس|معالجة|أداء|توافق|حماية|أمان|موثوق)/.test(line);
    }
    return /\b(fix|fixed|fixes|improve|improved|improvement|smoother|stutter|stability|faster|reliable|reliability|crash|bug|patch|optimize|optimized|security|stronger)\b/.test(
      lower
    );
  }

  function parseWhatsNew(versionData, lang) {
    const features = [];
    const fixes = [];

    if (!versionData || typeof versionData !== 'object') {
      return { features, fixes };
    }

    const structuredFeatures =
      versionData.features && Array.isArray(versionData.features[lang])
        ? versionData.features[lang]
        : null;
    const structuredFixes =
      (versionData.fixes && Array.isArray(versionData.fixes[lang]) && versionData.fixes[lang]) ||
      (versionData.improvements &&
        Array.isArray(versionData.improvements[lang]) &&
        versionData.improvements[lang]) ||
      null;

    if (structuredFeatures || structuredFixes) {
      if (structuredFeatures) {
        structuredFeatures.forEach((item) => {
          const clean = rewriteConsumerLine(item, lang);
          if (clean) features.push(clean);
        });
      }
      if (structuredFixes) {
        structuredFixes.forEach((item) => {
          const clean = rewriteConsumerLine(item, lang);
          if (clean) fixes.push(clean);
        });
      }
      return { features, fixes };
    }

    let rawNotes = '';
    if (versionData.release_notes && typeof versionData.release_notes[lang] === 'string') {
      rawNotes = versionData.release_notes[lang];
    } else if (typeof versionData[`release_notes_${lang}`] === 'string') {
      rawNotes = versionData[`release_notes_${lang}`];
    } else if (typeof versionData.release_notes_en === 'string') {
      rawNotes = versionData.release_notes_en;
    }

    const lines = rawNotes
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    for (const line of lines) {
      const clean = rewriteConsumerLine(line, lang);
      if (!clean) continue;
      if (isFixOrImprovement(clean, lang)) {
        fixes.push(clean);
      } else {
        features.push(clean);
      }
    }

    return { features, fixes };
  }

  /* ------------------------------------------------------------------------
     APK URL & Size Resolution (Host-Relative ./<filename> from version.json)
  ------------------------------------------------------------------------ */
  function extractApkFilename(urlOrPath) {
    if (typeof urlOrPath !== 'string') return null;
    const clean = urlOrPath.trim().split(/[?#]/)[0];
    const filename = clean.split('/').pop();
    if (!filename || !filename.toLowerCase().endsWith('.apk')) return null;
    return filename;
  }

  function formatSizeMB(bytes, arch) {
    if (DEFAULT_APK_SIZES[arch]) return DEFAULT_APK_SIZES[arch];
    if (Number.isFinite(bytes) && bytes > 0) {
      return `~${Math.round(bytes / 1000000)} MB`;
    }
    return '';
  }

  function getFriendlyDownloadName(arch) {
    const v = state.version || '1.8.4';
    if (arch === 'arm64-v8a') return `LinkDrop-v${v}-arm64-v8a.apk`;
    if (arch === 'armeabi-v7a') return `LinkDrop-v${v}-armeabi-v7a.apk`;
    return `LinkDrop-v${v}-universal.apk`;
  }

  function buildApkMap(versionData) {
    const map = {};
    const sizes = (versionData && versionData.apk_sizes) || {};
    const shaMap =
      (versionData && (versionData.sha256 || versionData.apk_sha256)) || {};

    if (versionData && typeof versionData === 'object') {
      if (versionData.apk_urls && typeof versionData.apk_urls === 'object') {
        Object.entries(versionData.apk_urls).forEach(([arch, url]) => {
          const filename = extractApkFilename(url);
          if (filename) {
            map[arch] = {
              filename,
              href: `./${filename}`,
              sizeLabel: formatSizeMB(sizes[arch], arch),
              sha256:
                (typeof shaMap[arch] === 'string' && shaMap[arch]) ||
                (DEFAULT_APK_MAP[arch] && DEFAULT_APK_MAP[arch].sha256) ||
                '',
            };
          }
        });
      }

      const universalUrl = versionData.download_url || versionData.apk_url;
      if (typeof universalUrl === 'string') {
        const filename = extractApkFilename(universalUrl);
        if (filename) {
          map.universal = {
            filename,
            href: `./${filename}`,
            sizeLabel: formatSizeMB(sizes.universal, 'universal'),
            sha256:
              (typeof shaMap.universal === 'string' && shaMap.universal) ||
              (typeof versionData.download_sha256 === 'string' &&
                versionData.download_sha256) ||
              DEFAULT_APK_MAP.universal.sha256,
          };
        }
      }
    }

    ['arm64-v8a', 'armeabi-v7a', 'universal'].forEach((arch) => {
      if (!map[arch]) {
        map[arch] = { ...DEFAULT_APK_MAP[arch] };
      }
    });

    return map;
  }

  function getPrimaryArch() {
    // Default main CTA to the lightweight ~32 MB arm64-v8a split APK
    return state.apkMap['arm64-v8a'] ? 'arm64-v8a' : 'universal';
  }

  function getApkEntry(arch) {
    if (arch && state.apkMap[arch]) return state.apkMap[arch];
    const primary = getPrimaryArch();
    return state.apkMap[primary] || DEFAULT_APK_MAP['arm64-v8a'];
  }

  function getOrderedArchKeys() {
    const preferred = ['arm64-v8a', 'armeabi-v7a', 'universal'];
    const ordered = preferred.filter((arch) => Boolean(state.apkMap[arch]));
    Object.keys(state.apkMap).forEach((arch) => {
      if (!ordered.includes(arch)) ordered.push(arch);
    });
    return ordered;
  }

  /* ------------------------------------------------------------------------
     Data Fetching: version.json + Public Download Counter
  ------------------------------------------------------------------------ */
  async function loadVersionJson() {
    try {
      const res = await fetch(`./version.json?t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      if (!data || typeof data !== 'object') return;
      state.versionData = data;
      const ver =
        (typeof data.version === 'string' && data.version.trim()) ||
        (typeof data.latest_version === 'string' && data.latest_version.trim());
      if (ver) {
        state.version = ver.replace(/^v/i, '');
      }
      state.apkMap = buildApkMap(data);
      renderDynamicData();
    } catch {
      // Keep verified v1.8.4 defaults gracefully
    }
  }

  function saveDownloadCount(count) {
    try {
      localStorage.setItem(STORAGE_LAST_COUNT, String(count));
    } catch {}
  }

  async function loadDownloadCount() {
    try {
      const res = await fetch(COUNTER_API_BASE, { cache: 'no-store' });
      if (!res.ok) throw new Error(`Counter API ${res.status}`);
      const data = await res.json();
      const count = Number(data && data.count);
      if (Number.isFinite(count) && count >= 0) {
        state.totalDownloads = Math.max(count, state.totalDownloads || 0);
        state.downloadsStatus = 'ready';
        saveDownloadCount(state.totalDownloads);
        renderDownloadCounter();
        return;
      }
    } catch {
      // Graceful fallback to localStorage below
    }

    state.downloadsStatus = state.totalDownloads !== null ? 'ready' : 'unavailable';
    renderDownloadCounter();
  }

  function incrementDownloadCounter() {
    const nextLocal = (state.totalDownloads || 0) + 1;
    state.totalDownloads = nextLocal;
    state.downloadsStatus = 'ready';
    saveDownloadCount(nextLocal);
    renderDownloadCounter();

    fetch(COUNTER_API_UP, { method: 'GET', cache: 'no-store', keepalive: true })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const count = Number(data && data.count);
        if (Number.isFinite(count) && count > 0) {
          state.totalDownloads = Math.max(count, state.totalDownloads || 0);
          state.downloadsStatus = 'ready';
          saveDownloadCount(state.totalDownloads);
          renderDownloadCounter();
        }
      })
      .catch(() => {
        // Optimistic localStorage count is already persisted
      });
  }

  /* ------------------------------------------------------------------------
     Rendering Helpers (Safe DOM APIs — No innerHTML)
  ------------------------------------------------------------------------ */
  function setText(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  }

  function renderRichParts(el, parts) {
    if (!el || !Array.isArray(parts)) return;
    el.textContent = '';
    parts.forEach((part) => {
      if (part.strong) {
        const strong = document.createElement('strong');
        strong.textContent = part.text;
        el.appendChild(strong);
      } else {
        el.appendChild(document.createTextNode(part.text));
      }
    });
  }

  function formatNumber(n) {
    try {
      return new Intl.NumberFormat('en-US').format(n);
    } catch {
      return String(n);
    }
  }

  function formatDate(isoString, lang) {
    if (!isoString) return '';
    try {
      const d = new Date(isoString);
      return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }).format(d);
    } catch {
      return '';
    }
  }

  function applyThemeAndLang() {
    const t = COPY[state.lang];
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.dataset.theme = state.theme;
    document.title = t.pageTitle;

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', t.pageDescription);

    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', state.theme === 'light' ? '#F8FAFC' : '#0D0F14');
    }

    const sunIcon = document.getElementById('icon-sun');
    const moonIcon = document.getElementById('icon-moon');
    const themeBtn = document.getElementById('theme-toggle');
    if (sunIcon && moonIcon) {
      sunIcon.hidden = state.theme !== 'dark';
      moonIcon.hidden = state.theme !== 'light';
    }
    if (themeBtn) {
      themeBtn.setAttribute(
        'aria-label',
        state.theme === 'dark' ? t.themeToLightAria : t.themeToDarkAria
      );
    }

    const langBtn = document.getElementById('lang-toggle');
    if (langBtn) {
      langBtn.setAttribute('aria-label', t.langSwitchAria);
      setText('lang-toggle-label', t.langSwitchLabel);
    }
  }

  function renderStaticCopy() {
    const t = COPY[state.lang];

    setText('skip-link', t.skipToContent);
    setText('nav-features', t.navFeatures);
    setText('nav-whats-new', t.navWhatsNew);
    setText('nav-install', t.navInstall);

    setText('hero-title', t.heroTitle);
    setText('hero-subtitle', t.heroSubtitle);
    setText('primary-download-label', t.downloadPrimary);
    setText('fallback-prompt', t.fallbackPrompt);
    setText('secondary-universal-label', t.fallbackUniversalLabel);
    setText('secondary-armv7-label', t.fallbackArmv7Label);
    setText('meta-android', t.downloadMetaAndroid);
    setText('meta-free', t.downloadMetaFree);
    setText('open-install-guide-btn', t.downloadMetaInstall);
    setText('abi-summary-label', t.abiToggleTitle);

    // Mockup copy
    t.mockupTabs.forEach((label, idx) => {
      setText(`mockup-tab-${idx}`, label);
      setText(`phone-nav-${idx}`, label);
    });
    setText('phone-badge', t.mockupBadge);
    setText('phone-clip-text', t.mockupClipDetected);
    setText('phone-url-label', t.mockupUrlLabel);
    setText('phone-quality-label', t.mockupQualityLabel);
    setText('phone-save-btn', `${t.mockupSaveBtn} (${state.activeMockupQuality})`);
    setText('phone-offline-tag', t.mockupOfflineTag);
    setText('phone-video-title', t.mockupVideoTitle);
    setText('phone-video-sub', t.mockupVideoSub);
    setText('phone-extract-audio', t.mockupExtractAudio);
    setText('phone-share-file', t.mockupShareFile);
    setText('phone-vault-title', t.mockupVaultTitle);
    setText('phone-vault-sub', t.mockupVaultSub);
    setText('phone-vault-item-1', t.mockupVaultItem1);
    setText('phone-vault-item-2', t.mockupVaultItem2);

    // Features
    setText('features-eyebrow', t.featuresEyebrow);
    setText('features-title', t.featuresTitle);
    setText('features-subtitle', t.featuresSubtitle);
    t.features.forEach((feat, idx) => {
      setText(`feature-title-${idx}`, feat.title);
      setText(`feature-desc-${idx}`, feat.desc);
    });

    // What's New headings
    setText('whats-new-eyebrow', t.whatsNewEyebrow);
    setText('whats-new-subtitle', t.whatsNewSubtitle);
    setText('whats-new-features-heading', t.whatsNewFeaturesHeading);
    setText('whats-new-fixes-heading', t.whatsNewFixesHeading);
    setText('history-summary-label', t.historySummary);

    // Install section & modal 3-step guide
    setText('install-eyebrow', t.installEyebrow);
    setText('install-title', t.installTitle);
    setText('install-subtitle', t.installSubtitle);
    t.installSteps.forEach((step, idx) => {
      setText(`install-title-${idx}`, step.title);
      renderRichParts(document.getElementById(`install-desc-${idx}`), step.parts);
      setText(`modal-step-title-${idx}`, step.title);
      renderRichParts(document.getElementById(`modal-step-desc-${idx}`), step.parts);
    });

    const closeBtn = document.getElementById('install-modal-close');
    if (closeBtn) closeBtn.setAttribute('aria-label', t.modalCloseAria);
    setText('install-modal-done', t.modalDoneBtn);
    renderModalCopy();

    // Ad slot captions & landmarks
    document.querySelectorAll('[data-ad-label]').forEach((el) => {
      el.textContent = t.adLabel;
    });
    document.querySelectorAll('.ad-slot-section').forEach((el) => {
      el.setAttribute('aria-label', t.adLabel);
    });

    // Footer
    setText('footer-note', t.footerNote);
    setText('footer-releases-link', t.footerReleases);
  }

  function renderModalCopy() {
    const t = COPY[state.lang];
    const arch = state.modalArch || getPrimaryArch();
    const entry = getApkEntry(arch);
    const isDownload = state.modalMode === 'download';

    setText(
      'install-modal-file-pill',
      `LinkDrop v${state.version} • ${entry.sizeLabel || '~32 MB'}`
    );
    setText('install-modal-title', isDownload ? t.modalTitleDownload : t.modalTitleGuide);
    setText('install-modal-subtitle', isDownload ? t.modalSubDownload : t.modalSubGuide);
    setText(
      'modal-retry-prompt',
      isDownload ? t.modalRetryPromptDownload : t.modalRetryPromptGuide
    );

    const retryLink = document.getElementById('modal-retry-link');
    if (retryLink) {
      retryLink.textContent = isDownload
        ? t.modalRetryActionDownload
        : t.modalRetryActionGuide;
      retryLink.href = entry.href;
      retryLink.setAttribute('download', getFriendlyDownloadName(arch));
      retryLink.dataset.arch = arch;
    }
  }

  function renderDownloadLinks() {
    const t = COPY[state.lang];
    const v = state.version;

    const primaryArch = getPrimaryArch();
    const primaryEntry = getApkEntry(primaryArch);
    const universalEntry = getApkEntry('universal');
    const armv7Entry = getApkEntry('armeabi-v7a');

    setText('hero-version-pill', `v${v}`);
    setText(
      'primary-download-version',
      `v${v} • ${primaryEntry.sizeLabel || '~32 MB'}`
    );
    setText('footer-version', `v${v}`);
    setText('whats-new-title', t.whatsNewTitle(v));

    // Primary CTA -> lightweight arm64-v8a (~32 MB)
    const primaryBtn = document.getElementById('primary-download-btn');
    if (primaryBtn) {
      primaryBtn.href = primaryEntry.href;
      primaryBtn.setAttribute('download', getFriendlyDownloadName(primaryArch));
      primaryBtn.dataset.arch = primaryArch;
    }

    // Secondary Universal (~80 MB) fallback link
    const universalLink = document.getElementById('secondary-universal-link');
    if (universalLink && universalEntry) {
      universalLink.href = universalEntry.href;
      universalLink.setAttribute('download', getFriendlyDownloadName('universal'));
      universalLink.dataset.arch = 'universal';
      setText('secondary-universal-size', `(${universalEntry.sizeLabel || '~80 MB'})`);
    }

    // Secondary armeabi-v7a (~29 MB) fallback link
    const armv7Link = document.getElementById('secondary-armv7-link');
    if (armv7Link && armv7Entry) {
      armv7Link.href = armv7Entry.href;
      armv7Link.setAttribute('download', getFriendlyDownloadName('armeabi-v7a'));
      armv7Link.dataset.arch = 'armeabi-v7a';
      setText('secondary-armv7-size', `(${armv7Entry.sizeLabel || '~29 MB'})`);
    }

    renderModalCopy();

    // Render expandable ABI rows with sizes and SHA-256 verification snippets
    const abiList = document.getElementById('abi-list');
    if (!abiList) return;
    abiList.textContent = '';

    getOrderedArchKeys().forEach((arch) => {
      const entry = state.apkMap[arch];
      if (!entry) return;

      const meta = t.abiItems[arch] || { label: arch, desc: entry.filename };

      const row = document.createElement('div');
      row.className = 'abi-row';

      const info = document.createElement('div');
      info.className = 'abi-info';

      const nameRow = document.createElement('div');
      nameRow.className = 'abi-name';

      const codeSpan = document.createElement('span');
      codeSpan.className = 'ltr-inline';
      codeSpan.textContent = meta.label || arch;
      nameRow.appendChild(codeSpan);

      if (entry.sizeLabel) {
        const sizePill = document.createElement('span');
        sizePill.className = 'abi-size-pill ltr-inline';
        sizePill.textContent = entry.sizeLabel;
        nameRow.appendChild(sizePill);
      }

      if (arch === primaryArch) {
        const rec = document.createElement('span');
        rec.className = 'abi-recommended';
        rec.textContent = t.abiRecommended;
        nameRow.appendChild(rec);
      }

      const desc = document.createElement('span');
      desc.className = 'abi-desc';
      desc.textContent = meta.desc;

      info.appendChild(nameRow);
      info.appendChild(desc);

      if (entry.sha256) {
        const sha = document.createElement('span');
        sha.className = 'abi-sha ltr-inline';
        sha.title = `SHA-256: ${entry.sha256}`;
        sha.textContent = `SHA-256: ${entry.sha256.slice(0, 14)}…`;
        info.appendChild(sha);
      }

      const actions = document.createElement('div');
      actions.className = 'abi-actions';

      const downloadLink = document.createElement('a');
      downloadLink.className = 'abi-download-link';
      downloadLink.href = entry.href;
      downloadLink.setAttribute('download', getFriendlyDownloadName(arch));
      downloadLink.textContent = t.abiDownloadBtn;
      downloadLink.addEventListener('click', () => {
        handleDownloadClick(arch);
      });

      actions.appendChild(downloadLink);

      row.appendChild(info);
      row.appendChild(actions);
      abiList.appendChild(row);
    });
  }

  function renderDownloadCounter() {
    const t = COPY[state.lang];
    const el = document.getElementById('downloads-metric-text');
    if (!el) return;

    if (state.downloadsStatus === 'ready' && state.totalDownloads !== null) {
      el.textContent = t.downloadsMetric(formatNumber(state.totalDownloads));
    } else if (state.downloadsStatus === 'loading') {
      el.textContent = t.downloadsLoading;
    } else {
      el.textContent = t.downloadsUnavailable;
    }
  }

  function renderWhatsNew() {
    const t = COPY[state.lang];
    const { features, fixes } = parseWhatsNew(state.versionData, state.lang);

    const featuresList = document.getElementById('whats-new-features-list');
    const fixesList = document.getElementById('whats-new-fixes-list');

    if (featuresList) {
      featuresList.textContent = '';
      const items = features.length > 0 ? features : [t.whatsNewEmptyFeatures];
      items.forEach((text) => {
        const li = document.createElement('li');
        li.className = 'release-item';
        const dot = document.createElement('span');
        dot.className = 'release-bullet';
        dot.setAttribute('aria-hidden', 'true');
        const span = document.createElement('span');
        span.textContent = text;
        li.appendChild(dot);
        li.appendChild(span);
        featuresList.appendChild(li);
      });
    }

    if (fixesList) {
      fixesList.textContent = '';
      const items = fixes.length > 0 ? fixes : [t.whatsNewEmptyFixes];
      items.forEach((text) => {
        const li = document.createElement('li');
        li.className = 'release-item';
        const dot = document.createElement('span');
        dot.className = 'release-bullet';
        dot.setAttribute('aria-hidden', 'true');
        const span = document.createElement('span');
        span.textContent = text;
        li.appendChild(dot);
        li.appendChild(span);
        fixesList.appendChild(li);
      });
    }
  }

  function renderVersionHistory() {
    const t = COPY[state.lang];
    const container = document.getElementById('history-list');
    if (!container) return;

    container.textContent = '';

    const historyItems =
      state.versionData && Array.isArray(state.versionData.history)
        ? state.versionData.history
        : FALLBACK_VERSION_DATA.history;

    const entries =
      historyItems.length > 0
        ? historyItems
        : state.versionData
          ? [
              {
                version: `v${state.version}`,
                isCurrent: true,
                notes: [
                  ...parseWhatsNew(state.versionData, state.lang).features,
                  ...parseWhatsNew(state.versionData, state.lang).fixes,
                ],
              },
            ]
          : [];

    if (entries.length === 0) {
      const p = document.createElement('p');
      p.className = 'history-empty';
      p.textContent = t.historyEmpty;
      container.appendChild(p);
      return;
    }

    entries.slice(0, 5).forEach((rel) => {
      const entry = document.createElement('article');
      entry.className = 'history-entry';

      const header = document.createElement('div');
      header.className = 'history-entry-header';

      const ver = document.createElement('span');
      ver.className = 'history-version ltr-inline';
      ver.textContent = rel.version || '';

      const metaRight = document.createElement('div');
      metaRight.className = 'release-meta';

      if (rel.date) {
        const dateStr = formatDate(rel.date, state.lang);
        if (dateStr) {
          const dateEl = document.createElement('span');
          dateEl.className = 'history-date';
          dateEl.textContent = dateStr;
          metaRight.appendChild(dateEl);
        }
      } else if (rel.isCurrent) {
        const badge = document.createElement('span');
        badge.className = 'abi-recommended';
        badge.textContent = t.historyCurrentBadge;
        metaRight.appendChild(badge);
      }

      header.appendChild(ver);
      header.appendChild(metaRight);
      entry.appendChild(header);

      const notesList = Array.isArray(rel.notes)
        ? rel.notes
        : rel.notes && Array.isArray(rel.notes[state.lang])
          ? rel.notes[state.lang]
          : [];

      if (notesList.length > 0) {
        const ul = document.createElement('ul');
        ul.className = 'history-notes';
        notesList.forEach((line) => {
          const clean = rewriteConsumerLine(line, state.lang);
          if (!clean) return;
          const li = document.createElement('li');
          li.textContent = clean;
          ul.appendChild(li);
        });
        entry.appendChild(ul);
      }

      container.appendChild(entry);
    });
  }

  function renderDynamicData() {
    renderDownloadLinks();
    renderDownloadCounter();
    renderWhatsNew();
    renderVersionHistory();
  }

  function renderAll() {
    applyThemeAndLang();
    renderStaticCopy();
    renderDynamicData();
  }

  /* ------------------------------------------------------------------------
     3-Step Sideload Install Guide <dialog> (Modern Web Guidance)
     - Native showModal() + closedby="any" + pointer fallback for Safari
     - Top-layer exit transition fallback for Firefox & Safari
  ------------------------------------------------------------------------ */
  let supportsDisplayTransition;
  function canTransitionDisplay() {
    if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
    if (
      !window.CSS ||
      !window.CSS.supports ||
      !window.CSS.supports('transition-behavior', 'allow-discrete') ||
      !document.body
    ) {
      return false;
    }
    const probe = document.createElement('div');
    probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
    document.body.appendChild(probe);
    getComputedStyle(probe).display;
    probe.style.display = 'none';
    supportsDisplayTransition = getComputedStyle(probe).display === 'block';
    probe.remove();
    return supportsDisplayTransition;
  }

  function supportsTopLayerExit() {
    return Boolean(window.CSS && window.CSS.supports && window.CSS.supports('overlay', 'auto')) && canTransitionDisplay();
  }

  async function closeInstallDialog(dialog) {
    if (!dialog || !dialog.open) return;

    if (!supportsTopLayerExit()) {
      dialog.setAttribute('data-closing', '');
      const animations = typeof dialog.getAnimations === 'function'
        ? dialog.getAnimations({ subtree: true })
        : [];
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((r) => setTimeout(r, 400)),
        ]);
      }
      if (!dialog.hasAttribute('data-closing')) return;
      dialog.removeAttribute('data-closing');
    }

    if (dialog.open) {
      dialog.close();
    }
  }

  function openInstallDialog(arch, mode) {
    const dialog = document.getElementById('install-guide-dialog');
    if (!dialog || typeof dialog.showModal !== 'function') return;

    state.modalArch = arch || getPrimaryArch();
    state.modalMode = mode || 'download';
    renderModalCopy();

    dialog.removeAttribute('data-closing');
    if (!dialog.open) {
      dialog.showModal();
    }
  }

  let modalOpenTimer = null;
  function handleDownloadClick(arch) {
    incrementDownloadCounter();
    const resolvedArch = arch || getPrimaryArch();
    if (modalOpenTimer) clearTimeout(modalOpenTimer);
    // Allow mobile browsers / social webviews to initiate the APK download cleanly first
    modalOpenTimer = setTimeout(() => {
      openInstallDialog(resolvedArch, 'download');
    }, 200);
  }

  function setupInstallDialog() {
    const dialog = document.getElementById('install-guide-dialog');
    if (!dialog) return;

    const closeBtn = document.getElementById('install-modal-close');
    const doneBtn = document.getElementById('install-modal-done');
    const retryLink = document.getElementById('modal-retry-link');

    if (closeBtn) {
      closeBtn.addEventListener('click', () => closeInstallDialog(dialog));
    }
    if (doneBtn) {
      doneBtn.addEventListener('click', () => closeInstallDialog(dialog));
    }
    if (retryLink) {
      retryLink.addEventListener('click', () => {
        incrementDownloadCounter();
        state.modalMode = 'download';
        renderModalCopy();
      });
    }

    // Animate Esc / native close requests consistently across browsers
    dialog.addEventListener('cancel', (event) => {
      if (!supportsTopLayerExit()) {
        event.preventDefault();
        closeInstallDialog(dialog);
      }
    });

    // Reset returnValue on close per Modern Web Guidance
    dialog.addEventListener('close', () => {
      dialog.removeAttribute('data-closing');
      dialog.returnValue = '';
    });

    // Fallback light-dismiss for browsers without native closedby support (e.g. Safari)
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const isOutside = (e) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (e) => {
        pressedOutside = isOutside(e);
      });
      dialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && isOutside(e)) {
          closeInstallDialog(dialog);
        }
        pressedOutside = false;
      });
    }
  }

  /* ------------------------------------------------------------------------
     Interactive UI Controls (Mockup Tabs & Quality Pills)
  ------------------------------------------------------------------------ */
  function setMockupTab(index) {
    state.activeMockupTab = index;
    for (let i = 0; i < 3; i++) {
      const tab = document.getElementById(`mockup-tab-${i}`);
      const view = document.getElementById(`phone-view-${i}`);
      const navItem = document.getElementById(`phone-nav-${i}`);
      if (tab) tab.setAttribute('aria-selected', String(i === index));
      if (view) view.hidden = i !== index;
      if (navItem) navItem.dataset.active = String(i === index);
    }
  }

  function setMockupQuality(quality) {
    state.activeMockupQuality = quality;
    document.querySelectorAll('.phone-quality-btn').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.quality === quality));
    });
    const t = COPY[state.lang];
    setText('phone-save-btn', `${t.mockupSaveBtn} (${quality})`);
  }

  /* ------------------------------------------------------------------------
     Bootstrap Event Listeners
  ------------------------------------------------------------------------ */
  function init() {
    const langToggle = document.getElementById('lang-toggle');
    if (langToggle) {
      langToggle.addEventListener('click', () => {
        state.lang = state.lang === 'ar' ? 'en' : 'ar';
        try {
          localStorage.setItem(STORAGE_LANG, state.lang);
        } catch {}
        renderAll();
      });
    }

    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
      themeToggle.addEventListener('click', () => {
        state.theme = state.theme === 'dark' ? 'light' : 'dark';
        try {
          localStorage.setItem(STORAGE_THEME, state.theme);
        } catch {}
        applyThemeAndLang();
      });
    }

    const primaryDownloadBtn = document.getElementById('primary-download-btn');
    if (primaryDownloadBtn) {
      primaryDownloadBtn.addEventListener('click', () => {
        handleDownloadClick(primaryDownloadBtn.dataset.arch || getPrimaryArch());
      });
    }

    const universalLink = document.getElementById('secondary-universal-link');
    if (universalLink) {
      universalLink.addEventListener('click', () => {
        handleDownloadClick('universal');
      });
    }

    const armv7Link = document.getElementById('secondary-armv7-link');
    if (armv7Link) {
      armv7Link.addEventListener('click', () => {
        handleDownloadClick('armeabi-v7a');
      });
    }

    const openGuideBtn = document.getElementById('open-install-guide-btn');
    if (openGuideBtn) {
      openGuideBtn.addEventListener('click', () => {
        openInstallDialog(getPrimaryArch(), 'guide');
      });
    }

    setupInstallDialog();

    for (let i = 0; i < 3; i++) {
      const tab = document.getElementById(`mockup-tab-${i}`);
      if (tab) {
        tab.addEventListener('click', () => setMockupTab(i));
      }
    }

    document.querySelectorAll('.phone-quality-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.quality) setMockupQuality(btn.dataset.quality);
      });
    });

    const phoneSaveBtn = document.getElementById('phone-save-btn');
    if (phoneSaveBtn) {
      phoneSaveBtn.addEventListener('click', () => setMockupTab(1));
    }

    setMockupTab(0);
    setMockupQuality('1080p');
    renderAll();

    // Load live dynamic data in parallel
    loadVersionJson();
    loadDownloadCount();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
