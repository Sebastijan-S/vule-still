import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const mode = process.argv[2];
if (!["build", "preview", "deploy", "upload"].includes(mode)) throw new Error("Use build, preview, deploy or upload");
if (mode === "build" && (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.startsWith("sb_publishable_"))) {
  throw new Error("Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in Cloudflare Build variables before building.");
}
process.env.VULE_BUILD_TARGET = "cloudflare";
process.env.VULE_BUILD_DIR = ".next";

const cli = fileURLToPath(new URL("../node_modules/@opennextjs/cloudflare/dist/cli/index.js", import.meta.url));
const args = [cli, mode];
if (mode !== "build") args.push("--");
if (mode === "deploy" || mode === "upload") args.push("--keep-vars");
args.push(...process.argv.slice(3));
const child = spawn(process.execPath, args, { stdio: "inherit", env: process.env, windowsHide: true });
child.on("error", error => { console.error(error.message); process.exitCode = 1; });
child.on("exit", code => { process.exitCode = code ?? 1; });
