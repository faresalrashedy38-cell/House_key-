import { t } from '../i18n';
// ---------------------------------------------------------------
// Stand-ins for the four AI features, so the frontend works before
// the backend is ready. Each function has the same inputs/outputs the
// real service will have — swap the body for an API call later.
// ---------------------------------------------------------------
import { DISTRICTS, GOVERNORATES, PROPERTY_TYPES } from '../data/locations';

/* 1) PRICE ESTIMATION — two models: sale and monthly rent.
   Real version: POST /api/estimate  ->  Express  ->  FastAPI model. */
const FINISHING_MULT = { 'Super lux': 1.0, Lux: 0.92, 'Semi-finished': 0.8, 'Core & shell': 0.68 };
const FURNISHING_MULT = { Furnished: 1.25, 'Semi-furnished': 1.1, Unfurnished: 1.0 };
const TYPE_MULT = { Apartment: 1, Duplex: 1.08, Villa: 1.25, Studio: 1.05 };

export function estimatePrice({ transaction_type, district, area_sqm, finishing_status, furnishing, property_type, floor }) {
  const d = DISTRICTS[district];
  const area = Number(area_sqm);
  if (!d || !area) return null;
  const isRent = transaction_type === 'rent';
  let mult = isRent ? FURNISHING_MULT[furnishing] ?? 1 : FINISHING_MULT[finishing_status] ?? 0.95;
  mult *= TYPE_MULT[property_type] ?? 1;
  const f = Number(floor);
  if (f >= 1 && f <= 8) mult *= 1 + (f - 1) * 0.004;
  const perM = isRent ? d.rent : d.sale;
  const step = isRent ? 100 : 10000;
  const estimate = Math.round((area * perM * mult) / step) * step;
  return {
    model: isRent ? 'rent' : 'sale',
    low: Math.round((estimate * 0.91) / step) * step,
    estimate,
    high: Math.round((estimate * 1.09) / step) * step,
    per_sqm: Math.round(estimate / area),
    drivers: [
      { label: t('District'), value: t(district), weight: 0.85 },
      { label: t('Size'), value: `${area} ${t('m²')}`, weight: 0.55 },
      { label: t(isRent ? 'Furnishing' : 'Finishing'), value: t((isRent ? furnishing : finishing_status) || '—'), weight: 0.5 },
      { label: t('Floor'), value: f ? `${f}` : '—', weight: 0.25 },
    ],
  };
}

/* Price gap between the asking price and the model estimate. */
export function priceGap(price, estimate) {
  if (!estimate || !price) return null;
  return (price - estimate.estimate) / estimate.estimate;
}

/* Warning level used on "List a property" and in the admin queue. */
export function warningLevel(gap) {
  if (gap == null) return 'none';
  const g = Math.abs(gap);
  if (g <= 0.15) return 'none';
  if (g <= 0.3) return 'notice';
  if (g <= 0.5) return 'warning';
  return 'flagged';
}

/* 2) RECOMMENDATIONS — content-based filtering with a match score (0–100). */
function fitRange(value, min, max, tolerance) {
  if (!min && !max) return 1;
  const lo = min || 0;
  const hi = max || Infinity;
  if (value >= lo && value <= hi) {
    if (!min || !max) return 1;
    // inside the range: a little higher near the middle, so scores aren't all 100
    const mid = (lo + hi) / 2;
    const half = (hi - lo) / 2 || 1;
    return 1 - 0.12 * Math.min(1, Math.abs(value - mid) / half);
  }
  const off = value < lo ? (lo - value) / lo : (value - hi) / hi;
  return Math.max(0, 1 - off / tolerance);
}

export function matchScore(listing, prefs) {
  if (prefs.transaction_type && listing.transaction_type !== prefs.transaction_type) return 0;
  const budget = fitRange(listing.price, prefs.budgetMin, prefs.budgetMax, 0.3);
  let location = 1;
  if (prefs.districts?.length) {
    location = prefs.districts.includes(listing.district) ? 1 : listing.governorate === prefs.governorate ? 0.55 : 0.1;
  } else if (prefs.governorate) {
    location = listing.governorate === prefs.governorate ? 1 : 0.1;
  }
  const area = fitRange(listing.area_sqm, prefs.areaMin, prefs.areaMax, 0.35);
  const beds = prefs.bedrooms ? Math.max(0, 1 - Math.abs(listing.bedrooms - prefs.bedrooms) * 0.5) : 1;
  return Math.round(100 * (0.35 * budget + 0.3 * location + 0.2 * area + 0.15 * beds));
}

