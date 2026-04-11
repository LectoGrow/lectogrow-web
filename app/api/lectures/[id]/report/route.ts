import { requireAuth } from "@/lib/auth";
import { supabaseClient } from "@/lib/supabase";
import type {
  ApiResponse,
  LectureReport,
  CoverageResultRow,
  DeliveryResultRow,
  ImprovementSuggestionRow,
} from "@/lib/types";
import {
  toCoverageResult,
  toDeliveryResult,
  toImprovementSuggestion,
} from "@/lib/types";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  try {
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

    const report: LectureReport = {
      lectureId: id,
      coverageResults: (coverageResult.data ?? []).map((row) =>
        toCoverageResult(row as CoverageResultRow),
      ),
      deliveryResults: (deliveryResult.data ?? []).map((row) =>
        toDeliveryResult(row as DeliveryResultRow),
      ),
      suggestions: (suggestionsResult.data ?? []).map((row) =>
        toImprovementSuggestion(row as ImprovementSuggestionRow),
      ),
    };

    return Response.json(
      { success: true, data: report } satisfies ApiResponse<LectureReport>,
      { status: 200 },
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "알 수 없는 오류";
    return Response.json(
      { success: false, error: message } satisfies ApiResponse<never>,
      { status: 500 },
    );
  }
}
