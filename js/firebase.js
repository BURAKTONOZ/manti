/**
 * Hatçe Bacı Mantıları — Canlı Firebase (Firestore + Google Auth) Servisi
 * Proje: hatce-baci-manti (europe-west3, (default))
 */

import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithCredential,
  signOut,
  onAuthStateChanged
} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  runTransaction,
  collection,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  increment,
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js';

export const ADMIN_EMAIL = 'buraktonoz@gmail.com';

export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyBg0A5ZlLwsRzOOzkiuS6j8xh6waFcf2so',
  authDomain: 'hatce-baci-manti.firebaseapp.com',
  projectId: 'hatce-baci-manti',
  storageBucket: 'hatce-baci-manti.firebasestorage.app',
  messagingSenderId: '279711324582',
  appId: '1:279711324582:web:15c7e6aa73ad8036915767'
};

export const PRODUCT_NAME = 'El Açması Pişmemiş Ev Mantısı';

export const DEFAULT_SHOP_CONFIG = {
  pricePerKg: 950,
  shopOpen: true,
  quickSites: [
    'Akadia Modern Sitesi',
    'Ankara Büyükşehir Belediyesi',
    'Merkez Ankara Sitesi',
    'İller Bankası'
  ]
};

export const ORDER_STAGES = [
  {
    key: 'alindi',
    label: 'Sipariş Alındı',
    shortLabel: 'Alındı',
    progress: 12,
    etaText: 'En erken ertesi gün teslim',
    headline: 'Siparişiniz Hatçe Bacı’nın defterine yazıldı',
    speech: 'Siparişini hemen sıraya aldım kuzum. Akşam taze taze hazırlayıp en erken ertesi gün ulaştıracağız.',
    nextActionLabel: 'Hazırlanıyor Yap'
  },
  {
    key: 'hazirlaniyor',
    label: 'Mantı Yapılıyor',
    shortLabel: 'Yapılıyor',
    progress: 38,
    etaText: 'Akşam taze hazırlanıyor',
    headline: 'Teyzelerimiz mantınızı el emeğiyle açıp büküyor',
    speech: 'Oklavayla incecik açıp %100 dana kıymayla tek tek elimizle büküyoruz. Pişmemiş, tane tane ev mantısı oluyor.',
    nextActionLabel: 'Paketlendi Yap'
  },
  {
    key: 'paketlendi',
    label: 'Paketlendi / Hazır',
    shortLabel: 'Paketlendi',
    progress: 66,
    etaText: 'Soğuk muhafazada, dağıtıma hazır',
    headline: 'Mantınız tartılıp paketlendi, dağıtıma hazır',
    speech: 'Tam gramajında hijyenik paketlere yerleştirdik, soğuk muhafazada dağıtım saatini bekliyor.',
    nextActionLabel: 'Yola Çıkar'
  },
  {
    key: 'yolda',
    label: 'Sevkiyat / Yolda',
    shortLabel: 'Yolda',
    progress: 88,
    etaText: 'Teslimat yolunda',
    headline: 'Sevkiyat aracımız teslimat noktanıza doğru yola çıktı',
    speech: 'Dağıtım aracımız yola çıktı. Taze pişmemiş mantınız birazdan elinizde olacak.',
    nextActionLabel: 'Teslim Edildi Yap'
  },
  {
    key: 'teslim',
    label: 'Teslim Edildi',
    shortLabel: 'Teslim',
    progress: 100,
    etaText: 'Teslim Edildi',
    headline: 'Mantınız teslim edildi, afiyet olsun',
    speech: 'Sofranız bereketli olsun. Pişirme ipuçlarımıza göz atmayı unutmayın.',
    nextActionLabel: null
  }
];

const app = initializeApp(FIREBASE_CONFIG);
export const auth = getAuth(app);
export const db = getFirestore(app);

export function normalizePhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 10 && digits.startsWith('5')) return `0${digits}`;
  if (digits.length === 12 && digits.startsWith('90')) return `0${digits.slice(2)}`;
  return digits;
}

export function formatPhoneDisplay(phone) {
  const d = normalizePhone(phone);
  if (d.length === 11 && d.startsWith('0')) {
    return `${d.slice(0, 4)} ${d.slice(4, 7)} ${d.slice(7, 9)} ${d.slice(9, 11)}`;
  }
  return d || phone || '';
}

