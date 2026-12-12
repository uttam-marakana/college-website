import { site } from "./site";

const normalizePath = (pathname = "/") => pathname.replace(/\/+$/, "") || "/";

const socialUrls = (site.social ?? []).map((s) => s?.url).filter(Boolean);

const organizationLd = {
  "@context": "https://schema.org",
  "@type": "CollegeOrUniversity",
  name: site.name,
  url: site.url,
  description: site.description,
  email: site.email,
  telephone: site.phone,
  address: {
    "@type": "PostalAddress",
    streetAddress: "B/H. P.D.M. College Campus, Gondal Road",
    addressLocality: site.city,
    addressRegion: site.state,
    postalCode: "360004",
    addressCountry: "IN",
  },
  ...(socialUrls.length ? { sameAs: socialUrls } : {}),
};

const buildBreadcrumbLd = (path, title) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: `${site.url}/`,
    },
    {
      "@type": "ListItem",
      position: 2,
      name: title,
      item: `${site.url}${path}`,
    },
  ],
});

const page = (path, title, description) => ({
  path,
  title,
  description: `${description} ${site.name}, ${site.city}.`,
  jsonLd: buildBreadcrumbLd(path, title),
});

const routes = {
  "/": {
    path: "/",
    title: site.name,
    description: site.description,
    jsonLd: organizationLd,
  },
  "/login": {
    path: "/login",
    title: "Student sign in",
    description: "Sign in to access study material.",
    noindex: true,
  },
  "/register": {
    path: "/register",
    title: "Create a student account",
    description: "Register to access study material.",
    noindex: true,
  },
  "/forgot-password": {
    path: "/forgot-password",
    title: "Reset your password",
    description: "Reset your student account password.",
    noindex: true,
  },
  "/profile": {
    path: "/profile",
    title: "My profile",
    description: "Your student profile.",
    noindex: true,
  },
  "/privacy": page(
    "/privacy",
    "Privacy policy",
    "How the college collects, uses and protects personal data.",
  ),
  "/terms": page(
    "/terms",
    "Terms of use",
    "Terms for using the college website and study material.",
  ),
  "/about": page(
    "/about",
    "About",
    "About the college, its affiliation and campus facilities.",
  ),
  "/management": page(
    "/management",
    "Management desk",
    "A message from the chairman and the Sarvodaya Educational Network.",
  ),
  "/admissions": page(
    "/admissions",
    "Admissions",
    "How to apply to the college and contact the admissions office.",
  ),
  "/contact": page(
    "/contact",
    "Contact",
    "Contact the college office by phone, email or enquiry form.",
  ),
  "/programs": page(
    "/programs",
    "Courses",
    "Bachelor's and master's courses in IT and science.",
  ),
  "/departments": page(
    "/departments",
    "Departments",
    "The IT and Science departments.",
  ),
  "/faculty": page("/faculty", "Faculty", "Teaching and research faculty."),
  "/notices": page("/notices", "Notices", "Official notices from the college."),
  "/news": page("/news", "News", "Latest news from the college."),
  "/events": page("/events", "Events", "Campus events and activities."),
  "/gallery": page("/gallery", "Gallery", "Photographs from campus life."),
  "/library": page("/library", "Library", "Library resources and facilities."),
  "/placements": page(
    "/placements",
    "Placements",
    "Placement information for students.",
  ),
  "/iqac": page(
    "/iqac",
    "IQAC",
    "Internal Quality Assurance Cell reports and activities.",
  ),
  "/students": page(
    "/students",
    "Student Corner",
    "Student support services and clubs.",
  ),
  "/research": page(
    "/research",
    "Research",
    "Research activity at the college.",
  ),
  "/alumni": page("/alumni", "Alumni", "The alumni network."),
  "/careers": page(
    "/careers",
    "Careers",
    "Career opportunities at the college.",
  ),
  "/disclosure": page(
    "/disclosure",
    "Mandatory disclosure",
    "Institutional information published for public disclosure.",
  ),
  "/accreditation": page(
    "/accreditation",
    "Accreditation",
    "Affiliation and accreditation status.",
  ),
  "/policies": page(
    "/policies",
    "Policies",
    "Academic, student and institutional policies.",
  ),
  "/rti": page(
    "/rti",
    "Right to Information",
    "How to make a request under the RTI Act.",
  ),
  "/anti-ragging": page(
    "/anti-ragging",
    "Anti-ragging",
    "The anti-ragging policy and how to report a concern.",
  ),
  "/grievance": page(
    "/grievance",
    "Grievance redressal",
    "How to raise a grievance.",
  ),
  "/icc": page(
    "/icc",
    "Internal Complaints Committee",
    "The Internal Complaints Committee and how to file a complaint.",
  ),
};

export function routeSeo(pathname) {
  return routes[normalizePath(pathname)] ?? null;
}

export { routes as seoRoutes };

export function applySeoOverride(seo, pages, pathname) {
  const key = normalizePath(pathname);
  const found = (pages ?? []).find(
    (p) => normalizePath(p.path || "") === key && p.title,
  );
  if (!found) return seo;
  return {
    ...(seo ?? {}),
    path: key,
    title: found.title,
    description: found.description || seo?.description,
  };
}
