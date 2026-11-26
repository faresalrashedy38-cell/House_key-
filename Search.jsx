import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import PropertyCard from '../components/PropertyCard';
import { SearchIcon, SparkIcon, WarnIcon } from '../components/Icons';
import { useApp } from '../context/AppContext';
import { DISTRICTS, FINISHING, GOVERNORATES, PROPERTY_TYPES, districtsOf } from '../data/locations';
import { describeCriteria, matchScore, parseQuery } from '../utils/ai';
import { parseNumber } from '../utils/format';
import { t, getLang } from '../i18n';

const AR_PLURAL = { Apartment: 'شقق', Duplex: 'دوبلكس', Villa: 'فيلات', Studio: 'ستوديوهات' };
function arabicHeading(a) {
  const what = a.propertyType ? AR_PLURAL[a.propertyType] || t(a.propertyType) : 'عقارات';
  const rooms = a.bedrooms ? ` ${a.bedrooms}${a.bedrooms >= 5 ? '+' : ''} غرف` : '';
  const deal = a.deal === 'rent' ? ' للإيجار' : ' للبيع';
  const place = a.district ? ` في ${t(a.district)}` : a.governorate ? ` في ${t(a.governorate)}` : '';
  return what + rooms + deal + place;
}

const PAGE_SIZE = 6;
const EMPTY = {
  deal: 'sale', propertyType: '', governorate: '', district: '',
  minPrice: '', maxPrice: '', minArea: '', maxArea: '', bedrooms: null, finishing: '', hideSuspicious: false,
};

// Build the filters from the URL (?q=…&deal=…&district=…).
function filtersFromUrl(params) {
  const q = params.get('q') || '';
  const c = parseQuery(q);
  const district = params.get('district') || c.district || '';
  return {
    criteria: c,
    filters: {
      ...EMPTY,
      deal: c.transaction_type || params.get('deal') || 'sale',
      propertyType: c.property_type || '',
      governorate: (district && DISTRICTS[district]?.governorate) || c.governorate || params.get('gov') || '',
      district,
      maxPrice: c.maxPrice ? String(c.maxPrice) : '',
      minArea: c.minArea ? String(c.minArea) : '',
      bedrooms: c.bedrooms || null,
    },
  };
}

