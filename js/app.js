import {
  DEFAULT_ADMIN_PRIVATE_CONFIG,
  DEFAULT_ANALYTICS_SUMMARY,
  DEFAULT_INGREDIENT_PRICES,
  DEFAULT_SHOP_CONFIG,
  DEFAULT_STOCK_CONFIG,
  MIGROS_INGREDIENTS_CATALOG,
  ORDER_STAGES,
  PRODUCT_NAME,
  addBaciStaffMember,
  applyCustomerBulkPaymentInFirestore,
  bulkUpdateOrderStatusInFirestore,
  checkIsBaciUser,
  completeGoogleBridgeSignIn,
  createOrderInFirestore,
  decrementReadyStockAfterOrder,
  deleteOrderInFirestore,
  formatPhoneDisplay,
  formatTimestampHourMin,
  getMyCustomerProfile,
  getOrderPaidAmount,
  getOrderRemainingAmount,
  getOwnedOrderByCode,
  getTurkeyDateKey,
  isAdminUser,
  normalizePhone,
  recordSiteVisit,
  removeBaciStaffMember,
  saveAdminPrivateConfig,
  saveIngredientsConfig,
  saveShopConfig,
  saveStockConfig,
  signOutUser,
  startGoogleRedirectSignIn,
  subscribeAdminAnalytics,
  subscribeAdminPrivateConfig,
  subscribeAllCustomersForAdmin,
  subscribeAllOrdersForAdmin,
  subscribeAuth,
  subscribeBaciStaffForAdmin,
  subscribeIngredientsConfig,
  subscribeMyOrders,
  subscribeShopConfig,
  subscribeStockConfig,
  timestampToMillis,
  updateOrderPaymentInFirestore,
  updateOrderStatusInFirestore
} from './firebase.js';
import {
  HATCE_COOKING_TIPS,
  getAnimatedHatceTipAvatarSvg,
  getFactorySceneSvg
} from './scenes.js';

const LOCAL_KEYS = {
  LAST_CODE: 'hb_manti_last_order_code_v3',
  PROFILE_CACHE: 'hb_manti_profile_cache_v3',
  PENDING_AUTH: 'hb_manti_pending_auth_v1',
  VISITOR_ID: 'hb_manti_visitor_id_v1',
  LAST_VISIT_DATE: 'hb_manti_last_visit_date_v1'
};

const KILO_PRESETS = [1, 2, 3, 4, 5];

const HERO_SLIDES = [
  {
    tag: 'Sofranızda 10 dakikada hazır',
    desc: 'Günlük taze hazırlanır, soğuk zincirle adresinize teslim edilir.'
  },
  {
    tag: 'Oklavayla incecik el açması hamur',
    desc: 'Söke unu ve organik yumurtayla yoğrulur, %100 dana kıymayla bükülür.'
  },
  {
    tag: 'Tane tane el bükümü çiğ mantı',
    desc: 'Katkısız, koruyucusuz günlük üretim — pişirmeye hazır teslim.'
  },
  {
    tag: 'Hijyenik 1 kg soğuk paketler',
    desc: 'Tam gramajında tartılıp soğuk muhafaza ile teslimat noktanıza ulaşır.'
  }
];

const STAGE_ICONS = {
  alindi: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="m9 14 2 2 4-4"/></svg>`,
  hazirlaniyor: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6Z"/><line x1="6" y1="17" x2="18" y2="17"/></svg>`,
  paketlendi: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M16.5 9.4 7.55 4.24"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.29 7 12 12 20.71 7"/><line x1="12" y1="22" x2="12" y2="12"/></svg>`,
  yolda: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 17h4V5H2v12h3"/><path d="M20 17h2v-3.34a4 4 0 0 0-1.17-2.83L19 9h-5v8h1"/><circle cx="7.5" cy="17.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/></svg>`,
  teslim: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`
};

function lsGet(key) {
  try { return window.localStorage.getItem(key); } catch { return null; }
}
function lsSet(key, val) {
  try { window.localStorage.setItem(key, val); } catch {}
}

function savePendingAuthCtx(ctx) {
  const json = JSON.stringify({ ...ctx, ts: Date.now() });
  try { window.sessionStorage.setItem(LOCAL_KEYS.PENDING_AUTH, json); } catch {}
  try { window.localStorage.setItem(LOCAL_KEYS.PENDING_AUTH, json); } catch {}
}

function consumePendingAuthCtx() {
  let raw = null;
  try { raw = window.sessionStorage.getItem(LOCAL_KEYS.PENDING_AUTH); } catch {}
  if (!raw) {
    try { raw = window.localStorage.getItem(LOCAL_KEYS.PENDING_AUTH); } catch {}
  }
  try { window.sessionStorage.removeItem(LOCAL_KEYS.PENDING_AUTH); } catch {}
  try { window.localStorage.removeItem(LOCAL_KEYS.PENDING_AUTH); } catch {}
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (parsed && (!parsed.ts || Date.now() - parsed.ts < 15 * 60 * 1000)) {
      return parsed;
    }
  } catch {}
  return null;
}

const state = {
  activeView: 'order', // 'order' | 'kitchen' | 'track' | 'admin' | 'baci'
  orderStep: 1, // 1: Mantı Vitrini & Kilo | 2: Akıllı Teslimat & Onay
  editingAddress: false,
  lastTrayKilos: 0,
  heroSlideIdx: 0,
  shopConfig: { ...DEFAULT_SHOP_CONFIG, quickSites: [...DEFAULT_SHOP_CONFIG.quickSites] },
  stockConfig: { ...DEFAULT_STOCK_CONFIG },
  ingredientsConfig: { prices: { ...DEFAULT_INGREDIENT_PRICES }, updatedAt: null },
  adminPrivateConfig: { ...DEFAULT_ADMIN_PRIVATE_CONFIG },
  selectedKilos: 1,
  selectedDeliveryPoint: '',
  workshopPreviewStage: 'factory',
  submittingOrder: false,
  completingAuth: false,

  authUser: null,
  isBaci: false,
  baciStaffName: '',
  welcomedAdmin: false,
  welcomedBaci: false,
  customerProfile: null,
  myOrders: [],
  selectedTrackCode: '',
  currentTipIdx: Math.floor(Math.random() * HATCE_COOKING_TIPS.length),
  popupBlocked: false,

  // Admin & Staff shared state
  adminOrders: [],
  adminCustomers: [],
  adminBaciStaff: [],
  analyticsSummary: { ...DEFAULT_ANALYTICS_SUMMARY },
  analyticsDaily: [],
  analyticsVisits: [],
  adminFilter: 'all',
  adminSearch: '',
  adminCariFilter: 'debt',
  adminCariSearch: '',
  pendingDeleteCode: '',
  adminSubTab: 'orders',
  adminError: '',

  // Bacı Panel state
  baciSubTab: 'orders',
  baciFilter: 'active',
  baciSearch: '',
  baciSelectedCodes: new Set()
};

let unsubMyOrders = null;
let unsubAdminOrders = null;
let unsubAdminCustomers = null;
let unsubAdminPrivate = null;
let unsubAdminAnalytics = null;
let unsubAdminBaciStaff = null;
let authCheckSeq = 0;
let visitRecordedThisLoad = false;
let heroSliderTimer = null;
let transitionSwapTimer = null;
let transitionEndTimer = null;
let splashCaptionTimer = null;
let splashHideTimer = null;
let celebrationTimer = null;
let resolveShopConfigReady = null;
const shopConfigReady = new Promise((resolve) => {
  resolveShopConfigReady = resolve;
});

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function fmtKg(kg) {
  return `${Number(kg)} kg`;
}

function fmtTry(v) {
  return `${Number(v).toLocaleString('tr-TR')} ₺`;
}

function fmtTryExact(v) {
  return `${Number(v).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₺`;
}

function showToast(msg, variant = 'success') {
  const stack = document.getElementById('toast-stack');
  if (!stack) return;
  const el = document.createElement('div');
  el.className = `toast-item is-${variant}`;
  el.textContent = msg;
  stack.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.25s ease';
    setTimeout(() => el.remove(), 260);
  }, 3200);
}

// ============================================================
// Mobile Pinch-Zoom & Double-Tap Zoom Guard
// ============================================================

function initMobileZoomGuard() {
  // Block iOS Safari pinch gestures
  ['gesturestart', 'gesturechange', 'gestureend'].forEach((evt) => {
    document.addEventListener(evt, (e) => e.preventDefault(), { passive: false });
  });

  // Block two-finger pinch zoom
  document.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches && e.touches.length > 1) {
        e.preventDefault();
      }
    },
    { passive: false }
  );

  // Block double-tap zoom on mobile browsers without blocking fast button clicks
  let lastTouchEnd = 0;
  document.addEventListener(
    'touchend',
    (e) => {
      const now = Date.now();
      const target = e.target;
      const isInteractive = target && target.closest && target.closest('input, textarea, select, button, a');
      if (now - lastTouchEnd <= 300 && !isInteractive) {
        e.preventDefault();
      }
      lastTouchEnd = now;
    },
    { passive: false }
  );
}

// ============================================================
// Local Cache & Profile Prefill
// ============================================================

function loadLocalCache() {
  state.selectedTrackCode = lsGet(LOCAL_KEYS.LAST_CODE) || '';
  try {
    const cached = JSON.parse(lsGet(LOCAL_KEYS.PROFILE_CACHE) || 'null');
    if (cached && typeof cached === 'object') {
      state.customerProfile = cached;
    }
  } catch {
    state.customerProfile = null;
  }
}

function saveLocalCache() {
  if (state.selectedTrackCode) lsSet(LOCAL_KEYS.LAST_CODE, state.selectedTrackCode);
  if (state.customerProfile) {
    lsSet(LOCAL_KEYS.PROFILE_CACHE, JSON.stringify({
      name: state.customerProfile.name || '',
      phone: state.customerProfile.phone || '',
      siteName: state.customerProfile.siteName || '',
      blockFlat: state.customerProfile.blockFlat || ''
    }));
  }
}

function isInstitutionPoint(name) {
  const lower = String(name || '').toLocaleLowerCase('tr-TR');
  if (!lower) return false;
  if (/(sitesi|site\b|evleri|konak|residence|rezidans|apartman|villalar)/i.test(lower)) {
    return false;
  }
  return /(belediye|banka|bakanl|kurum|müdürl|hastane|üniversite|plaza|ofis|meclis|adliye|ajans|oda|valilik|kaymakaml)/i.test(lower);
}

function getDeliveryPointIcon(name) {
  if (isInstitutionPoint(name)) {
    return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M5 21V9"/><path d="M9 21V9"/><path d="M15 21V9"/><path d="M19 21V9"/><path d="M2 9h20L12 3 2 9z"/></svg>`;
  }
  return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m3 10 9-7 9 7"/><path d="M5 10v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V10"/><path d="M9 21v-6h6v6"/></svg>`;
}

function getDeliveryDetailPlaceholder(pointName) {
  if (!pointName) return 'Örn. B Blok Daire 8 veya Fen İşleri 4. Kat';
  if (isInstitutionPoint(pointName)) {
    return 'Örn. Destek Hizmetleri Birimi, 4. Kat, Oda 408';
  }
  return 'Örn. B Blok, 3. Kat, Daire 12';
}

function isActiveDeliveryPoint(pointName) {
  const val = String(pointName || '').trim();
  if (!val) return false;
  return state.shopConfig.quickSites.includes(val);
}

function setSelectedDeliveryPoint(pointName) {
  const val = isActiveDeliveryPoint(pointName) ? String(pointName).trim() : '';
  state.selectedDeliveryPoint = val;
  const hiddenEl = document.getElementById('input-site-name');
  if (hiddenEl) hiddenEl.value = val;
  const blockEl = document.getElementById('input-block-flat');
  if (blockEl) blockEl.placeholder = getDeliveryDetailPlaceholder(val);
}

function hasCompleteSavedProfile() {
  const p = state.customerProfile;
  if (!p) return false;
  const normPhone = normalizePhone(p.phone);
  return (
    String(p.name || '').trim().length >= 2 &&
    /^[0-9]{10,12}$/.test(normPhone) &&
    isActiveDeliveryPoint(p.siteName) &&
    String(p.blockFlat || '').trim().length >= 2
  );
}

function prefillOrderForm(profile) {
  if (!profile) return;
  const nameEl = document.getElementById('input-customer-name');
  const phoneEl = document.getElementById('input-phone');
  const blockEl = document.getElementById('input-block-flat');
  if (nameEl && !nameEl.value && profile.name) nameEl.value = profile.name;
  if (phoneEl && !phoneEl.value && profile.phone) phoneEl.value = formatPhoneDisplay(profile.phone);
  if (!state.selectedDeliveryPoint && isActiveDeliveryPoint(profile.siteName)) {
    setSelectedDeliveryPoint(profile.siteName);
  }
  if (blockEl && !blockEl.value && profile.blockFlat) blockEl.value = profile.blockFlat;
}

// ============================================================
// Playful Bouncing Mantı Transitions & Order Celebration
// ============================================================

function prefersReducedMotion() {
  try {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

const SPLASH_FOLLOWUP_CAPTIONS = [
  'Taze mantılar tepsiye diziliyor...',
  'Oklava hazır, hamurlar açılıyor...',
  'Sarımsaklı yoğurt ve sos hazırlanıyor...',
  'Hatçe Bacı mutfağı açılıyor...'
];

function setLoaderCaption(text, { smooth = false } = {}) {
  const capEl = document.getElementById('manti-transition-caption');
  if (!capEl) return;
  if (!smooth) {
    capEl.classList.remove('is-swapping');
    capEl.textContent = text;
    return;
  }
  capEl.classList.add('is-swapping');
  setTimeout(() => {
    capEl.textContent = text;
    capEl.classList.remove('is-swapping');
  }, 160);
}

function dismissSplashImmediately() {
  clearTimeout(splashCaptionTimer);
  clearTimeout(splashHideTimer);
  const curtain = document.getElementById('manti-transition-curtain');
  if (curtain) {
    curtain.classList.remove('is-active', 'is-splash');
  }
}

function runInitialSplash() {
  const curtain = document.getElementById('manti-transition-curtain');
  if (!curtain) return;

  const hash = window.location.hash || '';
  const returningFromAuth = hash.includes('hb_auth=') || hash.includes('hb_auth_err=');

  if (prefersReducedMotion() || returningFromAuth) {
    dismissSplashImmediately();
    return;
  }

  const splashDur = 1550;
  curtain.style.setProperty('--loader-dur', `${splashDur}ms`);
  setLoaderCaption('Lezzet yükleniyor...');

  const followUp = SPLASH_FOLLOWUP_CAPTIONS[Math.floor(Math.random() * SPLASH_FOLLOWUP_CAPTIONS.length)];
  splashCaptionTimer = setTimeout(() => {
    setLoaderCaption(followUp, { smooth: true });
  }, 720);

  splashHideTimer = setTimeout(() => {
    curtain.classList.remove('is-active', 'is-splash');
  }, splashDur);
}

function playMantiTransition(caption, swapFn, { durationMs = 920 } = {}) {
  const curtain = document.getElementById('manti-transition-curtain');
  if (!curtain || prefersReducedMotion()) {
    swapFn();
    return;
  }

  clearTimeout(splashCaptionTimer);
  clearTimeout(splashHideTimer);
  clearTimeout(transitionSwapTimer);
  clearTimeout(transitionEndTimer);

  curtain.style.setProperty('--loader-dur', `${durationMs}ms`);
  setLoaderCaption(caption || 'Lezzet yükleniyor...');
  curtain.classList.remove('is-active', 'is-splash');
  // Force reflow so tray assembly & progress bar replay cleanly from 0%
  void curtain.offsetWidth;
  curtain.classList.add('is-active');

  transitionSwapTimer = setTimeout(() => {
    swapFn();
  }, Math.round(durationMs * 0.45));

  transitionEndTimer = setTimeout(() => {
    curtain.classList.remove('is-active');
  }, durationMs);
}

function playOrderCelebration(orderCode, onDone) {
  const overlay = document.getElementById('manti-celebration-overlay');
  const confettiLayer = document.getElementById('manti-confetti-layer');
  const avatarEl = document.getElementById('celebration-hatce-avatar');
  const subEl = document.getElementById('celebration-sub');

  if (!overlay || prefersReducedMotion()) {
    if (onDone) onDone();
    return;
  }

  clearTimeout(celebrationTimer);

  if (avatarEl && !avatarEl.innerHTML) {
    avatarEl.innerHTML = getAnimatedHatceTipAvatarSvg();
  }
  if (subEl) {
    subEl.textContent = `Sipariş #${orderCode} • Canlı üretim takibine geçiliyor…`;
  }

  if (confettiLayer) {
    const miniMantiSvg = `<svg width="28" height="22" viewBox="0 0 36 28" fill="none"><path d="M4 18 C4 9, 11 4, 18 4 C25 4, 32 9, 32 18 C32 24, 26 26, 18 26 C10 26, 4 24, 4 18 Z" fill="#FFF3DC" stroke="#C79963" stroke-width="2"/><path d="M12 7 Q18 1 24 7" stroke="#C4452B" stroke-width="1.8" stroke-linecap="round"/></svg>`;
    const sparkleSvg = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 1 L9.8 6.2 L15 8 L9.8 9.8 L8 15 L6.2 9.8 L1 8 L6.2 6.2 Z" fill="#D68A27"/></svg>`;
    let pieces = '';
    for (let i = 0; i < 18; i += 1) {
      const left = Math.round(5 + (i * 5.2) + ((i % 3) * 2));
      const delay = (i % 6) * 0.08;
      const dur = 1.25 + (i % 4) * 0.18;
      const drift = (i % 2 === 0 ? 1 : -1) * (18 + (i % 5) * 10);
      const rot = (i % 2 === 0 ? 1 : -1) * (180 + (i % 4) * 90);
      const icon = i % 3 === 0 ? sparkleSvg : miniMantiSvg;
      pieces += `<div class="confetti-manti" style="left:${left}%; --delay:${delay}s; --dur:${dur}s; --drift:${drift}px; --rot:${rot}deg;">${icon}</div>`;
    }
    confettiLayer.innerHTML = pieces;
  }

  overlay.classList.add('is-active');

  celebrationTimer = setTimeout(() => {
    overlay.classList.remove('is-active');
    if (confettiLayer) confettiLayer.innerHTML = '';
    if (onDone) onDone();
  }, 1500);
}

// ============================================================
// Navigation
// ============================================================

function applyViewSwitch(viewName) {
  if (viewName === 'admin' && !isAdminUser(state.authUser)) {
    state.activeView = 'order';
  } else if (viewName === 'baci' && !state.isBaci) {
    state.activeView = 'order';
  } else {
    state.activeView = viewName;
  }

  document.querySelectorAll('.view-panel').forEach((panel) => {
    panel.classList.toggle('is-active', panel.dataset.view === state.activeView);
  });
  document.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.nav === state.activeView);
  });
  renderAll();
  try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch {}
}

