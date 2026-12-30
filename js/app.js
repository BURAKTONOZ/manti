import {
  DEFAULT_SHOP_CONFIG,
  ORDER_STAGES,
  PRODUCT_NAME,
  completeGoogleBridgeSignIn,
  createOrderInFirestore,
  deleteOrderInFirestore,
  formatPhoneDisplay,
  formatTimestampHourMin,
  getMyCustomerProfile,
  getOwnedOrderByCode,
  isAdminUser,
  normalizePhone,
  saveShopConfig,
  signOutUser,
  startGoogleRedirectSignIn,
  subscribeAllCustomersForAdmin,
  subscribeAllOrdersForAdmin,
  subscribeAuth,
  subscribeMyOrders,
  subscribeShopConfig,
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
  PENDING_AUTH: 'hb_manti_pending_auth_v1'
};

const KILO_PRESETS = [1, 2, 3, 4, 5];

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
  activeView: 'order', // 'order' | 'track' | 'admin' (admin auto-revealed only for buraktonoz@gmail.com)
  orderStep: 1, // 1: Mantı Vitrini & Kilo | 2: Akıllı Teslimat & Onay
  editingAddress: false,
  lastTrayKilos: 0,
  shopConfig: { ...DEFAULT_SHOP_CONFIG, quickSites: [...DEFAULT_SHOP_CONFIG.quickSites] },
  selectedKilos: 1,
  workshopPreviewStage: 'factory',
  homeWorkshopMode: 'auto', // 'auto' (active order if exists, else full line) | 'all' (force full line preview)
  submittingOrder: false,
  completingAuth: false,

  authUser: null,
  welcomedAdmin: false,
  customerProfile: null,
  myOrders: [],
  selectedTrackCode: '',
  currentTipIdx: Math.floor(Math.random() * HATCE_COOKING_TIPS.length),
  popupBlocked: false,

  // Admin state
  adminOrders: [],
  adminCustomers: [],
  adminFilter: 'all',
  adminSearch: '',
  adminSubTab: 'orders',
  adminError: ''
};

let unsubMyOrders = null;
let unsubAdminOrders = null;
let unsubAdminCustomers = null;
let transitionSwapTimer = null;
let transitionEndTimer = null;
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

function hasCompleteSavedProfile() {
  const p = state.customerProfile;
  if (!p) return false;
  const normPhone = normalizePhone(p.phone);
  return (
    String(p.name || '').trim().length >= 2 &&
    /^[0-9]{10,12}$/.test(normPhone) &&
    String(p.siteName || '').trim().length >= 2
  );
}

