// @vitest-environment node
import { describe, it, expect, vi } from "vitest";
import { GET } from "@/app/api/lectures/[id]/files/route";
import { apiUrl } from "@/__tests__/helpers/constants";

vi.mock("@/lib/auth", () => ({
  requireAuth: vi.fn().mockResolvedValue("stub-user-001"),
}));

vi.mock("@/lib/supabase", () => ({
  supabaseClient: {
    from: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({
              data: {
                audio_file_url: "stub-user-001/lecture-001/audio.mp3",
                slide_file_url: "stub-user-001/lecture-001/original.pdf",
              },
              error: null,
            }),
          }),
        }),
      }),
    }),
    storage: {
      from: vi.fn().mockImplementation((bucket: string) => ({
        createSignedUrl: vi.fn().mockResolvedValue({
          data: {
            signedUrl: `https://signed.supabase.co/${bucket}/test-signed-url`,
          },
          error: null,
        }),
        list: vi.fn().mockResolvedValue({
          data: [
            { name: "slide_001.png" },
            { name: "slide_002.png" },
          ],
          error: null,
        }),
      })),
    },
  },
}));

describe("GET /api/lectures/[id]/files", () => {
  it("오디오, 슬라이드, 슬라이드 이미지의 signed URL을 반환한다", async () => {
    const request = new Request(apiUrl("/api/lectures/lecture-001/files"));
    const context = { params: Promise.resolve({ id: "lecture-001" }) };

    const response = await GET(request, context);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(typeof body.data.audioUrl).toBe("string");
    expect(typeof body.data.slideUrl).toBe("string");
    expect(Array.isArray(body.data.slideImages)).toBe(true);
    expect(body.data.slideImages).toHaveLength(2);
  });

  it("강의를 찾을 수 없으면 404를 반환한다", async () => {
    // auth 에러로 500 경로를 검증하는 대신,
    // 별도 vi.mock 패턴 없이 supabase가 null data를 반환하는 케이스를 검증한다.
    // supabase mock이 data: null, error를 반환하도록 전역 mock을 임시 오버라이드한다.
    const { supabaseClient } = await import("@/lib/supabase");
    const originalFrom = supabaseClient.from;

    supabaseClient.from = vi.fn().mockReturnValueOnce({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({ data: null, error: { message: "not found" } }),
          }),
        }),
      }),
    }) as typeof supabaseClient.from;

    const request = new Request(apiUrl("/api/lectures/nonexistent/files"));
    const context = { params: Promise.resolve({ id: "nonexistent" }) };

    const response = await GET(request, context);
    const body = await response.json();

    // 복원
    supabaseClient.from = originalFrom;

    expect(response.status).toBe(404);
    expect(body.success).toBe(false);
  });
});



