import { requireAuth } from "@/lib/auth";
import { supabaseClient } from "@/lib/supabase";
import { sqsClient } from "@/lib/sqs";
import { lectureCreateSchema } from "@/lib/validators";
import type { ApiResponse, Lecture } from "@/lib/types";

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
        { status: 400 }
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
        { status: 400 }
      );
    }

    // 2. Supabase Storage에 파일 업로드 (존재하는 파일만)
    // TODO: 실제 Supabase 연동 시 버킷·경로 정책 확정
    let audioUrl: string | null = null;
    let slideUrl: string | null = null;

    if (hasAudio) {
      const audioPath = `lectures/${userId}/${Date.now()}-${audioFile.name}`;
      const audioUpload = await supabaseClient.storage.upload(
        audioPath,
        audioFile
      );
      audioUrl = supabaseClient.storage.getPublicUrl(audioUpload.path).data
        .publicUrl;
    }

    if (hasSlide) {
      const slidePath = `lectures/${userId}/${Date.now()}-${slideFile.name}`;
      const slideUpload = await supabaseClient.storage.upload(
        slidePath,
        slideFile
      );
      slideUrl = supabaseClient.storage.getPublicUrl(slideUpload.path).data
        .publicUrl;
    }

    // 3. DB에 강의 레코드 생성
    // TODO: 실제 Supabase 연동 시 교체
    const lectureId = `lecture-${Date.now()}`;
    const now = new Date().toISOString();

    const lectureData: Lecture = {
      id: lectureId,
      userId,
      title: titleResult.data.title,
      audioFileUrl: audioUrl,
      slideFileUrl: slideUrl,
      status: "uploaded",
      createdAt: now,
      updatedAt: now,
    };

    await supabaseClient
      .from("lectures")
      .insert({ ...lectureData });

    // 4. SQS에 분석 작업 메시지 전송 (파일이 있는 경우만)
    // TODO: 실제 SQS + FastAPI 연동 시 교체
    await sqsClient.sendMessage({
      lectureId,
      audioFileUrl: audioUrl ?? "",
      slideFileUrl: slideUrl ?? "",
    });

    return Response.json(
      { success: true, data: lectureData } satisfies ApiResponse<Lecture>,
      { status: 201 }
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

export async function GET(_request: Request): Promise<Response> {
  try {
    await requireAuth();

    // TODO: 실제 Supabase 연동 시 userId 필터 적용
    const result = await supabaseClient.from("lectures").select();

    return Response.json(
      {
        success: true,
        data: result.data ?? [],
      },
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




