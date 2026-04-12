"use client";

import Link from "next/link";
import { UploadForm } from "./_components/upload-form";

export default function NewLecturePage() {
  const handleSubmit = async (formData: FormData) => {
    const response = await fetch("/api/lectures", {
      method: "POST",
      body: formData,
    });
    const result = await response.json();
    if (result.success) {
      window.location.href = `/lectures/${result.data.id}`;
    }
  };

  return (
    <div style={{ maxWidth: 640, margin: "0 auto" }}>
      <div className="page-header">
        <Link href="/dashboard" className="page-header-back">
          ← 강의 목록
        </Link>
        <h1 className="page-header-title">새 강의 업로드</h1>
        <p className="page-header-desc">
          강의 녹음과 자료를 업로드하면 AI가 분석합니다
        </p>
      </div>
      <div className="content-card" style={{ padding: "2rem" }}>
        <UploadForm onSubmit={handleSubmit} />
      </div>
    </div>
  );
}