export function rankByPreferences(listings, prefs, minScore = 50) {
  return listings
    .filter((l) => l.status === 'published')
    .map((l) => ({ listing: l, match: matchScore(l, prefs) }))
    .filter((r) => r.match >= minScore)
    .sort((a, b) => b.match - a.match);
}

export function similarListings(target, listings, count = 4) {
  const prefs = {
    transaction_type: target.transaction_type,
    governorate: target.governorate,
    districts: [target.district],
    budgetMin: target.price * 0.85,
    budgetMax: target.price * 1.15,
    areaMin: target.area_sqm * 0.85,
    areaMax: target.area_sqm * 1.15,
    bedrooms: target.bedrooms,
  };
  return rankByPreferences(listings.filter((l) => l.listing_id !== target.listing_id), prefs, 40).slice(0, count);
}

/* 3) NATURAL-LANGUAGE SEARCH — real version sends the sentence to the backend,
   which asks the LLM API to return these same fields as JSON. */
function parseEnglish(text) {
  const q = ` ${String(text || '').toLowerCase()} `;
  const out = {};
  if (/\b(rent|rental|monthly|per month|to let|for rent)\b/.test(q)) out.transaction_type = 'rent';
  else if (/\b(buy|sale|for sale|purchase)\b/.test(q)) out.transaction_type = 'sale';

  for (const t of PROPERTY_TYPES) if (q.includes(t.toLowerCase())) out.property_type = t;
  if (/\bflat\b/.test(q)) out.property_type = 'Apartment';

  const districtNames = Object.keys(DISTRICTS).sort((a, b) => b.length - a.length);
  for (const d of districtNames) {
    if (q.includes(d.toLowerCase()) || (d === '6th of October' && /\b(6th october|october)\b/.test(q))) {
      out.district = d;
      out.governorate = DISTRICTS[d].governorate;
      break;
    }
  }
  if (!out.governorate) for (const g of GOVERNORATES) if (q.includes(g.toLowerCase())) out.governorate = g;
  if (/\balex\b/.test(q) && !out.governorate) out.governorate = 'Alexandria';

  const beds = q.match(/(\d+)\s*-?\s*(bed|bedroom|bedrooms|br|rooms?)\b/);
  if (beds) out.bedrooms = Number(beds[1]);
  if (/\bstudio\b/.test(q)) { out.property_type = 'Studio'; out.bedrooms = out.bedrooms || 1; }

  const price = q.match(/(under|below|less than|up to|max|maximum|within)\s*(egp)?\s*([\d.,]+)\s*(m|mn|million|k|thousand)?/);
  if (price) {
    let n = Number(price[3].replace(/,/g, ''));
    const unit = price[4];
    if (unit && unit.startsWith('m')) n *= 1_000_000;
    else if (unit && (unit === 'k' || unit === 'thousand')) n *= 1000;
    else if (n < 100) n *= 1_000_000;
    out.maxPrice = n;
  }

  const area = q.match(/(larger than|bigger than|over|more than|at least|min)\s*([\d,]+)\s*(m2|m²|sqm|square|meters|metres|m\b)/);
  if (area) out.minArea = Number(area[2].replace(/,/g, ''));
  else {
    const plain = q.match(/([\d,]{2,4})\s*(m2|m²|sqm|square meters|square metres)/);
    if (plain) out.minArea = Math.round(Number(plain[1].replace(/,/g, '')) * 0.9);
  }
  return out;
}


/* Arabic support (Egyptian colloquial + standard). */
const AR_DISTRICTS = [
  ['مدينه نصر', 'Nasr City'], ['التجمع', 'New Cairo'], ['القاهره الجديده', 'New Cairo'], ['المعادي', 'Maadi'],
  ['مصر الجديده', 'Heliopolis'], ['المهندسين', 'Mohandessin'], ['الدقي', 'Dokki'], ['الشيخ زايد', 'Sheikh Zayed'],
  ['زايد', 'Sheikh Zayed'], ['فيصل', 'Faisal'], ['اكتوبر', '6th of October'], ['سموحه', 'Smouha'],
  ['سيدي جابر', 'Sidi Gaber'], ['سيدي بشر', 'Sidi Bishr'], ['المنتزه', 'Montaza'],
];
const AR_GOVS = [['اسكندريه', 'Alexandria'], ['الاسكندريه', 'Alexandria'], ['جيزه', 'Giza'], ['الجيزه', 'Giza'], ['القاهره', 'Cairo'], ['قاهره', 'Cairo']];
const AR_TYPES = [['شقه', 'Apartment'], ['شقق', 'Apartment'], ['فيلا', 'Villa'], ['دوبلكس', 'Duplex'], ['ستوديو', 'Studio']];