export function timestampToMillis(ts) {
  if (!ts) return 0;
  if (typeof ts.toMillis === 'function') return ts.toMillis();
  if (typeof ts.seconds === 'number') return ts.seconds * 1000;
  const parsed = Date.parse(ts);
  return Number.isNaN(parsed) ? 0 : parsed;
}

export function formatTimestampHourMin(ts) {
  const ms = timestampToMillis(ts);
  if (!ms) return '';
  return new Date(ms).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
}

function formatNowTime() {
  return new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
}

function generateCryptoOrderCode() {
  const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  let suffix = '';
  for (let i = 0; i < 8; i += 1) {
    suffix += alphabet[bytes[i] % alphabet.length];
  }
  return `HB-${suffix}`;
}

export function handleFirestoreError(error, operationType, path) {
  const u = auth.currentUser;
  const info = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: {
      userId: u?.uid || null,
      email: u?.email || null,
      emailVerified: u?.emailVerified || false
    }
  };
  console.error('Firestore Error:', JSON.stringify(info));
  return info;
}

// ============================================================
// Auth Helpers (Same-Tab Redirect via Same-Origin Auth Bridge)
// ============================================================

export const AUTH_BRIDGE_URL = 'https://hatce-baci-manti.firebaseapp.com/auth-bridge.html';
const AUTH_NONCE_KEY = 'hb_manti_auth_nonce_v1';

export function isAdminUser(user) {
  return Boolean(
    user &&
    user.emailVerified &&
    String(user.email || '').toLowerCase() === ADMIN_EMAIL
  );
}

export function subscribeAuth(callback) {
  return onAuthStateChanged(auth, callback);
}

function generateAuthNonce() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function saveAuthNonce(nonce) {
  const payload = JSON.stringify({ nonce, ts: Date.now() });
  try { window.sessionStorage.setItem(AUTH_NONCE_KEY, payload); } catch {}
  try { window.localStorage.setItem(AUTH_NONCE_KEY, payload); } catch {}
}

function consumeAuthNonce() {
  let raw = null;
  try { raw = window.sessionStorage.getItem(AUTH_NONCE_KEY); } catch {}
  if (!raw) {
    try { raw = window.localStorage.getItem(AUTH_NONCE_KEY); } catch {}
  }
  try { window.sessionStorage.removeItem(AUTH_NONCE_KEY); } catch {}
  try { window.localStorage.removeItem(AUTH_NONCE_KEY); } catch {}
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (parsed && parsed.nonce && (!parsed.ts || Date.now() - parsed.ts < 15 * 60 * 1000)) {
      return parsed.nonce;
    }
  } catch {}
  return null;
}

export function startGoogleRedirectSignIn() {
  const returnUrl = new URL(window.location.href);
  if (returnUrl.hostname === '127.0.0.1') {
    returnUrl.hostname = 'localhost';
  }
  const cleanReturnTo = `${returnUrl.origin}${returnUrl.pathname}`;
  const nonce = generateAuthNonce();
  saveAuthNonce(nonce);

  const bridge = new URL(AUTH_BRIDGE_URL);
  bridge.searchParams.set('action', 'signin');
  bridge.searchParams.set('nonce', nonce);
  bridge.searchParams.set('returnTo', cleanReturnTo);
  window.location.assign(bridge.toString());
}

export async function completeGoogleBridgeSignIn() {
  const rawHash = window.location.hash || '';
  if (!rawHash || (!rawHash.includes('hb_auth=') && !rawHash.includes('hb_auth_err='))) {
    return { handled: false };
  }

  const params = new URLSearchParams(rawHash.slice(1));
  // Immediately clear tokens from the address bar and history
  try {
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
  } catch {}

  const expectedNonce = consumeAuthNonce();
  const errCode = params.get('hb_auth_err');
  if (errCode) {
    return { handled: true, error: errCode };
  }

  if (params.get('hb_auth') !== '1') {
    return { handled: false };
  }

  const returnedNonce = params.get('nonce') || '';
  if (expectedNonce && returnedNonce && expectedNonce !== returnedNonce) {
    return { handled: true, error: 'nonce_mismatch' };
  }

  const idToken = params.get('id_token') || null;
  const accessToken = params.get('access_token') || null;
  if (!idToken && !accessToken) {
    return { handled: true, error: 'missing_token' };
  }

  const credential = GoogleAuthProvider.credential(idToken, accessToken);
  const userCred = await signInWithCredential(auth, credential);
  return { handled: true, user: userCred.user };
}