export default function Search() {
  const { listings } = useApp();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const q = params.get('q') || '';

  const initial = useMemo(() => filtersFromUrl(params), [params]);
  const [query, setQuery] = useState(q);
  const [draft, setDraft] = useState(initial.filters);
  const [applied, setApplied] = useState(initial.filters);
  const [sort, setSort] = useState('match');
  const [page, setPage] = useState(1);

  // A new search from the header or the hero resets the filters.
  useEffect(() => {
    setQuery(q);
    setDraft(initial.filters);
    setApplied(initial.filters);
    setPage(1);
  }, [initial, q]);

  const set = (key, value) => setDraft((d) => ({ ...d, [key]: value }));
  const criteriaParts = describeCriteria(initial.criteria);

  const results = useMemo(() => {
    const f = applied;
    const minP = parseNumber(f.minPrice);
    const maxP = parseNumber(f.maxPrice);
    const minA = parseNumber(f.minArea);
    const maxA = parseNumber(f.maxArea);
    const prefs = {
      transaction_type: f.deal,
      governorate: f.governorate || undefined,
      districts: f.district ? [f.district] : [],
      budgetMin: minP || (maxP ? maxP * 0.6 : undefined),
      budgetMax: maxP || undefined,
      areaMin: minA || undefined,
      areaMax: maxA || (minA ? minA * 1.4 : undefined),
      bedrooms: f.bedrooms || undefined,
    };
    const list = listings
      .filter((l) => l.status === 'published' && l.transaction_type === f.deal)
      .filter((l) => !f.propertyType || l.property_type === f.propertyType)
      .filter((l) => !f.governorate || l.governorate === f.governorate)
      .filter((l) => !f.district || l.district === f.district)
      .filter((l) => (!minP || l.price >= minP) && (!maxP || l.price <= maxP))
      .filter((l) => (!minA || l.area_sqm >= minA) && (!maxA || l.area_sqm <= maxA))
      .filter((l) => !f.bedrooms || (f.bedrooms >= 5 ? l.bedrooms >= 5 : l.bedrooms === f.bedrooms))
      .filter((l) => !f.finishing || l.finishing_status === f.finishing)
      .filter((l) => !f.hideSuspicious || !(l.risk_flag && l.risk_flag.score >= 0.5))
      .map((l) => ({ listing: l, match: matchScore(l, prefs) }));

    const sorters = {
      match: (a, b) => b.match - a.match,
      newest: (a, b) => a.listing.listed_days_ago - b.listing.listed_days_ago,
      priceAsc: (a, b) => a.listing.price - b.listing.price,
      priceDesc: (a, b) => b.listing.price - a.listing.price,
      fair: (a, b) => Math.abs(a.listing.price_gap ?? 9) - Math.abs(b.listing.price_gap ?? 9),
    };
    return list.sort(sorters[sort]);
  }, [listings, applied, sort]);

  const pages = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const shown = results.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const showResults = (e) => { e?.preventDefault(); setApplied(draft); setPage(1); };
  const clearFilters = () => { const keep = { ...EMPTY, deal: draft.deal }; setDraft(keep); setApplied(keep); setPage(1); };
  const submitQuery = (e) => {
    e.preventDefault();
    const p = new URLSearchParams({ deal: draft.deal });
    if (query.trim()) p.set('q', query.trim());
    navigate(`/search?${p.toString()}`);
  };

  const heading = getLang() === 'ar' ? arabicHeading(applied)
    : `${applied.bedrooms ? `${applied.bedrooms}${applied.bedrooms >= 5 ? '+' : ''}-bedroom ` : ''}${(applied.propertyType || 'propertie').toLowerCase()}s ${applied.deal === 'rent' ? 'for rent' : 'for sale'}${applied.district ? ` in ${applied.district}` : applied.governorate ? ` in ${applied.governorate}` : ''}`;

  return (
    <>
      <Header />
      <main className="container page">
        <form className="card card-pad-sm row" onSubmit={submitQuery} style={{ marginBottom: 18 }}>
          <label htmlFor="search-q" className="sr-only">{t("Search in your own words")}</label>
          <input id="search-q" className="input" style={{ flex: '999 1 300px', border: 0, minWidth: 0 }} value={query}
            onChange={(e) => setQuery(e.target.value)} placeholder={t("Enter your request")} />
          <button className="btn btn-primary" style={{ flex: '1 1 auto' }} type="submit"><SearchIcon color="var(--on-primary)" />{' '}{t("Search")}</button>
        </form>

        {q && (criteriaParts.length ? (
          <div className="notice notice-ai" style={{ marginBottom: 22 }}>
            <SparkIcon size={20} color="var(--ai-ink)" />
            <div style={{ flex: '999 1 300px' }}>
              <div className="notice-title">{t("We understood your request as:")}</div>
              <div className="small">{criteriaParts.map(([k, v]) => `${k}: ${v}`).join('  ·  ')}</div>
            </div>
          </div>
        ) : (
          <div className="notice notice-warn" style={{ marginBottom: 22 }}>
            <WarnIcon color="var(--warn-ink)" />
            <div>
              <div className="notice-title">{t("We couldn't pick out any criteria from that sentence")}</div>
              <div className="small">{t("Use the filters on the left instead — they always work, even when the language service is down.")}</div>
            </div>
          </div>
        ))}

        <div className="two-col">
          <aside className="aside card card-pad">
            <form onSubmit={showResults}>
              <h2 className="h3" style={{ marginBottom: 18 }}>{t("Filters")}</h2>

              <div className="field" style={{ marginBottom: 18 }}>
                <span className="label">{t("Deal type")}</span>
                <div className="segmented" role="group" aria-label={t("Deal type")}>
                  {[['sale', 'Buy'], ['rent', 'Rent']].map(([v, lbl]) => (
                    <button key={v} type="button" className={`toggle${draft.deal === v ? ' is-on' : ''}`} aria-pressed={draft.deal === v} onClick={() => set('deal', v)}>{t(lbl)}</button>
                  ))}
                </div>
              </div>

              <div className="field" style={{ marginBottom: 18 }}>
                <label className="label" htmlFor="f-type">{t("Property type")}</label>
                <select id="f-type" className="select" value={draft.propertyType} onChange={(e) => set('propertyType', e.target.value)}>
                  <option value="">{t("Any type")}</option>
                  {PROPERTY_TYPES.map((o) => <option key={o} value={o}>{t(o)}</option>)}
                </select>
              </div>

              <div className="field" style={{ marginBottom: 18 }}>
                <label className="label" htmlFor="f-gov">{t("Governorate")}</label>
                <select id="f-gov" className="select" value={draft.governorate} onChange={(e) => setDraft((d) => ({ ...d, governorate: e.target.value, district: '' }))}>
                  <option value="">{t("All governorates")}</option>
                  {GOVERNORATES.map((g) => <option key={g} value={g}>{t(g)}</option>)}
                </select>
              </div>

              <div className="field" style={{ marginBottom: 18 }}>
                <label className="label" htmlFor="f-district">{t("District")}</label>
                <select id="f-district" className="select" value={draft.district} onChange={(e) => set('district', e.target.value)}>
                  <option value="">{t("All districts")}</option>
                  {districtsOf(draft.governorate).map((d) => <option key={d} value={d}>{d}{draft.governorate ? '' : ` — ${DISTRICTS[d].governorate}`}</option>)}
                </select>
              </div>

              <div className="field" style={{ marginBottom: 18 }}>
                <span className="label">{t(draft.deal === 'rent' ? 'Monthly rent (EGP)' : 'Price (EGP)')}</span>
                <div className="inline-pair">
                  <label className="sr-only" htmlFor="f-pmin">{t("Minimum price")}</label>
                  <input id="f-pmin" className="input" inputMode="numeric" placeholder={t("Min")} value={draft.minPrice} onChange={(e) => set('minPrice', e.target.value)} />
                  <label className="sr-only" htmlFor="f-pmax">{t("Maximum price")}</label>
                  <input id="f-pmax" className="input" inputMode="numeric" placeholder={t("Max")} value={draft.maxPrice} onChange={(e) => set('maxPrice', e.target.value)} />
                </div>
              </div>

              <div className="field" style={{ marginBottom: 18 }}>
                <span className="label">{t("Size (m²)")}</span>
                <div className="inline-pair">
                  <label className="sr-only" htmlFor="f-amin">{t("Minimum size")}</label>
                  <input id="f-amin" className="input" inputMode="numeric" placeholder={t("Min")} value={draft.minArea} onChange={(e) => set('minArea', e.target.value)} />
                  <label className="sr-only" htmlFor="f-amax">{t("Maximum size")}</label>
                  <input id="f-amax" className="input" inputMode="numeric" placeholder={t("Max")} value={draft.maxArea} onChange={(e) => set('maxArea', e.target.value)} />
                </div>
              </div>

              <div className="field" style={{ marginBottom: 18 }}>
                <span className="label">{t("Bedrooms")}</span>
                <div className="toggle-group" role="group" aria-label={t("Bedrooms")}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" className={`toggle${draft.bedrooms === n ? ' is-on' : ''}`} aria-pressed={draft.bedrooms === n}
                      onClick={() => set('bedrooms', draft.bedrooms === n ? null : n)}>{n === 5 ? '5+' : n}</button>
                  ))}
                </div>
              </div>

              {draft.deal === 'sale' && (
                <div className="field" style={{ marginBottom: 18 }}>
                  <label className="label" htmlFor="f-finish">{t("Finishing")}</label>
                  <select id="f-finish" className="select" value={draft.finishing} onChange={(e) => set('finishing', e.target.value)}>
                    <option value="">{t("Any finishing")}</option>
                    {FINISHING.map((o) => <option key={o} value={o}>{t(o)}</option>)}
                  </select>
                </div>
              )}

              <div className="check-row" style={{ padding: '14px 0', borderTop: '1px solid var(--line)', marginBottom: 14 }}>
                <input id="f-safe" type="checkbox" checked={draft.hideSuspicious} onChange={(e) => set('hideSuspicious', e.target.checked)} />
                <label htmlFor="f-safe">{t("Hide suspicious listings")}</label>
              </div>

              <button type="submit" className="btn btn-primary btn-block">{t("Show results")}</button>
              <button type="button" className="btn btn-ghost btn-block" onClick={clearFilters}>{t("Clear filters")}</button>
            </form>
          </aside>

          <section className="main" aria-live="polite">
            <div className="row-between" style={{ alignItems: 'center', marginBottom: 18 }}>
              <div>
                <h1 className="h1" style={{ fontSize: 26, textTransform: 'none' }}>{heading.charAt(0).toUpperCase() + heading.slice(1)}</h1>
                <div className="muted small">{t('{n} results · ranked by match score', { n: results.length })}</div>
              </div>
              <div className="row">
                <label htmlFor="sort" className="muted small">{t("Sort by")}</label>
                <select id="sort" className="select" style={{ width: 'auto', minHeight: 44 }} value={sort} onChange={(e) => setSort(e.target.value)}>
                  <option value="match">{t("Best match")}</option>
                  <option value="newest">{t("Newest")}</option>
                  <option value="priceAsc">{t("Price: low to high")}</option>
                  <option value="priceDesc">{t("Price: high to low")}</option>
                  <option value="fair">{t("Closest to fair price")}</option>
                </select>
              </div>
            </div>

            {shown.length ? (
              <div className="grid grid-cards-3">
                {shown.map(({ listing, match }) => (
                  <PropertyCard key={listing.listing_id} listing={listing} match={match} />
                ))}
              </div>
            ) : (
              <div className="card empty">
                <p style={{ margin: '0 0 12px' }}>{t("No listings match these filters.")}</p>
                <button type="button" className="btn btn-outline" onClick={clearFilters}>{t("Clear filters")}</button>
              </div>
            )}

            {pages > 1 && (
              <nav className="pagination" aria-label={t("Pagination")}>
                {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                  <button key={n} type="button" className={n === page ? 'is-on' : ''} aria-current={n === page ? 'page' : undefined} onClick={() => setPage(n)}>{n}</button>
                ))}
              </nav>
            )}
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}