"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import type { LectureStatus } from "@/lib/types";

interface StatusPollerProps {
  lectureId: string;
  status: LectureStatus;
  intervalMs?: number;
}

/**
 * uploaded(대기) / processing(분석중) 상태일 때 주기적으로 API를 폴링하여
 * 상태가 변경되면 router.refresh()로 서버 컴포넌트만 재실행한다.
 *
 * - window.location.reload()와 달리 페이지 깜빡임 없음
 * - completed / failed 상태가 되면 폴링 자동 중단
 */
export function StatusPoller({
  lectureId,
  status,
  intervalMs = 4000,
}: StatusPollerProps) {
  const router = useRouter();
  const statusRef = useRef(status);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  useEffect(() => {
    if (status !== "processing" && status !== "uploaded") return;

    const check = async () => {
      try {
        const res = await fetch(`/api/lectures/${lectureId}`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const body = await res.json() as { success: boolean; data?: { status: LectureStatus } };
        if (body.success && body.data && body.data.status !== statusRef.current) {
          router.refresh();
        }
      } catch {
        // 네트워크 오류 시 다음 폴링에서 재시도
      }
    };

    const timer = setInterval(check, intervalMs);
    return () => clearInterval(timer);
  }, [lectureId, status, intervalMs, router]);

  return null;
}

