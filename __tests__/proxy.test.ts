import { describe, it, expect, vi } from "vitest";

// clerkMiddleware는 서버 환경 필요하므로 mock 처리
vi.mock("@clerk/nextjs/server", () => ({
  clerkMiddleware: vi.fn().mockImplementation((handler) => handler),
  createRouteMatcher: vi.fn().mockReturnValue(() => false),
}));

describe("Proxy 설정", () => {
  it("config.matcher가 정의되어 있다", async () => {
    const proxyModule = await import("../proxy");
    expect(proxyModule.config).toBeDefined();
    expect(proxyModule.config.matcher).toBeDefined();
    expect(Array.isArray(proxyModule.config.matcher)).toBe(true);
    expect(proxyModule.config.matcher.length).toBeGreaterThan(0);
  });
});

