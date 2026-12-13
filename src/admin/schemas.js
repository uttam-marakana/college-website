import * as Yup from "yup";
import { DEGREES, RESOURCE_KINDS } from "../data/academics";
import { PAGE_DEFAULTS } from "../config/pageText";
import { defaultSettings } from "../config/settings";
import {
  ADMISSIONS_DEFAULTS,
  CONTACT_DEFAULTS,
  PAGE_SECTIONS,
} from "../config/contentDefaults";
import { TEXT_DEFAULTS, TEXT_VALUES } from "../config/uiText";

export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const PDF_TYPES = ["application/pdf"];
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
export const STATUSES = ["draft", "published"];
export const SEMESTER_ID = /^sem-\d+$/;

const textBase = [
  { name: "title", label: "Title", type: "text", required: true },
  { name: "summary", label: "Summary", type: "textarea" },
  { name: "body", label: "Body", type: "richtext" },
];

// Fields for one semester, edited inside the course form.
const semesterFields = [
  {
    name: "id",
    label: "Semester id (e.g. sem-1)",
    type: "text",
    required: true,
    pattern: SEMESTER_ID,
    patternMessage: "Use the form sem-1, sem-2, and so on",
  },
  {
    name: "name",
    label: "Name (e.g. Semester 1)",
    type: "text",
    required: true,
  },
  {
    name: "subjects",
    label: "Subjects (one per line)",
    type: "lines",
    required: true,
  },
  { name: "languages", label: "Languages used (one per line)", type: "lines" },
  {
    name: "helpfulFor",
    label: "Where these skills help (one per line)",
    type: "lines",
  },
];

const syllabusFields = [
  {
    name: "label",
    label: "Label (e.g. Semesters 1 and 2)",
    type: "text",
    required: true,
  },
  { name: "url", label: "PDF link (https://...)", type: "url", required: true },
];

// A menu or footer link: a label and the page address it opens.
const navFields = [
  { name: "label", label: "Label", type: "text", required: true },
  {
    name: "to",
    label: "Page address (e.g. /about)",
    type: "text",
    required: true,
    pattern: /^\/[a-z0-9\-\/]*$/,
    patternMessage:
      "Start with / and use lowercase letters, numbers and hyphens",
  },
];

// A person in a committee or office (used by the contacts section).
const personFields = [
  { name: "name", label: "Name", type: "text", required: true },
  { name: "role", label: "Role (e.g. Chairperson)", type: "text" },
  { name: "phone", label: "Phone", type: "text" },
  { name: "email", label: "Email", type: "text" },
];

// Institutional details, edited on one page (a single document). Empty fields keep the built-in value.
const settingsFields = [
  { name: "name", label: "College name", type: "text", required: true },
  { name: "tagline", label: "Tagline", type: "text" },
  { name: "affiliation", label: "Affiliation (university)", type: "text" },
  { name: "city", label: "City", type: "text" },
  { name: "state", label: "State", type: "text" },
  {
    name: "description",
    label: "Short description (footer and search results)",
    type: "textarea",
  },
  { name: "address", label: "Address", type: "textarea" },
  { name: "phone", label: "Phone", type: "text" },
  { name: "mobile", label: "Mobile", type: "text" },
  { name: "email", label: "Email", type: "text" },
  {
    name: "mapEmbed",
    label: 'Map embed link (Google Maps "Embed a map" address)',
    type: "url",
  },
  { name: "overview", label: "About overview", type: "richtext" },
  {
    name: "facilities",
    label: "Campus facilities (one per line)",
    type: "lines",
  },
  {
    name: "campuses",
    label: "Campuses",
    type: "repeater",
    addLabel: "Add campus",
    itemFields: [
      { name: "name", label: "Campus name", type: "text", required: true },
      { name: "address", label: "Address", type: "textarea", required: true },
    ],
  },
  {
    name: "social",
    label: "Social media links",
    type: "repeater",
    addLabel: "Add link",
    itemFields: [
      {
        name: "label",
        label: "Name (e.g. Facebook)",
        type: "text",
        required: true,
      },
      { name: "url", label: "Link (https://...)", type: "url", required: true },
    ],
  },
  { name: "chairman", label: "Chairman name", type: "text" },
  { name: "chairmanRole", label: "Chairman title", type: "text" },
  { name: "qualifications", label: "Chairman qualifications", type: "text" },
  { name: "network", label: "Network description", type: "textarea" },
  { name: "history", label: "Our history", type: "richtext" },
  { name: "mission", label: "Mission", type: "richtext" },
  { name: "vision", label: "Vision", type: "richtext" },
  {
    name: "navItems",
    label: "Main menu",
    type: "repeater",
    addLabel: "Add menu item",
    itemFields: navFields,
  },
  {
    name: "footerInformation",
    label: "Footer: Information links",
    type: "repeater",
    addLabel: "Add link",
    itemFields: navFields,
  },
  {
    name: "footerCompliance",
    label: "Footer: Compliance links",
    type: "repeater",
    addLabel: "Add link",
    itemFields: navFields,
  },
  {
    name: "seoPages",
    label: "Search titles and descriptions (one per page)",
    type: "repeater",
    addLabel: "Add page",
    itemFields: [
      {
        name: "path",
        label: "Page address (e.g. /about)",
        type: "text",
        required: true,
        pattern: /^\/[a-z0-9\-\/]*$/,
        patternMessage:
          "Start with / and use lowercase letters, numbers and hyphens",
      },
      { name: "title", label: "Search title", type: "text", required: true },
      { name: "description", label: "Search description", type: "textarea" },
    ],
  },
];

