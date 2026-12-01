// Writes public/sitemap.xml from static routes and, when Firebase Admin credentials are present,
// every published content item. Runs automatically before `npm run build`.
import { writeFileSync } from "node:fs";

const SITE_URL = (
  process.env.VITE_SITE_URL || "https://www.sarvodayacollege.org"
).replace(/\/$/, "");

const staticPaths = [
  "/",
  "/about",
  "/management",
  "/admissions",
  "/contact",
  "/programs",
  "/departments",
  "/faculty",
  "/notices",
  "/news",
  "/events",
  "/gallery",
  "/library",
  "/placements",
  "/iqac",
  "/students",
  "/disclosure",
  "/accreditation",
  "/policies",
  "/rti",
  "/anti-ragging",
  "/grievance",
  "/icc",
  "/research",
  "/alumni",
  "/careers",
];

const collectionBases = {
  programs: "/programs",
  departments: "/departments",
  faculty: "/faculty",
  notices: "/notices",
  news: "/news",
  events: "/events",
  research: "/research",
  alumni: "/alumni",
  careers: "/careers",
};

async function publishedPaths() {
  const hasCredentials =
    process.env.FIREBASE_SERVICE_ACCOUNT ||
    process.env.GOOGLE_APPLICATION_CREDENTIALS;
  if (!hasCredentials) {
    console.warn(
      "[sitemap] No Firebase credentials found. Writing static routes only.",
    );
    return [];
  }
  const { initializeApp, cert, applicationDefault } =
    await import("firebase-admin/app");
  const { getFirestore } = await import("firebase-admin/firestore");
  initializeApp({
    credential: process.env.FIREBASE_SERVICE_ACCOUNT
      ? cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT))
      : applicationDefault(),
  });
  const db = getFirestore();
  const paths = [];
  for (const [name, base] of Object.entries(collectionBases)) {
    const snap = await db
      .collection(name)
      .where("status", "==", "published")
      .get();
    snap.forEach((doc) => paths.push(`${base}/${doc.id}`));
  }
  return paths;
}

// Built-in course and semester pages come from the same data the site uses.
const { programs } = await import("../src/data/academics.js");
const coursePaths = programs.flatMap((c) => [
  `/programs/${c.id}`,
  ...(c.semesters ?? []).map((s) => `/programs/${c.id}/${s.id}`),
]);

const paths = [...staticPaths, ...coursePaths, ...(await publishedPaths())];
const lastmod = new Date().toISOString().slice(0, 10);
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `  <url><loc>${SITE_URL}${p}</loc><lastmod>${lastmod}</lastmod></url>`).join("\n")}
</urlset>
`;

writeFileSync("public/sitemap.xml", xml);
console.log(`[sitemap] ${paths.length} URLs written to public/sitemap.xml`);
