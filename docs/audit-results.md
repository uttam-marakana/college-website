# Audit results

Measured on the production build (`npm run build`, served locally) with axe-core and Lighthouse (simulated mobile).
Performance depends on the network. Images from the college's website and Firebase were not reachable from the test machine, so
those requests failed in the console. Re-run on the live site before launch.

| Check | Page | Result |
|---|---|---|
| Accessibility (axe-core) | 29 public pages, desktop and phone | 0 issues |
| Lighthouse accessibility | Homepage | 100 |
| Lighthouse accessibility | Course page (BCA) | 100 |
| Lighthouse accessibility | Sign-in page | 100 |
| Lighthouse performance | Homepage | 87 |
| Lighthouse performance | Course page (BCA) | 90 |
| Lighthouse performance | Sign-in page | 80 |
| Lighthouse SEO | Homepage | 100 |
| Lighthouse SEO | Course page (BCA) | 100 |
| Lighthouse SEO | Sign-in page | 66 (expected: sign-in pages are set to noindex) |
| Lighthouse best practices | All three | 96 (console errors caused by the sandbox being offline) |

Fixed in this round: slider buttons enlarged to 24 px (touch target), first hero image set to high priority.

Still needed: real-device testing on an iPhone, an Android phone, and an iPad (see the checklist in the README).
