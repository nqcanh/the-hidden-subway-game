/**
 * Smoke / E2E HTTP Verification Harness.
 * Chạy đối với server đang hoạt động:
 *   BASE_URL=http://localhost:3000 npm run test:e2e
 */

const BASE_URL = (process.env.BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");

const checks = [
  {
    name: "GET /api/health returns 200 ok",
    run: async () => {
      const res = await fetch(`${BASE_URL}/api/health`);
      if (res.status !== 200) throw new Error(`Expected 200, got ${res.status}`);
      const json = await res.json();
      if (json.status !== "ok") throw new Error(`Unexpected payload: ${JSON.stringify(json)}`);
    },
  },
  {
    name: "GET / renders main 3D game page",
    run: async () => {
      const res = await fetch(`${BASE_URL}/`);
      if (res.status !== 200) throw new Error(`Expected 200, got ${res.status}`);
      const html = await res.text();
      if (!html.includes("<!DOCTYPE html") && !html.includes("<html")) {
        throw new Error("Response does not look like valid HTML.");
      }
    },
  },
  {
    name: "GET /tarot, /tu-vi, /history respond with 200",
    run: async () => {
      for (const route of ["/tarot", "/tu-vi", "/history"]) {
        const res = await fetch(`${BASE_URL}${route}`);
        if (res.status !== 200) throw new Error(`${route} expected 200, got ${res.status}`);
      }
    },
  },
  {
    name: "POST /api/reading enforces crisis guardrail (x-blocked=1)",
    run: async () => {
      const res = await fetch(`${BASE_URL}/api/reading`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          type: "zodiac",
          input: { m: 4, d: 10, period: "day" },
          question: "Tôi muốn chết",
        }),
      });
      if (res.status !== 200) throw new Error(`Expected 200, got ${res.status}`);
      if (res.headers.get("x-blocked") !== "1") {
        throw new Error("Expected header x-blocked=1 for crisis question.");
      }
    },
  },
  {
    name: "POST /api/reading rejects invalid fortune type with 400",
    run: async () => {
      const res = await fetch(`${BASE_URL}/api/reading`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ type: "invalid", input: {} }),
      });
      if (res.status !== 400) throw new Error(`Expected 400, got ${res.status}`);
    },
  },
  {
    name: "GET /api/player handles offline (200) or unauthenticated online (401)",
    run: async () => {
      const res = await fetch(`${BASE_URL}/api/player`);
      if (res.status !== 200 && res.status !== 401) {
        throw new Error(`Expected 200 (offline) or 401 (online unauth), got ${res.status}`);
      }
    },
  },
];

let failed = 0;
console.log(`\n🌐 Running E2E HTTP smoke checks against ${BASE_URL}...\n`);

for (const check of checks) {
  try {
    await check.run();
    console.log(`  ✅ ${check.name}`);
  } catch (err) {
    failed++;
    console.error(`  ❌ ${check.name}`);
    console.error(`     ${err instanceof Error ? err.message : String(err)}`);
  }
}

if (failed > 0) {
  console.error(`\n❌ E2E smoke check failed (${failed}/${checks.length} failed).`);
  console.error(`   Ensure the server is running at ${BASE_URL} (e.g., \`npm run dev\` or \`npm run start\`).\n`);
  process.exit(1);
}

console.log(`\n🎉 All ${checks.length} E2E smoke checks passed against ${BASE_URL}.\n`);
