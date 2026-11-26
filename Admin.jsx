import { useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import RoleGate from '../components/RoleGate';
import { RiskBadge } from '../components/Badges';
import { useApp } from '../context/AppContext';
import { GOVERNORATES } from '../data/locations';
import { OWNERS } from '../data/mockData';
import { formatPrice, formatRange } from '../utils/format';
import { flaggedQueue, gapLabel, pendingQueue, priceWarningQueue } from '../utils/queues';
import { t, listingTitle, listingDescription } from '../i18n';

export default function Admin() {
  return (
    <RoleGate role="admin">
      <AdminPage />
    </RoleGate>
  );
}

function Decision({ id }) {
  const { reviewListing } = useApp();
  return (
    <div className="row" style={{ gap: 8, flexWrap: 'nowrap' }}>
      <button type="button" className="btn btn-approve" onClick={() => reviewListing(id, 'approve')}>{t("Approve")}</button>
      <button type="button" className="btn btn-reject" onClick={() => reviewListing(id, 'reject')}>{t("Reject")}</button>
    </div>
  );
}

const ListingCell = ({ l }) => (
  <td>
    <Link to={`/property/${l.listing_id}`} className="cell-title" style={{ color: 'var(--ink)' }}>{listingTitle(l)}</Link>
    <div className="cell-sub">{t(l.governorate)} · {t(l.district)} · {t(OWNERS[l.owner_id]?.name || 'Owner')}</div>
  </td>
);

function AdminPage() {
  const { listings } = useApp();
  const [tab, setTab] = useState('flagged');
  const pending = pendingQueue(listings);
  const flagged = flaggedQueue(listings);
  const warnings = priceWarningQueue(listings);
  const published = listings.filter((l) => l.status === 'published');
  const byGov = GOVERNORATES.map((g) => [g, listings.filter((l) => l.governorate === g).length]);
  const maxGov = Math.max(...byGov.map(([, n]) => n), 1);

  const tabs = [
    ['overview', 'Overview', null],
    ['pending', 'Pending review', pending.length],
    ['flagged', 'Suspicious listings', flagged.length],
    ['warnings', 'Price warnings', warnings.length],
    ['models', 'Model metrics', null],
  ];

  return (
    <>
      <Header variant="admin" />
      <main className="container page" style={{ maxWidth: 1280 }}>
        <div className="two-col">
          <aside className="aside card card-pad-sm" style={{ flexBasis: 240 }}>
            <nav className="side-nav" aria-label={t("Admin")}>
              {tabs.map(([key, label, n]) => (
                <button key={key} type="button" aria-current={tab === key ? 'page' : undefined}
                  style={tab === key ? { background: key === 'flagged' ? 'var(--warn-bg)' : 'var(--ai-bg)', color: key === 'flagged' ? 'var(--warn-ink)' : 'var(--ai-ink)', fontWeight: 600 } : undefined}
                  onClick={() => setTab(key)}>
                  <span>{t(label)}</span>
                  {n != null && <span className={`badge ${key === 'flagged' && n ? 'badge-warn' : 'badge-neutral'}`}>{n}</span>}
                </button>
              ))}
            </nav>
          </aside>

          <div className="main">
            <div className="grid grid-stats" style={{ marginBottom: 28 }}>
              <div className="card stat"><div className="stat-label">{t("Total listings")}</div><div className="stat-value">{listings.length}</div></div>
              <div className="card stat"><div className="stat-label">{t("Pending review")}</div><div className="stat-value">{pending.length}</div></div>
              <div className="card stat is-warn"><div className="stat-label">{t("Suspicious")}</div><div className="stat-value">{flagged.length}</div></div>
              <div className="card stat"><div className="stat-label">{t("Published")}</div><div className="stat-value">{published.length}</div></div>
            </div>

            {tab === 'overview' && (
              <>
                <h1 className="h1" style={{ fontSize: 26, marginBottom: 6 }}>{t("Overview")}</h1>
                <p className="lead">{t("Listings by governorate across every status.")}</p>
                <div className="card card-pad">
                  {byGov.map(([g, n]) => (
                    <div key={g} style={{ marginBottom: 16 }}>
                      <div className="row-between small" style={{ marginBottom: 6 }}><span className="strong">{t(g)}</span><span className="muted">{t('{n} listings', { n })}</span></div>
                      <div className="range-bar" style={{ height: 10 }}><div className="range-fill" style={{ width: `${(n / maxGov) * 100}%` }} /></div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {tab === 'pending' && (
              <>
                <h1 className="h1" style={{ fontSize: 26, marginBottom: 6 }}>{t("Pending review")}</h1>
                <p className="lead">{t("Every new listing waits here. Approving publishes it to search and recommendations.")}</p>
                <div className="card table-wrap">
                  <table className="table" style={{ minWidth: 820 }}>
                    <thead><tr><th>{t("Listing")}</th><th>{t("Price")}</th><th>{t("Model range")}</th><th>{t("Gap")}</th><th>{t("Decision")}</th></tr></thead>
                    <tbody>
                      {pending.map((l) => (
                        <tr key={l.listing_id}>
                          <ListingCell l={l} />
                          <td className="strong" style={{ whiteSpace: 'nowrap' }}>{formatPrice(l.price, l.transaction_type)}</td>
                          <td className="small" style={{ whiteSpace: 'nowrap', color: 'var(--ai-ink)' }}>{formatRange(l.price_estimate, l.transaction_type)}</td>
                          <td className="strong">{gapLabel(l.price_gap)}</td>
                          <td><Decision id={l.listing_id} /></td>
                        </tr>
                      ))}
                      {pending.length === 0 && <tr><td colSpan={5} className="empty">{t("Nothing waiting. New submissions from “List a property” appear here.")}</td></tr>}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {tab === 'flagged' && (
              <>
                <div className="row" style={{ marginBottom: 6 }}>
                  <h1 className="h1" style={{ fontSize: 26 }}>{t("Suspicious listings")}</h1>
                  <span className="badge badge-ai">{t("Suspicious listing detection")}</span>
                </div>
                <p className="lead">{t("Highest risk first. The score combines duplicate photos, price gap and consistency checks. You make the final decision.")}</p>
                <div className="card table-wrap">
                  <table className="table" style={{ minWidth: 860 }}>
                    <thead><tr><th>{t("Listing")}</th><th>{t("Price")}</th><th>{t("Why it was flagged")}</th><th>{t("Risk score")}</th><th>{t("Decision")}</th></tr></thead>
                    <tbody>
                      {flagged.map((l) => (
                        <tr key={l.listing_id}>
                          <ListingCell l={l} />
                          <td className="strong" style={{ whiteSpace: 'nowrap' }}>{formatPrice(l.price, l.transaction_type)}</td>
                          <td className="small" style={{ maxWidth: 300 }}>{l.risk_flag?.reasons.map((r) => t(r)).join(' + ') || '—'}</td>
                          <td><RiskBadge score={l.risk_flag?.score} /></td>
                          <td><Decision id={l.listing_id} /></td>
                        </tr>
                      ))}
                      {flagged.length === 0 && <tr><td colSpan={5} className="empty">{t("No flagged listings.")}</td></tr>}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {tab === 'warnings' && (
              <>
                <h1 className="h1" style={{ fontSize: 26, marginBottom: 6 }}>{t("Price warnings")}</h1>
                <p className="lead">{t("Listings priced far from the model estimate. The owner saw a warning before submitting —")}{' '}<Link to="/price-warnings">{t("see how it works")}</Link>.</p>
                <div className="card table-wrap">
                  <table className="table" style={{ minWidth: 900 }}>
                    <thead><tr><th>{t("Listing")}</th><th>{t("Asking price")}</th><th>{t("Model estimate")}</th><th>{t("Gap")}</th><th>{t("Owner response")}</th><th>{t("Decision")}</th></tr></thead>
                    <tbody>
                      {warnings.map((l) => (
                        <tr key={l.listing_id}>
                          <ListingCell l={l} />
                          <td className="strong" style={{ whiteSpace: 'nowrap', color: 'var(--warn-ink)' }}>{formatPrice(l.price, l.transaction_type)}</td>
                          <td className="strong" style={{ whiteSpace: 'nowrap', color: 'var(--ai-ink)' }}>{formatPrice(l.price_estimate?.estimate, l.transaction_type)}</td>
                          <td className="strong">{gapLabel(l.price_gap)}</td>
                          <td>{l.owner_response === 'edited' ? <span className="badge badge-ai">{t("Edited the price")}</span> : <span className="badge badge-danger">{t("Kept the price")}</span>}</td>
                          <td><Decision id={l.listing_id} /></td>
                        </tr>
                      ))}
                      {warnings.length === 0 && <tr><td colSpan={6} className="empty">{t("No price warnings waiting.")}</td></tr>}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {tab === 'models' && (
              <>
                <h1 className="h1" style={{ fontSize: 26, marginBottom: 6 }}>{t("Model metrics")}</h1>
                <p className="lead">{t("The two price models are evaluated separately (NFR-10). Fill these in after training.")}</p>
                <div className="grid grid-form-2">
                  {['Sale-price model', 'Monthly-rent model'].map((m) => (
                    <div key={m} className="card card-pad">
                      <h2 className="h3" style={{ marginBottom: 14 }}>{t(m)}</h2>
                      {['MAE', 'RMSE', 'R²', 'MAPE'].map((k) => (
                        <div key={k} className="row-between" style={{ padding: '10px 0', borderBottom: '1px solid var(--line)' }}><span className="muted">{k}</span><span className="strong">{t("[value]")}</span></div>
                      ))}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
