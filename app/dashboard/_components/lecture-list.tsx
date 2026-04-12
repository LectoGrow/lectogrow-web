"use client";

import type { Lecture, LectureStatus } from "@/lib/types";

interface LectureListProps {
  lectures: Lecture[];
}

const STATUS_LABELS: Record<LectureStatus, string> = {
  uploaded: "업로드됨",
  processing: "분석 중",
  completed: "분석 완료",
  failed: "분석 실패",
};

const STATUS_CLASS: Record<LectureStatus, string> = {
  uploaded: "status-uploaded",
  processing: "status-processing",
  completed: "status-completed",
  failed: "status-failed",
};

const STATUS_BORDER: Record<LectureStatus, string> = {
  uploaded: "#bfdbfe",
  processing: "var(--orange-border)",
  completed: "#bbf7d0",
  failed: "#fecaca",
};

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function LectureList({ lectures }: LectureListProps) {
  if (lectures.length === 0) {
    return (
      <div className="empty-state">
        <p className="empty-state-title">등록된 강의가 없습니다</p>
        <p className="empty-state-desc">첫 강의를 업로드해보세요</p>
        <a href="/dashboard/new" className="btn-primary">
          강의 업로드하기
        </a>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.625rem" }}>
      {lectures.map((lecture) => (
        <a
          key={lecture.id}
          href={`/lectures/${lecture.id}`}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "1rem",
            padding: "1rem 1.25rem",
            background: "var(--white)",
            border: "1.5px solid var(--border)",
            borderLeft: `4px solid ${STATUS_BORDER[lecture.status]}`,
            borderRadius: "0.75rem",
            textDecoration: "none",
            color: "inherit",
            transition: "box-shadow 0.15s ease, border-color 0.15s ease",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLAnchorElement).style.boxShadow = "0 2px 12px rgba(0,0,0,0.07)";
            (e.currentTarget as HTMLAnchorElement).style.borderColor = STATUS_BORDER[lecture.status];
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLAnchorElement).style.boxShadow = "none";
            (e.currentTarget as HTMLAnchorElement).style.borderColor = "var(--border)";
            (e.currentTarget as HTMLAnchorElement).style.borderLeftColor = STATUS_BORDER[lecture.status];
          }}
        >
          {/* 콘텐츠 */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{
              fontWeight: 700,
              fontSize: "0.9375rem",
              color: "var(--gray-900)",
              margin: "0 0 0.375rem",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}>
              {lecture.title}
            </p>
            <div style={{ display: "flex", alignItems: "center", gap: "0.625rem", flexWrap: "wrap" }}>
              <span className={`status-badge ${STATUS_CLASS[lecture.status]}`}>
                {STATUS_LABELS[lecture.status]}
              </span>
              <span style={{
                fontSize: "0.75rem",
                color: "var(--gray-400)",
              }}>
                {formatDate(lecture.createdAt)}
              </span>
            </div>
          </div>

          {/* 우측 chevron */}
          <svg
            width="16"
            height="16"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="var(--gray-400)"
            style={{ flexShrink: 0 }}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
          </svg>
        </a>
      ))}
    </div>
  );
}




