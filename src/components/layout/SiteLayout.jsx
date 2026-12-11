import { Suspense, useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useSettings, useText } from '../common/SettingsContext';
import useAuth from '../../hooks/useAuth';
import { signOutUser } from '../../firebase/auth';
import { routeSeo, applySeoOverride } from '../../config/seo';
import useCourses from '../../hooks/useCourses';
import SEO from '../common/SEO';

export default function SiteLayout() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const courses = useCourses();
  const settings = useSettings();
  const t = useText();
  const { user } = useAuth();
  const { navItems, footerInformation, footerCompliance } = settings;
  const seo = applySeoOverride(routeSeo(pathname), settings.seoPages, pathname);

  // Close the mobile menu and reset scroll on route change.
  useEffect(() => {
    setOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);

  return (
    <>
      <SEO {...(seo ?? {})} />
      <a className="skip-link" href="#main">Skip to content</a>

      <aside className="topbar" aria-label="Contact and social links">
        <div className="container topbar-inner">
          <div className="topbar-contact">
            <a href={`tel:${settings.phone.replace(/[^0-9+]/g, '')}`}>{settings.phone}</a>
            <a href={`mailto:${settings.email}`}>{settings.email}</a>
          </div>
          <div className="topbar-social">
            {user ? (
              <span className="topbar-account">
                <Link to="/profile">My profile</Link>
                <span>Signed in as {user.email}</span>
                <button className="link-btn topbar-signout" onClick={() => signOutUser()}>Sign out</button>
              </span>
            ) : (
              <Link to="/login">Student login</Link>
            )}
            {settings.social.map((s) => (
              <a key={s.label} href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a>
            ))}
          </div>
        </div>
      </aside>

      <header className="container header-wrap">
        <div className="glass site-header">
          <Link to="/" className="brand" aria-label={`${settings.name} home`}>
            <img src="/logo.png" alt="" height="48" style={{ width: 'auto' }} />
            <span>{settings.name}</span>
          </Link>
          <button
            className="nav-toggle"
            aria-expanded={open}
            aria-controls="primary-nav"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? 'Close' : 'Menu'}
          </button>
          <nav id="primary-nav" className={`nav ${open ? 'open' : ''}`} aria-label="Primary">
            {navItems.map((item) => (
              <NavLink key={item.to} to={item.to}>{item.label}</NavLink>
            ))}
          </nav>
          <Link className="btn btn-primary header-cta" to="/admissions">Apply now</Link>
        </div>
      </header>

      <main id="main">
        <Suspense fallback={<p className="container section">Loading…</p>}>
          <Outlet />
        </Suspense>
      </main>

      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid wide">
            <div>
              <strong className="footer-title">{settings.name}</strong>
              <p>{settings.description}</p>
              <div className="footer-social">
                {settings.social.map((s) => (
                  <a key={s.label} href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a>
                ))}
              </div>
            </div>
            <div>
              <strong className="footer-title">{t('footer.courses')}</strong>
              <ul>
                {courses.map((p) => (
                  <li key={p.id}><Link to={`/programs/${p.id}`}>{p.title}</Link></li>
                ))}
              </ul>
            </div>
            <div>
              <strong className="footer-title">{t('footer.information')}</strong>
              <ul>
                {footerInformation.map((l) => <li key={l.to}><Link to={l.to}>{l.label}</Link></li>)}
              </ul>
            </div>
            <div>
              <strong className="footer-title">{t('footer.compliance')}</strong>
              <ul>
                {footerCompliance.map((l) => <li key={l.to}><Link to={l.to}>{l.label}</Link></li>)}
              </ul>
            </div>
            <div>
              <strong className="footer-title">{t('footer.contact')}</strong>
              <ul>
                <li>{settings.address}</li>
                <li><a href={`tel:${settings.phone.replace(/[^0-9+]/g, '')}`}>{settings.phone}</a></li>
                <li>Mobile: <a href={`tel:+91${settings.mobile}`}>{settings.mobile}</a></li>
                <li><a href={`mailto:${settings.email}`}>{settings.email}</a></li>
              </ul>
            </div>
          </div>
          <p className="copy">© {new Date().getFullYear()} {settings.name}, {settings.city}. Affiliated to {settings.affiliation}.</p>
        </div>
      </footer>
    </>
  );
}
