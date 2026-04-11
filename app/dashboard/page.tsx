import Link from "next/link";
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
      <div className="page-header">
        <div className="page-header-row">
          <h1 className="page-header-title">내 강의</h1>
          <Link href="/dashboard/new" className="btn-primary">
            새 강의 업로드 →
          </Link>
        </div>
      </div>
      <LectureList lectures={lectures} />
    </div>
  );
}