function switchView(viewName, { animate = true } = {}) {
  let target = viewName;
  if (target === 'admin' && !isAdminUser(state.authUser)) target = 'order';
  if (target === 'baci' && !state.isBaci) target = 'order';
  if (!animate || target === state.activeView) {
    applyViewSwitch(target);
    return;
  }

  const captions = {
    order: 'Lezzet ve taze mantılar hazırlanıyor...',
    kitchen: 'Migros’tan günlük malzemeler geliyor...',
    track: 'Canlı üretim bandı açılıyor...',
    admin: 'Atölye kontrol masası açılıyor...',
    baci: 'Bacı üretim paneli açılıyor...'
  };
  playMantiTransition(captions[target] || 'Lezzet yükleniyor...', () => {
    applyViewSwitch(target);
  });
}

function setOrderStep(stepNum, { animate = true } = {}) {
  const nextStep = stepNum === 2 ? 2 : 1;
  if (state.orderStep === nextStep && state.activeView === 'order') return;

  const doSwap = () => {
    state.orderStep = nextStep;
    if (nextStep === 2 && hasCompleteSavedProfile()) {
      prefillOrderForm(state.customerProfile);
    }
    renderOrderView();
    const stepper = document.getElementById('order-stepper-bar');
    if (stepper) {
      try { stepper.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch {}
    }
  };

  if (!animate) {
    doSwap();
    return;
  }

  const caption = nextStep === 2
    ? 'Teslimat tepsisi hazırlanıyor...'
    : 'Taze mantılar tepsiye diziliyor...';
  playMantiTransition(caption, doSwap);
}

// ============================================================
// Active Order Selector for Smart Home Workshop Card
// ============================================================

function getLatestActiveOrderForHome() {
  const myActive = state.myOrders.find((o) => o.status !== 'teslim');
  if (myActive) return myActive;
  if (isAdminUser(state.authUser)) {
    return state.adminOrders.find((o) => o.status !== 'teslim') || null;
  }
  return null;
}

// ============================================================
// Render Functions
// ============================================================

function renderHeader() {
  const { shopOpen } = state.shopConfig;
  const isAuthAdmin = isAdminUser(state.authUser);
  const isAuthBaci = Boolean(state.isBaci && !isAuthAdmin);

  const chip = document.getElementById('header-shop-status');
  if (chip) {
    chip.classList.toggle('is-closed', !shopOpen);
    chip.textContent = shopOpen ? 'Açık' : 'Kapalı';
  }

  const liveDot = document.getElementById('brand-live-dot');
  if (liveDot) {
    liveDot.classList.toggle('is-closed', !shopOpen);
  }

  // Auto-reveal Admin or Bacı nav based on verified role
  document.querySelectorAll('[data-admin-only-nav]').forEach((el) => {
    el.classList.toggle('hidden', !isAuthAdmin);
  });
  document.querySelectorAll('[data-baci-only-nav]').forEach((el) => {
    el.classList.toggle('hidden', !isAuthBaci);
  });
  document.getElementById('mobile-bottom-nav')?.classList.toggle('is-admin-nav', isAuthAdmin || isAuthBaci);

  // App-style header account pill
  const authBtn = document.getElementById('header-auth-btn');
  if (authBtn) {
    const userIconSvg = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>`;
    const adminIconSvg = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`;
    const baciIconSvg = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="m9 14 2 2 4-4"/></svg>`;

    authBtn.classList.remove('is-signed-in', 'is-admin');
    if (state.completingAuth && !state.authUser) {
      authBtn.innerHTML = `<span class="auth-btn-avatar" aria-hidden="true"><span class="auth-btn-spinner"></span></span><span class="auth-btn-text">Bağlanıyor…</span>`;
    } else if (!state.authUser) {
      authBtn.innerHTML = `<span class="auth-btn-avatar" aria-hidden="true">${userIconSvg}</span><span class="auth-btn-text">Giriş Yap</span>`;
    } else if (isAuthAdmin) {
      authBtn.classList.add('is-admin');
      authBtn.innerHTML = `<span class="auth-btn-avatar" aria-hidden="true">${adminIconSvg}</span><span class="auth-btn-text">Yönetici</span>`;
    } else if (isAuthBaci) {
      authBtn.classList.add('is-admin');
      const baciLabel = state.baciStaffName ? state.baciStaffName.split(' ')[0] : 'Bacı';
      authBtn.innerHTML = `<span class="auth-btn-avatar" aria-hidden="true">${baciIconSvg}</span><span class="auth-btn-text">${esc(baciLabel)}</span>`;
    } else {
      const first = (state.customerProfile?.name || state.authUser.displayName || 'Hesabım').split(' ')[0];
      const initial = esc(first.charAt(0).toLocaleUpperCase('tr-TR') || 'H');
      authBtn.classList.add('is-signed-in');
      authBtn.innerHTML = `<span class="auth-btn-avatar" aria-hidden="true">${initial}</span><span class="auth-btn-text">${esc(first)}</span>`;
    }
  }

  // Badges
  const activeMine = state.myOrders.filter((o) => o.status !== 'teslim').length;
  document.querySelectorAll('[data-my-orders-badge]').forEach((b) => {
    b.textContent = activeMine;
    b.classList.toggle('hidden', activeMine === 0);
  });

  const activeAdmin = state.adminOrders.filter((o) => o.status !== 'teslim').length;
  document.querySelectorAll('[data-admin-orders-badge]').forEach((b) => {
    b.textContent = activeAdmin;
    b.classList.toggle('hidden', !isAuthAdmin || activeAdmin === 0);
  });
  document.querySelectorAll('[data-baci-orders-badge]').forEach((b) => {
    b.textContent = activeAdmin;
    b.classList.toggle('hidden', !isAuthBaci || activeAdmin === 0);
  });
}

function renderHomeWorkshopCard() {
  const cardEl = document.getElementById('home-workshop-card');
  const topSlot = document.getElementById('home-active-top-slot');
  const bottomSlot = document.getElementById('home-workshop-bottom-slot');
  const headEl = document.getElementById('home-workshop-head');
  const stageEl = document.getElementById('workshop-preview-stage');
  const barEl = document.getElementById('home-active-order-bar');
  if (!headEl || !stageEl || !barEl) return;

  const activeOrder = getLatestActiveOrderForHome();
  const showActiveOrder = Boolean(activeOrder);

  // Promote workshop card above order showcase ONLY when user has a live active order
  if (cardEl && topSlot && bottomSlot) {
    if (showActiveOrder) {
      if (cardEl.parentElement !== topSlot) topSlot.appendChild(cardEl);
      cardEl.classList.add('is-priority-top');
    } else {
      if (cardEl.parentElement !== bottomSlot) bottomSlot.appendChild(cardEl);
      cardEl.classList.remove('is-priority-top');
    }
  }

  if (showActiveOrder) {
    const stageObj = ORDER_STAGES.find((s) => s.key === activeOrder.status) || ORDER_STAGES[0];
    headEl.innerHTML = `
      <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px;">
        <h2 class="workshop-preview-title">Canlı Siparişiniz: #${esc(activeOrder.code)}</h2>
        <span class="status-badge status-${esc(stageObj.key)}">${esc(stageObj.label)}</span>
      </div>
    `;

    const sceneKey = stageObj.key;
    if (stageEl.dataset.renderedStage !== `order:${sceneKey}`) {
      stageEl.innerHTML = getFactorySceneSvg(sceneKey);
      stageEl.dataset.renderedStage = `order:${sceneKey}`;
    }

    barEl.classList.remove('hidden');
    barEl.innerHTML = `
      <div style="font-size:0.82rem; font-weight:600; color:var(--ink-primary);">
        ${fmtKg(activeOrder.kilos)} · ${esc(activeOrder.siteName)}
        <span style="color:var(--ink-secondary); font-weight:500;"> (${esc(stageObj.etaText)})</span>
      </div>
      <div class="home-progress-track" aria-label="Sipariş ilerlemesi">
        <div class="home-progress-fill" style="width:${stageObj.progress}%;"></div>
      </div>
      <button type="button" class="btn-secondary" data-open-active-code="${esc(activeOrder.code)}" style="padding:6px 11px; font-size:0.77rem;">
        Detay &amp; İpuçları →
      </button>
    `;
  } else {
    headEl.innerHTML = `
      <h2 class="workshop-preview-title">Hatçe Bacı Canlı Mantı Atölyesi</h2>
      <div class="workshop-tabs" role="tablist">
        <button type="button" class="workshop-tab-btn ${state.workshopPreviewStage === 'factory' ? 'is-active' : ''}" data-workshop-tab="factory">Tüm Bant</button>
        <button type="button" class="workshop-tab-btn ${state.workshopPreviewStage === 'hazirlaniyor' ? 'is-active' : ''}" data-workshop-tab="hazirlaniyor">Teyzeler</button>
        <button type="button" class="workshop-tab-btn ${state.workshopPreviewStage === 'paketlendi' ? 'is-active' : ''}" data-workshop-tab="paketlendi">Paketleme</button>
        <button type="button" class="workshop-tab-btn ${state.workshopPreviewStage === 'yolda' ? 'is-active' : ''}" data-workshop-tab="yolda">Sevkiyat</button>
      </div>
    `;

    if (stageEl.dataset.renderedStage !== `preview:${state.workshopPreviewStage}`) {
      stageEl.innerHTML = getFactorySceneSvg(state.workshopPreviewStage);
      stageEl.dataset.renderedStage = `preview:${state.workshopPreviewStage}`;
    }

    barEl.classList.add('hidden');
  }
}

function getKiloMoodText(kg) {
  if (kg <= 1) return 'Akşam sofrası için ideal porsiyon';
  if (kg === 2) return 'Aile sofralarının en çok tercih edilen seçimi';
  if (kg === 3) return 'Misafirli kalabalık sofralar için';
  if (kg <= 5) return 'Hem bu akşam hem buzluğa taze stok';
  return 'Kalabalık davet ve özel sofralar için';
}

function renderMantiTrayVisual(kilos) {
  const visualEl = document.getElementById('manti-tray-visual');
  const moodEl = document.getElementById('manti-tray-mood');
  if (moodEl) moodEl.textContent = getKiloMoodText(kilos);
  if (!visualEl) return;

  if (state.lastTrayKilos === kilos && visualEl.innerHTML) return;
  const prevKilos = state.lastTrayKilos;
  state.lastTrayKilos = kilos;

  const maxVisible = kilos > 6 ? 5 : kilos;
  const extraCount = kilos > 6 ? kilos - 5 : 0;
  const totalSlots = maxVisible + (extraCount > 0 ? 1 : 0);
  const spacing = 46;
  const startX = 160 - ((totalSlots - 1) * spacing) / 2;

  let pouchesSvg = '';
  for (let i = 0; i < maxVisible; i += 1) {
    const x = Math.round(startX + i * spacing);
    const shouldDrop = i >= prevKilos || prevKilos === 0;
    const delayMs = prevKilos === 0 ? i * 55 : Math.max(0, (i - prevKilos) * 55);
    const animClass = shouldDrop ? 'manti-pouch-drop' : '';
    const delayStyle = shouldDrop ? `style="animation-delay:${delayMs}ms;"` : '';
    pouchesSvg += `
      <g transform="translate(${x}, 40)">
        <g class="${animClass}" ${delayStyle}>
          <!-- Kraft 1 kg Mantı Bohça Paketi -->
          <rect x="-18" y="-22" width="36" height="40" rx="8" fill="#F5E6D3" stroke="#B98E5C" stroke-width="1.6"/>
          <path d="M-18 -13 Q0 -19 18 -13" fill="none" stroke="#A62C1E" stroke-width="2.2" stroke-linecap="round"/>
          <!-- Mini mantı emblem -->
          <path d="M-9 2 C-9 -4, -4 -7, 0 -7 C4 -7, 9 -4, 9 2 C9 6, 5 8, 0 8 C-5 8, -9 6, -9 2 Z" fill="#FFFFFF" stroke="#C79963" stroke-width="1.4"/>
          <path d="M-4 -5 Q0 -9 4 -5" stroke="#A62C1E" stroke-width="1.2" stroke-linecap="round" fill="none"/>
          <text x="0" y="15" text-anchor="middle" font-size="7.5" font-weight="700" fill="#5B554E" font-family="Inter, sans-serif">1 KG</text>
        </g>
      </g>
    `;
  }

  if (extraCount > 0) {
    const ex = Math.round(startX + maxVisible * spacing);
    pouchesSvg += `
      <g transform="translate(${ex}, 40)">
        <g class="manti-pouch-drop">
          <circle cx="0" cy="-2" r="18" fill="#A62C1E" stroke="#FFFFFF" stroke-width="2"/>
          <text x="0" y="2" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF" font-family="Inter, sans-serif">+${extraCount}</text>
        </g>
      </g>
    `;
  }

  visualEl.innerHTML = `
    <svg class="manti-tray-svg" viewBox="0 0 320 78" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${kilos} kilogram mantı paketi">
      <ellipse cx="160" cy="65" rx="146" ry="9" fill="#E3D7C7"/>
      <path d="M18 62 Q160 74 302 62 L294 70 Q160 80 26 70 Z" fill="#C4A681"/>
      ${pouchesSvg}
    </svg>
  `;
}

function pulseStep1Total() {
  const el = document.getElementById('step1-summary-total');
  if (!el) return;
  el.classList.remove('is-price-pop');
  void el.offsetWidth;
  el.classList.add('is-price-pop');
}

// ============================================================
// 4-Photo Auto-Cycling Mantı Showcase Slider
// ============================================================

function renderHeroSlide() {
  const idx = ((state.heroSlideIdx % HERO_SLIDES.length) + HERO_SLIDES.length) % HERO_SLIDES.length;
  state.heroSlideIdx = idx;
  const slideMeta = HERO_SLIDES[idx];

  document.querySelectorAll('#hero-slides-track .hero-slide').forEach((img, i) => {
    img.classList.toggle('is-active', i === idx);
  });
  document.querySelectorAll('#hero-slider-dots .hero-dot').forEach((dot, i) => {
    dot.classList.toggle('is-active', i === idx);
  });

  const tagEl = document.getElementById('hero-slide-tag');
  const descEl = document.getElementById('hero-price-caption');
  if (tagEl) tagEl.textContent = slideMeta.tag;
  if (descEl) descEl.textContent = slideMeta.desc;
}

function goHeroSlide(nextIdx) {
  state.heroSlideIdx = ((nextIdx % HERO_SLIDES.length) + HERO_SLIDES.length) % HERO_SLIDES.length;
  renderHeroSlide();
  restartHeroSliderTimer();
}

function restartHeroSliderTimer() {
  clearInterval(heroSliderTimer);
  if (prefersReducedMotion()) return;
  heroSliderTimer = setInterval(() => {
    if (state.activeView === 'order' && state.orderStep === 1) {
      state.heroSlideIdx = (state.heroSlideIdx + 1) % HERO_SLIDES.length;
      renderHeroSlide();
    }
  }, 3200);
}

// ============================================================
// Payment Badges & iPhone / Android SMS + WhatsApp IBAN Sender
// ============================================================

function getOrderPaymentMeta(order) {
  const total = Math.max(0, Number(order?.totalPrice) || 0);
  const paid = getOrderPaidAmount(order);
  const remaining = getOrderRemainingAmount(order);
  if (remaining <= 0 && total > 0) {
    return { kind: 'paid', paid, remaining: 0, total, label: '✓ Ödendi • Borç Yok' };
  }
  if (paid > 0) {
    return {
      kind: 'partial',
      paid,
      remaining,
      total,
      label: `Ödenen: ${fmtTry(paid)} • Kalan: ${fmtTry(remaining)}`
    };
  }
  return {
    kind: 'unpaid',
    paid: 0,
    remaining,
    total,
    label: `Ödeme Bekleniyor: ${fmtTry(remaining)}`
  };
}

function renderOrderPaymentBadge(order) {
  const meta = getOrderPaymentMeta(order);
  return `<span class="pay-badge pay-${meta.kind}">${esc(meta.label)}</span>`;
}

function isIOSDevice() {
  const ua = navigator.userAgent || '';
  return /iPad|iPhone|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

function toInternationalTrPhone(rawPhone) {
  const d = normalizePhone(rawPhone);
  if (!d) return '';
  if (d.length === 11 && d.startsWith('0')) return `90${d.slice(1)}`;
  if (d.length === 10 && d.startsWith('5')) return `90${d}`;
  if (d.length === 12 && d.startsWith('90')) return d;
  return d;
}

function buildIbanMessage({ customerName, amountDue, orderCode, kilos, isBulkCari = false, configOverride = null }) {
  const cfg = configOverride || state.adminPrivateConfig || DEFAULT_ADMIN_PRIVATE_CONFIG;
  const nameText = String(customerName || 'Değerli Müşterimiz').trim();
  const lines = [];
  if (isBulkCari) {
    lines.push(`Merhaba ${nameText}, Hatçe Bacı Mantıları siparişleriniz için kalan toplam tutar: ${fmtTry(amountDue)}.`);
  } else {
    const kiloPart = kilos ? ` (${fmtKg(kilos)})` : '';
    const codePart = orderCode ? ` #${orderCode}` : '';
    lines.push(`Merhaba ${nameText}, Hatçe Bacı Mantıları${codePart} siparişiniz${kiloPart} için kalan ödeme tutarı: ${fmtTry(amountDue)}.`);
  }
  lines.push('');
  if (cfg.iban) lines.push(`IBAN: ${cfg.iban}`);
  if (cfg.accountHolder) lines.push(`Alıcı: ${cfg.accountHolder}${cfg.bankName ? ` (${cfg.bankName})` : ''}`);
  else if (cfg.bankName) lines.push(`Banka: ${cfg.bankName}`);
  lines.push('');
  lines.push('Şimdiden afiyet olsun! 🥟');
  return lines.join('\n');
}

function ensureAdminIbanConfigured() {
  if (String(state.adminPrivateConfig?.iban || '').trim().length >= 10) {
    return true;
  }
  state.adminSubTab = 'settings';
  renderAdminView();
  showToast('Önce Ayarlar sekmesinden gizli IBAN bilginizi kaydedin.', 'accent');
  setTimeout(() => {
    document.getElementById('admin-iban-input')?.focus();
  }, 150);
  return false;
}

function launchPaymentMessage(channel, { phone, customerName, amountDue, orderCode, kilos, isBulkCari = false }) {
  if (!ensureAdminIbanConfigured()) return;
  const intl = toInternationalTrPhone(phone);
  if (!intl) {
    showToast('Müşteri telefon numarası bulunamadı.', 'accent');
    return;
  }
  const msg = buildIbanMessage({ customerName, amountDue, orderCode, kilos, isBulkCari });
  if (channel === 'wa') {
    const waUrl = `https://wa.me/${intl}?text=${encodeURIComponent(msg)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
    return;
  }
  // iPhone (iOS) uses &body= while Android uses ?body=
  const sep = isIOSDevice() ? '&' : '?';
  const smsUrl = `sms:+${intl}${sep}body=${encodeURIComponent(msg)}`;
  window.location.href = smsUrl;
}

function renderOrderView() {
  const { pricePerKg, shopOpen, quickSites } = state.shopConfig;
  const total = state.selectedKilos * pricePerKg;
  const isStep2 = state.orderStep === 2;
  const hasSaved = hasCompleteSavedProfile();

  renderHomeWorkshopCard();
  renderMantiTrayVisual(state.selectedKilos);
  renderHeroSlide();

  document.getElementById('shop-closed-banner')?.classList.toggle('hidden', shopOpen);

  // 2-step indicator & panes
  const pill1 = document.getElementById('step-pill-1');
  const pill2 = document.getElementById('step-pill-2');
  const pillLine = document.getElementById('step-pill-line');
  const step1Pane = document.getElementById('order-step-1');
  const step2Pane = document.getElementById('order-step-2');

  if (pill1) {
    pill1.classList.toggle('is-active', !isStep2);
    pill1.classList.toggle('is-done', isStep2);
    const num1 = pill1.querySelector('.step-pill-num');
    if (num1) num1.textContent = isStep2 ? '✓' : '1';
  }
  if (pill2) {
    pill2.classList.toggle('is-active', isStep2);
  }
  if (pillLine) {
    pillLine.classList.toggle('is-filled', isStep2);
  }
  if (step1Pane) step1Pane.classList.toggle('is-active', !isStep2);
  if (step2Pane) step2Pane.classList.toggle('is-active', isStep2);

  // Step 1 showcase & kilo controls
  const unitBadge = document.getElementById('raw-unit-price-badge');
  if (unitBadge) unitBadge.textContent = `${fmtTry(pricePerKg)} / kg`;

  const readyKg = Math.max(0, Number(state.stockConfig?.readyStockKg) || 0);
  const stockBanner = document.getElementById('home-ready-stock-banner');
  const stockBannerText = document.getElementById('home-ready-stock-text');
  if (stockBanner) {
    stockBanner.classList.toggle('hidden', !(readyKg > 0 && shopOpen));
  }
  if (stockBannerText && readyKg > 0) {
    stockBannerText.textContent = `Şu an dolapta ${readyKg} kg hazır mantı var · Aynı gün teslim`;
  }

  const presetsEl = document.getElementById('weight-presets');
  if (presetsEl) {
    presetsEl.innerHTML = KILO_PRESETS.map((kg) => `
      <button type="button" class="weight-chip ${state.selectedKilos === kg ? 'is-selected' : ''}" data-kilo-val="${kg}">
        <span>${kg} kg</span>
        <span class="kilo-chip-sub">${fmtTry(kg * pricePerKg)}</span>
      </button>
    `).join('');
  }

  document.getElementById('stepper-value').textContent = fmtKg(state.selectedKilos);
  document.getElementById('serving-hint').textContent = `≈ ${state.selectedKilos * 3}-${state.selectedKilos * 4} kişilik`;
  document.getElementById('weight-minus-btn').disabled = state.selectedKilos <= 1;
  document.getElementById('weight-plus-btn').disabled = state.selectedKilos >= 20;

  const s1Detail = document.getElementById('step1-summary-detail');
  if (s1Detail) s1Detail.textContent = `${fmtKg(state.selectedKilos)} × ${fmtTry(pricePerKg)} • El Açması Pişmemiş`;
  const s1Total = document.getElementById('step1-summary-total');
  if (s1Total) s1Total.textContent = fmtTry(total);

  const goStep2Btn = document.getElementById('go-step-2-btn');
  const goStep2Label = document.getElementById('go-step-2-label');
  if (goStep2Btn) goStep2Btn.disabled = !shopOpen;
  if (goStep2Label) {
    goStep2Label.textContent = shopOpen
      ? `Teslimata Geç — ${fmtTry(total)} →`
      : 'Atölye Şu An Siparişe Kapalı';
  }

  const savedHint = document.getElementById('step1-saved-hint');
  if (savedHint) savedHint.classList.toggle('hidden', !hasSaved);

  // Step 2 mini bar + smart saved address vs form
  const miniQty = document.getElementById('checkout-mini-qty');
  const miniPrice = document.getElementById('checkout-mini-price');
  if (miniQty) miniQty.textContent = `${fmtKg(state.selectedKilos)} El Açması Mantı`;
  if (miniPrice) miniPrice.textContent = fmtTry(total);

  const showSavedCard = hasSaved && !state.editingAddress;
  const savedCardEl = document.getElementById('saved-address-card');
  const fieldsWrapEl = document.getElementById('delivery-fields-wrap');
  const savedBackRow = document.getElementById('saved-back-row');

  if (savedCardEl) savedCardEl.classList.toggle('hidden', !showSavedCard);
  if (fieldsWrapEl) fieldsWrapEl.classList.toggle('hidden', showSavedCard);
  if (savedBackRow) savedBackRow.classList.toggle('hidden', !(hasSaved && state.editingAddress));

  if (showSavedCard && state.customerProfile) {
    const p = state.customerProfile;
    const nameOut = document.getElementById('saved-address-name');
    const linesOut = document.getElementById('saved-address-lines');
    if (nameOut) {
      nameOut.textContent = `${p.name} • ${formatPhoneDisplay(p.phone)}`;
    }
    if (linesOut) {
      linesOut.textContent = `${p.siteName}${p.blockFlat ? ` — ${p.blockFlat}` : ''}`;
    }
  }

  if (state.selectedDeliveryPoint && !quickSites.includes(state.selectedDeliveryPoint)) {
    setSelectedDeliveryPoint('');
  }
  const blockInputEl = document.getElementById('input-block-flat');
  if (blockInputEl) {
    blockInputEl.placeholder = getDeliveryDetailPlaceholder(state.selectedDeliveryPoint);
  }

  const quickSitesEl = document.getElementById('quick-sites');
  if (quickSitesEl) {
    quickSitesEl.innerHTML = quickSites
      .map((site) => {
        const isSel = state.selectedDeliveryPoint === site;
        return `
          <button
            type="button"
            role="radio"
            aria-checked="${isSel ? 'true' : 'false'}"
            class="delivery-point-card ${isSel ? 'is-selected' : ''}"
            data-quick-site="${esc(site)}"
          >
            <span class="delivery-point-icon" aria-hidden="true">${getDeliveryPointIcon(site)}</span>
            <span class="delivery-point-name">${esc(site)}</span>
            <span class="delivery-point-check" aria-hidden="true">✓</span>
          </button>
        `;
      })
      .join('');
  }

  document.getElementById('summary-detail').textContent = `${fmtKg(state.selectedKilos)} × ${fmtTry(pricePerKg)} · ${PRODUCT_NAME}`;
  document.getElementById('summary-total').textContent = fmtTry(total);

  const scheduleNoteEl = document.getElementById('delivery-schedule-note');
  const scheduleTextEl = document.getElementById('delivery-schedule-text');
  if (scheduleNoteEl && scheduleTextEl) {
    if (readyKg > 0 && state.selectedKilos <= readyKg) {
      scheduleNoteEl.classList.add('is-same-day');
      scheduleTextEl.innerHTML = `Dolapta <strong>${readyKg} kg hazır mantı</strong> var — siparişiniz <strong>aynı gün</strong> soğuk teslim edilir.`;
    } else if (readyKg > 0 && state.selectedKilos > readyKg) {
      scheduleNoteEl.classList.remove('is-same-day');
      scheduleTextEl.innerHTML = `Dolapta <strong>${readyKg} kg hazır mantı</strong> var; kalan kısım akşam taze hazırlanıp <strong>en erken ertesi gün</strong> teslim edilir.`;
    } else {
      scheduleNoteEl.classList.remove('is-same-day');
      scheduleTextEl.innerHTML = `Gün içi siparişler akşam taze hazırlanır, <strong>en erken ertesi gün</strong> soğuk teslim edilir.`;
    }
  }

  const submitBtn = document.getElementById('order-submit-btn');
  if (submitBtn) submitBtn.disabled = !shopOpen || state.submittingOrder;

  const labelEl = document.getElementById('order-submit-label');
  if (labelEl) {
    if (!shopOpen) labelEl.textContent = 'Atölye Şu An Siparişe Kapalı';
    else if (state.submittingOrder) labelEl.textContent = 'Siparişiniz Gönderiliyor...';
    else labelEl.textContent = `Siparişi Onayla — ${fmtTry(total)}`;
  }
}

function getIngredientIconSvg(key) {
  const icons = {
    kiyma: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 11.5c0 4.4-3.6 7.5-8 7.5-3.9 0-7-2.4-7-6 0-4.1 3.7-8 8.2-8 3.9 0 6.8 2.8 6.8 6.5Z"/><circle cx="10.5" cy="11.5" r="2"/></svg>`,
    yumurta: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22c4.4 0 7-3.4 7-8.2C19 8.5 15.6 2 12 2S5 8.5 5 13.8C5 18.6 7.6 22 12 22Z"/></svg>`,
    un: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 22 16 8"/><path d="M17 2v5h5"/><path d="M12 7v5h5"/><path d="M7 12v5h5"/></svg>`,
    sogan: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2c0 3 2 4 2 4s5 2.5 5 8a7 7 0 0 1-14 0c0-5.5 5-8 5-8s2-1 2-4Z"/><path d="M12 6v15"/></svg>`,
    karabiber: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="10" r="2"/><circle cx="16" cy="9" r="2"/><circle cx="12" cy="16" r="2"/><circle cx="17" cy="16" r="1.5"/><circle cx="7" cy="17" r="1.5"/></svg>`,
    pulbiber: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c.5 2 2 3 4 3 1 4-1 10-7 14-3 1-5-1-4-4 2-6 5-10 7-13Z"/><path d="M16 6c1.5-1.5 3-2 5-2"/></svg>`,
    tuz: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v3M5.6 5.6l2.1 2.1M18.4 5.6l-2.1 2.1M7 12h10l1 9H6l1-9Z"/></svg>`
  };
  return icons[key] || icons.un;
}

function renderKitchenView() {
  const grid = document.getElementById('kitchen-ingredients-grid');
  const badge = document.getElementById('kitchen-updated-badge');
  const prices = state.ingredientsConfig?.prices || DEFAULT_INGREDIENT_PRICES;

  if (badge) {
    const ms = timestampToMillis(state.ingredientsConfig?.updatedAt);
    if (ms) {
      const dateStr = new Date(ms).toLocaleDateString('tr-TR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
      badge.textContent = `Güncel Migros Fiyatları · ${dateStr}`;
    } else {
      badge.textContent = 'Güncel Migros Raf Fiyatları';
    }
  }

  if (!grid) return;

  const productCards = MIGROS_INGREDIENTS_CATALOG.map((item, idx) => {
    const price = Number(prices[item.key] ?? item.defaultPrice);
    const organicClass = item.isOrganic ? 'is-organic' : '';
    return `
      <article class="ingredient-card ${organicClass}" style="--stagger:${idx * 55}ms;">
        <div class="ingredient-top">
          <div class="ingredient-icon-wrap">
            <span class="ingredient-emoji" aria-hidden="true">${getIngredientIconSvg(item.key)}</span>
            <div>
              <h3 class="ingredient-name">${esc(item.name)}</h3>
              <p class="ingredient-meta">${esc(item.brand)} · ${esc(item.unit)}</p>
              <span class="ingredient-tag ${organicClass}">${esc(item.badge)}</span>
            </div>
          </div>
        </div>
        <div class="ingredient-bottom">
          <span class="ingredient-price">${fmtTryExact(price)}</span>
          <a href="${esc(item.migrosUrl)}" target="_blank" rel="noopener noreferrer" class="ingredient-migros-link">
            Migros’ta Gör ↗
          </a>
        </div>
      </article>
    `;
  }).join('');

  const heartSvg = `<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`;

  const loveCard = `
    <article class="ingredient-card ingredient-card-love" style="--stagger:${MIGROS_INGREDIENTS_CATALOG.length * 55}ms;">
      <div class="ingredient-top">
        <div class="ingredient-icon-wrap">
          <span class="ingredient-emoji" aria-hidden="true"><span class="love-heart-beat">${heartSvg}</span></span>
          <div>
            <h3 class="ingredient-name">Hatçe Bacı’nın El Emeği &amp; Sevgisi</h3>
            <p class="ingredient-meta">
              Oklavayla incecik açılır, 1 kiloda yüzlerce mantı tek tek elde bükülür — makineye küs, sadece anne eli değer.
            </p>
            <div class="love-pills-row">
              <span class="love-mini-pill">%100 El Bükümü</span>
              <span class="love-mini-pill">Katkısız</span>
              <span class="love-mini-pill">Anne Eli</span>
            </div>
          </div>
        </div>
      </div>
      <div class="ingredient-bottom">
        <span class="love-priceless-pill"><span class="love-heart-beat">${heartSvg}</span> Paha Biçilemez</span>
        <span style="font-size:0.75rem; font-weight:600; color:var(--brand-primary);">Her Tanede Emek</span>
      </div>
    </article>
  `;

  grid.innerHTML = productCards + loveCard;
}

function renderTrackerView() {
  const accessSlot = document.getElementById('customer-access-slot');
  const balanceSlot = document.getElementById('customer-balance-slot');
  const recentStrip = document.getElementById('recent-orders-strip');
  const trackerContent = document.getElementById('tracker-content');

  const isSignedIn = Boolean(state.authUser);

  if (accessSlot) {
    if (!isSignedIn) {
      const popupLinkHtml = state.popupBlocked || window.self !== window.top
        ? `<div style="margin-top:8px;"><a href="${esc(window.location.href)}" target="_blank" rel="noopener noreferrer" class="btn-secondary">Tarayıcıda Açıp Giriş Yap ↗</a></div>`
        : '';
      accessSlot.innerHTML = `
        <div style="background:var(--bg-page); border:1px solid var(--border-soft); border-radius:var(--radius-md); padding:14px;">
          <p style="margin:0 0 10px; font-size:0.88rem; color:var(--ink-secondary);">
            Siparişlerinizi ve kayıtlı bilgilerinizi görmek için şifre oluşturmadan <strong>tek tıkla Google</strong> ile bağlanın:
          </p>
          <button type="button" id="customer-google-signin-btn" class="google-btn">
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>
            <span>Google ile Tek Tıkla Giriş Yap</span>
          </button>
          ${popupLinkHtml}
        </div>
      `;
    } else {
      const displayLabel = state.customerProfile?.name || state.authUser.displayName || 'Müşterimiz';
      const phoneLabel = state.customerProfile?.phone ? ` • ${formatPhoneDisplay(state.customerProfile.phone)}` : '';
      accessSlot.innerHTML = `
        <div class="recognized-bar">
          <div>
            <strong>${esc(displayLabel)}</strong>
            <span style="color:var(--ink-secondary);">${esc(phoneLabel)}</span>
          </div>
          <button type="button" class="btn-secondary" id="customer-signout-btn" style="padding:5px 10px; font-size:0.76rem;">Çıkış Yap</button>
        </div>
        <div>
          <label for="code-find-input" class="field-label" style="display:block; margin-bottom:6px; color:var(--ink-secondary);">
            Sipariş Kodu ile Hemen Bul
          </label>
          <div class="access-row">
            <input type="text" id="code-find-input" class="text-input" placeholder="Sipariş kodu (örn. HB-7K4M9P2X)" />
            <button type="button" id="code-find-btn" class="btn-secondary">Siparişi Aç</button>
          </div>
        </div>
      `;
    }
  }

  const orders = state.myOrders;

  // Customer cumulative balance summary ("Ödendi • Borç Yok" vs "Kalan Ödeme")
  if (balanceSlot) {
    if (!orders.length) {
      balanceSlot.innerHTML = '';
    } else {
      const totalSum = orders.reduce((acc, o) => acc + (Number(o.totalPrice) || 0), 0);
      const paidSum = orders.reduce((acc, o) => acc + getOrderPaidAmount(o), 0);
      const remSum = orders.reduce((acc, o) => acc + getOrderRemainingAmount(o), 0);
      if (remSum <= 0) {
        balanceSlot.innerHTML = `
          <div class="customer-balance-banner is-clear">
            <span>✓ Tüm siparişleriniz ödendi • Borcunuz yok</span>
            <span>Toplam: ${fmtTry(totalSum)}</span>
          </div>
        `;
      } else {
        balanceSlot.innerHTML = `
          <div class="customer-balance-banner is-due">
            <span>Hesap Özeti • Ödenen: ${fmtTry(paidSum)}</span>
            <span>Kalan Ödeme: ${fmtTry(remSum)}</span>
          </div>
        `;
      }
    }
  }

  if (recentStrip) {
    if (!orders.length) {
      recentStrip.innerHTML = '';
    } else {
      if (!orders.some((o) => o.code === state.selectedTrackCode)) {
        state.selectedTrackCode = orders[0].code;
        saveLocalCache();
      }
      recentStrip.innerHTML = orders
        .map((o) => {
          const st = ORDER_STAGES.find((s) => s.key === o.status) || ORDER_STAGES[0];
          const isActive = o.code === state.selectedTrackCode;
          const isPaid = getOrderRemainingAmount(o) <= 0;
          return `
            <button type="button" class="recent-order-pill ${isActive ? 'is-active' : ''}" data-select-code="${esc(o.code)}">
              <span>#${esc(o.code)}</span>
              <span style="opacity:0.82;">• ${fmtKg(o.kilos)} (${esc(st.shortLabel)})${isPaid ? ' ✓' : ''}</span>
            </button>
          `;
        })
        .join('');
    }
  }

  const tip = HATCE_COOKING_TIPS[state.currentTipIdx % HATCE_COOKING_TIPS.length];
  const tipCardHtml = `
    <div class="hatce-tip-card">
      <div class="hatce-tip-mascot">${getAnimatedHatceTipAvatarSvg()}</div>
      <div style="flex:1;">
        <span class="hatce-tip-badge">Hatçe Bacı’dan ${esc(tip.tag)}</span>
        <p class="hatce-tip-text">“${esc(tip.text)}”</p>
        <button type="button" class="btn-secondary" id="next-hatce-tip-btn" style="padding:6px 12px; font-size:0.78rem;">
          Başka İpucu Söyle ↻
        </button>
      </div>
    </div>
  `;

  if (!orders.length) {
    if (trackerContent) {
      trackerContent.innerHTML = `
        <div class="empty-state">
          <h3 style="margin:0 0 8px;">Henüz aktif bir siparişiniz görünmüyor</h3>
          <p style="margin:0 0 14px;">Sipariş verdiğiniz anda buradan mantı yapan teyzeleri, paketleme bandını ve sevkiyat aracını canlı takip edebilirsiniz!</p>
          <button type="button" class="btn-secondary" data-nav="order">Hemen Sipariş Ver →</button>
        </div>
        ${tipCardHtml}
      `;
    }
    return;
  }

  const tracked = orders.find((o) => o.code === state.selectedTrackCode) || orders[0];
  const sIdx = Math.max(0, ORDER_STAGES.findIndex((s) => s.key === tracked.status));
  const curSt = ORDER_STAGES[sIdx];
  const isDel = curSt.key === 'teslim';

  if (trackerContent) {
    trackerContent.innerHTML = `
      <div class="tracker-stage-card">
        <div class="tracker-top-banner">
          <div class="tracker-meta-row">
            <span class="order-code-tag">Sipariş #${esc(tracked.code)} • ${fmtKg(tracked.kilos)}</span>
            <span class="eta-tag ${isDel ? 'is-delivered' : ''}">${esc(curSt.etaText)}</span>
          </div>
          <h2 class="tracker-headline">${esc(curSt.headline)}</h2>
          <p class="tracker-subline">
            ${esc(tracked.customerName)} • <strong>${esc(tracked.siteName)}</strong>${tracked.blockFlat ? ` (${esc(tracked.blockFlat)})` : ''}
          </p>
        </div>

        <div class="factory-stage-frame" style="border-bottom:1px solid var(--border-soft);">
          ${getFactorySceneSvg(curSt.key)}
        </div>

        <div class="dominos-track-wrap">
          <div class="track-road" aria-label="Sipariş aşama çubuğu">
            <div class="track-fill" style="width:${curSt.progress}%;"></div>
            <div class="track-runner" style="left:${curSt.progress}%;">
              <span style="color:var(--brand-primary); display:flex;">${STAGE_ICONS[curSt.key]}</span>
            </div>
          </div>

          <div class="stage-steps-grid">
            ${ORDER_STAGES.map((st, i) => {
              const done = i < sIdx || (isDel && i === sIdx);
              const curr = i === sIdx && !isDel;
              const tVal = tracked.timeline?.[st.key] || (i < sIdx ? 'Tamamlandı' : 'Bekleniyor');
              return `
                <div class="stage-step-card ${done ? 'is-done' : ''} ${curr ? 'is-current' : ''}">
                  <div class="stage-step-icon">${STAGE_ICONS[st.key]}</div>
                  <div>
                    <div class="stage-step-title">${esc(st.label)}</div>
                    <div class="stage-step-time">${esc(tVal)}</div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="tracker-details-grid">
          <div>
            <span class="detail-item-label">Ürün &amp; Miktar</span>
            <span class="detail-item-value">${fmtKg(tracked.kilos)} ${esc(tracked.productName)}</span>
          </div>
          <div>
            <span class="detail-item-label">Teslimat Noktası</span>
            <span class="detail-item-value">${esc(tracked.siteName)}${tracked.blockFlat ? ` — ${esc(tracked.blockFlat)}` : ''}</span>
          </div>
          <div>
            <span class="detail-item-label">Toplam Tutar</span>
            <span class="detail-item-value" style="color:var(--brand-primary);">${fmtTry(tracked.totalPrice)}</span>
          </div>
          <div>
            <span class="detail-item-label">Ödeme Durumu</span>
            <span class="detail-item-value" style="margin-top:4px;">${renderOrderPaymentBadge(tracked)}</span>
          </div>
        </div>
      </div>

      ${tipCardHtml}
    `;
  }
}

// ============================================================
// Auto-Detected Admin View (buraktonoz@gmail.com only)
// ============================================================

function detachStaffListeners({ keepShared = false } = {}) {
  if (!keepShared) {
    if (unsubAdminOrders) { unsubAdminOrders(); unsubAdminOrders = null; }
    if (unsubAdminAnalytics) { unsubAdminAnalytics(); unsubAdminAnalytics = null; }
    state.adminOrders = [];
    state.analyticsSummary = { ...DEFAULT_ANALYTICS_SUMMARY };
    state.analyticsDaily = [];
    state.analyticsVisits = [];
  }
  if (unsubAdminCustomers) { unsubAdminCustomers(); unsubAdminCustomers = null; }
  if (unsubAdminPrivate) { unsubAdminPrivate(); unsubAdminPrivate = null; }
  if (unsubAdminBaciStaff) { unsubAdminBaciStaff(); unsubAdminBaciStaff = null; }
  state.adminCustomers = [];
  state.adminBaciStaff = [];
  state.adminPrivateConfig = { ...DEFAULT_ADMIN_PRIVATE_CONFIG };
}

function attachSharedStaffListeners() {
  if (!unsubAdminOrders) {
    unsubAdminOrders = subscribeAllOrdersForAdmin(
      (list) => {
        state.adminOrders = list;
        state.adminError = '';
        renderAll();
      },
      (errInfo) => {
        state.adminError = errInfo.error;
        renderAdminView();
      }
    );
  }
  if (!unsubAdminAnalytics) {
    unsubAdminAnalytics = subscribeAdminAnalytics({
      onSummary: (summary) => {
        state.analyticsSummary = summary;
        renderAdminView();
        renderBaciView();
      },
      onDaily: (dailyList) => {
        state.analyticsDaily = dailyList;
        renderAdminView();
        renderBaciView();
      },
      onVisits: (visitsList) => {
        state.analyticsVisits = visitsList;
        renderAdminView();
        renderBaciView();
      }
    });
  }
}

async function attachScopedListeners() {
  const seq = ++authCheckSeq;

  if (unsubMyOrders) {
    unsubMyOrders();
    unsubMyOrders = null;
  }
  state.myOrders = [];

  if (state.authUser) {
    unsubMyOrders = subscribeMyOrders(state.authUser.uid, (orders) => {
      state.myOrders = orders;
      if (!state.selectedTrackCode && orders.length) {
        state.selectedTrackCode = orders[0].code;
      }
      renderAll();
    });

    getMyCustomerProfile(state.authUser.uid).then((prof) => {
      if (prof) {
        state.customerProfile = prof;
        saveLocalCache();
        prefillOrderForm(prof);
        renderAll();
      } else if (state.authUser.displayName) {
        prefillOrderForm({ name: state.authUser.displayName });
      }
    });
  }

  const okAdmin = isAdminUser(state.authUser);
  if (okAdmin) {
    state.isBaci = false;
    state.baciStaffName = '';
    state.welcomedBaci = false;
    if (!state.welcomedAdmin) {
      state.welcomedAdmin = true;
      showToast('Hoş geldiniz! Yönetici sekmesi otomatik açıldı.', 'success');
    }
    attachSharedStaffListeners();
    if (!unsubAdminCustomers) {
      unsubAdminCustomers = subscribeAllCustomersForAdmin((list) => {
        state.adminCustomers = list;
        renderAdminView();
      });
    }
    if (!unsubAdminPrivate) {
      unsubAdminPrivate = subscribeAdminPrivateConfig((privCfg) => {
        state.adminPrivateConfig = privCfg;
        renderAdminView();
      });
    }
    if (!unsubAdminBaciStaff) {
      unsubAdminBaciStaff = subscribeBaciStaffForAdmin((list) => {
        state.adminBaciStaff = list;
        renderAdminView();
      });
    }
    return;
  }

  state.welcomedAdmin = false;

  if (state.authUser && state.authUser.emailVerified) {
    detachStaffListeners({ keepShared: true });
    const baciRes = await checkIsBaciUser(state.authUser);
    if (seq !== authCheckSeq) return;

    if (baciRes.isBaci) {
      state.isBaci = true;
      state.baciStaffName = baciRes.staffName || '';
      if (!state.welcomedBaci) {
        state.welcomedBaci = true;
        showToast('Hoş geldiniz! Bacı Üretim Paneli otomatik açıldı.', 'success');
      }
      attachSharedStaffListeners();
      if (state.activeView === 'admin') {
        switchView('baci', { animate: false });
      } else {
        renderAll();
      }
      return;
    }
  }

  state.isBaci = false;
  state.baciStaffName = '';
  state.welcomedBaci = false;
  state.baciSelectedCodes.clear();
  detachStaffListeners({ keepShared: false });
  if (state.activeView === 'admin' || state.activeView === 'baci') {
    switchView('order', { animate: false });
  }
}

function detectTrafficSource() {
  try {
    const params = new URLSearchParams(window.location.search || '');
    const utm = (params.get('utm_source') || '').trim().toLowerCase();
    if (utm.includes('google')) return 'Google';
    if (utm.includes('whatsapp') || utm === 'wa') return 'WhatsApp';
    if (utm.includes('instagram') || utm === 'ig') return 'Instagram';
    if (utm.includes('facebook') || utm === 'fb') return 'Facebook';

    const ref = (document.referrer || '').trim();
    if (!ref) return 'Doğrudan';
    const host = new URL(ref).hostname.toLowerCase();
    if (host.includes('google.')) return 'Google';
    if (host.includes('whatsapp') || host.includes('wa.me')) return 'WhatsApp';
    if (host.includes('instagram')) return 'Instagram';
    if (host.includes('facebook') || host.includes('fb.com')) return 'Facebook';
    if (host.includes('t.co') || host.includes('twitter') || host.includes('x.com')) return 'X / Twitter';
    if (host.includes('youtube') || host.includes('youtu.be')) return 'YouTube';
    if (host.includes('yandex')) return 'Yandex';
    if (host.includes('bing')) return 'Bing';
    if (host.includes('buraktonoz.com')) return 'Site İçi';
    return host.replace(/^www\./, '').slice(0, 32) || 'Doğrudan';
  } catch {
    return 'Doğrudan';
  }
}

function detectDeviceType() {
  const ua = navigator.userAgent || '';
  if (/Mobi|Android|iPhone|iPad|iPod/i.test(ua) || window.innerWidth <= 768) {
    return 'mobile';
  }
  return 'desktop';
}

function trackVisitorHitOnce() {
  if (visitRecordedThisLoad) return;
  visitRecordedThisLoad = true;

  // Skip local dev/verification servers and Admin/Bacı staff visits
  const host = (window.location.hostname || '').toLowerCase();
  if (host === 'localhost' || host === '127.0.0.1' || host === '') return;
  if (isAdminUser(state.authUser) || state.isBaci) return;
  if (/bot|crawl|spider|slurp|mediapartners/i.test(navigator.userAgent || '')) return;

  try {
    const lastTs = Number(window.sessionStorage?.getItem('hb_manti_last_hit_ts') || '0');
    if (Date.now() - lastTs < 20000) return;
    window.sessionStorage?.setItem('hb_manti_last_hit_ts', String(Date.now()));
  } catch {}

  const todayKey = getTurkeyDateKey();
  const existingVisitorId = lsGet(LOCAL_KEYS.VISITOR_ID);
  const lastVisitDate = lsGet(LOCAL_KEYS.LAST_VISIT_DATE);

  const isNewVisitor = !existingVisitorId;
  const isNewToday = lastVisitDate !== todayKey;

  if (isNewVisitor) {
    lsSet(LOCAL_KEYS.VISITOR_ID, `u_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`);
  }
  lsSet(LOCAL_KEYS.LAST_VISIT_DATE, todayKey);

  recordSiteVisit({
    isNewVisitor,
    isNewToday,
    device: detectDeviceType(),
    source: detectTrafficSource()
  });
}

function renderAnalyticsContent(root, { includeSeoCard = false } = {}) {
  if (!root) return;
  const summary = state.analyticsSummary || DEFAULT_ANALYTICS_SUMMARY;
  const dailyMap = new Map((state.analyticsDaily || []).map((d) => [d.date || d.id, d]));
  const todayKey = getTurkeyDateKey();
  const todayDoc = dailyMap.get(todayKey) || { views: 0, uniqueVisitors: 0, mobileViews: 0, desktopViews: 0 };

  // Build exact last 7 days in chronological order (Turkey local dates)
  const dayNames = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
  const last7 = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const dt = new Date(Date.now() - offset * 86400000);
    const key = getTurkeyDateKey(dt);
    const rec = dailyMap.get(key) || { views: 0, uniqueVisitors: 0 };
    const [yy, mm, dd] = key.split('-').map(Number);
    const localDay = new Date(yy, mm - 1, dd);
    last7.push({
      key,
      label: offset === 0 ? 'Bugün' : dayNames[localDay.getDay()],
      shortDate: `${dd}.${String(mm).padStart(2, '0')}`,
      views: Number(rec.views) || 0,
      unique: Number(rec.uniqueVisitors) || 0,
      isToday: offset === 0
    });
  }
  const maxViews = Math.max(1, ...last7.map((d) => d.views));

  // Device breakdown
  const totalDev = (Number(summary.mobileViews) || 0) + (Number(summary.desktopViews) || 0);
  const mobilePct = totalDev > 0 ? Math.round(((Number(summary.mobileViews) || 0) / totalDev) * 100) : 0;
  const desktopPct = totalDev > 0 ? 100 - mobilePct : 0;

  // Source breakdown from recent visits
  const sourceCounts = new Map();
  (state.analyticsVisits || []).forEach((v) => {
    const src = v.source || 'Doğrudan';
    sourceCounts.set(src, (sourceCounts.get(src) || 0) + 1);
  });
  const sortedSources = [...sourceCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
  const totalSrc = sortedSources.reduce((acc, [, c]) => acc + c, 0) || 1;

  const recentRows = (state.analyticsVisits || []).slice(0, 25).map((v) => {
    const ms = timestampToMillis(v.createdAt);
    let timeText = v.dateKey || '';
    if (ms) {
      timeText = new Date(ms).toLocaleString('tr-TR', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
    const devBadge = v.device === 'mobile' ? 'Mobil' : 'Masaüstü';
    const typeBadge = v.isNewVisitor
      ? '<span class="visit-type-pill is-new">Yeni Ziyaretçi</span>'
      : '<span class="visit-type-pill">Tekrar Gelen</span>';
    const srcLabel = esc(v.source || 'Doğrudan');
    return `
      <div class="visit-log-row">
        <div class="visit-log-left">
          ${typeBadge}
          <span class="visit-dev-pill">${devBadge}</span>
          <span class="visit-src-pill">· ${srcLabel}</span>
        </div>
        <span class="visit-time">${esc(timeText)}</span>
      </div>
    `;
  }).join('');

  const seoCardHtml = includeSeoCard ? `
    <div class="surface-card seo-status-card" style="margin-top:14px;">
      <div class="card-title-row" style="margin-bottom:8px;">
        <h3 style="margin:0; font-size:0.98rem;">Google SEO &amp; Arama Görünürlüğü</h3>
        <span class="step-tag">Hazır</span>
      </div>
      <div class="seo-pills-row">
        <span class="seo-ok-pill">✓ JSON-LD (LocalBusiness + Product + FAQ)</span>
        <span class="seo-ok-pill">✓ Sitemap XML</span>
        <span class="seo-ok-pill">✓ Robots.txt</span>
        <span class="seo-ok-pill">✓ Mobil &amp; Hız Uyumlu</span>
      </div>
      <p style="margin:8px 0 10px; font-size:0.8rem; color:var(--ink-secondary); line-height:1.45;">
        Google’da <strong>“Hatçe Bacı”</strong> aramalarında en hızlı şekilde üst sıralara çıkmak için sitenizi kendi Google hesabınızla Search Console’a ve Google Haritalar’a bir kez eklemeniz büyük fark yaratır:
      </p>
      <div class="seo-links-row">
        <a href="https://search.google.com/search-console" target="_blank" rel="noopener noreferrer" class="btn-secondary">Google Search Console ↗</a>
        <a href="https://business.google.com/" target="_blank" rel="noopener noreferrer" class="btn-secondary">Google Haritalar / İşletme ↗</a>
        <a href="https://buraktonoz.com/manti/sitemap.xml" target="_blank" rel="noopener noreferrer" class="btn-secondary">Sitemap.xml ↗</a>
      </div>
    </div>
  ` : '';

  root.innerHTML = `
    <div class="analytics-kpi-grid">
      <div class="analytics-kpi-card is-highlight">
        <span class="analytics-kpi-label">Bugün Giren Kişi</span>
        <strong class="analytics-kpi-val">${(Number(todayDoc.uniqueVisitors) || 0).toLocaleString('tr-TR')}</strong>
        <span class="analytics-kpi-sub">Tekil ziyaretçi (bugün)</span>
      </div>
      <div class="analytics-kpi-card">
        <span class="analytics-kpi-label">Bugün Görüntülenme</span>
        <strong class="analytics-kpi-val accent">${(Number(todayDoc.views) || 0).toLocaleString('tr-TR')}</strong>
        <span class="analytics-kpi-sub">Sayfa açılışı (bugün)</span>
      </div>
      <div class="analytics-kpi-card">
        <span class="analytics-kpi-label">Toplam Tekil Kişi</span>
        <strong class="analytics-kpi-val sage">${(Number(summary.uniqueVisitors) || 0).toLocaleString('tr-TR')}</strong>
        <span class="analytics-kpi-sub">Tüm zamanlar benzersiz</span>
      </div>
      <div class="analytics-kpi-card">
        <span class="analytics-kpi-label">Toplam Görüntülenme</span>
        <strong class="analytics-kpi-val">${(Number(summary.totalViews) || 0).toLocaleString('tr-TR')}</strong>
        <span class="analytics-kpi-sub">Tüm zamanlar toplam</span>
      </div>
    </div>

    <div class="surface-card analytics-chart-card">
      <div class="card-title-row" style="margin-bottom:12px;">
        <div>
          <h3 style="margin:0; font-size:1rem;">Son 7 Gün Ziyaretçi &amp; Görüntülenme</h3>
          <p style="margin:2px 0 0; font-size:0.78rem; color:var(--ink-secondary);">
            Ekip girişleri sayımı etkilememek için otomatik hariç tutulur.
          </p>
        </div>
        <span class="step-tag">Anlık Canlı</span>
      </div>
      <div class="analytics-bars-wrap">
        ${last7.map((d) => {
          const pct = Math.max(d.views > 0 ? 12 : 4, Math.round((d.views / maxViews) * 100));
          return `
            <div class="analytics-bar-col ${d.isToday ? 'is-today' : ''}">
              <div class="analytics-bar-top-val">${d.views}</div>
              <div class="analytics-bar-track">
                <div class="analytics-bar-fill" style="height:${pct}%;" title="${d.key}: ${d.views} görüntülenme, ${d.unique} kişi"></div>
              </div>
              <div class="analytics-bar-day">${esc(d.label)}</div>
              <div class="analytics-bar-sub">${d.unique} kişi</div>
            </div>
          `;
        }).join('')}
      </div>
    </div>

    <div class="analytics-split-grid">
      <div class="surface-card">
        <h3 style="margin:0 0 10px; font-size:0.98rem;">Cihaz Dağılımı</h3>
        ${totalDev > 0 ? `
          <div class="device-bar-track">
            <div class="device-bar-mobile" style="width:${mobilePct}%;"></div>
            <div class="device-bar-desktop" style="width:${desktopPct}%;"></div>
          </div>
          <div class="device-legend-row">
            <span><strong>Mobil:</strong> %${mobilePct} (${(Number(summary.mobileViews) || 0).toLocaleString('tr-TR')})</span>
            <span><strong>Masaüstü:</strong> %${desktopPct} (${(Number(summary.desktopViews) || 0).toLocaleString('tr-TR')})</span>
          </div>
        ` : `<p style="margin:0; font-size:0.84rem; color:var(--ink-secondary);">İlk müşteri ziyaretinden sonra cihaz oranları burada canlı görünür.</p>`}
      </div>

      <div class="surface-card">
        <h3 style="margin:0 0 10px; font-size:0.98rem;">Nereden Geldiler?</h3>
        ${sortedSources.length ? `
          <div class="source-list">
            ${sortedSources.map(([src, cnt]) => {
              const spct = Math.round((cnt / totalSrc) * 100);
              return `
                <div class="source-row">
                  <span class="source-name">${esc(src)}</span>
                  <div class="source-bar-mini"><div style="width:${spct}%;"></div></div>
                  <span class="source-val">${cnt}</span>
                </div>
              `;
            }).join('')}
          </div>
        ` : `<p style="margin:0; font-size:0.84rem; color:var(--ink-secondary);">Google, WhatsApp ve doğrudan link kaynakları ziyaret geldikçe listelenir.</p>`}
      </div>
    </div>

    <div class="surface-card" style="margin-top:14px;">
      <div class="card-title-row" style="margin-bottom:10px;">
        <h3 style="margin:0; font-size:0.98rem;">Son Ziyaretler (Canlı Akış)</h3>
        <span class="step-tag">Son 25 Giriş</span>
      </div>
      ${recentRows
        ? `<div class="visit-log-list">${recentRows}</div>`
        : `<p style="margin:0; font-size:0.84rem; color:var(--ink-secondary);">Henüz kayıtlı ziyaret yok. Sitenize başka bir telefondan veya gizli sekmeden girildiğinde anında buraya düşer.</p>`}
    </div>

    ${seoCardHtml}
  `;
}

function renderAdminAnalyticsPane() {
  const root = document.getElementById('admin-analytics-root');
  const tabBadge = document.getElementById('admin-analytics-tab-badge');
  const summary = state.analyticsSummary || DEFAULT_ANALYTICS_SUMMARY;
  if (tabBadge) {
    const countVal = Number(summary.totalViews) || 0;
    tabBadge.textContent = countVal.toLocaleString('tr-TR');
    tabBadge.classList.toggle('hidden', countVal === 0);
  }
  renderAnalyticsContent(root, { includeSeoCard: true });
}

function renderAdminIbanPreview() {
  const previewEl = document.getElementById('admin-iban-preview');
  if (!previewEl) return;
  const ibanVal = document.getElementById('admin-iban-input')?.value ?? state.adminPrivateConfig.iban;
  const holderVal = document.getElementById('admin-holder-input')?.value ?? state.adminPrivateConfig.accountHolder;
  const bankVal = document.getElementById('admin-bank-input')?.value ?? state.adminPrivateConfig.bankName;

  previewEl.textContent = buildIbanMessage({
    customerName: 'Ayşe Yılmaz',
    amountDue: state.shopConfig.pricePerKg * 2,
    orderCode: 'HB-7K4M9P2X',
    kilos: 2,
    configOverride: {
      iban: ibanVal || 'TR00 0000 0000 0000 0000 0000 00',
      accountHolder: holderVal || 'Burak Tonoz',
      bankName: bankVal || ''
    }
  });
}

function buildAdminCustomerCariList(orders, customers) {
  const map = new Map();
  customers.forEach((c) => {
    map.set(c.uid, {
      uid: c.uid,
      name: c.name || 'Müşteri',
      phone: c.phone || '',
      siteName: c.siteName || '',
      blockFlat: c.blockFlat || '',
      orders: []
    });
  });

  orders.forEach((o) => {
    const key = o.ownerId || `phone:${o.phone || o.code}`;
    if (!map.has(key)) {
      map.set(key, {
        uid: key,
        name: o.customerName || 'Müşteri',
        phone: o.phone || '',
        siteName: o.siteName || '',
        blockFlat: o.blockFlat || '',
        orders: []
      });
    }
    const entry = map.get(key);
    entry.orders.push(o);
    if (!entry.phone && o.phone) entry.phone = o.phone;
    if (!entry.siteName && o.siteName) entry.siteName = o.siteName;
  });

  return Array.from(map.values())
    .map((entry) => {
      const totalKg = entry.orders.reduce((acc, o) => acc + (Number(o.kilos) || 0), 0);
      const totalPrice = entry.orders.reduce((acc, o) => acc + (Number(o.totalPrice) || 0), 0);
      const totalPaid = entry.orders.reduce((acc, o) => acc + getOrderPaidAmount(o), 0);
      const totalRemaining = entry.orders.reduce((acc, o) => acc + getOrderRemainingAmount(o), 0);
      return {
        ...entry,
        orderCount: entry.orders.length,
        totalKg,
        totalPrice,
        totalPaid,
        totalRemaining
      };
    })
    .sort((a, b) => b.totalRemaining - a.totalRemaining || b.orderCount - a.orderCount);
}

function renderAdminView() {
  const unauthBox = document.getElementById('admin-unauthorized-box');
  const dashSection = document.getElementById('admin-dashboard-section');
  const isAuthAdmin = isAdminUser(state.authUser);

  if (unauthBox) unauthBox.classList.toggle('hidden', isAuthAdmin);
  if (dashSection) dashSection.classList.toggle('hidden', !isAuthAdmin);

  const authWarn = document.getElementById('admin-auth-warning');
  if (authWarn) {
    if (state.adminError) {
      authWarn.textContent = state.adminError;
      authWarn.classList.remove('hidden');
    } else {
      authWarn.classList.add('hidden');
    }
  }

  if (!isAuthAdmin) return;

  const orders = state.adminOrders;
  const activeOrds = orders.filter((o) => o.status !== 'teslim');
  const delOrds = orders.filter((o) => o.status === 'teslim');
  const pendingKg = activeOrds.reduce((a, o) => a + Number(o.kilos || 0), 0);
  const revenue = orders.reduce((a, o) => a + Number(o.totalPrice || 0), 0);
  const collected = orders.reduce((a, o) => a + getOrderPaidAmount(o), 0);
  const pendingBalance = orders.reduce((a, o) => a + getOrderRemainingAmount(o), 0);

  const actEl = document.getElementById('stat-active-orders');
  if (actEl) actEl.textContent = `${activeOrds.length} sipariş`;
  const kgEl = document.getElementById('stat-pending-kg');
  if (kgEl) kgEl.textContent = `${fmtKg(pendingKg)} hazırlanacak`;
  const delEl = document.getElementById('stat-delivered');
  if (delEl) delEl.textContent = `${delOrds.length} teslim`;
  const revEl = document.getElementById('stat-revenue');
  if (revEl) revEl.textContent = fmtTry(revenue);
  const colEl = document.getElementById('stat-collected');
  if (colEl) colEl.textContent = fmtTry(collected);
  const pendBalEl = document.getElementById('stat-pending-balance');
  if (pendBalEl) pendBalEl.textContent = fmtTry(pendingBalance);

  const toggleBtn = document.getElementById('admin-shop-toggle');
  if (toggleBtn) {
    toggleBtn.textContent = state.shopConfig.shopOpen ? 'Atölye: Açık' : 'Atölye: Kapalı';
    toggleBtn.classList.toggle('is-closed-toggle', !state.shopConfig.shopOpen);
  }

  document.querySelectorAll('.admin-seg-btn[data-admin-subtab]').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.adminSubtab === state.adminSubTab);
  });
  document.getElementById('admin-pane-orders')?.classList.toggle('hidden', state.adminSubTab !== 'orders');
  document.getElementById('admin-pane-analytics')?.classList.toggle('hidden', state.adminSubTab !== 'analytics');
  document.getElementById('admin-pane-settings')?.classList.toggle('hidden', state.adminSubTab !== 'settings');
  document.getElementById('admin-pane-customers')?.classList.toggle('hidden', state.adminSubTab !== 'customers');

  // Live tab count badges
  const ordTabBadge = document.getElementById('admin-orders-tab-badge');
  if (ordTabBadge) {
    ordTabBadge.textContent = activeOrds.length;
    ordTabBadge.classList.toggle('hidden', activeOrds.length === 0);
  }

  const cariListAll = buildAdminCustomerCariList(orders, state.adminCustomers);
  const debtorCount = cariListAll.filter((c) => c.totalRemaining > 0).length;
  const unpaidTabBadge = document.getElementById('admin-unpaid-tab-badge');
  if (unpaidTabBadge) {
    unpaidTabBadge.textContent = debtorCount;
    unpaidTabBadge.classList.toggle('hidden', debtorCount === 0);
  }
  const unpaidMeta = document.getElementById('stat-unpaid-meta');
  if (unpaidMeta) {
    unpaidMeta.textContent = debtorCount > 0 ? `${debtorCount} kişide bakiye →` : 'Tüm ödemeler tam';
  }

  // Live accordion summary badges in Settings
  const accPrice = document.getElementById('acc-price-badge');
  if (accPrice) accPrice.textContent = `${fmtTry(state.shopConfig.pricePerKg)} / kg`;
  const accSites = document.getElementById('acc-sites-badge');
  if (accSites) accSites.textContent = `${state.shopConfig.quickSites.length} nokta`;
  const accIban = document.getElementById('acc-iban-badge');
  if (accIban) {
    const hasIban = String(state.adminPrivateConfig?.iban || '').trim().length >= 10;
    accIban.textContent = hasIban ? 'Kayıtlı' : 'Girilmedi';
  }
  const readyKg = Math.max(0, Number(state.stockConfig?.readyStockKg) || 0);
  const accStock = document.getElementById('acc-stock-badge');
  if (accStock) accStock.textContent = `${readyKg} kg`;
  const accBaci = document.getElementById('acc-baci-badge');
  if (accBaci) accBaci.textContent = `${state.adminBaciStaff.length} kişi`;

  renderAdminAnalyticsPane();

  const priceInput = document.getElementById('admin-price-input');
  if (priceInput && document.activeElement !== priceInput) {
    priceInput.value = state.shopConfig.pricePerKg;
  }

  const adminStockInput = document.getElementById('admin-stock-input');
  if (adminStockInput && document.activeElement !== adminStockInput) {
    adminStockInput.value = readyKg;
  }

  const baciListEl = document.getElementById('admin-baci-list');
  if (baciListEl) {
    if (!state.adminBaciStaff.length) {
      baciListEl.innerHTML = `<p style="margin:0 0 4px; font-size:0.78rem; color:var(--ink-secondary);">Henüz yetkili Bacı hesabı eklenmedi. Aşağıdan Gmail adresi ekleyebilirsiniz.</p>`;
    } else {
      baciListEl.innerHTML = state.adminBaciStaff
        .map((m) => `
          <div class="baci-staff-row">
            <div class="baci-staff-info">
              <strong>${esc(m.name || 'Bacı Ekibi')}</strong>
              <span>${esc(m.email || m.id)}</span>
            </div>
            <button type="button" class="btn-danger-ghost" data-remove-baci="${esc(m.email || m.id)}">Kaldır</button>
          </div>
        `)
        .join('');
    }
  }

  const ibanInput = document.getElementById('admin-iban-input');
  const holderInput = document.getElementById('admin-holder-input');
  const bankInput = document.getElementById('admin-bank-input');
  if (ibanInput && document.activeElement !== ibanInput) ibanInput.value = state.adminPrivateConfig.iban || '';
  if (holderInput && document.activeElement !== holderInput) holderInput.value = state.adminPrivateConfig.accountHolder || '';
  if (bankInput && document.activeElement !== bankInput) bankInput.value = state.adminPrivateConfig.bankName || '';
  renderAdminIbanPreview();

  const siteTagList = document.getElementById('admin-site-tag-list');
  if (siteTagList) {
    siteTagList.innerHTML = state.shopConfig.quickSites
      .map((site) => `
        <span class="site-tag-item">
          <span>${esc(site)}</span>
          <button type="button" class="site-tag-remove" data-remove-site="${esc(site)}" aria-label="Teslimat noktasını kaldır">×</button>
        </span>
      `)
      .join('');
  }

  const ingEditor = document.getElementById('admin-ingredients-editor');
  if (ingEditor) {
    const isEditingIng = ingEditor.contains(document.activeElement);
    if (!isEditingIng) {
      const prices = state.ingredientsConfig?.prices || DEFAULT_INGREDIENT_PRICES;
      ingEditor.innerHTML = MIGROS_INGREDIENTS_CATALOG.map((item) => {
        const val = Number(prices[item.key] ?? item.defaultPrice);
        return `
          <div class="admin-ing-row">
            <label class="admin-ing-label" for="admin-ing-${esc(item.key)}">
              ${esc(item.name)}
              <small>${esc(item.unit)}</small>
            </label>
            <input type="number" id="admin-ing-${esc(item.key)}" data-admin-ing-key="${esc(item.key)}" class="pay-inline-input" min="1" max="20000" step="0.05" value="${val.toFixed(2)}" />
          </div>
        `;
      }).join('');
    }
  }

  // Production Batch Summary (active kilos by delivery point)
  const batchEl = document.getElementById('admin-batch-summary');
  if (batchEl) {
    if (!activeOrds.length) {
      batchEl.classList.add('hidden');
      batchEl.innerHTML = '';
    } else {
      const byPoint = new Map();
      activeOrds.forEach((o) => {
        const pt = String(o.siteName || 'Diğer').trim();
        byPoint.set(pt, (byPoint.get(pt) || 0) + Number(o.kilos || 0));
      });
      const breakdown = [...byPoint.entries()]
        .sort((a, b) => b[1] - a[1])
        .map(([pt, kg]) => `<span class="batch-chip">${esc(pt)}: <strong>${fmtKg(kg)}</strong></span>`)
        .join('');
      batchEl.classList.remove('hidden');
      batchEl.innerHTML = `
        <div class="batch-summary-head">
          <strong>Üretim Özeti:</strong> ${fmtKg(pendingKg)} mantı (${activeOrds.length} aktif sipariş)
        </div>
        <div class="batch-summary-chips">${breakdown}</div>
      `;
    }
  }

  // Tab 2: Ödemeler & Müşteri Cari Borçları
  document.querySelectorAll('[data-cari-filter]').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.cariFilter === state.adminCariFilter);
  });

  const custList = document.getElementById('admin-customers-list');
  if (custList) {
    const cq = state.adminCariSearch.trim().toLowerCase();
    const visibleCari = cariListAll.filter((c) => {
      const okDebt = state.adminCariFilter === 'debt' ? c.totalRemaining > 0 : true;
      const okSearch = !cq ||
        String(c.name || '').toLowerCase().includes(cq) ||
        String(c.phone || '').includes(cq) ||
        String(c.siteName || '').toLowerCase().includes(cq);
      return okDebt && okSearch;
    });

    if (!visibleCari.length) {
      const emptyMsg = state.adminCariFilter === 'debt' && cariListAll.length > 0
        ? 'Açık bakiyesi olan müşteri bulunmuyor. Tüm ödemeler tamamlanmış.'
        : 'Bu filtrede müşteri kaydı bulunamadı.';
      custList.innerHTML = `<div class="empty-state"><p style="margin:0;">${emptyMsg}</p></div>`;
    } else {
      custList.innerHTML = `
        <div class="customer-cari-list">
          ${visibleCari
            .map((c) => {
              const hasDebt = c.totalRemaining > 0;
              const badgeHtml = hasDebt
                ? `<span class="pay-badge pay-unpaid">Kalan: ${fmtTry(c.totalRemaining)}</span>`
                : `<span class="pay-badge pay-paid">✓ Ödendi</span>`;
              const telHref = normalizePhone(c.phone);
              return `
                <article class="customer-cari-card">
                  <div class="cari-head">
                    <div>
                      <div style="font-weight:700; font-size:0.95rem; display:flex; flex-wrap:wrap; align-items:center; gap:7px;">
                        <span>${esc(c.name)}</span>
                        ${badgeHtml}
                      </div>
                      <div class="admin-meta-inline">
                        ${telHref ? `<a href="tel:${esc(telHref)}" class="admin-tel-link">${esc(formatPhoneDisplay(c.phone))}</a>` : ''}
                        <span>· ${esc(c.siteName)}${c.blockFlat ? ` (${esc(c.blockFlat)})` : ''}</span>
                        <span>· ${c.orderCount} sipariş (${fmtKg(c.totalKg)})</span>
                      </div>
                    </div>
                  </div>

                  <div class="cari-metrics">
                    <div class="cari-metric-box">
                      <span class="cari-metric-label">Toplam</span>
                      <span class="cari-metric-val">${fmtTry(c.totalPrice)}</span>
                    </div>
                    <div class="cari-metric-box">
                      <span class="cari-metric-label">Ödenen</span>
                      <span class="cari-metric-val" style="color:var(--brand-sage);">${fmtTry(c.totalPaid)}</span>
                    </div>
                    <div class="cari-metric-box">
                      <span class="cari-metric-label">Kalan</span>
                      <span class="cari-metric-val" style="color:${hasDebt ? 'var(--brand-primary)' : 'var(--brand-sage)'};">${fmtTry(c.totalRemaining)}</span>
                    </div>
                  </div>

                  ${
                    hasDebt
                      ? `
                        <div class="cari-actions-primary">
                          <button type="button" class="btn-pay-full" data-cari-pay-full="${esc(c.uid)}">✓ Tümünü Ödendi İşaretle</button>
                          <button type="button" class="btn-sms" data-send-sms-cari="${esc(c.uid)}">SMS IBAN</button>
                          <button type="button" class="btn-wa" data-send-wa-cari="${esc(c.uid)}">WhatsApp IBAN</button>
                        </div>
                        <div class="cari-partial-row">
                          <input type="number" class="pay-inline-input" min="1" max="${c.totalRemaining}" step="50" placeholder="Kısmi ödeme (₺)" data-cari-input="${esc(c.uid)}" />
                          <button type="button" class="btn-secondary" data-cari-pay="${esc(c.uid)}" style="padding:7px 12px; font-size:0.77rem;">Kısmi İşle</button>
                        </div>
                      `
                      : ''
                  }
                </article>
              `;
            })
            .join('')}
        </div>
      `;
    }
  }

  // Tab 1: Orders Filters & Streamlined Cards
  const unpaidCount = orders.filter((o) => getOrderRemainingAmount(o) > 0).length;
  const counts = { active: activeOrds.length, all: orders.length, unpaid: unpaidCount };
  ORDER_STAGES.forEach((s) => { counts[s.key] = orders.filter((o) => o.status === s.key).length; });
  const filters = [
    { key: 'all', label: `Tümü (${counts.all})` },
    { key: 'active', label: `Aktif (${counts.active})` },
    { key: 'unpaid', label: `Ödenmemiş (${counts.unpaid})` },
    ...ORDER_STAGES.map((s) => ({ key: s.key, label: `${s.shortLabel} (${counts[s.key]})` }))
  ];
  document.getElementById('admin-filter-pills').innerHTML = filters
    .map((f) => `<button type="button" class="filter-pill ${state.adminFilter === f.key ? 'is-active' : ''}" data-admin-filter="${f.key}">${esc(f.label)}</button>`)
    .join('');

  const q = state.adminSearch.trim().toLowerCase();
  const filtered = orders.filter((o) => {
    const okSt =
      state.adminFilter === 'all'
        ? true
        : state.adminFilter === 'active'
          ? o.status !== 'teslim'
          : state.adminFilter === 'unpaid'
            ? getOrderRemainingAmount(o) > 0
            : o.status === state.adminFilter;
    const okQ =
      !q ||
      String(o.customerName || '').toLowerCase().includes(q) ||
      String(o.siteName || '').toLowerCase().includes(q) ||
      String(o.code || '').toLowerCase().includes(q) ||
      String(o.phone || '').includes(q);
    return okSt && okQ;
  });

  const listEl = document.getElementById('admin-orders-list');
  if (!filtered.length) {
    listEl.innerHTML = `<div class="empty-state"><p style="margin:0;">Bu filtrede sipariş bulunmuyor.</p></div>`;
    return;
  }

  listEl.innerHTML = filtered
    .map((o) => {
      const sIdx = Math.max(0, ORDER_STAGES.findIndex((s) => s.key === o.status));
      const st = ORDER_STAGES[sIdx];
      const nextSt = ORDER_STAGES[sIdx + 1] || null;
      const paid = getOrderPaidAmount(o);
      const rem = getOrderRemainingAmount(o);
      const isFullyPaid = rem <= 0;
      const telHref = normalizePhone(o.phone);
      const isConfirmDel = state.pendingDeleteCode === o.code;

      return `
        <article class="admin-order-card">
          <div class="order-card-head">
            <div style="min-width:0;">
              <h3 class="order-customer-name">
                <span>${esc(o.customerName)}</span>
                <span class="status-badge status-${esc(st.key)}">${esc(st.shortLabel)}</span>
                ${renderOrderPaymentBadge(o)}
              </h3>
              <div class="admin-order-addr">
                <span class="site-badge">${getDeliveryPointIcon(o.siteName)}<span>${esc(o.siteName)}${o.blockFlat ? ` · ${esc(o.blockFlat)}` : ''}</span></span>
              </div>
              <div class="admin-meta-inline">
                ${telHref ? `<a href="tel:${esc(telHref)}" class="admin-tel-link">${esc(formatPhoneDisplay(o.phone))}</a>` : ''}
                <span>· #${esc(o.code)}</span>
                <span>· ${esc(o.timeline?.alindi || formatTimestampHourMin(o.createdAt))}</span>
              </div>
              ${o.note ? `<p class="order-note-callout">Not: ${esc(o.note)}</p>` : ''}
            </div>
            <div class="order-price-col">
              <span class="order-qty-pill">${fmtKg(o.kilos)}</span>
              <span class="order-total-text">${fmtTry(o.totalPrice)}</span>
            </div>
          </div>

          <!-- 1-Dokunuş Ana Aksiyonlar -->
          <div class="admin-primary-actions">
            ${
              nextSt
                ? `<button type="button" class="btn-advance" data-admin-stage="${nextSt.key}" data-order-code="${esc(o.code)}">${esc(st.nextActionLabel)} →</button>`
                : `<span class="admin-done-pill">✓ Teslim Edildi</span>`
            }
            ${
              !isFullyPaid
                ? `<button type="button" class="btn-pay-full" data-pay-full="${esc(o.code)}">✓ Ödendi</button>`
                : ''
            }
          </div>

          <!-- Katlanabilir Pratik Çekmeceler -->
          <div class="admin-drawers-row">
            <details class="admin-card-drawer">
              <summary>Ödeme &amp; IBAN ${!isFullyPaid ? `(${fmtTry(rem)})` : '(Tam)'}</summary>
              <div class="admin-drawer-body">
                <div class="admin-pay-summary">
                  <span>Ödenen: <strong style="color:var(--brand-sage);">${fmtTry(paid)}</strong></span>
                  <span>Kalan: <strong style="color:${isFullyPaid ? 'var(--brand-sage)' : 'var(--brand-primary)'};">${fmtTry(rem)}</strong></span>
                </div>
                <div class="admin-pay-controls">
                  <input type="number" class="pay-inline-input" min="0" max="${Number(o.totalPrice) || 0}" step="50" value="${paid}" aria-label="Ödenen tutar" data-pay-input="${esc(o.code)}" />
                  <button type="button" class="btn-secondary" data-pay-save="${esc(o.code)}" style="padding:6px 11px; font-size:0.76rem;">Kaydet</button>
                  ${isFullyPaid ? `<button type="button" class="btn-secondary" data-pay-reset="${esc(o.code)}" style="padding:6px 10px; font-size:0.75rem;">Sıfırla</button>` : ''}
                </div>
                <div class="admin-pay-controls" style="margin-top:8px;">
                  <button type="button" class="btn-sms" data-send-sms-order="${esc(o.code)}">SMS IBAN Gönder</button>
                  <button type="button" class="btn-wa" data-send-wa-order="${esc(o.code)}">WhatsApp IBAN</button>
                </div>
              </div>
            </details>

            <details class="admin-card-drawer">
              <summary>Aşamalar &amp; İşlemler</summary>
              <div class="admin-drawer-body">
                <div class="stage-control-row" style="margin-bottom:10px;">
                  ${ORDER_STAGES.map((x, idx) => `
                    <button type="button" class="stage-mini-btn ${idx === sIdx ? 'is-active' : idx < sIdx ? 'is-passed' : ''}" data-admin-stage="${x.key}" data-order-code="${esc(o.code)}">
                      ${esc(x.shortLabel)}
                    </button>
                  `).join('')}
                </div>
                <div class="admin-drawer-footer">
                  <button type="button" class="btn-secondary" data-preview-code="${esc(o.code)}" style="padding:6px 11px; font-size:0.76rem;">Müşteri Ekranı</button>
                  <button type="button" class="btn-danger-ghost ${isConfirmDel ? 'is-confirming' : ''}" data-delete-code="${esc(o.code)}">
                    ${isConfirmDel ? 'Silmeyi Onayla (Tekrar Bas)' : 'Siparişi Sil'}
                  </button>
                </div>
              </div>
            </details>
          </div>
        </article>
      `;
    })
    .join('');
}

function getBaciFilteredOrders() {
  const orders = state.adminOrders || [];
  const q = state.baciSearch.trim().toLowerCase();
  return orders.filter((o) => {
    const okSt =
      state.baciFilter === 'all'
        ? true
        : state.baciFilter === 'active'
          ? o.status !== 'teslim'
          : o.status === state.baciFilter;
    const okQ =
      !q ||
      String(o.customerName || '').toLowerCase().includes(q) ||
      String(o.siteName || '').toLowerCase().includes(q) ||
      String(o.blockFlat || '').toLowerCase().includes(q) ||
      String(o.code || '').toLowerCase().includes(q) ||
      String(o.phone || '').includes(q);
    return okSt && okQ;
  });
}

function renderBaciView() {
  const unauthBox = document.getElementById('baci-unauthorized-box');
  const dashSection = document.getElementById('baci-dashboard-section');
  const viewSection = document.getElementById('view-baci');
  const bulkBar = document.getElementById('baci-bulk-bar');
  const isAuthBaci = Boolean(state.isBaci && !isAdminUser(state.authUser));

  if (unauthBox) unauthBox.classList.toggle('hidden', isAuthBaci);
  if (dashSection) dashSection.classList.toggle('hidden', !isAuthBaci);

  if (!isAuthBaci) {
    if (bulkBar) bulkBar.classList.add('hidden');
    if (viewSection) viewSection.classList.remove('has-bulk-selection');
    return;
  }

  const headingEl = document.getElementById('baci-panel-heading');
  if (headingEl) {
    headingEl.textContent = state.baciStaffName
      ? `Bacı Üretim Paneli · ${state.baciStaffName}`
      : 'Bacı Üretim Paneli';
  }

  const orders = state.adminOrders || [];
  const existingCodes = new Set(orders.map((o) => o.code));
  for (const c of Array.from(state.baciSelectedCodes)) {
    if (!existingCodes.has(c)) state.baciSelectedCodes.delete(c);
  }

  const alindiOrds = orders.filter((o) => o.status === 'alindi');
  const hazirOrds = orders.filter((o) => o.status === 'hazirlaniyor');
  const paketOrds = orders.filter((o) => o.status === 'paketlendi');
  const activeOrds = orders.filter((o) => o.status !== 'teslim');
  const sumKg = (arr) => arr.reduce((a, o) => a + (Number(o.kilos) || 0), 0);
  const readyKg = Math.max(0, Number(state.stockConfig?.readyStockKg) || 0);

  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };
  setText('baci-kpi-alindi-kg', fmtKg(sumKg(alindiOrds)));
  setText('baci-kpi-alindi-cnt', `${alindiOrds.length} sipariş`);
  setText('baci-kpi-hazir-kg', fmtKg(sumKg(hazirOrds)));
  setText('baci-kpi-hazir-cnt', `${hazirOrds.length} sipariş`);
  setText('baci-kpi-paket-kg', fmtKg(sumKg(paketOrds)));
  setText('baci-kpi-paket-cnt', `${paketOrds.length} sipariş`);
  setText('baci-kpi-stock-kg', fmtKg(readyKg));

  const stockPill = document.getElementById('baci-stock-pill');
  if (stockPill) {
    stockPill.textContent = readyKg > 0 ? `Hazır: ${readyKg} kg · Aynı gün` : 'Stok yok (0 kg)';
    stockPill.classList.toggle('is-stocked', readyKg > 0);
  }
  const baciStockInput = document.getElementById('baci-stock-input');
  if (baciStockInput && document.activeElement !== baciStockInput) {
    baciStockInput.value = readyKg;
  }

  // Sub-tabs
  document.querySelectorAll('.admin-seg-btn[data-baci-subtab]').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.baciSubtab === state.baciSubTab);
  });
  document.getElementById('baci-pane-orders')?.classList.toggle('hidden', state.baciSubTab !== 'orders');
  document.getElementById('baci-pane-analytics')?.classList.toggle('hidden', state.baciSubTab !== 'analytics');

  const ordTabBadge = document.getElementById('baci-orders-tab-badge');
  if (ordTabBadge) {
    ordTabBadge.textContent = activeOrds.length;
    ordTabBadge.classList.toggle('hidden', activeOrds.length === 0);
  }
  const anaTabBadge = document.getElementById('baci-analytics-tab-badge');
  const totalViews = Number(state.analyticsSummary?.totalViews) || 0;
  if (anaTabBadge) {
    anaTabBadge.textContent = totalViews.toLocaleString('tr-TR');
    anaTabBadge.classList.toggle('hidden', totalViews === 0);
  }

  // Tab 2: Clean Visitor Analytics (without technical SEO admin card)
  renderAnalyticsContent(document.getElementById('baci-analytics-root'), { includeSeoCard: false });

  // Tab 1: Production summary by delivery point
  const batchEl = document.getElementById('baci-batch-summary');
  if (batchEl) {
    if (!activeOrds.length) {
      batchEl.classList.add('hidden');
      batchEl.innerHTML = '';
    } else {
      const byPoint = new Map();
      activeOrds.forEach((o) => {
        const pt = String(o.siteName || 'Diğer').trim();
        byPoint.set(pt, (byPoint.get(pt) || 0) + Number(o.kilos || 0));
      });
      const breakdown = [...byPoint.entries()]
        .sort((a, b) => b[1] - a[1])
        .map(([pt, kg]) => `<span class="batch-chip">${esc(pt)}: <strong>${fmtKg(kg)}</strong></span>`)
        .join('');
      batchEl.classList.remove('hidden');
      batchEl.innerHTML = `
        <div class="batch-summary-head">
          <strong>Toplam Üretim:</strong> ${fmtKg(sumKg(activeOrds))} mantı (${activeOrds.length} aktif sipariş)
        </div>
        <div class="batch-summary-chips">${breakdown}</div>
      `;
    }
  }

  // Stage filters
  const counts = { active: activeOrds.length, all: orders.length };
  ORDER_STAGES.forEach((s) => { counts[s.key] = orders.filter((o) => o.status === s.key).length; });
  const filters = [
    { key: 'active', label: `Aktif (${counts.active})` },
    ...ORDER_STAGES.map((s) => ({ key: s.key, label: `${s.shortLabel} (${counts[s.key]})` })),
    { key: 'all', label: `Tümü (${counts.all})` }
  ];
  const pillsEl = document.getElementById('baci-filter-pills');
  if (pillsEl) {
    pillsEl.innerHTML = filters
      .map((f) => `<button type="button" class="filter-pill ${state.baciFilter === f.key ? 'is-active' : ''}" data-baci-filter="${f.key}">${esc(f.label)}</button>`)
      .join('');
  }

  const filtered = getBaciFilteredOrders();
  const selectBar = document.getElementById('baci-select-bar');
  const selectVisBtn = document.getElementById('baci-select-visible-btn');
  if (selectBar) {
    selectBar.classList.toggle('hidden', filtered.length === 0);
  }
  if (selectVisBtn && filtered.length > 0) {
    const allVisSelected = filtered.every((o) => state.baciSelectedCodes.has(o.code));
    selectVisBtn.textContent = allVisSelected ? 'Seçimi Kaldır' : `Tümünü Seç (${filtered.length})`;
  }

  // Floating bulk action bar
  const selectedOrders = orders.filter((o) => state.baciSelectedCodes.has(o.code));
  const showBulk = state.activeView === 'baci' && state.baciSubTab === 'orders' && selectedOrders.length > 0;
  if (bulkBar) {
    bulkBar.classList.toggle('hidden', !showBulk);
  }
  if (viewSection) {
    viewSection.classList.toggle('has-bulk-selection', showBulk);
  }
  if (showBulk) {
    setText('baci-bulk-summary', `Seçilen: ${selectedOrders.length} sipariş · ${fmtKg(sumKg(selectedOrders))}`);
  }

  const listEl = document.getElementById('baci-orders-list');
  if (!listEl) return;
  if (!filtered.length) {
    listEl.innerHTML = `<div class="empty-state"><p style="margin:0;">Bu filtrede sipariş bulunmuyor.</p></div>`;
    return;
  }

  const checkSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;

  listEl.innerHTML = filtered
    .map((o) => {
      const sIdx = Math.max(0, ORDER_STAGES.findIndex((s) => s.key === o.status));
      const st = ORDER_STAGES[sIdx];
      const nextSt = ORDER_STAGES[sIdx + 1] || null;
      const telHref = normalizePhone(o.phone);
      const isSelected = state.baciSelectedCodes.has(o.code);

      return `
        <article class="admin-order-card baci-order-card ${isSelected ? 'is-selected' : ''}">
          <div class="baci-order-head">
            <div class="baci-order-head-left">
              <button
                type="button"
                class="baci-check-btn ${isSelected ? 'is-checked' : ''}"
                data-baci-toggle-code="${esc(o.code)}"
                aria-pressed="${isSelected ? 'true' : 'false'}"
                aria-label="Toplu işlem için ${esc(o.customerName)} siparişini seç"
              >${checkSvg}</button>
              <div style="min-width:0;">
                <h3 class="order-customer-name">
                  <span>${esc(o.customerName)}</span>
                  <span class="status-badge status-${esc(st.key)}">${esc(st.shortLabel)}</span>
                </h3>
                <div class="admin-order-addr">
                  <span class="site-badge">${getDeliveryPointIcon(o.siteName)}<span>${esc(o.siteName)}${o.blockFlat ? ` · ${esc(o.blockFlat)}` : ''}</span></span>
                </div>
                <div class="admin-meta-inline">
                  ${telHref ? `<a href="tel:${esc(telHref)}" class="admin-tel-link">${esc(formatPhoneDisplay(o.phone))}</a>` : ''}
                  <span>· #${esc(o.code)}</span>
                  <span>· ${esc(o.timeline?.alindi || formatTimestampHourMin(o.createdAt))}</span>
                </div>
                ${o.note ? `<p class="order-note-callout">Not: ${esc(o.note)}</p>` : ''}
              </div>
            </div>
            <span class="baci-kilo-badge">${fmtKg(o.kilos)}</span>
          </div>

          <div class="admin-primary-actions">
            ${
              nextSt
                ? `<button type="button" class="btn-advance" data-admin-stage="${nextSt.key}" data-order-code="${esc(o.code)}">${esc(st.nextActionLabel)} →</button>`
                : `<span class="admin-done-pill">✓ Teslim Edildi</span>`
            }
          </div>

          <div class="baci-stage-row">
            ${ORDER_STAGES.map((x, idx) => `
              <button type="button" class="stage-mini-btn ${idx === sIdx ? 'is-active' : idx < sIdx ? 'is-passed' : ''}" data-admin-stage="${x.key}" data-order-code="${esc(o.code)}">
                ${esc(x.shortLabel)}
              </button>
            `).join('')}
          </div>
        </article>
      `;
    })
    .join('');
}

function renderAll() {
  renderHeader();
  renderOrderView();
  renderKitchenView();
  renderTrackerView();
  renderAdminView();
  renderBaciView();
}

// ============================================================
// Event Handlers
// ============================================================

async function ensureSignedIn(options = {}) {
  if (state.authUser) return state.authUser;
  savePendingAuthCtx({
    returnView: options.returnView || state.activeView || 'order',
    pendingOrder: options.pendingOrder || null
  });
  showToast('Google giriş ekranına yönlendiriliyorsunuz…', 'success');
  startGoogleRedirectSignIn();
  return null;
}

async function submitOrderPayload(user, payload) {
  if (state.submittingOrder) return;
  state.submittingOrder = true;
  renderOrderView();

  try {
    const order = await createOrderInFirestore({
      user,
      customerName: payload.customerName,
      phone: payload.phone,
      siteName: payload.siteName,
      blockFlat: payload.blockFlat || '',
      note: payload.note || '',
      kilos: payload.kilos || state.selectedKilos,
      unitPricePerKg: state.shopConfig.pricePerKg
    });

    // Non-blocking auto-decrement of ready fridge stock if stocked
    if ((Number(state.stockConfig?.readyStockKg) || 0) > 0) {
      decrementReadyStockAfterOrder(order.kilos).catch(() => {});
    }

    state.customerProfile = {
      uid: user.uid,
      name: order.customerName,
      phone: payload.phone,
      siteName: order.siteName,
      blockFlat: order.blockFlat
    };
    state.selectedTrackCode = order.code;
    state.orderStep = 1;
    state.editingAddress = false;
    saveLocalCache();

    const noteEl = document.getElementById('input-note');
    if (noteEl) noteEl.value = '';

    playOrderCelebration(order.code, () => {
      switchView('track', { animate: false });
      showToast(`Siparişiniz alındı! Kodunuz: #${order.code}`, 'success');
    });
  } catch (err) {
    showToast(err?.message || 'Sipariş gönderilirken bir hata oluştu.', 'accent');
  } finally {
    state.submittingOrder = false;
    renderOrderView();
  }
}

