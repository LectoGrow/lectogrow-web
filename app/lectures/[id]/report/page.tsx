import Link from "next/link";
import { CoverageReport } from "../../_components/coverage-report";
import { DeliveryReport } from "../../_components/delivery-report";
import { SuggestionsReport } from "../../_components/suggestions-report";
import { supabaseClient } from "@/lib/supabase";
import { requireAuth } from "@/lib/auth";
import type {
  CoverageResultRow,
  DeliveryResultRow,
  ImprovementSuggestionRow,
} from "@/lib/types";
import {
  toCoverageResult,
  toDeliveryResult,
  toImprovementSuggestion,
} from "@/lib/types";

export default async function ReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAuth();
  const { id } = await params;

  const [coverageResult, deliveryResult, suggestionsResult] =
    await Promise.all([
      supabaseClient.from("coverage_results").select("*").eq("lecture_id", id),
      supabaseClient.from("delivery_results").select("*").eq("lecture_id", id),
      supabaseClient.from("improvement_suggestions").select("*").eq("lecture_id", id),
    ]);

  const coverageResults = (coverageResult.data ?? []).map((row) =>
    toCoverageResult(row as CoverageResultRow),
  );
  const deliveryResults = (deliveryResult.data ?? []).map((row) =>
    toDeliveryResult(row as DeliveryResultRow),
  );
  const suggestions = (suggestionsResult.data ?? []).map((row) =>
    toImprovementSuggestion(row as ImprovementSuggestionRow),
  );

  const coveredCount = coverageResults.filter(
    (r) => r.coverageLevel === "sufficient"
  ).length;

  return (
    <div style={{ maxWidth: 900, margin: "0 auto" }}>
      <div className="page-header">
        <Link href={`/lectures/${id}`} className="page-header-back">
          ← 강의 상세
        </Link>
        <h1 className="page-header-title">분석 리포트</h1>
      </div>

      {/* Summary */}
      <div className="report-summary">
        <div>
          <p className="report-summary-value">
            {coveredCount} / {coverageResults.length}
          </p>
          <p className="report-summary-label">슬라이드 커버리지</p>
        </div>
        <div>
          <p className="report-summary-value">{deliveryResults.length}건</p>
          <p className="report-summary-label">전달력 이슈</p>
        </div>
        <div>
          <p className="report-summary-value">{suggestions.length}건</p>
          <p className="report-summary-label">AI 제안</p>
        </div>
      </div>

      {/* Coverage */}
      <section style={{ marginBottom: "2.5rem" }}>
        <h2 style={{
          fontSize: "1.125rem",
          fontWeight: 800,
          color: "var(--gray-900)",
          margin: "0 0 1.25rem",
        }}>
          슬라이드 커버리지 분석
        </h2>
        <CoverageReport results={coverageResults} />
      </section>

      {/* Delivery */}
      <section style={{ marginBottom: "2.5rem" }}>
        <h2 style={{
          fontSize: "1.125rem",
          fontWeight: 800,
          color: "var(--gray-900)",
          margin: "0 0 1.25rem",
        }}>
          전달력 분석
        </h2>
        <DeliveryReport results={deliveryResults} />
      </section>

      {/* Suggestions */}
      <section style={{ marginBottom: "2.5rem" }}>
        <h2 style={{
          fontSize: "1.125rem",
          fontWeight: 800,
          color: "var(--gray-900)",
          margin: "0 0 1.25rem",
        }}>
          AI 보강 제안
        </h2>
        <SuggestionsReport suggestions={suggestions} />
      </section>
    </div>
  );
}
