export function CtaSection() {
  return (
    <section className="section-orange" style={{ padding: "5rem 1.5rem", textAlign: "center" }}>
      <div style={{ maxWidth: 600, margin: "0 auto" }}>
        <h2 style={{ fontSize: "clamp(1.75rem, 3.5vw, 2.5rem)", fontWeight: 800, letterSpacing: "-0.025em", color: "#111827", margin: "0 0 1rem" }}>
          지금 바로 강의를 분석해보세요
        </h2>
        <p style={{ color: "#6b7280", fontSize: "1.0625rem", lineHeight: 1.65, margin: "0 0 2rem" }}>
          녹음 파일이나 슬라이드를 업로드하면 바로 분석이 시작됩니다.
        </p>
        <div style={{ display: "flex", gap: "0.875rem", justifyContent: "center", flexWrap: "wrap" }}>
          <a href="/dashboard/new" className="btn-primary">강의 분석 시작하기 →</a>
          <a href="/dashboard" className="btn-outline">대시보드 보기</a>
        </div>
      </div>
    </section>
  );
}
