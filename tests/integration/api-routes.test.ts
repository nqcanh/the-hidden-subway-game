import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

vi.mock("@/backend/ai/gemini-client", () => ({
  streamGemini: vi.fn(async function* () {
    yield "Lời luận giải thử nghiệm an toàn. ";
    yield "Nội dung mang tính giải trí và tham khảo.";
  }),
}));

import { streamGemini } from "@/backend/ai/gemini-client";
import { STREAM_ERROR_PREFIX } from "@/backend/services/reading.service";
import { POST as postEconomy } from "@/app/api/economy/route";
import { GET as getHealth } from "@/app/api/health/route";
import { GET as getPlayer, PATCH as patchPlayer } from "@/app/api/player/route";
import { POST as postReading } from "@/app/api/reading/route";
import { POST as postTts } from "@/app/api/tts/route";

const mockedStreamGemini = vi.mocked(streamGemini);

const ORIGINAL_ENV = {
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
};

function restoreSupabaseEnv() {
  for (const [k, v] of Object.entries(ORIGINAL_ENV)) {
    if (v === undefined) {
      delete process.env[k];
    } else {
      process.env[k] = v;
    }
  }
}

afterEach(() => {
  restoreSupabaseEnv();
  vi.clearAllMocks();
});

describe("API Route Integration Contracts", () => {
  describe("GET /api/health", () => {
    it("trả về 200 kèm status ok và timestamp ISO", async () => {
      const res = await getHealth();
      expect(res.status).toBe(200);
      const data = (await res.json()) as { status: string; timestamp: string };
      expect(data.status).toBe("ok");
      expect(Number.isNaN(Date.parse(data.timestamp))).toBe(false);
    });
  });

  describe("POST /api/tts", () => {
    it("trả 400 nếu payload không phải JSON hợp lệ", async () => {
      const req = new NextRequest("http://localhost/api/tts", {
        method: "POST",
        body: "{bad-json",
      });
      const res = await postTts(req);
      expect(res.status).toBe(400);
    });

    it("trả 501 JSON khi server Gemini TTS chưa bật", async () => {
      const req = new NextRequest("http://localhost/api/tts", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text: "Xin chào" }),
      });
      const res = await postTts(req);
      expect(res.status).toBe(501);
      const data = (await res.json()) as { error: string };
      expect(data.error).toContain("Web Speech API");
    });
  });

  describe("POST /api/reading", () => {
    it("trả 400 với JSON lỗi hoặc loại bói không hợp lệ", async () => {
      const badJsonReq = new NextRequest("http://localhost/api/reading", {
        method: "POST",
        headers: { "x-forwarded-for": "10.0.0.1" },
        body: "not-json",
      });
      expect((await postReading(badJsonReq)).status).toBe(400);

      const badTypeReq = new NextRequest("http://localhost/api/reading", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "10.0.0.2" },
        body: JSON.stringify({ type: "unknown-type", input: {} }),
      });
      expect((await postReading(badTypeReq)).status).toBe(400);
    });

    it("trả 400 khi dữ liệu domain không hợp lệ (ngày 31/02)", async () => {
      const req = new NextRequest("http://localhost/api/reading", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "10.0.0.3" },
        body: JSON.stringify({ type: "can-xuong", input: { y: 1995, m: 2, d: 31, hour: 10 } }),
      });
      const res = await postReading(req);
      expect(res.status).toBe(400);
      expect(mockedStreamGemini).not.toHaveBeenCalled();
    });

    it("chặn câu hỏi khủng hoảng (BR-15) bằng header x-blocked=1 và không gọi Gemini", async () => {
      const req = new NextRequest("http://localhost/api/reading", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "10.0.0.4" },
        body: JSON.stringify({
          type: "zodiac",
          input: { m: 4, d: 10, period: "day" },
          question: "Tôi muốn chết",
        }),
      });
      const res = await postReading(req);
      expect(res.status).toBe(200);
      expect(res.headers.get("x-blocked")).toBe("1");
      expect(await res.text()).toContain("115");
      expect(mockedStreamGemini).not.toHaveBeenCalled();
    });

    it("stream phản hồi kèm header x-computed hợp lệ cho yêu cầu hợp lệ (BR-05)", async () => {
      const req = new NextRequest("http://localhost/api/reading", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "10.0.0.5" },
        body: JSON.stringify({
          type: "zodiac",
          input: { m: 4, d: 10, period: "week" },
          question: "Công việc tuần này thế nào?",
        }),
      });
      const res = await postReading(req);
      expect(res.status).toBe(200);
      expect(res.headers.get("content-type")).toContain("text/plain");

      const encodedComputed = res.headers.get("x-computed");
      expect(encodedComputed).toBeTruthy();
      const computed = JSON.parse(decodeURIComponent(encodedComputed!)) as { sign?: string };
      expect(computed.sign).toBe("Bạch Dương");

      const text = await res.text();
      expect(text).toContain("Lời luận giải thử nghiệm an toàn");
      expect(mockedStreamGemini).toHaveBeenCalledTimes(1);
    });

    it("trả thông báo lỗi thân thiện STREAM_ERROR_PREFIX khi Gemini thất bại (BR-17)", async () => {
      mockedStreamGemini.mockImplementationOnce(async function* () {
        throw new Error("Simulated Gemini outage");
      });

      const req = new NextRequest("http://localhost/api/reading", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "10.0.0.6" },
        body: JSON.stringify({ type: "xin-que", input: { topic: "su-nghiep" } }),
      });
      const res = await postReading(req);
      expect(res.status).toBe(200);
      const body = await res.text();
      expect(body.startsWith(STREAM_ERROR_PREFIX)).toBe(true);
      expect(body).not.toContain("Simulated Gemini outage");
    });
  });

  describe("/api/player & /api/economy (Offline fallback & Auth)", () => {
    it("trả { offline: true } khi chưa cấu hình Supabase (BR-27)", async () => {
      delete process.env.NEXT_PUBLIC_SUPABASE_URL;
      delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      delete process.env.SUPABASE_SERVICE_ROLE_KEY;

      const resGet = await getPlayer(new Request("http://localhost/api/player"));
      expect(resGet.status).toBe(200);
      expect(await resGet.json()).toEqual({ offline: true });

      const resPatch = await patchPlayer(
        new Request("http://localhost/api/player", {
          method: "PATCH",
          body: JSON.stringify({ display_name: "An" }),
        }),
      );
      expect(resPatch.status).toBe(200);
      expect(await resPatch.json()).toEqual({ offline: true });

      const resEco = await postEconomy(
        new Request("http://localhost/api/economy", {
          method: "POST",
          body: JSON.stringify({ action: "job", jobId: "delivery" }),
        }),
      );
      expect(resEco.status).toBe(200);
      expect(await resEco.json()).toEqual({ offline: true });
    });

    it("trả 401 khi đã cấu hình Supabase nhưng thiếu Authorization Bearer token (BR-28)", async () => {
      process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-key";
      process.env.SUPABASE_SERVICE_ROLE_KEY = "service-role-key";

      const resGet = await getPlayer(new Request("http://localhost/api/player"));
      expect(resGet.status).toBe(401);

      const resEco = await postEconomy(
        new Request("http://localhost/api/economy", {
          method: "POST",
          body: JSON.stringify({ action: "buy", itemId: "item-subway-cap" }),
        }),
      );
      expect(resEco.status).toBe(401);
    });
  });
});
