import { Suspense, useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import {
  site,
  navItems,
  footerInformation,
  footerCompliance,
} from "../../config/site";
import { routeSeo } from "../../config/seo";
import useCourses from "../../hooks/useCourses";
import SEO from "../common/SEO";

export default function SiteLayout() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const seo = routeSeo(pathname);
  const courses = useCourses();

  // Close the mobile menu and reset scroll on route change.
  useEffect(() => {
    setOpen(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  return (
    <>
      <SEO {...(seo ?? {})} />
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <div className="topbar">
        <div className="container topbar-inner">
          <div className="topbar-contact">
            <a href={`tel:${site.phone.replace(/[^0-9+]/g, "")}`}>
              {site.phone}
            </a>
            <a href={`mailto:${site.email}`}>{site.email}</a>
          </div>
          <div className="topbar-social">
            <Link to="/login">Student login</Link>
            {site.social.map((s) => (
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
      </div>

      <header className="container header-wrap">
        <div className="glass site-header">
          <Link to="/" className="brand" aria-label={`${site.name} home`}>
            <img src="/logo.png" alt="" width="40" height="40" />
            <span>{site.name}</span>
          </Link>
          <button
            className="nav-toggle"
            aria-expanded={open}
            aria-controls="primary-nav"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? (
              "close"
            ) : (
              <span>
                <svg
                  aria-hidden="true"
                  width="36"
                  height="36"
                  viewBox="0 0 21 21"
                  xmlns="http://www.w3.org/2000/svg"
                  data-iconid="343285"
                  data-svgname="Side Menu"
                >
                  <g fill="none" fill-rule="evenodd" transform="translate(3 5)">
                    <g
                      stroke="#000000"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    >
                      <path d="m4.5 1.5h8"></path>

                      <path d="m4.5 5.498h5"></path>

                      <path d="m4.5 9.5h8"></path>
                    </g>

                    <path
                      d="m1.49884033 2.5c.5 0 1-.5 1-1s-.5-1-1-1-.99884033.5-.99884033 1 .49884033 1 .99884033 1zm0 4c.5 0 1-.5 1-1s-.5-1-1-1-.99884033.5-.99884033 1 .49884033 1 .99884033 1zm0 4c.5 0 1-.5 1-1s-.5-1-1-1-.99884033.5-.99884033 1 .49884033 1 .99884033 1z"
                      fill="#000000"
                    ></path>
                  </g>
                </svg>
              </span>
            )}
          </button>
          <nav
            id="primary-nav"
            className={`nav ${open ? "open" : ""}`}
            aria-label="Primary"
          >
            {navItems.map((item) => (
              <NavLink key={item.to} to={item.to}>
                {item.label}
              </NavLink>
            ))}
          </nav>
          <Link className="btn btn-primary header-cta" to="/admissions">
            Apply now
          </Link>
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
            <div>
              <strong className="footer-title">Courses</strong>
              <ul>
                {courses.map((p) => (
                  <li key={p.id}>
                    <Link to={`/programs/${p.id}`}>{p.title}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <strong className="footer-title">Information</strong>
              <ul>
                {footerInformation.map((l) => (
                  <li key={l.to}>
                    <Link to={l.to}>{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <strong className="footer-title">Compliance</strong>
              <ul>
                {footerCompliance.map((l) => (
                  <li key={l.to}>
                    <Link to={l.to}>{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <strong className="footer-title">Contact</strong>
              <ul>
                <li>{site.address}</li>
                <li>
                  <a href={`tel:${site.phone.replace(/[^0-9+]/g, "")}`}>
                    {site.phone}
                  </a>
                </li>
                <li>
                  Mobile: <a href={`tel:+91${site.mobile}`}>{site.mobile}</a>
                </li>
                <li>
                  <a href={`mailto:${site.email}`}>{site.email}</a>
                </li>
              </ul>
            </div>
          </div>
          <p className="copy">
            © {new Date().getFullYear()} {site.name}, {site.city}. Affiliated to{" "}
            {site.affiliation}.
          </p>
        </div>
      </footer>
    </>
  );
}