export function signInWithGoogle() {
  startGoogleRedirectSignIn();
  return null;
}

export async function signOutUser() {
  await signOut(auth);
}

// ============================================================
// Shop Config (config/shop — Public Catalog Read, Admin Write)
// ============================================================

export function subscribeShopConfig(onChange) {
  const ref = doc(db, 'config', 'shop');
  return onSnapshot(
    ref,
    (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        onChange({
          pricePerKg: Number(data.pricePerKg) || DEFAULT_SHOP_CONFIG.pricePerKg,
          shopOpen: typeof data.shopOpen === 'boolean' ? data.shopOpen : true,
          quickSites:
            Array.isArray(data.quickSites) && data.quickSites.length > 0
              ? data.quickSites
              : [...DEFAULT_SHOP_CONFIG.quickSites]
        });
      } else {
        onChange({ ...DEFAULT_SHOP_CONFIG, quickSites: [...DEFAULT_SHOP_CONFIG.quickSites] });
      }
    },
    (err) => {
      handleFirestoreError(err, 'get', 'config/shop');
      onChange({ ...DEFAULT_SHOP_CONFIG, quickSites: [...DEFAULT_SHOP_CONFIG.quickSites] });
    }
  );
}

export async function saveShopConfig(config) {
  const ref = doc(db, 'config', 'shop');
  const payload = {
    pricePerKg: Math.max(50, Math.min(10000, Number(config.pricePerKg) || 950)),
    shopOpen: Boolean(config.shopOpen),
    quickSites: Array.isArray(config.quickSites) && config.quickSites.length
      ? config.quickSites.map((s) => String(s).trim()).filter(Boolean).slice(0, 30)
      : ['Akadia Modern'],
    updatedAt: serverTimestamp()
  };
  try {
    await setDoc(ref, payload);
    return payload;
  } catch (err) {
    handleFirestoreError(err, 'write', 'config/shop');
    throw err;
  }
}

// ============================================================
// Customer Profile & Owner-Bound Orders
// ============================================================

export async function createOrderInFirestore({
  user,
  customerName,
  phone,
  siteName,
  blockFlat,
  note,
  kilos,
  unitPricePerKg
}) {
  if (!user || !user.uid) {
    throw new Error('Sipariş verebilmek için lütfen Google ile tek tıkla devam edin.');
  }

  const normPhone = normalizePhone(phone);
  if (!/^[0-9]{10,12}$/.test(normPhone)) {
    throw new Error('Geçerli bir telefon numarası girin (örn. 05XX XXX XX XX).');
  }

  const cleanKilos = Math.max(1, Math.min(50, Math.round(Number(kilos) || 1)));
  const cleanUnit = Math.max(50, Math.min(10000, Number(unitPricePerKg) || 950));
  const code = generateCryptoOrderCode();
  const nowStr = formatNowTime();

  const orderDoc = {
    code,
    ownerId: user.uid,
    customerName: customerName.trim().slice(0, 80),
    phone: normPhone,
    siteName: siteName.trim().slice(0, 100),
    blockFlat: (blockFlat || '').trim().slice(0, 60),
    note: (note || '').trim().slice(0, 240),
    productName: PRODUCT_NAME,
    kilos: cleanKilos,
    unitPricePerKg: cleanUnit,
    totalPrice: cleanKilos * cleanUnit,
    paidAmount: 0,
    status: 'alindi',
    timeline: { alindi: nowStr },
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  };

  const customerDoc = {
    uid: user.uid,
    name: orderDoc.customerName,
    phone: normPhone,
    siteName: orderDoc.siteName,
    blockFlat: orderDoc.blockFlat,
    updatedAt: serverTimestamp()
  };

  const batch = writeBatch(db);
  batch.set(doc(db, 'orders', code), orderDoc);
  batch.set(doc(db, 'customers', user.uid), customerDoc);

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, 'create', `orders/${code}`);
    throw err;
  }

  return {
    ...orderDoc,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
}

export async function getMyCustomerProfile(uid) {
  if (!uid) return null;
  try {
    const snap = await getDoc(doc(db, 'customers', uid));
    return snap.exists() ? snap.data() : null;
  } catch (err) {
    handleFirestoreError(err, 'get', `customers/${uid}`);
    return null;
  }
}

