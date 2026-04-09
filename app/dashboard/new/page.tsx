"use client";

import { UploadForm } from "./_components/upload-form";

export default function NewLecturePage() {
  const handleSubmit = async (formData: FormData) => {
    // TODO: 실제 API 호출로 교체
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
    <div>
      <h1>강의 업로드</h1>
      <UploadForm onSubmit={handleSubmit} />
    </div>
  );
}

