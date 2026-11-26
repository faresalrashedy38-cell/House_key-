// The admin's review queues, derived from the listings.
const waiting = (l) => l.status === 'pending' || l.status === 'flagged';

export const pendingQueue = (listings) => listings.filter((l) => l.status === 'pending');

export const flaggedQueue = (listings) =>
  listings.filter((l) => l.status === 'flagged').sort((a, b) => (b.risk_flag?.score || 0) - (a.risk_flag?.score || 0));

export const priceWarningQueue = (listings) =>
  listings
    .filter((l) => waiting(l) && (l.owner_response || Math.abs(l.price_gap || 0) > 0.3))
    .sort((a, b) => Math.abs(b.price_gap || 0) - Math.abs(a.price_gap || 0));

export const gapLabel = (gap) => (gap == null ? '—' : `${gap > 0 ? '+' : '−'}${Math.round(Math.abs(gap) * 100)}%`);
