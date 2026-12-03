// Receive the explicitly supplied review credentials on stdin, never in shell
// arguments, fixtures or output. This suite intercepts every schedule write.
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
if (!process.stdin.isTTY) throw new Error("Start in an interactive terminal for hidden stdin input.");
process.stdin.setRawMode(true);
console.log("Ready for hidden review credentials.");
const input = createInterface({ input: process.stdin, terminal: false });
const payload = await new Promise(resolve => input.once("line", resolve));
input.close(); process.stdin.setRawMode(false); process.stdin.pause();
const account = JSON.parse(payload);
if (new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://invalid.local").hostname !== "xfbjgxtgvlyndonhlupm.supabase.co") throw new Error("Expected Vule-still-test");
if (typeof account.email !== "string" || typeof account.password !== "string") throw new Error("Review credentials required on stdin");
process.env.VULE_REVIEW_OWNER_EMAIL = account.email;
process.env.VULE_REVIEW_OWNER_PASSWORD = account.password;
if (account.origin) {
  if (!["http://127.0.0.1:3100", "http://127.0.0.1:3101", "http://127.0.0.1:8787"].includes(account.origin)) throw new Error("Review origin must be local");
  process.env.VULE_REVIEW_ORIGIN = account.origin;
}
process.argv = [process.execPath, fileURLToPath(new URL("../node_modules/@playwright/test/cli.js", import.meta.url)), "test", "tests/browser/admin-review.spec.ts"];
await import("../node_modules/@playwright/test/cli.js");
