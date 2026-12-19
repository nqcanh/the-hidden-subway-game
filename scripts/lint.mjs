import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const ROOT = process.cwd();
const SCAN_DIRS = [path.join(ROOT, "src"), path.join(ROOT, "tests")];
const SOURCE_EXT = /\.(ts|tsx)$/;

function toPosix(p) {
  return p.split(path.sep).join("/");
}

function walkFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else if (SOURCE_EXT.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

const violations = [];
const files = SCAN_DIRS.flatMap(walkFiles);

for (const file of files) {
  const rel = toPosix(path.relative(ROOT, file));
  const content = fs.readFileSync(file, "utf8");
  const scriptKind = file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const sf = ts.createSourceFile(file, content, ts.ScriptTarget.Latest, true, scriptKind);
  const lineOfPos = (pos) => sf.getLineAndCharacterOfPosition(pos).line + 1;

  // 1. Cấm @ts-ignore và @ts-nocheck trong comment
  const tsDirectiveRe = /@ts-(ignore|nocheck)\b/g;
  for (const m of content.matchAll(tsDirectiveRe)) {
    violations.push({
      id: "NO-TS-SUPPRESS",
      file: rel,
      line: lineOfPos(m.index ?? 0),
      detail: `Disallowed TypeScript suppression "${m[0]}".`,
      remediation: "Fix the underlying type error instead of suppressing the TypeScript compiler.",
    });
  }

  function visit(node) {
    // 2. Cấm debugger statement
    if (node.kind === ts.SyntaxKind.DebuggerStatement) {
      violations.push({
        id: "NO-DEBUGGER",
        file: rel,
        line: lineOfPos(node.getStart(sf)),
        detail: "Unexpected `debugger` statement.",
        remediation: "Remove the `debugger` statement before committing.",
      });
    }

    // 3. Cấm eval() và new Function()
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === "eval") {
      violations.push({
        id: "NO-UNSAFE-EVAL",
        file: rel,
        line: lineOfPos(node.getStart(sf)),
        detail: "Disallowed `eval()` call.",
        remediation: "Replace dynamic evaluation with explicit TypeScript logic.",
      });
    }
    if (ts.isNewExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === "Function") {
      violations.push({
        id: "NO-UNSAFE-EVAL",
        file: rel,
        line: lineOfPos(node.getStart(sf)),
        detail: "Disallowed `new Function()` constructor.",
        remediation: "Replace dynamic function construction with static functions.",
      });
    }

    // 4. Cấm dangerouslySetInnerHTML
    if (ts.isJsxAttribute(node) && ts.isIdentifier(node.name) && node.name.text === "dangerouslySetInnerHTML") {
      violations.push({
        id: "NO-DANGEROUS-HTML",
        file: rel,
        line: lineOfPos(node.getStart(sf)),
        detail: "Disallowed `dangerouslySetInnerHTML` attribute (XSS risk).",
        remediation: "Render structured JSX elements instead of injecting raw HTML.",
      });
    }

    // 5. Cấm console.log trong src/ (giữ sạch log & bảo vệ BR-22)
    if (
      rel.startsWith("src/") &&
      ts.isCallExpression(node) &&
      ts.isPropertyAccessExpression(node.expression) &&
      ts.isIdentifier(node.expression.expression) &&
      node.expression.expression.text === "console" &&
      node.expression.name.text === "log"
    ) {
      violations.push({
        id: "NO-CONSOLE-LOG",
        file: rel,
        line: lineOfPos(node.getStart(sf)),
        detail: "Disallowed `console.log()` in production source (`src/`).",
        remediation:
          "Remove stray debug logging or use `console.warn`/`console.error` without raw user PII (BR-22).",
      });
    }

    // 6. Cấm explicit `any` trong domain/ và shared/
    if (
      (rel.startsWith("src/backend/domain/") || rel.startsWith("src/shared/")) &&
      node.kind === ts.SyntaxKind.AnyKeyword
    ) {
      violations.push({
        id: "NO-EXPLICIT-ANY",
        file: rel,
        line: lineOfPos(node.getStart(sf)),
        detail: "Explicit `any` type is forbidden in `src/backend/domain/` and `src/shared/`.",
        remediation: "Use `unknown`, generics, or explicit TypeScript interfaces.",
      });
    }

    // 7. Cấm catch block rỗng không có lời giải thích trong src/
    if (rel.startsWith("src/") && ts.isCatchClause(node) && node.block.statements.length === 0) {
      const blockText = content.slice(node.block.getStart(sf), node.block.getEnd());
      const hasComment = /\/\/|\/\*/.test(blockText);
      if (!hasComment) {
        violations.push({
          id: "NO-SILENT-CATCH",
          file: rel,
          line: lineOfPos(node.getStart(sf)),
          detail: "Empty `catch` block silently swallows errors without explanation.",
          remediation:
            "Handle or surface the error, or add a brief inline comment explaining why ignoring it is safe.",
        });
      }
    }

    ts.forEachChild(node, visit);
  }

  visit(sf);
}

if (violations.length > 0) {
  console.error(`\n❌ Static code hygiene lint failed (${violations.length} violation(s)):\n`);
  for (const v of violations) {
    console.error(`  [${v.id}] ${v.file}:${v.line}`);
    console.error(`    Cause:       ${v.detail}`);
    console.error(`    Remediation: ${v.remediation}\n`);
  }
  process.exit(1);
}

console.log(`✅ Static code hygiene lint passed (${files.length} TypeScript files checked via AST).`);
