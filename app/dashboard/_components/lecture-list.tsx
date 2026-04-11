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

export function LectureList({ lectures }: LectureListProps) {
  if (lectures.length === 0) {
    return (
      <div className="empty-state">
        <p className="empty-state-title">등록된 강의가 없습니다</p>
        <p className="empty-state-desc">첫 강의를 업로드해보세요</p>
        <a href="/dashboard/new" className="btn-primary">
          강의 업로드하기 →
        </a>
      </div>
    );
  }

  return (
    <div className="lecture-list">
      {lectures.map((lecture) => (
        <a
          key={lecture.id}
          href={`/lectures/${lecture.id}`}
          className="lecture-row"
        >
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{
              fontWeight: 700,
              fontSize: "0.9375rem",
              color: "var(--gray-900)",
              margin: "0 0 0.3125rem",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}>
              {lecture.title}
            </p>
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              flexWrap: "wrap",
            }}>
              <span style={{ fontSize: "0.75rem", color: "var(--gray-400)" }}>
                {new Date(lecture.createdAt).toLocaleDateString("ko-KR")}
              </span>
              <span className={`status-badge ${STATUS_CLASS[lecture.status]}`}>
                {STATUS_LABELS[lecture.status]}
              </span>
            </div>
          </div>
          <span style={{
            fontSize: "0.875rem",
            color: "var(--orange)",
            fontWeight: 600,
            flexShrink: 0,
            marginLeft: "1rem",
          }}>
            보기 →
          </span>
        </a>
      ))}
    </div>
  );
}


