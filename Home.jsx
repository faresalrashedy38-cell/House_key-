import { Link } from 'react-router-dom';
import Hero from '../components/Hero';
import Footer from '../components/Footer';
import PropertyCard from '../components/PropertyCard';
import { ChartIcon, PinIcon, SearchIcon, ShieldIcon } from '../components/Icons';
import { useApp } from '../context/AppContext';
import { rankByPreferences } from '../utils/ai';
import { t, listingTitle, listingDescription } from '../i18n';

const FEATURES = [
  { icon: ChartIcon, title: 'Price estimation', text: 'Two models — sale and monthly rent — give the expected price range for any listing.' },
  { icon: PinIcon, title: 'Smart recommendations', text: 'Listings ranked by how closely they match your budget, location, size and bedrooms.' },
  { icon: SearchIcon, title: 'Natural-language search', text: 'Type one sentence and the platform extracts location, budget, size and bedrooms for you.' },
  { icon: ShieldIcon, title: 'Suspicious listing checks', text: 'Duplicate photos, unrealistic prices and inconsistent details get a risk score for admin review.' },
];

export default function Home() {
  const { listings, preferences } = useApp();
  const latest = listings
    .filter((l) => l.status === 'published')
    .sort((a, b) => a.listed_days_ago - b.listed_days_ago)
    .slice(0, 4);
  const recommended = rankByPreferences(listings, preferences).slice(0, 4);

  return (
    <>
      <Hero />

      <main>
        <section className="container section">
          <div className="row-between" style={{ marginBottom: 22 }}>
            <h2 className="h2">{t("Latest listings")}</h2>
            <Link to="/search">{t("View all")}</Link>
          </div>
          <div className="grid grid-cards">
            {latest.map((l) => <PropertyCard key={l.listing_id} listing={l} />)}
          </div>
        </section>

        <section className="container section">
          <div className="row" style={{ marginBottom: 6 }}>
            <h2 className="h2">{t("Recommended for you")}</h2>
            <span className="badge badge-ai">{t("Recommendation engine")}</span>
          </div>
          <p className="lead">
            {t('Ranked against your saved preferences — budget, location, size and bedrooms — each with its match score.')}{' '}
            <Link to="/account">{t("Edit preferences")}</Link>
          </p>
          {recommended.length ? (
            <div className="grid grid-cards">
              {recommended.map(({ listing, match }) => <PropertyCard key={listing.listing_id} listing={listing} match={match} />)}
            </div>
          ) : (
            <div className="card empty">{t("No listing reaches the minimum match yet. Try widening your preferences.")}</div>
          )}
        </section>

        <section className="container section">
          <h2 className="h2" style={{ marginBottom: 22 }}>{t("Four AI tools, one platform")}</h2>
          <div className="grid grid-cards">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <div key={title} className="card card-pad">
                <Icon color="var(--teal)" />
                <h3 className="h3" style={{ margin: '14px 0 8px' }}>{t(title)}</h3>
                <p className="muted" style={{ margin: 0, fontSize: 14 }}>{t(text)}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
