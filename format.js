import { getLang } from '../i18n';

const nf = new Intl.NumberFormat('en-US');
const isAr = () => getLang() === 'ar';
const cur = (n) => (isAr() ? `${n} ج.م` : `EGP ${n}`);
const perMonth = () => (isAr() ? ' / شهريًا' : ' / mo');

// EGP 2,850,000  or  EGP 18,000 / mo   (Arabic: 2,850,000 ج.م / شهريًا)
export function formatPrice(value, transactionType) {
  if (value == null || Number.isNaN(value)) return '—';
  const base = cur(nf.format(Math.round(value)));
  return transactionType === 'rent' ? base + perMonth() : base;
}

// EGP 2.52M  /  EGP 850K   (Arabic: 2.52 مليون ج.م / 850 ألف ج.م)
function shortNumber(value) {
  if (value >= 1_000_000) {
    const v = (value / 1_000_000).toFixed(2).replace(/\.?0+$/, '');
    return isAr() ? `${v} مليون` : `${v}M`;
  }
  if (value >= 100_000) return isAr() ? `${Math.round(value / 1000)} ألف` : `${Math.round(value / 1000)}K`;
  return nf.format(Math.round(value));
}
export function formatShort(value) {
  if (value == null) return '—';
  return cur(shortNumber(value));
}

export function formatRange(estimate, transactionType) {
  if (!estimate) return '—';
  if (transactionType === 'rent') return cur(`${nf.format(estimate.low)} – ${nf.format(estimate.high)}`) + perMonth();
  return cur(`${shortNumber(estimate.low)} – ${shortNumber(estimate.high)}`);
}

export const formatNumber = (n) => nf.format(n);

export function ordinal(n) {
  if (isAr()) return String(n);
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

export function parseNumber(text) {
  if (text == null || text === '') return null;
  const latin = String(text).replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660));
  const n = Number(latin.replace(/[^\d.]/g, ''));
  return Number.isFinite(n) && n > 0 ? n : null;
}
