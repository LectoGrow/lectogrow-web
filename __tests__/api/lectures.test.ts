// @vitest-environment node
import { describe, it, expect, vi } from "vitest";
import { POST, GET } from "@/app/api/lectures/route";
import { apiUrl } from "@/__tests__/helpers/constants";

// stub 모듈 mock
vi.mock("@/lib/auth", () => ({
  requireAuth: vi.fn().mockResolvedValue("stub-user-001"),
}));

// mock 구조 변경 사유: lib/supabase.ts가 stub에서 실제 createClient()로 교체되어
// storage.from("bucket").upload() 체이닝, from().insert().select().single() 체이닝,
// from().select().eq().order() 체이닝 등 호출 패턴이 변경됨.
// insert()는 입력 데이터를 반영하여 반환 (실제 Supabase 동작과 동일).
vi.mock("@/lib/supabase", () => ({
  supabaseClient: {
    storage: {
      from: vi.fn().mockReturnValue({
        upload: vi
          .fn()
          .mockResolvedValue({ data: { path: "user-001/lecture-001/audio.mp4" }, error: null }),
      }),
    },
    from: vi.fn().mockReturnValue({
      insert: vi.fn().mockImplementation((insertData: Record<string, unknown>) => ({
        select: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({
            data: {
              id: "lecture-001",
              user_id: insertData.user_id ?? "stub-user-001",
              title: insertData.title ?? "테스트 강의",
              audio_file_url: insertData.audio_file_url ?? null,
              slide_file_url: insertData.slide_file_url ?? null,
              status: insertData.status ?? "uploaded",
              created_at: "2025-01-01T00:00:00Z",
              updated_at: "2025-01-01T00:00:00Z",
            },
            error: null,
          }),
        }),
      })),
      update: vi.fn().mockImplementation((updateData: Record<string, unknown>) => ({
        eq: vi.fn().mockReturnValue({
          select: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({
              data: {
                id: "lecture-001",
                user_id: "stub-user-001",
                title: "테스트 강의",
                audio_file_url: updateData.audio_file_url ?? null,
                slide_file_url: updateData.slide_file_url ?? null,
                status: "uploaded",
                created_at: "2025-01-01T00:00:00Z",
                updated_at: "2025-01-01T00:00:00Z",
              },
              error: null,
            }),
          }),
        }),
      })),
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          order: vi.fn().mockResolvedValue({
            data: [],
            error: null,
          }),
        }),
      }),
    }),
  },
}));

vi.mock("@/lib/sqs", () => ({
  sqsClient: {
    sendMessage: vi.fn().mockResolvedValue({
      success: true,
      messageId: "msg-001",
    }),
  },
}));

describe("POST /api/lectures", () => {
  it("유효한 요청 시 201을 반환한다", async () => {
    const formData = new FormData();
    formData.append("title", "자바 기초 1강");
    formData.append(
      "audioFile",
      new Blob(["audio"], { type: "audio/mpeg" }),
      "lecture.mp3"
    );
    formData.append(
      "slideFile",
      new Blob(["slide"], { type: "application/pdf" }),
      "slides.pdf"
    );

    const request = new Request(apiUrl("/api/lectures"), {
      method: "POST",
      body: formData,
    });

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.success).toBe(true);
    expect(body.data).toHaveProperty("id");
  });

  it("제목이 없으면 400을 반환한다", async () => {
    const formData = new FormData();
    formData.append(
      "audioFile",
      new Blob(["audio"], { type: "audio/mpeg" }),
      "lecture.mp3"
    );
    formData.append(
      "slideFile",
      new Blob(["slide"], { type: "application/pdf" }),
      "slides.pdf"
    );

    const request = new Request(apiUrl("/api/lectures"), {
      method: "POST",
      body: formData,
    });

    const response = await POST(request);
    expect(response.status).toBe(400);
  });

  it("오디오 파일만 있어도 201을 반환한다", async () => {
    const formData = new FormData();
    formData.append("title", "자바 기초 1강");
    formData.append(
      "audioFile",
      new Blob(["audio"], { type: "audio/mpeg" }),
      "lecture.mp3"
    );

    const request = new Request(apiUrl("/api/lectures"), {
      method: "POST",
      body: formData,
    });

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.success).toBe(true);
    expect(body.data.slideFileUrl).toBeNull();
  });

  it("슬라이드 파일만 있어도 201을 반환한다", async () => {
    const formData = new FormData();
    formData.append("title", "자바 기초 1강");
    formData.append(
      "slideFile",
      new Blob(["slide"], { type: "application/pdf" }),
      "slides.pdf"
    );

    const request = new Request(apiUrl("/api/lectures"), {
      method: "POST",
      body: formData,
    });

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.success).toBe(true);
    expect(body.data.audioFileUrl).toBeNull();
  });

  it("오디오 파일과 슬라이드 파일 모두 없으면 400을 반환한다", async () => {
    const formData = new FormData();
    formData.append("title", "자바 기초 1강");

    const request = new Request(apiUrl("/api/lectures"), {
      method: "POST",
      body: formData,
    });

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.success).toBe(false);
    expect(body.error).toBe(
      "강의 녹음 파일 또는 강의자료 파일 중 하나는 필수입니다"
    );
  });

  it("공백만 있는 제목이면 400을 반환한다", async () => {
    const formData = new FormData();
    formData.append("title", "   ");
    formData.append(
      "audioFile",
      new Blob(["audio"], { type: "audio/mpeg" }),
      "lecture.mp3"
    );

    const request = new Request(apiUrl("/api/lectures"), {
      method: "POST",
      body: formData,
    });

    const response = await POST(request);
    expect(response.status).toBe(400);
  });
});

describe("GET /api/lectures", () => {
  it("강의 목록을 반환한다", async () => {
    const request = new Request(apiUrl("/api/lectures"), {
      method: "GET",
    });

    const response = await GET(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(Array.isArray(body.data)).toBe(true);
  });
});


