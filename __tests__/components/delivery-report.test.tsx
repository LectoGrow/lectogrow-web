import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { DeliveryReport } from "@/app/lectures/_components/delivery-report";
import type { DeliveryResult } from "@/lib/types";

const mockResults: DeliveryResult[] = [
  {
    id: "1",
    lectureId: "l1",
    analysisType: "speed",
    timestampStart: 120,
    timestampEnd: 180,
    detail: { wpm: 210, assessment: "너무 빠름" },
    createdAt: "2025-01-01T00:00:00Z",
  },
  {
    id: "2",
    lectureId: "l1",
    analysisType: "strength",
    timestampStart: 300,
    timestampEnd: 360,
    detail: { assessment: "명확한 설명" },
    createdAt: "2025-01-01T00:00:00Z",
  },
];

describe("DeliveryReport", () => {
  it("전달력 분석 결과를 렌더링한다", () => {
    render(<DeliveryReport results={mockResults} />);
    expect(screen.getByText("속도 분석")).toBeDefined();
    expect(screen.getByText("강점 구간")).toBeDefined();
  });

  it("타임스탬프를 mm:ss 형식으로 표시한다", () => {
    render(<DeliveryReport results={mockResults} />);
    expect(screen.getByText("02:00 ~ 03:00")).toBeDefined();
    expect(screen.getByText("05:00 ~ 06:00")).toBeDefined();
  });

  it("detail 필드의 내용을 표시한다", () => {
    render(<DeliveryReport results={mockResults} />);
    expect(screen.getByText(/210/)).toBeDefined();
    expect(screen.getByText(/너무 빠름/)).toBeDefined();
  });

  it("결과가 없으면 안내 메시지를 표시한다", () => {
    render(<DeliveryReport results={[]} />);
    expect(screen.getByText("전달력 분석 결과가 없습니다")).toBeDefined();
  });
});

