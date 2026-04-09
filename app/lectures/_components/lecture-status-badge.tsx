"use client";

import type { LectureStatus } from "@/lib/types";

interface LectureStatusBadgeProps {
  status: LectureStatus;
}

const STATUS_LABELS: Record<LectureStatus, string> = {
  uploaded: "업로드됨",
  processing: "분석 중",
  completed: "분석 완료",
  failed: "분석 실패",
};

export function LectureStatusBadge({ status }: LectureStatusBadgeProps) {
  return <span>{STATUS_LABELS[status]}</span>;
}

