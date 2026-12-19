import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const args = new Set(process.argv.slice(2));
const includeBuild = args.has("--build");

const nodeBin = process.execPath;

const steps = [
  {
    name: "Architecture Boundaries",
    cmd: nodeBin,
    args: [path.join(ROOT, "scripts", "check-boundaries.mjs")],
  },
  {
    name: "Docs & Harness Hygiene",
    cmd: nodeBin,
    args: [path.join(ROOT, "scripts", "check-docs.mjs")],
  },
  {
    name: "TypeScript Typecheck",
    cmd: nodeBin,
    args: [path.join(ROOT, "node_modules", "typescript", "bin", "tsc"), "--noEmit"],
    requiresNodeModules: true,
  },
  {
    name: "Static Hygiene Lint",
    cmd: nodeBin,
    args: [path.join(ROOT, "scripts", "lint.mjs")],
    requiresNodeModules: true,
  },
  {
    name: "Automated Test Suite",
    cmd: nodeBin,
    args: [path.join(ROOT, "node_modules", "vitest", "vitest.mjs"), "run"],
    requiresNodeModules: true,
  },
];

if (includeBuild) {
  steps.push({
    name: "Next.js Production Build",
    cmd: nodeBin,
    args: [path.join(ROOT, "node_modules", "next", "dist", "bin", "next"), "build"],
    requiresNodeModules: true,
  });
}

if (!fs.existsSync(path.join(ROOT, "node_modules"))) {
  console.error("\n❌ `node_modules` is not installed.");
  console.error("   Remediation: Run `npm ci` (or `npm install`) before running `npm run verify`.\n");
  process.exit(1);
}

console.log(
  `\n🛡️  Running Harness Verification (${includeBuild ? "full + build" : "standard"}, ${steps.length} gates)...\n`,
);

const summary = [];
const totalStart = Date.now();

for (const step of steps) {
  const stepStart = Date.now();
  console.log(`━━━ [${summary.length + 1}/${steps.length}] ${step.name} ━━━`);
  const result = spawnSync(step.cmd, step.args, {
    cwd: ROOT,
    stdio: "inherit",
    env: process.env,
  });
  const elapsedMs = Date.now() - stepStart;

  if (result.status !== 0) {
    summary.push({ name: step.name, ok: false, elapsedMs });
    console.error(`\n❌ Harness gate failed at: "${step.name}" (${elapsedMs}ms).`);
    console.error("   Remediation: Fix the reported error(s) above and re-run `npm run verify`.\n");
    process.exit(result.status ?? 1);
  }

  summary.push({ name: step.name, ok: true, elapsedMs });
  console.log("");
}

const totalMs = Date.now() - totalStart;
console.log("━━━ Harness Verification Summary ━━━");
for (const item of summary) {
  console.log(`  ✅ ${item.name.padEnd(28)} ${(item.elapsedMs / 1000).toFixed(2)}s`);
}
console.log(`\n🎉 All ${summary.length} harness gates passed in ${(totalMs / 1000).toFixed(2)}s.\n`);