// One entry per managed Firestore collection. The admin editor and validation are generated from this.
export const collections = {
  siteSettings: {
    label: "Site settings",
    singleton: true,
    fields: settingsFields,
    defaultsFor: () => defaultSettings(),
  },
  siteText: {
    label: "Site text",
    singleton: true,
    defaultsFor: () => TEXT_VALUES,
    fields: Object.entries(TEXT_DEFAULTS).map(([name, t]) => ({
      name,
      label: t.label,
      type: t.multiline ? "textarea" : "text",
    })),
  },
  admissions: {
    label: "Admissions page",
    singleton: true,
    defaultsFor: () => ADMISSIONS_DEFAULTS,
    fields: [
      {
        name: "steps",
        label: "Application steps",
        type: "repeater",
        addLabel: "Add step",
        itemFields: [
          { name: "title", label: "Step title", type: "text", required: true },
          {
            name: "text",
            label: "What happens",
            type: "richtext",
            required: true,
          },
        ],
      },
      { name: "eligibility", label: "Eligibility", type: "richtext" },
      {
        name: "dates",
        label: "Important dates",
        type: "repeater",
        addLabel: "Add date",
        itemFields: [
          {
            name: "label",
            label: "Event (e.g. Application opens)",
            type: "text",
            required: true,
          },
          {
            name: "date",
            label: "Date (e.g. 15 January 2027)",
            type: "text",
            required: true,
          },
        ],
      },
      {
        name: "documents",
        label: "Documents required (one per line)",
        type: "lines",
      },
      { name: "fees", label: "Fees", type: "richtext" },
    ],
  },
  contacts: {
    label: "Compliance and student contacts",
    singleton: true,
    defaultsFor: () => CONTACT_DEFAULTS,
    fields: [
      {
        name: "rti",
        label: "RTI: Public Information Officer",
        type: "repeater",
        addLabel: "Add person",
        itemFields: personFields,
      },
      {
        name: "antiRagging",
        label: "Anti-ragging committee",
        type: "repeater",
        addLabel: "Add person",
        itemFields: personFields,
      },
      {
        name: "antiRaggingHelpline",
        label: "Anti-ragging helpline (number and hours)",
        type: "text",
      },
      {
        name: "grievance",
        label: "Grievance committee",
        type: "repeater",
        addLabel: "Add person",
        itemFields: personFields,
      },
      {
        name: "icc",
        label: "Internal Complaints Committee members",
        type: "repeater",
        addLabel: "Add member",
        itemFields: personFields,
      },
      {
        name: "studentCorner",
        label: "Student Corner contacts",
        type: "repeater",
        addLabel: "Add contact",
        itemFields: personFields,
      },
    ],
  },
  pageSections: {
    label: "Page sections",
    keyed: true,
    keys: Object.keys(PAGE_SECTIONS).map((id) => ({
      id,
      label: PAGE_DEFAULTS[id]?.title ?? id,
    })),
    defaultsFor: (id) =>
      PAGE_SECTIONS[id] ? { sections: PAGE_SECTIONS[id] } : undefined,
    fields: [
      {
        name: "sections",
        label: "Sections (heading and text)",
        type: "repeater",
        addLabel: "Add section",
        itemFields: [
          { name: "title", label: "Heading", type: "text", required: true },
          { name: "text", label: "Text", type: "richtext" },
        ],
      },
    ],
  },
  pageText: {
    label: "Page text",
    keyed: true,
    keys: Object.keys(PAGE_DEFAULTS).map((id) => ({
      id,
      label: PAGE_DEFAULTS[id].title,
    })),
    defaultsFor: (id) => PAGE_DEFAULTS[id],
    fields: [
      { name: "eyebrow", label: "Small heading above the title", type: "text" },
      { name: "title", label: "Page title", type: "text", required: true },
      {
        name: "subtitle",
        label: "Introduction (under the title)",
        type: "textarea",
      },
      {
        name: "emptyTitle",
        label: "Empty-state heading (when nothing is published)",
        type: "text",
      },
      { name: "emptyText", label: "Empty-state text", type: "textarea" },
    ],
  },
  programs: {
    label: "Courses",
    fields: [
      ...textBase,
      {
        name: "departmentId",
        label: "Department",
        type: "select",
        required: true,
        optionsFrom: "departments",
      },
      {
        name: "degree",
        label: "Degree",
        type: "select",
        required: true,
        options: DEGREES,
      },
      { name: "duration", label: "Duration", type: "text" },
      {
        name: "note",
        label: "Note (shown while semesters are not yet published)",
        type: "textarea",
      },
      {
        name: "learningOutcomes",
        label: "What students will learn (one per line)",
        type: "lines",
      },
      {
        name: "syllabus",
        label: "Syllabus PDFs",
        type: "repeater",
        addLabel: "Add syllabus PDF",
        itemFields: syllabusFields,
      },
      {
        name: "semesters",
        label: "Semesters",
        type: "repeater",
        addLabel: "Add semester",
        itemFields: semesterFields,
      },
    ],
  },
  departments: { label: "Departments", fields: textBase },
  faculty: {
    label: "Faculty",
    fields: [
      ...textBase,
      { name: "designation", label: "Designation", type: "text" },
      { name: "qualification", label: "Qualification", type: "text" },
    ],
  },
  notices: {
    label: "Notices",
    fields: [
      ...textBase,
      {
        name: "priority",
        label: "Priority (higher numbers appear first in the pop-up)",
        type: "number",
      },
      {
        name: "popup",
        label: "Show in the pop-up on the home page",
        type: "select",
        options: ["none", "popup"],
        labels: { none: "No", popup: "Yes" },
      },
    ],
  },
  news: {
    label: "News",
    fields: [
      ...textBase,
      { name: "imageUrl", label: "Image", type: "image" },
      { name: "imageAlt", label: "Image description (alt text)", type: "text" },
    ],
  },
  events: {
    label: "Events",
    fields: [
      ...textBase,
      { name: "eventDate", label: "Event date", type: "date" },
      { name: "location", label: "Location", type: "text" },
    ],
  },
  slides: {
    label: "Homepage slides",
    fields: [
      { name: "eyebrow", label: "Small heading (e.g. Welcome)", type: "text" },
      { name: "title", label: "Title", type: "text", required: true },
      { name: "text", label: "Text", type: "textarea", required: true },
      {
        name: "image",
        label: "Photo (landscape, at least 1600 px wide)",
        type: "image",
        required: true,
      },
      {
        name: "imageAlt",
        label: "Photo description (alt text)",
        type: "text",
        required: true,
      },
      {
        name: "order",
        label: "Order (1 is shown first)",
        type: "number",
        required: true,
      },
    ],
  },
  research: { label: "Research", fields: textBase },
  alumni: {
    label: "Alumni",
    fields: [...textBase, { name: "batch", label: "Batch year", type: "text" }],
  },
  careers: {
    label: "Careers",
    fields: [
      ...textBase,
      { name: "type", label: "Type", type: "text" },
      { name: "deadline", label: "Application deadline", type: "date" },
    ],
  },
  students: {
    label: "Students",
    noStatus: true,
    fields: [
      { name: "title", label: "Full name", type: "text", required: true },
      { name: "email", label: "Email (login)", type: "text", readOnly: true },
      { name: "phone", label: "Phone", type: "text" },
      { name: "enrolmentNumber", label: "Enrolment number", type: "text" },
      {
        name: "courseId",
        label: "Course",
        type: "select",
        optionsFrom: "programs",
      },
      { name: "year", label: "Year joined", type: "text" },
      {
        name: "access",
        label: "Access to study material",
        type: "select",
        required: true,
        options: ["pending", "approved", "suspended"],
        labels: {
          pending: "Pending approval",
          approved: "Approved",
          suspended: "Suspended",
        },
      },
    ],
  },
  resources: {
    label: "Study material",
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      {
        name: "kind",
        label: "Type",
        type: "select",
        required: true,
        options: RESOURCE_KINDS.map((k) => k.value),
        labels: Object.fromEntries(
          RESOURCE_KINDS.map((k) => [k.value, k.label]),
        ),
      },
      {
        name: "courseId",
        label: "Course",
        type: "select",
        required: true,
        options: [],
        optionsFrom: "programs",
      },
      {
        name: "semesterId",
        label: "Semester (from the chosen course)",
        type: "select",
        required: true,
        options: [],
        semesterFor: "courseId",
      },
      { name: "summary", label: "Summary", type: "textarea" },
      {
        name: "body",
        label: "Challenge or notes (for coding challenges)",
        type: "richtext",
      },
      {
        name: "filePath",
        label: "File (PDF, visible only to students)",
        type: "file",
        folder: "private/resources",
      },
    ],
  },
  gallery: {
    label: "Gallery",
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "summary", label: "Caption", type: "textarea" },
      { name: "imageUrl", label: "Photo", type: "image", required: true },
      { name: "imageAlt", label: "Alt text", type: "text", required: true },
    ],
  },
  documents: {
    label: "Documents",
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "summary", label: "Summary", type: "textarea" },
      {
        name: "category",
        label: "Section",
        type: "select",
        required: true,
        options: [
          "library",
          "placement",
          "iqac",
          "student",
          "disclosure",
          "accreditation",
          "policies",
          "rti",
          "anti-ragging",
          "grievance",
          "icc",
        ],
      },
      { name: "fileUrl", label: "File (PDF)", type: "file", required: true },
    ],
  },
};

