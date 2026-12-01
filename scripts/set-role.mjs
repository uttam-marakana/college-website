// Sets a role on a Firebase Auth user by email. Roles: "admin" or "student".
// Usage: FIREBASE_SERVICE_ACCOUNT='<json>' node scripts/set-role.mjs user@example.com student
import { initializeApp, cert, applicationDefault } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

const [email, role] = process.argv.slice(2);
const ROLES = ["admin", "student"];
if (!email || !ROLES.includes(role)) {
  console.error("Usage: node scripts/set-role.mjs <email> <admin|student>");
  process.exit(1);
}

initializeApp({
  credential: process.env.FIREBASE_SERVICE_ACCOUNT
    ? cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT))
    : applicationDefault(),
});

const auth = getAuth();
const user = await auth.getUserByEmail(email);
await auth.setCustomUserClaims(user.uid, { role });
console.log(
  `Set role "${role}" for ${email}. The user must sign out and sign in again to refresh their token.`,
);
