import { describe, it, expect } from "vitest";
import {
  lectureCreateSchema,
  lectureStatusSchema,
  coverageLevelSchema,
  deliveryAnalysisTypeSchema,
  suggestionTypeSchema,
  fileUploadMetaSchema,
} from "@/lib/validators";

describe("lectureCreateSchema", () => {
  it("유효한 강의 생성 데이터를 통과시킨다", () => {
    const valid = { title: "자바 기초 1강" };
    expect(lectureCreateSchema.safeParse(valid).success).toBe(true);
  });

  it("빈 제목을 거부한다", () => {
    const invalid = { title: "" };
    expect(lectureCreateSchema.safeParse(invalid).success).toBe(false);
  });

  it("제목 없이 거부한다", () => {
    const invalid = {};
    expect(lectureCreateSchema.safeParse(invalid).success).toBe(false);
  });

  it("공백만 있는 제목을 거부한다", () => {
    const invalid = { title: "   " };
    expect(lectureCreateSchema.safeParse(invalid).success).toBe(false);
  });

  it("제목이 최대 길이(200자)를 초과하면 거부한다", () => {
    const invalid = { title: "a".repeat(201) };
    expect(lectureCreateSchema.safeParse(invalid).success).toBe(false);
  });

  it("제목이 최대 길이(200자) 이내이면 통과시킨다", () => {
    const valid = { title: "a".repeat(200) };
    expect(lectureCreateSchema.safeParse(valid).success).toBe(true);
  });

  it("제목이 숫자 타입이면 거부한다", () => {
    const invalid = { title: 123 };
    expect(lectureCreateSchema.safeParse(invalid).success).toBe(false);
  });
});

describe("lectureStatusSchema", () => {
  it.each(["uploaded", "processing", "completed", "failed"])(
    "유효한 상태 '%s'를 통과시킨다",
    (status) => {
      expect(lectureStatusSchema.safeParse(status).success).toBe(true);
    }
  );

  it("유효하지 않은 상태를 거부한다", () => {
    expect(lectureStatusSchema.safeParse("unknown").success).toBe(false);
  });

  it("빈 문자열 상태를 거부한다", () => {
    expect(lectureStatusSchema.safeParse("").success).toBe(false);
  });

  it("null 상태를 거부한다", () => {
    expect(lectureStatusSchema.safeParse(null).success).toBe(false);
  });
});

describe("coverageLevelSchema", () => {
  it.each(["sufficient", "insufficient", "not_mentioned"])(
    "유효한 커버리지 '%s'를 통과시킨다",
    (level) => {
      expect(coverageLevelSchema.safeParse(level).success).toBe(true);
    }
  );

  it("유효하지 않은 커버리지 수준을 거부한다", () => {
    expect(coverageLevelSchema.safeParse("partial").success).toBe(false);
  });
});

describe("deliveryAnalysisTypeSchema", () => {
  it.each(["speed", "repetition", "key_missing", "strength"])(
    "유효한 분석 타입 '%s'를 통과시킨다",
    (type) => {
      expect(deliveryAnalysisTypeSchema.safeParse(type).success).toBe(true);
    }
  );

  it("유효하지 않은 분석 타입을 거부한다", () => {
    expect(deliveryAnalysisTypeSchema.safeParse("tone").success).toBe(false);
  });
});

describe("suggestionTypeSchema", () => {
  it.each(["content", "example", "structure"])(
    "유효한 제안 타입 '%s'를 통과시킨다",
    (type) => {
      expect(suggestionTypeSchema.safeParse(type).success).toBe(true);
    }
  );

  it("유효하지 않은 제안 타입을 거부한다", () => {
    expect(suggestionTypeSchema.safeParse("design").success).toBe(false);
  });
});

describe("fileUploadMetaSchema", () => {
  it("유효한 파일 업로드 메타데이터를 통과시킨다", () => {
    const valid = {
      audioFileName: "lecture.mp3",
      audioFileType: "audio/mpeg",
      slideFileName: "slides.pdf",
      slideFileType: "application/pdf",
    };
    expect(fileUploadMetaSchema.safeParse(valid).success).toBe(true);
  });

  it("mp4 오디오 타입을 통과시킨다", () => {
    const valid = {
      audioFileName: "lecture.m4a",
      audioFileType: "audio/mp4",
      slideFileName: "slides.pdf",
      slideFileType: "application/pdf",
    };
    expect(fileUploadMetaSchema.safeParse(valid).success).toBe(true);
  });

  it("pptx 슬라이드 타입을 거부한다", () => {
    const invalid = {
      audioFileName: "lecture.mp3",
      audioFileType: "audio/mpeg",
      slideFileName: "slides.pptx",
      slideFileType:
        "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    };
    expect(fileUploadMetaSchema.safeParse(invalid).success).toBe(false);
  });

  it("지원하지 않는 오디오 형식을 거부한다", () => {
    const invalid = {
      audioFileName: "lecture.wav",
      audioFileType: "audio/wav",
      slideFileName: "slides.pdf",
      slideFileType: "application/pdf",
    };
    expect(fileUploadMetaSchema.safeParse(invalid).success).toBe(false);
  });

  it("video/mp4 타입을 거부한다 (m4a는 audio/mp4로 전송해야 함)", () => {
    const invalid = {
      audioFileName: "lecture.mp4",
      audioFileType: "video/mp4",
      slideFileName: "slides.pdf",
      slideFileType: "application/pdf",
    };
    expect(fileUploadMetaSchema.safeParse(invalid).success).toBe(false);
  });

  it("지원하지 않는 슬라이드 형식을 거부한다", () => {
    const invalid = {
      audioFileName: "lecture.mp3",
      audioFileType: "audio/mpeg",
      slideFileName: "slides.docx",
      slideFileType:
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    };
    expect(fileUploadMetaSchema.safeParse(invalid).success).toBe(false);
  });

  it("빈 파일 이름을 거부한다", () => {
    const invalid = {
      audioFileName: "",
      audioFileType: "audio/mpeg",
      slideFileName: "slides.pdf",
      slideFileType: "application/pdf",
    };
    expect(fileUploadMetaSchema.safeParse(invalid).success).toBe(false);
  });
});

