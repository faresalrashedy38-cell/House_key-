import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_PREFERENCES, DEMO_USERS, MOCK_LISTINGS } from '../data/mockData';
import { estimatePrice, priceGap, riskFromSignals, warningLevel } from '../utils/ai';
import { t } from '../i18n';

const storage = {
  get(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
    }
  },
};

const AppContext = createContext(null);

function usePersistent(key, initial) {
  const [value, setValue] = useState(() => storage.get(key, initial));
  useEffect(() => storage.set(key, value), [key, value]);
  return [value, setValue];
}

const SAMPLE_DATA = { favorites: ['AQ-10434', 'AQ-10431', 'AQ-10432'], compare: ['AQ-10428', 'AQ-10434', 'AQ-10443'], preferences: DEFAULT_PREFERENCES };
const EMPTY_DATA = { favorites: [], compare: [], preferences: DEFAULT_PREFERENCES };

const INITIAL_ACCOUNTS = [
  { id: 'admin-1', name: 'Fares', email: 'fareshatem66779@gmail.com', role: 'admin', initials: 'F', password: 'fares2005', registered: true }
];

export function AppProvider({ children }) {
  const [listings, setListings] = usePersistent('aqarai.listings.v1', MOCK_LISTINGS);
  const [user, setUser] = usePersistent('aqarai.user', null);
  
  const [accounts, setAccounts] = usePersistent('aqarai.accounts', INITIAL_ACCOUNTS);
  
  const [userData, setUserData] = usePersistent('aqarai.userdata', {});
  const uid = user?.id || 'guest';
  const base = user?.registered ? EMPTY_DATA : SAMPLE_DATA;
  const mine = userData[uid] || base;
  const { favorites, compare, preferences } = mine;

  const updateMine = useCallback((key, next) => {
    setUserData((all) => {
      const current = all[uid] || base;
      const value = typeof next === 'function' ? next(current[key]) : next;
      return { ...all, [uid]: { ...current, [key]: value } };
    });
  }, [setUserData, uid, base]);
  const setFavorites = useCallback((v) => updateMine('favorites', v), [updateMine]);
  const setCompare = useCallback((v) => updateMine('compare', v), [updateMine]);
  const setPreferences = useCallback((v) => updateMine('preferences', v), [updateMine]);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const notify = useCallback((message) => {
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  const getListing = useCallback((id) => listings.find((l) => l.listing_id === id), [listings]);

  const toggleFavorite = useCallback((id) => {
    setFavorites((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));
  }, [setFavorites]);

  const toggleCompare = useCallback((id) => {
    setCompare((c) => {
      if (c.includes(id)) return c.filter((x) => x !== id);
      if (c.length >= 4) { notify(t('You can compare up to 4 properties')); return c; }
      return [...c, id];
    });
  }, [setCompare, notify]);

  const login = useCallback((role) => setUser(DEMO_USERS[role] || DEMO_USERS.buyer), [setUser]);

  const register = useCallback((data) => {
    const email = data.email.trim().toLowerCase();
    if (accounts.some((a) => a.email === email)) return { ok: false, error: 'An account with this email already exists' };
    const role = data.accountType === 'owner' ? 'owner' : 'buyer';
    const initials = data.name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
    const account = { id: `user-${Date.now()}`, name: data.name.trim(), email, role, initials: initials || '?', registered: true };
    setAccounts((all) => [...all, { ...account, password: data.password }]);
    setUser(account);
    return { ok: true, user: account };
  }, [accounts, setAccounts, setUser]);

  const loginWithEmail = useCallback((emailInput, password) => {
    const email = emailInput.trim().toLowerCase();
    const found = accounts.find((a) => a.email === email);
    if (!found) return { ok: false, error: 'No account with this email. Create one first.' };
    if (found.password !== password) return { ok: false, error: 'Wrong password' };
    const { password: _hidden, ...account } = found;
    setUser(account);
    return { ok: true, user: account };
  }, [accounts, setUser]);
  
  const logout = useCallback(() => setUser(null), [setUser]);

  const submitListing = useCallback((form, ownerResponse) => {
    const id = `AQ-${Math.floor(20000 + Math.random() * 79999)}`;
    const estimate = estimatePrice(form);
    const gap = priceGap(form.price, estimate);
    const level = warningLevel(gap);
    const risk = level === 'flagged' || level === 'warning' ? riskFromSignals({ gap }) : null;
    const listing = {
      ...form,
      listing_id: id,
      price_estimate: estimate,
      price_gap: gap,
      status: level === 'flagged' ? 'flagged' : 'pending',
      risk_flag: risk,
      owner_response: ownerResponse || (level === 'warning' || level === 'flagged' ? 'kept' : null),
      owner_id: user?.role === 'owner' ? user.id : 'owner-mostafa',
      listed_days_ago: 0,
      views: 0,
      photos: form.photos || 4,
      amenities: form.amenities || [],
    };
    setListings((all) => [listing, ...all]);
    return listing;
  }, [setListings, user]);

  const reviewListing = useCallback((id, decision) => {
    setListings((all) => all.map((l) => {
      if (l.listing_id !== id) return l;
      const approved = decision === 'approve';
      return {
        ...l,
        status: approved ? 'published' : 'rejected',
        risk_flag: l.risk_flag ? { ...l.risk_flag, reviewed: true } : null,
      };
    }));
    notify(t(decision === 'approve' ? '{id} approved and published' : '{id} rejected', { id }));
  }, [setListings, notify]);

  const resetDemo = useCallback(() => {
    setListings(MOCK_LISTINGS);
    setUserData({});
    notify(t('Demo data reset'));
  }, [setListings, setUserData, notify]);

  const value = useMemo(() => ({
    listings, getListing, user, login, loginWithEmail, register, logout,
    favorites, toggleFavorite, compare, toggleCompare, setCompare,
    preferences, setPreferences, submitListing, reviewListing, resetDemo, notify,
  }), [listings, getListing, user, login, loginWithEmail, register, logout, favorites, toggleFavorite, compare, toggleCompare, setCompare, preferences, setPreferences, submitListing, reviewListing, resetDemo, notify]);

  return (
    <AppContext.Provider value={value}>
      {children}
      {toast && <div className="toast" role="status">{toast}</div>}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>');
  return ctx;
}