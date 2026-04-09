// TODO: 실제 Supabase 연동 시 서버 컴포넌트 데이터 fetch
export default async function ReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <div>
      <h1>분석 리포트</h1>
      <p>강의 ID: {id}</p>
      {/* TODO: CoverageReport, DeliveryReport, SuggestionsReport 컴포넌트 배치 */}
      <p>리포트 컴포넌트가 여기에 배치됩니다</p>
    </div>
  );
}