async function handleOrderSubmit(e) {
  if (e) e.preventDefault();
  if (state.submittingOrder) return;
  if (!state.shopConfig.shopOpen) {
    showToast('Atölye şu an siparişe kapalı.', 'accent');
    return;
  }

  // If user pressed Enter while still on Step 1, smoothly advance to Step 2
  if (state.orderStep === 1) {
    setOrderStep(2);
    return;
  }

  const nameEl = document.getElementById('input-customer-name');
  const phoneEl = document.getElementById('input-phone');
  const quickSitesEl = document.getElementById('quick-sites');
  const blockEl = document.getElementById('input-block-flat');
  const noteEl = document.getElementById('input-note');

  const usingSavedCard = hasCompleteSavedProfile() && !state.editingAddress;
  const name = usingSavedCard ? String(state.customerProfile.name || '').trim() : nameEl.value.trim();
  const normPhone = normalizePhone(usingSavedCard ? state.customerProfile.phone : phoneEl.value);
  const site = usingSavedCard
    ? String(state.customerProfile.siteName || '').trim()
    : String(state.selectedDeliveryPoint || '').trim();
  const blockFlat = usingSavedCard
    ? String(state.customerProfile.blockFlat || '').trim()
    : blockEl.value.trim();

  const validName = name.length >= 2;
  const validPhone = /^[0-9]{10,12}$/.test(normPhone);
  const validSite = isActiveDeliveryPoint(site);
  const validBlock = blockFlat.length >= 2;

  if (!usingSavedCard) {
    nameEl?.classList.toggle('is-error', !validName);
    phoneEl?.classList.toggle('is-error', !validPhone);
    quickSitesEl?.classList.toggle('is-error', !validSite);
    blockEl?.classList.toggle('is-error', !validBlock);
  }

  if (!validName || !validPhone || !validSite || !validBlock) {
    state.editingAddress = true;
    renderOrderView();
    if (!validSite) {
      document.getElementById('quick-sites')?.classList.add('is-error');
      showToast('Lütfen listeden bir Teslimat Noktası seçin.', 'accent');
    } else if (!validBlock) {
      document.getElementById('input-block-flat')?.classList.add('is-error');
      showToast('Lütfen Blok / Daire / Birim / Kat bilgisini yazın.', 'accent');
    } else {
      showToast('Lütfen Ad Soyad ve geçerli Telefon Numarası girin.', 'accent');
    }
    return;
  }

  const orderPayload = {
    customerName: name,
    phone: normPhone,
    siteName: site,
    blockFlat,
    note: noteEl.value,
    kilos: state.selectedKilos
  };

  const user = await ensureSignedIn({
    returnView: 'order',
    pendingOrder: orderPayload
  });
  if (!user) return;

  await submitOrderPayload(user, orderPayload);
}

