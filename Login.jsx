import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { CheckIcon } from '../components/Icons';
import { useApp } from '../context/AppContext';
import { t } from '../i18n';

const HOME_FOR = { buyer: '/account', owner: '/my-listings', admin: '/admin' };

export default function Login() {
  const { login, loginWithEmail } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const submit = (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email) || password.length < 1) {
      setError('Enter your email and password');
      return;
    }
    const res = loginWithEmail(email, password);
    if (!res.ok) { setError(res.error); return; }
    navigate(HOME_FOR[res.user.role] || '/account');
  };

  const demo = (role) => { login(role); navigate(HOME_FOR[role]); };

  return (
    <>
      <Header />
      <main className="container page" style={{ maxWidth: 1040 }}>
        <div className="row" style={{ alignItems: 'stretch', gap: 24 }}>
          <form className="card" style={{ flex: '999 1 400px', padding: 36 }} onSubmit={submit} noValidate>
            <h1 className="h1">{t("Log in")}</h1>
            <p className="lead" style={{ marginBottom: 26 }}>{t("Welcome back. Pick up where you left off.")}</p>
            <div className="field" style={{ marginBottom: 16 }}>
              <label className="label" htmlFor="l-email">{t("Email")}</label>
              <input id="l-email" type="email" className="input" autoComplete="email" placeholder={t("Enter Email")} value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="field" style={{ marginBottom: 12 }}>
              <label className="label" htmlFor="l-pass">{t("Password")}</label>
              <input id="l-pass" type="password" className="input" autoComplete="current-password" placeholder={t("Enter Password")} value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            {error && <p className="hint-error" role="alert">{t(error)}</p>}
            <div className="row-between" style={{ alignItems: 'center', margin: '8px 0 22px' }}>
              <div className="check-row"><input id="l-remember" type="checkbox" /><label htmlFor="l-remember">{t("Keep me logged in")}</label></div>
              <Link to="/forgot-password" className="small">{t('Forgot password?')}</Link>
            </div>
            <button type="submit" className="btn btn-primary btn-block btn-lg">{t("Log in")}</button>

            <div className="row" style={{ margin: '24px 0 14px' }}>
              <div style={{ flex: 1, height: 1, background: 'var(--line)' }} />
              <span className="small muted">{t("or try a demo account")}</span>
              <div style={{ flex: 1, height: 1, background: 'var(--line)' }} />
            </div>
            <div className="grid grid-form-2" style={{ gap: 10 }}>
              <button type="button" className="btn btn-outline" onClick={() => demo('buyer')}>{t("Buyer")}</button>
              <button type="button" className="btn btn-outline" onClick={() => demo('owner')}>{t("Owner")}</button>
            </div>
            <p className="muted" style={{ textAlign: 'center', margin: '22px 0 0' }}>{t('New to House Key?')} <Link to="/register" className="strong">{t("Create an account")}</Link></p>
          </form>

          <aside className="dark-panel" style={{ flex: '0 1 360px' }}>
            <div className="h2" style={{ color: 'var(--panel-ink)', fontSize: 23, marginBottom: 22 }}>{t("Why create an account?")}</div>
            {['Save properties and compare them any time', 'Get recommendations with a match score', 'List your properties and follow their review status', 'See price guidance and listing checks before you decide'].map((lbl) => (
              <div key={lbl} className="row" style={{ alignItems: 'flex-start', flexWrap: 'nowrap', marginBottom: 16 }}>
                <CheckIcon color="var(--accent-soft)" /><span>{t(lbl)}</span>
              </div>
            ))}
          </aside>
        </div>
      </main>
    </>
  );
}