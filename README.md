# Sarvodaya College Website

React + Vite site with React Router, Core CSS (design tokens and glass UI), Framer Motion, Formik/Yup, and Firebase (Auth, Firestore, Hosting).

## Setup

```bash
npm install
cp .env.example .env.local   # fill in Firebase values
npm run dev
```

The site runs without Firebase credentials. Data-backed sections show empty states and the enquiry form reports that it is unavailable.

## Build and deploy

```bash
npm run build
firebase deploy --only hosting,firestore
```

## Content rules

- Institutional facts (accreditation, fees, faculty, statistics, addresses) live in `src/config/site.js` and stay `null` until verified. The UI shows "To be verified" for them.
- Notices, news and events are read from Firestore collections that contain only documents with `status: "published"` and a `publishedAt` timestamp.
- Admin writes require a custom claim `role: "admin"` on the Firebase Auth user. Set it with the Admin SDK; do not rely on client-side checks.

## Project layout

```
src/
  app/          routes and root composition
  components/   layout, common UI, motion primitives
  config/       site facts, navigation and page registry
  firebase/     SDK initialization (guarded by env presence)
  pages/        public pages
  services/     content access over Firestore
  styles/       index.css (tokens, glass UI, layout, responsive, reduced motion)
```

## Phase status

- **Phase A (foundation):** done. Design tokens, glass primitives, motion, responsive layout, reduced-motion support, Firebase setup, rules and indexes.
- **Phase B (core website):** Homepage and Contact/enquiry form are built. Remaining pages are placeholders in `src/config/site.js` and need dedicated pages: About, Programs, Program Detail, Departments, Faculty, Admissions, Notices, News, Events.
- **Phase C:** student and institutional pages (Library, Placements, Research, IQAC, Gallery, Alumni, Careers, etc.).
- **Phase D:** admin CMS (auth, content CRUD, publishing workflow, roles).
- **Phase E:** QA, SEO (sitemap, robots, Open Graph, schema), performance and deployment.

## Content model (Firestore)

Collections: `programs`, `departments`, `faculty`, `notices`, `news`, `events`. Each published document uses:

| Field | Type | Notes |
|---|---|---|
| `title` | string | required |
| `summary` | string | shown on cards and detail headers |
| `body` | string | paragraphs separated by a blank line |
| `status` | string | must be `"published"` to be visible |
| `publishedAt` | timestamp | required for ordering; unordered documents are excluded |
| `level`, `duration`, `department`, `designation`, `qualification`, `eventDate`, `location` | string | optional; shown in the detail sidebar |

Enquiries are written to `enquiries` with `status: "new"`.
Institutional facts (About, Admissions details, contact information) are read from `src/config/site.js`.

## Phase B status

Done: Homepage, About, Admissions, Programs (list and detail), Departments (list and detail), Faculty (list and detail), Notices, News and Events (list and detail), Contact/enquiry.
Remaining placeholders: Library, Placements, Research, IQAC, Gallery, Alumni, Careers, Student Corner (Phase C).

## Phase C status

Done: Library, Placements, IQAC and Student Corner (information sections plus a documents list), Research, Alumni and Careers (listings with detail pages), Gallery (image listing), and a 404 page.
Documents are stored in the `documents` collection with `category` set to `library`, `placement`, `iqac`, `student`, and `fileUrl` pointing to a Firebase Storage download URL. Gallery items use `imageUrl` and `imageAlt`.
Remaining: Phase D admin CMS, Phase E QA and SEO.

---

## Phase D: admin CMS

- Sign in at `/admin/login` with Firebase Email/Password auth.
- Access requires the custom claim `role: "admin"`. Grant it with:
  ```bash
  FIREBASE_SERVICE_ACCOUNT='<service-account JSON>' npm run set-admin -- staff@college.edu
  ```
  The user must sign out and back in to refresh their token.
