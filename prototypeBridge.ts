import { merchants, products } from './BuyerApp';
import { initialStore, type Store } from './MerchantApp';
import type { AdminData } from './PlatformAdmin';

export type PrototypeTarget = { app: 'buyer' | 'market' | 'live' | 'wallet' | 'merchant' | 'admin'; screen?: string; merchant?: number; product?: number; role?: string; gift?: boolean; setup?: boolean; demo?: boolean };
export type MerchantTier = 'Standard' | 'Premium' | 'VIP';
export const platformFeePercentages: Record<MerchantTier, number> = { Standard: 7, Premium: 5, VIP: 3 };
export const merchantSharePercentages: Record<MerchantTier, number> = { Standard: 93, Premium: 95, VIP: 97 };
export const platformFeeRates: Record<MerchantTier, number> = {
  Standard: platformFeePercentages.Standard / 100,
  Premium: platformFeePercentages.Premium / 100,
  VIP: platformFeePercentages.VIP / 100,
};
export function calculateSaleSplit(gross: number, tier: MerchantTier) {
  const platformFee = Math.round(gross * platformFeeRates[tier] * 100) / 100;
  return { platformFee, merchantEarnings: Math.round((gross - platformFee) * 100) / 100 };
}
export function readLocal<T>(key: string, fallback: T): T {
  try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback; } catch { return fallback; }
}
export function writeLocal(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); window.dispatchEvent(new Event('prototype-data')); return true; } catch { return false; }
}
export function merchantStore(): Store {
  return readLocal('thread-merchant-v1', initialStore());
}
export function syncCatalog() {
  const store = merchantStore();
  store.shops.forEach((shop, id) => {
    if (merchants[id]) Object.assign(merchants[id], { name: shop.name, location: shop.city, tier: shop.tier });
    else merchants.push({ name: shop.name, handle: `shop.${id}`, location: shop.city, tier: shop.tier, initials: `${shop.name[0] || 'S'}.`, bio: 'Independent clothing label · Philippines' });
  });
  store.garments.forEach(g => {
    if (!Number.isSafeInteger(g.id) || g.id < 0 || g.id > 10000) return;
    const existing = products[g.id];
    const model = existing ?? products.find(p => p.merchant === g.merchant) ?? products[0];
    products[g.id] = { ...model, id: g.id, merchant: g.merchant, name: g.name, price: g.price, category: g.category, photo: g.photo, available: g.status === 'Active' && g.stock > 0 };
  });
  if (products[1]) products[1].live = true;
}
export function activeCatalog() { syncCatalog(); return products.filter(Boolean); }
export function getReferrals() {
  type Referral = { id: string; merchant: number; referrer: number; name: string; order: string; amount: number; qualifying: boolean; refunded: boolean };
  const samples: Referral[] = [
    { id: 'RF-1024', order: 'RF-1024', merchant: 0, referrer: 0, name: merchants[0].name, amount: 1890, qualifying: true, refunded: false },
    { id: 'RF-1025', order: 'RF-1025', merchant: 1, referrer: 1, name: merchants[1].name, amount: 790, qualifying: true, refunded: false },
    { id: 'RF-1026', order: 'RF-1026', merchant: 1, referrer: 1, name: merchants[1].name, amount: 2290, qualifying: true, refunded: false },
    { id: 'RF-1027', order: 'RF-1027', merchant: 0, referrer: 0, name: merchants[0].name, amount: 1490, qualifying: false, refunded: false },
  ];
  return [...samples, ...readLocal<Referral[]>('thread-connected-referrals', [])];
}
export function recordPurchase(order: { id: string; date: string; items: { product: number; quantity: number }[]; referral?: { merchant: number; qualifying: boolean } }) {
  const store = merchantStore();
  order.items.forEach((item, i) => {
    const p = products[item.product];
    const id = `${order.id}-${i}`;
    if (!p || store.sales.some(s => s.id === id)) return;
    store.sales.unshift({ id, merchant: p.merchant, product: p.id, quantity: item.quantity, price: p.price, age: 0, status: 'To ship' });
    store.garments = store.garments.map(g => g.id === p.id ? { ...g, stock: Math.max(0, g.stock - item.quantity) } : g);
  });
  const saved = writeLocal('thread-merchant-v1', store);
  if (order.referral) {
    const records = readLocal<ReturnType<typeof getReferrals>>('thread-connected-referrals', []);
    if (!records.some(r => r.id === order.id)) {
      const id = order.referral.merchant;
      records.push({ id: order.id, order: order.id, merchant: id, referrer: id, name: merchants[id].name, amount: order.items.reduce((n, item) => n + products[item.product].price * item.quantity, 0), qualifying: order.referral.qualifying, refunded: false });
      writeLocal('thread-connected-referrals', records);
    }
  }
  return saved;
}
export function connectAdmin(data: AdminData): AdminData {
  syncCatalog();
  const store = merchantStore();
  const next = { ...data, merchants: data.merchants.map(m => {
    const shop = store.shops[m.id];
    return shop ? { ...m, name: shop.name, tier: shop.tier, expires: shop.expires, verification: shop.verification.startsWith('Approved') ? 'Verified' : m.verification } : m;
  }), listings: [...data.listings], orders: [...data.orders], subscriptions: [...data.subscriptions], reports: [...data.reports], streams: [...data.streams] };
  store.shops.forEach((shop, id) => {
    if (!next.merchants.some(m => m.id === id)) next.merchants.push({ id, name: shop.name, tier: shop.tier, expires: shop.expires, verification: 'Pending review', status: 'Active' });
  });
  store.garments.forEach(g => {
    const existing = next.listings.find(p => p.id === g.id);
    if (existing) Object.assign(existing, { name: g.name, price: g.price });
    else next.listings.push({ id: g.id, name: g.name, merchant: g.merchant, price: g.price, status: 'Pending approval' });
  });
  store.sales.filter(s => s.id.startsWith('TH-') && s.id.length > 12).forEach(s => {
    if (!next.orders.some(o => o.id === s.id)) next.orders.push({ id: s.id, merchant: s.merchant, buyer: 'Alex C.', amount: s.price * s.quantity, rate: platformFeePercentages[store.shops[s.merchant].tier], age: s.age, refunded: s.status === 'Canceled' });
  });
  const receipts = readLocal<{ id: string; merchant: number; amount: number | null; tier: 'Standard' | 'Premium' | 'VIP'; date: string }[]>('thread-membership-receipts', []);
  receipts.forEach(r => { if (!next.subscriptions.some(s => s.id === r.id)) next.subscriptions.push(r); });
  const reports = readLocal<{ product: number; reason: string; createdAt: string }[]>('thread-buyer-reports', []);
  reports.forEach((r, i) => {
    const p = products[r.product];
    const id = `BUYER-${r.createdAt}-${i}`;
    if (p && !next.reports.some(report => report.id === id)) next.reports.push({ id, type: 'Product', merchant: p.merchant, subject: p.name, reason: r.reason, status: 'Open' });
  });
  next.streams = next.streams.map(stream => {
    const snapshot = readLocal<{ isLive?: boolean; candidate?: number; match?: string } | null>(`thread-live-session-${stream.merchant}`, null);
    if (!snapshot) return stream;
    return { ...stream, product: snapshot.candidate ?? stream.product, status: snapshot.isLive ? 'Live' : stream.status === 'Ended by admin' ? stream.status : 'Offline', recognition: snapshot.match ?? stream.recognition };
  });
  return next;
}
export function reflectAdmin(data: AdminData) {
  const store = merchantStore();
  data.merchants.forEach(m => { if (store.shops[m.id]) Object.assign(store.shops[m.id], { tier: m.tier, expires: m.expires, verification: m.verification === 'Verified' ? 'Approved · simulated' : m.verification }); });
  data.listings.forEach(p => {
    store.garments = store.garments.map(g => g.id === p.id ? { ...g, price: p.price, status: p.status === 'Approved' ? 'Active' : p.status === 'Removed' || p.status === 'Rejected' ? 'Archived' : g.status } : g);
  });
  data.streams.filter(s => ['Paused by admin', 'Ended by admin'].includes(s.status)).forEach(s => {
    const snapshot = readLocal<Record<string, unknown>>(`thread-live-session-${s.merchant}`, {});
    writeLocal(`thread-live-session-${s.merchant}`, { ...snapshot, isLive: false });
  });
  writeLocal('thread-merchant-v1', store); syncCatalog();
}
export function catalogProduct(id: number) { return activeCatalog().find(p => p.id === id) ?? products[0]; }
