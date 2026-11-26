import { Link, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import RoleGate from '../components/RoleGate';
import { StatusBadge } from '../components/Badges';
import { useApp } from '../context/AppContext';
import { formatNumber, formatPrice } from '../utils/format';
import { t, listingTitle, listingDescription , initialsOf } from '../i18n';

export default function MyListings() {
  return (
    <RoleGate role="owner">
      <MyListingsPage />
    </RoleGate>
  );
}

function MyListingsPage() {
  const { user, listings, logout } = useApp();
  const navigate = useNavigate();
  const mine = listings.filter((l) => l.owner_id === user.id);
  const count = (s) => mine.filter((l) => l.status === s).length;
  const views = mine.reduce((sum, l) => sum + (l.views || 0), 0);

  return (
    <>
      <Header />
      <main className="container page">
        <div className="two-col">
          <aside className="aside card card-pad-sm">
            <div className="profile-row">
              <div className="avatar">{initialsOf(user)}</div>
              <div><div className="strong">{t(user.name)}</div><div className="small muted">{t("Owner / agent")}</div></div>
            </div>
            <nav className="side-nav" aria-label={t("Owner")}>
              <Link to="/my-listings" className="active">{t("My listings")}</Link>
              <Link to="/list-property">{t("List a property")}</Link>
              <Link to="/estimate">{t("Price estimate")}</Link>
              <button type="button" className="logout" onClick={() => { logout(); navigate('/'); }}>{t("Log out")}</button>
            </nav>
          </aside>

          <div className="main">
            <div className="grid grid-stats" style={{ marginBottom: 28 }}>
              <div className="card stat"><div className="stat-label">{t("Published")}</div><div className="stat-value">{count('published')}</div></div>
              <div className="card stat"><div className="stat-label">{t("Pending review")}</div><div className="stat-value">{count('pending')}</div></div>
              <div className="card stat is-warn"><div className="stat-label">{t("Flagged")}</div><div className="stat-value">{count('flagged')}</div></div>
              <div className="card stat"><div className="stat-label">{t("Total views")}</div><div className="stat-value">{formatNumber(views)}</div></div>
            </div>

            <div className="row-between" style={{ alignItems: 'center', marginBottom: 6 }}>
              <h1 className="h1" style={{ fontSize: 26 }}>{t("My listings")}</h1>
              <Link to="/list-property" className="btn btn-primary">{t("+ List a property")}</Link>
            </div>
            <p className="lead">{t("Every new listing starts as Pending review. It appears in search only after an administrator approves it.")}</p>

            <div className="card table-wrap" style={{ marginBottom: 22 }}>
              <table className="table">
                <thead><tr><th>{t("Listing")}</th><th>{t("Price")}</th><th>{t("Status")}</th><th>{t("Views")}</th><th><span className="sr-only">{t("Action")}</span></th></tr></thead>
                <tbody>
                  {mine.map((l) => (
                    <tr key={l.listing_id}>
                      <td><div className="cell-title">{listingTitle(l)}</div><div className="cell-sub">{t(l.governorate)} · {t(l.district)} · {l.listing_id}</div></td>
                      <td className="strong" style={{ whiteSpace: 'nowrap' }}>{formatPrice(l.price, l.transaction_type)}</td>
                      <td>
                        <div className="row" style={{ gap: 6 }}>
                          <StatusBadge status={l.status} />
                          {l.owner_response === 'kept' && <Link to="/price-warnings" className="badge badge-danger">{t("Price warning")}</Link>}
                        </div>
                      </td>
                      <td>{l.status === 'published' || l.status === 'sold' || l.status === 'rented' ? formatNumber(l.views) : '—'}</td>
                      <td><Link to={`/property/${l.listing_id}`}>{t(l.status === 'rejected' ? 'View notes' : 'View')}</Link></td>
                    </tr>
                  ))}
                  {mine.length === 0 && <tr><td colSpan={5} className="empty">{t("No listings yet.")}</td></tr>}
                </tbody>
              </table>
            </div>

            <div className="card card-pad">
              <div className="strong" style={{ marginBottom: 12 }}>{t("Listing lifecycle")}</div>
              <div className="row small" style={{ gap: 8 }}>
                <StatusBadge status="pending" /><span aria-hidden="true" className="flow-arrow">→</span>
                <StatusBadge status="flagged" /><span>{t("if the risk score is high")}</span><span aria-hidden="true" className="flow-arrow">→</span>
                <StatusBadge status="published" /><span>{t("or")}</span><StatusBadge status="rejected" /><span aria-hidden="true" className="flow-arrow">→</span>
                <StatusBadge status="sold" /><span>/</span><StatusBadge status="rented" />
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