- Managed collections: Programs, Departments, Faculty, Notices, News, Events, Research, Alumni, Careers, Gallery, Documents, plus an Enquiries inbox with status tracking.
- Every item has a `draft` or `published` status. Drafts are hidden from the public site. The first time an item is published, `publishedAt` is set and kept on later edits.
- Images (JPG, PNG, WebP) and PDFs upload to Firebase Storage under `public/uploads` with type and size checks (10 MB max).
- Form validation is generated from `src/admin/schemas.js`, so adding a field there adds it to the editor.

Security model: the UI guard is for usability only. Firestore and Storage rules enforce access.

## Phase E: QA, SEO and deployment

**SEO**
- `SEO` component sets title, description, Open Graph, Twitter card, canonical URL, robots and JSON-LD per page.
- Static route metadata lives in `src/config/seo.js`. Detail pages set their own.
- Admin and unknown routes are `noindex`.
- `public/robots.txt` disallows `/admin`. Replace the sitemap domain before deploying.
- `npm run build` runs `prebuild`, which writes `public/sitemap.xml`. Set `VITE_SITE_URL` (e.g. `https://www.college.edu`) so URLs are absolute. With Firebase Admin credentials in `FIREBASE_SERVICE_ACCOUNT`, published items are included.

**Testing**
- `npm test` runs Vitest unit tests for schema validation and text utilities.
- Browser QA: every public and admin route was loaded in headless Chromium with no runtime errors. Admin routes redirect to sign-in when signed out.

**Security headers**
- `firebase.json` sets `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, and long-lived caching for hashed assets.

**Deploy**
```bash
cp .env.example .env.local          # add Firebase and VITE_SITE_URL values
npm install
npm test
npm run build
firebase login
firebase use <project-id>
firebase deploy --only hosting,firestore:rules,firestore:indexes,storage
```

## Known limitations and next steps

- **Crawlers and JavaScript:** this is a client-rendered single-page app. Search engines that do not run JavaScript will see only the shell. For full SEO, add pre-rendering or SSR for public routes, which is a planned follow-up.
- **Uploads are public:** files under `public/` are readable by anyone with the URL, including files attached to drafts. Do not upload sensitive documents there.
- **No Content Security Policy:** a CSP should be added after confirming the Firebase and Google Fonts origins.
- **Live Firebase testing:** the admin flows (sign-in, CRUD, uploads, enquiry status) have been reviewed and build-tested, but not exercised against a live Firebase project. Run them on a staging project before going live.
- **Bundle size:** the main chunk is about 240 kB gzipped because Firebase Auth and Storage load with the app. Splitting them into their own chunk is a possible optimization.

---

## Sarvodaya College website (Rājkot) — Phase C complete

**Source of content.** Facts were taken from https://www.sarvodayacollege.org (about, courses, contact, management pages) and are listed in `src/config/site.js` and `src/data/academics.js`. Anything not on the official site is marked "To be verified."

**Design.** Layout ideas were taken from https://www.sarvodaya.org: a full-width hero slider with overlaid headlines and calls to action, a stats band, "How we can help" cards, a quote block, a donate-style call-to-action banner, a dark multi-column footer, and a top utility bar. Colours and typography come from this project's own design tokens, not from the reference site.

**Pages added in Phase C.** Mandatory disclosure, Accreditation, Policies, Right to Information, Anti-ragging, Grievance redressal, Internal Complaints Committee (`src/pages/Compliance.jsx`). Management desk (`/management`). Courses now show semester subjects and syllabus PDFs from the official site for BCA.

**Fallback content.** Courses and departments show verified static data until matching records are published in the admin CMS. Once published, Firestore content takes over.

**Hero images.** The slider uses four images hosted on sarvodayacollege.org. Check the usage rights and alt text, then replace them with approved campus photos.

**Before launch.**
- Confirm with the college: the official name (the map listing says "Sarvodaya College of Science and Technology Rajkot"), admissions criteria and dates, accreditation, and the compliance documents.
- Set `VITE_SITE_URL=https://www.sarvodayacollege.org` in `.env.local` (also in `.env.example`).
- The chairman's message is summarised in our own words. Use the full text only with the chairman's approval.

## Nested-route checks

