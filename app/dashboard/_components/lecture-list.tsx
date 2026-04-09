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

export function LectureList({ lectures }: LectureListProps) {
  if (lectures.length === 0) {
    return <p>등록된 강의가 없습니다</p>;
  }

  return (
    <ul>
      {lectures.map((lecture) => (
        <li key={lecture.id}>
          <a href={`/lectures/${lecture.id}`}>
            <span>{lecture.title}</span>
            <span>{STATUS_LABELS[lecture.status]}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

