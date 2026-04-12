import { requireAuth } from "@/lib/auth";
import { supabaseClient } from "@/lib/supabase";
import type { ApiResponse, LectureRow } from "@/lib/types";

interface FileUrls {
  audioUrl: string | null;
  slideUrl: string | null;
  slideImages: string[];
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  try {
    const userId = await requireAuth();
    const { id } = await params;

    // 1. lectures 테이블에서 storage key 조회
    const { data, error } = await supabaseClient
      .from("lectures")
      .select("audio_file_url, slide_file_url")
      .eq("id", id)
      .eq("user_id", userId)
      .single();

    if (error || !data) {
      return Response.json(
        { success: false, error: "강의를 찾을 수 없습니다" } satisfies ApiResponse<never>,
        { status: 404 },
      );
    }

    const row = data as Pick<LectureRow, "audio_file_url" | "slide_file_url">;
    const SIGNED_URL_EXPIRY = 3600; // 1시간

    // 2. 오디오 signed URL
    let audioUrl: string | null = null;
    if (row.audio_file_url) {
      const { data: audioSigned } = await supabaseClient
        .storage.from("lecture-audio")
        .createSignedUrl(row.audio_file_url, SIGNED_URL_EXPIRY);
      audioUrl = audioSigned?.signedUrl ?? null;
    }

    // 3. 슬라이드 PDF signed URL
    let slideUrl: string | null = null;
    if (row.slide_file_url) {
      const { data: slideSigned } = await supabaseClient
        .storage.from("lecture-slides")
        .createSignedUrl(row.slide_file_url, SIGNED_URL_EXPIRY);
      slideUrl = slideSigned?.signedUrl ?? null;
    }

    // 4. slide-images 버킷에서 이미지 목록 조회 + signed URL 생성
    const slideImagesPath = `${userId}/${id}`;
    const { data: imageList } = await supabaseClient
      .storage.from("slide-images")
      .list(slideImagesPath, { sortBy: { column: "name", order: "asc" } });

    const slideImages: string[] = [];
    if (imageList && imageList.length > 0) {
      for (const file of imageList) {
        const { data: imgSigned } = await supabaseClient
          .storage.from("slide-images")
          .createSignedUrl(`${slideImagesPath}/${file.name}`, SIGNED_URL_EXPIRY);
        if (imgSigned?.signedUrl) {
          slideImages.push(imgSigned.signedUrl);
        }
      }
    }

    return Response.json(
      {
        success: true,
        data: { audioUrl, slideUrl, slideImages },
      } satisfies ApiResponse<FileUrls>,
      { status: 200 },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "알 수 없는 오류";
    return Response.json(
      { success: false, error: message } satisfies ApiResponse<never>,
      { status: 500 },
    );
  }
}

