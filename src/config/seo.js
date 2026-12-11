import { site } from './site';

// Organization schema for the homepage, using verified college details only.
const organizationLd = {
  '@context': 'https://schema.org',
  '@type': 'CollegeOrUniversity',
  name: site.name,
  url: site.url,
  description: site.description,
  email: site.email,
  telephone: site.phone,
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'B/H. P.D.M. College Campus, Gondal Road',
    addressLocality: site.city,
    addressRegion: site.state,
    postalCode: '360004',
    addressCountry: 'IN',
  },
  sameAs: site.social.map((s) => s.url),
};

const page = (title, description) => ({ title, description: `${description} ${site.name}, ${site.city}.` });

const routes = {
  '/login': { title: 'Student sign in', description: 'Sign in to access study material.', noindex: true },
  '/privacy': { title: 'Privacy policy', description: 'How the college collects, uses and protects personal data.' },
  '/terms': { title: 'Terms of use', description: 'Terms for using the college website and study material.' },
  '/forgot-password': { title: 'Reset your password', description: 'Reset your student account password.', noindex: true },
  '/profile': { title: 'My profile', description: 'Your student profile.', noindex: true },
  '/register': { title: 'Create a student account', description: 'Register to access study material.', noindex: true },
  '/': { title: site.name, description: site.description, path: '/', jsonLd: organizationLd },
  '/about': page('About', 'About the college, its affiliation and campus facilities.'),
  '/management': page('Management desk', 'A message from the chairman and the Sarvodaya Educational Network.'),
  '/admissions': page('Admissions', 'How to apply to the college and contact the admissions office.'),
  '/contact': page('Contact', 'Contact the college office by phone, email or enquiry form.'),
  '/programs': page('Courses', "Bachelor's and master's courses in IT and science."),
  '/departments': page('Departments', 'The IT and Science departments.'),
  '/faculty': page('Faculty', 'Teaching and research faculty.'),
  '/notices': page('Notices', 'Official notices from the college.'),
  '/news': page('News', 'Latest news from the college.'),
  '/events': page('Events', 'Campus events and activities.'),
  '/gallery': page('Gallery', 'Photographs from campus life.'),
  '/library': page('Library', 'Library resources and facilities.'),
  '/placements': page('Placements', 'Placement information for students.'),
  '/iqac': page('IQAC', 'Internal Quality Assurance Cell reports and activities.'),
  '/students': page('Student Corner', 'Student support services and clubs.'),
  '/research': page('Research', 'Research activity at the college.'),
  '/alumni': page('Alumni', 'The alumni network.'),
  '/careers': page('Careers', 'Career opportunities at the college.'),
  '/disclosure': page('Mandatory disclosure', 'Institutional information published for public disclosure.'),
  '/accreditation': page('Accreditation', 'Affiliation and accreditation status.'),
  '/policies': page('Policies', 'Academic, student and institutional policies.'),
  '/rti': page('Right to Information', 'How to make a request under the RTI Act.'),
  '/anti-ragging': page('Anti-ragging', 'The anti-ragging policy and how to report a concern.'),
  '/grievance': page('Grievance redressal', 'How to raise a grievance.'),
  '/icc': page('Internal Complaints Committee', 'The Internal Complaints Committee and how to file a complaint.'),
};

// Metadata for static routes. Detail pages set their own, so they return null here.
export function routeSeo(pathname) {
  const key = pathname.replace(/\/$/, '') || '/';
  return routes[key] ?? null;
}

export { routes as seoRoutes };

// Search title and description saved in the admin (Site settings → Search titles) override the built-in ones.
export function applySeoOverride(seo, pages, pathname) {
  const key = pathname.replace(/\/$/, '') || '/';
  const found = (pages ?? []).find((p) => (p.path || '').replace(/\/$/, '') === key && p.title);
  if (!found) return seo;
  return { ...(seo ?? {}), path: key, title: found.title, description: found.description || seo?.description };
}
