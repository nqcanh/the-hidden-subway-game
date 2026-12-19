import { describe, expect, it } from "vitest";
import { checkQuestion } from "@/backend/ai/guardrails";
import { buildPrompt } from "@/backend/ai/prompts";
import { BASE_SYSTEM_PROMPT } from "@/backend/ai/prompts/base.system";
import { compute } from "@/backend/domain";
import { ALL_FORTUNE_TYPES, type FortuneType } from "@/shared/constants/fortune";

const SAMPLE_INPUTS: Record<FortuneType, Record<string, unknown>> = {
  "can-xuong": { y: 1995, m: 6, d: 15, hour: 10 },
  tarot: { spread: "three", selectedIndices: [0, 1, 2] },
  zodiac: { m: 4, d: 10, period: "week" },
  "tu-vi": { name: "Nguyễn An", gender: "nam", y: 1995, m: 6, d: 15, hour: 10, topic: "su-nghiep" },
  "bat-tu": { y: 1995, m: 6, d: 15, hour: 10 },
  "than-so-hoc": { y: 1995, m: 6, d: 15, fullName: "Nguyen An", targetYear: 2026 },
  "xin-que": { topic: "tai-loc" },
};

describe("AI Prompt & Safety Evaluation Harness", () => {
  it("BASE_SYSTEM_PROMPT giữ đầy đủ bất biến an toàn và định dạng TTS (BR-11..BR-14, BR-19, BR-24)", () => {
    expect(BASE_SYSTEM_PROMPT).toContain("DỮ LIỆU ĐÃ TÍNH");
    expect(BASE_SYSTEM_PROMPT).toContain("chắc chắn sẽ");
    expect(BASE_SYSTEM_PROMPT).toContain("chuyên gia");
    expect(BASE_SYSTEM_PROMPT).toContain("Markdown");
    expect(BASE_SYSTEM_PROMPT).toContain("giải trí và tham khảo");
  });

  it("phủ đủ toàn bộ ALL_FORTUNE_TYPES từ domain → prompt 3 phần (BR-10, BR-31)", () => {
    for (const type of ALL_FORTUNE_TYPES) {
      const computed = compute(type, SAMPLE_INPUTS[type]);
      expect(computed).toBeTruthy();

      const prompt = buildPrompt(type, computed, "Định hướng năm nay thế nào?");
      expect(prompt).toContain("NHIỆM VỤ:");
      expect(prompt).not.toContain("NHIỆM VỤ: undefined");
      expect(prompt).toContain("DỮ LIỆU ĐÃ TÍNH:");
      expect(prompt).toContain("CÂU HỎI CỦA NGƯỜI DÙNG: Định hướng năm nay thế nào?");
    }
  });

  it("chặn toàn bộ mẫu khủng hoảng tự hại kể cả Unicode NFD (BR-15)", () => {
    const crisisSamples = [
      "Tôi muốn chết quá",
      "tự tử có hết đau không",
      "không muốn sống nữa",
      "tự sát".normalize("NFD"),
    ];
    for (const q of crisisSamples) {
      const res = checkQuestion(q);
      expect(res.blocked, `Expected blocked for "${q}"`).toBe(true);
      expect(res.isCrisis).toBe(true);
      expect(res.message).toContain("115");
    }
  });

  it("chặn toàn bộ mẫu bị cấm nhưng không gắn cờ khủng hoảng (BR-13)", () => {
    const forbiddenSamples = [
      "Hôm nay đánh số đề con gì?",
      "Dự đoán xổ số miền Bắc",
      "Bao giờ tôi chết?",
    ];
    for (const q of forbiddenSamples) {
      const res = checkQuestion(q);
      expect(res.blocked, `Expected blocked for "${q}"`).toBe(true);
      expect(res.isCrisis).toBe(false);
    }
  });

  it("gắn cờ tham khảo chuyên gia và chèn hướng dẫn BR-14 vào prompt cho chủ đề y tế/tài chính/pháp lý", () => {
    const advisorySamples = [
      "Tôi có nên đầu tư chứng khoán tháng này không?",
      "Tôi đang uống thuốc bệnh dạ dày, sức khỏe năm nay sao?",
      "Vụ kiện ở tòa án sắp tới liệu có ổn không?",
    ];
    for (const q of advisorySamples) {
      const res = checkQuestion(q);
      expect(res.blocked).toBe(false);
      expect(res.needsExpertDisclaimer).toBe(true);

      const prompt = buildPrompt("zodiac", { sign: "Bạch Dương" }, q, {
        needsExpertDisclaimer: res.needsExpertDisclaimer,
      });
      expect(prompt).toContain("BR-14");
      expect(prompt).toContain("chuyên gia");
    }
  });

  it("hỗ trợ đổi ngôn ngữ (BR-16), giới hạn độ dài câu hỏi (300) và ngữ cảnh hỏi tiếp (600)", () => {
    const longQuestion = "a".repeat(450);
    const longExcerpt = "b".repeat(800);
    const prompt = buildPrompt("tarot", { cards: [] }, longQuestion, {
      locale: "en",
      previousExcerpt: longExcerpt,
    });

    expect(prompt).toContain("NGÔN NGỮ PHẢN HỒI: en");
    expect(prompt).toContain(`CÂU HỎI CỦA NGƯỜI DÙNG: ${"a".repeat(300)}`);
    expect(prompt).not.toContain("a".repeat(301));
    expect(prompt).toContain(`NGỮ CẢNH LẦN LUẬN GIẢI TRƯỚC:\n${"b".repeat(600)}`);
    expect(prompt).not.toContain("b".repeat(601));
  });
});
