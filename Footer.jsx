import { Link } from 'react-router-dom';
import { t, listingTitle, listingDescription } from '../i18n';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container cols">
        <div style={{ flex: '1 1 280px', minWidth: 0 }}>
          <div className="brand" style={{ marginBottom: 10 }}>House Key</div>
          <p className="small" style={{ margin: 0, maxWidth: 380, lineHeight: 1.7 }}>
            {t("A real estate platform for Cairo, Giza and Alexandria with AI price guidance and listing checks. Graduation project, Faculty of Computers and Artificial Intelligence.")}
          </p>
          <p className="small" style={{ marginTop: 10, color: 'var(--panel-muted)' }}>{t("Listings shown are sample data.")}</p>
        </div>
        <div style={{ flex: '0 1 180px' }}>
          <h4>{t("Platform")}</h4>
          <Link to="/search?deal=sale">{t("Buy")}</Link>
          <Link to="/search?deal=rent">{t("Rent")}</Link>
          <Link to="/estimate">{t("Price estimate")}</Link>
        </div>
        <div style={{ flex: '0 1 180px' }}>
          <h4>{t("Account")}</h4>
          <Link to="/login">{t("Log in")}</Link>
          <Link to="/register">{t("Sign up")}</Link>
          <Link to="/list-property">{t("List a property")}</Link>
        </div>
      </div>
    </footer>
  );
}