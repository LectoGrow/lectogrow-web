import { LectureStatusBadge } from "../_components/lecture-status-badge";
import { supabaseClient } from "@/lib/supabase";
import { getCurrentUserId } from "@/lib/auth";
import { notFound } from "next/navigation";
import type { LectureRow } from "@/lib/types";
import { toLecture } from "@/lib/types";

export default async function LectureDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const userId = await getCurrentUserId();

  const { data, error } = await supabaseClient
    .from("lectures")
    .select("*")
    .eq("id", id)
    .eq("user_id", userId)
    .single();

  if (error || !data) {
    notFound();
  }

  const lecture = toLecture(data as LectureRow);

  return (
    <div>
      <h1>강의 상세</h1>
      <p>강의 ID: {id}</p>
      <h2>{lecture.title}</h2>
      <LectureStatusBadge status={lecture.status} />
      <a href={`/lectures/${id}/report`}>리포트 보기</a>
    </div>
  );
}
