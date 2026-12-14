import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/auth';
import { useI18n } from '../i18n/context';
import { resetDemoData } from '../services';
import { PumpIcon } from './Icons';
import { LanguageToggle } from './LanguageToggle';

export function Layout() {
  const { t } = useI18n();
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [bannerOpen, setBannerOpen] = useState(true);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <div className="app">
      <a href="#main" className="skip-link">Skip to content</a>
      {bannerOpen && (
        <div className="demo-banner" role="note">
          <span>{t('demoBanner')}</span>
          <span className="demo-banner__actions">
            <button type="button" className="link-btn" onClick={resetDemoData}>{t('resetDemo')}</button>
            <button type="button" className="link-btn" aria-label="Dismiss" onClick={() => setBannerOpen(false)}>×</button>
          </span>
        </div>
      )}
      <header className="header">
        <div className="container header__inner">
          <Link to="/" className="brand">
            <span className="brand__logo"><PumpIcon size={20} /></span>
            <span className="brand__name">FuelWatch <span>Malawi</span></span>
          </Link>
          <nav className="header__nav" aria-label="Main">
            {user?.role === 'admin' && <NavLink to="/admin">{t('nav.admin')}</NavLink>}
            {user?.role === 'staff' && <NavLink to="/dashboard">{t('nav.dashboard')}</NavLink>}
            {user ? (
              <button type="button" className="link-btn" onClick={handleSignOut}>{t('nav.logout')}</button>
            ) : (
              <NavLink to="/login">{t('nav.login')}</NavLink>
            )}
            <LanguageToggle />
          </nav>
        </div>
      </header>
      <main id="main" className="container main">
        <Outlet />
      </main>
      <footer className="footer">
        <div className="container">
          <p>{t('appName')} · {t('tagline')}</p>
        </div>
      </footer>
    </div>
  );
}
