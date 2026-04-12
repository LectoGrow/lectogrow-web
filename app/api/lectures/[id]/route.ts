import { requireAuth } from "@/lib/auth";
import { supabaseClient } from "@/lib/supabase";
import type { ApiResponse, Lecture, LectureRow } from "@/lib/types";
import { toLecture } from "@/lib/types";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  try {
    const userId = await requireAuth();
    const { id } = await params;

    const { data, error } = await supabaseClient
      .from("lectures")
      .select("*")
      .eq("id", id)
      .eq("user_id", userId)
      .single();

    if (error || !data) {
      return Response.json(
        {
          success: false,
          error: "강의를 찾을 수 없습니다",
        } satisfies ApiResponse<never>,
        { status: 404 },
      );
    }

    const lecture = toLecture(data as LectureRow);

    return Response.json(
      { success: true, data: lecture } satisfies ApiResponse<Lecture>,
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

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  try {
    const userId = await requireAuth();
    const { id } = await params;

    const { error } = await supabaseClient
      .from("lectures")
      .delete()
      .eq("id", id)
      .eq("user_id", userId);

    if (error) {
      return Response.json(
        { success: false, error: error.message } satisfies ApiResponse<never>,
        { status: 500 },
      );
    }

    return Response.json(
      { success: true } satisfies ApiResponse<never>,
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

