import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { LectureList } from "@/app/dashboard/_components/lecture-list";
import type { Lecture } from "@/lib/types";

const mockLectures: Lecture[] = [
  {
    id: "1",
    userId: "u1",
    title: "자바 기초 1강",
    audioFileUrl: null,
    slideFileUrl: null,
    status: "completed",
    createdAt: "2025-01-01T00:00:00Z",
    updatedAt: "2025-01-01T00:00:00Z",
  },
  {
    id: "2",
    userId: "u1",
    title: "자바 기초 2강",
    audioFileUrl: null,
    slideFileUrl: null,
    status: "processing",
    createdAt: "2025-01-02T00:00:00Z",
    updatedAt: "2025-01-02T00:00:00Z",
  },
];

describe("LectureList", () => {
  it("강의 목록을 렌더링한다", () => {
    render(<LectureList lectures={mockLectures} />);
    expect(screen.getByText("자바 기초 1강")).toBeDefined();
    expect(screen.getByText("자바 기초 2강")).toBeDefined();
  });

  it("강의가 없으면 안내 메시지를 표시한다", () => {
    render(<LectureList lectures={[]} />);
    expect(screen.getByText("등록된 강의가 없습니다")).toBeDefined();
  });

  it("강의 상태를 표시한다", () => {
    render(<LectureList lectures={mockLectures} />);
    expect(screen.getByText("분석 완료")).toBeDefined();
    expect(screen.getByText("분석 중")).toBeDefined();
  });
});

