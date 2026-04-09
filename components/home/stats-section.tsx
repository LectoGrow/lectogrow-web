const stats = [
  { value: "200+", label: "강사들이 사용 중" },
  { value: "98%", label: "분석 정확도" },
  { value: "3분", label: "평균 분석 시간" },
  { value: "10K+", label: "분석된 강의 수" },
];

export function StatsSection() {
  return (
    <section className="section-orange" style={{ padding: "3.5rem 1.5rem" }}>
      <div style={{ maxWidth: 900, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "2rem", textAlign: "center" }}>
        {stats.map((s) => (
          <div key={s.label}>
            <p style={{ fontSize: "2.25rem", fontWeight: 800, color: "#ea580c", letterSpacing: "-0.02em", margin: "0 0 0.25rem" }}>{s.value}</p>
            <p style={{ fontSize: "0.875rem", color: "#92400e", fontWeight: 500, margin: 0 }}>{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
