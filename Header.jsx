import { useEffect, useState } from 'react';
  import { Link, useNavigate } from 'react-router-dom';
  import { useApp } from '../context/AppContext';
  import { t } from '../i18n';
  import { useSettings } from '../context/SettingsContext';
  import { MoonIcon, SunIcon } from './Icons';

  function Toggles() {
    const { lang, theme, toggleLang, toggleTheme } = useSettings();
    return (
      <>
        <button
          type="button"
          className="icon-btn"
          onClick={toggleLang}
          aria-label={t(lang === 'ar' ? 'Switch to English' : 'Switch to Arabic')}
          lang={lang === 'ar' ? 'en' : 'ar'}
          style={{ fontFamily: lang === 'ar' ? 'Inter, sans-serif' : "'IBM Plex Sans Arabic', sans-serif" }}
        >
          {lang === 'ar' ? 'EN' : 'عربي'}
        </button>
        <button
          type="button"
          className="icon-btn"
          onClick={toggleTheme}
          aria-label={t(theme === 'dark' ? 'Light mode' : 'Dark mode')}
          title={t(theme === 'dark' ? 'Light mode' : 'Dark mode')}
        >
          {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
        </button>
      </>
    );
  }

  const MenuIcon = ({ isOpen }) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ transition: 'transform 0.3s ease' }}>
      {isOpen ? (
        <>
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </>
      ) : (
        <>
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </>
      )}
    </svg>
  );

  export default function Header({ variant = 'light' }) {
    const { user, logout } = useApp();
    const { theme } = useSettings();
    const navigate = useNavigate();
    const [scrolled, setScrolled] = useState(() => (typeof window !== 'undefined' ? window.scrollY > 30 : false));
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    useEffect(() => {
      const onScroll = () => setScrolled(window.scrollY > 30);
      window.addEventListener('scroll', onScroll, { passive: true });
      return () => window.removeEventListener('scroll', onScroll);
    }, []);

    useEffect(() => {
      const handleResize = () => {
        if (window.innerWidth > 768) {
          setIsMobileMenuOpen(false);
        }
      };
      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
    }, []);

    const isHero = variant === 'hero';
    const onHero = isHero && !scrolled;

    const accountLink = user?.role === 'owner' ? '/my-listings' : user?.role === 'admin' ? '/admin' : '/account';
    const accountText = user?.role === 'owner' ? 'My listings' : user?.role === 'admin' ? 'Admin' : 'My account';

    const handleLogout = () => {
      logout();
      navigate('/');
      setIsMobileMenuOpen(false);
    };

    const closeMenu = () => setIsMobileMenuOpen(false);

    const glassFallback = theme === 'dark' ? 'rgba(18, 22, 25, 0.76)' : 'rgba(255, 255, 255, 0.76)';
    const glassSurface = `color-mix(in srgb, var(--surface, ${glassFallback}) 76%, transparent)`;

    const headerAnimations = `
      @keyframes gentlePulse {
        0% { transform: scale(1); }
        50% { transform: scale(1.05); }
        100% { transform: scale(1); }
      }
      
      .site-header .brand {
        display: inline-block;
        animation: gentlePulse 3.5s ease-in-out infinite;
      }

      .site-header .nav {
        margin-inline-start: 3.5rem; 
      }

      .site-header .nav a {
        position: relative;
        transition: opacity 0.3s ease;
      }

      .site-header .nav a::after {
        content: '';
        position: absolute;
        width: 0;
        height: 2px;
        bottom: -4px;
        left: 50%;
        background-color: currentColor;
        transition: all 0.3s ease;
        transform: translateX(-50%);
        border-radius: 2px;
      }

      .site-header .nav a:hover::after {
        width: 100%;
      }

      .mobile-menu-btn {
        display: none;
        background: none;
        border: none;
        cursor: pointer;
        color: inherit;
        padding: 8px;
      }

      .mobile-nav-overlay {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background-color: rgba(0, 0, 0, 0.5);
        z-index: 1001;
        opacity: 0;
        visibility: hidden;
        transition: opacity 0.3s ease, visibility 0.3s ease;
      }

      .mobile-nav-overlay.is-open {
        opacity: 1;
        visibility: visible;
      }

      .mobile-nav-panel {
        position: fixed;
        top: 0;
        right: -300px;
        left: auto !important; 
        width: 280px;
        height: 100vh;
        background-color: var(--surface);
        z-index: 1002;
        padding: 2rem 1.5rem;
        box-shadow: -4px 0 20px rgba(0,0,0,0.1);
        transition: right 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
      }

      .mobile-nav-panel.is-open {
        right: 0 !important;
      }

      .mobile-nav-panel .nav {
        display: flex;
        flex-direction: column;
        margin: 0;
        gap: 1rem;
      }

      .mobile-nav-panel .header-actions {
        display: flex;
        flex-direction: column;
        gap: 1rem;
        margin-top: auto;
      }

      .mobile-nav-panel .close-btn {
        align-self: flex-start;
        background: none;
        border: none;
        cursor: pointer;
        color: inherit;
        padding: 8px;
        margin-bottom: 1rem;
      }

      @media (max-width: 768px) {
        .site-header .nav, 
        .site-header .header-actions:not(.mobile-nav-panel .header-actions) {
          display: none;
        }
        .mobile-menu-btn {
          display: flex;
          align-items: center;
          justify-content: center;
        }
      }
    `;

    if (variant === 'admin') {
      return (
        <>
          <style>{headerAnimations}</style>
          <header
            className="site-header admin"
            style={{
              position: 'sticky',
              top: 0,
              zIndex: 1000,
              backgroundColor: 'color-mix(in srgb, var(--panel-bg, #111827) 82%, transparent)',
              backdropFilter: 'blur(16px) saturate(180%)',
              WebkitBackdropFilter: 'blur(16px) saturate(180%)',
              borderBottom: '1px solid var(--panel-line)',
            }}
          >
            <div className="container bar" style={{ justifyContent: 'space-between' }}>
              <div className="row">
                <Link to="/" className="brand">{t('House Key')}</Link>
                <span className="badge" style={{ background: 'var(--panel-line)', color: 'var(--panel-muted)' }}>{t("Admin")}</span>
              </div>
              
              <div className="row hide-sm">
                <Toggles />
                <span className="small" style={{ color: 'var(--panel-muted)' }}>{t(user?.name || 'Admin')} · {t('System administrator')}</span>
                <button type="button" className="btn btn-glass" onClick={handleLogout}>{t("Log out")}</button>
              </div>

              <button className="mobile-menu-btn" onClick={() => setIsMobileMenuOpen(true)} aria-label="Menu">
                <MenuIcon isOpen={false} />
              </button>
            </div>
          </header>

          <div className={`mobile-nav-overlay ${isMobileMenuOpen ? 'is-open' : ''}`} onClick={closeMenu}></div>
          <div className={`mobile-nav-panel ${isMobileMenuOpen ? 'is-open' : ''}`}>
            <button className="close-btn" onClick={closeMenu} aria-label="Close menu">
                <MenuIcon isOpen={true} />
            </button>
            <div className="header-actions">
                <div style={{display: 'flex', gap: '8px', marginBottom: '1rem', justifyContent: 'center'}}>
                  <Toggles />
                </div>
                <span className="small muted" style={{ textAlign: 'center' }}>{t(user?.name || 'Admin')} · {t('System administrator')}</span>
                <button type="button" className="btn btn-outline" onClick={handleLogout} style={{width: '100%'}}>{t("Log out")}</button>
            </div>
          </div>
        </>
      );
    }

    const headerStyle = {
      position: isHero ? 'fixed' : 'sticky',
      top: 0,
      left: 0,
      right: 0,
      zIndex: 1000,
      backgroundColor: onHero ? 'transparent' : glassSurface,
      backdropFilter: onHero ? 'none' : 'blur(16px) saturate(180%)',
      WebkitBackdropFilter: onHero ? 'none' : 'blur(16px) saturate(180%)',
      borderBottom: onHero ? '1px solid transparent' : '1px solid var(--line)',
      boxShadow: scrolled ? '0 8px 32px rgba(0, 0, 0, 0.08)' : 'none',
      transition: 'background-color 0.3s ease, backdrop-filter 0.3s ease, box-shadow 0.3s ease, border-color 0.3s ease',
    };

    return (
      <>
        <style>{headerAnimations}</style>
        <header className={`site-header${onHero ? ' on-hero fade-down' : ''}`} style={headerStyle}>
          <div className="container bar">
            <Link to="/" className="brand">{t('House Key')}</Link>
            
            <nav className="nav" aria-label={t("Main")}>
              <Link to="/search?deal=sale">{t("Buy")}</Link>
              <Link to="/search?deal=rent">{t("Rent")}</Link>
              <Link to="/estimate">{t("Price estimate")}</Link>
            </nav>
            
            <div className="header-actions">
              <Toggles />
              {user ? (
                <>
                  <Link to={accountLink} className={`btn ${onHero ? 'btn-glass' : 'btn-outline'}`}>{t(accountText)}</Link>
                  <button type="button" className={`btn hide-sm ${onHero ? 'btn-glass' : 'btn-ghost'}`} onClick={handleLogout}>{t("Log out")}</button>
                </>
              ) : (
                <Link to="/login" className={`btn ${onHero ? 'btn-glass' : 'btn-outline'}`}>{t("Log in")}</Link>
              )}
              <Link to="/list-property" className={`btn ${onHero ? 'btn-light' : 'btn-primary'}`}>{t("List a property")}</Link>
            </div>

            <button className="mobile-menu-btn" onClick={() => setIsMobileMenuOpen(true)} aria-label="Menu">
              <MenuIcon isOpen={false} />
            </button>
          </div>
        </header>

        <div className={`mobile-nav-overlay ${isMobileMenuOpen ? 'is-open' : ''}`} onClick={closeMenu}></div>
        <div className={`mobile-nav-panel ${isMobileMenuOpen ? 'is-open' : ''}`}>
          <button className="close-btn" onClick={closeMenu} aria-label="Close menu">
              <MenuIcon isOpen={true} />
          </button>
          
          <nav className="nav" aria-label={t("Main Mobile")} onClick={closeMenu}>
              <Link to="/search?deal=sale" style={{padding: '10px 0', fontSize: '1.1rem'}}>{t("Buy")}</Link>
              <Link to="/search?deal=rent" style={{padding: '10px 0', fontSize: '1.1rem'}}>{t("Rent")}</Link>
              <Link to="/estimate" style={{padding: '10px 0', fontSize: '1.1rem'}}>{t("Price estimate")}</Link>
          </nav>
          
          <div className="header-actions">
              <div style={{display: 'flex', gap: '8px', marginBottom: '1rem'}}>
                <Toggles />
              </div>
              
              {user ? (
                <>
                  <Link to={accountLink} className="btn btn-outline" style={{width: '100%', marginBottom: '10px'}} onClick={closeMenu}>{t(accountText)}</Link>
                  <button type="button" className="btn btn-ghost" style={{width: '100%', marginBottom: '10px'}} onClick={handleLogout}>{t("Log out")}</button>
                </>
              ) : (
                <Link to="/login" className="btn btn-outline" style={{width: '100%', marginBottom: '10px'}} onClick={closeMenu}>{t("Log in")}</Link>
              )}
              <Link to="/list-property" className="btn btn-primary" style={{width: '100%'}} onClick={closeMenu}>{t("List a property")}</Link>
              </div>
        </div>
      </>
    );
  }