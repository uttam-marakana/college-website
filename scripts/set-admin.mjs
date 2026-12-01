// Grants the admin role to a Firebase Auth user by email.
// Usage: FIREBASE_SERVICE_ACCOUNT='<json>' node scripts/set-admin.mjs user@example.com
// Equivalent to: node scripts/set-role.mjs user@example.com admin
import { spawnSync } from "node:child_process";

const email = process.argv[2];
if (!email) {
  console.error("Usage: node scripts/set-admin.mjs <email>");
  process.exit(1);
}
const result = spawnSync(
  process.execPath,
  ["scripts/set-role.mjs", email, "admin"],
  { stdio: "inherit" },
);
process.exit(result.status ?? 1);
