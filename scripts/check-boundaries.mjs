import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, "src");

let ts = null;
try {
  ts = await import("typescript");
} catch {
  // Cho phép chạy độc lập trước `npm ci` bằng bộ phân tích fallback.
}

const SOURCE_EXT = /\.(ts|tsx|js|jsx|mjs|cjs)$/;
const SERVER_ONLY_SECRETS = new Set(["GEMINI_API_KEY", "SUPABASE_SERVICE_ROLE_KEY"]);

function toPosix(p) {
  return p.split(path.sep).join("/");
}

function walkFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkFiles(full));
    } else if (SOURCE_EXT.test(entry.name)) {
      files.push(full);
    }
  }
  return files;
}

function getLineNumber(content, index) {
  let line = 1;
  for (let i = 0; i < index; i++) {
    if (content.charCodeAt(i) === 10) line++;
  }
  return line;
}

/**
 * Trích xuất imports, lời gọi fetch(), và truy cập process.env.<KEY>
 * bằng TypeScript AST (chính xác, không bị nhiễu bởi comment/string),
 * hoặc fallback regex nếu chưa cài node_modules.
 */
function analyzeFile(filePath, content) {
  const imports = [];
  const envAccesses = [];
  const fetchCalls = [];

  if (ts) {
    const scriptKind = filePath.endsWith(".tsx")
      ? ts.ScriptKind.TSX
      : filePath.endsWith(".jsx")
        ? ts.ScriptKind.JSX
        : filePath.endsWith(".ts")
          ? ts.ScriptKind.TS
          : ts.ScriptKind.JS;

    const sf = ts.createSourceFile(filePath, content, ts.ScriptTarget.Latest, true, scriptKind);
    const lineOf = (node) => sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;

    function visit(node) {
      // Static import / re-export
      if (
        (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
        node.moduleSpecifier &&
        ts.isStringLiteral(node.moduleSpecifier)
      ) {
        imports.push({
          specifier: node.moduleSpecifier.text,
          line: lineOf(node),
          typeOnly:
            (ts.isImportDeclaration(node) && Boolean(node.importClause?.isTypeOnly)) ||
            (ts.isExportDeclaration(node) && Boolean(node.isTypeOnly)),
        });
      }

      // Dynamic import("...") / require("...")
      if (ts.isCallExpression(node) && node.arguments.length > 0) {
        const arg0 = node.arguments[0];
        if (
          (node.expression.kind === ts.SyntaxKind.ImportKeyword ||
            (ts.isIdentifier(node.expression) && node.expression.text === "require")) &&
          ts.isStringLiteral(arg0)
        ) {
          imports.push({
            specifier: arg0.text,
            line: lineOf(node),
            typeOnly: false,
          });
        }

        // fetch(...) or globalThis.fetch(...)
        if (
          (ts.isIdentifier(node.expression) && node.expression.text === "fetch") ||
          (ts.isPropertyAccessExpression(node.expression) &&
            node.expression.name.text === "fetch" &&
            ts.isIdentifier(node.expression.expression) &&
            ["globalThis", "window", "self"].includes(node.expression.expression.text))
        ) {
          fetchCalls.push({ line: lineOf(node) });
        }
      }

      // process.env.KEY or process.env["KEY"] or bare process.env
      if (ts.isPropertyAccessExpression(node)) {
        const expr = node.expression;
        if (
          ts.isPropertyAccessExpression(expr) &&
          ts.isIdentifier(expr.expression) &&
          expr.expression.text === "process" &&
          expr.name.text === "env"
        ) {
          envAccesses.push({ key: node.name.text, line: lineOf(node) });
        } else if (
          ts.isIdentifier(expr) &&
          expr.text === "process" &&
          node.name.text === "env" &&
          !ts.isPropertyAccessExpression(node.parent) &&
          !ts.isElementAccessExpression(node.parent)
        ) {
          envAccesses.push({ key: "*", line: lineOf(node) });
        }
      } else if (ts.isElementAccessExpression(node)) {
        const expr = node.expression;
        if (
          ts.isPropertyAccessExpression(expr) &&
          ts.isIdentifier(expr.expression) &&
          expr.expression.text === "process" &&
          expr.name.text === "env"
        ) {
          const key =
            node.argumentExpression && ts.isStringLiteral(node.argumentExpression)
              ? node.argumentExpression.text
              : "*";
          envAccesses.push({ key, line: lineOf(node) });
        }
      }

      ts.forEachChild(node, visit);
    }

    visit(sf);
    return { imports, envAccesses, fetchCalls };
  }

  // Fallback regex (khi chạy trước npm ci)
  const importRe = /(?:from|import|require)\s*\(?\s*["']([^"']+)["']/g;
  for (const m of content.matchAll(importRe)) {
    imports.push({ specifier: m[1], line: getLineNumber(content, m.index ?? 0), typeOnly: false });
  }
  const envRe = /\bprocess\.env(?:\.([A-Za-z0-9_]+)|\[["']([^"']+)["']\])?/g;
  for (const m of content.matchAll(envRe)) {
    envAccesses.push({ key: m[1] || m[2] || "*", line: getLineNumber(content, m.index ?? 0) });
  }
  const fetchRe = /\bfetch\s*\(/g;
  for (const m of content.matchAll(fetchRe)) {
    fetchCalls.push({ line: getLineNumber(content, m.index ?? 0) });
  }
  return { imports, envAccesses, fetchCalls };
}

const IMPORT_RULES = [
  {
    id: "FE-NO-BACKEND",
    description: "Frontend must not import Backend or Gemini SDK",
    matchFile: (rel) => rel.startsWith("src/frontend/"),
    forbidden: [/^@\/backend(?:\/|$)/, /^\.\.?\/.*backend(?:\/|$)/, /^@google\/genai(?:\/|$)/],
    remediation:
      "Move shared DTOs/constants to `src/shared/` or call backend endpoints via `src/frontend/services/api-client.ts`.",
  },
  {
    id: "GAME-ENGINE-PURE",
    description: "3D Game Engine (`src/frontend/game/`) must stay decoupled from React & Next UI",
    matchFile: (rel) => rel.startsWith("src/frontend/game/"),
    forbidden: [
      /^react(?:\/|$)/,
      /^react-dom(?:\/|$)/,
      /^next(?:\/|$)/,
      /^@\/frontend\/components(?:\/|$)/,
      /^\.\.?\/.*components(?:\/|$)/,
    ],
    remediation:
      "Keep `src/frontend/game/` pure Three.js + TypeScript. Pass callbacks/events to React UI in `src/frontend/components/game/`.",
  },
  {
    id: "BE-NO-FRONTEND",
    description: "Backend must not import Frontend, React, or Three.js",
    matchFile: (rel) => rel.startsWith("src/backend/"),
    forbidden: [
      /^@\/frontend(?:\/|$)/,
      /^\.\.?\/.*frontend(?:\/|$)/,
      /^react(?:\/|$)/,
      /^react-dom(?:\/|$)/,
      /^three(?:\/|$)/,
    ],
    remediation:
      "Move shared types/constants to `src/shared/` and keep `src/backend/` free of browser/UI libraries.",
  },
  {
    id: "DOMAIN-PURE",
    description: "Backend domain (`src/backend/domain/`) must stay pure (no AI, Supabase, Next, or lib)",
    matchFile: (rel) => rel.startsWith("src/backend/domain/"),
    forbidden: [
      /^@\/backend\/ai(?:\/|$)/,
      /^@\/backend\/lib(?:\/|$)/,
      /^\.\.?\/(?:.*\/)?ai(?:\/|$)/,
      /^\.\.?\/(?:.*\/)?lib(?:\/|$)/,
      /^@google\/genai(?:\/|$)/,
      /^@supabase\/supabase-js(?:\/|$)/,
      /^next(?:\/|$)/,
    ],
    remediation:
      "Keep `src/backend/domain/` deterministic and side-effect-free; orchestrate AI/DB/IO inside `src/backend/services/`.",
  },
  {
    id: "SHARED-PURE",
    description: "Shared contracts (`src/shared/`) must stay framework-agnostic",
    matchFile: (rel) => rel.startsWith("src/shared/"),
    forbidden: [
      /^@\/frontend(?:\/|$)/,
      /^@\/backend(?:\/|$)/,
      /^next(?:\/|$)/,
      /^react(?:\/|$)/,
      /^react-dom(?:\/|$)/,
      /^three(?:\/|$)/,
      /^@google\/genai(?:\/|$)/,
      /^@supabase\/supabase-js(?:\/|$)/,
    ],
    remediation: "Keep `src/shared/` pure TypeScript types and constants with zero FE/BE/framework imports.",
  },
  {
    id: "APP-UI-NO-BACKEND",
    description: "App Router UI pages/layouts must not import Backend directly",
    matchFile: (rel) => rel.startsWith("src/app/") && !rel.startsWith("src/app/api/"),
    forbidden: [/^@\/backend(?:\/|$)/, /^\.\.?\/.*backend(?:\/|$)/],
    remediation: "Render UI components from `@/frontend/pages` and fetch server data through `/api/*`.",
  },
  {
    id: "API-THIN-HANDLER",
    description: "App API Route Handlers must stay thin (no Frontend, React, Three, Domain, or AI direct imports)",
    matchFile: (rel) => rel.startsWith("src/app/api/"),
    forbidden: [
      /^@\/frontend(?:\/|$)/,
      /^react(?:\/|$)/,
      /^react-dom(?:\/|$)/,
      /^three(?:\/|$)/,
      /^@\/backend\/domain(?:\/|$)/,
      /^@\/backend\/ai(?:\/|$)/,
    ],
    remediation:
      "Delegate domain computation and AI orchestration to `src/backend/services/`; keep `src/app/api/*` focused on HTTP parsing and auth.",
  },
];

const violations = [];
const allFiles = walkFiles(SRC_DIR);

for (const file of allFiles) {
  const rel = toPosix(path.relative(ROOT, file));
  const content = fs.readFileSync(file, "utf8");
  const { imports, envAccesses, fetchCalls } = analyzeFile(file, content);

  // 1. Import boundary rules
  for (const rule of IMPORT_RULES) {
    if (!rule.matchFile(rel)) continue;
    for (const imp of imports) {
      if (rule.forbidden.some((re) => re.test(imp.specifier))) {
        violations.push({
          id: rule.id,
          file: rel,
          line: imp.line,
          detail: `${rule.description} — forbidden import "${imp.specifier}"`,
          remediation: rule.remediation,
        });
      }
    }
  }

  // 2. Domain must not call fetch() or read process.env
  if (rel.startsWith("src/backend/domain/")) {
    for (const call of fetchCalls) {
      violations.push({
        id: "DOMAIN-PURE",
        file: rel,
        line: call.line,
        detail: "Backend domain must not perform network I/O (`fetch()`).",
        remediation: "Move HTTP/network calls into `src/backend/services/` or `src/backend/lib/`.",
      });
    }
    for (const env of envAccesses) {
      violations.push({
        id: "DOMAIN-PURE",
        file: rel,
        line: env.line,
        detail: `Backend domain must not read \`process.env.${env.key}\`.`,
        remediation: "Pass configuration values as function parameters from `src/backend/services/`.",
      });
    }
  }

  // 3. Frontend must never access server-only env vars
  if (rel.startsWith("src/frontend/")) {
    for (const env of envAccesses) {
      const allowed = env.key.startsWith("NEXT_PUBLIC_") || env.key === "NODE_ENV";
      if (!allowed) {
        violations.push({
          id: "FE-NO-SERVER-ENV",
          file: rel,
          line: env.line,
          detail: `Frontend accessed non-public env variable \`process.env.${env.key}\`.`,
          remediation:
            "Never expose server secrets to client code (BR-18). Only `NEXT_PUBLIC_*` and `NODE_ENV` are permitted in `src/frontend/`.",
        });
      }
    }
  }

  // 4. Server secrets must only be read inside src/backend/lib/
  if (!rel.startsWith("src/backend/lib/")) {
    for (const env of envAccesses) {
      if (SERVER_ONLY_SECRETS.has(env.key)) {
        violations.push({
          id: "SECRETS-ONLY-IN-BACKEND-LIB",
          file: rel,
          line: env.line,
          detail: `Server secret \`process.env.${env.key}\` accessed outside \`src/backend/lib/\`.`,
          remediation:
            "Read `GEMINI_API_KEY` via `getServerEnv()` (`src/backend/lib/env.ts`) and `SUPABASE_SERVICE_ROLE_KEY` via `src/backend/lib/supabase.ts`.",
        });
      }
    }
  }
}

if (violations.length > 0) {
  console.error(`\n❌ Architecture boundary check failed (${violations.length} violation(s)):\n`);
  for (const v of violations) {
    console.error(`  [${v.id}] ${v.file}:${v.line}`);
    console.error(`    Cause:       ${v.detail}`);
    console.error(`    Remediation: ${v.remediation}\n`);
  }
  process.exit(1);
}

console.log(
  `✅ Architecture boundaries passed (${allFiles.length} source files checked via ${ts ? "TypeScript AST" : "regex fallback"}).`,
);
