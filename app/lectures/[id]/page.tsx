import Link from "next/link";
import { LectureStatusBadge } from "../_components/lecture-status-badge";
import { StatusPoller } from "../_components/status-poller";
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
        <Link href="/dashboard" className="page-header-back">← 대시보드</Link>
        <div className="page-header-row">
          <h1 className="page-header-title">{lecture.title}</h1>
          <LectureStatusBadge status={lecture.status} />
        </div>
        <p className="page-header-desc">
          {new Date(lecture.createdAt).toLocaleDateString("ko-KR")} 등록
        </p>
      </div>

      {/* File cards — 정적 카드, hover 없음 */}
      {(hasAudio || hasSlide) && (
        <div style={{
          display: "grid",
          gridTemplateColumns: hasAudio && hasSlide ? "1fr 1fr" : "1fr",
          gap: "1rem",
          marginBottom: "2rem",
        }}>
          {hasAudio && (
            <div className="content-card" style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <div style={{
                width: 40, height: 40, borderRadius: 8,
                background: "var(--orange-light)",
                display: "flex", alignItems: "center", justifyContent: "center",
                flexShrink: 0,
              }}>
                <svg width="20" height="20" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="var(--orange-dark)">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 9l10.5-3m0 6.553v3.75a2.25 2.25 0 0 1-1.632 2.163l-1.32.377a1.803 1.803 0 1 1-.99-3.467l2.31-.66a2.25 2.25 0 0 0 1.632-2.163Zm0 0V2.25L9 5.25v10.303m0 0v3.75a2.25 2.25 0 0 1-1.632 2.163l-1.32.377a1.803 1.803 0 0 1-.99-3.467l2.31-.66A2.25 2.25 0 0 0 9 15.553Z" />
                </svg>
              </div>
              <div style={{ minWidth: 0 }}>
                <p style={{ fontWeight: 700, fontSize: "0.875rem", color: "var(--gray-900)", margin: "0 0 0.125rem" }}>녹음 파일</p>
                <p style={{ fontSize: "0.75rem", color: "var(--gray-400)", margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {lecture.audioFileUrl?.split("/").pop()}
                </p>
              </div>
            </div>
          )}
          {hasSlide && (
            <div className="content-card" style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <div style={{
                width: 40, height: 40, borderRadius: 8,
                background: "#eff6ff",
                display: "flex", alignItems: "center", justifyContent: "center",
                flexShrink: 0,
              }}>
                <svg width="20" height="20" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="#2563eb">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                </svg>
              </div>
              <div style={{ minWidth: 0 }}>
                <p style={{ fontWeight: 700, fontSize: "0.875rem", color: "var(--gray-900)", margin: "0 0 0.125rem" }}>강의자료</p>
                <p style={{ fontSize: "0.75rem", color: "var(--gray-400)", margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {lecture.slideFileUrl?.split("/").pop()}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Status section */}
      <div style={{ borderTop: "1px solid var(--border)", paddingTop: "2rem" }}>
        {lecture.status === "completed" && (
          <div style={{ textAlign: "center" }}>
            <p style={{ fontSize: "0.9375rem", color: "var(--gray-500)", margin: "0 0 1.25rem" }}>
              분석이 완료되었습니다. 리포트를 확인해보세요.
            </p>
            <Link href={`/lectures/${id}/report`} className="btn-primary">
              분석 리포트 보기 →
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


