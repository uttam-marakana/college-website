import * as Yup from 'yup';
import { departments, DEGREES, RESOURCE_KINDS } from '../data/academics';

export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const PDF_TYPES = ['application/pdf'];
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
export const STATUSES = ['draft', 'published'];

const textBase = [
  { name: 'title', label: 'Title', type: 'text', required: true },
  { name: 'summary', label: 'Summary', type: 'textarea' },
  { name: 'body', label: 'Body (separate paragraphs with a blank line)', type: 'textarea' },
];

// One entry per managed Firestore collection. The admin editor and validation are generated from this.
export const collections = {
  programs: {
    label: 'Courses',
    fields: [...textBase,
      { name: 'departmentId', label: 'Department', type: 'select', required: true,
        options: departments.map((d) => d.id),
        labels: Object.fromEntries(departments.map((d) => [d.id, d.title])) },
      { name: 'degree', label: 'Degree', type: 'select', required: true, options: DEGREES },
      { name: 'duration', label: 'Duration', type: 'text' }],
  },
  departments: { label: 'Departments', fields: textBase },
  faculty: {
    label: 'Faculty',
    fields: [...textBase,
      { name: 'designation', label: 'Designation', type: 'text' },
      { name: 'qualification', label: 'Qualification', type: 'text' }],
  },
  notices: { label: 'Notices', fields: textBase },
  news: {
    label: 'News',
    fields: [...textBase,
      { name: 'imageUrl', label: 'Image', type: 'image' },
      { name: 'imageAlt', label: 'Image description', type: 'text' }],
  },
  events: {
    label: 'Events',
    fields: [...textBase,
      { name: 'eventDate', label: 'Event date', type: 'date' },
      { name: 'location', label: 'Location', type: 'text' }],
  },
  research: { label: 'Research', fields: textBase },
  alumni: {
    label: 'Alumni',
    fields: [...textBase, { name: 'batch', label: 'Batch year', type: 'text' }],
  },
  careers: {
    label: 'Careers',
    fields: [...textBase,
      { name: 'type', label: 'Type', type: 'text' },
      { name: 'deadline', label: 'Application deadline', type: 'date' }],
  },
  resources: {
    label: 'Study material',
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'kind', label: 'Type', type: 'select', required: true,
        options: RESOURCE_KINDS.map((k) => k.value),
        labels: Object.fromEntries(RESOURCE_KINDS.map((k) => [k.value, k.label])) },
      { name: 'courseId', label: 'Course id (from the course web address, e.g. bca)', type: 'text', required: true },
      { name: 'semesterId', label: 'Semester id (e.g. sem-1)', type: 'text', required: true },
      { name: 'summary', label: 'Summary', type: 'textarea' },
      { name: 'body', label: 'Challenge or notes (for coding challenges)', type: 'textarea' },
      { name: 'filePath', label: 'File (PDF, visible only to students)', type: 'file', folder: 'private/resources' },
    ],
  },
  gallery: {
    label: 'Gallery',
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'summary', label: 'Caption', type: 'textarea' },
      { name: 'imageUrl', label: 'Photo', type: 'image', required: true },
      { name: 'imageAlt', label: 'Alt text', type: 'text', required: true },
    ],
  },
  documents: {
    label: 'Documents',
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'summary', label: 'Summary', type: 'textarea' },
      { name: 'category', label: 'Section', type: 'select', required: true,
        options: ['library', 'placement', 'iqac', 'student', 'disclosure', 'accreditation', 'policies', 'rti', 'anti-ragging', 'grievance', 'icc'] },
      { name: 'fileUrl', label: 'File (PDF)', type: 'file', required: true },
    ],
  },
};

// Builds a Yup schema from field definitions so UI validation mirrors the field config.
export function buildSchema(fields) {
  const shape = {};
  for (const f of fields) {
    let s;
    if (f.type === 'select') {
      const options = f.required ? f.options : ['', ...f.options];
      s = Yup.string().oneOf(options, 'Choose an option');
    } else {
      s = Yup.string().trim().max(5000, `${f.label} is too long`);
    }
    if (f.required) s = s.required(`${f.label} is required`);
    shape[f.name] = s;
  }
  shape.status = Yup.string().oneOf(STATUSES, 'Choose a status').required();
  return Yup.object(shape);
}
