import { useState } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { SparkIcon } from '../components/Icons';
import { DISTRICTS, FINISHING, FURNISHING, GOVERNORATES, PAYMENT, PROPERTY_TYPES, RENTAL_TERMS, districtsOf } from '../data/locations';
import { estimatePrice } from '../utils/ai';
import { formatPrice, formatRange, formatNumber } from '../utils/format';
import { t, listingTitle, listingDescription } from '../i18n';

const START = {
  transaction_type: 'sale', governorate: 'Cairo', district: 'Nasr City', property_type: 'Apartment',
  area_sqm: '', bedrooms: '', bathrooms: '', floor: '',
  finishing_status: 'Super lux', payment: 'Cash', furnishing: 'Furnished', rental_term: 'Monthly',
};

export default function Estimator() {
  const [form, setForm] = useState(START);
  const [result, setResult] = useState(null); // Changed to null because the initial values are empty now
  const [error, setError] = useState('');
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const isRent = form.transaction_type === 'rent';

  const submit = (e) => {
    e.preventDefault();
    if (!Number(form.area_sqm)) { setError('Enter the size in m²'); return; }
    setError('');
    setResult(estimatePrice({
        ...form, 
        bedrooms: Number(form.bedrooms) || 0,
        bathrooms: Number(form.bathrooms) || 0
    }));
  };

  const select = (id, label, key, options, note) => (
    <div className="field">
      <label className="label" htmlFor={id}>{t(label)} {note && <span className="opt">({t(note)})</span>}</label>
      <select id={id} className="select" value={form[key]} onChange={(e) => set(key, e.target.value)}>
        {options.map((o) => (Array.isArray(o) ? <option key={o[0]} value={o[0]}>{t(o[1])}</option> : <option key={o} value={o}>{t(o)}</option>))}
      </select>
    </div>
  );

  return (
    <>
      <Header />
      <main className="container page" style={{ maxWidth: 1100 }}>
        <span className="badge badge-ai" style={{ marginBottom: 14 }}><SparkIcon size={14} />{' '}{t("Price estimation models")}</span>
        <h1 className="h1" style={{ fontSize: 34 }}>{t("Estimate a property price")}</h1>
        <p className="lead">{t("Enter the property details to get its expected price range. There are two separate models — one for sale prices and one for monthly rent — each trained on its own data.")}</p>

        <div className="two-col">
          <form className="main card card-pad" onSubmit={submit} noValidate>
            <fieldset className="fieldset" style={{ marginBottom: 20 }}>
              <legend>{t("Deal type — picks the model")}</legend>
              <div className="radio-cards">
                {[['sale', 'Sale — sale-price model'], ['rent', 'Rent — monthly-rent model']].map(([v, lbl]) => (
                  <label key={v} className={`radio-card${form.transaction_type === v ? ' is-selected' : ''}`}>
                    <input type="radio" name="deal" checked={form.transaction_type === v} onChange={() => { set('transaction_type', v); setResult(null); }} />
                    <span className="rc-title">{t(lbl)}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="grid grid-form-2" style={{ marginBottom: 16 }}>
              <div className="field">
                <label className="label" htmlFor="e-gov">{t("Governorate")}</label>
                <select id="e-gov" className="select" value={form.governorate} onChange={(e) => setForm((f) => ({ ...f, governorate: e.target.value, district: districtsOf(e.target.value)[0] }))}>
                  {GOVERNORATES.map((g) => <option key={g} value={g}>{t(g)}</option>)}
                </select>
              </div>
              {select('e-district', 'District', 'district', districtsOf(form.governorate))}
            </div>

            <div className="grid grid-form-2" style={{ marginBottom: 16 }}>
              {select('e-type', 'Property type', 'property_type', PROPERTY_TYPES)}
              <div className="field">
                <label className="label" htmlFor="e-area">{t("Size (m²)")}</label>
                <input id="e-area" className={`input${error ? ' is-error' : ''}`} inputMode="numeric" placeholder="" value={form.area_sqm} onChange={(e) => set('area_sqm', e.target.value)} aria-describedby={error ? 'e-area-err' : undefined} />
                {error && <span id="e-area-err" className="hint-error">{t(error)}</span>}
              </div>
            </div>

            <div className="grid grid-form-3" style={{ marginBottom: 16 }}>
              <div className="field">
                <label className="label" htmlFor="e-beds">{t("Bedrooms")}</label>
                <input id="e-beds" type="number" min="0" className="input" placeholder="" value={form.bedrooms} onChange={(e) => set('bedrooms', e.target.value)} />
              </div>
              <div className="field">
                <label className="label" htmlFor="e-baths">{t("Bathrooms")}</label>
                <input id="e-baths" type="number" min="0" className="input" placeholder="" value={form.bathrooms} onChange={(e) => set('bathrooms', e.target.value)} />
              </div>
              <div className="field">
                <label className="label" htmlFor="e-floor">{t("Floor")}</label>
                <input id="e-floor" className="input" inputMode="numeric" placeholder="" value={form.floor} onChange={(e) => set('floor', e.target.value)} />
              </div>
            </div>

            <div className="grid grid-form-2" style={{ marginBottom: 24 }}>
              {isRent ? (
                <>
                  {select('e-furnish', 'Furnishing', 'furnishing', FURNISHING, 'rent')}
                  {select('e-term', 'Rental term', 'rental_term', RENTAL_TERMS, 'rent')}
                </>
              ) : (
                <>
                  {select('e-finish', 'Finishing', 'finishing_status', FINISHING, 'sale')}
                  {select('e-pay', 'Payment', 'payment', PAYMENT, 'sale')}
                </>
              )}
            </div>

            <button type="submit" className="btn btn-primary btn-block btn-lg">{t("Estimate price")}</button>
          </form>

          <aside className="aside-right" style={{ flexBasis: 380 }} aria-live="polite">
            <div className="dark-panel" style={{ marginBottom: 16 }}>
              {result ? (
                <>
                  <div className="muted small" style={{ marginBottom: 8 }}>{t(isRent ? 'Expected monthly rent range' : 'Expected sale price range')}</div>
                  <div className="price" style={{ fontSize: 'clamp(26px, 3vw, 33px)', color: 'var(--panel-ink)', whiteSpace: 'normal', lineHeight: 1.2, marginBottom: 6 }}>{formatRange(result, form.transaction_type)}</div>
                  <div className="muted small" style={{ marginBottom: 20 }}>{t("Approximate range, not a valuation")}</div>
                  <div style={{ paddingTop: 18, borderTop: '1px solid var(--panel-line)' }}>
                    <div className="muted small" style={{ marginBottom: 6 }}>{t("Closest estimate within the range")}</div>
                    <div className="strong" style={{ color: 'var(--panel-ink)', fontSize: 19, marginBottom: 12 }}>{formatPrice(result.estimate, form.transaction_type)}</div>
                    <div className="range-bar" style={{ background: 'var(--panel-line)', marginBottom: 10 }}><div className="range-fill" style={{ width: '50%', background: 'var(--accent-soft)' }} /></div>
                    <div className="muted small">{t('Expected price per m²: EGP {n}', { n: formatNumber(result.per_sqm) })}</div>
                  </div>
                </>
              ) : (
                <div className="muted">{t("Fill in the details and press “Estimate price”.")}</div>
              )}
            </div>

            {result && (
              <div className="card card-pad" style={{ marginBottom: 16 }}>
                <h2 className="h3" style={{ fontSize: 17, marginBottom: 16 }}>{t("What drove the estimate")}</h2>
                {result.drivers.map((d) => (
                  <div key={d.label} style={{ marginBottom: 14 }}>
                    <div className="row-between small" style={{ marginBottom: 6 }}><span className="strong">{d.label}</span><span className="muted">{d.value}</span></div>
                    <div className="range-bar" style={{ height: 6 }}><div className="range-fill" style={{ width: `${d.weight * 100}%` }} /></div>
                  </div>
                ))}
              </div>
            )}

            <div className="card card-pad">
              <div className="strong" style={{ marginBottom: 8 }}>{t("Model accuracy")}</div>
              <p className="small muted" style={{ margin: '0 0 10px' }}>
                {t("Sale model — MAE")}{' '}<strong>{t("[value]")}</strong>{' '}{t("· RMSE")}{' '}<strong>{t("[value]")}</strong>{' '}{t("· R²")}{' '}<strong>{t("[value]")}</strong>{' '}{t("· MAPE")}{' '}<strong>{t("[value]")}</strong><br />
                {t("Rent model — the same metrics, evaluated separately.")}
              </p>
              <p className="small muted" style={{ margin: 0 }}>{t("Estimates support your decision. They don't replace an inspection or a professional appraisal.")}</p>
            </div>
          </aside>
        </div>
        <p className="small muted" style={{ marginTop: 18 }}>{t('The data is based on the current market price and property prices in your area.')}</p>
      </main>
      <Footer />
    </>
  );
}