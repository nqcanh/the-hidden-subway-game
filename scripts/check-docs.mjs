import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const issues = [];

function toPosix(p) {
  return p.split(path.sep).join("/");
}

function addIssue(id, file, detail, remediation) {
  issues.push({ id, file: toPosix(file), detail, remediation });
}

function walkFiles(dir, predicate) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, predicate));
    } else if (predicate(full)) {
      results.push(full);
    }
  }
  return results;
}

// 1. Kiểm tra các tệp cốt lõi của Harness tồn tại
const REQUIRED_HARNESS_FILES = [
  "AGENTS.md",
  "STATUS.md",
  ".env.example",
  ".agent/rules/00-architecture.md",
  ".agent/rules/01-business-rules.md",
  ".agent/rules/02-coding-standards.md",
  ".agent/rules/03-safety-disclaimer.md",
  ".agent/rules/04-harness-engineering.md",
  ".agent/skills/doc-lifecycle/SKILL.md",
  "docs/INDEX.md",
  "docs/harness.md",
  "docs/api-contract.md",
  "docs/prompts-spec.md",
  ".github/workflows/ci.yml",
];

for (const rel of REQUIRED_HARNESS_FILES) {
  if (!fs.existsSync(path.join(ROOT, rel))) {
    addIssue(
      "HARNESS-CORE-FILE-MISSING",
      rel,
      `Required Harness Engineering file "${rel}" is missing.`,
      `Create or restore "${rel}" so agents and CI have a complete system of record.`,
    );
  }
}

// 2. Kiểm tra link Markdown tương đối còn tồn tại (bỏ qua code blocks và URL ngoài)
function stripFencedCodeBlocks(md) {
  return md.replace(/```[\s\S]*?```/g, "");
}

const markdownFiles = [
  "AGENTS.md",
  "STATUS.md",
  "README.md",
  ...walkFiles(path.join(ROOT, ".agent"), (f) => f.endsWith(".md")).map((f) =>
    path.relative(ROOT, f),
  ),
  ...walkFiles(path.join(ROOT, "docs"), (f) => f.endsWith(".md")).map((f) =>
    path.relative(ROOT, f),
  ),
].filter((rel) => fs.existsSync(path.join(ROOT, rel)));

const mdLinkRe = /!?\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;

for (const rel of markdownFiles) {
  const abs = path.join(ROOT, rel);
  const raw = fs.readFileSync(abs, "utf8");
  const stripped = stripFencedCodeBlocks(raw);
  for (const m of stripped.matchAll(mdLinkRe)) {
    const target = m[1].trim();
    if (
      target.startsWith("http://") ||
      target.startsWith("https://") ||
      target.startsWith("mailto:") ||
      target.startsWith("#") ||
      target.startsWith("file://")
    ) {
      continue;
    }
    const cleanTarget = decodeURIComponent(target.split("#")[0].split("?")[0]);
    if (!cleanTarget) continue;
    const resolved = path.resolve(path.dirname(abs), cleanTarget);
    if (!fs.existsSync(resolved)) {
      addIssue(
        "DOCS-BROKEN-LINK",
        rel,
        `Broken relative Markdown link "${target}" (resolved to "${toPosix(path.relative(ROOT, resolved))}").`,
        `Fix the link target in "${toPosix(rel)}" or remove the stale reference.`,
      );
    }
  }
}

// 3. Mọi file .md trong docs/ (trừ INDEX.md) phải được lập chỉ mục trong docs/INDEX.md
const indexPath = path.join(ROOT, "docs", "INDEX.md");
if (fs.existsSync(indexPath)) {
  const indexContent = fs.readFileSync(indexPath, "utf8");
  const docFiles = walkFiles(path.join(ROOT, "docs"), (f) => f.endsWith(".md"))
    .map((f) => toPosix(path.relative(path.join(ROOT, "docs"), f)))
    .filter((rel) => rel !== "INDEX.md");

  for (const docRel of docFiles) {
    if (!indexContent.includes(docRel)) {
      addIssue(
        "DOCS-UNINDEXED-FILE",
        `docs/${docRel}`,
        `Document "docs/${docRel}" is not listed in docs/INDEX.md.`,
        `Register "docs/${docRel}" in docs/INDEX.md under Active Source of Truth, QA, or Historical Archive.`,
      );
    }
  }
}

