import { Link } from 'react-router-dom';
import Header from '../components/Header';
import { t, listingTitle, listingDescription } from '../i18n';

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="container page">
        <div className="card empty" style={{ padding: 56 }}>
          <h1 className="h1" style={{ marginBottom: 8 }}>{t("Page not found")}</h1>
          <p style={{ marginBottom: 18 }}>{t("This page or listing doesn’t exist, or it was removed.")}</p>
          <Link to="/" className="btn btn-primary">{t("Back to home")}</Link>
        </div>
      </main>
    </>
  );
}