`scripts/e2e/nested-routes.py` checks course and department links, detail pages, semester blocks, syllabus links, footer links, unknown routes, the homepage carousel, and admissions and management blocks. It passed 17 of 17 after a fix to the carousel controls, which were hidden behind the stats band.

`scripts/e2e/admin-routes.py` checks the admin list, edit, new-item, validation, and enquiries routes. It needs a signed-in build, so it only passes against a configured environment.

## Pre-rendering (search engines and no-JavaScript visitors)

`npm run build` now produces a static HTML file for every public route (35 in total), so search engines and link previews see real content and metadata without running JavaScript.

- **How it works:** `vite build` builds the client. `vite build --ssr src/entry-server.jsx` builds a server renderer. `scripts/prerender.mjs` renders each route with React's `prerender` and writes `dist/<route>/index.html`, including the title, meta description, canonical URL, Open Graph tags, robots directive, and Organization schema on the homepage.
- **Which pages:** all static routes from `src/config/seo.js`, plus the course and department detail pages from the verified data in `src/data/academics.js`. Pages that depend on Firestore content (notices, news, events, and similar) are rendered with their empty or loading state, since their data isn't available at build time.
- **Excluded:** the admin area and the 404 page.
- **Client rendering:** the browser re-renders the page from scratch. Hydrating the pre-rendered markup caused attribute mismatches (for example, the active navigation state on direct page loads), so hydration is turned off. Search engines and no-JavaScript visitors still get the full HTML.
- **Hosting:** Firebase Hosting serves `dist/<route>/index.html` for each route before falling back to `index.html`, so no extra configuration is needed.
- **Sitemap:** `npm run sitemap` (also run automatically before build) lists the same routes. Set `VITE_SITE_URL` before building so URLs and canonical tags are absolute.

**Verification:** the raw HTML of the homepage, About, Contact, course, department, and listing pages was checked for the expected text, titles, and descriptions. The browser checks passed on all 9 key routes with no runtime errors, and the 17 nested-route checks still pass.

**Trade-off:** pages are no longer hydrated, so the browser shows the server HTML briefly and then re-renders it. This is a small visual change on load, and it's the cost of avoiding the mismatch.

## Adding courses

Courses are managed in the admin area under **Courses**. Each course belongs to one department.

1. Sign in at `/admin/login`, open **Courses**, and choose **New item**.
2. Enter the course title (for example, `MSc (CS)`). The web address is created from it, so `/programs/msc-cs`.
3. Choose the **Department** from the dropdown.
4. Add a summary and, optionally, the level and duration.
5. Set **Status** to **Published** and save.

The course then appears on the Courses page, on its department page, in the footer, and in the homepage department cards.

**How built-in and admin courses combine**
- The seven built-in courses in `src/data/academics.js` are the verified starting list.
- Admin courses are added to that list. An admin course with the same title replaces the built-in one, so you can edit a built-in course this way.
- The admin list shows only courses created in the admin. Built-in courses are changed in code, or replaced by creating a course with the same title.

**Adding a department** requires a code change: add it to `departments` in `src/data/academics.js`. The department dropdown is generated from that list.

**Search engines:** the courses page, department pages, and course pages are pre-rendered at build time. A course added in the admin appears for visitors straight away, but search engines only see it after the next build (`npm run build`). Pre-rendering from Firestore at build time would remove this delay; it needs the Firebase Admin credentials in the build environment.

## Courses, semesters and student material

**Public pages**
- `/programs`: courses grouped as **Bachelor's**, then **Master's**.
- `/programs/:courseId`: what students learn, the syllabus, and a card for each semester.
- `/programs/:courseId/:semesterId` (for example `/programs/bca/sem-3`): the semester's subjects, the languages used, and where those skills help. The semester ID is part of the web address.

**Study material** (old question papers, study PDFs, coding challenges) is shown only to signed-in students and admins. Visitors see a sign-in prompt.
- The database and storage rules enforce this, not just the page. Public visitors cannot read study material even by guessing addresses.
- Private files are stored under `private/` and a download link is created only for a signed-in student.
- Download links are still shareable once a student opens them. Full protection would need expiring links from a server function.

