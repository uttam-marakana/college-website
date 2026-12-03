import { Suspense, useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { site, navItems, footerInformation, footerCompliance } from '../../config/site';
import { routeSeo } from '../../config/seo';
import useCourses from '../../hooks/useCourses';
import SEO from '../common/SEO';

export default function SiteLayout() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const seo = routeSeo(pathname);
  const courses = useCourses();

  // Close the mobile menu and reset scroll on route change.
  useEffect(() => {
    setOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);

  return (
    <>
      <SEO {...(seo ?? {})} />
      <a className="skip-link" href="#main">Skip to content</a>

      <div className="topbar">
        <div className="container topbar-inner">
          <div className="topbar-contact">
            <a href={`tel:${site.phone.replace(/[^0-9+]/g, '')}`}>{site.phone}</a>
            <a href={`mailto:${site.email}`}>{site.email}</a>
          </div>
          <div className="topbar-social">
            <Link to="/login">Student login</Link>
            {site.social.map((s) => (
              <a key={s.label} href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a>
            ))}
          </div>
        </div>
      </div>

      <header className="container header-wrap">
        <div className="glass site-header">
          <Link to="/" className="brand" aria-label={`${site.name} home`}>
            <img src="/logo.png" alt="" height="48" style={{ width: 'auto' }} />
            <span>{site.name}</span>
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
              <strong className="footer-title">{site.name}</strong>
              <p>{site.description}</p>
              <div className="footer-social">
                {site.social.map((s) => (
                  <a key={s.label} href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a>
                ))}
              </div>
            </div>
            <div>
              <strong className="footer-title">Courses</strong>
              <ul>
                {courses.map((p) => (
                  <li key={p.id}><Link to={`/programs/${p.id}`}>{p.title}</Link></li>
                ))}
              </ul>
            </div>
            <div>
              <strong className="footer-title">Information</strong>
              <ul>
                {footerInformation.map((l) => <li key={l.to}><Link to={l.to}>{l.label}</Link></li>)}
              </ul>
            </div>
            <div>
              <strong className="footer-title">Compliance</strong>
              <ul>
                {footerCompliance.map((l) => <li key={l.to}><Link to={l.to}>{l.label}</Link></li>)}
              </ul>
            </div>
            <div>
              <strong className="footer-title">Contact</strong>
              <ul>
                <li>{site.address}</li>
                <li><a href={`tel:${site.phone.replace(/[^0-9+]/g, '')}`}>{site.phone}</a></li>
                <li>Mobile: <a href={`tel:+91${site.mobile}`}>{site.mobile}</a></li>
                <li><a href={`mailto:${site.email}`}>{site.email}</a></li>
              </ul>
            </div>
          </div>
          <p className="copy">© {new Date().getFullYear()} {site.name}, {site.city}. Affiliated to {site.affiliation}.</p>
        </div>
      </footer>
    </>
  );
}
