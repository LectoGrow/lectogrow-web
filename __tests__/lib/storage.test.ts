import { describe, it, expect } from "vitest";
import { buildAudioKey, buildSlideKey, extractExtension } from "@/lib/storage";

describe("buildAudioKey", () => {
  it("userId/lectureId/audio.mp4 형태의 key를 생성한다", () => {
    const key = buildAudioKey("user-001", "lecture-abc");
    expect(key).toBe("user-001/lecture-abc/audio.mp4");
  });
});

describe("buildSlideKey", () => {
  it("PDF 파일에 대해 original.pdf key를 생성한다", () => {
    const key = buildSlideKey("user-001", "lecture-abc", "강의자료_1주차.pdf");
    expect(key).toBe("user-001/lecture-abc/original.pdf");
  });

  it("PPTX 파일에 대해 original.pptx key를 생성한다", () => {
    const key = buildSlideKey("user-001", "lecture-abc", "my slides.pptx");
    expect(key).toBe("user-001/lecture-abc/original.pptx");
  });
});

describe("extractExtension", () => {
  it("확장자를 소문자로 추출한다", () => {
    expect(extractExtension("file.PDF")).toBe("pdf");
    expect(extractExtension("lecture.mp4")).toBe("mp4");
  });

  it("확장자가 없으면 bin을 반환한다", () => {
    expect(extractExtension("noextension")).toBe("bin");
  });
});

