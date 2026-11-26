// Districts covered by the platform, with sample price levels.
// sale = EGP per m² (asking price), rent = EGP per m² per month.
// These are SAMPLE numbers for the demo. The real values come from the trained models.

export const GOVERNORATES = ['Cairo', 'Giza', 'Alexandria'];

export const DISTRICTS = {
  'Nasr City':     { governorate: 'Cairo',      sale: 18700, rent: 105 },
  'New Cairo':     { governorate: 'Cairo',      sale: 30000, rent: 150 },
  'Maadi':         { governorate: 'Cairo',      sale: 26000, rent: 140 },
  'Heliopolis':    { governorate: 'Cairo',      sale: 21000, rent: 115 },
  'Mohandessin':   { governorate: 'Giza',       sale: 20500, rent: 125 },
  'Dokki':         { governorate: 'Giza',       sale: 21500, rent: 130 },
  'Sheikh Zayed':  { governorate: 'Giza',       sale: 26500, rent: 120 },
  'Faisal':        { governorate: 'Giza',       sale: 11500, rent: 60 },
  '6th of October':{ governorate: 'Giza',       sale: 17000, rent: 85 },
  'Smouha':        { governorate: 'Alexandria', sale: 18500, rent: 95 },
  'Sidi Gaber':    { governorate: 'Alexandria', sale: 17000, rent: 85 },
  'Sidi Bishr':    { governorate: 'Alexandria', sale: 16000, rent: 80 },
  'Montaza':       { governorate: 'Alexandria', sale: 16500, rent: 82 },
};

export const districtsOf = (governorate) =>
  Object.keys(DISTRICTS).filter((d) => !governorate || DISTRICTS[d].governorate === governorate);

export const PROPERTY_TYPES = ['Apartment', 'Duplex', 'Villa', 'Studio'];
export const FINISHING = ['Super lux', 'Lux', 'Semi-finished', 'Core & shell'];
export const FURNISHING = ['Furnished', 'Semi-furnished', 'Unfurnished'];
export const RENTAL_TERMS = ['Monthly', 'Yearly'];
export const PAYMENT = ['Cash', 'Installments', 'Cash or installments'];
