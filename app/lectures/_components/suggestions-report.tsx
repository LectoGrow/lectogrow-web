"use client";

import type { ImprovementSuggestion, SuggestionType } from "@/lib/types";

interface SuggestionsReportProps {
  suggestions: ImprovementSuggestion[];
}

const SUGGESTION_TYPE_LABELS: Record<SuggestionType, string> = {
  content: "내용 보강",
  example: "예시 추가",
  structure: "구조 개선",
};

export function SuggestionsReport({ suggestions }: SuggestionsReportProps) {
  if (suggestions.length === 0) {
    return <p>보강 제안이 없습니다</p>;
  }

  return (
    <div>
      <h2>AI 보강 제안</h2>
      <ul>
        {suggestions.map((suggestion) => (
          <li key={suggestion.id}>
            <span>슬라이드 {suggestion.slideNumber}</span>
            <span>
              {SUGGESTION_TYPE_LABELS[suggestion.suggestionType]}
            </span>
            <p>{suggestion.content}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

