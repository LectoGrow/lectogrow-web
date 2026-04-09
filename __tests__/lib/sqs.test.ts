import { describe, it, expect } from "vitest";
import { sqsClient } from "@/lib/sqs";

describe("SQS Stub 클라이언트", () => {
  it("클라이언트 객체가 존재한다", () => {
    expect(sqsClient).toBeDefined();
  });

  it("sendMessage가 stub 응답을 반환한다", async () => {
    const result = await sqsClient.sendMessage({
      lectureId: "test-id",
      audioFileUrl: "https://example.com/audio.mp3",
      slideFileUrl: "https://example.com/slide.pdf",
    });
    expect(result).toHaveProperty("messageId");
    expect(result.success).toBe(true);
  });
});

