/*!
 * Google Analytics 4 — anas-alghamdi.sa
 * ملف تتبع واحد لكل صفحات الموقع (العربي والإنجليزي)
 * - لا يغيّر التصميم، ويحمّل مكتبة Google بعد اكتمال تحميل الصفحة
 * - لا يرسل أي بيانات شخصية (لا روابط واتساب/اتصال، لا أرقام، لا نصوص من الزائر)
 */
(function (w, d) {
  'use strict';

  var ID = 'G-WC7C2G2D1Z';
  var PROD_HOSTS = /^(www\.)?anas-alghamdi\.sa$/i;   // التتبع يشتغل على الدومين الرسمي فقط

  // ---------- منع التكرار: تشغيل واحد فقط حتى لو انضاف الملف مرتين ----------
  if (w.__anasGA) return;
  w.__anasGA = true;
  var dl = w.dataLayer = w.dataLayer || [];
  for (var i = 0; i < dl.length; i++) {
    if (dl[i] && dl[i][0] === 'config' && dl[i][1] === ID) return;   // كود GA4 موجود مسبقًا
  }

  // ---------- تخزين آمن (بعض المتصفحات تمنع التخزين) ----------
  function store(kind) {
    var s = null;
    try { s = w[kind]; var k = '__t'; s.setItem(k, '1'); s.removeItem(k); } catch (e) { s = null; }
    return {
      get: function (k) { try { return s ? s.getItem(k) : null; } catch (e) { return null; } },
      set: function (k, v) { try { if (s) s.setItem(k, v); } catch (e) {} },
      del: function (k) { try { if (s) s.removeItem(k); } catch (e) {} }
    };
  }
  var LS = store('localStorage'), SS = store('sessionStorage');
  var qs = new URLSearchParams(w.location.search);

  // ---------- استثناء زياراتك أنت: ?notrack=1 يوقف التتبع على جهازك، ?notrack=0 يرجّعه ----------
  if (qs.has('notrack')) { qs.get('notrack') === '0' ? LS.del('anas_notrack') : LS.set('anas_notrack', '1'); }

  // ---------- الخصوصية: احترام إشارة "عدم التتبع" من المتصفح ----------
  var nav = w.navigator || {};
  var optedOut = nav.globalPrivacyControl === true || nav.doNotTrack === '1' || w.doNotTrack === '1' ||
                 LS.get('anas_notrack') === '1' || LS.get('anas_consent') === 'denied';
  var isProd = PROD_HOSTS.test(w.location.hostname);

  function gtag() { dl.push(arguments); }
  w.gtag = w.gtag || gtag;

  // واجهة صغيرة للاستخدام لاحقًا (شريط موافقة / نموذج تواصل)
  var api = w.anasAnalytics = {
    enabled: isProd && !optedOut,
    grantConsent: function () { LS.set('anas_consent', 'granted'); gtag('consent', 'update', { analytics_storage: 'granted' }); },
    denyConsent: function () { LS.set('anas_consent', 'denied'); gtag('consent', 'update', { analytics_storage: 'denied' }); w['ga-disable-' + ID] = true; },
    formSuccess: function () {},
    track: function () {}
  };

  if (!isProd || optedOut) {
    if (optedOut) w['ga-disable-' + ID] = true;
    return;   // معاينات محلية، روابط Vercel التجريبية، أو زائر رافض للتتبع
  }

  // ---------- وضع الموافقة (Consent Mode v2) ----------
  // الإعلانات وتخصيصها مقفلة للجميع دائمًا. التحليلات: مقفلة افتراضيًا لزوار أوروبا وبريطانيا وسويسرا
  // (تُرسل إشارات مجهولة بدون كوكيز)، ومفعّلة لباقي الدول.
  var EEA = ['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV','LT','LU','MT','NL',
             'PL','PT','RO','SK','SI','ES','SE','IS','LI','NO','GB','CH'];
  var DENY_ADS = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', personalization_storage: 'denied' };
  gtag('consent', 'default', Object.assign({ analytics_storage: 'denied', region: EEA }, DENY_ADS));
  gtag('consent', 'default', Object.assign({ analytics_storage: 'granted' }, DENY_ADS));
  if (LS.get('anas_consent') === 'granted') gtag('consent', 'update', { analytics_storage: 'granted' });
  gtag('set', 'ads_data_redaction', true);

  // ---------- تنظيف الروابط من أي بيانات شخصية ----------
  var KEEP = /^(utm_[a-z_]+|gclid|gbraid|wbraid|dclid|srsltid|_gl)$/i;   // كل معاملات UTM + معرّفات Google
  function cleanURL(u) {
    try {
      var x = new URL(u, w.location.href), q = new URLSearchParams();
      x.searchParams.forEach(function (v, k) { if (KEEP.test(k) && !/@|%40/.test(v)) q.append(k, v); });
      x.search = q.toString(); x.hash = '';
      x.pathname = x.pathname.replace(/\/index\.html$/i, '/');   // "/" و "/index.html" نفس الصفحة
      return x.href;
    } catch (e) { return w.location.origin + '/'; }
  }
  function cleanReferrer() {
    var r = d.referrer;
    if (!r) return '';
    try {
      var x = new URL(r);
      if (x.host === w.location.host) return cleanURL(r);
      return x.protocol === 'http:' || x.protocol === 'https:' ? x.origin + '/' : x.protocol + '//' + x.host + '/';
    } catch (e) { return ''; }
  }

  // ---------- مصدر الزيارة: LinkedIn / Instagram / X / Snapchat / Google / مباشر ----------
  function fromHost(h) {
    h = (h || '').toLowerCase();
    if (/(^|\.)(linkedin\.com|lnkd\.in)$|linkedin/.test(h)) return 'linkedin';
    if (/(^|\.)instagram\.com$|instagram/.test(h)) return 'instagram';
    if (/(^|\.)(x\.com|twitter\.com|t\.co)$/.test(h)) return 'x';
    if (/(^|\.)snapchat\.com$|snapchat/.test(h)) return 'snapchat';
    if (/(^|\.)google\.[a-z]{2,3}(\.[a-z]{2})?$|googlequicksearchbox/.test(h)) return 'google';
    if (/(^|\.)(facebook\.com|fb\.com|fb\.me)$|facebook\.katana/.test(h)) return 'facebook';
    if (/(^|\.)(whatsapp\.com|wa\.me)$/.test(h)) return 'whatsapp';
    if (/(^|\.)(tiktok\.com)$/.test(h)) return 'tiktok';
    if (/(^|\.)(chatgpt\.com|openai\.com|perplexity\.ai|gemini\.google\.com|claude\.ai)$/.test(h)) return 'ai_assistant';
    if (/(^|\.)(bing\.com|duckduckgo\.com|yahoo\.com|yandex\.[a-z]+)$/.test(h)) return 'other_search';
    return 'referral';
  }
  function fromUTM(s) {
    s = (s || '').toLowerCase().trim();
    if (/linkedin|lnkd/.test(s)) return 'linkedin';
    if (/instagram|^ig$|^insta/.test(s)) return 'instagram';
    if (/^x$|^x\.com$|twitter|^t\.co$/.test(s)) return 'x';
    if (/snapchat|^snap$|^sc$/.test(s)) return 'snapchat';
    if (/google/.test(s)) return 'google';
    if (/facebook|^fb$|^meta$/.test(s)) return 'facebook';
    if (/whatsapp|^wa$/.test(s)) return 'whatsapp';
    if (/tiktok/.test(s)) return 'tiktok';
    return 'other_campaign';
  }
  function fromInApp(ua) {
    if (/Instagram/i.test(ua)) return 'instagram';
    if (/LinkedInApp/i.test(ua)) return 'linkedin';
    if (/Snapchat/i.test(ua)) return 'snapchat';
    if (/Twitter|TwitterAndroid/i.test(ua)) return 'x';
    if (/FBAN|FBAV|FB_IAB/i.test(ua)) return 'facebook';
    if (/musical_ly|BytedanceWebview|TikTok/i.test(ua)) return 'tiktok';
    return '';
  }
  function trafficPlatform() {
    var src = qs.get('utm_source'), ref = '', refHost = '';
    try { if (d.referrer) { var u = new URL(d.referrer); refHost = u.hostname; ref = u.host; } } catch (e) {}
    var internal = ref && ref === w.location.host;
    var p = '';
    if (src) p = fromUTM(src);
    else if (refHost && !internal) p = fromHost(refHost);
    else if (fromInApp(nav.userAgent || '')) p = fromInApp(nav.userAgent || '');
    var saved = SS.get('anas_platform');
    if (p) { SS.set('anas_platform', p); return p; }      // زيارة جديدة من مصدر معروف
    if (saved) return saved;                               // تنقّل داخلي أو تحديث للصفحة
    SS.set('anas_platform', 'direct');
    return 'direct';
  }

  var LANG = (d.documentElement.getAttribute('lang') || 'ar').slice(0, 2).toLowerCase();
  var PLATFORM = trafficPlatform();
  if (qs.get('ga_debug') === '1') SS.set('anas_ga_debug', '1');
  var DEBUG = SS.get('anas_ga_debug') === '1';

  gtag('js', new Date());
  gtag('set', {
    site_language: LANG,
    traffic_platform: PLATFORM,
    content_group: LANG === 'en' ? 'English' : 'Arabic'
  });
  var cfg = {
    page_location: cleanURL(w.location.href),
    page_referrer: cleanReferrer(),
    page_title: d.title,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    cookie_expires: 34128000   // 13 شهر بدل سنتين
  };
  if (DEBUG) cfg.debug_mode = true;   // يظهر في DebugView (لا تمرر false أبدًا)
  gtag('config', ID, cfg);            // page_view واحد فقط لكل صفحة

  // ---------- إرسال الأحداث مع منع التكرار ----------
  var lastHit = {}, pageOnce = {};
  function send(name, params) {
    params = params || {};
    var key = name + '|' + JSON.stringify(params), now = Date.now();
    if (lastHit[key] && now - lastHit[key] < 1500) return false;   // ضغطتين متتاليتين = حدث واحد
    lastHit[key] = now;
    gtag('event', name, params);
    return true;
  }
  function oncePerPage(k) { if (pageOnce[k]) return false; pageOnce[k] = 1; return true; }
  function oncePerSession(k) {
    if (SS.get('anas_once_' + k)) return false;
    SS.set('anas_once_' + k, '1');
    return !pageOnce['s_' + k] && (pageOnce['s_' + k] = 1);
  }

  // ---------- مؤشر اهتمام العميل المحتمل (لكل جلسة) ----------
  // warm: تصفح واهتمام (أقسام الخدمات + تمرير + وقت) — hot: ضغط زر طلب خدمة أو تواصل
  var WARM_AT = 6;
  function score(points, reason) {
    var s = (parseInt(SS.get('anas_lead_score'), 10) || 0) + points;
    SS.set('anas_lead_score', String(s));
    if (s >= WARM_AT && !SS.get('anas_once_intent_hot') && oncePerSession('intent_warm')) {
      send('lead_intent', { lead_level: 'warm', lead_score: s, lead_trigger: reason });
    }
  }
  function hot(reason) {
    if (!oncePerSession('intent_hot')) return;
    oncePerSession('intent_warm');   // لو وصل hot مباشرة ما نرسل warm بعده
    send('lead_intent', { lead_level: 'hot', lead_score: parseInt(SS.get('anas_lead_score'), 10) || 0, lead_trigger: reason });
  }

  var SECTION_NAMES = { top: 'hero' };
  var SECTION_POINTS = { services: 1, process: 1, solutions: 1, value: 1, why: 1, contact: 1 };
  function sectionOf(el) {
    if (el.closest('.site-header')) return 'header';
    if (el.closest('footer')) return 'footer';
    var s = el.closest('section[id]');
    return s ? (SECTION_NAMES[s.id] || s.id) : 'page';
  }
  function label(el) {
    return (el.textContent || el.getAttribute('aria-label') || '').replace(/\s+/g, ' ').replace(/\+?\d[\d\s-]{6,}\d/g, '').trim().slice(0, 100);
  }

  function lead(method, location, source) {
    if (oncePerSession('lead_' + method)) {
      send('generate_lead', { lead_source: source, contact_method: method, cta_location: location });
    }
  }

  // ---------- الضغطات: واتساب / اتصال / بريد / طلب الخدمة / تغيير اللغة ----------
  d.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '', loc = sectionOf(a), m = '';
    if (/^(https?:)?\/\/(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com|chat\.whatsapp\.com)\//i.test(href) || /^whatsapp:/i.test(href)) m = 'whatsapp';
    else if (/^tel:/i.test(href)) m = 'phone';
    else if (/^mailto:/i.test(href)) m = 'email';

    if (m) {
      var evt = { whatsapp: 'whatsapp_click', phone: 'phone_click', email: 'email_click' }[m];
      if (send(evt, { contact_method: m, cta_location: loc, link_text: label(a) })) {
        lead(m, loc, m + '_click');
        hot(evt);
      }
      return;
    }
    var sp = /^(https?:)?\/\/(www\.)?(x\.com|twitter\.com)\//i.test(href) ? 'x' :
             /^(https?:)?\/\/([a-z]+\.)?linkedin\.com\//i.test(href) ? 'linkedin' : '';
    if (sp) {   // الضغط على حساب X أو LinkedIn
      send('social_click', { social_platform: sp, cta_location: loc });
      return;
    }
    if (a.hasAttribute('hreflang')) {
      send('language_switch', { from_language: LANG, to_language: (a.getAttribute('hreflang') || '').slice(0, 2), cta_location: loc });
      return;
    }
    if (href === '#contact' || a.hasAttribute('data-ga-cta')) {
      var type = loc === 'services' ? 'service_request' : 'contact_navigation';
      if (send('cta_click', { cta_type: type, cta_location: loc, link_text: label(a) })) hot('cta_click');
    }
  }, true);

  // ---------- نموذج التواصل (لا يوجد حاليًا — جاهز لو انضاف) ----------
  // بعد نجاح الإرسال فقط: window.anasAnalytics.formSuccess('contact_form')
  api.formSuccess = function (formName) {
    var f = String(formName || 'contact_form').replace(/[^\w-]/g, '').slice(0, 40);
    if (oncePerSession('form_' + f)) {
      send('form_submit_success', { form_name: f });
      lead('form', 'contact', 'form_submit');
      hot('form_submit_success');
    }
  };
  api.track = function (name, params) { if (/^[a-z][a-z0-9_]{0,39}$/.test(name)) send(name, params || {}); };

  // ---------- مشاهدة الأقسام (مرة واحدة لكل قسم في الصفحة) ----------
  if ('IntersectionObserver' in w) {
    var secs = d.querySelectorAll('section[id]'), th = [];
    for (var t = 0; t <= 20; t++) th.push(t / 20);
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var need = Math.min(en.boundingClientRect.height, w.innerHeight) * 0.5;   // نص القسم أو نص الشاشة
        if (en.intersectionRect.height < need) return;
        var id = en.target.id, name = SECTION_NAMES[id] || id;
        io.unobserve(en.target);
        if (!oncePerPage('sec_' + id)) return;
        send('section_view', { section_id: name, section_position: Array.prototype.indexOf.call(secs, en.target) + 1 });
        if (SECTION_POINTS[name] && oncePerSession('secpts_' + name)) score(SECTION_POINTS[name], 'section_' + name);
      });
    }, { threshold: th });
    for (var s = 0; s < secs.length; s++) io.observe(secs[s]);
  }

  // ---------- نسبة التمرير 25% / 50% / 75% / 100% (مرة لكل نسبة في الصفحة) ----------
  var MARKS = [25, 50, 75, 100], ticking = false;
  function checkDepth() {
    ticking = false;
    var de = d.documentElement, max = de.scrollHeight - w.innerHeight;
    var y = w.pageYOffset || de.scrollTop || 0;
    var pct = max <= 2 ? 100 : (y / max) * 100;
    if (y + w.innerHeight >= de.scrollHeight - 2) pct = 100;
    for (var k = 0; k < MARKS.length; k++) {
      if (pct >= MARKS[k] && oncePerPage('depth_' + MARKS[k])) {
        send('scroll_depth', { percent_scrolled: MARKS[k] });
        if (MARKS[k] === 75 && oncePerSession('depthpts_75')) score(1, 'scroll_75');
      }
    }
  }
  w.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; (w.requestAnimationFrame || setTimeout)(checkDepth); }
  }, { passive: true });

  // ---------- وقت التفاعل الفعلي: 45 ثانية والصفحة ظاهرة ----------
  var visibleSec = 0, timer = setInterval(function () {
    if (d.visibilityState !== 'visible') return;
    visibleSec += 5;
    if (visibleSec >= 45) { clearInterval(timer); if (oncePerSession('engaged45')) score(2, 'engaged_45s'); }
  }, 5000);

  // ---------- تحميل مكتبة Google بعد اكتمال الصفحة (لا تأثير على السرعة) ----------
  var loaded = false;
  function loadTag() {
    if (loaded) return; loaded = true;
    if (d.querySelector('script[src*="googletagmanager.com/gtag/js"]')) return;
    var sc = d.createElement('script');
    sc.async = true;
    sc.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    d.head.appendChild(sc);
  }
  function soon() { (w.requestIdleCallback || function (f) { setTimeout(f, 1); })(loadTag, { timeout: 2000 }); }
  if (d.readyState === 'complete') soon(); else w.addEventListener('load', soon, { once: true });
  ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) {
    w.addEventListener(ev, loadTag, { once: true, passive: true });   // أول تفاعل قبل اكتمال التحميل
  });
  setTimeout(loadTag, 4000);
})(window, document);