function restorePendingOrderFields(pendingOrder) {
  if (!pendingOrder) return;
  const nameEl = document.getElementById('input-customer-name');
  const phoneEl = document.getElementById('input-phone');
  const blockEl = document.getElementById('input-block-flat');
  const noteEl = document.getElementById('input-note');
  if (nameEl && pendingOrder.customerName) nameEl.value = pendingOrder.customerName;
  if (phoneEl && pendingOrder.phone) phoneEl.value = formatPhoneDisplay(pendingOrder.phone);
  if (pendingOrder.siteName) setSelectedDeliveryPoint(pendingOrder.siteName);
  if (blockEl && pendingOrder.blockFlat) blockEl.value = pendingOrder.blockFlat;
  if (noteEl && pendingOrder.note) noteEl.value = pendingOrder.note;
  if (pendingOrder.kilos) state.selectedKilos = Number(pendingOrder.kilos) || 1;
}

async function handleAuthBridgeReturn() {
  const hash = window.location.hash || '';
  if (!hash.includes('hb_auth=') && !hash.includes('hb_auth_err=')) {
    return;
  }

  state.completingAuth = true;
  renderHeader();

  try {
    const res = await completeGoogleBridgeSignIn();
    if (!res.handled) return;

    const pendingCtx = consumePendingAuthCtx();

    if (res.error) {
      if (pendingCtx?.pendingOrder) {
        restorePendingOrderFields(pendingCtx.pendingOrder);
        state.orderStep = 2;
      }
      if (pendingCtx?.returnView && pendingCtx.returnView !== 'admin' && pendingCtx.returnView !== 'baci') {
        switchView(pendingCtx.returnView, { animate: false });
      }
      if (res.error !== 'cancelled') {
        showToast('Google girişi tamamlanamadı. Lütfen tekrar deneyin.', 'accent');
      }
      return;
    }

    const user = res.user;
    if (!user) return;

    state.authUser = user;
    await attachScopedListeners();

    if (pendingCtx?.pendingOrder) {
      restorePendingOrderFields(pendingCtx.pendingOrder);
      await Promise.race([shopConfigReady, new Promise((r) => setTimeout(r, 2500))]);
      await submitOrderPayload(user, pendingCtx.pendingOrder);
      return;
    }

    if (isAdminUser(user)) {
      switchView('admin', { animate: false });
      return;
    }

    if (state.isBaci) {
      switchView('baci', { animate: false });
      return;
    }

    if (pendingCtx?.returnView && pendingCtx.returnView !== 'admin' && pendingCtx.returnView !== 'baci') {
      switchView(pendingCtx.returnView, { animate: false });
    } else {
      renderAll();
    }
    showToast('Google hesabınızla giriş yapıldı!', 'success');
  } catch (err) {
    console.error('Auth bridge completion error:', err);
    showToast('Giriş doğrulaması sırasında bir sorun oluştu. Tekrar deneyin.', 'accent');
  } finally {
    state.completingAuth = false;
    renderAll();
  }
}

