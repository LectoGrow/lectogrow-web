// @vitest-environment node
import { describe, it, expect, vi } from "vitest";
import { GET, DELETE } from "@/app/api/lectures/[id]/route";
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
                id: "lecture-001",
                user_id: "stub-user-001",
                title: "자바 기초 1강",
                audio_file_url: "https://example.com/audio.mp3",
                slide_file_url: "https://example.com/slides.pdf",
                status: "processing",
                created_at: "2025-01-01T00:00:00Z",
                updated_at: "2025-01-01T00:00:00Z",
              },
              error: null,
            }),
          }),
        }),
      }),
      delete: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          eq: vi.fn().mockResolvedValue({ error: null }),
        }),
      }),
    }),
  },
}));

describe("GET /api/lectures/[id]", () => {
  it("존재하는 강의의 상세 정보를 반환한다", async () => {
    const request = new Request(apiUrl("/api/lectures/lecture-001"));
    const context = { params: Promise.resolve({ id: "lecture-001" }) };

    const response = await GET(request, context);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.data.id).toBe("lecture-001");
    expect(body.data.status).toBe("processing");
  });

  it("강의 제목이 응답에 포함된다", async () => {
    const request = new Request(apiUrl("/api/lectures/lecture-001"));
    const context = { params: Promise.resolve({ id: "lecture-001" }) };

    const response = await GET(request, context);
    const body = await response.json();

    expect(body.data.title).toBe("자바 기초 1강");
  });

  it("파일 URL이 응답에 포함된다", async () => {
    const request = new Request(apiUrl("/api/lectures/lecture-001"));
    const context = { params: Promise.resolve({ id: "lecture-001" }) };

    const response = await GET(request, context);
    const body = await response.json();

    expect(body.data.audioFileUrl).toBe("https://example.com/audio.mp3");
    expect(body.data.slideFileUrl).toBe("https://example.com/slides.pdf");
  });
});

describe("DELETE /api/lectures/[id]", () => {
  it("강의를 성공적으로 삭제하고 200을 반환한다", async () => {
    const request = new Request(apiUrl("/api/lectures/lecture-001"), {
      method: "DELETE",
    });
    const context = { params: Promise.resolve({ id: "lecture-001" }) };

    const response = await DELETE(request, context);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
  });
});

