import { requireAuth } from "@/lib/auth";
import { supabaseClient } from "@/lib/supabase";
import type { ApiResponse, LectureReport, CoverageResult, DeliveryResult, ImprovementSuggestion } from "@/lib/types";

function toArray<T>(data: unknown): T[] {
  if (Array.isArray(data)) return data as T[];
  return [];
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
): Promise<Response> {
  try {
    await requireAuth();
    const { id } = await params;

    // TODO: 실제 Supabase 연동 시 교체 — 병렬 쿼리로 최적화
    const [coverageResult, deliveryResult, suggestionsResult] =
      await Promise.all([
        supabaseClient
          .from("coverage_results")
          .select()
          .eq("lecture_id", id),
        supabaseClient
          .from("delivery_results")
          .select()
          .eq("lecture_id", id),
        supabaseClient
          .from("improvement_suggestions")
          .select()
          .eq("lecture_id", id),
      ]);

    const report: LectureReport = {
      lectureId: id,
      coverageResults: toArray<CoverageResult>(coverageResult.data),
      deliveryResults: toArray<DeliveryResult>(deliveryResult.data),
      suggestions: toArray<ImprovementSuggestion>(suggestionsResult.data),
    };

    return Response.json(
      { success: true, data: report } satisfies ApiResponse<LectureReport>,
      { status: 200 }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "알 수 없는 오류";
    return Response.json(
      { success: false, error: message } satisfies ApiResponse<never>,
      { status: 500 }
    );
  }
}
