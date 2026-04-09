import { describe, it, expect } from "vitest";
import { getCurrentUserId } from "@/lib/auth";

describe("Auth Stub 유틸", () => {
  it("stub 사용자 ID를 반환한다", async () => {
    const userId = await getCurrentUserId();
    expect(typeof userId).toBe("string");
    expect(userId.length).toBeGreaterThan(0);
  });
});

