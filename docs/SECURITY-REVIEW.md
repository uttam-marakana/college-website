# Security review: database rules, server functions and file storage

Scope: `firestore.rules`, the server functions in `api/`, the shared checks in `server/lib/`, and the Supabase file storage.

## How it was checked

- The rules were read line by line against every write the app makes (student registration, student profile edits, the contact form, admin saves, audit entries, role changes).
- The app's public queries were checked: every public list filters on `status == 'published'`, which the rules require.
- Permission tests were written for every role: `test/firestore.rules.check.mjs` (38 cases).
- The emulator could not run in the review environment, so **the permission tests have not been run yet.** Run them before launch (see below).

## Findings and what was done

| # | Finding | Action |
|---|---|---|
| 1 | A student could change fields the profile form never sends. | Fixed. Students may change only title, phone, enrolment number, course, year, and updated time. Access and email are locked. |
| 2 | Enquiries accepted a phone value of any length. | Fixed. Phone is capped at 20 characters. |
| 3 | Anyone can submit an enquiry, so the form can be flooded with spam. Rules cannot count submissions. | Open. Add Firebase App Check with reCAPTCHA, or a Cloudflare Turnstile check, before launch. |
| 4 | Audit entries for content are written by the browser, so a modified browser could skip one. Entries cannot be edited or deleted, and role changes are logged on the server. | Accepted for now. Moving content logging to the server closes this gap. |
| 5 | A role change takes effect only after the person signs in again (up to an hour, when the sign-in token refreshes). | Documented in the admin Roles page and the README. |
| 6 | Study files: a link is issued only to an approved, verified student, and only for a published item. | Confirmed in `api/file-url.js` and `canDownload`. |
| 7 | File uploads and deletes need an admin or editor token, checked on the server. | Confirmed in `api/upload-url.js`, `api/delete-file.js`, `api/rebuild.js`. |
| 8 | The Supabase service role key and the Firebase service account are used only by server functions. | Confirmed. Neither appears in a `VITE_` variable. |
| 9 | New collections are denied by default. A collection not listed in the rules is unreadable and unwritable. | Confirmed. Any new public collection must be added to the list in the rules. |
| 10 | The wildcard public-content rule covers only the listed collections. Students, enquiries, the audit trail and study material each have their own rule. | Confirmed. |

## Before launch

1. Run the permission tests on a machine with Java and the Firebase CLI:
   ```bash
   npm run test:rules
   ```
   All tests should pass. If one fails, the rules and the test disagree. Check which is right before changing either.
2. Deploy the rules: `firebase deploy --only firestore:rules`.
3. In the Firebase console, open the Rules simulator and check two reads by hand: a visitor reading a draft notice, and an unverified student reading study material. Both should be denied.
4. Turn on App Check (item 3 above).
5. In Supabase, confirm that `private-files` has no storage policies that allow anonymous or public reads.

## Known limits

- The rules protect data, not the whole site. A visitor can still see whatever the public pages show.
- Editors can read published content and drafts of content, but not students, enquiries, roles, or the audit trail.
