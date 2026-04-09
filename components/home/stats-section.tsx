// TODO: 실제 서비스 지표로 값 업데이트 예정
const stats = [
  { value: "98%",  label: "분석 정확도",      note: "TODO: 실측값으로 교체" },
  { value: "3분",  label: "평균 분석 시간",    note: "TODO: 실측값으로 교체" },
  { value: "5가지", label: "지원 파일 형식",   note: "mp3 · mp4 · pdf · ppt · pptx" },
  { value: "3종",  label: "분석 리포트 항목",  note: "커버리지 · 전달력 · AI 제안" },
];

export function StatsSection() {
  return (
    <section className="section-orange" style={{ padding: "3.5rem 1.5rem" }}>
      <div style={{ maxWidth: 900, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "2rem", textAlign: "center" }}>
        {stats.map((s) => (
          <div key={s.label}>
            <p style={{ fontSize: "2.25rem", fontWeight: 800, color: "#ea580c", letterSpacing: "-0.02em", margin: "0 0 0.25rem" }}>
              {s.value}
            </p>
            <p style={{ fontSize: "0.875rem", color: "#92400e", fontWeight: 600, margin: "0 0 0.25rem" }}>
              {s.label}
            </p>
            <p style={{ fontSize: "0.75rem", color: "#b45309", fontWeight: 400, margin: 0, opacity: 0.8 }}>
              {s.note}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
