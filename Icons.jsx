// Small stroke icons. Decorative, so hidden from screen readers.
const base = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };

export const SparkIcon = ({ size = 15, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ stroke: color }} strokeWidth="2" {...base}>
    <path d="M12 3v5M12 16v5M3 12h5M16 12h5M6.4 6.4l3 3M14.6 14.6l3 3M17.6 6.4l-3 3M9.4 14.6l-3 3" />
  </svg>
);
export const SearchIcon = ({ size = 17, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ stroke: color }} strokeWidth="2.2" {...base}>
    <circle cx="11" cy="11" r="7" /><path d="M16.5 16.5L21 21" />
  </svg>
);
export const WarnIcon = ({ size = 20, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ stroke: color }} strokeWidth="1.8" {...base}>
    <path d="M12 3l9 17H3z" /><path d="M12 9v5M12 17h.01" />
  </svg>
);
export const CheckIcon = ({ size = 20, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ stroke: color }} strokeWidth="1.8" {...base}><path d="M20 7L9 18l-5-5" /></svg>
);
export const ChartIcon = ({ size = 26, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ stroke: color }} strokeWidth="1.8" {...base}><path d="M3 20h18M6 20V10M12 20V5M18 20v-7" /></svg>
);
export const PinIcon = ({ size = 26, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ stroke: color }} strokeWidth="1.8" {...base}>
    <path d="M12 21s-7-4.5-7-11a7 7 0 0114 0c0 6.5-7 11-7 11z" /><path d="M9.5 10.5l1.8 1.8 3.4-3.6" />
  </svg>
);
export const ShieldIcon = ({ size = 26, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ stroke: color }} strokeWidth="1.8" {...base}>
    <path d="M12 3l8 4v5c0 5-3.4 8-8 9-4.6-1-8-4-8-9V7z" /><path d="M12 9v4M12 16h.01" />
  </svg>
);
export const ChevronDown = ({ size = 24, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ stroke: color }} strokeWidth="2" {...base}><path d="M6 9l6 6 6-6" /></svg>
);
export const UploadIcon = ({ size = 30, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ stroke: color }} strokeWidth="1.6" {...base}>
    <path d="M12 16V4M8 8l4-4 4 4" /><path d="M4 16v3a1 1 0 001 1h14a1 1 0 001-1v-3" />
  </svg>
);
export const MoonIcon = ({ size = 18, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ stroke: color }} strokeWidth="1.9" {...base}>
    <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
  </svg>
);
export const SunIcon = ({ size = 18, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ stroke: color }} strokeWidth="1.9" {...base}>
    <circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
);