export function subscribeMyOrders(uid, onChange) {
  if (!uid) {
    onChange([]);
    return () => {};
  }
  const q = query(collection(db, 'orders'), where('ownerId', '==', uid), limit(50));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => d.data())
        .sort((a, b) => timestampToMillis(b.createdAt) - timestampToMillis(a.createdAt));
      onChange(list);
    },
    (err) => {
      handleFirestoreError(err, 'list', `orders?ownerId=${uid}`);
    }
  );
}

export async function getOwnedOrderByCode(rawCode) {
  const clean = String(rawCode || '').trim().toUpperCase().replace(/^#/, '');
  if (!clean) return null;
  const fullCode = clean.startsWith('HB-') ? clean : `HB-${clean}`;
  if (!/^HB-[A-Z0-9]{8,12}$/.test(fullCode)) return null;
  try {
    const snap = await getDoc(doc(db, 'orders', fullCode));
    return snap.exists() ? snap.data() : null;
  } catch (err) {
    handleFirestoreError(err, 'get', `orders/${fullCode}`);
    return null;
  }
}

// ============================================================
// Admin Realtime Subscriptions & Mutations (buraktonoz@gmail.com)
// ============================================================

export function subscribeAllOrdersForAdmin(onChange, onError) {
  return onSnapshot(
    query(collection(db, 'orders'), limit(200)),
    (snap) => {
      const list = snap.docs
        .map((d) => d.data())
        .sort((a, b) => timestampToMillis(b.createdAt) - timestampToMillis(a.createdAt));
      onChange(list);
    },
    (err) => {
      const info = handleFirestoreError(err, 'list', 'orders');
      if (onError) onError(info);
    }
  );
}

export function subscribeAllCustomersForAdmin(onChange) {
  return onSnapshot(
    query(collection(db, 'customers'), limit(200)),
    (snap) => {
      const list = snap.docs
        .map((d) => d.data())
        .sort((a, b) => timestampToMillis(b.updatedAt) - timestampToMillis(a.updatedAt));
      onChange(list);
    },
    (err) => {
      handleFirestoreError(err, 'list', 'customers');
    }
  );
}

export async function updateOrderStatusInFirestore(order, newStatus) {
  const targetIdx = ORDER_STAGES.findIndex((s) => s.key === newStatus);
  if (targetIdx === -1) return null;

  const nowText = formatNowTime();
  const timeline = { ...(order.timeline || {}) };

  ORDER_STAGES.forEach((stage, i) => {
    if (i <= targetIdx) {
      if (!timeline[stage.key]) timeline[stage.key] = nowText;
    } else {
      delete timeline[stage.key];
    }
  });

  try {
    await updateDoc(doc(db, 'orders', order.code), {
      status: newStatus,
      timeline,
      updatedAt: serverTimestamp()
    });
    return { ...order, status: newStatus, timeline };
  } catch (err) {
    handleFirestoreError(err, 'update', `orders/${order.code}`);
    throw err;
  }
}

export async function deleteOrderInFirestore(orderCode) {
  try {
    await deleteDoc(doc(db, 'orders', orderCode));
  } catch (err) {
    handleFirestoreError(err, 'delete', `orders/${orderCode}`);
    throw err;
  }
}

// ============================================================
// Payment Tracking & Private Admin IBAN Config
// ============================================================

export const DEFAULT_ADMIN_PRIVATE_CONFIG = {
  iban: '',
  accountHolder: '',
  bankName: ''
};

export function getOrderPaidAmount(order) {
  const total = Math.max(0, Number(order?.totalPrice) || 0);
  const paid = Math.max(0, Number(order?.paidAmount) || 0);
  return Math.min(total, paid);
}

export function getOrderRemainingAmount(order) {
  const total = Math.max(0, Number(order?.totalPrice) || 0);
  return Math.max(0, total - getOrderPaidAmount(order));
}

export function subscribeAdminPrivateConfig(onChange) {
  const ref = doc(db, 'config', 'adminPrivate');
  return onSnapshot(
    ref,
    (snap) => {
      if (snap.exists()) {
        const d = snap.data();
        onChange({
          iban: String(d.iban || ''),
          accountHolder: String(d.accountHolder || ''),
          bankName: String(d.bankName || '')
        });
      } else {
        onChange({ ...DEFAULT_ADMIN_PRIVATE_CONFIG });
      }
    },
    (err) => {
      handleFirestoreError(err, 'get', 'config/adminPrivate');
      onChange({ ...DEFAULT_ADMIN_PRIVATE_CONFIG });
    }
  );
}

export async function saveAdminPrivateConfig({ iban, accountHolder, bankName }) {
  const ref = doc(db, 'config', 'adminPrivate');
  const cleanIban = String(iban || '')
    .toUpperCase()
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 40);
  const payload = {
    iban: cleanIban,
    accountHolder: String(accountHolder || '').trim().slice(0, 80),
    bankName: String(bankName || '').trim().slice(0, 60),
    updatedAt: serverTimestamp()
  };
  try {
    await setDoc(ref, payload);
    return {
      iban: payload.iban,
      accountHolder: payload.accountHolder,
      bankName: payload.bankName
    };
  } catch (err) {
    handleFirestoreError(err, 'write', 'config/adminPrivate');
    throw err;
  }
}