async function handleFindOrderCode() {
  const input = document.getElementById('code-find-input');
  if (!input) return;
  const raw = input.value.trim();
  if (!raw) return;

  const order = await getOwnedOrderByCode(raw);
  if (!order) {
    showToast('Bu sipariş koduna ait size özel bir kayıt bulunamadı.', 'accent');
    return;
  }

  if (!state.myOrders.some((o) => o.code === order.code)) {
    state.myOrders = [order, ...state.myOrders];
  }
  state.selectedTrackCode = order.code;
  saveLocalCache();
  input.value = '';
  showToast(`#${order.code} canlı takip ekranında açıldı!`, 'success');
  renderAll();
}

async function saveStockFromInput(target) {
  const inp = document.getElementById(target === 'baci' ? 'baci-stock-input' : 'admin-stock-input');
  const raw = Number(inp?.value);
  if (Number.isNaN(raw) || raw < 0 || raw > 200) {
    showToast('Stok değeri 0 ile 200 kg arasında olmalıdır.', 'accent');
    return;
  }
  const cleanKg = Math.round(raw);
  try {
    await saveStockConfig(cleanKg);
    showToast(
      cleanKg > 0
        ? `Dolapta hazır stok ${cleanKg} kg olarak güncellendi.`
        : 'Dolapta hazır stok sıfırlandı (0 kg).',
      'success'
    );
  } catch {
    showToast('Hazır stok kaydedilemedi.', 'accent');
  }
}

