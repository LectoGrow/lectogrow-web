const steps = [
  { n: "1", icon: "📤", title: "파일 업로드", desc: "녹음 파일(mp3/mp4)과 슬라이드(PDF/PPT)를 업로드합니다. 하나만 있어도 됩니다." },
  { n: "2", icon: "🤖", title: "AI 분석", desc: "AI가 음성을 전사하고 슬라이드와 교차 분석합니다. 약 3분 소요됩니다." },
  { n: "3", icon: "📋", title: "리포트 확인", desc: "커버리지, 전달력, AI 보강 제안이 담긴 상세 리포트를 확인합니다." },
  { n: "4", icon: "🚀", title: "강의 개선", desc: "AI 제안을 다음 강의에 적용해 지속적으로 품질을 높여나가세요." },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="section-gray" style={{ padding: "5rem 1.5rem" }}>
      <div style={{ maxWidth: 960, margin: "0 auto" }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "3rem" }}>
          <span className="orange-pill" style={{ marginBottom: "1rem", display: "inline-flex" }}>사용 방법</span>
          <h2 style={{ fontSize: "clamp(1.75rem, 3.5vw, 2.5rem)", fontWeight: 800, letterSpacing: "-0.025em", color: "#111827", margin: "0.75rem 0 0" }}>
            4단계로 끝납니다
          </h2>
        </div>

        {/* Steps */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "1.25rem" }}>
          {steps.map((s) => (
            <div key={s.n} className="feature-card" style={{ textAlign: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", justifyContent: "center", marginBottom: "1rem" }}>
                <span className="step-pill">{s.n}</span>
                <span style={{ fontSize: 22 }}>{s.icon}</span>
              </div>
              <h3 style={{ fontWeight: 700, color: "#111827", fontSize: "0.9375rem", margin: "0 0 0.5rem" }}>{s.title}</h3>
              <p style={{ fontSize: "0.875rem", color: "#6b7280", lineHeight: 1.65, margin: 0 }}>{s.desc}</p>
            </div>
          ))}
        </div>

        <div style={{ textAlign: "center", marginTop: "3rem" }}>
          <a href="/dashboard/new" className="btn-primary">지금 바로 시작하기 →</a>
        </div>
      </div>
    </section>
  );
}