// 4. Đồng bộ API routes thực tế (`src/app/api/**/route.ts`) với `docs/api-contract.md`
const apiContractPath = path.join(ROOT, "docs", "api-contract.md");
if (fs.existsSync(apiContractPath)) {
  const apiContract = fs.readFileSync(apiContractPath, "utf8");
  const routeFiles = walkFiles(path.join(ROOT, "src", "app", "api"), (f) =>
    f.endsWith("route.ts"),
  );
  for (const rf of routeFiles) {
    const dirRel = toPosix(path.relative(path.join(ROOT, "src", "app"), path.dirname(rf)));
    const endpoint = `/${dirRel}`;
    if (!apiContract.includes(endpoint)) {
      addIssue(
        "DOCS-API-DRIFT",
        "docs/api-contract.md",
        `API route "${endpoint}" exists in code (${toPosix(path.relative(ROOT, rf))}) but is missing from docs/api-contract.md.`,
        `Document "${endpoint}" (request/response contract & auth requirements) in docs/api-contract.md.`,
      );
    }
  }
}

// 5. Đồng bộ ALL_FORTUNE_TYPES (BR-31) giữa shared -> domain -> prompts -> api-contract
const fortuneConstPath = path.join(ROOT, "src", "shared", "constants", "fortune.ts");
if (fs.existsSync(fortuneConstPath)) {
  const fortuneConst = fs.readFileSync(fortuneConstPath, "utf8");
  const match = fortuneConst.match(/ALL_FORTUNE_TYPES\s*=\s*\[([\s\S]*?)\]\s*as const/);
  if (match) {
    const fortuneTypes = [...match[1].matchAll(/["']([^"']+)["']/g)].map((m) => m[1]);
    const syncTargets = [
      { rel: "src/backend/domain/index.ts", role: "domain dispatcher" },
      { rel: "src/backend/ai/prompts/index.ts", role: "AI prompt task map" },
      { rel: "docs/api-contract.md", role: "API contract documentation" },
    ];
    for (const target of syncTargets) {
      const targetAbs = path.join(ROOT, target.rel);
      if (!fs.existsSync(targetAbs)) continue;
      const content = fs.readFileSync(targetAbs, "utf8");
      for (const ft of fortuneTypes) {
        if (!content.includes(ft)) {
          addIssue(
            "FORTUNE-TYPE-DRIFT",
            target.rel,
            `Fortune type "${ft}" declared in ALL_FORTUNE_TYPES is missing in ${target.role} (${target.rel}).`,
            `Add handling/documentation for "${ft}" in "${target.rel}" to satisfy BR-31.`,
          );
        }
      }
    }
  }
}

// 6. Đồng bộ biến môi trường trong `src/` với `.env.example`
const envExamplePath = path.join(ROOT, ".env.example");
if (fs.existsSync(envExamplePath)) {
  const envExample = fs.readFileSync(envExamplePath, "utf8");
  const declaredEnvKeys = new Set(
    envExample
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith("#") && line.includes("="))
      .map((line) => line.split("=")[0].trim()),
  );

  const srcFiles = walkFiles(path.join(ROOT, "src"), (f) => /\.(ts|tsx|js|jsx|mjs)$/.test(f));
  const seenMissing = new Set();
  for (const sf of srcFiles) {
    const content = fs.readFileSync(sf, "utf8");
    for (const m of content.matchAll(/\bprocess\.env\.([A-Z][A-Z0-9_]*)\b/g)) {
      const key = m[1];
      if (key === "NODE_ENV") continue;
      if (!declaredEnvKeys.has(key) && !seenMissing.has(key)) {
        seenMissing.add(key);
        addIssue(
          "ENV-EXAMPLE-DRIFT",
          ".env.example",
          `Environment variable "${key}" used in ${toPosix(path.relative(ROOT, sf))} is not listed in .env.example.`,
          `Add "${key}=" (without real secrets) to .env.example.`,
        );
      }
    }
  }
}

