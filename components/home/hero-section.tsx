export function HeroSection() {
  return (
    <section style={{
      background: "linear-gradient(180deg, #fff7ed 0%, #ffffff 60%)",
      paddingTop: "8rem",
      paddingBottom: "5rem",
      textAlign: "center",
    }}>
      <div style={{ maxWidth: 720, margin: "0 auto", padding: "0 1.5rem" }}>

        {/* Badge */}
        <div style={{ marginBottom: "1.5rem" }}>
          <span className="orange-pill">✨ AI 기반 강의 분석</span>
        </div>

        {/* Headline */}
        <h1 style={{
          fontSize: "clamp(2.5rem, 5vw, 4rem)",
          fontWeight: 800,
          lineHeight: 1.1,
          letterSpacing: "-0.03em",
          color: "#111827",
          margin: "0 0 1.25rem",
        }}>
          <span style={{ display: "block", whiteSpace: "nowrap" }}>강의를 업로드하면 <span className="text-orange-gradient">AI가 피드백</span>을</span>
          <span style={{ display: "block" }}>자동으로 드립니다.</span>
        </h1>

        {/* Sub */}
        <p style={{ fontSize: "1.125rem", color: "#6b7280", lineHeight: 1.7, margin: "0 0 2.5rem", maxWidth: 520, marginLeft: "auto", marginRight: "auto" }}>
          녹음 파일과 슬라이드를 올리면 커버리지 분석, 전달력 평가,
          AI 보강 제안을 리포트로 받아보세요.줘
        </p>

        {/* CTA row */}
        <div style={{ display: "flex", gap: "0.875rem", justifyContent: "center", flexWrap: "wrap" }}>
          <a href="/dashboard/new" className="btn-primary">
            강의 분석 시작하기 →
          </a>
        </div>
      </div>
    </section>
  );
}
