"use client";

export function Navbar() {
  return (
    <header className="site-nav">
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 1.5rem", height: "4rem", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        {/* Logo */}
        <a href="/" style={{ display: "flex", alignItems: "center", gap: "0.5rem", textDecoration: "none" }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: "#f97316", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 900, fontSize: 14 }}>
            L
          </div>
          <span style={{ fontWeight: 700, fontSize: "1.0625rem", color: "#111827", letterSpacing: "-0.01em" }}>LectoGrow</span>
        </a>

        {/* Nav links */}
        <nav style={{ display: "flex", alignItems: "center", gap: "2rem" }}>
          <a href="#features" style={{ color: "#6b7280", fontWeight: 500, fontSize: "0.9375rem", textDecoration: "none" }}>기능</a>
          <a href="#how-it-works" style={{ color: "#6b7280", fontWeight: 500, fontSize: "0.9375rem", textDecoration: "none" }}>사용 방법</a>
          <a href="#pricing" style={{ color: "#6b7280", fontWeight: 500, fontSize: "0.9375rem", textDecoration: "none" }}>요금제</a>
        </nav>

        {/* CTA */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <a href="/sign-in" style={{ color: "#6b7280", fontWeight: 500, fontSize: "0.9375rem", textDecoration: "none" }}>로그인</a>
          <a href="/dashboard" className="btn-primary" style={{ padding: "0.5rem 1.125rem", fontSize: "0.875rem" }}>
            무료로 시작
          </a>
        </div>
      </div>
    </header>
  );
}
