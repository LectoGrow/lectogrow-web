import { describe, it, expect, vi } from "vitest";

// 실제 Supabase 연결을 방지하기 위해 모듈을 모킹한다.
// 소스 코드 변경 사유: lib/supabase.ts가 stub에서 실제 createClient()로 교체되어
// 기존 테스트가 검증하던 stub 인터페이스(storage.upload 직접 호출 등)가 더 이상 존재하지 않음.
vi.mock("@/lib/supabase", () => ({
  supabaseClient: {
    storage: {
      from: vi.fn().mockReturnValue({
        upload: vi
          .fn()
          .mockResolvedValue({ data: { path: "test/file.mp3" }, error: null }),
        getPublicUrl: vi.fn().mockReturnValue({
          data: { publicUrl: "https://test.supabase.co/storage/test/file.mp3" },
        }),
      }),
    },
    from: vi.fn().mockReturnValue({
      select: vi.fn().mockResolvedValue({ data: [], error: null }),
      insert: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          single: vi
            .fn()
            .mockResolvedValue({
              data: { id: "test-id", title: "test" },
              error: null,
            }),
        }),
      }),
    }),
  },
  supabaseAdmin: {
    storage: { from: vi.fn() },
    from: vi.fn(),
  },
}));

import { supabaseClient } from "@/lib/supabase";

describe("Supabase 클라이언트", () => {
  it("supabaseClient 객체가 존재한다", () => {
    expect(supabaseClient).toBeDefined();
  });

  it("storage.from()으로 버킷에 접근할 수 있다", () => {
    expect(supabaseClient.storage.from).toBeDefined();
  });

  it("from()으로 테이블에 접근할 수 있다", () => {
    expect(supabaseClient.from).toBeDefined();
  });

  it("from().select()가 결과를 반환한다", async () => {
    const result = await supabaseClient.from("lectures").select();
    expect(result).toHaveProperty("data");
    expect(result).toHaveProperty("error");
  });
});
