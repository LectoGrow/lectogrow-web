import { LectureList } from "./_components/lecture-list";
import { supabaseClient } from "@/lib/supabase";
import { getCurrentUserId } from "@/lib/auth";
import type { LectureRow } from "@/lib/types";
import { toLecture } from "@/lib/types";

export default async function DashboardPage() {
  const userId = await getCurrentUserId();

  const { data, error } = await supabaseClient
    .from("lectures")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  const lectures = error
    ? []
    : (data ?? []).map((row) => toLecture(row as LectureRow));

  return (
    <div>
      <h1>내 강의</h1>
      <a href="/dashboard/new">새 강의 업로드</a>
      <LectureList lectures={lectures} />
    </div>
  );
}
