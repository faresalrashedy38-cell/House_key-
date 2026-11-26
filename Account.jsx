import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import PropertyCard from '../components/PropertyCard';
import RoleGate from '../components/RoleGate';
import { useApp } from '../context/AppContext';
import { GOVERNORATES, districtsOf } from '../data/locations';
import { rankByPreferences } from '../utils/ai';
import { parseNumber } from '../utils/format';
import { t, listingTitle, listingDescription , initialsOf } from '../i18n';

export default function Account() {
  return (
    <RoleGate role="buyer">
      <AccountPage />
    </RoleGate>
  );
}

function AccountPage() {
  const { user, logout, favorites, compare, getListing, toggleFavorite, preferences, setPreferences, listings, notify } = useApp();
  const navigate = useNavigate();
  const saved = favorites.map(getListing).filter(Boolean);
  const [draft, setDraft] = useState(() => ({
    ...preferences,
    budgetMin: String(preferences.budgetMin ?? ''),
    budgetMax: String(preferences.budgetMax ?? ''),
    areaMin: String(preferences.areaMin ?? ''),
    areaMax: String(preferences.areaMax ?? ''),
  }));
  const set = (k, v) => setDraft((d) => ({ ...d, [k]: v }));
  const recommended = rankByPreferences(listings, preferences);
  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const toggleDistrict = (d) =>
    set('districts', draft.districts.includes(d) ? draft.districts.filter((x) => x !== d) : [...draft.districts, d]);

  const save = (e) => {
    e.preventDefault();
    setPreferences({
      ...draft,
      budgetMin: parseNumber(draft.budgetMin),
      budgetMax: parseNumber(draft.budgetMax),
      areaMin: parseNumber(draft.areaMin),
      areaMax: parseNumber(draft.areaMax),
    });
    notify(t('Preferences saved — recommendations updated'));
  };

  return (
    <>
      <Header />
      <main className="container page">
        <div className="two-col">
          <aside className="aside card card-pad-sm">
            <div className="profile-row">
              <div className="avatar">{initialsOf(user)}</div>
              <div><div className="strong">{t(user.name)}</div><div className="small muted">{t("Buyer / tenant")}</div></div>
            </div>
            <nav className="side-nav" aria-label={t("Account")}>
              <button type="button" onClick={() => scrollTo('saved')}>{t("Saved properties")}{' '}<span className="badge badge-neutral">{saved.length}</span></button>
              <button type="button" onClick={() => scrollTo('prefs')}>{t("My preferences")}</button>
              <Link to="/compare">{t("Compare")}{' '}<span className="badge badge-neutral">{compare.length}</span></Link>
              <button type="button" className="logout" onClick={() => { logout(); navigate('/'); }}>{t("Log out")}</button>
            </nav>
          </aside>

          <div className="main">
            <div className="grid grid-stats" style={{ marginBottom: 28 }}>
              <div className="card stat"><div className="stat-label">{t("Saved properties")}</div><div className="stat-value">{saved.length}</div></div>
              <div className="card stat"><div className="stat-label">{t("In comparison")}</div><div className="stat-value">{compare.length}</div></div>
              <div className="card stat"><div className="stat-label">{t("Matching listings")}</div><div className="stat-value">{recommended.length}</div></div>
            </div>

            <div className="row-between" id="saved" style={{ marginBottom: 16, scrollMarginTop: 20 }}>
              <h1 className="h1" style={{ fontSize: 26 }}>{t("Saved properties")}</h1>
              <Link to="/compare">{t("Compare saved")}</Link>
            </div>
            {saved.length ? (
              <div className="grid grid-cards-3" style={{ marginBottom: 36 }}>
                {saved.map((l) => (
                  <div key={l.listing_id}>
                    <PropertyCard listing={l} compact />
                    <button type="button" className="btn btn-ghost" style={{ padding: '6px 2px', minHeight: 36 }} onClick={() => toggleFavorite(l.listing_id)}>{t("Remove")}</button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="card empty" style={{ marginBottom: 36 }}>{t("No saved properties yet. Press “Save” on any listing.")}</div>
            )}

            <div className="row" id="prefs" style={{ marginBottom: 6, scrollMarginTop: 20 }}>
              <h2 className="h2" style={{ fontSize: 26 }}>{t("My preferences")}</h2>
              <span className="badge badge-ai">{t("Feeds your recommendations")}</span>
            </div>
            <p className="lead">{t("Recommendations are matched against these. Without them, the platform asks you to fill them in before showing any.")}</p>

            <form className="card card-pad" onSubmit={save}>
              <div className="grid grid-form-2" style={{ marginBottom: 18 }}>
                <div className="field">
                  <label className="label" htmlFor="p-deal">{t("Deal type")}</label>
                  <select id="p-deal" className="select" value={draft.transaction_type} onChange={(e) => set('transaction_type', e.target.value)}>
                    <option value="sale">{t("Buy")}</option>
                    <option value="rent">{t("Rent")}</option>
                  </select>
                </div>
                <div className="field">
                  <label className="label" htmlFor="p-gov">{t("Preferred governorate")}</label>
                  <select id="p-gov" className="select" value={draft.governorate} onChange={(e) => setDraft((d) => ({ ...d, governorate: e.target.value, districts: [] }))}>
                    {GOVERNORATES.map((g) => <option key={g} value={g}>{t(g)}</option>)}
                  </select>
                </div>
              </div>

              <div className="field" style={{ marginBottom: 18 }}>
                <span className="label">{t("Preferred districts")}</span>
                <div className="toggle-group">
                  {districtsOf(draft.governorate).map((d) => (
                    <button key={d} type="button" className={`toggle${draft.districts.includes(d) ? ' is-on' : ''}`} aria-pressed={draft.districts.includes(d)} onClick={() => toggleDistrict(d)}>{t(d)}</button>
                  ))}
                </div>
              </div>

              <div className="grid grid-form-2" style={{ marginBottom: 18 }}>
                <div className="field">
                  <span className="label">{t(draft.transaction_type === 'rent' ? 'Monthly budget (EGP)' : 'Budget (EGP)')}</span>
                  <div className="inline-pair">
                    <label className="sr-only" htmlFor="p-bmin">{t("Minimum budget")}</label>
                    <input id="p-bmin" className="input" inputMode="numeric" placeholder={t("Min")} value={draft.budgetMin} onChange={(e) => set('budgetMin', e.target.value)} />
                    <label className="sr-only" htmlFor="p-bmax">{t("Maximum budget")}</label>
                    <input id="p-bmax" className="input" inputMode="numeric" placeholder={t("Max")} value={draft.budgetMax} onChange={(e) => set('budgetMax', e.target.value)} />
                  </div>
                </div>
                <div className="field">
                  <span className="label">{t("Size (m²)")}</span>
                  <div className="inline-pair">
                    <label className="sr-only" htmlFor="p-amin">{t("Minimum size")}</label>
                    <input id="p-amin" className="input" inputMode="numeric" placeholder={t("Min")} value={draft.areaMin} onChange={(e) => set('areaMin', e.target.value)} />
                    <label className="sr-only" htmlFor="p-amax">{t("Maximum size")}</label>
                    <input id="p-amax" className="input" inputMode="numeric" placeholder={t("Max")} value={draft.areaMax} onChange={(e) => set('areaMax', e.target.value)} />
                  </div>
                </div>
              </div>

              <div className="field" style={{ marginBottom: 22 }}>
                <span className="label">{t("Bedrooms")}</span>
                <div className="toggle-group">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" className={`toggle${draft.bedrooms === n ? ' is-on' : ''}`} aria-pressed={draft.bedrooms === n} onClick={() => set('bedrooms', draft.bedrooms === n ? null : n)}>{n === 5 ? '5+' : n}</button>
                  ))}
                </div>
              </div>

              <button type="submit" className="btn btn-primary">{t("Save preferences")}</button>
            </form>

            <h2 className="h3" style={{ margin: '32px 0 14px' }}>{t("Top matches for your saved preferences")}</h2>
            {recommended.length ? (
              <div className="grid grid-cards-3">
                {recommended.slice(0, 3).map(({ listing, match }) => <PropertyCard key={listing.listing_id} listing={listing} match={match} />)}
              </div>
            ) : (
              <div className="card empty">{t("No listing reaches the minimum match. Try widening your budget or adding districts.")}</div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