export async function updateOrderPaymentInFirestore(order, newPaidAmount) {
  const total = Math.max(0, Number(order?.totalPrice) || 0);
  const cleanPaid = Math.max(0, Math.min(total, Math.round(Number(newPaidAmount) || 0)));
  try {
    await updateDoc(doc(db, 'orders', order.code), {
      paidAmount: cleanPaid,
      updatedAt: serverTimestamp()
    });
    return { ...order, paidAmount: cleanPaid };
  } catch (err) {
    handleFirestoreError(err, 'update', `orders/${order.code}`);
    throw err;
  }
}

/**
 * Distributes a lump-sum payment received from a customer across their
 * oldest unpaid/partially-paid orders first (FIFO) in a single Firestore batch.
 */
export async function applyCustomerBulkPaymentInFirestore(customerOrders, amountToApply) {
  let remainingToApply = Math.max(0, Math.round(Number(amountToApply) || 0));
  if (remainingToApply <= 0) {
    return { appliedAmount: 0, updatedCount: 0 };
  }

  const openOrders = [...customerOrders]
    .filter((o) => getOrderRemainingAmount(o) > 0)
    .sort((a, b) => timestampToMillis(a.createdAt) - timestampToMillis(b.createdAt));

  if (!openOrders.length) {
    return { appliedAmount: 0, updatedCount: 0 };
  }

  const batch = writeBatch(db);
  let appliedTotal = 0;
  let updatedCount = 0;

  for (const ord of openOrders) {
    if (remainingToApply <= 0) break;
    const paid = getOrderPaidAmount(ord);
    const due = getOrderRemainingAmount(ord);
    const add = Math.min(due, remainingToApply);
    if (add > 0) {
      batch.update(doc(db, 'orders', ord.code), {
        paidAmount: paid + add,
        updatedAt: serverTimestamp()
      });
      remainingToApply -= add;
      appliedTotal += add;
      updatedCount += 1;
    }
  }

  if (updatedCount > 0) {
    try {
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, 'update', 'orders/bulk-payment');
      throw err;
    }
  }

  return { appliedAmount: appliedTotal, updatedCount };
}

// ============================================================
// Transparent Kitchen — Daily Migros Ingredients Catalog
// ============================================================

export const MIGROS_INGREDIENTS_CATALOG = [
  {
    key: 'kiyma',
    name: 'Dana Kıymalık',
    unit: '1 Kg',
    brand: 'Migros Kasap',
    emoji: '🥩',
    badge: '%100 Dana',
    defaultPrice: 899.95,
    migrosUrl: 'https://www.migros.com.tr/dana-kiymalik-kg-p-17d9f99'
  },
  {
    key: 'yumurta',
    name: "Orvital Organik 10'lu M Orta Boy Yumurta",
    unit: '10 Adet (53-62 g)',
    brand: 'Orvital',
    emoji: '🥚',
    badge: '🌿 Organik',
    isOrganic: true,
    defaultPrice: 169.95,
    migrosUrl: 'https://www.migros.com.tr/orvital-organik-10lu-m-orta-boy-yumurta-53-62-g-p-1313494'
  },
  {
    key: 'un',
    name: 'Söke Un',
    unit: '1 Kg',
    brand: 'Söke',
    emoji: '🌾',
    badge: 'İncecik Hamur',
    defaultPrice: 67.95,
    migrosUrl: 'https://www.migros.com.tr/soke-un-1-kg-p-4c73e1'
  },
  {
    key: 'sogan',
    name: 'Soğan Kuru Dökme',
    unit: '1 Kg',
    brand: 'Migros Manav',
    emoji: '🧅',
    badge: 'Günlük Taze',
    defaultPrice: 46.95,
    migrosUrl: 'https://www.migros.com.tr/sogan-kuru-dokme-kg-p-1b1a7a0'
  },
  {
    key: 'karabiber',
    name: 'Bağdat Karabiber Öğütülmüş',
    unit: '65 g',
    brand: 'Bağdat',
    emoji: '🫙',
    badge: 'Taze Baharat',
    defaultPrice: 129.95,
    migrosUrl: 'https://www.migros.com.tr/bagdat-karabiber-ogutulmus-65-g-p-5bcde7'
  },
  {
    key: 'pulbiber',
    name: 'Bağdat Pul Biber',
    unit: '80 g',
    brand: 'Bağdat',
    emoji: '🌶️',
    badge: 'Aromatik',
    defaultPrice: 94.95,
    migrosUrl: 'https://www.migros.com.tr/bagdat-pul-biber-80-g-p-5bb944'
  },
  {
    key: 'tuz',
    name: 'Billur Tuz Rafine İyotlu Sofra Tuzu',
    unit: '750 g',
    brand: 'Billur Tuz',
    emoji: '🧂',
    badge: 'İyotlu Saf Tuz',
    defaultPrice: 44.95,
    migrosUrl: 'https://www.migros.com.tr/billur-tuz-rafine-iyotlu-sofra-tuzu-750-g-p-5bdfee'
  }
];

