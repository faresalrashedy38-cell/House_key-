import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { useApp } from '../context/AppContext';
import { formatNumber, formatPrice, formatRange, ordinal } from '../utils/format';
import { t, listingTitle, listingDescription } from '../i18n';

const ROWS = [
  ['Asking price', (l) => formatPrice(l.price, l.transaction_type)],
  ['Deal type', (l) => t(l.transaction_type === 'rent' ? 'Rent' : 'Sale')],
  ['Size', (l) => `${l.area_sqm} ${t('m²')}`],
  ['Price per m²', (l) => formatPrice(Math.round(l.price / l.area_sqm))],
  ['Bedrooms', (l) => l.bedrooms],
  ['Bathrooms', (l) => l.bathrooms],
  ['Floor', (l) => (l.floor === 0 ? t('Ground') : ordinal(l.floor))],
  ['Finishing / furnishing', (l) => t(l.finishing_status || l.furnishing || '—')],
  ['Listing check', (l) => (l.risk_flag ? t('{n} notes', { n: l.risk_flag.reasons.length }) : t('No flags'))],
];

export default function Compare() {
  const { compare, getListing, toggleCompare } = useApp();
  const items = compare.map(getListing).filter(Boolean);

  return (
    <>
      <Header />
      <main className="container page">
        <h1 className="h1">{t("Compare properties")}</h1>
        <p className="lead">{t("Compare up to four properties side by side. The green row shows each listing's expected price range from the price model.")}</p>

        {items.length === 0 ? (
          <div className="card empty">
            <p style={{ margin: '0 0 12px' }}>{t("Nothing to compare yet. Open a listing and press “Compare”.")}</p>
            <Link to="/search" className="btn btn-primary">{t("Browse listings")}</Link>
          </div>
        ) : (
          <div className="card table-wrap">
            <table className="table" style={{ minWidth: 220 + items.length * 220 }}>
              <thead>
                <tr>
                  <th scope="col" style={{ width: 190, verticalAlign: 'bottom' }}>{t("Feature")}</th>
                  {items.map((l) => (
                    <th key={l.listing_id} scope="col" style={{ verticalAlign: 'top', borderInlineStart: '1px solid var(--line)', whiteSpace: 'normal' }}>
                      <div className="photo-ph" style={{ height: 100, borderRadius: 10, marginBottom: 10, fontWeight: 400 }}>{t("Property photo")}</div>
                      <Link to={`/property/${l.listing_id}`} style={{ color: 'var(--ink)', fontSize: 15 }}>{listingTitle(l)}</Link>
                      <div className="small" style={{ fontWeight: 400 }}>{t(l.district)}, {t(l.governorate)}</div>
                      <button type="button" className="btn btn-ghost" style={{ color: 'var(--warn-ink)', padding: '4px 0', minHeight: 32 }} onClick={() => toggleCompare(l.listing_id)}>{t("Remove")}</button>
                    </th>
                  ))}
                  {items.length < 4 && (
                    <th scope="col" style={{ borderInlineStart: '1px solid var(--line)', textAlign: 'center', verticalAlign: 'middle' }}>
                      <Link to="/search" className="btn btn-outline" style={{ borderStyle: 'dashed' }}>{t("+ Add property")}</Link>
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {ROWS.map(([label, get]) => (
                  <tr key={label}>
                    <th scope="row" style={{ background: 'var(--soft)', whiteSpace: 'normal' }}>{t(label)}</th>
                    {items.map((l) => <td key={l.listing_id} style={{ borderInlineStart: '1px solid var(--line)' }}>{get(l)}</td>)}
                    {items.length < 4 && <td style={{ borderInlineStart: '1px solid var(--line)' }} />}
                  </tr>
                ))}
                <tr style={{ background: 'var(--ai-bg)' }}>
                  <th scope="row" style={{ background: 'var(--ai-bg)', color: 'var(--ai-ink)', whiteSpace: 'normal' }}>{t("Model price range")}</th>
                  {items.map((l) => <td key={l.listing_id} className="strong" style={{ color: 'var(--ai-ink)', borderInlineStart: '1px solid var(--ai-border)' }}>{formatRange(l.price_estimate, l.transaction_type)}</td>)}
                  {items.length < 4 && <td style={{ borderInlineStart: '1px solid var(--ai-border)' }} />}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
