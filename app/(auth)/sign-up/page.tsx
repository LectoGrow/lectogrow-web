"use client";

import Link from "next/link";

export default function SignUpPage() {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    window.location.href = "/dashboard";
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(180deg, #fff7ed 0%, #ffffff 60%)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "2rem 1.5rem",
    }}>
      <Link href="/" style={{
        display: "flex",
        alignItems: "center",
        gap: "0.5rem",
        textDecoration: "none",
        marginBottom: "2rem",
      }}>
        <div style={{
          width: 36,
          height: 36,
          borderRadius: 9,
          background: "var(--orange)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#fff",
          fontWeight: 900,
          fontSize: 16,
        }}>
          L
        </div>
        <span style={{
          fontWeight: 700,
          fontSize: "1.25rem",
          color: "var(--gray-900)",
        }}>
          LectoGrow
        </span>
      </Link>

      <div className="content-card" style={{
        width: "100%",
        maxWidth: 400,
        padding: "2rem",
      }}>
        <h1 style={{
          fontSize: "1.25rem",
          fontWeight: 800,
          color: "var(--gray-900)",
          margin: "0 0 1.5rem",
          textAlign: "center",
        }}>
          회원가입
        </h1>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "1rem" }}>
            <label htmlFor="name" className="form-label">이름</label>
            <input id="name" name="name" type="text" className="form-input" placeholder="홍길동" />
          </div>
          <div style={{ marginBottom: "1rem" }}>
            <label htmlFor="email" className="form-label">이메일</label>
            <input id="email" name="email" type="email" className="form-input" placeholder="name@example.com" />
          </div>
          <div style={{ marginBottom: "1.5rem" }}>
            <label htmlFor="password" className="form-label">비밀번호</label>
            <input id="password" name="password" type="password" className="form-input" placeholder="비밀번호" />
          </div>
          <button type="submit" className="btn-primary" style={{
            width: "100%",
            justifyContent: "center",
          }}>
            가입하기
          </button>
        </form>

        <p style={{
          fontSize: "0.875rem",
          color: "var(--gray-500)",
          textAlign: "center",
          marginTop: "1.25rem",
        }}>
          이미 계정이 있으신가요?{" "}
          <Link href="/sign-in" style={{
            color: "var(--orange)",
            fontWeight: 600,
            textDecoration: "none",
          }}>
            로그인
          </Link>
        </p>
      </div>

      <p style={{
        fontSize: "0.875rem",
        color: "var(--gray-400)",
        marginTop: "2rem",
      }}>
        AI 기반 강의 분석 플랫폼
      </p>
    </div>
  );
}