function normalizeArabic(t) {
  return String(t || '')
    .replace(/[ً-ْـ]/g, '')
    .replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
    .replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
    .replace(/٫/g, '.').replace(/٬/g, ',');
}

function parseArabic(text) {
  const q = ` ${normalizeArabic(text)} `;
  const out = {};
  if (/(ايجار|للايجار|مفروش|شهري)/.test(q)) out.transaction_type = 'rent';
  else if (/(بيع|للبيع|شراء|اشتري|تمليك)/.test(q)) out.transaction_type = 'sale';
  for (const [ar, en] of AR_TYPES) if (q.includes(ar)) { out.property_type = en; break; }
  for (const [ar, en] of AR_DISTRICTS) if (q.includes(ar)) { out.district = en; out.governorate = DISTRICTS[en].governorate; break; }
  if (!out.governorate) for (const [ar, en] of AR_GOVS) if (q.includes(ar)) { out.governorate = en; break; }
  const beds = q.match(/(\d+)\s*(غرف|غرفه|اوض|اوضه|اوضة)/);
  if (beds) out.bedrooms = Number(beds[1]);
  else if (/(اوضتين|غرفتين)/.test(q)) out.bedrooms = 2;
  const price = q.match(/(اقل من|تحت|لحد|حد اقصي|في حدود|بحد اقصي|مش اكتر من|ميزانيتي|بـ|ب)\s*([\d.,]+)\s*(مليون|الف|ك)?/);
  if (price) {
    let n = Number(price[2].replace(/,/g, ''));
    if (price[3] === 'مليون' || (!price[3] && n < 100)) n *= 1_000_000;
    else if (price[3] === 'الف' || price[3] === 'ك') n *= 1000;
    out.maxPrice = n;
  }
  const area = q.match(/(\d{2,4})\s*(متر|م2|م²)/);
  if (area) out.minArea = /(اكبر من|اكتر من|علي الاقل|فوق)/.test(q) ? Number(area[1]) : Math.round(Number(area[1]) * 0.9);
  return out;
}

export function parseQuery(text) {
  const ar = /[؀-ۿ]/.test(String(text || '')) ? parseArabic(text) : {};
  return { ...parseEnglish(text), ...ar };
}

export function describeCriteria(c) {
  const parts = [];
  if (c.property_type) parts.push([t('Property type'), t(c.property_type)]);
  if (c.bedrooms) parts.push([t('Bedrooms'), String(c.bedrooms)]);
  if (c.maxPrice) parts.push([t('Price'), t('up to EGP {n}', { n: new Intl.NumberFormat('en-US').format(c.maxPrice) })]);
  if (c.minArea) parts.push([t('Size'), t('from {n} m²', { n: c.minArea })]);
  if (c.transaction_type) parts.push([t('Deal'), t(c.transaction_type === 'rent' ? 'Rent' : 'Buy')]);
  if (c.district) parts.push([t('District'), t(c.district)]);
  else if (c.governorate) parts.push([t('Governorate'), t(c.governorate)]);
  return parts;
}

/* 4) SUSPICIOUS LISTING DETECTION — risk score from the three signals in the
   document: price gap, duplicate photos, inconsistent details. */
export function riskFromSignals({ gap, duplicatePhotos = false, inconsistent = false }) {
  const reasons = [];
  let score = 0.05;
  if (gap != null && Math.abs(gap) > 0.3) {
    score += Math.min(0.55, Math.abs(gap) * 0.8);
    reasons.push(`Price ${Math.round(Math.abs(gap) * 100)}% ${gap < 0 ? 'below' : 'above'} the model estimate`);
  }
  if (duplicatePhotos) { score += 0.35; reasons.push('Photos reused in another listing'); }
  if (inconsistent) { score += 0.25; reasons.push('Inconsistent details'); }
  return { score: Math.min(0.99, Number(score.toFixed(2))), reasons };
}
