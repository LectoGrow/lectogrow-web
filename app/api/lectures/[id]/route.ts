import { requireAuth } from "@/lib/auth";
import { supabaseClient } from "@/lib/supabase";
import type { ApiResponse } from "@/lib/types";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
): Promise<Response> {
  try {
    await requireAuth();
    const { id } = await params;

    // TODO: 실제 Supabase 연동 시 교체
    const result = await supabaseClient
      .from("lectures")
      .select()
      .eq("id", id)
      .single();

    if (!result.data) {
      return Response.json(
        {
          success: false,
          error: "강의를 찾을 수 없습니다",
        } satisfies ApiResponse<never>,
        { status: 404 }
      );
    }

    return Response.json(
      { success: true, data: result.data },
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

