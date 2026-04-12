"use client";

import type { CoverageLevel, CoverageResult } from "@/lib/types";

interface CoverageReportProps {
  results: CoverageResult[];
}

const COVERAGE_LABELS: Record<CoverageLevel, string> = {
  sufficient: "충분히 설명됨",
  insufficient: "부족하게 설명됨",
  not_mentioned: "언급 안 됨",
};

export function CoverageReport({ results }: CoverageReportProps) {
  if (results.length === 0) {
    return <p style={{ color: "var(--gray-500)", fontSize: "0.875rem" }}>커버리지 분석 결과가 없습니다</p>;
  }

  return (
    <div className="content-card" style={{ padding: "0.5rem 1.25rem" }}>
      {results.map((result) => (
        <div key={result.id} className="coverage-row">
          <span className="coverage-label">
            슬라이드 {result.slideNumber}
          </span>
          <div className="coverage-bar">
            <div className={`coverage-bar-fill coverage-bar-fill--${result.coverageLevel}`} />
          </div>
          <span className={`coverage-status coverage-status--${result.coverageLevel}`}>
            {COVERAGE_LABELS[result.coverageLevel]}
          </span>
        </div>
      ))}
    </div>
  );
}
