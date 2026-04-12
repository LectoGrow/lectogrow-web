export function Footer() {
  return (
    <footer style={{ background: "#111827", color: "#9ca3af", padding: "3.5rem 1.5rem 2rem" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "3rem", marginBottom: "3rem" }}>
          {/* Brand */}
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.875rem" }}>
              <div style={{ width: 28, height: 28, borderRadius: 7, background: "#f97316", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 900, fontSize: 12 }}>L</div>
              <span style={{ fontWeight: 700, color: "#f9fafb", fontSize: "1rem" }}>LectoGrow</span>
            </div>
            <p style={{ fontSize: "0.875rem", lineHeight: 1.65, maxWidth: 280, margin: 0 }}>
              강의 녹음과 슬라이드를 업로드하면 AI가 자동으로 분석 리포트를 제공합니다.
            </p>
          </div>
        </div>
        <div style={{ borderTop: "1px solid #1f2937", paddingTop: "1.5rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <p style={{ fontSize: "0.8125rem", margin: 0 }}>© 2026 LectoGrow. All rights reserved.</p>
          <p style={{ fontSize: "0.8125rem", color: "#f97316", fontWeight: 600, margin: 0 }}>강의를 더 잘 가르치세요 🚀</p>
        </div>
      </div>
    </footer>
  );
}
