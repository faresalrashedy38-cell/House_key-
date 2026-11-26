// SAMPLE data for the demo. Field names follow the data mapping in the
// Project Initiation Document (section 26): transaction_type, price,
// property_type, area_sqm, bedrooms, bathrooms, finishing_status,
// furnishing, listing_id. When the backend is ready, the same shape comes
// back from GET /api/properties.
import { DISTRICTS } from './locations';
import { estimatePrice, priceGap } from '../utils/ai';
import { ordinal } from '../utils/format';

export const OWNERS = {
  'owner-mostafa': { name: 'Al Mostafa Real Estate', role: 'Agent', initials: 'AM', phone: '010 0000 0001' },
  'owner-nour': { name: 'Al Nour Real Estate', role: 'Agent', initials: 'AN', phone: '010 0000 0002' },
  'owner-saeed': { name: 'Mahmoud Saeed', role: 'Owner', initials: 'MS', phone: '011 0000 0003' },
  'owner-hana': { name: 'Hana Adel', role: 'Owner', initials: 'HA', phone: '012 0000 0004' },
};

export const DEMO_USERS = {
  buyer: { id: 'user-omar', name: 'Omar Khaled', initials: 'OK', role: 'buyer', email: 'omar@example.com' },
  owner: { id: 'owner-mostafa', name: 'Al Mostafa Real Estate', initials: 'AM', role: 'owner', email: 'mostafa@example.com' },
  admin: { id: 'admin-ahmed', name: 'Ahmed', initials: 'A', role: 'admin', email: 'admin@example.com' },
};

export const DEFAULT_PREFERENCES = {
  transaction_type: 'sale',
  governorate: 'Cairo',
  districts: ['Nasr City', 'Heliopolis'],
  budgetMin: 2000000,
  budgetMax: 3200000,
  areaMin: 120,
  areaMax: 170,
  bedrooms: 3,
};

const AMENITIES = ['Elevator', 'Parking', '24/7 security', 'Balcony', 'Fitted kitchen', 'Separate meters', 'Garden', 'Sea view', 'Club access'];

function describe(l) {
  const where = `${l.street ? `${l.street}, ` : ''}${l.district}`;
  const floorText = l.floor === 0 ? 'ground floor' : `${ordinal(l.floor)} floor`;
  const base = `${l.area_sqm} m² ${l.property_type.toLowerCase()} in ${where}, ${floorText}. ${l.bedrooms} bedroom${l.bedrooms > 1 ? 's' : ''} and ${l.bathrooms} bathroom${l.bathrooms > 1 ? 's' : ''}.`;
  const extra = l.transaction_type === 'rent'
    ? ` ${l.furnishing}, ${String(l.rental_term).toLowerCase()} contract. Close to transport and services.`
    : ` ${l.finishing_status} finishing. ${l.payment === 'Cash' ? 'Cash only.' : 'Cash or installments accepted.'} Close to transport and services.`;
  return base + extra;
}

function make(raw) {
  const l = {
    photos: 8,
    floor: 2,
    bathrooms: 2,
    payment: 'Cash or installments',
    rental_term: 'Monthly',
    finishing_status: null,
    furnishing: null,
    status: 'published',
    listed_days_ago: 5,
    views: 120,
    owner_id: 'owner-nour',
    amenities: AMENITIES.slice(0, 5),
    risk_flag: null,
    owner_response: null,
    ...raw,
  };
  l.governorate = DISTRICTS[l.district].governorate;
  if (l.transaction_type === 'rent') { l.finishing_status = null; l.payment = null; }
  else { l.furnishing = null; l.rental_term = null; }
  l.price_estimate = estimatePrice(l);
  l.price_gap = priceGap(l.price, l.price_estimate);
  l.description = raw.description || describe(l);
  return l;
}

