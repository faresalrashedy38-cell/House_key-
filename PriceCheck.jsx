import { WarnIcon } from './Icons';
import { formatPrice, formatRange, formatShort } from '../utils/format';
import { priceGap, warningLevel } from '../utils/ai';
import { t, listingTitle, listingDescription } from '../i18n';

/**
 * The price check shown to an owner on "List a property".
 * Levels follow the warning rules:
 *   ≤15% gap: fine · 15–30%: soft note · >30%: red warning + confirmation.
 */
export default function PriceCheck({ price, estimate, transactionType, onEdit, onKeep, kept }) {
  if (!estimate) return null;
  const gap = priceGap(price, estimate);
  const level = warningLevel(gap);
  const isRent = transactionType === 'rent';
  const pct = gap == null ? null : Math.round(Math.abs(gap) * 100);
  const dir = gap > 0 ? 'above' : 'below';
  const fmt = (v) => (isRent ? formatPrice(v, 'rent') : formatShort(v));

  if (level === 'warning' || level === 'flagged') {
    return (
      <div className="notice notice-warn" style={{ display: 'block', padding: 20 }} role="alert">
        <div className="row" style={{ alignItems: 'flex-start', flexWrap: 'nowrap', marginBottom: 16 }}>
          <WarnIcon size={22} color="var(--warn-ink)" />
          <div>
            <div className="notice-title" style={{ fontFamily: 'var(--font-head)', fontSize: 19 }}>{t('This price is {n}% {dir} the market estimate', { n: pct, dir: t(dir) })}</div>
            <p className="small" style={{ margin: 0, lineHeight: 1.6 }}>
              {t('Every listing is reviewed by an administrator before it appears in search. Listings priced this far from the estimate get a higher risk score and are reviewed first')}
              {level === 'flagged' ? t(' — this one will be flagged') : ''}.
            </p>
          </div>
        </div>
        <div className="card card-pad-sm row" style={{ gap: 26, marginBottom: 16 }}>
          <div><div className="small muted">{t("Your price")}</div><div className="price" style={{ fontSize: 20, color: 'var(--warn-ink)' }}>{fmt(price)}</div></div>
          <div><div className="small muted">{t("Model estimate")}</div><div className="price" style={{ fontSize: 20, color: 'var(--ai-ink)' }}>{fmt(estimate.estimate)}</div></div>
          <div><div className="small muted">{t("Expected range")}</div><div className="strong" style={{ fontSize: 17, paddingTop: 2 }}>{formatRange(estimate, transactionType)}</div></div>
        </div>
        {kept ? (
          <p className="small strong" style={{ margin: 0 }}>{t("You chose to keep this price. You'll be asked to confirm when you submit.")}</p>
        ) : (
          <div className="row">
            <button type="button" className="btn btn-primary" style={{ flex: '999 1 180px' }} onClick={onEdit}>{t("Edit price")}</button>
            <button type="button" className="btn btn-reject" style={{ flex: '0 1 200px', minHeight: 44, fontSize: 15 }} onClick={onKeep}>{t("Keep this price")}</button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="notice notice-ai" style={{ display: 'block', padding: 20 }}>
      <div className="notice-title" style={{ marginBottom: 12 }}>{t(isRent ? 'Monthly-rent model estimate for the details you entered' : 'Sale-price model estimate for the details you entered')}</div>
      <div className="row" style={{ gap: 28, marginBottom: 12, alignItems: 'flex-end' }}>
        <div><div className="small" style={{ color: 'var(--muted)' }}>{t("Expected range")}</div><div className="price" style={{ fontSize: 24, color: 'var(--ai-ink)' }}>{formatRange(estimate, transactionType)}</div></div>
        <div><div className="small" style={{ color: 'var(--muted)' }}>{t("Closest estimate")}</div><div className="strong" style={{ fontSize: 17 }}>{formatPrice(estimate.estimate, transactionType)}</div></div>
        <div><div className="small" style={{ color: 'var(--muted)' }}>{t("Per m²")}</div><div className="strong" style={{ fontSize: 17 }}>{formatPrice(estimate.per_sqm)}</div></div>
      </div>
      <p className="small" style={{ margin: 0 }}>
        {level === 'notice'
          ? t("Your price is {n}% {dir} the estimate. That's allowed — listings priced close to the range tend to close faster.", { n: pct, dir: t(dir) })
          : price
            ? t('Your price is inside the expected range. The estimate is guidance, not a valuation.')
            : t('Enter your asking price to compare it with the estimate.')}
      </p>
    </div>
  );
}
