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
    return <p>커버리지 분석 결과가 없습니다</p>;
  }

  return (
    <div>
      <h2>슬라이드 커버리지 분석</h2>
      <ul>
        {results.map((result) => (
          <li key={result.id}>
            <span>슬라이드 {result.slideNumber}</span>
            <span>{COVERAGE_LABELS[result.coverageLevel]}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

