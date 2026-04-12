"use client";

import { useState, useEffect } from "react";

interface PdfViewerProps {
  lectureId: string;
}

/**
 * PDF 파일을 iframe으로 보여주는 뷰어.
 * 브라우저 내장 PDF 뷰어로 페이지 넘기기 가능.
 * 강의 상세 페이지(/lectures/[id])에서 사용.
 */
export function PdfViewer({ lectureId }: PdfViewerProps) {
  const [slideUrl, setSlideUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/lectures/${lectureId}/files`)
      .then((res) => res.json())
      .then((body: { success: boolean; data?: { slideUrl: string | null } }) => {
        if (body.success && body.data?.slideUrl) {
          setSlideUrl(body.data.slideUrl);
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

  if (!slideUrl) return null;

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
            background: "#eff6ff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}>
            <svg width="18" height="18" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="#2563eb">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
            </svg>
          </div>
          <p style={{ fontWeight: 700, fontSize: "0.875rem", color: "var(--gray-900)", margin: 0 }}>
            강의자료 보기
          </p>
        </div>
        <a
          href={slideUrl}
          download
          className="btn-outline"
          style={{ fontSize: "0.75rem", padding: "0.25rem 0.75rem" }}
        >
          다운로드
        </a>
      </div>
      <iframe
        src={slideUrl}
        title="강의자료 PDF"
        style={{ width: "100%", height: 600, border: "1px solid var(--border)", borderRadius: 8 }}
      />
    </div>
  );
}