function prefillOrderForm(profile) {
  if (!profile) return;
  const nameEl = document.getElementById('input-customer-name');
  const phoneEl = document.getElementById('input-phone');
  const siteEl = document.getElementById('input-site-name');
  const blockEl = document.getElementById('input-block-flat');
  if (nameEl && !nameEl.value && profile.name) nameEl.value = profile.name;
  if (phoneEl && !phoneEl.value && profile.phone) phoneEl.value = formatPhoneDisplay(profile.phone);
  if (siteEl && !siteEl.value && profile.siteName) siteEl.value = profile.siteName;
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

function playMantiTransition(caption, swapFn) {
  const curtain = document.getElementById('manti-transition-curtain');
  const capEl = document.getElementById('manti-transition-caption');
  if (!curtain || prefersReducedMotion()) {
    swapFn();
    return;
  }

  clearTimeout(transitionSwapTimer);
  clearTimeout(transitionEndTimer);

  if (capEl) capEl.textContent = caption || 'Hatçe Bacı Atölyesi';
  curtain.classList.remove('is-active');
  // Force reflow so SVG hop animation replays cleanly on rapid transitions
  void curtain.offsetWidth;
  curtain.classList.add('is-active');

  transitionSwapTimer = setTimeout(() => {
    swapFn();
  }, 175);

  transitionEndTimer = setTimeout(() => {
    curtain.classList.remove('is-active');
  }, 430);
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
  const target = viewName === 'admin' && !isAdminUser(state.authUser) ? 'order' : viewName;
  if (!animate || target === state.activeView) {
    applyViewSwitch(target);
    return;
  }

  const captions = {
    order: 'Mantı Vitrini Açılıyor…',
    track: 'Canlı Takip Açılıyor…',
    admin: 'Yönetim Paneli Açılıyor…'
  };
  playMantiTransition(captions[target] || 'Hatçe Bacı Atölyesi', () => {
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

  const caption = nextStep === 2 ? 'Teslimat Adımına Geçiliyor…' : 'Mantı Vitrinine Dönülüyor…';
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
  const { shopOpen, pricePerKg } = state.shopConfig;
  const isAuthAdmin = isAdminUser(state.authUser);

  const chip = document.getElementById('header-shop-status');
  if (chip) {
    chip.classList.toggle('is-closed', !shopOpen);
    chip.innerHTML = `<span class="status-dot"></span>${shopOpen ? 'Atölye Açık' : 'Kapalı'}`;
  }

  const sub = document.getElementById('brand-price-sub');
  if (sub) sub.textContent = `El açması pişmemiş mantı • ${fmtTry(pricePerKg)}/kg`;

  // Auto-reveal Admin nav ONLY when buraktonoz@gmail.com is signed in
  document.querySelectorAll('[data-admin-only-nav]').forEach((el) => {
    el.classList.toggle('hidden', !isAuthAdmin);
  });
  document.getElementById('mobile-bottom-nav')?.classList.toggle('is-admin-nav', isAuthAdmin);

  // Header auth button
  const authBtn = document.getElementById('header-auth-btn');
  if (authBtn) {
    if (state.completingAuth && !state.authUser) {
      authBtn.textContent = 'Giriş yapılıyor…';
      authBtn.classList.remove('is-signed-in');
    } else if (!state.authUser) {
      authBtn.textContent = 'Giriş Yap';
      authBtn.classList.remove('is-signed-in');
    } else if (isAuthAdmin) {
      authBtn.textContent = 'Yönetici ✓';
      authBtn.classList.add('is-signed-in');
    } else {
      const first = (state.customerProfile?.name || state.authUser.displayName || 'Hesabım').split(' ')[0];
      authBtn.textContent = first;
      authBtn.classList.add('is-signed-in');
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
}

function renderHomeWorkshopCard() {
  const headEl = document.getElementById('home-workshop-head');
  const stageEl = document.getElementById('workshop-preview-stage');
  const barEl = document.getElementById('home-active-order-bar');
  if (!headEl || !stageEl || !barEl) return;

  const activeOrder = getLatestActiveOrderForHome();
  const showActiveOrder = Boolean(activeOrder && state.homeWorkshopMode !== 'all');

  if (showActiveOrder) {
    const stageObj = ORDER_STAGES.find((s) => s.key === activeOrder.status) || ORDER_STAGES[0];
    headEl.innerHTML = `
      <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px;">
        <h1 class="workshop-preview-title">Canlı Siparişiniz: #${esc(activeOrder.code)}</h1>
        <span class="status-badge status-${esc(stageObj.key)}">${esc(stageObj.label)}</span>
      </div>
      <div class="workshop-tabs" role="tablist">
        <button type="button" class="workshop-tab-btn is-active" data-home-mode="auto">Siparişim</button>
        <button type="button" class="workshop-tab-btn" data-home-mode="all">Tüm Bant</button>
      </div>
    `;

    const sceneKey = stageObj.key;
    if (stageEl.dataset.renderedStage !== `order:${sceneKey}`) {
      stageEl.innerHTML = getFactorySceneSvg(sceneKey);
      stageEl.dataset.renderedStage = `order:${sceneKey}`;
    }

    barEl.classList.remove('hidden');
    barEl.innerHTML = `
      <div style="font-size:0.82rem; font-weight:700; color:var(--ink-primary);">
        ${fmtKg(activeOrder.kilos)} • ${esc(activeOrder.siteName)}
        <span style="color:var(--ink-secondary); font-weight:600;"> (${esc(stageObj.etaText)})</span>
      </div>
      <div class="home-progress-track" aria-label="Sipariş ilerlemesi">
        <div class="home-progress-fill" style="width:${stageObj.progress}%;"></div>
      </div>
      <button type="button" class="btn-secondary" data-open-active-code="${esc(activeOrder.code)}" style="padding:6px 11px; font-size:0.77rem;">
        Detay &amp; İpuçları →
      </button>
    `;
  } else {
    const backToActiveBtn = activeOrder
      ? `<button type="button" class="workshop-tab-btn" data-home-mode="auto" style="border-color:var(--brand-sage); color:var(--brand-sage);">Aktif Siparişim</button>`
      : '';

    headEl.innerHTML = `
      <h1 class="workshop-preview-title">Hatçe Bacı Canlı Mantı Atölyesi</h1>
      <div class="workshop-tabs" role="tablist">
        ${backToActiveBtn}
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
  if (kg <= 1) return 'Sıcacık akşam yemeği için ideal 🥟';
  if (kg === 2) return 'Aile sofralarının en sevilen seçimi ✨';
  if (kg === 3) return 'Misafirli bereketli büyük sofra 💛';
  if (kg <= 5) return 'Hem bu akşam hem buzluğa taze stok ❄️';
  return 'Kalabalık şölen ve davet sofrası 🎉';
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
          <rect x="-18" y="-22" width="36" height="40" rx="8" fill="#F5DFC2" stroke="#B98752" stroke-width="1.8"/>
          <path d="M-18 -13 Q0 -19 18 -13" fill="none" stroke="#C4452B" stroke-width="2.4" stroke-linecap="round"/>
          <!-- Cute mini mantı emblem on pouch -->
          <path d="M-9 2 C-9 -4, -4 -7, 0 -7 C4 -7, 9 -4, 9 2 C9 6, 5 8, 0 8 C-5 8, -9 6, -9 2 Z" fill="#FFFDF9" stroke="#C79963" stroke-width="1.4"/>
          <path d="M-4 -5 Q0 -9 4 -5" stroke="#C4452B" stroke-width="1.2" stroke-linecap="round" fill="none"/>
          <text x="0" y="15" text-anchor="middle" font-size="7.5" font-weight="800" fill="#685247" font-family="Plus Jakarta Sans, sans-serif">1 KG</text>
        </g>
      </g>
    `;
  }

  if (extraCount > 0) {
    const ex = Math.round(startX + maxVisible * spacing);
    pouchesSvg += `
      <g transform="translate(${ex}, 40)">
        <g class="manti-pouch-drop">
          <circle cx="0" cy="-2" r="18" fill="#C4452B" stroke="#FFFDF9" stroke-width="2"/>
          <text x="0" y="2" text-anchor="middle" font-size="11" font-weight="800" fill="#FFFDF9" font-family="Plus Jakarta Sans, sans-serif">+${extraCount}</text>
        </g>
      </g>
    `;
  }

  visualEl.innerHTML = `
    <svg class="manti-tray-svg" viewBox="0 0 320 78" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${kilos} kilogram mantı paketi">
      <!-- Wooden tray base -->
      <ellipse cx="160" cy="65" rx="146" ry="9" fill="#E3CEB4"/>
      <path d="M18 62 Q160 74 302 62 L294 70 Q160 80 26 70 Z" fill="#C69E72"/>
      <!-- Soft flour sparkles -->
      <circle cx="28" cy="20" r="2.2" fill="#D68A27" opacity="0.45"/>
      <circle cx="292" cy="18" r="2.6" fill="#C4452B" opacity="0.35"/>
      <circle cx="160" cy="8" r="2" fill="#D68A27" opacity="0.4"/>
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

function renderOrderView() {
  const { pricePerKg, shopOpen, quickSites } = state.shopConfig;
  const total = state.selectedKilos * pricePerKg;
  const isStep2 = state.orderStep === 2;
  const hasSaved = hasCompleteSavedProfile();

  renderHomeWorkshopCard();
  renderMantiTrayVisual(state.selectedKilos);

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

  const heroCap = document.getElementById('hero-price-caption');
  if (heroCap) heroCap.textContent = `%100 dana kıymalı, incecik elde açılmış taze çiğ mantı • ${fmtTry(pricePerKg)} / kg`;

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
      linesOut.textContent = `🏠 ${p.siteName}${p.blockFlat ? ` — ${p.blockFlat}` : ''}`;
    }
  }

  const quickSitesEl = document.getElementById('quick-sites');
  if (quickSitesEl) {
    quickSitesEl.innerHTML = quickSites
      .map((site, idx) => `
        <button type="button" class="mini-chip ${idx === 0 ? 'is-highlight' : ''}" data-quick-site="${esc(site)}">
          ${esc(site)}
        </button>
      `)
      .join('');
  }

  document.getElementById('summary-detail').textContent = `${fmtKg(state.selectedKilos)} × ${fmtTry(pricePerKg)} • ${PRODUCT_NAME}`;
  document.getElementById('summary-total').textContent = fmtTry(total);

  const submitBtn = document.getElementById('order-submit-btn');
  if (submitBtn) submitBtn.disabled = !shopOpen || state.submittingOrder;

  const labelEl = document.getElementById('order-submit-label');
  if (labelEl) {
    if (!shopOpen) labelEl.textContent = 'Atölye Şu An Siparişe Kapalı';
    else if (state.submittingOrder) labelEl.textContent = 'Siparişiniz Gönderiliyor...';
    else labelEl.textContent = `Siparişi Onayla — ${fmtTry(total)}`;
  }
}

function renderTrackerView() {
  const accessSlot = document.getElementById('customer-access-slot');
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
          return `
            <button type="button" class="recent-order-pill ${isActive ? 'is-active' : ''}" data-select-code="${esc(o.code)}">
              <span>#${esc(o.code)}</span>
              <span style="opacity:0.8;">• ${fmtKg(o.kilos)} (${esc(st.shortLabel)})</span>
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
            <span class="detail-item-label">Site / Adres</span>
            <span class="detail-item-value">${esc(tracked.siteName)}${tracked.blockFlat ? ` — ${esc(tracked.blockFlat)}` : ''}</span>
          </div>
          <div>
            <span class="detail-item-label">Toplam Tutar</span>
            <span class="detail-item-value" style="color:var(--brand-primary);">${fmtTry(tracked.totalPrice)}</span>
          </div>
          <div>
            <span class="detail-item-label">Sipariş Saati</span>
            <span class="detail-item-value">${esc(tracked.timeline?.alindi || formatTimestampHourMin(tracked.createdAt))}</span>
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

function attachScopedListeners() {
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
  if (!okAdmin) {
    state.welcomedAdmin = false;
    if (unsubAdminOrders) { unsubAdminOrders(); unsubAdminOrders = null; }
    if (unsubAdminCustomers) { unsubAdminCustomers(); unsubAdminCustomers = null; }
    state.adminOrders = [];
    state.adminCustomers = [];
    if (state.activeView === 'admin') {
      switchView('order');
    }
    return;
  }

  if (!state.welcomedAdmin) {
    state.welcomedAdmin = true;
    showToast('Hoş geldiniz! Yönetici sekmesi otomatik açıldı.', 'success');
  }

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
  if (!unsubAdminCustomers) {
    unsubAdminCustomers = subscribeAllCustomersForAdmin((list) => {
      state.adminCustomers = list;
      renderAdminView();
    });
  }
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

  document.getElementById('stat-active-orders').textContent = activeOrds.length;
  document.getElementById('stat-pending-kg').textContent = fmtKg(pendingKg);
  document.getElementById('stat-delivered').textContent = delOrds.length;
  document.getElementById('stat-revenue').textContent = fmtTry(revenue);

  const toggleBtn = document.getElementById('admin-shop-toggle');
  if (toggleBtn) {
    toggleBtn.textContent = state.shopConfig.shopOpen ? 'Atölye: Açık (Kapat)' : 'Atölye: Kapalı (Aç)';
  }

  document.querySelectorAll('[data-admin-subtab]').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.adminSubtab === state.adminSubTab);
  });
  document.getElementById('admin-pane-orders')?.classList.toggle('hidden', state.adminSubTab !== 'orders');
  document.getElementById('admin-pane-settings')?.classList.toggle('hidden', state.adminSubTab !== 'settings');
  document.getElementById('admin-pane-customers')?.classList.toggle('hidden', state.adminSubTab !== 'customers');

  const priceInput = document.getElementById('admin-price-input');
  if (priceInput && document.activeElement !== priceInput) {
    priceInput.value = state.shopConfig.pricePerKg;
  }
  const siteTagList = document.getElementById('admin-site-tag-list');
  if (siteTagList) {
    siteTagList.innerHTML = state.shopConfig.quickSites
      .map((site) => `
        <span class="site-tag-item">
          <span>${esc(site)}</span>
          <button type="button" class="site-tag-remove" data-remove-site="${esc(site)}" aria-label="Siteyi kaldır">×</button>
        </span>
      `)
      .join('');
  }

  const custList = document.getElementById('admin-customers-list');
  if (custList) {
    if (!state.adminCustomers.length) {
      custList.innerHTML = `<div class="empty-state"><p style="margin:0;">Henüz kayıtlı müşteri yok.</p></div>`;
    } else {
      custList.innerHTML = `
        <div class="customer-list-grid">
          ${state.adminCustomers
            .map((c) => {
              const count = orders.filter((o) => o.ownerId === c.uid).length;
              return `
                <div class="customer-mini-card">
                  <div style="font-weight:800; font-size:0.92rem;">${esc(c.name)}</div>
                  <div style="color:var(--brand-primary); font-weight:700; margin-top:2px;">${esc(formatPhoneDisplay(c.phone))}</div>
                  <div style="color:var(--ink-secondary); margin-top:4px;">🏠 ${esc(c.siteName)}${c.blockFlat ? ` • ${esc(c.blockFlat)}` : ''}</div>
                  <div style="color:var(--ink-muted); font-size:0.76rem; margin-top:4px;">Toplam ${count} sipariş</div>
                </div>
              `;
            })
            .join('')}
        </div>
      `;
    }
  }

  const counts = { all: orders.length };
  ORDER_STAGES.forEach((s) => { counts[s.key] = orders.filter((o) => o.status === s.key).length; });
  const filters = [
    { key: 'all', label: `Tümü (${counts.all})` },
    ...ORDER_STAGES.map((s) => ({ key: s.key, label: `${s.shortLabel} (${counts[s.key]})` }))
  ];
  document.getElementById('admin-filter-pills').innerHTML = filters
    .map((f) => `<button type="button" class="filter-pill ${state.adminFilter === f.key ? 'is-active' : ''}" data-admin-filter="${f.key}">${esc(f.label)}</button>`)
    .join('');

  const q = state.adminSearch.trim().toLowerCase();
  const filtered = orders.filter((o) => {
    const okSt = state.adminFilter === 'all' || o.status === state.adminFilter;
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
    listEl.innerHTML = `<div class="empty-state"><p style="margin:0;">Henüz bu filtrede sipariş bulunmuyor.</p></div>`;
    return;
  }

  listEl.innerHTML = filtered
    .map((o) => {
      const sIdx = Math.max(0, ORDER_STAGES.findIndex((s) => s.key === o.status));
      const st = ORDER_STAGES[sIdx];
      const nextSt = ORDER_STAGES[sIdx + 1] || null;
      return `
        <article class="admin-order-card">
          <div class="order-card-head">
            <div>
              <h3 class="order-customer-name">
                <span>${esc(o.customerName)}</span>
                <span class="status-badge status-${esc(st.key)}">${esc(st.label)}</span>
              </h3>
              <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px; margin-top:4px;">
                <span class="site-badge">🏠 ${esc(o.siteName)}${o.blockFlat ? ` • ${esc(o.blockFlat)}` : ''}</span>
                <span style="font-size:0.78rem; color:var(--ink-muted); font-weight:700;">#${esc(o.code)} • ${esc(o.timeline?.alindi || formatTimestampHourMin(o.createdAt))}</span>
              </div>
              <p class="order-meta-line">
                <strong>Tel: ${esc(formatPhoneDisplay(o.phone))}</strong> • ${esc(o.productName)} (${fmtTry(o.unitPricePerKg)}/kg)
              </p>
              ${o.note ? `<p class="order-meta-line" style="color:var(--brand-primary);">Not: “${esc(o.note)}”</p>` : ''}
            </div>
            <div class="order-price-col">
              <span class="order-qty-pill">${fmtKg(o.kilos)}</span>
              <span class="order-total-text">${fmtTry(o.totalPrice)}</span>
            </div>
          </div>

          <div class="stage-control-row">
            ${ORDER_STAGES.map((x, idx) => `
              <button type="button" class="stage-mini-btn ${idx === sIdx ? 'is-active' : idx < sIdx ? 'is-passed' : ''}" data-admin-stage="${x.key}" data-order-code="${esc(o.code)}">
                ${esc(x.shortLabel)}
              </button>
            `).join('')}
          </div>

          <div class="order-card-footer">
            <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
              ${
                nextSt
                  ? `<button type="button" class="btn-advance" data-admin-stage="${nextSt.key}" data-order-code="${esc(o.code)}">${esc(st.nextActionLabel)} →</button>`
                  : `<span style="font-size:0.84rem; font-weight:700; color:var(--brand-sage);">✓ Teslimat tamamlandı</span>`
              }
              <button type="button" class="btn-secondary" data-preview-code="${esc(o.code)}">Canlı Sahneyi Gör</button>
            </div>
            <button type="button" class="btn-danger-ghost" data-delete-code="${esc(o.code)}">Siparişi Sil</button>
          </div>
        </article>
      `;
    })
    .join('');
}

function renderAll() {
  renderHeader();
  renderOrderView();
  renderTrackerView();
  renderAdminView();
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

    state.customerProfile = {
      uid: user.uid,
      name: order.customerName,
      phone: payload.phone,
      siteName: order.siteName,
      blockFlat: order.blockFlat
    };
    state.selectedTrackCode = order.code;
    state.homeWorkshopMode = 'auto';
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
  const siteEl = document.getElementById('input-site-name');
  const blockEl = document.getElementById('input-block-flat');
  const noteEl = document.getElementById('input-note');

  const usingSavedCard = hasCompleteSavedProfile() && !state.editingAddress;
  const name = usingSavedCard ? String(state.customerProfile.name || '').trim() : nameEl.value.trim();
  const normPhone = normalizePhone(usingSavedCard ? state.customerProfile.phone : phoneEl.value);
  const site = usingSavedCard ? String(state.customerProfile.siteName || '').trim() : siteEl.value.trim();
  const blockFlat = usingSavedCard ? String(state.customerProfile.blockFlat || '').trim() : blockEl.value;

  if (!usingSavedCard) {
    nameEl.classList.toggle('is-error', name.length < 2);
    phoneEl.classList.toggle('is-error', !/^[0-9]{10,12}$/.test(normPhone));
    siteEl.classList.toggle('is-error', site.length < 2);
  }

  if (name.length < 2 || !/^[0-9]{10,12}$/.test(normPhone) || site.length < 2) {
    state.editingAddress = true;
    renderOrderView();
    showToast('Lütfen Ad Soyad, geçerli Telefon Numarası ve Site İsmi girin.', 'accent');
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
  const siteEl = document.getElementById('input-site-name');
  const blockEl = document.getElementById('input-block-flat');
  const noteEl = document.getElementById('input-note');
  if (nameEl && pendingOrder.customerName) nameEl.value = pendingOrder.customerName;
  if (phoneEl && pendingOrder.phone) phoneEl.value = formatPhoneDisplay(pendingOrder.phone);
  if (siteEl && pendingOrder.siteName) siteEl.value = pendingOrder.siteName;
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
      if (pendingCtx?.returnView && pendingCtx.returnView !== 'admin') {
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
    attachScopedListeners();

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

    if (pendingCtx?.returnView && pendingCtx.returnView !== 'admin') {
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

    const hm = e.target.closest('[data-home-mode]');
    if (hm) {
      state.homeWorkshopMode = hm.dataset.homeMode;
      renderHomeWorkshopCard();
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
      const inp = document.getElementById('input-site-name');
      if (inp) { inp.value = qs.dataset.quickSite; inp.classList.remove('is-error'); inp.focus(); }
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
    if (subTab) { state.adminSubTab = subTab.dataset.adminSubtab; renderAdminView(); return; }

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
          showToast(`#${code} → ${stObj ? stObj.label : newStage} güncellendi!`, 'success');
        } catch {
          showToast('Durum güncellenemedi. Yönetici yetkinizi kontrol edin.', 'accent');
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
      try {
        await deleteOrderInFirestore(code);
        showToast(`#${code} silindi.`, 'accent');
      } catch {
        showToast('Sipariş silinemedi.', 'accent');
      }
      return;
    }

    const remSite = e.target.closest('[data-remove-site]');
    if (remSite) {
      const target = remSite.dataset.removeSite;
      const nextSites = state.shopConfig.quickSites.filter((s) => s !== target);
      if (!nextSites.length) {
        showToast('En az 1 hızlı site bulunmalıdır.', 'accent');
        return;
      }
      try {
        await saveShopConfig({ ...state.shopConfig, quickSites: nextSites });
        showToast(`"${target}" hızlı listeden kaldırıldı.`, 'accent');
      } catch {
        showToast('Site listesi kaydedilemedi.', 'accent');
      }
      return;
    }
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
      showToast('Lütfen geçerli bir site adı yazın.', 'accent');
      return;
    }
    if (state.shopConfig.quickSites.includes(name)) {
      showToast('Bu site zaten listede var.', 'accent');
      return;
    }
    const nextSites = [name, ...state.shopConfig.quickSites].slice(0, 30);
    try {
      await saveShopConfig({ ...state.shopConfig, quickSites: nextSites });
      inp.value = '';
      showToast(`"${name}" hızlı site menüsüne eklendi!`, 'success');
    } catch {
      showToast('Site eklenemedi.', 'accent');
    }
  });

  document.getElementById('admin-search-input')?.addEventListener('input', (e) => {
    state.adminSearch = e.target.value;
    renderAdminView();
  });
}

function boot() {
  initMobileZoomGuard();
  loadLocalCache();
  initEvents();

  if (state.customerProfile) {
    prefillOrderForm(state.customerProfile);
  }

  subscribeShopConfig((cfg) => {
    state.shopConfig = cfg;
    if (resolveShopConfigReady) {
      resolveShopConfigReady();
      resolveShopConfigReady = null;
    }
    renderAll();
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
  handleAuthBridgeReturn();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