export const MOCK_LISTINGS = [
  // ---------------- published, for sale ----------------
  make({ listing_id: 'AQ-10428', title: '3-bed apartment for sale', transaction_type: 'sale', property_type: 'Apartment', district: 'Nasr City', street: 'Abbas El Akkad', price: 2850000, area_sqm: 145, bedrooms: 3, floor: 5, finishing_status: 'Super lux', listed_days_ago: 3, views: 312, owner_id: 'owner-mostafa', photos: 12 }),
  make({ listing_id: 'AQ-10429', title: 'Garden apartment for sale', transaction_type: 'sale', property_type: 'Apartment', district: 'Sheikh Zayed', street: 'First District', price: 4900000, area_sqm: 175, bedrooms: 3, bathrooms: 3, floor: 0, finishing_status: 'Super lux', listed_days_ago: 1, views: 88, amenities: ['Garden', 'Parking', '24/7 security', 'Club access'] }),
  make({ listing_id: 'AQ-10430', title: '2-bed apartment for sale', transaction_type: 'sale', property_type: 'Apartment', district: 'Sidi Bishr', price: 1850000, area_sqm: 105, bedrooms: 2, bathrooms: 1, floor: 3, finishing_status: 'Lux', listed_days_ago: 2, views: 140, owner_id: 'owner-saeed' }),
  make({ listing_id: 'AQ-10431', title: 'Duplex for sale', transaction_type: 'sale', property_type: 'Duplex', district: 'Smouha', street: 'Fawzy Moaz', price: 4750000, area_sqm: 230, bedrooms: 4, bathrooms: 3, floor: 9, finishing_status: 'Super lux', listed_days_ago: 4, views: 205, owner_id: 'owner-hana' }),
  make({ listing_id: 'AQ-10432', title: '3-bed apartment for sale', transaction_type: 'sale', property_type: 'Apartment', district: 'Nasr City', street: '10th District', price: 2700000, area_sqm: 150, bedrooms: 3, floor: 2, finishing_status: 'Lux', listed_days_ago: 6, views: 260 }),
  make({ listing_id: 'AQ-10434', title: '3-bed apartment for sale', transaction_type: 'sale', property_type: 'Apartment', district: 'Mohandessin', street: 'Gameat El Dewal', price: 2650000, area_sqm: 135, bedrooms: 3, floor: 2, finishing_status: 'Super lux', listed_days_ago: 8, views: 190, payment: 'Cash' }),
  make({ listing_id: 'AQ-10436', title: 'Sea-view apartment for sale', transaction_type: 'sale', property_type: 'Apartment', district: 'Montaza', price: 2400000, area_sqm: 140, bedrooms: 3, floor: 6, finishing_status: 'Lux', listed_days_ago: 9, views: 175, amenities: ['Sea view', 'Elevator', 'Balcony', 'Parking'], owner_id: 'owner-hana' }),
  make({ listing_id: 'AQ-10437', title: '3-bed apartment for sale', transaction_type: 'sale', property_type: 'Apartment', district: 'Faisal', street: 'El Tawabek', price: 1200000, area_sqm: 150, bedrooms: 3, floor: 4, finishing_status: 'Super lux', listed_days_ago: 2, views: 410, owner_id: 'owner-nour',
    risk_flag: { score: 0.58, reasons: ['Photos also appear in another listing in a different district', 'Price 31% below the model estimate'], reviewed: true } }),
  make({ listing_id: 'AQ-10438', title: '3-bed apartment for sale', transaction_type: 'sale', property_type: 'Apartment', district: 'Maadi', street: 'Zahraa El Maadi', price: 2700000, area_sqm: 125, bedrooms: 3, bathrooms: 1, floor: 1, finishing_status: 'Lux', listed_days_ago: 11, views: 150 }),
  make({ listing_id: 'AQ-10439', title: '3-bed apartment for sale', transaction_type: 'sale', property_type: 'Apartment', district: 'Sidi Gaber', price: 2100000, area_sqm: 118, bedrooms: 3, floor: 3, finishing_status: 'Lux', listed_days_ago: 7, views: 96, owner_id: 'owner-saeed' }),
  make({ listing_id: 'AQ-10440', title: 'Standalone villa for sale', transaction_type: 'sale', property_type: 'Villa', district: 'New Cairo', street: 'Fifth Settlement', price: 12500000, area_sqm: 320, bedrooms: 5, bathrooms: 4, floor: 0, finishing_status: 'Super lux', listed_days_ago: 12, views: 330, amenities: ['Garden', 'Parking', '24/7 security', 'Club access'] }),
  make({ listing_id: 'AQ-10441', title: '3-bed apartment for sale', transaction_type: 'sale', property_type: 'Apartment', district: 'Heliopolis', street: 'Roxy', price: 2700000, area_sqm: 138, bedrooms: 3, floor: 4, finishing_status: 'Lux', listed_days_ago: 5, views: 220 }),
  make({ listing_id: 'AQ-10442', title: '3-bed apartment for sale', transaction_type: 'sale', property_type: 'Apartment', district: '6th of October', street: 'El Hosary', price: 2950000, area_sqm: 165, bedrooms: 3, floor: 2, finishing_status: 'Super lux', listed_days_ago: 10, views: 140 }),
  make({ listing_id: 'AQ-10443', title: '3-bed apartment for sale', transaction_type: 'sale', property_type: 'Apartment', district: 'Nasr City', street: 'Zahraa Nasr City', price: 2950000, area_sqm: 160, bedrooms: 3, floor: 3, finishing_status: 'Lux', listed_days_ago: 4, views: 133 }),

  // ---------------- published, for rent ----------------
  make({ listing_id: 'AQ-10450', title: 'Furnished apartment for rent', transaction_type: 'rent', property_type: 'Apartment', district: 'Dokki', street: 'El Tahrir', price: 18000, area_sqm: 120, bedrooms: 2, floor: 4, furnishing: 'Furnished', listed_days_ago: 2, views: 280 }),
  make({ listing_id: 'AQ-10451', title: '3-bed apartment for rent', transaction_type: 'rent', property_type: 'Apartment', district: 'Maadi', street: 'Degla', price: 25000, area_sqm: 160, bedrooms: 3, floor: 2, furnishing: 'Semi-furnished', listed_days_ago: 6, views: 160 }),
  make({ listing_id: 'AQ-10452', title: 'Studio for rent', transaction_type: 'rent', property_type: 'Studio', district: 'Sidi Gaber', price: 6500, area_sqm: 55, bedrooms: 1, bathrooms: 1, floor: 3, furnishing: 'Furnished', listed_days_ago: 3, views: 90, owner_id: 'owner-saeed' }),
  make({ listing_id: 'AQ-10453', title: 'Family apartment for rent', transaction_type: 'rent', property_type: 'Apartment', district: 'New Cairo', price: 28000, area_sqm: 180, bedrooms: 3, bathrooms: 3, floor: 1, furnishing: 'Unfurnished', rental_term: 'Yearly', listed_days_ago: 9, views: 120 }),
  make({ listing_id: 'AQ-10454', title: '2-bed apartment for rent', transaction_type: 'rent', property_type: 'Apartment', district: 'Heliopolis', price: 16500, area_sqm: 110, bedrooms: 2, floor: 5, furnishing: 'Furnished', listed_days_ago: 1, views: 75 }),

  // ---------------- owner demo account (Al Mostafa) ----------------
  make({ listing_id: 'AQ-10460', title: 'Furnished apartment for rent', transaction_type: 'rent', property_type: 'Apartment', district: 'Dokki', price: 9000, area_sqm: 120, bedrooms: 2, floor: 4, furnishing: 'Furnished', status: 'flagged', listed_days_ago: 1, views: 0, owner_id: 'owner-mostafa', owner_response: 'kept',
    risk_flag: { score: 0.71, reasons: ['Price 54% below the model estimate'] } }),
  make({ listing_id: 'AQ-10461', title: 'Studio for rent', transaction_type: 'rent', property_type: 'Studio', district: 'Sidi Gaber', price: 9500, area_sqm: 60, bedrooms: 1, bathrooms: 1, floor: 2, furnishing: 'Furnished', status: 'pending', listed_days_ago: 0, views: 0, owner_id: 'owner-mostafa' }),
  make({ listing_id: 'AQ-10462', title: '2-bed apartment for sale', transaction_type: 'sale', property_type: 'Apartment', district: 'Mohandessin', price: 1100000, area_sqm: 110, bedrooms: 2, floor: 3, finishing_status: 'Lux', status: 'rejected', listed_days_ago: 6, views: 0, owner_id: 'owner-mostafa', owner_response: 'kept',
    risk_flag: { score: 0.66, reasons: ['Price 47% below the model estimate'] } }),
  make({ listing_id: 'AQ-10463', title: 'Duplex for sale', transaction_type: 'sale', property_type: 'Duplex', district: 'Smouha', price: 4650000, area_sqm: 220, bedrooms: 4, bathrooms: 3, floor: 7, finishing_status: 'Super lux', status: 'sold', listed_days_ago: 40, views: 711, owner_id: 'owner-mostafa' }),

  // ---------------- waiting for the admin ----------------
  make({ listing_id: 'AQ-10470', title: '3-bed apartment for sale', transaction_type: 'sale', property_type: 'Apartment', district: 'Faisal', price: 1050000, area_sqm: 150, bedrooms: 3, floor: 4, finishing_status: 'Super lux', status: 'flagged', listed_days_ago: 0, owner_id: 'owner-nour', owner_response: 'kept',
    risk_flag: { score: 0.94, reasons: ['Photos reused in 3 other listings', 'Price 40% below the model estimate'] } }),
  make({ listing_id: 'AQ-10471', title: '2-bed apartment for sale', transaction_type: 'sale', property_type: 'Apartment', district: 'Sidi Bishr', price: 5900000, area_sqm: 105, bedrooms: 2, bathrooms: 1, floor: 3, finishing_status: 'Lux', status: 'flagged', listed_days_ago: 0, owner_id: 'owner-saeed', owner_response: 'kept',
    risk_flag: { score: 0.87, reasons: ['Price 278% above the model estimate', 'Suspicious wording in the description'] } }),
  make({ listing_id: 'AQ-10472', title: 'Villa for sale', transaction_type: 'sale', property_type: 'Villa', district: 'New Cairo', price: 2100000, area_sqm: 300, bedrooms: 5, bathrooms: 4, floor: 0, finishing_status: 'Lux', status: 'flagged', listed_days_ago: 1, owner_id: 'owner-hana',
    risk_flag: { score: 0.81, reasons: ['Price unrealistic for the property type and size'] } }),
  make({ listing_id: 'AQ-10473', title: 'Furnished apartment for rent', transaction_type: 'rent', property_type: 'Apartment', district: 'Dokki', price: 4000, area_sqm: 60, bedrooms: 5, bathrooms: 1, floor: 2, furnishing: 'Furnished', status: 'flagged', listed_days_ago: 1, owner_id: 'owner-nour',
    risk_flag: { score: 0.64, reasons: ['5 bedrooms in 60 m² — inconsistent details'] } }),
  make({ listing_id: 'AQ-10474', title: 'Studio for rent', transaction_type: 'rent', property_type: 'Studio', district: 'Nasr City', price: 6000, area_sqm: 50, bedrooms: 1, bathrooms: 1, floor: 1, furnishing: 'Furnished', status: 'pending', listed_days_ago: 0, owner_id: 'owner-saeed', owner_response: 'edited' }),
  make({ listing_id: 'AQ-10475', title: '3-bed apartment for sale', transaction_type: 'sale', property_type: 'Apartment', district: 'Maadi', price: 3300000, area_sqm: 130, bedrooms: 3, floor: 3, finishing_status: 'Lux', status: 'pending', listed_days_ago: 0, owner_id: 'owner-hana' }),
];

export const STATUS_LABELS = {
  pending: 'Pending review',
  flagged: 'Flagged',
  published: 'Published',
  rejected: 'Rejected',
  sold: 'Sold',
  rented: 'Rented',
};
