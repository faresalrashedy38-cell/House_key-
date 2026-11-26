import { STATUS_LABELS } from '../data/mockData';
import { t, listingTitle, listingDescription } from '../i18n';

// Price badge on cards: compares the asking price with the model estimate.
export function PriceBadge({ listing }) {
  if (listing.risk_flag && listing.risk_flag.score >= 0.5) {
    return <span className="badge badge-warn">{t("Suspicious")}</span>;
  }
  const gap = listing.price_gap;
  if (gap == null) return null;
  if (Math.abs(gap) <= 0.15) return <span className="badge badge-ai">{t("Fair price")}</span>;
  return <span className="badge badge-warn">{t(gap > 0 ? 'Above range' : 'Below range')}</span>;
}

// Listing lifecycle from the state diagram (section 19).
const STATUS_CLASS = {
  pending: 'badge-neutral',
  flagged: 'badge-warn',
  published: 'badge-ai',
  rejected: 'badge-danger',
  sold: 'badge-closed',
  rented: 'badge-closed',
};

export function StatusBadge({ status }) {
  return <span className={`badge ${STATUS_CLASS[status] || 'badge-neutral'}`}>{t(STATUS_LABELS[status] || status)}</span>;
}

export function RiskBadge({ score }) {
  if (score == null) return null;
  const high = score >= 0.75;
  return (
    <span className={`badge ${high ? 'badge-danger' : 'badge-warn'}`}>
      {t(high ? 'High' : 'Medium')} · {score.toFixed(2)}
    </span>
  );
}
