import { requireAuth } from "@/lib/auth";
import { supabaseClient } from "@/lib/supabase";
import { sqsClient } from "@/lib/sqs";
import { lectureCreateSchema } from "@/lib/validators";
import type { ApiResponse, Lecture, LectureRow } from "@/lib/types";
import { toLecture } from "@/lib/types";
import { buildAudioKey, buildSlideKey, getMimeType } from "@/lib/storage";

export async function POST(request: Request): Promise<Response> {
  try {
    const userId = await requireAuth();
    const formData = await request.formData();

    // 1. 입력 검증
    const title = formData.get("title") as string | null;
    const audioFile = formData.get("audioFile") as File | null;
    const slideFile = formData.get("slideFile") as File | null;

    const titleResult = lectureCreateSchema.safeParse({ title });
    if (!titleResult.success) {
      return Response.json(
        {
          success: false,
          error: titleResult.error.issues[0].message,
        } satisfies ApiResponse<never>,
        { status: 400 },
      );
    }

    // 오디오 파일과 슬라이드 파일 중 최소 하나는 필수
    const hasAudio =
      audioFile && audioFile instanceof Blob && audioFile.size > 0;
    const hasSlide =
      slideFile && slideFile instanceof Blob && slideFile.size > 0;

    if (!hasAudio && !hasSlide) {
      return Response.json(
        {
          success: false,
          error: "강의 녹음 파일 또는 강의자료 파일 중 하나는 필수입니다",
        } satisfies ApiResponse<never>,
        { status: 400 },
      );
    }

    // 2. DB에 강의 레코드 먼저 생성 (lectureId 확보)
    const { data: lectureRow, error: insertError } = await supabaseClient
      .from("lectures")
      .insert({
        user_id: userId,
        title: titleResult.data.title,
        audio_file_url: null,
        slide_file_url: null,
        status: "uploaded",
      })
      .select()
      .single();

    if (insertError || !lectureRow) {
      return Response.json(
        { success: false, error: insertError?.message ?? "강의 생성 실패" } satisfies ApiResponse<never>,
        { status: 500 },
      );
    }

    const lectureId = (lectureRow as LectureRow).id;

    // 3. Storage에 파일 업로드 (lectureId 기반 고정 key)
    let audioKey: string | null = null;
    let slideKey: string | null = null;

    if (hasAudio) {
      audioKey = buildAudioKey(userId, lectureId, audioFile.name);
      const { error: audioError } = await supabaseClient
        .storage.from("lecture-audio")
        .upload(audioKey, audioFile, {
          contentType: getMimeType(audioFile.name),
        });

      if (audioError) {
        return Response.json(
          { success: false, error: `오디오 업로드 실패: ${audioError.message}` } satisfies ApiResponse<never>,
          { status: 500 },
        );
      }
    }

    if (hasSlide) {
      slideKey = buildSlideKey(userId, lectureId, slideFile.name);
      const { error: slideError } = await supabaseClient
        .storage.from("lecture-slides")
        .upload(slideKey, slideFile, {
          contentType: getMimeType(slideFile.name),
        });

      if (slideError) {
        return Response.json(
          { success: false, error: `자료 업로드 실패: ${slideError.message}` } satisfies ApiResponse<never>,
          { status: 500 },
        );
      }
    }

    // 4. DB에 Storage key 업데이트
    const { data: updatedRow, error: updateError } = await supabaseClient
      .from("lectures")
      .update({
        audio_file_url: audioKey,
        slide_file_url: slideKey,
      })
      .eq("id", lectureId)
      .select()
      .single();

    if (updateError || !updatedRow) {
      return Response.json(
        { success: false, error: updateError?.message ?? "강의 업데이트 실패" } satisfies ApiResponse<never>,
        { status: 500 },
      );
    }

    const lectureData = toLecture(updatedRow as LectureRow);

    // 5. SQS에 분석 작업 메시지 전송 (key 기반)
    await sqsClient.sendMessage({
      lectureId,
      userId,
      audioFileKey: audioKey ?? "",
      slideFileKey: slideKey ?? "",
    });

    return Response.json(
      { success: true, data: lectureData } satisfies ApiResponse<Lecture>,
      { status: 201 },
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

export async function GET(_request: Request): Promise<Response> {
  try {
    const userId = await requireAuth();

    const { data, error } = await supabaseClient
      .from("lectures")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      return Response.json(
        { success: false, error: error.message } satisfies ApiResponse<never>,
        { status: 500 },
      );
    }

    const lectures = (data ?? []).map((row) =>
      toLecture(row as LectureRow),
    );

    return Response.json(
      { success: true, data: lectures },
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