// Yup rule for one field. Form values are strings, so numbers and lists are checked in their form shape.
function fieldSchema(f) {
  if (f.type === "repeater") {
    return Yup.array()
      .of(Yup.object(shapeFor(f.itemFields)))
      .default([]);
  }
  let s;
  if (f.type === "select" && f.optionsFrom) {
    s = Yup.string();
  } else if (f.type === "select") {
    const options = f.required ? f.options : ["", ...f.options];
    s = Yup.string().oneOf(options, "Choose an option");
  } else if (f.type === "number") {
    s = Yup.number()
      .transform((value, original) =>
        original === "" || original === null ? undefined : value,
      )
      .typeError(`${f.label} must be a number`)
      .min(0, `${f.label} cannot be negative`);
  } else if (f.type === "url") {
    s = Yup.string()
      .trim()
      .test(
        "https",
        "Enter a full web address starting with https://",
        (value) => !value || /^https?:\/\//i.test(value),
      );
  } else {
    s = Yup.string().trim().max(5000, `${f.label} is too long`);
  }
  if (f.pattern)
    s = s.matches(f.pattern, f.patternMessage ?? `${f.label} is not valid`);
  if (f.required) s = s.required(`${f.label} is required`);
  return s;
}

function shapeFor(fields) {
  const shape = {};
  for (const f of fields) shape[f.name] = fieldSchema(f);
  return shape;
}

// Builds the Yup schema for a collection's fields, plus the status.
export function buildSchema(fields, { withStatus = true } = {}) {
  return Yup.object({
    ...shapeFor(fields),
    ...(withStatus
      ? { status: Yup.string().oneOf(STATUSES, "Choose a status").required() }
      : {}),
  });
}
