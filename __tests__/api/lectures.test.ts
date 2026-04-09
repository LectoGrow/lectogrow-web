// @vitest-environment node
import { describe, it, expect, vi } from "vitest";
import { POST, GET } from "@/app/api/lectures/route";
import { apiUrl } from "@/__tests__/helpers/constants";

// stub 모듈 mock
vi.mock("@/lib/auth", () => ({
  requireAuth: vi.fn().mockResolvedValue("stub-user-001"),
}));

vi.mock("@/lib/supabase", () => ({
  supabaseClient: {
    storage: {
      upload: vi
        .fn()
        .mockResolvedValue({ path: "audio/test.mp3", error: null }),
      getPublicUrl: vi.fn().mockReturnValue({
        data: { publicUrl: "https://stub.supabase.co/audio/test.mp3" },
      }),
    },
    from: vi.fn().mockReturnValue({
      insert: vi.fn().mockResolvedValue({
        data: {
          id: "lecture-001",
          title: "테스트 강의",
          status: "uploaded",
        },
        error: null,
      }),
      select: vi.fn().mockResolvedValue({
        data: [],
        error: null,
      }),
      eq: vi.fn().mockReturnValue({
        select: vi.fn().mockResolvedValue({ data: [], error: null }),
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


