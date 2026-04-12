import { describe, it, expect } from "vitest";
import { buildAudioKey, buildSlideKey, extractExtension, getMimeType } from "@/lib/storage";

describe("buildAudioKey", () => {
  it("MP3 파일에 대해 audio.mp3 key를 생성한다", () => {
    const key = buildAudioKey("user-001", "lecture-abc", "강의녹음_1주차.mp3");
    expect(key).toBe("user-001/lecture-abc/audio.mp3");
  });

  it("MP4 파일에 대해 audio.mp4 key를 생성한다", () => {
    const key = buildAudioKey("user-001", "lecture-abc", "lecture.mp4");
    expect(key).toBe("user-001/lecture-abc/audio.mp4");
  });

  it("M4A 파일에 대해 audio.m4a key를 생성한다", () => {
    const key = buildAudioKey("user-001", "lecture-abc", "recording.m4a");
    expect(key).toBe("user-001/lecture-abc/audio.m4a");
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

describe("getMimeType", () => {
  it("mp3 → audio/mpeg", () => {
    expect(getMimeType("강의녹음.mp3")).toBe("audio/mpeg");
  });

  it("mp4 → audio/mp4", () => {
    expect(getMimeType("lecture.mp4")).toBe("audio/mp4");
  });

  it("m4a → audio/mp4", () => {
    expect(getMimeType("recording.m4a")).toBe("audio/mp4");
  });

  it("wav → audio/wav", () => {
    expect(getMimeType("audio.wav")).toBe("audio/wav");
  });

  it("pdf → application/pdf", () => {
    expect(getMimeType("slides.pdf")).toBe("application/pdf");
  });

  it("pptx → application/vnd.openxmlformats...", () => {
    expect(getMimeType("slides.pptx")).toBe(
      "application/vnd.openxmlformats-officedocument.presentationml.presentation"
    );
  });

  it("알 수 없는 확장자 → application/octet-stream", () => {
    expect(getMimeType("file.xyz")).toBe("application/octet-stream");
  });
});