export const DEFAULT_INGREDIENT_PRICES = Object.fromEntries(
  MIGROS_INGREDIENTS_CATALOG.map((item) => [item.key, item.defaultPrice])
);

export function subscribeIngredientsConfig(onChange) {
  const ref = doc(db, 'config', 'ingredients');
  return onSnapshot(
    ref,
    (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        const merged = { ...DEFAULT_INGREDIENT_PRICES };
        if (data.prices && typeof data.prices === 'object') {
          MIGROS_INGREDIENTS_CATALOG.forEach((item) => {
            const v = Number(data.prices[item.key]);
            if (!Number.isNaN(v) && v >= 1 && v <= 20000) {
              merged[item.key] = v;
            }
          });
        }
        onChange({ prices: merged, updatedAt: data.updatedAt || null });
      } else {
        onChange({ prices: { ...DEFAULT_INGREDIENT_PRICES }, updatedAt: null });
      }
    },
    (err) => {
      handleFirestoreError(err, 'get', 'config/ingredients');
      onChange({ prices: { ...DEFAULT_INGREDIENT_PRICES }, updatedAt: null });
    }
  );
}

export async function saveIngredientsConfig(pricesInput) {
  const ref = doc(db, 'config', 'ingredients');
  const cleanPrices = {};
  MIGROS_INGREDIENTS_CATALOG.forEach((item) => {
    const raw = Number(pricesInput?.[item.key]);
    const safe = !Number.isNaN(raw) && raw >= 1 && raw <= 20000 ? Math.round(raw * 100) / 100 : item.defaultPrice;
    cleanPrices[item.key] = safe;
  });
  const payload = {
    prices: cleanPrices,
    updatedAt: serverTimestamp()
  };
  try {
    await setDoc(ref, payload);
    return cleanPrices;
  } catch (err) {
    handleFirestoreError(err, 'write', 'config/ingredients');
    throw err;
  }
}

// ============================================================
// Real-Time Site Visitor & Pageview Analytics (Admin-Only Read)
// ============================================================

export const DEFAULT_ANALYTICS_SUMMARY = {
  totalViews: 0,
  uniqueVisitors: 0,
  mobileViews: 0,
  desktopViews: 0,
  updatedAt: null
};

export function getTurkeyDateKey(dateObj = new Date()) {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Europe/Istanbul',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(dateObj);
    const y = parts.find((p) => p.type === 'year')?.value;
    const m = parts.find((p) => p.type === 'month')?.value;
    const d = parts.find((p) => p.type === 'day')?.value;
    if (y && m && d) return `${y}-${m}-${d}`;
  } catch {}
  return dateObj.toISOString().slice(0, 10);
}

function generateVisitId() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  const bytes = new Uint8Array(12);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
    for (let i = 0; i < bytes.length; i += 1) {
      suffix += chars[bytes[i] % chars.length];
    }
  } else {
    for (let i = 0; i < 12; i += 1) {
      suffix += chars[Math.floor(Math.random() * chars.length)];
    }
  }
  return `V-${suffix}`;
}

