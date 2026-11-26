// Tiny translation helper. Keys are the English text; ar.js maps them to Arabic.
// Missing keys fall back to English, so nothing ever shows up blank.
import ar from './ar';

let current = 'en';
export const getLang = () => current;
export const setLang = (lang) => { current = lang; };

export function t(key, vars) {
  if (key == null) return key;
  let s = (current === 'ar' && ar[key]) || key;
  if (vars) for (const k of Object.keys(vars)) s = s.split(`{${k}}`).join(vars[k]);
  return s;
}

// Listing titles and descriptions are built from the fields, so they translate too.
const TYPE_AR = { Apartment: 'شقة', Duplex: 'دوبلكس', Villa: 'فيلا', Studio: 'ستوديو' };
export function listingTitle(l) {
  if (current !== 'ar') return l.title;
  const deal = l.transaction_type === 'rent' ? 'للإيجار' : 'للبيع';
  const b = Number(l.bedrooms);
  const rooms = l.property_type === 'Studio' || !b ? '' : b === 1 ? ' غرفة واحدة' : b === 2 ? ' غرفتين' : ` ${b} ${b < 11 ? 'غرف' : 'غرفة'}`;
  return `${TYPE_AR[l.property_type] || l.property_type}${rooms} ${deal}`;
}

export function listingDescription(l) {
  if (current !== 'ar') return l.description;
  const where = `${l.street ? `${t(l.street)}، ` : ''}${t(l.district)}`;
  const floor = l.floor === 0 ? 'الدور الأرضي' : `الدور ${l.floor}`;
  const base = `${TYPE_AR[l.property_type] || ''} مساحتها ${l.area_sqm} م² في ${where}، ${floor}. ${l.bedrooms} غرف نوم و${l.bathrooms} حمام.`;
  const extra = l.transaction_type === 'rent'
    ? ` ${t(l.furnishing)}، عقد ${t(l.rental_term)}. قريبة من المواصلات والخدمات.`
    : ` تشطيب ${t(l.finishing_status)}. ${l.payment === 'Cash' ? 'كاش فقط.' : 'كاش أو تقسيط.'} قريبة من المواصلات والخدمات.`;
  return base + extra;
}

// Avatar letters: "OK" in English, "ع" in Arabic.
export function initialsOf(person) {
  if (!person) return '';
  return current === 'ar' ? t(person.name).trim().charAt(0) : person.initials;
}