**Student accounts** are created by the college, not by public sign-up:
1. Create the user in Firebase Console → Authentication → Users, with an email and password.
2. Give the account the student role:
   ```bash
   FIREBASE_SERVICE_ACCOUNT="$(cat /path/to/key.json)" npm run set-role -- student@example.com student
   ```
3. The student signs in at `/login` and can then open study material. Use `npm run set-role -- email admin` for admins.

**Adding study material:** in the admin area, open **Study material**, then fill in:
- Title and type (old question paper, study PDF, or coding challenge)
- Course id, taken from the course's web address (for example `bca`)
- Semester id (for example `sem-3`)
- A PDF, or a challenge description for coding tasks
- Status **Published**

**Content status**
- **BCA:** all five semesters are filled in from the official syllabus. Languages and "where they help" are indicative and should be confirmed by the department.
- **BSc (IT), MSc (IT & CA), Botany, Chemistry, Microbiology, Zoology:** the pages and structure are ready, but the semester subjects, learning outcomes and syllabus must come from the college before semester cards appear.
- **Degrees:** Botany, Chemistry, Microbiology and Zoology are listed as Bachelor's. The college should confirm this.

**Limitation:** semesters for courses added in the admin are defined in the code (`src/data/academics.js`), not in the admin form. A future update could add semester entry to the admin.

**Testing**
- `npm test` covers the degree grouping, semester lookup and data integrity.
- `python scripts/e2e/courses.py` checks the public flow: grouping, course and semester pages, the sign-in gate, and not-found states (22 checks).
- Signed-in access to study material needs a Firebase staging project with the rules deployed and a student account. That isn't covered by the offline tests.

## Brand colours and logo

The site uses the colours of the Sarvodaya logo (`public/logo.png`):

| Role | Colour | Where it is used |
|---|---|---|
| Brand red | `#DD281E` | Accents, links, focus rings, stat markers |
| Deep red | `#B81C14` | Buttons and gradients (white text on this red passes contrast checks) |
| Sun yellow | `#FFD930` | Highlights on dark backgrounds (eyebrows, slider dots) |
| Logo black | `#1F1716` | Text, the top bar, the footer and dark hero areas |

All values are variables in `src/styles/index.css` (`--brand-red`, `--brand-red-deep`, `--brand-yellow`, `--brand-ink`). Change them there to restyle the whole site.

The logo is used as the header mark, the favicon and the default social-share image (`og:image`).

## Hosting on Vercel (preview and production)

The project includes `vercel.json`. Vercel runs `npm run build`, which generates the sitemap, builds the app, and pre-renders the public pages, then serves `dist/`. Pre-rendered pages are served as static files; other routes fall back to the app.

**1. Import the project**
- In Vercel, choose **Add New → Project** and import the Git repository (or use `npx vercel` from the project folder).
- Framework: Vite. Build command and output directory are read from `vercel.json`. Node 20 or newer is required (set in `package.json`).

**2. Set environment variables** (Project → Settings → Environment Variables). Set the six Firebase values and the site URL for **Production**:
- `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`
- `VITE_SITE_URL`: `https://www.sarvodayacollege.org`
- For **Preview** deployments, add `VITE_NOINDEX=true`. This adds `noindex` to every page and writes a `robots.txt` that disallows crawling, so preview links never appear in search results. Leave it unset for Production.
- Values prefixed `VITE_` are public in the built site. Firebase web config is designed to be public; access is controlled by the security rules. Never add the service account key here.

**3. Authorise the Vercel domains for sign-in.** Firebase blocks sign-in from domains that aren't listed. In the Firebase Console → **Authentication** → **Settings** → **Authorized domains**, add:
- your preview domain, e.g. `sarvodaya-college-website-git-main-yourteam.vercel.app`
- your production domain, e.g. `www.sarvodayacollege.org`
- `localhost` is already listed for local testing.

**4. Deploy.** Each push to a branch creates a preview deployment, and pushes to the production branch update the production site. Check the build log for the `[prerender] 41 pages` line.

