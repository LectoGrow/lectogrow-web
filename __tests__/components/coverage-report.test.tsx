import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { CoverageReport } from "@/app/lectures/_components/coverage-report";
import type { CoverageResult } from "@/lib/types";

const mockResults: CoverageResult[] = [
  {
    id: "1",
    lectureId: "l1",
    slideNumber: 1,
    coverageLevel: "sufficient",
    detail: { summary: "잘 설명됨" },
    createdAt: "2025-01-01T00:00:00Z",
  },
  {
    id: "2",
    lectureId: "l1",
    slideNumber: 2,
    coverageLevel: "insufficient",
    detail: { summary: "보완 필요" },
    createdAt: "2025-01-01T00:00:00Z",
  },
  {
    id: "3",
    lectureId: "l1",
    slideNumber: 3,
    coverageLevel: "not_mentioned",
    detail: { summary: "언급 없음" },
    createdAt: "2025-01-01T00:00:00Z",
  },
];

describe("CoverageReport", () => {
  it("모든 슬라이드의 커버리지 결과를 렌더링한다", () => {
    render(<CoverageReport results={mockResults} />);
    expect(screen.getByText("슬라이드 1")).toBeDefined();
    expect(screen.getByText("슬라이드 2")).toBeDefined();
    expect(screen.getByText("슬라이드 3")).toBeDefined();
  });

  it("커버리지 수준 라벨을 표시한다", () => {
    render(<CoverageReport results={mockResults} />);
    expect(screen.getByText("충분히 설명됨")).toBeDefined();
    expect(screen.getByText("부족하게 설명됨")).toBeDefined();
    expect(screen.getByText("언급 안 됨")).toBeDefined();
  });

  it("결과가 없으면 안내 메시지를 표시한다", () => {
    render(<CoverageReport results={[]} />);
    expect(screen.getByText("커버리지 분석 결과가 없습니다")).toBeDefined();
  });
});

