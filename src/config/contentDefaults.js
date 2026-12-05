// Built-in content for the admin-editable pages. Anything saved in the admin replaces these values.
import { site } from './site';

export const ADMISSIONS_DEFAULTS = {
  steps: [
    { title: 'Explore', text: 'Review our programs and find the one that fits your goals.' },
    { title: 'Enquire', text: 'Send an enquiry and our office will guide you through the next steps.' },
    { title: 'Apply', text: 'Complete the application form and submit the required documents.' },
    { title: 'Confirm', text: 'Receive your admission decision and complete enrolment.' },
  ],
  eligibility: site.admissions.eligibility,
  dates: [],
  documents: [],
  fees: null,
};

export const CONTACT_DEFAULTS = {
  rti: [],
  antiRagging: [],
  antiRaggingHelpline: '',
  grievance: [],
  icc: [],
  studentCorner: [],
};

// Section headings and texts for the service and compliance pages.
export const PAGE_SECTIONS = {
  library: [
    { title: 'Collections', text: site.info.library.collections },
    { title: 'Reading hours', text: site.info.library.hours },
    { title: 'Digital access', text: site.info.library.digital },
  ],
  placements: [
    { title: 'Placement record', text: site.info.placements.record },
    { title: 'Recruiters', text: site.info.placements.recruiters },
    { title: 'Training support', text: site.info.placements.training },
  ],
  iqac: [
    { title: 'Mandate', text: site.info.iqac.mandate },
    { title: 'Activities', text: site.info.iqac.activities },
    { title: 'Reports', text: site.info.iqac.reports },
  ],
  students: [
    { title: 'Support services', text: site.info.students.support },
    { title: 'Clubs and societies', text: site.info.students.clubs },
    { title: 'Grievance redressal', text: site.info.students.grievance },
  ],
  disclosure: [
    { title: 'Institutional information' },
    { title: 'Faculty and infrastructure' },
    { title: 'Results and student data' },
  ],
  accreditation: [
    { title: 'Affiliation', text: 'Affiliated to Saurashtra University.' },
    { title: 'Accreditation status' },
  ],
  policies: [
    { title: 'Academic policies' },
    { title: 'Student policies' },
    { title: 'Institutional policies' },
  ],
  rti: [
    { title: 'Public Information Officer' },
    { title: 'How to make a request' },
  ],
  'anti-ragging': [
    { title: 'Anti-ragging policy' },
    { title: 'Reporting and helpline' },
  ],
  grievance: [
    { title: 'How to raise a grievance' },
    { title: 'Grievance committee' },
  ],
  icc: [
    { title: 'Committee members' },
    { title: 'How to file a complaint' },
  ],
};

// Which list of people (from the contacts document) each page shows.
export const CONTACT_FIELD = {
  rti: 'rti',
  'anti-ragging': 'antiRagging',
  grievance: 'grievance',
  icc: 'icc',
  students: 'studentCorner',
};
