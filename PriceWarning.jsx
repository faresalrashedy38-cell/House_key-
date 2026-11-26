import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import PriceCheck from '../components/PriceCheck';
import { WarnIcon } from '../components/Icons';
import { useApp } from '../context/AppContext';
import { OWNERS } from '../data/mockData';
import { estimatePrice } from '../utils/ai';
import { formatPrice } from '../utils/format';
import { gapLabel, priceWarningQueue } from '../utils/queues';
import { t, listingTitle, listingDescription } from '../i18n';

const RULES = [
  ['Up to 15%', 'No warning — the price is inside the expected range', 'Nothing extra', 'Pending review (normal)'],
  ['15% – 30%', 'Soft note: “Your price is above / below the expected range”', 'Nothing extra', 'Pending review (normal)'],
  ['30% – 50%', 'Red warning + confirmation before submitting', 'Added to the price warnings queue', 'Pending review (priority)'],
  ['Over 50%', 'Red warning + confirmation; the gap is stored with the listing', 'High risk score + sent to suspicious listing detection', 'Flagged'],
];

// Example for the owner's side: a Faisal apartment priced well under the model.
const EXAMPLE = { transaction_type: 'sale', district: 'Faisal', area_sqm: 150, property_type: 'Apartment', finishing_status: 'Super lux', floor: 4 };

export default function PriceWarning() {
  const { listings, reviewListing, user, notify } = useApp();
  const queue = priceWarningQueue(listings);
  const example = estimatePrice(EXAMPLE);

  return (
    <>
      <Header />
      <main className="container page" style={{ maxWidth: 1280 }}>
        <span className="badge badge-warn" style={{ marginBottom: 14 }}><WarnIcon size={14} />{' '}{t("Unrealistic price warning")}</span>
        <h1 className="h1" style={{ fontSize: 32 }}>{t("When an owner sets a price far from the market")}</h1>
        <p className="lead">
          {t("The price model compares the owner's asking price with the expected price for the property. A large gap triggers a warning on both sides: the owner sees it before submitting, and the administrator sees it in the review queue.")}
        </p>

        <div className="two-col" style={{ marginBottom: 40 }}>
          <section className="main">
            <div className="row" style={{ marginBottom: 12 }}>
              <span className="badge badge-dark">{t("Owner's screen")}</span>
              <span className="small muted">{t("On “List a property”, before submitting —")}{' '}<Link to="/list-property">{t("try it live")}</Link></span>
            </div>
            <div className="card card-pad">
              <div className="field" style={{ marginBottom: 16 }}>
                <label className="label" htmlFor="ex-price">{t("Asking price (EGP)")}</label>
                <input id="ex-price" className="input is-error" value="1,050,000" readOnly />
              </div>
              <PriceCheck price={1050000} estimate={example} transactionType="sale" onEdit={() => notify(t('In the real form this focuses the price field'))} onKeep={() => notify(t('In the real form this asks for confirmation on submit'))} />
            </div>
          </section>

          <section className="aside-right" style={{ flexBasis: 420 }}>
            <div className="row" style={{ marginBottom: 12 }}>
              <span className="badge badge-dark">{t("Admin's screen")}</span>
              <span className="small muted">{t("Price warnings queue (live demo data)")}</span>
            </div>
            <div className="card card-pad">
              <div className="row-between" style={{ marginBottom: 16 }}>
                <h2 className="h3">{t("Price warnings")}</h2>
                <span className="badge badge-warn">{t('{n} waiting', { n: queue.length })}</span>
              </div>
              {queue.length === 0 && <p className="muted small">{t("The queue is empty.")}</p>}
              {queue.slice(0, 4).map((l) => (
                <div key={l.listing_id} style={{ border: '1px solid var(--line)', borderRadius: 12, padding: 16, marginBottom: 12 }}>
                  <div className="strong">{listingTitle(l)}</div>
                  <div className="small muted" style={{ marginBottom: 12 }}>{t(l.governorate)} · {t(l.district)} · {t(OWNERS[l.owner_id]?.name || 'Owner')}</div>
                  <div className="row" style={{ background: 'var(--soft)', borderRadius: 9, padding: '10px 12px', gap: 18, marginBottom: 12 }}>
                    <div><div className="small muted">{t("Entered")}</div><div className="strong">{formatPrice(l.price, l.transaction_type)}</div></div>
                    <div><div className="small muted">{t("Estimate")}</div><div className="strong" style={{ color: 'var(--ai-ink)' }}>{formatPrice(l.price_estimate?.estimate, l.transaction_type)}</div></div>
                    <div><div className="small muted">{t("Gap")}</div><div className="strong" style={{ color: 'var(--warn-ink)' }}>{gapLabel(l.price_gap)}</div></div>
                  </div>
                  <div style={{ marginBottom: 12 }}>
                    {l.owner_response === 'edited'
                      ? <span className="badge badge-ai">{t("Owner saw the warning and edited the price")}</span>
                      : <span className="badge badge-danger">{t("Submitted despite the warning")}</span>}
                  </div>
                  {user?.role === 'admin' ? (
                    <div className="row">
                      <button type="button" className="btn btn-approve" style={{ flex: 1 }} onClick={() => reviewListing(l.listing_id, 'approve')}>{t("Approve")}</button>
                      <button type="button" className="btn btn-reject" style={{ flex: 1 }} onClick={() => reviewListing(l.listing_id, 'reject')}>{t("Reject")}</button>
                    </div>
                  ) : (
                    <Link to="/admin" className="small">{t("Decide in the admin dashboard")}</Link>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>

        <h2 className="h2" style={{ fontSize: 24 }}>{t("Warning rules")}</h2>
        <p className="lead">{t('Gap = the difference between the asking price and the model estimate, divided by the estimate. In every case the administrator makes the final decision — the automated score never rejects a listing on its own.')}</p>
        <div className="card table-wrap">
          <table className="table" style={{ minWidth: 820 }}>
            <thead><tr><th>{t("Gap")}</th><th>{t("Owner sees")}</th><th>{t("Admin sees")}</th><th>{t("Listing status")}</th></tr></thead>
            <tbody>
              {RULES.map(([g, o, a, s]) => (
                <tr key={g}><td className="strong" style={{ whiteSpace: 'nowrap' }}>{t(g)}</td><td className="small">{t(o)}</td><td className="small">{t(a)}</td><td className="small strong">{t(s)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
      <Footer />
    </>
  );
}
