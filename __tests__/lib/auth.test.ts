import { describe, it, expect, vi } from "vitest";

vi.mock("@clerk/nextjs/server", () => ({
  auth: vi.fn().mockResolvedValue({ userId: "clerk-user-001" }),
}));

import { getCurrentUserId, requireAuth } from "@/lib/auth";

describe("Auth 유틸 (Clerk)", () => {
  it("Clerk에서 사용자 ID를 반환한다", async () => {
    const userId = await getCurrentUserId();
    expect(userId).toBe("clerk-user-001");
  });

  it("requireAuth도 동일한 userId를 반환한다", async () => {
    const userId = await requireAuth();
    expect(userId).toBe("clerk-user-001");
  });

  it("userId가 없으면 Unauthorized 에러를 던진다", async () => {
    const { auth } = await import("@clerk/nextjs/server");
    vi.mocked(auth).mockResolvedValueOnce({ userId: null } as never);
    await expect(getCurrentUserId()).rejects.toThrow("Unauthorized");
  });
});
