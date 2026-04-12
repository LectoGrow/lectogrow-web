"use client";

import { useEffect } from "react";
import type { LectureStatus } from "@/lib/types";

interface StatusPollerProps {
  lectureId: string;
  status: LectureStatus;
  intervalMs?: number;
}

/**
 * processing 상태일 때 5초 간격으로 페이지를 새로고침하여
 * 서버 컴포넌트가 최신 상태를 렌더링하게 한다.
 *
 * FastAPI AI 서버는 분석 완료 시 DB만 업데이트하므로,
 * Next.js 서버 컴포넌트가 매 새로고침 때 DB에서 최신 status를 읽는다.
 */
export function StatusPoller({
  lectureId,
  status,
  intervalMs = 5000,
}: StatusPollerProps) {
  useEffect(() => {
    if (status !== "processing") return;

    const timer = setInterval(() => {
      window.location.reload();
    }, intervalMs);

    return () => clearInterval(timer);
  }, [lectureId, status, intervalMs]);

  return null;
}

