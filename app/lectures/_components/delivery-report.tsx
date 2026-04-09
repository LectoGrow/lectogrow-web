"use client";

import type { DeliveryAnalysisType, DeliveryResult } from "@/lib/types";

interface DeliveryReportProps {
  results: DeliveryResult[];
}

const ANALYSIS_TYPE_LABELS: Record<DeliveryAnalysisType, string> = {
  speed: "속도 분석",
  repetition: "반복 표현",
  key_missing: "핵심 누락",
  strength: "강점 구간",
};

function formatTimestamp(seconds: number): string {
  const m = Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

export function DeliveryReport({ results }: DeliveryReportProps) {
  if (results.length === 0) {
    return <p>전달력 분석 결과가 없습니다</p>;
  }

  return (
    <div>
      <h2>전달력 분석</h2>
      <ul>
        {results.map((result) => (
          <li key={result.id}>
            <span>{ANALYSIS_TYPE_LABELS[result.analysisType]}</span>
            <span>
              {formatTimestamp(result.timestampStart)} ~{" "}
              {formatTimestamp(result.timestampEnd)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

