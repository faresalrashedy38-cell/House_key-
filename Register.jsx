import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { useApp } from '../context/AppContext';
import { t } from '../i18n';

export default function Register() {
  const { register } = useApp();
  const navigate = useNavigate();
  const [form, setForm] = useState({ accountType: 'buyer', name: '', phone: '', email: '', password: '', confirm: '', terms: false });
  const [errors, setErrors] = useState({});
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = (e) => {
    e.preventDefault();
    const err = {};
    if (!form.name.trim()) err.name = 'Enter your full name';
    if (!/^01\d{9}$/.test(form.phone.replace(/\s/g, ''))) err.phone = 'Enter an 11-digit Egyptian mobile number starting with 01';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) err.email = 'Enter a valid email';
    if (form.password.length < 8 || !/\d/.test(form.password)) err.password = 'At least 8 characters, including one number';
    if (form.confirm !== form.password) err.confirm = 'Passwords don’t match';
    if (!form.terms) err.terms = 'Please accept the terms to continue';
    setErrors(err);
    if (Object.keys(err).length) return;
    const res = register({ name: form.name, email: form.email, password: form.password, accountType: form.accountType });
    if (!res.ok) { setErrors({ email: res.error }); return; }
    navigate(form.accountType === 'owner' ? '/my-listings' : '/account');
  };

  const field = (id, label, type, placeholder, key, autoComplete) => (
    <div className="field">
      <label className="label" htmlFor={id}>{t(label)}</label>
      <input id={id} type={type} className={`input${errors[key] ? ' is-error' : ''}`} placeholder={t(placeholder)} autoComplete={autoComplete}
        value={form[key]} onChange={(e) => set(key, e.target.value)} aria-invalid={!!errors[key]} aria-describedby={errors[key] ? `${id}-err` : undefined} />
      {errors[key] && <span id={`${id}-err`} className="hint-error">{t(errors[key])}</span>}
    </div>
  );

  return (
    <>
      <Header />
      <main className="container-narrow page" style={{ maxWidth: 760 }}>
        <form className="card" style={{ padding: 36 }} onSubmit={submit} noValidate>
          <h1 className="h1">{t("Create your account")}</h1>
          <p className="lead" style={{ marginBottom: 28 }}>{t("It takes a minute. Then you can save properties, compare them, or list your own.")}</p>

          <fieldset className="fieldset" style={{ marginBottom: 26 }}>
            <legend>{t("I am a…")}</legend>
            <div className="grid grid-form-2" style={{ gap: 12 }}>
              {[['buyer', 'Buyer or tenant', "I'm looking for a place to buy or rent"], ['owner', 'Owner or agent', 'I want to list properties for sale or rent']].map(([v, lbl, d]) => (
                <label key={v} className={`radio-card${form.accountType === v ? ' is-selected' : ''}`}>
                  <input type="radio" name="accountType" checked={form.accountType === v} onChange={() => set('accountType', v)} />
                  <span><span className="rc-title">{t(lbl)}</span><span className="rc-desc">{t(d)}</span></span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="grid grid-form-2" style={{ marginBottom: 18 }}>
            {field('r-name', 'Full name', 'text', 'Mohamed Ahmed', 'name', 'name')}
            {field('r-phone', 'Mobile number', 'tel', '01x xxxx xxxx', 'phone', 'tel')}
          </div>
          <div style={{ marginBottom: 18 }}>{field('r-email', 'Email', 'email', 'name@example.com', 'email', 'email')}</div>
          <div className="grid grid-form-2" style={{ marginBottom: 8 }}>
            {field('r-pass', 'Password', 'password', '••••••••', 'password', 'new-password')}
            {field('r-pass2', 'Confirm password', 'password', '••••••••', 'confirm', 'new-password')}
          </div>
          {!errors.password && <p className="hint" style={{ margin: '0 0 22px' }}>{t("At least 8 characters, including one number.")}</p>}

          <div className="check-row" style={{ margin: '18px 0 24px' }}>
            <input id="r-terms" type="checkbox" checked={form.terms} onChange={(e) => set('terms', e.target.checked)} />
            <label htmlFor="r-terms">{t("I agree to the Terms of use and Privacy policy")}</label>
          </div>
          {errors.terms && <p className="hint-error" style={{ marginTop: -14 }}>{t(errors.terms)}</p>}

          <button type="submit" className="btn btn-primary btn-block btn-lg">{t("Create account")}</button>
          <p className="muted" style={{ textAlign: 'center', margin: '22px 0 0' }}>{t('Already have an account?')} <Link to="/login" className="strong">{t("Log in")}</Link></p>
        </form>
      </main>
    </>
  );
}