function initEvents() {
  document.getElementById('header-auth-btn')?.addEventListener('click', async () => {
    if (!state.authUser) {
      const user = await ensureSignedIn();
      if (user && isAdminUser(user)) {
        switchView('admin');
      }
      return;
    }
    if (isAdminUser(state.authUser)) {
      switchView('admin');
    } else if (state.isBaci) {
      switchView('baci');
    } else {
      switchView('track');
    }
  });

  document.addEventListener('click', async (e) => {
    const nav = e.target.closest('[data-nav]');
    if (nav) {
      if (nav.dataset.nav === 'order') {
        state.orderStep = 1;
      }
      switchView(nav.dataset.nav);
      return;
    }

    const stepBtn = e.target.closest('[data-order-step]');
    if (stepBtn) {
      const targetStep = Number(stepBtn.dataset.orderStep);
      if (targetStep === 2 && !state.shopConfig.shopOpen) {
        showToast('Atölye şu an siparişe kapalı.', 'accent');
        return;
      }
      setOrderStep(targetStep);
      return;
    }

    if (e.target.closest('#go-step-2-btn')) {
      if (!state.shopConfig.shopOpen) {
        showToast('Atölye şu an siparişe kapalı.', 'accent');
        return;
      }
      setOrderStep(2);
      return;
    }

    if (e.target.closest('#back-step-1-btn')) {
      setOrderStep(1);
      return;
    }

    if (e.target.closest('#edit-saved-address-btn')) {
      state.editingAddress = true;
      prefillOrderForm(state.customerProfile);
      renderOrderView();
      return;
    }

    if (e.target.closest('#cancel-edit-address-btn')) {
      state.editingAddress = false;
      renderOrderView();
      return;
    }

    const openAct = e.target.closest('[data-open-active-code]');
    if (openAct) {
      state.selectedTrackCode = openAct.dataset.openActiveCode;
      saveLocalCache();
      switchView('track');
      return;
    }

    const wt = e.target.closest('[data-workshop-tab]');
    if (wt) {
      state.workshopPreviewStage = wt.dataset.workshopTab;
      renderHomeWorkshopCard();
      return;
    }

    const kb = e.target.closest('[data-kilo-val]');
    if (kb) {
      state.selectedKilos = Number(kb.dataset.kiloVal);
      renderOrderView();
      pulseStep1Total();
      return;
    }

    const qs = e.target.closest('[data-quick-site]');
    if (qs) {
      setSelectedDeliveryPoint(qs.dataset.quickSite);
      document.getElementById('quick-sites')?.classList.remove('is-error');
      renderOrderView();
      const blockInp = document.getElementById('input-block-flat');
      if (blockInp && !blockInp.value.trim()) {
        blockInp.focus();
      }
      return;
    }

    const sc = e.target.closest('[data-select-code]');
    if (sc) {
      state.selectedTrackCode = sc.dataset.selectCode;
      saveLocalCache();
      renderTrackerView();
      return;
    }

    if (e.target.closest('#customer-google-signin-btn')) {
      const user = await ensureSignedIn({ returnView: 'track' });
      if (user && isAdminUser(user)) switchView('admin');
      return;
    }

    if (e.target.closest('#customer-signout-btn')) {
      await signOutUser();
      showToast('Hesaptan çıkış yapıldı.', 'accent');
      return;
    }

    if (e.target.closest('#code-find-btn')) {
      handleFindOrderCode();
      return;
    }

    if (e.target.closest('#next-hatce-tip-btn')) {
      state.currentTipIdx = (state.currentTipIdx + 1) % HATCE_COOKING_TIPS.length;
      renderTrackerView();
      return;
    }

    const subTab = e.target.closest('[data-admin-subtab]');
    if (subTab) {
      state.adminSubTab = subTab.dataset.adminSubtab;
      state.pendingDeleteCode = '';
      renderAdminView();
      return;
    }

    const baciSubTab = e.target.closest('[data-baci-subtab]');
    if (baciSubTab) {
      state.baciSubTab = baciSubTab.dataset.baciSubtab;
      renderBaciView();
      return;
    }

    const baciFilterBtn = e.target.closest('[data-baci-filter]');
    if (baciFilterBtn) {
      state.baciFilter = baciFilterBtn.dataset.baciFilter;
      renderBaciView();
      return;
    }

    const baciToggle = e.target.closest('[data-baci-toggle-code]');
    if (baciToggle) {
      const code = baciToggle.dataset.baciToggleCode;
      if (state.baciSelectedCodes.has(code)) {
        state.baciSelectedCodes.delete(code);
      } else {
        state.baciSelectedCodes.add(code);
      }
      renderBaciView();
      return;
    }

    if (e.target.closest('#baci-select-visible-btn')) {
      const visible = getBaciFilteredOrders();
      const allSelected = visible.length > 0 && visible.every((o) => state.baciSelectedCodes.has(o.code));
      if (allSelected) {
        visible.forEach((o) => state.baciSelectedCodes.delete(o.code));
      } else {
        visible.forEach((o) => state.baciSelectedCodes.add(o.code));
      }
      renderBaciView();
      return;
    }

    if (e.target.closest('#baci-bulk-clear-btn')) {
      state.baciSelectedCodes.clear();
      renderBaciView();
      return;
    }

    const baciBulkBtn = e.target.closest('[data-baci-bulk-stage]');
    if (baciBulkBtn) {
      const newStage = baciBulkBtn.dataset.baciBulkStage;
      const selectedOrders = (state.adminOrders || []).filter((o) => state.baciSelectedCodes.has(o.code));
      if (!selectedOrders.length) return;
      const totalKg = selectedOrders.reduce((a, o) => a + (Number(o.kilos) || 0), 0);
      try {
        const updated = await bulkUpdateOrderStatusInFirestore(selectedOrders, newStage);
        state.baciSelectedCodes.clear();
        renderBaciView();
        const stObj = ORDER_STAGES.find((s) => s.key === newStage);
        if (updated > 0) {
          showToast(`${updated} sipariş (${fmtKg(totalKg)}) → ${stObj ? stObj.label : newStage} güncellendi.`, 'success');
        } else {
          showToast('Seçili siparişler zaten bu aşamada.', 'accent');
        }
      } catch {
        showToast('Toplu güncelleme yapılamadı. Yetkinizi kontrol edin.', 'accent');
      }
      return;
    }

    const stockDeltaBtn = e.target.closest('[data-stock-delta]');
    if (stockDeltaBtn) {
      const delta = Number(stockDeltaBtn.dataset.stockDelta) || 0;
      const target = stockDeltaBtn.dataset.stockTarget;
      const inp = document.getElementById(target === 'baci' ? 'baci-stock-input' : 'admin-stock-input');
      if (inp) {
        const curr = Math.max(0, Math.min(200, Math.round(Number(inp.value) || 0)));
        inp.value = Math.max(0, Math.min(200, curr + delta));
      }
      return;
    }

    const stockPresetBtn = e.target.closest('[data-stock-preset]');
    if (stockPresetBtn) {
      const val = Math.max(0, Math.min(200, Math.round(Number(stockPresetBtn.dataset.stockPreset) || 0)));
      const target = stockPresetBtn.dataset.stockTarget;
      const inp = document.getElementById(target === 'baci' ? 'baci-stock-input' : 'admin-stock-input');
      if (inp) inp.value = val;
      await saveStockFromInput(target);
      return;
    }

    const remBaciBtn = e.target.closest('[data-remove-baci]');
    if (remBaciBtn) {
      const email = remBaciBtn.dataset.removeBaci;
      try {
        await removeBaciStaffMember(email);
        showToast(`${email} Bacı ekibinden çıkarıldı.`, 'accent');
      } catch {
        showToast('Bacı hesabı kaldırılamadı.', 'accent');
      }
      return;
    }

    const cariFilterBtn = e.target.closest('[data-cari-filter]');
    if (cariFilterBtn) {
      state.adminCariFilter = cariFilterBtn.dataset.cariFilter;
      renderAdminView();
      return;
    }

    const af = e.target.closest('[data-admin-filter]');
    if (af) { state.adminFilter = af.dataset.adminFilter; renderAdminView(); return; }

    const stageBtn = e.target.closest('[data-admin-stage]');
    if (stageBtn) {
      const code = stageBtn.dataset.orderCode;
      const newStage = stageBtn.dataset.adminStage;
      const ord = state.adminOrders.find((o) => o.code === code);
      if (ord) {
        try {
          await updateOrderStatusInFirestore(ord, newStage);
          const stObj = ORDER_STAGES.find((s) => s.key === newStage);
          showToast(`#${code} → ${stObj ? stObj.label : newStage} güncellendi`, 'success');
        } catch {
          showToast('Durum güncellenemedi. Yetkinizi kontrol edin.', 'accent');
        }
      }
      return;
    }

    const prevBtn = e.target.closest('[data-preview-code]');
    if (prevBtn) {
      const code = prevBtn.dataset.previewCode;
      const ord = state.adminOrders.find((o) => o.code === code);
      if (ord && !state.myOrders.some((o) => o.code === code)) {
        state.myOrders = [ord, ...state.myOrders];
      }
      state.selectedTrackCode = code;
      switchView('track');
      return;
    }

    const delBtn = e.target.closest('[data-delete-code]');
    if (delBtn) {
      const code = delBtn.dataset.deleteCode;
      if (state.pendingDeleteCode !== code) {
        state.pendingDeleteCode = code;
        renderAdminView();
        showToast('Silmek için "Silmeyi Onayla" butonuna tekrar dokunun.', 'accent');
        return;
      }
      state.pendingDeleteCode = '';
      try {
        await deleteOrderInFirestore(code);
        showToast(`#${code} silindi.`, 'accent');
      } catch {
        showToast('Sipariş silinemedi.', 'accent');
      }
      return;
    }

    const heroDot = e.target.closest('[data-hero-dot]');
    if (heroDot) {
      goHeroSlide(Number(heroDot.dataset.heroDot));
      return;
    }

    if (e.target.closest('#hero-slides-track')) {
      goHeroSlide(state.heroSlideIdx + 1);
      return;
    }

    const payFullBtn = e.target.closest('[data-pay-full]');
    if (payFullBtn) {
      const code = payFullBtn.dataset.payFull;
      const ord = state.adminOrders.find((o) => o.code === code);
      if (ord) {
        try {
          await updateOrderPaymentInFirestore(ord, ord.totalPrice);
          showToast(`#${code} tamamı ödendi olarak işaretlendi!`, 'success');
        } catch {
          showToast('Ödeme güncellenemedi.', 'accent');
        }
      }
      return;
    }

    const payResetBtn = e.target.closest('[data-pay-reset]');
    if (payResetBtn) {
      const code = payResetBtn.dataset.payReset;
      const ord = state.adminOrders.find((o) => o.code === code);
      if (ord) {
        try {
          await updateOrderPaymentInFirestore(ord, 0);
          showToast(`#${code} ödeme tutarı sıfırlandı.`, 'accent');
        } catch {
          showToast('Ödeme güncellenemedi.', 'accent');
        }
      }
      return;
    }

    const paySaveBtn = e.target.closest('[data-pay-save]');
    if (paySaveBtn) {
      const code = paySaveBtn.dataset.paySave;
      const ord = state.adminOrders.find((o) => o.code === code);
      const inp = document.querySelector(`[data-pay-input="${CSS.escape(code)}"]`);
      if (ord && inp) {
        const val = Number(inp.value);
        if (Number.isNaN(val) || val < 0) {
          showToast('Geçerli bir ödeme tutarı girin.', 'accent');
          return;
        }
        try {
          await updateOrderPaymentInFirestore(ord, val);
          const capped = Math.min(Number(ord.totalPrice) || 0, Math.round(val));
          showToast(`#${code} ödenen tutar ${fmtTry(capped)} olarak kaydedildi!`, 'success');
        } catch {
          showToast('Ödeme kaydedilemedi.', 'accent');
        }
      }
      return;
    }

    const smsOrderBtn = e.target.closest('[data-send-sms-order]');
    if (smsOrderBtn) {
      const ord = state.adminOrders.find((o) => o.code === smsOrderBtn.dataset.sendSmsOrder);
      if (ord) {
        const due = getOrderRemainingAmount(ord) || Number(ord.totalPrice) || 0;
        launchPaymentMessage('sms', {
          phone: ord.phone,
          customerName: ord.customerName,
          amountDue: due,
          orderCode: ord.code,
          kilos: ord.kilos
        });
      }
      return;
    }

    const waOrderBtn = e.target.closest('[data-send-wa-order]');
    if (waOrderBtn) {
      const ord = state.adminOrders.find((o) => o.code === waOrderBtn.dataset.sendWaOrder);
      if (ord) {
        const due = getOrderRemainingAmount(ord) || Number(ord.totalPrice) || 0;
        launchPaymentMessage('wa', {
          phone: ord.phone,
          customerName: ord.customerName,
          amountDue: due,
          orderCode: ord.code,
          kilos: ord.kilos
        });
      }
      return;
    }

    const cariPayBtn = e.target.closest('[data-cari-pay]');
    if (cariPayBtn) {
      const uid = cariPayBtn.dataset.cariPay;
      const inp = document.querySelector(`[data-cari-input="${CSS.escape(uid)}"]`);
      const amount = Number(inp?.value);
      if (!amount || amount <= 0) {
        showToast('Lütfen tahsil edilen tutarı girin.', 'accent');
        return;
      }
      const cari = buildAdminCustomerCariList(state.adminOrders, state.adminCustomers).find((c) => c.uid === uid);
      if (cari) {
        try {
          const { appliedAmount, updatedCount } = await applyCustomerBulkPaymentInFirestore(cari.orders, amount);
          if (inp) inp.value = '';
          showToast(`${cari.name} hesabına ${fmtTry(appliedAmount)} işlendi (${updatedCount} sipariş güncellendi)!`, 'success');
        } catch {
          showToast('Tahsilat işlenemedi.', 'accent');
        }
      }
      return;
    }

    const cariFullBtn = e.target.closest('[data-cari-pay-full]');
    if (cariFullBtn) {
      const uid = cariFullBtn.dataset.cariPayFull;
      const cari = buildAdminCustomerCariList(state.adminOrders, state.adminCustomers).find((c) => c.uid === uid);
      if (cari && cari.totalRemaining > 0) {
        try {
          const { appliedAmount } = await applyCustomerBulkPaymentInFirestore(cari.orders, cari.totalRemaining);
          showToast(`${cari.name} hesabının tüm borcu (${fmtTry(appliedAmount)}) kapatıldı!`, 'success');
        } catch {
          showToast('Borç kapatılamadı.', 'accent');
        }
      }
      return;
    }

    const smsCariBtn = e.target.closest('[data-send-sms-cari]');
    if (smsCariBtn) {
      const uid = smsCariBtn.dataset.sendSmsCari;
      const cari = buildAdminCustomerCariList(state.adminOrders, state.adminCustomers).find((c) => c.uid === uid);
      if (cari) {
        launchPaymentMessage('sms', {
          phone: cari.phone,
          customerName: cari.name,
          amountDue: cari.totalRemaining,
          isBulkCari: true
        });
      }
      return;
    }

    const waCariBtn = e.target.closest('[data-send-wa-cari]');
    if (waCariBtn) {
      const uid = waCariBtn.dataset.sendWaCari;
      const cari = buildAdminCustomerCariList(state.adminOrders, state.adminCustomers).find((c) => c.uid === uid);
      if (cari) {
        launchPaymentMessage('wa', {
          phone: cari.phone,
          customerName: cari.name,
          amountDue: cari.totalRemaining,
          isBulkCari: true
        });
      }
      return;
    }

    const remSite = e.target.closest('[data-remove-site]');
    if (remSite) {
      const target = remSite.dataset.removeSite;
      const nextSites = state.shopConfig.quickSites.filter((s) => s !== target);
      if (!nextSites.length) {
        showToast('En az 1 teslimat noktası bulunmalıdır.', 'accent');
        return;
      }
      try {
        await saveShopConfig({ ...state.shopConfig, quickSites: nextSites });
        showToast(`"${target}" teslimat noktalarından kaldırıldı.`, 'accent');
      } catch {
        showToast('Teslimat noktaları kaydedilemedi.', 'accent');
      }
      return;
    }
  });

  ['input-customer-name', 'input-phone', 'input-block-flat'].forEach((id) => {
    document.getElementById(id)?.addEventListener('input', (e) => {
      e.target.classList.remove('is-error');
    });
  });

  document.getElementById('weight-minus-btn')?.addEventListener('click', () => {
    state.selectedKilos = Math.max(1, state.selectedKilos - 1);
    renderOrderView();
    pulseStep1Total();
  });
  document.getElementById('weight-plus-btn')?.addEventListener('click', () => {
    state.selectedKilos = Math.min(20, state.selectedKilos + 1);
    renderOrderView();
    pulseStep1Total();
  });

  document.getElementById('order-submit-btn')?.addEventListener('click', handleOrderSubmit);
  document.getElementById('order-form')?.addEventListener('submit', handleOrderSubmit);

  document.getElementById('admin-logout-btn')?.addEventListener('click', async () => {
    await signOutUser();
    showToast('Yönetici oturumu kapatıldı.', 'accent');
    switchView('order');
  });

  document.getElementById('baci-logout-btn')?.addEventListener('click', async () => {
    await signOutUser();
    showToast('Bacı oturumu kapatıldı.', 'accent');
    switchView('order');
  });

  document.getElementById('admin-save-stock-btn')?.addEventListener('click', () => {
    saveStockFromInput('admin');
  });

  document.getElementById('baci-save-stock-btn')?.addEventListener('click', () => {
    saveStockFromInput('baci');
  });

  document.getElementById('admin-add-baci-btn')?.addEventListener('click', async () => {
    const nameInp = document.getElementById('admin-new-baci-name');
    const emailInp = document.getElementById('admin-new-baci-email');
    const name = (nameInp?.value || '').trim();
    const email = (emailInp?.value || '').trim();
    if (!email) {
      showToast('Lütfen bir Gmail adresi girin.', 'accent');
      emailInp?.focus();
      return;
    }
    try {
      const added = await addBaciStaffMember(email, name);
      if (nameInp) nameInp.value = '';
      if (emailInp) emailInp.value = '';
      showToast(`${added.name || added.email} Bacı ekibine eklendi.`, 'success');
    } catch (err) {
      showToast(err?.message || 'Bacı hesabı eklenemedi.', 'accent');
    }
  });

  document.getElementById('admin-shop-toggle')?.addEventListener('click', async () => {
    const nextOpen = !state.shopConfig.shopOpen;
    try {
      await saveShopConfig({ ...state.shopConfig, shopOpen: nextOpen });
      showToast(nextOpen ? 'Atölye açıldı!' : 'Atölye geçici olarak kapatıldı.', 'success');
    } catch {
      showToast('Ayar kaydedilemedi.', 'accent');
    }
  });

  document.getElementById('admin-save-price-btn')?.addEventListener('click', async () => {
    const val = Number(document.getElementById('admin-price-input')?.value);
    if (!val || val < 50) {
      showToast('Geçerli bir kilogram fiyatı girin.', 'accent');
      return;
    }
    try {
      await saveShopConfig({ ...state.shopConfig, pricePerKg: val });
      showToast(`Kilogram fiyatı ${fmtTry(val)} olarak güncellendi!`, 'success');
    } catch {
      showToast('Fiyat kaydedilemedi.', 'accent');
    }
  });

  document.getElementById('admin-add-site-btn')?.addEventListener('click', async () => {
    const inp = document.getElementById('admin-new-site-input');
    const name = (inp?.value || '').trim();
    if (name.length < 2) {
      showToast('Lütfen geçerli bir teslimat noktası yazın.', 'accent');
      return;
    }
    if (state.shopConfig.quickSites.includes(name)) {
      showToast('Bu teslimat noktası zaten listede var.', 'accent');
      return;
    }
    const nextSites = [...state.shopConfig.quickSites, name].slice(0, 30);
    try {
      await saveShopConfig({ ...state.shopConfig, quickSites: nextSites });
      inp.value = '';
      showToast(`"${name}" teslimat noktalarına eklendi!`, 'success');
    } catch {
      showToast('Teslimat noktası eklenemedi.', 'accent');
    }
  });

  ['admin-iban-input', 'admin-holder-input', 'admin-bank-input'].forEach((id) => {
    document.getElementById(id)?.addEventListener('input', renderAdminIbanPreview);
  });

  document.getElementById('admin-save-iban-btn')?.addEventListener('click', async () => {
    const iban = (document.getElementById('admin-iban-input')?.value || '').trim();
    const accountHolder = (document.getElementById('admin-holder-input')?.value || '').trim();
    const bankName = (document.getElementById('admin-bank-input')?.value || '').trim();
    if (iban && iban.replace(/\s+/g, '').length < 16) {
      showToast('Lütfen geçerli bir IBAN girin (TR...).', 'accent');
      return;
    }
    try {
      await saveAdminPrivateConfig({ iban, accountHolder, bankName });
      showToast('Gizli IBAN bilgileriniz kaydedildi!', 'success');
    } catch {
      showToast('IBAN kaydedilemedi. Yönetici yetkinizi kontrol edin.', 'accent');
    }
  });

  document.getElementById('admin-save-ingredients-btn')?.addEventListener('click', async () => {
    const nextPrices = {};
    let valid = true;
    MIGROS_INGREDIENTS_CATALOG.forEach((item) => {
      const inp = document.getElementById(`admin-ing-${item.key}`);
      const val = Number(inp?.value);
      if (Number.isNaN(val) || val < 1 || val > 20000) {
        valid = false;
      } else {
        nextPrices[item.key] = val;
      }
    });
    if (!valid) {
      showToast('Lütfen tüm malzemeler için geçerli fiyat girin.', 'accent');
      return;
    }
    try {
      await saveIngredientsConfig(nextPrices);
      showToast('Migros malzeme fiyatları güncellendi!', 'success');
    } catch {
      showToast('Malzeme fiyatları kaydedilemedi.', 'accent');
    }
  });

  document.getElementById('admin-search-input')?.addEventListener('input', (e) => {
    state.adminSearch = e.target.value;
    renderAdminView();
  });

  document.getElementById('admin-cari-search')?.addEventListener('input', (e) => {
    state.adminCariSearch = e.target.value;
    renderAdminView();
  });

  document.getElementById('baci-search-input')?.addEventListener('input', (e) => {
    state.baciSearch = e.target.value;
    renderBaciView();
  });
}