**5. Connect the domain.** For production, add `www.sarvodayacollege.org` under Settings → Domains, and follow Vercel's DNS instructions. Then add that domain to Firebase's authorised domains (step 3).

**Firebase rules are not deployed by Vercel.** Keep using `firebase deploy --only firestore:rules,firestore:indexes,storage` after rule changes.

**Preview checks:** open a preview URL and confirm:
- `view-source:` shows `<meta name="robots" content="noindex, nofollow">`, and `/robots.txt` disallows all.
- The sign-in page works (requires step 3).
- Deep links such as `/programs/bca/sem-3` load directly, without a 404.

## Responsive layout

Every public page and every admin screen is designed for phones (390px), tablets (768px) and desktops (1280px and wider).

- **Public site:** the navigation becomes a menu below 1024px. Grids stack to one column on phones, the footer becomes two columns, and the hero slider adjusts its height.
- **Admin:** below 1024px the sidebar becomes a top bar, with the section links in a horizontally scrolling row. Tables scroll sideways inside their own container, so the page itself never does.

Checking responsive layouts: after `npm run build`, load each route at the three widths and confirm nothing extends beyond the screen. Tables and the sidebar's section list scroll within their own containers by design.

## Device support

| Device class | Width | Content container | Notes |
|---|---|---|---|
| Phones (iPhone, Android) | up to 767px | screen width minus 32px | One-column grids, full-width buttons, 44px touch targets, 16px form text (no iOS zoom), safe-area padding for notches and gesture bars |
| Tablets (iPad, Android tablets) | 768px to 1023px | screen width minus 48px | Two-column grids, menu navigation, two-column statistics |
| Small laptops | 1024px to 1279px | screen width minus 64px | Full navigation |
| Desktop and large screens | 1280px and wider | 1440px maximum, centred | Full layout; admin shell also capped at 1440px |

Layout rules live in `src/styles/devices.css`, which loads last. `viewport-fit=cover` is set in `index.html` so the safe-area padding takes effect on iPhones. Hero height uses the visible viewport (`svh`) so mobile address bars don't hide content.

**Checks run:** the key public pages were loaded on iPhone 14, iPhone SE, Pixel 7, Galaxy S9+, iPad (gen 7), iPad Mini and iPad Pro 11 emulations. None overflow the screen, and all form text is 16px. Container widths were measured at 1280px, 1440px and 1920px.

## Courses in Firestore, Slides, and News

**Courses are now managed in Firestore.** The admin course form has fields for everything a course needs:
- Learning outcomes, one per line
- Syllabus PDFs (a label and a link for each)
- Semesters, each with an id (`sem-1`, `sem-2`, ...), a name, subjects, languages used, and where those skills help

**Migrating the built-in courses (once):**
```bash
GOOGLE_APPLICATION_CREDENTIALS=~/keys/sarvodaya-admin.json npm run seed-courses -- --dry-run   # preview
GOOGLE_APPLICATION_CREDENTIALS=~/keys/sarvodaya-admin.json npm run seed-courses             # write
```
The script copies each course in `src/data/academics.js` into the `programs` collection as published. Courses already in Firestore are skipped unless you add `--force`.

**How courses are chosen on the site:** when at least one course is published in Firestore, the site uses only Firestore courses. Until then (or without Firebase), it uses the built-in list. Once migrated, edit courses in the admin. A draft course is hidden, and overriding by title is no longer needed.

**Pre-rendering:** course and semester pages are pre-rendered at build time from the built-in list. After changing courses in the admin, redeploy to update the pages that search engines see.

**Homepage slides.** The admin's **Homepage slides** section sets the slider: small heading, title, text, photo, photo description (alt text), and order. The first published slide appears first. The built-in slides are shown until at least one slide is published.

**News:**
- The article page shows the news image with its description.
- The homepage shows the latest three published news items, next to notices and events.

**Indexes.** Deploy after pulling these changes, since the homepage slides and the news list use composite indexes:
```bash
firebase deploy --only firestore:rules,firestore:indexes
```
If a list fails with "The query requires an index", open the link in the error message, or wait a few minutes after deploying.