// 7. Kiểm tra mọi bảng trong supabase/migrations/*.sql đều bật Row Level Security (RLS)
const migrationFiles = walkFiles(path.join(ROOT, "supabase", "migrations"), (f) =>
  f.endsWith(".sql"),
);
if (migrationFiles.length > 0) {
  const combinedSql = migrationFiles.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const tables = [
    ...combinedSql.matchAll(/create\s+table\s+(?:if\s+not\s+exists\s+)?([a-zA-Z0-9_."]+)/gi),
  ].map((m) => m[1].replace(/"/g, "").toLowerCase());

  const rlsEnabled = new Set(
    [
      ...combinedSql.matchAll(
        /alter\s+table\s+(?:only\s+)?([a-zA-Z0-9_."]+)\s+enable\s+row\s+level\s+security/gi,
      ),
    ].map((m) => m[1].replace(/"/g, "").toLowerCase()),
  );

  for (const table of tables) {
    const bareName = table.includes(".") ? table.split(".").pop() : table;
    const hasRls = rlsEnabled.has(table) || rlsEnabled.has(`public.${bareName}`) || rlsEnabled.has(bareName);
    if (!hasRls) {
      addIssue(
        "SUPABASE-RLS-MISSING",
        "supabase/migrations/",
        `Table "${table}" is created without an \`enable row level security\` statement.`,
        `Add \`alter table ${table} enable row level security;\` and explicit RLS policies in supabase/migrations/.`,
      );
    }
  }
}

// 8. Kiểm tra kỷ luật Active vs Archive trong docs/
const allDocsMd = walkFiles(path.join(ROOT, "docs"), (f) => f.endsWith(".md"));
for (const abs of allDocsMd) {
  const rel = toPosix(path.relative(ROOT, abs));
  const raw = fs.readFileSync(abs, "utf8");
  const hasArchivedFrontmatter = /^---\r?\n[\s\S]*?\bstatus:\s*(archived|superseded)\b[\s\S]*?\r?\n---/.test(
    raw,
  );
  const inArchive = rel.startsWith("docs/archive/");

  if (inArchive && !hasArchivedFrontmatter) {
    addIssue(
      "DOCS-ARCHIVE-HEADER-MISSING",
      rel,
      `Archived document "${rel}" is missing YAML frontmatter with \`status: archived\` or \`status: superseded\`.`,
      `Add YAML frontmatter (\`status: archived\`, \`archived_at\`, \`superseded_by\`) at the top of "${rel}" per .agent/skills/doc-lifecycle/SKILL.md.`,
    );
  }
  if (!inArchive && hasArchivedFrontmatter) {
    addIssue(
      "DOCS-ARCHIVED-OUTSIDE-ARCHIVE",
      rel,
      `Document "${rel}" is marked archived/superseded but still lives outside docs/archive/.`,
      `Move "${rel}" into docs/archive/ and update docs/INDEX.md so AI agents do not read obsolete docs.`,
    );
  }
}

if (issues.length > 0) {
  console.error(`\n❌ Docs & Harness hygiene check failed (${issues.length} issue(s)):\n`);
  for (const issue of issues) {
    console.error(`  [${issue.id}] ${issue.file}`);
    console.error(`    Cause:       ${issue.detail}`);
    console.error(`    Remediation: ${issue.remediation}\n`);
  }
  process.exit(1);
}

console.log(
  `✅ Docs & Harness hygiene passed (${markdownFiles.length} markdown files, API contract, fortune types, .env.example, and Supabase RLS verified).`,
);