export async function recordSiteVisit({ isNewVisitor, isNewToday, device, source }) {
  const dateKey = getTurkeyDateKey();
  const safeDevice = device === 'mobile' ? 'mobile' : 'desktop';
  const safeSource = String(source || 'Doğrudan').trim().slice(0, 40) || 'Doğrudan';
  const isMobile = safeDevice === 'mobile';
  const visitId = generateVisitId();

  const batch = writeBatch(db);
  batch.set(
    doc(db, 'analytics', 'summary'),
    {
      totalViews: increment(1),
      uniqueVisitors: increment(isNewVisitor ? 1 : 0),
      mobileViews: increment(isMobile ? 1 : 0),
      desktopViews: increment(isMobile ? 0 : 1),
      updatedAt: serverTimestamp()
    },
    { merge: true }
  );
  batch.set(
    doc(db, 'analytics_daily', dateKey),
    {
      date: dateKey,
      views: increment(1),
      uniqueVisitors: increment(isNewToday ? 1 : 0),
      mobileViews: increment(isMobile ? 1 : 0),
      desktopViews: increment(isMobile ? 0 : 1),
      updatedAt: serverTimestamp()
    },
    { merge: true }
  );
  batch.set(doc(db, 'analytics_visits', visitId), {
    dateKey,
    device: safeDevice,
    source: safeSource,
    isNewVisitor: Boolean(isNewVisitor),
    isNewToday: Boolean(isNewToday),
    createdAt: serverTimestamp()
  });

  try {
    await batch.commit();
  } catch {
    // Non-blocking: never interrupt shopper UI if offline or ad-blocked
  }
}

export function subscribeAdminAnalytics({ onSummary, onDaily, onVisits, onError }) {
  const unsubSummary = onSnapshot(
    doc(db, 'analytics', 'summary'),
    (snap) => {
      if (snap.exists()) {
        const d = snap.data();
        onSummary({
          totalViews: Number(d.totalViews) || 0,
          uniqueVisitors: Number(d.uniqueVisitors) || 0,
          mobileViews: Number(d.mobileViews) || 0,
          desktopViews: Number(d.desktopViews) || 0,
          updatedAt: d.updatedAt || null
        });
      } else {
        onSummary({ ...DEFAULT_ANALYTICS_SUMMARY });
      }
    },
    (err) => {
      if (onError) onError(err);
    }
  );

  const unsubDaily = onSnapshot(
    query(collection(db, 'analytics_daily'), orderBy('date', 'desc'), limit(14)),
    (snap) => {
      const list = [];
      snap.forEach((d) => list.push({ id: d.id, ...d.data() }));
      onDaily(list);
    },
    (err) => {
      if (onError) onError(err);
    }
  );

  const unsubVisits = onSnapshot(
    query(collection(db, 'analytics_visits'), orderBy('createdAt', 'desc'), limit(40)),
    (snap) => {
      const list = [];
      snap.forEach((d) => list.push({ id: d.id, ...d.data() }));
      onVisits(list);
    },
    (err) => {
      if (onError) onError(err);
    }
  );

  return () => {
    unsubSummary();
    unsubDaily();
    unsubVisits();
  };
}

// ============================================================
// Ready Stock ("Dolapta Hazır Mantı" — config/stock)
// ============================================================

export const DEFAULT_STOCK_CONFIG = {
  readyStockKg: 0,
  updatedAt: null
};

export function subscribeStockConfig(onChange) {
  const ref = doc(db, 'config', 'stock');
  return onSnapshot(
    ref,
    (snap) => {
      if (snap.exists()) {
        const d = snap.data();
        const kg = Math.max(0, Math.min(200, Math.round(Number(d.readyStockKg) || 0)));
        onChange({ readyStockKg: kg, updatedAt: d.updatedAt || null });
      } else {
        onChange({ ...DEFAULT_STOCK_CONFIG });
      }
    },
    (err) => {
      handleFirestoreError(err, 'get', 'config/stock');
      onChange({ ...DEFAULT_STOCK_CONFIG });
    }
  );
}

export async function saveStockConfig(readyStockKg) {
  const ref = doc(db, 'config', 'stock');
  const cleanKg = Math.max(0, Math.min(200, Math.round(Number(readyStockKg) || 0)));
  const payload = {
    readyStockKg: cleanKg,
    updatedAt: serverTimestamp()
  };
  try {
    await setDoc(ref, payload);
    return { readyStockKg: cleanKg };
  } catch (err) {
    handleFirestoreError(err, 'write', 'config/stock');
    throw err;
  }
}

