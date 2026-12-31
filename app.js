/* ==========================================================================
   LinkDrop Landing Page — Client Application
   - Bilingual AR (RTL) / EN (LTR) persisted in localStorage
   - Dark (#0D0F14) / Light (#F8FAFC) theme toggle persisted in localStorage
   - Dynamic version.json loader with structured + legacy consumer parser
   - Live CORS-safe public download counter (CounterAPI + localStorage fallback)
   - Direct host-relative APK downloads (./<filename>) resolved from version.json
   ========================================================================== */

(function () {
  'use strict';

  const COUNTER_API_BASE = 'https://api.counterapi.dev/v1/linkdrop-app/downloads';
  const COUNTER_API_UP = `${COUNTER_API_BASE}/up`;

  const STORAGE_LANG = 'linkdrop_lang';
  const STORAGE_THEME = 'linkdrop_theme';
  const STORAGE_LAST_COUNT = 'linkdrop_download_count_v1';

  const DEFAULT_APK_MAP = {
    'arm64-v8a': { filename: 'app-arm64-v8a-release.apk', href: './app-arm64-v8a-release.apk' },
    'armeabi-v7a': { filename: 'app-armeabi-v7a-release.apk', href: './app-armeabi-v7a-release.apk' },
    universal: { filename: 'app-release.apk', href: './app-release.apk' },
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
      downloadMetaAndroid: 'أندرويد 8.0 فأحدث',
      downloadMetaFree: 'مجاني وبدون إعلانات',
      downloadMetaInstall: 'دليل التثبيت',
      abiToggleTitle: 'خيارات المعالج وروابط بديلة',
      abiRecommended: 'موصى به لجهازك',
      abiDownloadBtn: 'تحميل APK',
      abiItems: {
        'arm64-v8a': {
          label: 'arm64-v8a',
          desc: 'معظم هواتف أندرويد الحديثة (64-بت)',
        },
        'armeabi-v7a': {
          label: 'armeabi-v7a',
          desc: 'الأجهزة الأقدم (32-بت)',
        },
        x86_64: {
          label: 'x86_64',
          desc: 'أجهزة x86 والمحاكيات',
        },
        universal: {
          label: 'universal',
          desc: 'النسخة الشاملة المتوافقة مع جميع الأجهزة',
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
      historyLoading: 'جاري تحميل سجل الإصدارات…',
      historyEmpty: 'أنت تستعرض أحدث إصدار متاح من LinkDrop.',

      /* Install Guide */
      installEyebrow: 'تثبيت مباشر',
      installTitle: 'ثبّت التطبيق في 3 خطوات',
      installSubtitle: 'ملف APK رسمي وموقّع جاهز للتثبيت المباشر على أندرويد.',
      installSteps: [
        {
          title: 'حمّل ملف APK',
          desc: 'اضغط على زر التحميل أعلاه لحفظ النسخة المناسبة لهاتفك.',
        },
        {
          title: 'اسمح بالتثبيت من المتصفح',
          desc: 'عند فتح الملف، فعّل خيار «السماح من هذا المصدر» لمرة واحدة إذا طلب أندرويد ذلك.',
        },
        {
          title: 'افتح LinkDrop وابدأ الحفظ',
          desc: 'اضغط «تثبيت» واستمتع بتحميل وتشغيل ملفاتك بدون إعلانات.',
        },
      ],

      /* Footer & Toast */
      adLabel: 'إعلان',
      footerNote: 'تطبيق أندرويد مجاني وخالٍ من الإعلانات يعمل مباشرة على جهازك.',
      footerReleases: 'آخر التحديثات',
      toastTitle: 'بدأ تحميل LinkDrop',
      toastSub: 'افتح الملف بعد اكتمال التنزيل لتثبيته على هاتفك.',
      toastMirrorPrompt: 'لم يبدأ التحميل؟',
      toastMirrorAction: 'اضغط هنا لإعادة التحميل المباشر',
      toastCloseAria: 'إغلاق الإشعار',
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
      downloadMetaAndroid: 'Android 8.0+',
      downloadMetaFree: 'Free & Ad-Free',
      downloadMetaInstall: 'Install guide',
      abiToggleTitle: 'Other architectures & mirror links',
      abiRecommended: 'Detected',
      abiDownloadBtn: 'Download APK',
      abiItems: {
        'arm64-v8a': {
          label: 'arm64-v8a',
          desc: 'Modern Android phones (64-bit)',
        },
        'armeabi-v7a': {
          label: 'armeabi-v7a',
          desc: 'Older Android devices (32-bit)',
        },
        x86_64: {
          label: 'x86_64',
          desc: 'x86 tablets & emulators',
        },
        universal: {
          label: 'universal',
          desc: 'Universal APK compatible with all devices',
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
      historyLoading: 'Loading version history…',
      historyEmpty: 'You are viewing the latest available LinkDrop release.',

      /* Install Guide */
      installEyebrow: 'Direct Install',
      installTitle: 'Install LinkDrop in 3 steps',
      installSubtitle: 'Official signed APK ready for direct installation on Android.',
      installSteps: [
        {
          title: 'Download the APK',
          desc: 'Tap the download button above to save the right build for your device.',
        },
        {
          title: 'Allow browser installs',
          desc: 'When opening the file, enable "Allow from this source" once if Android prompts you.',
        },
        {
          title: 'Open LinkDrop',
          desc: 'Tap Install and start saving videos and audio offline with zero ads.',
        },
      ],

      /* Footer & Toast */
      adLabel: 'Advertisement',
      footerNote: 'Free, ad-free Android app running directly on your device.',
      footerReleases: 'Release Notes',
      toastTitle: 'LinkDrop download started',
      toastSub: 'Open the downloaded APK file to install it on Android.',
      toastMirrorPrompt: "Didn't start?",
      toastMirrorAction: 'Click here to retry direct download',
      toastCloseAria: 'Dismiss notification',
    },
  };

  /* ------------------------------------------------------------------------
     State
  ------------------------------------------------------------------------ */
  const state = {
    lang: getInitialLang(),
    theme: getInitialTheme(),
    version: '1.8.0',
    versionData: null,
    apkMap: { ...DEFAULT_APK_MAP },
    detectedArch: detectArchitecture(),
    totalDownloads: getLastSavedDownloadTotal(),
    downloadsStatus: 'loading', // 'loading' | 'ready' | 'unavailable'
    activeMockupTab: 0,
    activeMockupQuality: '1080p',
  };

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

  function detectArchitecture() {
    const ua = (navigator.userAgent || '').toLowerCase();
    if (ua.includes('x86_64') || ua.includes('x86;')) return 'x86_64';
    if ((ua.includes('armv7') || ua.includes('armeabi')) && !ua.includes('arm64') && !ua.includes('aarch64')) {
      return 'armeabi-v7a';
    }
    return 'arm64-v8a';
  }

  /* ------------------------------------------------------------------------
     Consumer-Friendly Jargon Sanitizer & Release Notes Parser
     Supports:
     1) Structured schema: features.{en,ar} & fixes.{en,ar} (or improvements.{en,ar})
     2) Legacy schema: release_notes.{en,ar} or release_notes_en / release_notes_ar
     3) GitHub release body markdown lines
  ------------------------------------------------------------------------ */
  const JARGON_PATTERNS_EN = [
    [/\b(MediaMuxer|fMP4|ctts|SHA-256|FLAG_SECURE|R8|ProGuard|CI\/CD|CI|Gradle|APK signature|byte-bounds|interleaving|buffer-bounds|timestamp alignment)\b/gi, ''],
    [/\b(data-sjs|GraphQL|mobile API|itag\s*\d+|DASH|avc1|mp4a|H\.264|AAC)\b/gi, ''],
    [/\(such as [^)]*\)/gi, ''],
    [/\(\s*\)/g, ''],
    [/\s*,\s*,+/g, ', '],
    [/\s+\+/g, ''],
    [/\s{2,}/g, ' '],
  ];

  const JARGON_PATTERNS_AR = [
    [/\b(MediaMuxer|fMP4|ctts|SHA-256|FLAG_SECURE|R8|ProGuard|CI\/CD|CI|Gradle|data-sjs|GraphQL|mobile API|itag\s*\d+|DASH|avc1|mp4a|H\.264|AAC)\b/gi, ''],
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

    const lower = text.toLowerCase();

    // Known rich consumer rewrites for legacy technical release notes
    if (lang === 'en') {
      if (lower.includes('zero-stutter youtube') || (lower.includes('youtube') && (lower.includes('mediamuxer') || lower.includes('dash') || lower.includes('itag')))) {
        return 'Smoother, stutter-free YouTube video playback across all quality options.';
      }
      if (lower.includes('instagram') && lower.includes('music') && (lower.includes('data-sjs') || lower.includes('graphql') || lower.includes('mp4'))) {
        return 'Save Instagram photo posts with music as playable MP4 videos directly on your phone.';
      }
      if (lower.includes('direct share') && lower.includes('offline mode')) {
        return 'Direct Share from YouTube, Instagram, TikTok, Facebook, and X, plus Offline Mode with quick access to Downloads and Private Vault.';
      }
      if (lower.includes('download & update notifications') || lower.includes('extract audio (m4a)')) {
        return 'Live download progress and update notifications, direct file sharing, offline audio extraction (M4A), and a link reporter in Settings.';
      }
      if (lower.includes('flag_secure') || lower.includes('private vault')) {
        if (lower.includes('flag_secure')) {
          return 'Enhanced Private Vault screen protection to keep private media hidden from screenshots and app switchers.';
        }
      }
      if (lower.includes('sha-256') || lower.includes('checksum') || lower.includes('r8')) {
        return 'Improved app security, reliability, and smaller download size.';
      }
    } else {
      if (text.includes('تشغيل يوتيوب بدون تقطيع') || (text.includes('يوتيوب') && (text.includes('MediaMuxer') || text.includes('DASH')))) {
        return 'تشغيل سلس لفيديوهات يوتيوب بدون تقطيع عبر جميع خيارات الجودة.';
      }
      if (text.includes('إنستغرام') && text.includes('الموسيقى') && text.includes('MP4')) {
        return 'حفظ منشورات صور إنستغرام المصحوبة بالموسيقى كفيديو MP4 قابل للتشغيل مباشرة على هاتفك.';
      }
      if (text.includes('المشاركة المباشرة') && text.includes('وضع عدم الاتصال')) {
        return 'المشاركة المباشرة من يوتيوب وإنستغرام وتيك توك وفيسبوك وX، مع وضع عدم الاتصال للوصول السريع للتنزيلات والخزنة السرية.';
      }
      if (text.includes('إشعارات التنزيل') && text.includes('استخراج الصوت')) {
        return 'إشعارات مباشرة لتقدم التنزيل والتحديثات، مشاركة الملفات مباشرة، استخراج الصوت (M4A) بدون إنترنت، ومُبلّغ للروابط في الإعدادات.';
      }
      if (lower.includes('flag_secure')) {
        return 'حماية إضافية لشاشة الخزنة السرية لمنع لقطات الشاشة وحفظ خصوصيتك.';
      }
      if (lower.includes('sha-256') || lower.includes('r8')) {
        return 'تحسين الأمان واستقرار التطبيق وتقليل حجم التنزيل.';
      }
    }

    // Generic jargon scrubbing for any other release note line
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
      return /(إصلاح|تحسين|تقطيع|استقرار|أسرع|سلس|معالجة|أداء|توافق|حماية إضافية|تقليل)/.test(line);
    }
    return /\b(fix|fixed|fixes|improve|improved|improvement|smoother|stutter|stability|faster|reliable|reliability|crash|bug|patch|optimize|optimized|security)\b/.test(
      lower
    );
  }

  function parseWhatsNew(versionData, lang) {
    const features = [];
    const fixes = [];

    if (!versionData || typeof versionData !== 'object') {
      return { features, fixes };
    }

    // 1. Forward-compatible structured schema: features.{en,ar} & fixes.{en,ar}
    const structuredFeatures = versionData.features && Array.isArray(versionData.features[lang])
      ? versionData.features[lang]
      : null;
    const structuredFixes =
      (versionData.fixes && Array.isArray(versionData.fixes[lang]) && versionData.fixes[lang]) ||
      (versionData.improvements && Array.isArray(versionData.improvements[lang]) && versionData.improvements[lang]) ||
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

    // 2. Backward-compatible schema: release_notes.{en,ar} OR release_notes_en / release_notes_ar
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
     Public APK URL Resolution (Host-Relative ./<filename> from version.json)
  ------------------------------------------------------------------------ */
  function extractApkFilename(urlOrPath) {
    if (typeof urlOrPath !== 'string') return null;
    const clean = urlOrPath.trim().split(/[?#]/)[0];
    const filename = clean.split('/').pop();
    if (!filename || !filename.toLowerCase().endsWith('.apk')) return null;
    return filename;
  }

  function buildApkMap(versionData) {
    const map = {};

    if (versionData && typeof versionData === 'object') {
      if (versionData.apk_urls && typeof versionData.apk_urls === 'object') {
        Object.entries(versionData.apk_urls).forEach(([arch, url]) => {
          const filename = extractApkFilename(url);
          if (filename) {
            map[arch] = { filename, href: `./${filename}` };
          }
        });
      }

      if (typeof versionData.apk_url === 'string') {
        const filename = extractApkFilename(versionData.apk_url);
        if (filename) {
          map.universal = { filename, href: `./${filename}` };
        }
      }
    }

    if (!map.universal) {
      map.universal = { ...DEFAULT_APK_MAP.universal };
    }

    return Object.keys(map).length > 0 ? map : { ...DEFAULT_APK_MAP };
  }

  function getPrimaryArch() {
    // Always default the main download button to the universal APK (data.apk_url / app-release.apk)
    return 'universal';
  }

  function getApkEntry(arch) {
    if (arch && state.apkMap[arch]) return state.apkMap[arch];
    const primary = getPrimaryArch();
    return state.apkMap[primary] || DEFAULT_APK_MAP.universal;
  }

  function getOrderedArchKeys() {
    const preferred = ['arm64-v8a', 'armeabi-v7a', 'x86_64', 'universal'];
    const ordered = preferred.filter((arch) => Boolean(state.apkMap[arch]));
    Object.keys(state.apkMap).forEach((arch) => {
      if (!ordered.includes(arch)) ordered.push(arch);
    });
    return ordered;
  }

  /* ------------------------------------------------------------------------
     Data Fetching: version.json + Public Download Counter (CounterAPI + localStorage)
  ------------------------------------------------------------------------ */
  async function loadVersionJson() {
    try {
      const res = await fetch(`./version.json?t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      if (!data || typeof data !== 'object') return;
      state.versionData = data;
      state.apkMap = buildApkMap(data);
      if (typeof data.latest_version === 'string' && data.latest_version.trim()) {
        state.version = data.latest_version.trim().replace(/^v/i, '');
      }
      renderDynamicData();
    } catch {
      // Keep verified defaults gracefully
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

    if (state.totalDownloads !== null) {
      state.downloadsStatus = 'ready';
    } else {
      state.downloadsStatus = 'unavailable';
    }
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
     Rendering Helpers (Safe DOM APIs — No innerHTML for untrusted text)
  ------------------------------------------------------------------------ */
  function setText(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  }

  function formatNumber(n, lang) {
    try {
      return new Intl.NumberFormat(lang === 'ar' ? 'en-US' : 'en-US').format(n);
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
    if (themeMeta) themeMeta.setAttribute('content', state.theme === 'light' ? '#F8FAFC' : '#0D0F14');

    // Theme icon visibility
    const sunIcon = document.getElementById('icon-sun');
    const moonIcon = document.getElementById('icon-moon');
    const themeBtn = document.getElementById('theme-toggle');
    if (sunIcon && moonIcon) {
      sunIcon.hidden = state.theme !== 'dark';
      moonIcon.hidden = state.theme !== 'light';
    }
    if (themeBtn) {
      themeBtn.setAttribute('aria-label', state.theme === 'dark' ? t.themeToLightAria : t.themeToDarkAria);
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
    setText('meta-android', t.downloadMetaAndroid);
    setText('meta-free', t.downloadMetaFree);
    setText('meta-install-link', t.downloadMetaInstall);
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

    // Install section
    setText('install-eyebrow', t.installEyebrow);
    setText('install-title', t.installTitle);
    setText('install-subtitle', t.installSubtitle);
    t.installSteps.forEach((step, idx) => {
      setText(`install-title-${idx}`, step.title);
      setText(`install-desc-${idx}`, step.desc);
    });

    // Ad slot captions & landmarks
    document.querySelectorAll('[data-ad-label]').forEach((el) => {
      el.textContent = t.adLabel;
    });
    document.querySelectorAll('.ad-slot-section').forEach((el) => {
      el.setAttribute('aria-label', t.adLabel);
    });

    // Footer & Toast
    setText('footer-note', t.footerNote);
    setText('footer-releases-link', t.footerReleases);
    setText('toast-title', t.toastTitle);
    setText('toast-sub', t.toastSub);
    setText('toast-mirror-prompt', t.toastMirrorPrompt);
    setText('toast-mirror-link', t.toastMirrorAction);
    const toastClose = document.getElementById('toast-close');
    if (toastClose) toastClose.setAttribute('aria-label', t.toastCloseAria);
  }

  function renderDownloadLinks() {
    const t = COPY[state.lang];
    const v = state.version;

    setText('hero-version-pill', `v${v}`);
    setText('primary-download-version', `v${v}`);
    setText('footer-version', `v${v}`);
    setText('whats-new-title', t.whatsNewTitle(v));

    // Primary button defaults to the universal APK (data.apk_url / app-release.apk)
    const primaryArch = getPrimaryArch();
    const primaryEntry = getApkEntry(primaryArch);
    const primaryBtn = document.getElementById('primary-download-btn');
    if (primaryBtn) {
      primaryBtn.href = primaryEntry.href;
      primaryBtn.setAttribute('download', primaryEntry.filename);
      primaryBtn.dataset.arch = primaryArch;
    }

    // Update toast fallback direct link
    const toastMirror = document.getElementById('toast-mirror-link');
    if (toastMirror) {
      toastMirror.href = primaryEntry.href;
      toastMirror.setAttribute('download', primaryEntry.filename);
    }

    // Render expandable ABI rows strictly from verified version.json APK entries
    const abiList = document.getElementById('abi-list');
    if (!abiList) return;
    abiList.textContent = '';

    const detectedBadgeArch = state.apkMap[state.detectedArch] ? state.detectedArch : primaryArch;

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

      if (arch === detectedBadgeArch) {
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

      const actions = document.createElement('div');
      actions.className = 'abi-actions';

      const downloadLink = document.createElement('a');
      downloadLink.className = 'abi-download-link';
      downloadLink.href = entry.href;
      downloadLink.setAttribute('download', entry.filename);
      downloadLink.textContent = t.abiDownloadBtn;
      downloadLink.addEventListener('click', () => {
        incrementDownloadCounter();
        showDownloadToast(arch);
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
      el.textContent = t.downloadsMetric(formatNumber(state.totalDownloads, state.lang));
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
        : [];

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
     Interactive UI Controls (Mockup Tabs, Quality Pills, Download Toast)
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

  let toastTimer = null;
  function showDownloadToast(arch) {
    const toast = document.getElementById('download-toast');
    const mirror = document.getElementById('toast-mirror-link');
    if (mirror) {
      const entry = getApkEntry(arch || getPrimaryArch());
      mirror.href = entry.href;
      mirror.setAttribute('download', entry.filename);
    }
    if (!toast) return;
    toast.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 10000);
  }

  function hideDownloadToast() {
    const toast = document.getElementById('download-toast');
    if (toast) toast.hidden = true;
    if (toastTimer) clearTimeout(toastTimer);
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
        incrementDownloadCounter();
        showDownloadToast(primaryDownloadBtn.dataset.arch || getPrimaryArch());
      });
    }

    const toastMirrorLink = document.getElementById('toast-mirror-link');
    if (toastMirrorLink) {
      toastMirrorLink.addEventListener('click', () => {
        incrementDownloadCounter();
      });
    }

    const toastClose = document.getElementById('toast-close');
    if (toastClose) {
      toastClose.addEventListener('click', hideDownloadToast);
    }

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
