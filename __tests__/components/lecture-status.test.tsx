import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { LectureStatusBadge } from "@/app/lectures/_components/lecture-status-badge";

describe("LectureStatusBadge", () => {
  it.each([
    ["uploaded", "업로드됨"],
    ["processing", "분석 중"],
    ["completed", "분석 완료"],
    ["failed", "분석 실패"],
  ] as const)("상태 '%s'를 '%s'로 표시한다", (status, label) => {
    render(<LectureStatusBadge status={status} />);
    expect(screen.getByText(label)).toBeDefined();
  });
});