/**
 * Safely decrements config/stock.readyStockKg after an order is created.
 * Non-blocking: never throws or disrupts order confirmation if stock is 0 or races.
 */
export async function decrementReadyStockAfterOrder(orderedKilos) {
  const dec = Math.max(1, Math.min(50, Math.round(Number(orderedKilos) || 0)));
  if (!dec) return null;
  const ref = doc(db, 'config', 'stock');
  try {
    const nextKg = await runTransaction(db, async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists()) return null;
      const curr = Math.max(0, Math.round(Number(snap.data().readyStockKg) || 0));
      if (curr <= 0) return 0;
      const updated = Math.max(0, curr - dec);
      if (updated === curr) return curr;
      tx.update(ref, {
        readyStockKg: updated,
        updatedAt: serverTimestamp()
      });
      return updated;
    });
    return nextKg;
  } catch {
    return null;
  }
}

// ============================================================
// Bacı Staff RBAC (baci_staff/{emailLower}) & Bulk Stage Update
// ============================================================

export function normalizeStaffEmail(raw) {
  return String(raw || '').trim().toLowerCase();
}

export async function checkIsBaciUser(user) {
  if (!user || !user.emailVerified || !user.email) {
    return { isBaci: false, staffName: '' };
  }
  const emailLower = normalizeStaffEmail(user.email);
  if (!emailLower || emailLower === ADMIN_EMAIL) {
    return { isBaci: false, staffName: '' };
  }
  try {
    const snap = await getDoc(doc(db, 'baci_staff', emailLower));
    if (snap.exists()) {
      const data = snap.data();
      return { isBaci: true, staffName: String(data.name || '').trim() };
    }
    return { isBaci: false, staffName: '' };
  } catch {
    return { isBaci: false, staffName: '' };
  }
}

export function subscribeBaciStaffForAdmin(onChange) {
  return onSnapshot(
    query(collection(db, 'baci_staff'), limit(50)),
    (snap) => {
      const list = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => timestampToMillis(b.addedAt) - timestampToMillis(a.addedAt));
      onChange(list);
    },
    (err) => {
      handleFirestoreError(err, 'list', 'baci_staff');
      onChange([]);
    }
  );
}

export async function addBaciStaffMember(rawEmail, rawName = '') {
  const email = normalizeStaffEmail(rawEmail);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 120) {
    throw new Error('Geçerli bir e-posta adresi girin (örn. baci@gmail.com).');
  }
  if (email === ADMIN_EMAIL) {
    throw new Error('Yönetici hesabı zaten tüm yetkilere sahip.');
  }
  const name = String(rawName || '').trim().slice(0, 60);
  const payload = {
    email,
    name,
    addedAt: serverTimestamp()
  };
  try {
    await setDoc(doc(db, 'baci_staff', email), payload);
    return { email, name };
  } catch (err) {
    handleFirestoreError(err, 'write', `baci_staff/${email}`);
    throw err;
  }
}

export async function removeBaciStaffMember(rawEmail) {
  const email = normalizeStaffEmail(rawEmail);
  if (!email) return;
  try {
    await deleteDoc(doc(db, 'baci_staff', email));
  } catch (err) {
    handleFirestoreError(err, 'delete', `baci_staff/${email}`);
    throw err;
  }
}

/**
 * Updates multiple orders to a target stage in a single Firestore batch.
 * Only touches status, timeline, and updatedAt so both Admin and Bacı can run it.
 */
export async function bulkUpdateOrderStatusInFirestore(ordersArray, newStatus) {
  const targetIdx = ORDER_STAGES.findIndex((s) => s.key === newStatus);
  if (targetIdx === -1 || !Array.isArray(ordersArray) || !ordersArray.length) {
    return 0;
  }

  const nowText = formatNowTime();
  const batch = writeBatch(db);
  let count = 0;

  for (const order of ordersArray) {
    if (!order || !order.code || order.status === newStatus) continue;
    const timeline = { ...(order.timeline || {}) };
    ORDER_STAGES.forEach((stage, i) => {
      if (i <= targetIdx) {
        if (!timeline[stage.key]) timeline[stage.key] = nowText;
      } else {
        delete timeline[stage.key];
      }
    });
    batch.update(doc(db, 'orders', order.code), {
      status: newStatus,
      timeline,
      updatedAt: serverTimestamp()
    });
    count += 1;
  }

  if (count > 0) {
    try {
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, 'update', 'orders/bulk-status');
      throw err;
    }
  }
  return count;
}


