import { describe, it, expect, vi } from "vitest";

// SQS_QUEUE_URL은 vitest.config.mts env 설정으로 테스트 실행 전에 주입된다

vi.mock("@aws-sdk/client-sqs", () => ({
  SQSClient: vi.fn().mockImplementation(function () {
    return {
      send: vi.fn().mockResolvedValue({ MessageId: "test-msg-123" }),
    };
  }),
  SendMessageCommand: vi.fn().mockImplementation(function (input: Record<string, unknown>) {
    return input;
  }),
}));

import { sqsClient } from "@/lib/sqs";

describe("SQS 클라이언트", () => {
  it("클라이언트 객체가 존재한다", () => {
    expect(sqsClient).toBeDefined();
  });

  it("메시지를 전송하고 결과를 반환한다", async () => {
    const result = await sqsClient.sendMessage({
      lectureId: "lecture-001",
      userId: "user-001",
      audioFileKey: "user-001/lecture-001/audio.mp4",
      slideFileKey: "user-001/lecture-001/original.pdf",
    });
    expect(result.success).toBe(true);
    expect(result.messageId).toBe("test-msg-123");
  });
});

