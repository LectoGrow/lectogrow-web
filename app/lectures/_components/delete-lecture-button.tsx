"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface DeleteLectureButtonProps {
  lectureId: string;
}

export function DeleteLectureButton({ lectureId }: DeleteLectureButtonProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();

  const handleDelete = async () => {
    if (!confirm("강의를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.")) {
      return;
    }

    setIsDeleting(true);
    try {
      const response = await fetch(`/api/lectures/${lectureId}`, {
        method: "DELETE",
      });
      const result = await response.json() as { success: boolean; error?: string };

      if (result.success) {
        router.push("/dashboard");
        router.refresh();
      } else {
        alert(`삭제 실패: ${result.error ?? "알 수 없는 오류"}`);
        setIsDeleting(false);
      }
    } catch {
      alert("삭제 중 오류가 발생했습니다.");
      setIsDeleting(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={isDeleting}
      style={{
        padding: "0.5rem 1rem",
        fontSize: "0.8125rem",
        fontWeight: 600,
        color: "#dc2626",
        background: "transparent",
        border: "1px solid #fca5a5",
        borderRadius: 8,
        cursor: isDeleting ? "not-allowed" : "pointer",
        opacity: isDeleting ? 0.6 : 1,
        transition: "background 0.15s",
      }}
      onMouseEnter={(e) => {
        if (!isDeleting) {
          (e.currentTarget as HTMLButtonElement).style.background = "#fef2f2";
        }
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLButtonElement).style.background = "transparent";
      }}
    >
      {isDeleting ? "삭제 중..." : "강의 삭제"}
    </button>
  );
}

