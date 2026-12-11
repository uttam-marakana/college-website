# Content pack: what the college needs to provide

Fill in the spreadsheets in this folder. Each file is one kind of content, and the first line is the column names. Do not rename or reorder the columns.

## How to fill a spreadsheet

- **One row per item.** Save as CSV (in Excel: File → Save As → CSV UTF-8).
- **title** is required.
- **body**: plain text. Leave a blank line between paragraphs. Formatting can be added later in the admin.
- **status**: leave it as **draft**. Rows are imported as drafts unless the import is run with `--publish`.
- **Dates** use the form 2027-01-15 (year, month, day).
- **priority** (notices only): a whole number from 0 to 100. Higher numbers appear first in the home-page pop-up.
- **popup** (notices only): `popup` to show it in the pop-up on the home page, or `none`.

## Checking and importing

```bash
npm run import-content -- --dry-run   # checks every file and reports problems; changes nothing
npm run import-content                # imports the rows as drafts
```

The import stops if any file has a problem, so nothing is half-imported. It reports the line number of each problem.

Running the import again with the same spreadsheet updates the same records, rather than creating duplicates. Changing a title creates a new record, so delete the old draft in the admin.

## Files in this folder

| File | Contents |
|---|---|
| faculty.csv | Faculty: name (title), designation, qualification, short summary, and a longer biography (body) |
| notices.csv | Notices, with priority and pop-up settings |
| events.csv | Events: date, location, summary, details |
| research.csv | Research activities and publications |
| alumni.csv | Alumni stories: name (title), batch year, summary, body |
| careers.csv | Career opportunities: title, type, application deadline, summary, body |

## Facts to collect (entered in the admin, not in these files)

These go into **Site settings**, **Admissions page**, and **Compliance and student contacts**. Leave a field blank if the college has not confirmed it. The site shows "To be verified" in its place.

**Site settings**
- The official college name, exactly as it should appear (the college website and the map listing spell it differently)
- Tagline, affiliation (university), city, and state
- Short description for the footer and search results
- Address, phone, mobile, and email
- Map link (Google Maps "Embed a map")
- About overview, history, mission, and vision
- Campus facilities and campus addresses
- Social media links
- Chairman's name, title, and qualifications
- Network description

**Admissions page**
- Application steps and what happens at each
- Eligibility
- Important dates (for example, "Application opens: 15 January 2027")
- Documents required
- Fees

**Compliance and student contacts**
- RTI Public Information Officer
- Anti-ragging committee and helpline (number and hours)
- Grievance committee
- Internal Complaints Committee members
- Student Corner contacts

**Courses**
- For BCA, BSc (IT), MSc (IT & CA), Botany, Chemistry, Microbiology, and Zoology: confirm the degree level, duration, and subjects. The six courses without syllabus PDFs also need their syllabus links.

## Files the college provides separately (uploaded in the admin)

- **Logo:** a square image, at least 512 × 512 pixels. Used for the favicon and social media previews.
- **Homepage photos:** landscape, at least 1600 pixels wide. Use only photos the college owns or has permission to use. The current photos are hotlinked from the college website and must be replaced.
- **Gallery photos:** each with a caption and alt text (a short description for screen readers).
- **Compliance documents** (mandatory disclosure, accreditation, policies, RTI, anti-ragging, grievance, ICC): PDFs uploaded under **Documents**.
- **Study material:** old question papers and study PDFs, uploaded under **Study material**, with their course and semester.

## Checklist before publishing

- [ ] Official college name confirmed
- [ ] Phone, email, and address confirmed by the office
- [ ] Admissions dates and fees confirmed for the current year
- [ ] Faculty names, designations, and qualifications confirmed
- [ ] Photos have permission, and the hero photos are replaced
- [ ] Compliance documents are current
- [ ] Each draft is reviewed in the admin and then published
