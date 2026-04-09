const features = [
  { icon: "📊", title: "슬라이드 커버리지", desc: "각 슬라이드가 강의에서 충분히 설명됐는지 자동 분석합니다." },
  { icon: "🎙️", title: "전달력 분석", desc: "말하기 속도, 반복 표현, 핵심 누락, 강점 구간을 구간별로 분석합니다." },
  { icon: "💡", title: "AI 보강 제안", desc: "슬라이드별 내용 보강, 예시 추가, 구조 개선 제안을 받아보세요." },
  { icon: "⚡", title: "빠른 분석 완료", desc: "업로드 후 평균 3분 이내에 전체 리포트가 완성됩니다." },
  { icon: "📁", title: "다양한 파일 형식", desc: "MP3, MP4 음성/영상과 PDF, PPT, PPTX 슬라이드를 모두 지원합니다." },
  { icon: "📈", title: "강의 이력 관리", desc: "모든 강의의 분석 결과를 대시보드에서 한눈에 관리합니다." },
];

export function FeaturesSection() {
  return (
    <section id="features" className="section-white" style={{ padding: "5rem 1.5rem" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "3rem" }}>
          <span className="orange-pill" style={{ marginBottom: "1rem", display: "inline-flex" }}>핵심 기능</span>
          <h2 style={{ fontSize: "clamp(1.75rem, 3.5vw, 2.5rem)", fontWeight: 800, letterSpacing: "-0.025em", color: "#111827", margin: "0.75rem 0 0" }}>
            강의 개선에 필요한 모든 분석
          </h2>
        </div>

        {/* Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1.25rem" }}>
          {features.map((f) => (
            <div key={f.title} className="feature-card">
              <div style={{ width: 44, height: 44, borderRadius: 10, background: "#fff7ed", border: "1px solid #fed7aa", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, marginBottom: "1rem" }}>
                {f.icon}
              </div>
              <h3 style={{ fontWeight: 700, color: "#111827", fontSize: "0.9375rem", margin: "0 0 0.5rem" }}>{f.title}</h3>
              <p style={{ fontSize: "0.875rem", color: "#6b7280", lineHeight: 1.65, margin: 0 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
