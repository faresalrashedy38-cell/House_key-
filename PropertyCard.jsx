import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatPrice } from '../utils/format';
import { PriceBadge } from './Badges';
import { t, listingTitle } from '../i18n';

export default function PropertyCard({ listing, match, compact = false }) {
  const [imgError, setImgError] = useState(false);
  const place = `${t(listing.governorate)} · ${t(listing.district)}${listing.street ? `, ${t(listing.street)}` : ''}`;
  
  return (
    <Link to={`/property/${listing.listing_id}`} className="pcard">
      {listing.photoUrls && listing.photoUrls.length > 0 && !imgError ? (
        <img 
          src={listing.photoUrls[0]} 
          alt={listingTitle(listing)} 
          style={{ width: '100%', height: compact ? 146 : 210, objectFit: 'cover' }} 
          onError={() => setImgError(true)} 
        />
      ) : (
        <div className="photo-ph" style={compact ? { height: 146 } : undefined}>{t("Property photo")}</div>
      )}
      <div className="pcard-body">
        <div className="pcard-top">
          <span className="pcard-price">{formatPrice(listing.price, listing.transaction_type)}</span>
          <PriceBadge listing={listing} />
        </div>
        <div className="pcard-title">{listingTitle(listing)}</div>
        <div className="pcard-place">{place}</div>
        {match != null && (
          <div className="pcard-match"><span className="badge badge-ai">{t('{n}% match', { n: match })}</span></div>
        )}
        {!compact && (
          <div className="pcard-specs">
            <span>{listing.bedrooms} {t(listing.bedrooms === 1 ? 'bed' : 'beds')}</span>
            <span>{listing.bathrooms} {t(listing.bathrooms === 1 ? 'bath' : 'baths')}</span>
            <span>{listing.area_sqm} {t('m²')}</span>
          </div>
        )}
      </div>
    </Link>
  );
}