import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { SuggestionsReport } from "@/app/lectures/_components/suggestions-report";
import type { ImprovementSuggestion } from "@/lib/types";

const mockSuggestions: ImprovementSuggestion[] = [
  {
    id: "1",
    lectureId: "l1",
    slideNumber: 2,
    suggestionType: "content",
    content: "다형성 개념 설명을 보완하세요",
    createdAt: "2025-01-01T00:00:00Z",
  },
  {
    id: "2",
    lectureId: "l1",
    slideNumber: 3,
    suggestionType: "example",
    content: "구체적 코드 예시를 추가하세요",
    createdAt: "2025-01-01T00:00:00Z",
  },
  {
    id: "3",
    lectureId: "l1",
    slideNumber: 5,
    suggestionType: "structure",
    content: "설명 순서를 변경하세요",
    createdAt: "2025-01-01T00:00:00Z",
  },
];

describe("SuggestionsReport", () => {
  it("보강 제안을 슬라이드 번호와 함께 렌더링한다", () => {
    render(<SuggestionsReport suggestions={mockSuggestions} />);
    expect(screen.getByText("슬라이드 2")).toBeDefined();
    expect(screen.getByText("다형성 개념 설명을 보완하세요")).toBeDefined();
  });

  it("제안 타입 라벨을 표시한다", () => {
    render(<SuggestionsReport suggestions={mockSuggestions} />);
    expect(screen.getByText("내용 보강")).toBeDefined();
    expect(screen.getByText("예시 추가")).toBeDefined();
    expect(screen.getByText("구조 개선")).toBeDefined();
  });

  it("제안이 없으면 안내 메시지를 표시한다", () => {
    render(<SuggestionsReport suggestions={[]} />);
    expect(screen.getByText("보강 제안이 없습니다")).toBeDefined();
  });
});

