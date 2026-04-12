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

export function DeliveryReport({ results }: DeliveryReportProps) {
  if (results.length === 0) {
    return (
      <p style={{ color: "var(--gray-500)", fontSize: "0.875rem" }}>
        전달력 분석 결과가 없습니다
      </p>
    );
  }

  return (
    <div>
      {results.map((result) => (
        <div
          key={result.id}
          className={`delivery-card delivery-card--${result.analysisType}`}
        >
          <div className="delivery-card-header">
            <span
              className={`delivery-card-type delivery-card-type--${result.analysisType}`}
            >
              {ANALYSIS_TYPE_LABELS[result.analysisType]}
            </span>
          </div>
          {Object.keys(result.detail).length > 0 && (
            <div
              style={{
                padding: "0.25rem 0 0.125rem",
                fontSize: "0.8125rem",
                color: "var(--gray-700)",
              }}
            >
              {Object.entries(result.detail).map(([key, value]) => (
                <p key={key} style={{ margin: "0.125rem 0" }}>
                  {value}
                </p>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
