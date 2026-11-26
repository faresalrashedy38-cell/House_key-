import { Link } from 'react-router-dom';
import Header from './Header';
import { useApp } from '../context/AppContext';
import { t } from '../i18n';

const LABELS = { buyer: 'buyers and tenants', owner: 'owners and agents', admin: 'administrators' };

export default function RoleGate({ role, children }) {
  const { user, login } = useApp();
  if (user?.role === role) return children;

  return (
    <>
      <Header />
      <main className="container page">
        <div className="card empty" style={{ padding: 48, maxWidth: 620, margin: '0 auto' }}>
          <h1 className="h1" style={{ marginBottom: 8 }}>{t('This page is for {who}', { who: t(LABELS[role]) })}</h1>
          <p style={{ marginBottom: 20 }}>
            {user ? t("You're logged in as {name}. ", { name: t(user.name) }) : ''}{t('Log in with the right account to continue.')}
          </p>
          <div className="row" style={{ justifyContent: 'center' }}>
            {role !== 'admin' && (
              <button type="button" className="btn btn-primary" onClick={() => login(role)}>{t('Continue as demo {role}', { role: t(role) })}</button>
            )}
            <Link to="/login" className={role === 'admin' ? "btn btn-primary" : "btn btn-outline"}>{t("Log in")}</Link>
          </div>
        </div>
      </main>
    </>
  );
}