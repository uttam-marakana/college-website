// Verified from https://www.sarvodayacollege.org (contact, about, courses, management pages).
// Anything set to null is shown as "To be verified" until the college confirms it.

export const site = {
  name: 'Sarvodaya College',
  city: 'Rājkot',
  state: 'Gujarat',
  url: 'https://www.sarvodayacollege.org',
  tagline: 'College is a time for exploration',
  affiliation: 'Saurashtra University',
  description:
    'Sarvodaya College in Rājkot, Gujarat, is affiliated to Saurashtra University and offers programs in information technology and science.',
  address: 'B/H. P.D.M. College Campus, Gondal Road, Rajkot-360004, Gujarat, India',
  phone: '(0281) 2366537 / 36',
  mobile: '9409780700',
  email: 'sarvodaya.college@yahoo.com',
  mapEmbed:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3692.2900740855275!2d70.79623811475457!3d22.266999135340953!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3959cb2d469363a9%3A0x97331d1382125f51!2sSarvodaya%20College%20of%20Science%20and%20Technology%20Rajkot!5e0!3m2!1sen!2sin!4v1658564044487!5m2!1sen!2sin',
  social: [
    { label: 'Facebook', url: 'https://www.facebook.com/sarvodayacollegerajkot/' },
    { label: 'Instagram', url: 'https://www.instagram.com/sarvodayacollege/' },
    { label: 'YouTube', url: 'https://www.youtube.com/channel/UC5ua9xWlugYoypjXGUZDjMQ/' },
  ],
  overview:
    'The college is affiliated to Saurashtra University and provides a learning environment that supports personal and professional growth. The building is fully accessible, with features for students with special needs. Phased expansion of facilities is planned over the next five years.',
  facilities: [
    'Free Wi-Fi across the campus',
    'Well-stocked library',
    'Computer facilities and interactive whiteboards',
    'Experienced faculty in each subject area',
    'Spoken English classes for fresher students',
    'Sports and cultural activities',
    'Fully accessible building',
  ],
  campuses: [
    { name: 'Sarvodaya School, Main', address: 'Near P.D.M. College, Gondal Road, Rajkot - 360004' },
    { name: 'Sarvodaya School, Mavdi', address: 'Satyam Park, 80 Feet Road, Mavdi Main Road, Rajkot - 360004' },
    { name: 'Sarvodaya School, Pal', address: '250 Feet Ring Road, Pal, Rajkot - 360004' },
  ],
  management: {
    chairman: 'Mr. Bharat Gajipara',
    chairmanRole: 'Chairman',
    qualifications: 'M.Sc. (Maths), M.Ed.',
    network: 'The Sarvodaya Educational Network serves students from kindergarten to postgraduate level.',
  },
  // Hero images are hosted on the college website. Replace with approved campus photos
  // and check the alt text for each before launch.
  heroSlides: [
    {
      eyebrow: 'Welcome to Sarvodaya College',
      title: 'College is a time for exploration',
      text: 'Discover courses in information technology and science in Rājkot, affiliated to Saurashtra University.',
      image: 'https://www.sarvodayacollege.org/imgs/2026/baner/1.jpeg',
      alt: 'Sarvodaya College campus',
    },
    {
      eyebrow: 'Academic programs',
      title: 'Programs in IT and Science',
      text: 'Undergraduate and postgraduate courses taught by experienced faculty in each subject area.',
      image: 'https://www.sarvodayacollege.org/imgs/2026/baner/2.jpeg',
      alt: 'Students on the Sarvodaya College campus',
    },
    {
      eyebrow: 'Campus facilities',
      title: 'Labs, library and free Wi-Fi',
      text: 'Computer facilities, a well-stocked library and interactive whiteboards support study in every subject.',
      image: 'https://www.sarvodayacollege.org/imgs/2026/baner/3.jpeg',
      alt: 'Sarvodaya College facilities',
    },
    {
      eyebrow: 'Student life',
      title: 'Sports and cultural activities',
      text: 'Sports, cultural programs and spoken English classes help students grow beyond the classroom.',
      image: 'https://www.sarvodayacollege.org/imgs/2026/baner/4.jpeg',
      alt: 'Students taking part in campus activities',
    },
  ],
  about: { mission: null, vision: null, history: null },
  admissions: { eligibility: null, dates: null, documents: null },
  info: {
    library: { collections: null, hours: null, digital: null },
    placements: { record: null, recruiters: null, training: null },
    iqac: { mandate: null, activities: null, reports: null },
    students: { support: null, clubs: null, grievance: null },
  },
};

export const navItems = [
  { to: '/about', label: 'About' },
  { to: '/programs', label: 'Courses' },
  { to: '/admissions', label: 'Admissions' },
  { to: '/news', label: 'News' },
  { to: '/events', label: 'Events' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/contact', label: 'Contact' },
];

export const footerInformation = [
  { to: '/login', label: 'Student login' },
  { to: '/management', label: 'Management desk' },
  { to: '/notices', label: 'Notices' },
  { to: '/news', label: 'News' },
  { to: '/events', label: 'Events' },
  { to: '/careers', label: 'Careers' },
  { to: '/students', label: 'Student Corner' },
];

export const footerCompliance = [
  { to: '/privacy', label: 'Privacy policy' },
  { to: '/terms', label: 'Terms of use' },
  { to: '/disclosure', label: 'Mandatory disclosure' },
  { to: '/accreditation', label: 'Accreditation' },
  { to: '/policies', label: 'Policies' },
  { to: '/rti', label: 'RTI' },
  { to: '/anti-ragging', label: 'Anti-ragging' },
  { to: '/grievance', label: 'Grievance' },
  { to: '/icc', label: 'Internal Complaints Committee' },
];
