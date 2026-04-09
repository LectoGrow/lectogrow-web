import { LectureList } from "./_components/lecture-list";

// TODO: 실제 Supabase 연동 시 서버 컴포넌트에서 직접 데이터 fetch
export default function DashboardPage() {
  // stub: 빈 배열로 렌더링 — 실제 연동 시 API 호출로 교체
  return (
    <div>
      <h1>내 강의</h1>
      <a href="/dashboard/new">새 강의 업로드</a>
      <LectureList lectures={[]} />
    </div>
  );
}

