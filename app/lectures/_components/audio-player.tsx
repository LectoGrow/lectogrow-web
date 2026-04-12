"use client";

import { useState, useEffect, useRef } from "react";

interface AudioPlayerProps {
  lectureId: string;
}

/**
 * 오디오 파일을 재생하는 플레이어.
 * /api/lectures/[id]/files에서 signed URL을 가져와 <audio> 태그로 재생.
 * 강의 상세 페이지(/lectures/[id])에서 사용.
 */
export function AudioPlayer({ lectureId }: AudioPlayerProps) {
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    fetch(`/api/lectures/${lectureId}/files`)
      .then((res) => res.json())
      .then((body: { success: boolean; data?: { audioUrl: string | null } }) => {
        if (body.success && body.data?.audioUrl) {
          setAudioUrl(body.data.audioUrl);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [lectureId]);

  if (loading) {
    return (
      <div className="content-card" style={{ padding: "1rem 1.25rem" }}>
        <p style={{ fontSize: "0.875rem", color: "var(--gray-400)", margin: 0 }}>로딩 중...</p>
      </div>
    );
  }

  if (!audioUrl) return null;

  return (
    <div className="content-card" style={{ padding: "1rem 1.25rem", marginBottom: "1rem" }}>
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: "0.75rem",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <div style={{
            width: 36,
            height: 36,
            borderRadius: 8,
            background: "var(--orange-light)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}>
            <svg width="18" height="18" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="var(--orange-dark)">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 9l10.5-3m0 6.553v3.75a2.25 2.25 0 0 1-1.632 2.163l-1.32.377a1.803 1.803 0 1 1-.99-3.467l2.31-.66a2.25 2.25 0 0 0 1.632-2.163Zm0 0V2.25L9 5.25v10.303m0 0v3.75a2.25 2.25 0 0 1-1.632 2.163l-1.32.377a1.803 1.803 0 0 1-.99-3.467l2.31-.66A2.25 2.25 0 0 0 9 15.553Z" />
            </svg>
          </div>
          <p style={{ fontWeight: 700, fontSize: "0.875rem", color: "var(--gray-900)", margin: 0 }}>
            강의 녹음 재생
          </p>
        </div>
        <a
          href={audioUrl}
          download
          className="btn-outline"
          style={{ fontSize: "0.75rem", padding: "0.25rem 0.75rem" }}
        >
          다운로드
        </a>
      </div>
      <audio ref={audioRef} controls src={audioUrl} style={{ width: "100%" }} />
    </div>
  );
}

