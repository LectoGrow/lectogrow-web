import Link from "next/link";
import { LectureStatusBadge } from "../_components/lecture-status-badge";
import { StatusPoller } from "../_components/status-poller";
import { AudioPlayer } from "../_components/audio-player";
import { PdfViewer } from "../_components/pdf-viewer";
import { DeleteLectureButton } from "../_components/delete-lecture-button";
import { supabaseClient } from "@/lib/supabase";
import { getCurrentUserId } from "@/lib/auth";
import { notFound } from "next/navigation";
import type { LectureRow } from "@/lib/types";
import { toLecture } from "@/lib/types";

export default async function LectureDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const userId = await getCurrentUserId();

  const { data, error } = await supabaseClient
    .from("lectures")
    .select("*")
    .eq("id", id)
    .eq("user_id", userId)
    .single();

  if (error || !data) {
    notFound();
  }

  const lecture = toLecture(data as LectureRow);
  const hasAudio = Boolean(lecture.audioFileUrl);
  const hasSlide = Boolean(lecture.slideFileUrl);

  return (
    <div style={{ maxWidth: 800, margin: "0 auto" }}>
      <StatusPoller lectureId={id} status={lecture.status} />
      {/* Page Header */}
      <div className="page-header">
        <Link href="/dashboard" className="page-header-back">강의 목록</Link>
        <div className="page-header-row">
          <h1 className="page-header-title">{lecture.title}</h1>
          <div style={{ display: "flex", alignItems: "center", gap: "0.625rem" }}>
            <LectureStatusBadge status={lecture.status} />
            <DeleteLectureButton lectureId={id} />
          </div>
        </div>
        <p className="page-header-desc">
          {new Date(lecture.createdAt).toLocaleDateString("ko-KR")} 등록
        </p>
      </div>

      {/* 파일 미리보기 — AudioPlayer + PdfViewer */}
      {hasAudio && <AudioPlayer lectureId={id} />}
      {hasSlide && <PdfViewer lectureId={id} />}

      {/* Status section */}
      <div style={{ borderTop: "1px solid var(--border)", paddingTop: "2rem" }}>
        {lecture.status === "completed" && (
          <div style={{ textAlign: "center" }}>
            <p style={{ fontSize: "0.9375rem", color: "var(--gray-500)", margin: "0 0 1.25rem" }}>
              분석이 완료되었습니다. 리포트를 확인해보세요.
            </p>
            <Link href={`/lectures/${id}/report`} className="btn-primary">
              분석 리포트 보기
            </Link>
          </div>
        )}
        {lecture.status === "processing" && (
          <div style={{ textAlign: "center" }}>
            <p style={{ fontSize: "0.9375rem", color: "var(--gray-700)", fontWeight: 600, margin: "0 0 1rem" }}>
              AI가 강의를 분석하고 있습니다...
            </p>
            <div className="progress-bar" style={{ maxWidth: 400, margin: "0 auto 0.75rem" }}>
              <div className="progress-bar-fill" />
            </div>
            <p style={{ fontSize: "0.75rem", color: "var(--gray-400)", margin: 0 }}>
              예상 소요 시간: 약 3분
            </p>
          </div>
        )}
        {lecture.status === "uploaded" && (
          <div style={{ textAlign: "center" }}>
            <p style={{ fontSize: "0.9375rem", color: "var(--gray-500)", margin: 0 }}>
              분석 대기 중입니다
            </p>
          </div>
        )}
        {lecture.status === "failed" && (
          <div style={{ textAlign: "center" }}>
            <p style={{ fontSize: "0.9375rem", color: "#dc2626", fontWeight: 600, margin: "0 0 1rem" }}>
              분석에 실패했습니다
            </p>
            <button type="button" className="btn-outline">다시 시도</button>
          </div>
        )}
      </div>
    </div>
  );
}


