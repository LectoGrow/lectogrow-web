import Link from "next/link";
import { UserButton } from "@clerk/nextjs";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <header className="app-nav">
        <div
          style={{
            maxWidth: 1100,
            margin: "0 auto",
            padding: "0 1.5rem",
            height: "4rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Link
            href="/dashboard"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              textDecoration: "none",
            }}
          >
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                background: "var(--orange)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff",
                fontWeight: 900,
                fontSize: 14,
              }}
            >
              L
            </div>
            <span
              style={{
                fontWeight: 700,
                fontSize: "1.0625rem",
                color: "var(--gray-900)",
                letterSpacing: "-0.01em",
              }}
            >
              LectoGrow
            </span>
          </Link>

          <nav
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.75rem",
            }}
          >
            <Link
              href="/dashboard"
              className="btn-outline"
              style={{
                padding: "0.5rem 1.125rem",
                fontSize: "0.875rem",
              }}
            >
              강의 목록
            </Link>
            <Link
              href="/dashboard/new"
              className="btn-primary"
              style={{
                padding: "0.5rem 1.125rem",
                fontSize: "0.875rem",
              }}
            >
              새 강의 업로드
            </Link>
            <UserButton />
          </nav>
        </div>
      </header>

      <main
        style={{
          maxWidth: 1100,
          margin: "0 auto",
          padding: "6rem 1.5rem 3rem",
        }}
      >
        {children}
      </main>
    </>
  );
}
