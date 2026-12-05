# Sarvodaya College Website

Website and content management system for Sarvodaya College, Rājkot. Visitors see the college's courses, departments, admissions, notices, news, events, and compliance information. Staff manage all of it from an admin panel. Enrolled students sign in to access study material.

The site is built with React and Vite, uses Firebase (Authentication, Firestore, and Storage) for content and accounts, and is deployed on Vercel.

---

## Contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Quick start](#quick-start)
- [Firebase setup](#firebase-setup)
- [Environment variables](#environment-variables)
- [Creating users and roles](#creating-users-and-roles)
- [Admin panel guide](#admin-panel-guide)
- [Public website](#public-website)
- [Project structure](#project-structure)
- [Build and pre-rendering](#build-and-pre-rendering)
- [Testing](#testing)
- [Deployment](#deployment)
- [Scripts](#scripts)
- [Security model](#security-model)
- [Known limitations](#known-limitations)

---

## Features

### Public website

- **Homepage:** full-width slider (managed in the admin), statistics band, "who we are" section, quick-help cards, chairman's quote, departments and courses, latest notices, news, and events, and an admissions call to action.
- **About, Management desk, Admissions:** institutional details, campuses, chairman's message, and the application steps, eligibility, dates, documents, and fees.
- **Courses:** grouped into Bachelor's and Master's programmes. Each course has its learning outcomes, syllabus PDFs, and a card for each semester.
- **Semester pages** (for example `/programs/bca/sem-3`): subjects, the languages used, and where those skills help. Study material is shown only to signed-in students.
- **Departments, Faculty, Research, Alumni, Careers:** listings with search, pagination, and detail pages.
- **Notices, News, Events:** listings with search and detail pages. News and event items show their image.
- **Gallery:** photo grid with captions and alt text.
- **Service and compliance pages:** Library, Placements, IQAC, Student Corner, Mandatory Disclosure, Accreditation, Policies, Right to Information, Anti-ragging, Grievance redressal, and the Internal Complaints Committee. Each shows its sections, the relevant contacts, and downloadable documents.
- **Contact:** contact details, a map, and an enquiry form. Enquiries are saved to the database and listed in the admin.
- **Student registration and sign-in** (`/register`, `/login`): students create an account with their details. The college approves them before they can open study material.
- **Responsive design:** phones (iPhone and Android), tablets (iPad and Android tablets), and desktops up to 1440px. Touch targets are at least 44px, and the layout respects safe areas on notched phones.
- **Search engine support:** every page has its own title, description, canonical link, Open Graph tags, and robots directive. Pages are pre-rendered at build time. The homepage has organisation structured data. Search titles can be changed in the admin.
- **Accessibility:** skip link, keyboard-visible focus, reduced-motion support, labelled forms, and a carousel that can be paused.

### Admin panel

Sign in at `/admin/login`. On desktops the sidebar is always visible. On tablets and phones it opens as a drawer.

| Section | What staff manage |
|---|---|
| **Dashboard** | Counts and draft totals for each section |
| **Site settings** | College name, tagline, affiliation, address, phone, mobile, email, map link, description, overview, facilities, campuses, social media, chairman's details, mission, vision, history, main menu, footer links, and search titles per page |
| **Admissions page** | Application steps, eligibility, important dates, documents required, and fees |
| **Compliance and student contacts** | People and helpline for RTI, anti-ragging, grievance, the Internal Complaints Committee, and Student Corner |
| **Courses** | Title, department, degree, duration, summary, body, learning outcomes, syllabus PDFs, and semesters (each with its subjects, languages, and uses) |
| **Departments** | Title, summary, and description |
| **Faculty** | Profile, designation, and qualification |
| **Notices, News, Events** | Title, summary, body, status, and for news and events an image, date, and location |
| **Homepage slides** | Photo, heading, text, alt text, and display order |
| **Research, Alumni, Careers** | Entries with type, batch year, and application deadline where relevant |
| **Study material** | Old question papers, study PDFs, and coding challenges for each course semester. Visible to signed-in students only. |
| **Gallery** | Photos with captions and alt text |
| **Documents** | PDFs grouped by section (Library, Placement, IQAC, Student, and the compliance sections) |
| **Page text** | Eyebrow, title, introduction, and empty-state messages for 22 pages |
| **Page sections** | Section headings and texts for the service and compliance pages |
| **Enquiries** | Messages from the contact form, with a status for each (new, in progress, closed) |

Every content item has a **Draft** or **Published** status. Only published items appear on the public site. The first time an item is published, its publish date is recorded.

---

## Tech stack

- **Frontend:** React 19, React Router 6, Vite 6, Formik and Yup for forms, Framer Motion for animation, plain CSS with design tokens
- **Backend services:** Firebase Authentication, Cloud Firestore, Cloud Storage
- **Hosting:** Vercel (preview and production). Firebase is used only for its backend services and for deploying rules and indexes.
- **Testing:** Vitest (unit tests), Playwright for Python (browser checks in `scripts/e2e`)
- **Scripts:** Node.js with `firebase-admin`

**Requirements:** Node.js 20 or newer.

---

## Quick start

```bash
git clone <repository-url>
cd sarvodaya-college-website
npm install
cp .env.example .env.local      # then fill in the Firebase values (see below)
npm run dev                     # http://localhost:5173
```

The public site works without Firebase. Lists show the built-in content, and the admin sign-in page shows a setup message.

---

## Firebase setup

Do this once for each environment (staging and production).

1. **Create a project** in the [Firebase Console](https://console.firebase.google.com).
2. **Enable sign-in:** Authentication → Sign-in method → **Email/Password**.
3. **Create the database:** Firestore Database → Create database.
4. **Enable storage:** Storage → Get started.
5. **Register a web app:** Project settings → Your apps → Web. Copy the six `firebaseConfig` values into `.env.local`.
6. **Deploy the rules and indexes:**
   ```bash
   npm install -g firebase-tools
   firebase login
   firebase use <your-project-id>
   firebase deploy --only firestore:rules,firestore:indexes,storage
   ```
   Indexes can take a few minutes to build. Until they're ready, a list may fail with a link to create the missing index.
7. **Download a service account key** (Project settings → Service accounts → Generate new private key). Store it outside the project folder. It's needed for the scripts below and gives full access to the project, so never commit it.

---

## Environment variables

Set these in `.env.local` for local development and in the Vercel dashboard for deployments.

| Variable | Required | Purpose |
|---|---|---|
| `VITE_FIREBASE_API_KEY` | Yes | Firebase web config |
| `VITE_FIREBASE_AUTH_DOMAIN` | Yes | Firebase web config |
| `VITE_FIREBASE_PROJECT_ID` | Yes | Firebase web config |
| `VITE_FIREBASE_STORAGE_BUCKET` | Yes | Firebase web config |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Yes | Firebase web config |
| `VITE_FIREBASE_APP_ID` | Yes | Firebase web config |
| `VITE_SITE_URL` | Recommended | Public address used for canonical links and the sitemap, for example `https://www.sarvodayacollege.org` |
| `VITE_NOINDEX` | No | Set to `true` on preview deployments so search engines skip them |

Firebase's web config values are public by design. Access is controlled by the security rules, not by keeping these values secret.

---

## Creating users and roles

### Student accounts

1. A student opens `/register` and enters their full name, email, phone, enrolment number, course, year joined, and a password (at least 8 characters).
2. The site creates the login and a student profile with **access: pending**. The profile holds the details above, so admins can see them.
3. In **Admin → Students**, the admin checks the details and sets access to **Approved**. The student can then open study material on any semester page.
4. Admins can suspend a student at any time. Suspended students lose access straight away.

Students who registered but aren't approved see a "waiting for approval" message when they sign in.

The sign-in and registration pages never redirect on their own. A student who is already signed in sees a "You are signed in" card with a Continue button. After signing in on the sign-in page, they're taken back to the page they came from.

Admins are not self-registered. Create their accounts in the Firebase Console and assign the admin role with the script below.

### Admin accounts

Accounts are created in the Firebase Console. Roles are then assigned with a script. The Console cannot set roles.

1. **Authentication → Users → Add user**: enter an email and a password (at least six characters).
2. **Assign the role** from the project folder:

   ```bash
   export GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account.json

   npm run set-role -- admin@yourcollege.edu admin
   ```

   On Windows PowerShell, use `$env:GOOGLE_APPLICATION_CREDENTIALS = "C:\path\service-account.json"`.

3. The user must **sign out and sign in again** for the role to take effect.

| Role | Access |
|---|---|
| `admin` | The admin panel, all content, enquiries, and study material |
| `student` (approved profile) | Study material on semester pages. Approval is set in **Admin → Students**. |
| (none) | Public site only |

Students register themselves (see [Student accounts](#student-accounts)). Staff accounts are created by the college.

---

## Admin panel guide

### Adding a course

1. Open **Courses** → **New item**.
2. Enter the title (for example, `MSc (CS)`). Its web address is created from the title: `/programs/msc-cs`.
3. Choose the **Department** and **Degree**.
4. Add a summary, learning outcomes (one per line), and the syllabus PDFs.
5. Under **Semesters**, add each semester with an id such as `sem-1`, its name, subjects (one per line), languages used, and where those skills help.
6. Set **Status** to **Published** and save.

A course with the same title as a built-in course replaces it.

### Adding study material

1. Open **Study material** → **New item**.
2. Choose the type (old question paper, study PDF, or coding challenge).
3. Enter the **course id** (the part of the course's address, such as `bca`) and the **semester id** (such as `sem-3`).
4. Upload a PDF or write the challenge text.
5. Set **Status** to **Published**.

The material appears on that semester's page for signed-in students.

### Editing text without a developer

- **Site settings:** the address, phone, email, social links, main menu, footer links, and the search title and description for any page (for example `/about`).
- **Page text:** the heading and introduction for each listing and service page. Leave a field empty to use the built-in text.
- **Page sections:** the headings and texts of the service and compliance pages.
- **Admissions page** and **Compliance and student contacts**: as described in the table above.

### Selecting several records

In the list for any content section (courses, notices, news, events, and the others), tick one or more rows, or tick the header box to select every row. A bar appears with bulk actions:
- **Publish** or **Move to draft**: changes the status of every selected record.
- **Delete**: asks for confirmation, then deletes the selected records.

Each row also has a **Publish / Unpublish** link for a single record, alongside **Edit** and **Delete**.

In **Admin → Students**, the same selection applies. You can **Approve**, **Suspend**, or **Remove profiles** for several students at once. Removing a profile removes the student's access, but not their login. Delete the login itself in the Firebase Console (Authentication → Users) if needed.

### Publishing

- **Draft** items are hidden from the public site.
- **Published** items appear for visitors on their next page load.
- Search engines see the new content after the site is rebuilt. Until an automatic rebuild is set up, rebuild and redeploy after changes that matter for search (see [Known limitations](#known-limitations)).

### Admin layout

- **Desktop:** fixed sidebar.
- **Tablet and phone:** a top bar with a menu button opens the sidebar as a drawer. Close it with ×, by tapping outside, by pressing Escape, or by choosing a section.
- **Phone:** lists show one card per record. Save and Cancel stay visible while you scroll a long form.

---

## Public website

### Routes

| Path | Page |
|---|---|
| `/` | Homepage |
| `/about`, `/management`, `/admissions`, `/contact` | About, Management desk, Admissions, Contact |
| `/programs`, `/programs/:courseId`, `/programs/:courseId/:semesterId` | Courses, course, semester |
| `/departments`, `/departments/:id` | Departments |
| `/faculty`, `/faculty/:id` | Faculty |
| `/notices`, `/news`, `/events` (and `/:id` for each) | Notices, news, events |
| `/research`, `/alumni`, `/careers` (and `/:id` for each) | Research, alumni, careers |
| `/gallery` | Gallery |
| `/library`, `/placements`, `/iqac`, `/students` | Library, placements, IQAC, Student Corner |
| `/disclosure`, `/accreditation`, `/policies`, `/rti`, `/anti-ragging`, `/grievance`, `/icc` | Compliance pages |
| `/login` | Student sign-in |
| `/admin/*` | Admin panel (sign-in required) |

Unknown addresses show a 404 page.

### Where content comes from

| Content | Source |
|---|---|
| Institutional details, menus, footer links, search titles | Firestore (`siteSettings/main`). Defaults in `src/config/site.js`. |
| Courses and semesters | Firestore (`programs`). Built-in list in `src/data/academics.js` is used until courses are published. |
| Departments | Firestore (`departments`). Built-in list is used until departments are published. |
| Admissions page | Firestore (`admissions/main`). Defaults in `src/config/contentDefaults.js`. |
| Compliance and student contacts | Firestore (`contacts/main`) |
| Section headings and texts | Firestore (`pageSections/{page}`). Defaults in `src/config/contentDefaults.js`. |
| Page titles, introductions, empty states | Firestore (`pageText/{page}`). Defaults in `src/config/pageText.js`. |
| Homepage slides | Firestore (`slides`). Built-in slides in `src/config/site.js` are used until one is published. |
| News, notices, events, faculty, research, alumni, careers, gallery | Firestore |
| Documents | Firestore (`documents`) and Firebase Storage (`public/`) |
| Study material | Firestore (`resources`) and Firebase Storage (`private/`, students only) |
| Enquiries | Firestore (`enquiries`), written by the contact form |

Built-in content is what the site shows before anything is saved in the admin. It's also the content used when pages are pre-rendered at build time.

---

## Project structure

```
src/
  admin/              Admin form schemas, validation, and value conversion
  app/                Route definitions
  components/
    admin, auth,      Shared layout, admin shell, route guards, motion helpers,
    common, content,  content cards and listing pages, home hero carousel
    home, layout, motion
  config/             Built-in content and defaults (site, pageText, contentDefaults,
                      settings, seo), and the merge rules
  data/               Verified course and department data (academics.js)
  firebase/           Firebase initialisation and authentication helpers
  hooks/              Data hooks (courses, departments, slides, page text, settings)
  pages/              Public pages and admin screens
  services/           Firestore and Storage access
  styles/             Design tokens and layouts (index, sarvodaya, devices, admin)
  utils/              Helpers (merging, slugs, text, course grouping)
scripts/
  generate-sitemap.mjs   Writes public/sitemap.xml (runs before build)
  prerender.mjs          Writes the pre-rendered HTML pages (runs after build)
  entry-server.jsx       Server-side render entry (used by prerender)
  set-role.mjs           Assigns admin or student role
  set-admin.mjs          Shortcut for admin role
  seed-courses.mjs       Copies built-in courses and departments into Firestore
  e2e/                   Browser checks (Python, Playwright)
firestore.rules, storage.rules, firestore.indexes.json
vercel.json
```

---

## Build and pre-rendering

```bash
npm run build      # sitemap → client build → server build → pre-render
npm run preview    # serves the build at http://localhost:4173
```

The build:

1. Generates `public/sitemap.xml` with the static routes, course and semester pages, and (if credentials are present) published content.
2. Builds the client app.
3. Builds the server renderer.
4. Pre-renders 41 public pages into `dist/`. Each page contains its content and metadata, so search engines and link previews read real content without running JavaScript.

When `VITE_NOINDEX=true`, every page is marked `noindex` and `robots.txt` disallows crawling.

Check a build by viewing the raw HTML of a page, for example `curl -s http://localhost:4173/about | grep -o "<title>[^<]*</title>"`.

---

## Testing

**Unit tests** (schemas, validation, merging, course data, form conversion, search overrides):

```bash
npm test          # 55 tests
```

**Browser checks** (run against a built site on port 4173):

```bash
pip install playwright
python -m playwright install chromium
npm run build && npm run preview     # in one terminal

python scripts/e2e/nested-routes.py  # 17 checks: navigation, footer, detail pages, carousel
python scripts/e2e/courses.py        # 22 checks: course grouping, semesters, student gate
```

`scripts/e2e/admin-routes.py` needs a signed-in admin session with a configured Firebase project.

**Manual checks** before launch:

- Sign in as admin and check each section of the admin panel.
- Sign in as a student and open a semester with study material.
- Submit the enquiry form and confirm it appears in **Enquiries**.
- Check the site on a real phone and tablet, not only in an emulator.

---

## Deployment

### Vercel

1. Import the repository in Vercel (Add New → Project).
2. Framework: Vite. The build command and output directory come from `vercel.json`. Node 20 or newer is required.
3. Set the environment variables (see above):
   - **Production:** the six Firebase values and `VITE_SITE_URL`.
   - **Preview:** the same Firebase values, plus `VITE_NOINDEX=true`.
4. Add the Vercel domains to Firebase: Authentication → Settings → **Authorized domains**. Add the preview domain and the production domain, or sign-in will fail there.
5. Deploy. Check the build log for `[prerender] 41 pages`.

Vercel does not deploy Firestore or Storage rules. After any change to `firestore.rules`, `storage.rules`, or `firestore.indexes.json`, run:

```bash
firebase deploy --only firestore:rules,firestore:indexes,storage
```

### First-time data setup

After the rules are deployed, run once:

```bash
GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account.json npm run seed-courses -- --dry-run
GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account.json npm run seed-courses
```

This copies the built-in courses and departments into Firestore as published items. Existing items are skipped unless `--force` is given.

---

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Development server on port 5173 |
| `npm run build` | Sitemap, production build, and pre-rendering |
| `npm run preview` | Serves the production build on port 4173 |
| `npm test` | Unit tests |
| `npm run set-role -- <email> <admin\|student>` | Assigns a role to a user |
| `npm run set-admin -- <email>` | Shortcut for the admin role |
| `npm run seed-courses -- [--dry-run] [--force]` | Copies built-in courses and departments into Firestore |
| `npm run sitemap` | Regenerates the sitemap only |

Scripts that use Firebase Admin need `GOOGLE_APPLICATION_CREDENTIALS` (path to the service account key) or `FIREBASE_SERVICE_ACCOUNT` (the key's JSON as a string).

---

## Security model

- **Public visitors** can read published content, the site settings, page text, admissions, contacts, and section text. They can create an enquiry with a valid shape. They cannot read drafts, enquiries, or study material.
- **Approved students and admins** can read study material for published semesters. A student's approval is a `students/{uid}` profile with `access: approved`, which the rules check.
- **Students** can create their own profile (always pending) and update their details. Only admins can change access.
- **Admins** can read everything and write all content.
- **Roles** are Firebase custom claims for admins. Students are approved through their profile. The admin panel's route guard is for usability only. The Firestore and Storage rules enforce access.
- **Uploads:** public files go to `public/`, and study material goes to `private/`, which only students and admins can read. Upload types and sizes are checked in the admin and by the storage rules (JPG, PNG, WebP, and PDF, up to 10 MB).
- **Headers:** `firebase.json` and `vercel.json` set `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, and `Permissions-Policy`.

---

## Known limitations

- **Search engines and content changes.** Pre-rendered pages (including search titles, page descriptions, courses, and semesters) are generated at build time. Changes made in the admin reach visitors immediately, but search engines see them only after the next build. An automatic rebuild on publish (for example, a Vercel deploy hook) is the recommended next step.
- **Built-in text still in code.** Some text is not yet editable in the admin: homepage text blocks and quote, About section headings, the Management message summary, the enquiry form labels and messages, course and semester section headings, footer column titles, and the login and 404 pages.
- **Study material links.** A downloaded PDF link keeps working for anyone who has it. Full protection would need short-lived links issued by a server function.
- **Built-in fallback.** Courses and departments are read from Firestore once any are published. Until then, the built-in lists are shown. Run `npm run seed-courses` once so the admin is the single source of truth.
- **Rich text.** Long text fields are plain text. There is no bold, list, or link formatting.
- **Enquiry form fields** are fixed (name, email, phone, message). Changing them needs a code change.
- **Content still to be supplied by the college:** faculty profiles, notices, events, research, alumni, gallery photos, compliance documents, admissions criteria and dates, and the official details of the six courses without syllabus data.
- **Hero photos** on the built-in slides are linked from the college's website. Replace them with approved images, or use the homepage slides in the admin.
- **Not yet tested against a live Firebase project:** the admin sign-in, saves, uploads, enquiry submission, student registration and approval, and the security rules. Test on a staging project before launch. The rules should also be checked in the Firebase Console's rules simulator.
- **Student email is not verified.** Anyone can register with any email address, but access needs an admin's approval. Email verification can be added with Firebase's verification email.
- **Approval is manual.** To approve students automatically (for example, anyone with a college email address), add a rule that checks the email domain. This is not enabled by default, so the college controls who gets access.
- **Signed-in students see approval changes on their next sign-in.** The site's check runs when the page loads, so a student who is approved while signed in should refresh the page.
- **Students can't view or edit their own profile yet.** They can only register and sign in.

---

## Support

For changes to the content of the site, use the admin panel. For changes to layout, colours, or functionality, edit the code and follow the build and test steps above.

## Updates, sessions and caching

**Updates.** Each build gets a unique id, written to `public/version.json` and to the app. When a visitor has an older copy open, the site shows a notice with a **Refresh** button. The check runs when the page opens, every five minutes, and when the tab comes back into view. The site never reloads by itself, so nothing is lost mid-edit.

**Caching.** `vercel.json` and `firebase.json` tell browsers to revalidate pages and never cache `version.json`. Built JavaScript and CSS files have new names with each build, so they can be cached for a long time safely. Visitors should not need to clear their cache after an update.

**Sign-in sessions.**
- **Keep me signed in on this device:** ticked (the default), the session survives closing the browser. Unticked, it ends when the tab is closed.
- **Inactivity:** admins are signed out after 30 minutes without activity, and students after 60. One minute before, a warning appears with a **Stay signed in** button. Any mouse, keyboard, touch, or scroll activity resets the timer.
- After an automatic sign-out, the sign-in page explains why.
- The limits are set in `src/config/session.js`.

**Who is signed in.** The admin sidebar shows the signed-in email. The public site shows it in the top bar, with a **Sign out** link.