**Checks:** the unit tests cover the course form round trip (BCA semesters, outcomes and syllabus come back unchanged), the validation of semester ids, syllabus links, and slide order, and the rules for empty entries. The browser checks cover navigation and course pages without Firebase.

## Site settings (step 1 of moving the site into the admin)

**Admin → Site settings** edits the institutional details, stored as one document (`siteSettings/main`):
- College name, tagline, affiliation, city, state, and short description
- Address, phone, mobile, email, and the map embed link
- About: overview, mission, vision, history, and the campus facilities list (one per line)
- Campuses and social media links (each is a repeating list)
- Chairman's name, title, qualifications, and the network description

**How it works**
- The form opens pre-filled with the current values, so staff edit rather than retype.
- Empty fields keep the built-in value in `src/config/site.js`. A blank phone number can't remove the college's details.
- The header, footer, homepage, About, Contact, and Management pages read these settings.
- Public reads are allowed by the security rules; only admins can write.

**Still in code after step 1:** navigation menu, footer link lists, page titles and search-engine descriptions (`src/config/seo.js`, `SEO.jsx`), homepage text blocks, the chairman's message summary, admissions steps and wording, empty-state messages, and the course and department catalogues (step 4 onward).

## Admin layout: responsive and drawer menu

- **Desktop (above 1024px):** a fixed sidebar beside the content.
- **Tablet and phone (1024px and below):** a top bar with a menu button. The sidebar opens as a drawer. It closes when you choose a section, tap outside it, press Escape, or tap its × button. While it's open, the page behind it can't scroll.
- **Phone (760px and below):** lists show each record as a card with labelled fields, instead of a table. On the edit form, Save and Cancel stay visible at the bottom while you scroll.
- **Touch devices:** buttons and menu items are at least 44px, and form text is 16px so iPhones don't zoom in when a field is tapped.

The drawer and its layouts were checked at 390px, 768px and 1280px: 28 checks on opening, closing, scroll locking and navigation, plus overflow checks on every admin screen.

## Dynamic pages and forms (this round)

**Now editable in the admin**
- **Page text** (21 pages): the small heading, title, introduction and empty-state message for Courses, Departments, Faculty, Notices, News, Events, Research, Alumni, Careers, Gallery, Library, Placements, IQAC, Student Corner, and the seven compliance pages. An empty field keeps the built-in text in `src/config/pageText.js`.
- **Departments:** stored in Firestore. The course form's Department dropdown lists the departments saved there, so a new department can be used straight away.
- **Main menu and footer links:** in Site settings, as repeating lists of label and page address.

**Still in code (next rounds):** the homepage text blocks, the admissions steps and wording, the About section headings, the Management message summary, the contact and enquiry form labels, the course and semester section headings, the footer column titles, the login page text, and the search-engine titles and descriptions.

**Setup:** run `npm run seed-courses` once to copy the built-in departments into Firestore, as well as the courses. Deploy the rules after pulling these changes, since Page text is stored in its own collection.

## Admissions, contacts, section text and search titles

**Admin → Admissions page:** application steps (title and description), eligibility, important dates (event and date), documents required (one per line), and fees. Empty sections show "To be verified" on the public page.

**Admin → Compliance and student contacts:** lists of people for the RTI officer, anti-ragging committee, grievance committee, Internal Complaints Committee, and Student Corner. Each person has a name, role, phone, and email. The anti-ragging helpline is a separate field. Pages with no one listed show "Contact details coming soon".

**Admin → Page sections:** the heading and text of each section on Library, Placements, IQAC, Student Corner, and the compliance pages. The built-in sections are used until you change them.

**Admin → Site settings → Search titles and descriptions:** a title and description for any page, by its address (for example `/about`). Pages with no entry keep the built-in title and description. Note that the built-in titles are still in the page HTML at build time, so a rebuild is needed for search engines to see a new title (see the next step: rebuild on publish).

**Still in code:** homepage text blocks, the About section headings, the Management message summary, the enquiry form labels, the course and semester section headings, footer titles, and the login and 404 pages.
