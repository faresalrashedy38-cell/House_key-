import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import PropertyCard from '../components/PropertyCard';
import { StatusBadge } from '../components/Badges';
import { SparkIcon, WarnIcon } from '../components/Icons';
import { useApp } from '../context/AppContext';
import { OWNERS } from '../data/mockData';
import { similarListings } from '../utils/ai';
import { formatNumber, formatPrice, formatRange, formatShort, ordinal } from '../utils/format';
import NotFound from './NotFound';
import { t, listingTitle, listingDescription, initialsOf } from '../i18n';

// Helper component to show images securely with fallback
function SafeImage({ src, alt, style, placeholderText, onClick, className }) {
  const [error, setError] = useState(false);
  if (!src || error) {
    return (
      <div 
        className={`photo-ph ${className || ''}`} 
        style={{ ...style, cursor: onClick ? 'pointer' : 'default' }} 
        onClick={onClick}
      >
        {placeholderText}
      </div>
    );
  }
  return (
    <img 
      src={src} 
      alt={alt} 
      className={className}
      style={{ ...style, objectFit: 'cover', cursor: onClick ? 'pointer' : 'default' }} 
      onError={() => setError(true)} 
      onClick={onClick}
    />
  );
}

export default function PropertyDetails() {
  const { id } = useParams();
  const { getListing, listings, favorites, toggleFavorite, compare, toggleCompare } = useApp();
  const [showPhone, setShowPhone] = useState(false);
  
  // State to keep track of the currently selected main image index
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const listing = getListing(id);
  if (!listing) return <NotFound />;

  const l = listing;
  const isRent = l.transaction_type === 'rent';
  const est = l.price_estimate;
  const owner = OWNERS[l.owner_id] || OWNERS['owner-mostafa'];
  const saved = favorites.includes(l.listing_id);
  const comparing = compare.includes(l.listing_id);
  const similar = similarListings(l, listings);

  const gapPct = l.price_gap != null ? Math.round(l.price_gap * 100) : null;
  const inRange = est && l.price >= est.low && l.price <= est.high;
  // Bar from 70% of the low estimate to 130% of the high estimate.
  const barMin = est ? est.low * 0.7 : 0;
  const barMax = est ? est.high * 1.3 : 1;
  const pos = (v) => `${Math.min(100, Math.max(0, ((v - barMin) / (barMax - barMin)) * 100))}%`;

  const specs = [
    ['Governorate', l.governorate],
    ['District', `${t(l.district)}${l.street ? `, ${t(l.street)}` : ''}`],
    ['Property type', l.property_type],
    ['Deal type', t(isRent ? 'Rent' : 'Sale')],
    ['Size', `${l.area_sqm} ${t('m²')}`],
    ['Bedrooms', l.bedrooms],
    ['Bathrooms', l.bathrooms],
    ['Floor', l.floor === 0 ? t('Ground') : ordinal(l.floor)],
    isRent ? ['Furnishing', l.furnishing] : ['Finishing', l.finishing_status],
    isRent ? ['Rental term', l.rental_term] : ['Payment', l.payment],
    [isRent ? 'Rent per m²' : 'Price per m²', formatPrice(Math.round(l.price / l.area_sqm))],
    ['Listed', l.listed_days_ago === 0 ? t('Today') : t('{n} days ago', { n: l.listed_days_ago })],
  ];

  // استخدام الرقم المكتوب في الإعلان، أو رقم المالك الافتراضي
  const displayPhone = l.phone || owner.phone;

  return (
    <>
      <Header />
      <main className="container page" style={{ paddingTop: 18 }}>
        <nav aria-label={t("Breadcrumb")} className="small muted" style={{ marginBottom: 16 }}>
          <Link to="/" className="muted">{t("Home")}</Link> <span aria-hidden="true">/</span>{' '}
          <Link to={`/search?deal=${l.transaction_type}`} className="muted">{t(isRent ? 'For rent' : 'For sale')}</Link> <span aria-hidden="true">/</span>{' '}
          <Link to={`/search?deal=${l.transaction_type}&district=${encodeURIComponent(l.district)}`} className="muted">{t(l.district)}</Link> <span aria-hidden="true">/</span>{' '}
          <span>{l.listing_id}</span>
        </nav>

        <div className="row" style={{ alignItems: 'stretch', marginBottom: 26 }}>
          {/* Main Photo Area */}
          <SafeImage 
            src={l.photoUrls?.[activeImageIndex]} 
            alt={listingTitle(l)} 
            style={{ flex: '999 1 460px', minHeight: 400, borderRadius: 14, width: '100%' }} 
            placeholderText={l.photoUrls?.length > 0 ? t('Photo {n}', { n: activeImageIndex + 1 }) : t("Main property photo")} 
          />
          
          {/* Thumbnails Sidebar */}
          <div style={{ flex: '0 1 240px', display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
            {/* Show up to 3 thumbnails that are NOT the currently active image */}
            {l.photoUrls?.map((url, index) => {
                // If there are many photos, and we are showing 3 thumbnails, we need logic to show other photos.
                // For simplicity, we just list all photos as thumbnails (up to a limit) or just the first few.
                // Let's show the first 4 photos as thumbnails.
                if(index > 3) return null;

                return (
                   <SafeImage 
                    key={index}
                    src={url} 
                    alt={`Thumbnail ${index + 1}`} 
                    className={activeImageIndex === index ? 'active-thumbnail' : ''}
                    style={{ 
                        width: '100%', 
                        height: '100%', 
                        minHeight: 120, 
                        borderRadius: 12,
                        opacity: activeImageIndex === index ? 0.5 : 1, // Visual feedback for selected
                        border: activeImageIndex === index ? '2px solid var(--primary)' : 'none'
                    }} 
                    placeholderText={t('Photo {n}', { n: index + 1 })} 
                    onClick={() => setActiveImageIndex(index)}
                  />
                )
            }) || (
                // Fallback if no photoUrls exist
                [1, 2, 3].map((index) => (
                  <SafeImage 
                    key={index}
                    src={null}
                    alt={`Photo ${index + 1}`} 
                    style={{ width: '100%', height: '100%', minHeight: 120, borderRadius: 12 }} 
                    placeholderText={t('Photo {n}', { n: index + 1 })} 
                  />
                ))
            )}
            
            {/* Show remaining photos count indicator if there are more than 4 photos */}
            {(l.photos > 4 || (l.photoUrls && l.photoUrls.length > 4)) && (
                <div 
                    className="photo-ph" 
                    style={{ minHeight: 120, borderRadius: 12, fontWeight: 600, color: 'var(--ink-2)' }}
                >
                  {t('+{n} photos', { n: Math.max(0, (l.photoUrls?.length || l.photos) - 4) })}
                </div>
            )}
          </div>
        </div>

        <div className="two-col">
          <div className="main">
            {l.status !== 'published' && (
              <div className="notice notice-warn" style={{ marginBottom: 18 }}>
                <WarnIcon color="var(--warn-ink)" />
                <div><div className="notice-title">{t("Not visible to the public — status:")}{' '}<StatusBadge status={l.status} /></div>
                  <div className="small">{t("Only published listings appear in search and recommendations.")}</div></div>
              </div>
            )}
            {l.status === 'published' && l.risk_flag && (
              <div className="notice notice-warn" style={{ marginBottom: 20 }}>
                <WarnIcon color="var(--warn-ink)" />
                <div>
                  <div className="notice-title">{t('Reviewed and published by an admin — {n} notes', { n: l.risk_flag.reasons.length })}</div>
                  <div className="small" style={{ lineHeight: 1.6 }}>
                    {l.risk_flag.reasons.map((r) => t(r)).join(' · ')}. {t('These are automated signals, not proof — an administrator always makes the final decision. Verify the owner before sending any money.')}
                  </div>
                </div>
              </div>
            )}

            <h1 className="h1" style={{ fontSize: 30, marginBottom: 6 }}>{listingTitle(l)}{l.street ? `, ${t(l.street)}` : ''}</h1>
            <div className="muted" style={{ marginBottom: 18 }}>{t(l.district)}, {t(l.governorate)}</div>

            <div className="card card-pad" style={{ marginBottom: 20 }}>
              <div className="row" style={{ alignItems: 'flex-end', justifyContent: 'space-between', gap: 22, marginBottom: 20 }}>
                <div>
                  <div className="muted small" style={{ marginBottom: 4 }}>{t(isRent ? 'Monthly rent' : 'Asking price')}</div>
                  <div className="price" style={{ fontSize: 34 }}>{formatPrice(l.price, l.transaction_type)}</div>
                </div>
                {est && (
                  <div style={{ paddingInlineStart: 22, borderInlineStart: '1px solid var(--line)' }}>
                    <div className="row" style={{ gap: 7, marginBottom: 4 }}>
                      <SparkIcon size={14} color="var(--ai-ink)" />
                      <span className="small strong" style={{ color: 'var(--ai-ink)' }}>{t(isRent ? 'Expected range — monthly-rent model' : 'Expected range — sale-price model')}</span>
                    </div>
                    <div className="price" style={{ fontSize: 23, color: 'var(--ai-ink)' }}>{formatRange(est, l.transaction_type)}</div>
                    <div className="small" style={{ color: 'var(--muted)', marginTop: 4 }}>{t('Closest estimate {v} · approximate, not a valuation', { v: isRent ? formatPrice(est.estimate, 'rent') : formatShort(est.estimate) })}</div>
                  </div>
                )}
                {gapPct != null && (
                  <span className={`badge ${inRange ? 'badge-ai' : 'badge-warn'}`} style={{ fontSize: 13, padding: '8px 13px' }}>
                    {inRange ? t('Inside the expected range') : t(gapPct > 0 ? '{n}% above the estimate' : '{n}% below the estimate', { n: Math.abs(gapPct) })}
                  </span>
                )}
              </div>
              {est && (
                <>
                  <div style={{ position: 'relative', height: 26 }} aria-hidden="true">
                    <div className="range-bar" style={{ position: 'absolute', top: 9, left: 0, right: 0 }} />
                    <div style={{ position: 'absolute', top: 9, height: 8, insetInlineStart: pos(est.low), width: `calc(${pos(est.high)} - ${pos(est.low)})`, background: 'var(--accent-soft)', borderRadius: 999 }} />
                    <div style={{ position: 'absolute', top: 2, insetInlineStart: pos(l.price), width: 3, height: 22, marginLeft: -1, background: 'var(--ink)', borderRadius: 2 }} />
                  </div>
                  <div className="row-between small muted"><span>{t("Green band: expected range")}</span><span>{t("Black line: this listing")}</span></div>
                </>
              )}
            </div>

            <h2 className="h3" style={{ marginBottom: 12 }}>{t("Property details")}</h2>
            <div className="card" style={{ padding: '4px 22px', marginBottom: 20 }}>
              <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(180px, 100%), 1fr))', gap: '0 18px' }}>
                {specs.map(([k, v]) => (
                  <div key={k} style={{ padding: '14px 0', borderBottom: '1px solid var(--line)' }}>
                    <div className="muted small">{t(k)}</div>
                    <div className="strong">{typeof v === 'string' ? t(v) : v}</div>
                  </div>
                ))}
              </div>
            </div>

            <h2 className="h3" style={{ marginBottom: 12 }}>{t("Description")}</h2>
            <div className="card card-pad" style={{ marginBottom: 20 }}><p style={{ margin: 0, color: 'var(--ink-2)' }}>{listingDescription(l)}</p></div>

            {l.amenities?.length > 0 && (
              <>
                <h2 className="h3" style={{ marginBottom: 12 }}>{t("Amenities")}</h2>
                <div className="row">{l.amenities.map((a) => <span key={a} className="badge" style={{ background: 'var(--surface)', border: '1px solid var(--border)', fontWeight: 500, fontSize: 14, padding: '9px 14px' }}>{t(a)}</span>)}</div>
              </>
            )}
          </div>

          <aside className="aside-right">
            <div className="card card-pad" style={{ marginBottom: 16 }}>
              <div className="row" style={{ marginBottom: 16 }}>
                <div className="avatar">{initialsOf(owner)}</div>
                <div><div className="strong">{t(owner.name)}</div><div className="small muted">{t(owner.role)}</div></div>
              </div>
              {showPhone ? (
                <div className="card card-pad-sm" style={{ textAlign: 'center', background: 'var(--soft)' }}>
                  <div className="price" style={{ fontSize: 20 }}>{displayPhone}</div>
                </div>
              ) : (
                <button type="button" className="btn btn-primary btn-block btn-lg" onClick={() => setShowPhone(true)}>{t("Show phone number")}</button>
              )}
            </div>

            <div className="card card-pad-sm row" style={{ marginBottom: 16, flexWrap: 'nowrap' }}>
              <button type="button" className={`btn ${saved ? 'btn-teal-outline' : 'btn-soft'}`} style={{ flex: 1 }} aria-pressed={saved} onClick={() => toggleFavorite(l.listing_id)}>{t(saved ? 'Saved' : 'Save')}</button>
              <button type="button" className={`btn ${comparing ? 'btn-teal-outline' : 'btn-soft'}`} style={{ flex: 1 }} aria-pressed={comparing} onClick={() => toggleCompare(l.listing_id)}>{t(comparing ? 'In compare' : 'Compare')}</button>
            </div>

            <div className="card card-pad">
              <div className="strong" style={{ marginBottom: 14 }}>{t("Listing status")}</div>
              <div className="row-between small" style={{ paddingBottom: 10, borderBottom: '1px solid var(--line)', marginBottom: 10 }}><span className="muted">{t("Status")}</span><StatusBadge status={l.status} /></div>
              <div className="row-between small" style={{ paddingBottom: 10, borderBottom: '1px solid var(--line)', marginBottom: 10 }}><span className="muted">{t("Listing ID")}</span><span className="strong">{l.listing_id}</span></div>
              <div className="row-between small"><span className="muted">{t("Views")}</span><span className="strong">{formatNumber(l.views)}</span></div>
            </div>
          </aside>
        </div>

        {similar.length > 0 && (
          <section className="section" style={{ paddingTop: 48 }}>
            <div className="row" style={{ marginBottom: 6 }}>
              <h2 className="h2" style={{ fontSize: 24 }}>{t("Similar properties")}</h2>
              <span className="badge badge-ai">{t("Recommendation engine")}</span>
            </div>
            <p className="lead">{t("The closest listings by location, size and price, with their match score.")}</p>
            <div className="grid grid-cards">
              {similar.map(({ listing: s, match }) => <PropertyCard key={s.listing_id} listing={s} match={match} />)}
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}