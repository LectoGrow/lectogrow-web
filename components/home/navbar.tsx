"use client";

import Link from "next/link";
import { Show, UserButton } from "@clerk/nextjs";

export function Navbar() {
  return (
    <header className="site-nav">
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 1.5rem", height: "4rem", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        {/* Logo */}
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: "0.5rem", textDecoration: "none" }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: "#f97316", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 900, fontSize: 14 }}>
            L
          </div>
          <span style={{ fontWeight: 700, fontSize: "1.0625rem", color: "#111827", letterSpacing: "-0.01em" }}>LectoGrow</span>
        </Link>

        {/* CTA */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <Show when="signed-out">
            <Link href="/sign-in" className="btn-outline" style={{ padding: "0.5rem 1.125rem", fontSize: "0.875rem" }}>
              로그인
            </Link>
            <Link href="/sign-up" className="btn-primary" style={{ padding: "0.5rem 1.125rem", fontSize: "0.875rem" }}>
              시작하기
            </Link>
          </Show>
          <Show when="signed-in">
            <Link href="/dashboard" className="btn-primary" style={{ padding: "0.5rem 1.125rem", fontSize: "0.875rem" }}>
              강의 목록
            </Link>
            <UserButton />
          </Show>
        </div>
      </div>
    </header>
  );
}
