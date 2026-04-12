const plans = [
  {
    name: "무료",
    price: "₩0",
    desc: "개인 강사 및 체험용",
    cta: "무료로 시작",
    href: "/dashboard",
    highlight: false,
    features: ["월 5회 강의 분석", "슬라이드 커버리지 분석", "기본 전달력 분석", "리포트 30일 보관"],
    locked:   ["AI 보강 제안", "우선 처리"],
  },
  {
    name: "Pro",
    price: "₩29,000",
    period: "/ 월",
    desc: "전문 강사, 무제한 사용",
    cta: "Pro 시작하기",
    href: "/dashboard",
    highlight: true,
    badge: "가장 인기",
    features: ["무제한 강의 분석", "슬라이드 커버리지 분석", "심층 전달력 분석", "AI 보강 제안", "우선 처리 (빠른 분석)", "리포트 무기한 보관"],
    locked: [],
  },
];

export function PricingSection() {
  return (
    <section id="pricing" className="section-white" style={{ padding: "5rem 1.5rem" }}>
      <div style={{ maxWidth: 700, margin: "0 auto" }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "3rem" }}>
          <span className="orange-pill" style={{ marginBottom: "1rem", display: "inline-flex" }}>요금제</span>
          <h2 style={{ fontSize: "clamp(1.75rem, 3.5vw, 2.5rem)", fontWeight: 800, letterSpacing: "-0.025em", color: "#111827", margin: "0.75rem 0 0" }}>
            합리적인 가격으로 시작하세요
          </h2>
        </div>

        {/* Cards */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.25rem" }}>
          {plans.map((p) => (
            <div
              key={p.name}
              style={{
                background: "#ffffff",
                border: p.highlight ? "2px solid #f97316" : "1.5px solid #e5e7eb",
                borderRadius: "0.875rem",
                padding: "1.75rem",
                position: "relative",
                boxShadow: p.highlight ? "0 0 0 4px rgba(249,115,22,0.08), 0 8px 32px rgba(249,115,22,0.12)" : "0 1px 3px rgba(0,0,0,0.07)",
              }}
            >
              {p.highlight && p.badge && (
                <div style={{ position: "absolute", top: -14, left: "50%", transform: "translateX(-50%)" }}>
                  <span style={{ background: "#f97316", color: "#fff", fontSize: "0.75rem", fontWeight: 700, padding: "0.3rem 0.875rem", borderRadius: 9999, boxShadow: "0 2px 8px rgba(249,115,22,0.4)", whiteSpace: "nowrap" }}>
                    {p.badge}
                  </span>
                </div>
              )}
              <p style={{ fontSize: "0.875rem", fontWeight: 600, color: "#6b7280", margin: "0 0 0.5rem" }}>{p.name}</p>
              <div style={{ display: "flex", alignItems: "baseline", gap: 4, marginBottom: "0.375rem" }}>
                <span style={{ fontSize: "2rem", fontWeight: 800, color: "#111827", letterSpacing: "-0.02em" }}>{p.price}</span>
                {p.period && <span style={{ fontSize: "0.875rem", color: "#9ca3af" }}>{p.period}</span>}
              </div>
              <p style={{ fontSize: "0.875rem", color: "#6b7280", margin: "0 0 1.25rem" }}>{p.desc}</p>
              <a href={p.href} className={p.highlight ? "btn-primary" : "btn-outline"} style={{ width: "100%", marginBottom: "1.25rem", justifyContent: "center" }}>
                {p.cta}
              </a>
              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "0.625rem" }}>
                {p.features.map((f) => (
                  <li key={f} style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.875rem", color: "#374151" }}>
                    <span style={{ color: "#f97316", fontWeight: 700, fontSize: "1rem" }}>✓</span> {f}
                  </li>
                ))}
                {p.locked.map((f) => (
                  <li key={f} style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.875rem", color: "#d1d5db" }}>
                    <span style={{ fontSize: "0.875rem" }}>✕</span> {f}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
