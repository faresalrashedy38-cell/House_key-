import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import Modal from '../components/Modal';
import PriceCheck from '../components/PriceCheck';
import { StatusBadge } from '../components/Badges';
import { SparkIcon, UploadIcon, WarnIcon } from '../components/Icons';
import { useApp } from '../context/AppContext';
import { FINISHING, FURNISHING, GOVERNORATES, PAYMENT, PROPERTY_TYPES, RENTAL_TERMS, districtsOf } from '../data/locations';
import { estimatePrice, priceGap, warningLevel } from '../utils/ai';
import { parseNumber } from '../utils/format';
import { t, listingTitle, listingDescription } from '../i18n';

const EMPTY = {
  transaction_type: 'sale', governorate: 'Cairo', district: 'Nasr City', street: '', property_type: 'Apartment',
  area_sqm: '', floor: '', bedrooms: '', bathrooms: '',
  finishing_status: 'Super lux', payment: 'Cash or installments', furnishing: 'Furnished', rental_term: 'Monthly',
  price: '', title: '', description: '', phone: '',
};

export default function AddListing() {
  const { submitListing, user } = useApp();
  const [form, setForm] = useState(EMPTY);
  const [estimate, setEstimate] = useState(null);
  const [kept, setKept] = useState(false);
  const [sawWarning, setSawWarning] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [errors, setErrors] = useState({});
  const [files, setFiles] = useState([]);
  const [submitted, setSubmitted] = useState(null);
  const priceRef = useRef(null);

  const isRent = form.transaction_type === 'rent';
  const price = parseNumber(form.price);
  const level = estimate && price ? warningLevel(priceGap(price, estimate)) : 'none';
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  // Changing a field the model uses makes the old estimate stale.
  const modelInputs = [form.transaction_type, form.district, form.area_sqm, form.property_type, form.floor, form.finishing_status, form.furnishing].join('|');
  useEffect(() => { setEstimate(null); setKept(false); }, [modelInputs]);
  useEffect(() => { if (level === 'warning' || level === 'flagged') setSawWarning(true); }, [level]);
  useEffect(() => { setKept(false); }, [form.price]);

  const previews = useMemo(() => files.map((f) => ({ name: f.name, url: URL.createObjectURL(f) })), [files]);
  useEffect(() => () => previews.forEach((p) => URL.revokeObjectURL(p.url)), [previews]);

  const runEstimate = () => {
    if (!parseNumber(form.area_sqm)) { setErrors((e) => ({ ...e, area_sqm: 'Enter the size first' })); return null; }
    const est = estimatePrice({ ...form, area_sqm: parseNumber(form.area_sqm), floor: parseNumber(form.floor) || 0 });
    setEstimate(est);
    return est;
  };

  const validate = () => {
    const err = {};
    if (!parseNumber(form.area_sqm)) err.area_sqm = 'Enter the size in m²';
    if (!price) err.price = 'Enter the asking price';
    if (files.length && files.length < 4) err.files = 'Add at least 4 photos (or leave it empty for the demo)';
    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const buildListing = () => ({
    ...form,
    area_sqm: parseNumber(form.area_sqm),
    floor: parseNumber(form.floor) || 0,
    bedrooms: Number(form.bedrooms) || 0,
    bathrooms: Number(form.bathrooms) || 0,
    price,
    finishing_status: isRent ? null : form.finishing_status,
    payment: isRent ? null : form.payment,
    furnishing: isRent ? form.furnishing : null,
    rental_term: isRent ? form.rental_term : null,
    governorate: form.governorate,
    title: form.title.trim() || `${form.bedrooms || 0}-bed ${form.property_type.toLowerCase()} for ${isRent ? 'rent' : 'sale'}`,
    photos: files.length || 4,
    phone: form.phone.trim(),
  });

  const finish = async (response) => {
    // قراءة الصور وتحويلها لـ Base64 عشان تتسيف وتظهر في باقي الصفحات بدون Backend
    const base64Photos = await Promise.all(files.map(f => new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.readAsDataURL(f);
    })));

    const listingData = {
      ...buildListing(),
      photoUrls: base64Photos.length > 0 ? base64Photos : undefined
    };

    const listing = submitListing(listingData, response);
    setConfirming(false);
    setSubmitted(listing);
    window.scrollTo(0, 0);
  };

  const submit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const est = estimate || runEstimate();
    const lvl = est && price ? warningLevel(priceGap(price, est)) : 'none';
    if (lvl === 'warning' || lvl === 'flagged') { setConfirming(true); return; }
    finish(sawWarning ? 'edited' : null);
  };

  if (submitted) {
    return (
      <>
        <Header />
        <main className="container-narrow page">
          <div className="card" style={{ padding: 36, textAlign: 'center' }}>
            <div className="icon-circle" style={{ background: submitted.status === 'flagged' ? 'var(--warn-bg)' : 'var(--ai-bg)' }}>
              {submitted.status === 'flagged' ? <WarnIcon color="var(--warn-ink)" /> : <SparkIcon size={22} color="var(--ai-ink)" />}
            </div>
            <h1 className="h1" style={{ marginBottom: 8 }}>{t("Submitted for review")}</h1>
            <p style={{ marginBottom: 14 }}>{listingTitle(submitted)} · {submitted.listing_id}</p>
            <div style={{ marginBottom: 18 }}><StatusBadge status={submitted.status} /></div>
            <p className="muted" style={{ maxWidth: 520, margin: '0 auto 24px' }}>
              Every listing is checked automatically and reviewed by an administrator before it appears in search.
              {submitted.status === 'flagged' ? ' Because the price is far from the estimate, this one is flagged for priority review.' : ''}
            </p>
            <div className="row" style={{ justifyContent: 'center' }}>
              <Link to="/my-listings" className="btn btn-primary">{t("View my listings")}</Link>
              <Link to="/admin" className="btn btn-outline">{t("Open the admin queue (demo)")}</Link>
              <button type="button" className="btn btn-ghost" onClick={() => { setSubmitted(null); setForm(EMPTY); setFiles([]); setEstimate(null); setSawWarning(false); }}>{t("List another")}</button>
            </div>
          </div>
        </main>
      </>
    );
  }

  const select = (id, label, key, options, note) => (
    <div className="field">
      <label className="label" htmlFor={id}>{t(label)} {note && <span className="opt">({t(note)})</span>}</label>
      <select id={id} className="select" value={form[key]} onChange={(e) => set(key, e.target.value)}>
        {options.map((o) => <option key={o} value={o}>{t(o)}</option>)}
      </select>
    </div>
  );

  return (
    <>
      <Header />
      <main className="container-narrow page">
        <h1 className="h1" style={{ fontSize: 32 }}>{t("List a property")}</h1>
        <p className="lead">{t('The more accurate the details, the more people your listing reaches.')}{!user && t(' You can try it without an account — it will show under the demo owner.')}</p>

        <div className="steps" aria-hidden="true">
          <span className="step is-on">{t("1 · Property details")}</span><span className="sep" />
          <span className="step">{t("2 · Photos")}</span><span className="sep" />
          <span className="step">{t("3 · Admin review")}</span>
        </div>

        <form onSubmit={submit} noValidate>
          <section className="card card-pad" style={{ marginBottom: 20 }}>
            <h2 className="h3" style={{ fontSize: 20, marginBottom: 20 }}>{t("Basic details")}</h2>

            <fieldset className="fieldset" style={{ marginBottom: 20 }}>
              <legend>{t("Deal type")}</legend>
              <div className="radio-cards">
                {[['sale', 'Sale'], ['rent', 'Rent']].map(([v, lbl]) => (
                  <label key={v} className={`radio-card${form.transaction_type === v ? ' is-selected' : ''}`}>
                    <input type="radio" name="deal" checked={form.transaction_type === v} onChange={() => set('transaction_type', v)} />
                    <span className="rc-title">{t(lbl)}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="grid grid-form-3" style={{ marginBottom: 18 }}>
              <div className="field">
                <label className="label" htmlFor="a-gov">{t("Governorate")}</label>
                <select id="a-gov" className="select" value={form.governorate} onChange={(e) => setForm((f) => ({ ...f, governorate: e.target.value, district: districtsOf(e.target.value)[0] }))}>
                  {GOVERNORATES.map((g) => <option key={g} value={g}>{t(g)}</option>)}
                </select>
              </div>
              {select('a-district', 'District', 'district', districtsOf(form.governorate))}
              <div className="field">
                <label className="label" htmlFor="a-street">{t("Street / area")}</label>
                <input id="a-street" className="input" placeholder="" value={form.street} onChange={(e) => set('street', e.target.value)} />
              </div>
            </div>

            <div className="grid grid-form-3" style={{ marginBottom: 18 }}>
              {select('a-type', 'Property type', 'property_type', PROPERTY_TYPES)}
              <div className="field">
                <label className="label" htmlFor="a-area">{t("Size (m²)")}</label>
                <input id="a-area" className={`input${errors.area_sqm ? ' is-error' : ''}`} inputMode="numeric" placeholder="" value={form.area_sqm} onChange={(e) => set('area_sqm', e.target.value)} aria-describedby={errors.area_sqm ? 'a-area-err' : undefined} />
                {errors.area_sqm && <span id="a-area-err" className="hint-error">{t(errors.area_sqm)}</span>}
              </div>
              <div className="field">
                <label className="label" htmlFor="a-floor">{t("Floor")}</label>
                <input id="a-floor" className="input" inputMode="numeric" placeholder="" value={form.floor} onChange={(e) => set('floor', e.target.value)} />
              </div>
            </div>

            <div className="grid grid-form-3">
              <div className="field">
                <label className="label" htmlFor="a-beds">{t("Bedrooms")}</label>
                <input id="a-beds" type="number" min="0" className="input" placeholder="" value={form.bedrooms} onChange={(e) => set('bedrooms', e.target.value)} />
              </div>
              <div className="field">
                <label className="label" htmlFor="a-baths">{t("Bathrooms")}</label>
                <input id="a-baths" type="number" min="0" className="input" placeholder="" value={form.bathrooms} onChange={(e) => set('bathrooms', e.target.value)} />
              </div>
              {isRent ? select('a-furnish', 'Furnishing', 'furnishing', FURNISHING, 'rent') : select('a-finish', 'Finishing', 'finishing_status', FINISHING, 'sale')}
            </div>
            
            <div className="grid grid-form-3" style={{ marginTop: 18 }}>
              {isRent ? select('a-term', 'Rental term', 'rental_term', RENTAL_TERMS, 'rent') : select('a-pay', 'Payment', 'payment', PAYMENT, 'sale')}
              <div className="field">
                <label className="label" htmlFor="a-phone">{t("Mobile number")}</label>
                <input id="a-phone" type="tel" className="input" placeholder="01x xxxx xxxx" value={form.phone} onChange={(e) => set('phone', e.target.value)} />
              </div>
            </div>
          </section>

          <section className="card card-pad" style={{ marginBottom: 20 }}>
            <h2 className="h3" style={{ fontSize: 20, marginBottom: 20 }}>{t("Price")}</h2>
            <div className="row" style={{ alignItems: 'flex-end', marginBottom: 18 }}>
              <div className="field" style={{ flex: '999 1 260px' }}>
                <label className="label" htmlFor="a-price">{t(isRent ? 'Monthly rent (EGP)' : 'Asking price (EGP)')}</label>
                <input id="a-price" ref={priceRef} className={`input${errors.price || level === 'warning' || level === 'flagged' ? ' is-error' : ''}`} inputMode="numeric"
                  placeholder={t("Price Estimate")} value={form.price} onChange={(e) => set('price', e.target.value)} aria-describedby={errors.price ? 'a-price-err' : undefined} />
                {errors.price && <span id="a-price-err" className="hint-error">{t(errors.price)}</span>}
              </div>
              <button type="button" className="btn btn-teal-outline btn-lg" onClick={runEstimate}><SparkIcon size={16} />{' '}{t("Estimate price for me")}</button>
            </div>
            {estimate ? (
              <PriceCheck price={price} estimate={estimate} transactionType={form.transaction_type} kept={kept}
                onEdit={() => priceRef.current?.focus()} onKeep={() => setKept(true)} />
            ) : (
              <p className="hint" style={{ margin: 0 }}>{t('Press “Estimate price for me” to see the expected range from the {model} model.', { model: t(isRent ? 'monthly-rent' : 'sale-price') })}</p>
            )}
          </section>

          <section className="card card-pad" style={{ marginBottom: 20 }}>
            <h2 className="h3" style={{ fontSize: 20, marginBottom: 20 }}>{t("Description and photos")}</h2>
            <div className="field" style={{ marginBottom: 18 }}>
              <label className="label" htmlFor="a-title">{t("Listing title")}</label>
              <input id="a-title" className="input" placeholder={listingTitle({ ...form, title: `${form.bedrooms || 0}-bed ${form.property_type.toLowerCase()} for ${isRent ? 'rent' : 'sale'}`, bedrooms: Number(form.bedrooms) || 0 })} value={form.title} onChange={(e) => set('title', e.target.value)} />
            </div>
            <div className="field" style={{ marginBottom: 20 }}>
              <label className="label" htmlFor="a-desc">{t("Description")}</label>
              <textarea id="a-desc" className="textarea" placeholder={t("Location, features, nearby transport, payment options…")} value={form.description} onChange={(e) => set('description', e.target.value)} />
            </div>
            <span className="label" style={{ display: 'block', marginBottom: 10 }}>{t("Photos")}</span>
            <div className="upload-box">
              <UploadIcon color="var(--ph-ink)" />
              <div className="strong" style={{ margin: '10px 0 4px' }}>{t("Choose photos from your device")}</div>
              <div className="small muted" style={{ marginBottom: 14 }}>{t("JPG or PNG, up to 5 MB each, at least 4 photos")}</div>
              <label className="btn btn-teal-outline" htmlFor="a-photos">{t("Choose photos")}</label>
              <input id="a-photos" className="sr-only" type="file" accept="image/*" multiple onChange={(e) => setFiles(Array.from(e.target.files || []).slice(0, 12))} />
            </div>
            {errors.files && <p className="hint-error">{t(errors.files)}</p>}
            {previews.length > 0 && (
              <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(96px, 1fr))', gap: 10, marginTop: 14 }}>
                {previews.map((p) => <img key={p.url} src={p.url} alt={p.name} style={{ width: '100%', height: 84, objectFit: 'cover', borderRadius: 10 }} />)}
              </div>
            )}
          </section>

          <button type="submit" className="btn btn-primary btn-block btn-lg">{t("Submit for review")}</button>
          <p className="small muted" style={{ textAlign: 'center', marginTop: 12 }}>
            {t("Every listing is saved as")}{' '}<strong>{t("Pending review")}</strong>{' '}{t("and checked automatically. It appears in search only after an administrator approves it.")}
          </p>
        </form>
      </main>
      <Footer />

      {confirming && (
        <Modal titleId="confirm-title" onClose={() => setConfirming(false)}>
          <div className="icon-circle" style={{ background: 'var(--warn-bg)' }}><WarnIcon size={24} color="var(--warn-ink)" /></div>
          <h2 id="confirm-title" className="h3" style={{ fontSize: 20, marginBottom: 10 }}>Submit with this price?</h2>
          <p className="small muted" style={{ marginBottom: 22 }}>
            {t("Your listing will be saved with a note that its price is far from the estimate. An administrator decides whether it is published or rejected.")}
          </p>
          <div className="row">
            <button type="button" className="btn btn-ghost" style={{ flex: 1, border: '1px solid var(--border-strong)' }} onClick={() => { setConfirming(false); priceRef.current?.focus(); }}>{t("Go back")}</button>
            <button type="button" className="btn btn-danger" style={{ flex: 1 }} onClick={() => finish('kept')}>{t("Submit anyway")}</button>
          </div>
        </Modal>
      )}
    </>
  );
}