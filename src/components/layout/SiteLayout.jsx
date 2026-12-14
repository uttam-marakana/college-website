import { Suspense, useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useSettings, useText } from "../common/SettingsContext";
import useAuth from "../../hooks/useAuth";
import { signOutUser } from "../../firebase/auth";
import { routeSeo, applySeoOverride } from "../../config/seo";
import useCourses from "../../hooks/useCourses";
import SEO from "../common/SEO";

export default function SiteLayout() {
  const [open, setOpen] = useState(false);
  const menuButton = useRef(null);
  const primaryNav = useRef(null);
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
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const previousOverflow = document.body.style.overflow;
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
        menuButton.current?.focus();
      } else if (event.key === "Tab") {
        const focusable = primaryNav.current?.querySelectorAll(
          "a[href], button:not(:disabled)",
        );
        if (!focusable?.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    primaryNav.current?.querySelector("a")?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <>
      <SEO {...(seo ?? {})} />
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <aside className="topbar" aria-label="Contact and social links">
        <div className="container topbar-inner">
          <div className="topbar-contact">
            <a href={`tel:${settings.phone.replace(/[^0-9+]/g, "")}`}>
              {settings.phone}
            </a>
            <a href={`mailto:${settings.email}`}>{settings.email}</a>
          </div>
          <div className="topbar-social">
            {user ? (
              <span className="topbar-account">
                <Link to="/profile">My profile</Link>
                <span>Signed in as {user.email}</span>
                <button
                  className="link-btn topbar-signout"
                  onClick={() => signOutUser()}
                >
                  Sign out
                </button>
              </span>
            ) : (
              <Link to="/login">Student login</Link>
            )}
            {settings.social.map((s) => (
              <a
                key={s.label}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {s.label}
              </a>
            ))}
          </div>
        </div>
      </aside>

      <header className="container header-wrap">
        <div className="glass site-header">
          <Link to="/" className="brand" aria-label={`${settings.name} home`}>
            <img src="/sarvodaya-mark.svg" alt="" className="site-logo-mark" width="44" height="44" />
            <span className="site-wordmark"><strong>Sarvodaya</strong><small>College of Science &amp; Technology</small></span>
          </Link>
          <button
            ref={menuButton}
            className="nav-toggle"
            type="button"
            aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={open}
            aria-controls="primary-nav"
            onClick={() => setOpen((v) => !v)}
          >
            <span
              className={`nav-toggle-icon ${open ? "is-open" : ""}`}
              aria-hidden="true"
            >
              <i />
              <i />
              <i />
            </span>
          </button>
          <nav
            ref={primaryNav}
            id="primary-nav"
            className={`primary-nav ${open ? "open" : ""}`}
            aria-label="Primary"
          >
            <div className="nav-drawer-head">
              <span>Explore</span>
              <button
                type="button"
                className="nav-drawer-close"
                onClick={() => {
                  setOpen(false);
                  menuButton.current?.focus();
                }}
                aria-label="Close navigation menu"
              >
                ×
              </button>
            </div>
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => (isActive ? "active" : undefined)}
              >
                {item.label}
                <span aria-hidden="true">↗</span>
              </NavLink>
            ))}
            {user ? (
              <>
                <Link
                  className="nav-account-link"
                  to="/profile"
                  onClick={() => setOpen(false)}
                >
                  My profile
                </Link>
                <button
                  className="nav-account-link nav-account-button"
                  type="button"
                  onClick={() => signOutUser()}
                >
                  Sign out
                </button>
              </>
            ) : (
              <Link
                className="nav-account-link"
                to="/login"
                onClick={() => setOpen(false)}
              >
                Student login
              </Link>
            )}
            <Link
              className="btn btn-primary nav-apply"
              to="/admissions"
              onClick={() => setOpen(false)}
            >
              Apply now
            </Link>
          </nav>
        </div>
        {open && (
          <button
            className="nav-backdrop"
            type="button"
            aria-label="Close navigation menu"
            onClick={() => {
              setOpen(false);
              menuButton.current?.focus();
            }}
          />
        )}
      </header>

      <main id="main">
        <Suspense fallback={<p className="container section">Loading…</p>}>
          <Outlet />
        </Suspense>
      </main>

      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid wide">
            <div className="footer-brand-block">
              <Link
                to="/"
                className="footer-brand"
                aria-label={`${settings.name} home`}
              >
                <img src="/sarvodaya-mark.svg" alt="" width="44" height="44" />
                <strong>{settings.name}</strong>
              </Link>
              <p>{settings.description}</p>
              <div className="footer-social">
                {settings.social.map((s) => (
                  <a
                    key={s.label}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            </div>
            <FooterDisclosure title={t("footer.courses")}>
              <ul>
                {courses.map((p) => (
                  <li key={p.id}>
                    <Link to={`/programs/${p.id}`}>{p.title}</Link>
                  </li>
                ))}
              </ul>
            </FooterDisclosure>
            <FooterDisclosure title={t("footer.information")}>
              <ul>
                {footerInformation.map((l) => (
                  <li key={l.to}>
                    <Link to={l.to}>{l.label}</Link>
                  </li>
                ))}
              </ul>
            </FooterDisclosure>
            <FooterDisclosure title={t("footer.compliance")}>
              <ul>
                {footerCompliance.map((l) => (
                  <li key={l.to}>
                    <Link to={l.to}>{l.label}</Link>
                  </li>
                ))}
              </ul>
            </FooterDisclosure>
            <FooterDisclosure title={t("footer.contact")}>
              <ul>
                <li>{settings.address}</li>
                <li>
                  <a href={`tel:${settings.phone.replace(/[^0-9+]/g, "")}`}>
                    {settings.phone}
                  </a>
                </li>
                <li>
                  Mobile:{" "}
                  <a href={`tel:+91${settings.mobile}`}>{settings.mobile}</a>
                </li>
                <li>
                  <a href={`mailto:${settings.email}`}>{settings.email}</a>
                </li>
              </ul>
            </FooterDisclosure>
          </div>
          <p className="copy">
            © {new Date().getFullYear()} {settings.name}, {settings.city}.
            Affiliated to {settings.affiliation}.
          </p>
        </div>
      </footer>
    </>
  );
}

function FooterDisclosure({ title, children }) {
  const [compact, setCompact] = useState(false);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 1024px)");
    const update = () => {
      setCompact(query.matches);
      setExpanded(false);
    };
    update();
    if (query.addEventListener) {
      query.addEventListener("change", update);
      return () => query.removeEventListener("change", update);
    }
    query.addListener(update);
    return () => query.removeListener(update);
  }, []);

  return (
    <details
      className={`footer-disclosure ${compact ? "is-compact" : ""}`}
      open={!compact || expanded}
      onToggle={(event) => {
        if (compact) setExpanded(event.currentTarget.open);
      }}
    >
      <summary className="footer-title">{title}</summary>
      <div className="footer-disclosure-content">{children}</div>
    </details>
  );
}
