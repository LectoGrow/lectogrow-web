"use client";

import { useState, useEffect } from "react";
import type {
  CoverageResult,
  ImprovementSuggestion,
  CoverageLevel,
  SuggestionType,
} from "@/lib/types";

interface SlideAnalysisViewProps {
  lectureId: string;
  coverageResults: CoverageResult[];
  suggestions: ImprovementSuggestion[];
}

const COVERAGE_LABELS: Record<CoverageLevel, string> = {
  sufficient: "충분히 설명됨",
  insufficient: "부족하게 설명됨",
  not_mentioned: "언급 안 됨",
};

const SUGGESTION_TYPE_LABELS: Record<SuggestionType, string> = {
  content: "내용 보강",
  example: "예시 추가",
  structure: "구조 개선",
};

/**
 * 슬라이드 번호별로 커버리지 분석, AI 보강 제안, 슬라이드 이미지를 통합하여 보여준다.
 * 분석 리포트 페이지(/lectures/[id]/report)에서 사용.
 */
export function SlideAnalysisView({
  lectureId,
  coverageResults,
  suggestions,
}: SlideAnalysisViewProps) {
  const [slideImages, setSlideImages] = useState<string[]>([]);

  useEffect(() => {
    fetch(`/api/lectures/${lectureId}/files`)
      .then((res) => res.json())
      .then((body: { success: boolean; data?: { slideImages: string[] } }) => {
        if (body.success && body.data?.slideImages) {
          setSlideImages(body.data.slideImages);
        }
      })
      .catch(() => {
        // 이미지 로드 실패 시 이미지 없이 렌더링
      });
  }, [lectureId]);

  const sortedCoverage = [...coverageResults].sort(
    (a, b) => a.slideNumber - b.slideNumber,
  );

  if (sortedCoverage.length === 0) {
    return (
      <p style={{ color: "var(--gray-500)", fontSize: "0.875rem" }}>
        슬라이드 분석 결과가 없습니다
      </p>
    );
  }

  return (
    <div>
      {sortedCoverage.map((coverage, index) => {
        const slideSuggestions = suggestions.filter(
          (s) => s.slideNumber === coverage.slideNumber,
        );
        const imageUrl = slideImages[index] ?? null;

        return (
          <div
            key={coverage.id}
            className="content-card"
            style={{ padding: "1.25rem", marginBottom: "1rem" }}
          >
            {/* 헤더 — 슬라이드 번호 + 커버리지 상태 */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: imageUrl || slideSuggestions.length > 0 ? "1rem" : 0,
              }}
            >
              <h3 style={{ fontSize: "1rem", fontWeight: 700, margin: 0, color: "var(--gray-900)" }}>
                슬라이드 {coverage.slideNumber}
              </h3>
              <span
                className={`coverage-status coverage-status--${coverage.coverageLevel}`}
              >
                {COVERAGE_LABELS[coverage.coverageLevel]}
              </span>
            </div>

            {/* 슬라이드 이미지 */}
            {imageUrl && (
              <img
                src={imageUrl}
                alt={`슬라이드 ${coverage.slideNumber}`}
                style={{
                  width: "100%",
                  borderRadius: 8,
                  border: "1px solid var(--border)",
                  marginBottom: slideSuggestions.length > 0 ? "1rem" : 0,
                }}
              />
            )}

            {/* AI 보강 제안 */}
            {slideSuggestions.length > 0 && (
              <div>
                <p
                  style={{
                    fontSize: "0.8125rem",
                    fontWeight: 600,
                    color: "var(--gray-700)",
                    margin: "0 0 0.5rem",
                  }}
                >
                  AI 보강 제안
                </p>
                {slideSuggestions.map((s) => (
                  <div
                    key={s.id}
                    style={{
                      padding: "0.625rem 0.875rem",
                      background: "var(--orange-light)",
                      borderRadius: 6,
                      marginBottom: "0.5rem",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "0.6875rem",
                        fontWeight: 600,
                        color: "var(--orange-dark)",
                      }}
                    >
                      {SUGGESTION_TYPE_LABELS[s.suggestionType]}
                    </span>
                    <p
                      style={{
                        fontSize: "0.8125rem",
                        color: "var(--gray-800)",
                        margin: "0.25rem 0 0",
                      }}
                    >
                      {s.content}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

