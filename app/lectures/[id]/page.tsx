import { LectureStatusBadge } from "../_components/lecture-status-badge";

// TODO: 실제 Supabase 연동 시 서버 컴포넌트 데이터 fetch
export default async function LectureDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // stub 데이터 — 실제 연동 시 API 또는 DB 직접 조회로 교체
  return (
    <div>
      <h1>강의 상세</h1>
      <p>강의 ID: {id}</p>
      <LectureStatusBadge status="processing" />
      <a href={`/lectures/${id}/report`}>리포트 보기</a>
    </div>
  );
}

