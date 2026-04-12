import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "LectoGrow — AI 강의 분석 플랫폼",
  description:
    "강의 녹음과 자료를 업로드하면 AI가 슬라이드 커버리지, 전달력, 보강 제안을 자동으로 분석합니다.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="ko" className={inter.variable} style={{ background: "#ffffff" }}>
        <body style={{ background: "#ffffff", color: "#111827", margin: 0 }}>
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
