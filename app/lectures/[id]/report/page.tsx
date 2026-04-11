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

  // 3개 테이블 병렬 조회
  const [coverageResult, deliveryResult, suggestionsResult] =
    await Promise.all([
      supabaseClient
        .from("coverage_results")
        .select("*")
        .eq("lecture_id", id),
      supabaseClient
        .from("delivery_results")
        .select("*")
        .eq("lecture_id", id),
      supabaseClient
        .from("improvement_suggestions")
        .select("*")
        .eq("lecture_id", id),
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

  return (
    <div>
      <h1>분석 리포트</h1>
      <p>강의 ID: {id}</p>
      <CoverageReport results={coverageResults} />
      <DeliveryReport results={deliveryResults} />
      <SuggestionsReport suggestions={suggestions} />
    </div>
  );
}
