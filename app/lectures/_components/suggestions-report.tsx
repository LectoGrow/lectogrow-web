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
    return <p style={{ color: "var(--gray-500)", fontSize: "0.875rem" }}>보강 제안이 없습니다</p>;
  }

  return (
    <div>
      {suggestions.map((suggestion) => (
        <div
          key={suggestion.id}
          className={`suggestion-card suggestion-card--${suggestion.suggestionType}`}
        >
          <div className="suggestion-card-header">
            <span className={`suggestion-card-type suggestion-card-type--${suggestion.suggestionType}`}>
              {SUGGESTION_TYPE_LABELS[suggestion.suggestionType]}
            </span>
            <span className="suggestion-card-slide">
              슬라이드 {suggestion.slideNumber}
            </span>
          </div>
          <p className="suggestion-card-body">{suggestion.content}</p>
        </div>
      ))}
    </div>
  );
}
