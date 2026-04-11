"use client";

import { useState } from "react";

interface UploadFormProps {
  onSubmit: (formData: FormData) => void;
}

export function UploadForm({ onSubmit }: UploadFormProps) {
  const [audioName, setAudioName] = useState<string | null>(null);
  const [slideName, setSlideName] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);
    await onSubmit(formData);
    setIsSubmitting(false);
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* 강의 제목 */}
      <div style={{ marginBottom: "1.5rem" }}>
        <label htmlFor="title" className="form-label">강의 제목</label>
        <input
          id="title"
          name="title"
          type="text"
          required
          className="form-input"
          placeholder="예: GPU프로그래밍 1주차"
        />
      </div>

      {/* 강의 녹음 파일 — label = upload-zone, input hidden inside */}
      <div style={{ marginBottom: "1.5rem" }}>
        <label
          htmlFor="audioFile"
          className={`upload-zone${audioName ? " upload-zone--active" : ""}`}
        >
          <svg
            className="upload-zone-icon"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9 9l10.5-3m0 6.553v3.75a2.25 2.25 0 0 1-1.632 2.163l-1.32.377a1.803 1.803 0 1 1-.99-3.467l2.31-.66a2.25 2.25 0 0 0 1.632-2.163Zm0 0V2.25L9 5.25v10.303m0 0v3.75a2.25 2.25 0 0 1-1.632 2.163l-1.32.377a1.803 1.803 0 0 1-.99-3.467l2.31-.66A2.25 2.25 0 0 0 9 15.553Z"
            />
          </svg>
          {audioName ? (
            <span className="upload-zone-filename">{audioName}</span>
          ) : (
            <>
              <span className="upload-zone-text">강의 녹음 파일</span>
              <span className="upload-zone-hint">mp3, mp4 지원 · 클릭하거나 드래그해서 선택 (선택)</span>
            </>
          )}
          <input
            id="audioFile"
            name="audioFile"
            type="file"
            aria-label="강의 녹음 파일"
            accept=".mp3,.mp4,audio/mpeg,video/mp4"
            style={{ display: "none" }}
            onChange={(e) => setAudioName(e.target.files?.[0]?.name ?? null)}
          />
        </label>
      </div>

      {/* 강의자료 파일 — label = upload-zone, input hidden inside */}
      <div style={{ marginBottom: "1.5rem" }}>
        <label
          htmlFor="slideFile"
          className={`upload-zone${slideName ? " upload-zone--active" : ""}`}
        >
          <svg
            className="upload-zone-icon"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"
            />
          </svg>
          {slideName ? (
            <span className="upload-zone-filename">{slideName}</span>
          ) : (
            <>
              <span className="upload-zone-text">강의자료 파일</span>
              <span className="upload-zone-hint">PDF, PPT 지원 · 클릭하거나 드래그해서 선택 (선택)</span>
            </>
          )}
          <input
            id="slideFile"
            name="slideFile"
            type="file"
            aria-label="강의자료 파일"
            accept=".pdf,.ppt,.pptx,application/pdf,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation"
            style={{ display: "none" }}
            onChange={(e) => setSlideName(e.target.files?.[0]?.name ?? null)}
          />
        </label>
      </div>

      <p style={{ fontSize: "0.75rem", color: "#d97706", fontWeight: 500, margin: "0 0 1.5rem" }}>
        ※ 강의 녹음 파일 또는 강의자료 파일 중 하나는 반드시 업로드해야 합니다
      </p>

      <button
        type="submit"
        className="btn-primary"
        disabled={isSubmitting}
        style={{ width: "100%", justifyContent: "center", opacity: isSubmitting ? 0.6 : 1 }}
      >
        {isSubmitting ? "업로드 중..." : "업로드"}
      </button>
    </form>
  );
}