function boot() {
  runInitialSplash();
  initMobileZoomGuard();
  loadLocalCache();
  initEvents();

  if (state.customerProfile) {
    prefillOrderForm(state.customerProfile);
  }

  subscribeShopConfig((cfg) => {
    state.shopConfig = cfg;
    if (state.customerProfile && !state.selectedDeliveryPoint) {
      prefillOrderForm(state.customerProfile);
    }
    if (resolveShopConfigReady) {
      resolveShopConfigReady();
      resolveShopConfigReady = null;
    }
    renderAll();
  });

  subscribeStockConfig((stockCfg) => {
    state.stockConfig = stockCfg;
    renderOrderView();
    if (isAdminUser(state.authUser)) renderAdminView();
    if (state.isBaci) renderBaciView();
  });

  subscribeIngredientsConfig((ingCfg) => {
    state.ingredientsConfig = ingCfg;
    renderKitchenView();
    if (isAdminUser(state.authUser)) renderAdminView();
  });

  subscribeAuth((user) => {
    state.authUser = user;
    attachScopedListeners();
    renderAll();
  });

  setInterval(() => {
    if (state.activeView === 'track') {
      state.currentTipIdx = (state.currentTipIdx + 1) % HATCE_COOKING_TIPS.length;
      renderTrackerView();
    }
  }, 14000);

  renderAll();
  restartHeroSliderTimer();
  handleAuthBridgeReturn();
  setTimeout(trackVisitorHitOnce, 1800);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
