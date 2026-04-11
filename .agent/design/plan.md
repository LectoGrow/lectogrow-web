# LectoGrow 디자인 개발 계획

> **기반 문서**: `.agent/design/research.md`
> **기술 스택**: Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 (미사용, globals.css 직접 관리) · ESLint · Vitest
> **원칙**: 이모지 미사용 · 밝은 라이트 톤 통일 · globals.css 중심 · Clerk 미연동 상태에서 완성 · 테스트 깨뜨리지 않기

---

## 검증 절차 (모든 단계 완료 후 반드시 실행)

```bash
# 1. 테스트 — 73개 전체 통과 확인
npm run test:run

# 2. 타입 체크
npm run typecheck

# 3. 린트
npm run lint

# 4. 원커맨드 전체 검증
npm run validate
```

**단계별로 `npm run validate` 통과 후 다음 단계 진행한다.**

---

## 단계 1: globals.css 확장 ✅ 완료

### 1-1. 상태·리포트 색상 변수 추가

`:root` 블록에 아래 변수를 추가한다.

```css
/* ─── Status Colors ──────────────────────────────── */
:root {
  /* ...existing orange / gray variables... */

  --status-blue:         #2563eb;
  --status-blue-bg:      #eff6ff;
  --status-blue-border:  #bfdbfe;

  --status-green:        #16a34a;
  --status-green-bg:     #f0fdf4;
  --status-green-border: #bbf7d0;

  --status-red:          #dc2626;
  --status-red-bg:       #fef2f2;
  --status-red-border:   #fecaca;

  --status-amber:        #d97706;
  --status-amber-bg:     #fffbeb;
  --status-amber-border: #fde68a;

  --status-violet:       #7c3aed;
  --status-violet-bg:    #f5f3ff;

  /* Coverage */
  --coverage-sufficient:    var(--status-green);
  --coverage-insufficient:  var(--status-amber);
  --coverage-not-mentioned: var(--status-red);

  /* Delivery */
  --delivery-speed:       var(--status-amber);
  --delivery-repetition:  var(--status-violet);
  --delivery-key-missing: var(--status-red);
  --delivery-strength:    var(--status-green);

  /* Suggestion */
  --suggestion-content:   var(--orange);
  --suggestion-example:   var(--status-violet);
  --suggestion-structure: var(--status-blue);
}
```

### 1-2. App Navigation

```css
/* ─── App Navigation ─────────────────────────────── */
.app-nav {
  position: fixed;
  top: 0; left: 0; right: 0;
  z-index: 100;
  background: rgba(255,255,255,0.95);
  border-bottom: 1px solid var(--gray-100);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
}
```

### 1-3. Status Badges

```css
/* ─── Status Badges ──────────────────────────────── */
.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 600;
  line-height: 1;
  border: 1px solid;
  white-space: nowrap;
}
.status-badge::before {
  content: "";
  display: block;
  width: 6px;
  height: 6px;
  border-radius: 9999px;
  flex-shrink: 0;
}

.status-uploaded {
  color: var(--status-blue);
  background: var(--status-blue-bg);
  border-color: var(--status-blue-border);
}
.status-uploaded::before { background: var(--status-blue); }

.status-processing {
  color: var(--orange-dark);
  background: var(--orange-light);
  border-color: var(--orange-border);
}
.status-processing::before {
  background: var(--orange-dark);
  animation: pulse-dot 1.4s ease-in-out infinite;
}

.status-completed {
  color: var(--status-green);
  background: var(--status-green-bg);
  border-color: var(--status-green-border);
}
.status-completed::before { background: var(--status-green); }

.status-failed {
  color: var(--status-red);
  background: var(--status-red-bg);
  border-color: var(--status-red-border);
}
.status-failed::before { background: var(--status-red); }
```

### 1-4. Form Elements

```css
/* ─── Form Elements ──────────────────────────────── */
.form-label {
  display: block;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--gray-700);
  margin-bottom: 0.375rem;
}

.form-input {
  display: block;
  width: 100%;
  padding: 0.625rem 0.875rem;
  font-size: 0.9375rem;
  color: var(--gray-900);
  background: var(--white);
  border: 1.5px solid var(--border);
  border-radius: 0.5rem;
  outline: none;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}
.form-input:focus {
  border-color: var(--orange);
  box-shadow: 0 0 0 3px rgba(249,115,22,0.1);
}
.form-input::placeholder {
  color: var(--gray-400);
}

.form-hint {
  font-size: 0.75rem;
  color: var(--gray-400);
  margin-top: 0.25rem;
}

.form-error {
  font-size: 0.75rem;
  color: var(--status-red);
  font-weight: 500;
  margin-top: 0.25rem;
}
```

### 1-5. Upload Zone

```css
/* ─── Upload Zone ────────────────────────────────── */
.upload-zone {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 2.5rem 1.5rem;
  background: var(--gray-50);
  border: 2px dashed var(--border);
  border-radius: 0.75rem;
  cursor: pointer;
  transition: border-color 0.2s ease, background 0.2s ease;
  text-align: center;
}
.upload-zone:hover {
  border-color: var(--orange-border);
  background: var(--orange-light);
}
.upload-zone--active {
  border-color: var(--orange);
  background: var(--orange-light);
}

.upload-zone-icon {
  width: 2rem;
  height: 2rem;
  color: var(--gray-400);
  transition: color 0.2s ease;
}
.upload-zone:hover .upload-zone-icon,
.upload-zone--active .upload-zone-icon {
  color: var(--orange);
}

.upload-zone-text {
  font-size: 0.875rem;
  color: var(--gray-500);
}
.upload-zone-hint {
  font-size: 0.75rem;
  color: var(--gray-400);
}
```

### 1-6. Page Header

```css
/* ─── Page Header ────────────────────────────────── */
.page-header {
  margin-bottom: 2rem;
}
.page-header-back {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.875rem;
  color: var(--gray-500);
  text-decoration: none;
  margin-bottom: 0.5rem;
  transition: color 0.15s ease;
}
.page-header-back:hover {
  color: var(--orange);
}
.page-header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
}
.page-header-title {
  font-size: 1.75rem;
  font-weight: 800;
  color: var(--gray-900);
  letter-spacing: -0.02em;
  margin: 0;
}
.page-header-desc {
  font-size: 0.9375rem;
  color: var(--gray-500);
  margin: 0.375rem 0 0;
}
```

### 1-7. Content Card · Empty State

```css
/* ─── Content Card ───────────────────────────────── */
.content-card {
  background: var(--white);
  border: 1.5px solid var(--border);
  border-radius: 0.875rem;
  padding: 1.25rem;
  transition: border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
}
.content-card:hover {
  border-color: var(--orange-border);
  box-shadow: 0 4px 20px rgba(0,0,0,0.07);
  transform: translateY(-2px);
}
.content-card:active {
  transform: scale(0.98);
}

/* ─── Empty State ────────────────────────────────── */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 4rem 2rem;
  background: var(--gray-50);
  border: 2px dashed var(--border);
  border-radius: 0.875rem;
}
.empty-state-title {
  font-size: 1.0625rem;
  font-weight: 700;
  color: var(--gray-900);
  margin: 0 0 0.375rem;
}
.empty-state-desc {
  font-size: 0.875rem;
  color: var(--gray-500);
  margin: 0 0 1.5rem;
}
```

### 1-8. Report Components

```css
/* ─── Report Summary ─────────────────────────────── */
.report-summary {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
  background: var(--orange-light);
  border: 1px solid var(--orange-border);
  border-radius: 0.875rem;
  padding: 1.5rem;
  margin-bottom: 2.5rem;
  text-align: center;
}
.report-summary-value {
  font-size: 1.75rem;
  font-weight: 800;
  color: var(--orange-dark);
  letter-spacing: -0.02em;
  margin: 0 0 0.125rem;
}
.report-summary-label {
  font-size: 0.875rem;
  font-weight: 600;
  color: #92400e;
  margin: 0;
}

/* ─── Coverage Bar ───────────────────────────────── */
.coverage-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.625rem 0;
}
.coverage-row + .coverage-row {
  border-top: 1px solid var(--gray-100);
}
.coverage-label {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--gray-700);
  min-width: 5.5rem;
  flex-shrink: 0;
}
.coverage-bar {
  flex: 1;
  height: 8px;
  background: var(--gray-100);
  border-radius: 4px;
  overflow: hidden;
}
.coverage-bar-fill {
  height: 100%;
  border-radius: 4px;
  transition: width 0.4s ease;
}
.coverage-bar-fill--sufficient    { background: var(--coverage-sufficient);    width: 100%; }
.coverage-bar-fill--insufficient  { background: var(--coverage-insufficient);  width: 50%; }
.coverage-bar-fill--not_mentioned { background: var(--coverage-not-mentioned); width: 8%; }
.coverage-status {
  font-size: 0.75rem;
  font-weight: 600;
  min-width: 6.5rem;
  text-align: right;
  flex-shrink: 0;
}
.coverage-status--sufficient    { color: var(--coverage-sufficient); }
.coverage-status--insufficient  { color: var(--coverage-insufficient); }
.coverage-status--not_mentioned { color: var(--coverage-not-mentioned); }

/* ─── Delivery Card ──────────────────────────────── */
.delivery-card {
  background: var(--white);
  border: 1.5px solid var(--border);
  border-left: 3px solid var(--gray-400);
  border-radius: 0 0.5rem 0.5rem 0;
  padding: 1rem 1.25rem;
}
.delivery-card + .delivery-card { margin-top: 0.75rem; }
.delivery-card--speed       { border-left-color: var(--delivery-speed); }
.delivery-card--repetition  { border-left-color: var(--delivery-repetition); }
.delivery-card--key_missing { border-left-color: var(--delivery-key-missing); }
.delivery-card--strength    { border-left-color: var(--delivery-strength); }
.delivery-card-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.375rem;
}
.delivery-card-type {
  font-size: 0.8125rem;
  font-weight: 600;
}
.delivery-card-type--speed       { color: var(--delivery-speed); }
.delivery-card-type--repetition  { color: var(--delivery-repetition); }
.delivery-card-type--key_missing { color: var(--delivery-key-missing); }
.delivery-card-type--strength    { color: var(--delivery-strength); }
.delivery-card-time {
  font-size: 0.75rem;
  color: var(--gray-400);
}
.delivery-card-body {
  font-size: 0.875rem;
  color: var(--gray-700);
  line-height: 1.65;
  margin: 0;
}

/* ─── Suggestion Card ────────────────────────────── */
.suggestion-card {
  background: var(--white);
  border: 1.5px solid var(--border);
  border-left: 3px solid var(--gray-400);
  border-radius: 0 0.5rem 0.5rem 0;
  padding: 1rem 1.25rem;
}
.suggestion-card + .suggestion-card { margin-top: 0.75rem; }
.suggestion-card--content   { border-left-color: var(--suggestion-content); }
.suggestion-card--example   { border-left-color: var(--suggestion-example); }
.suggestion-card--structure { border-left-color: var(--suggestion-structure); }
.suggestion-card-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.375rem;
}
.suggestion-card-type {
  font-size: 0.8125rem;
  font-weight: 600;
}
.suggestion-card-type--content   { color: var(--suggestion-content); }
.suggestion-card-type--example   { color: var(--suggestion-example); }
.suggestion-card-type--structure { color: var(--suggestion-structure); }
.suggestion-card-slide {
  font-size: 0.75rem;
  color: var(--gray-400);
}
.suggestion-card-body {
  font-size: 0.875rem;
  color: var(--gray-700);
  line-height: 1.65;
  margin: 0;
}
```

### 1-9. Animations

```css
/* ─── Animations ─────────────────────────────────── */
@keyframes pulse-dot {
  0%, 100% { opacity: 1; }
  50%      { opacity: 0.3; }
}
@keyframes progress-indeterminate {
  0%   { transform: translateX(-100%); }
  100% { transform: translateX(200%); }
}

.progress-bar {
  width: 100%;
  height: 6px;
  background: var(--gray-100);
  border-radius: 3px;
  overflow: hidden;
}
.progress-bar-fill {
  width: 50%;
  height: 100%;
  background: var(--orange);
  border-radius: 3px;
  animation: progress-indeterminate 1.5s ease-in-out infinite;
}
```

### 1-10. Responsive

```css
/* ─── Responsive ─────────────────────────────────── */
@media (max-width: 640px) {
  .report-summary { grid-template-columns: 1fr; }
  .page-header-row { flex-direction: column; align-items: flex-start; }
}
@media (max-width: 768px) {
  .report-summary { grid-template-columns: repeat(3, 1fr); }
}
```

### 검증

```bash
npm run validate   # 기존 테스트 73개 전체 통과 확인
```

---

## 단계 2: Dashboard Layout ✅ 완료

**파일**: `app/dashboard/layout.tsx`

현재 bare `<section>` wrapper를 앱 네비게이션 + 콘텐츠 wrapper로 교체한다.

```tsx
import Link from "next/link";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {/* App Navigation */}
      <header className="app-nav">
        <div style={{
          maxWidth: 1100,
          margin: "0 auto",
          padding: "0 1.5rem",
          height: "4rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}>
          <Link
            href="/dashboard"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              textDecoration: "none",
            }}
          >
            <div style={{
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
            }}>
              L
            </div>
            <span style={{
              fontWeight: 700,
              fontSize: "1.0625rem",
              color: "var(--gray-900)",
              letterSpacing: "-0.01em",
            }}>
              LectoGrow
            </span>
          </Link>

          <nav style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <Link href="/dashboard" className="btn-outline" style={{
              padding: "0.5rem 1.125rem",
              fontSize: "0.875rem",
            }}>
              내 강의
            </Link>
            <Link href="/dashboard/new" className="btn-primary" style={{
              padding: "0.5rem 1.125rem",
              fontSize: "0.875rem",
            }}>
              새 강의 업로드
            </Link>
          </nav>
        </div>
      </header>

      {/* Content Area */}
      <main style={{
        maxWidth: 1100,
        margin: "0 auto",
        padding: "6rem 1.5rem 3rem",
      }}>
        {children}
      </main>
    </>
  );
}
```

### lectures 레이아웃

**파일**: `app/lectures/layout.tsx` (신규 생성)

`/lectures/[id]` 및 `/lectures/[id]/report`에도 동일한 앱 네비게이션을 적용한다. Dashboard Layout과 동일한 `<header>` + `<main>` 구조.

### 검증

```bash
npm run validate
```

---

## 단계 3: Dashboard 페이지 디자인 ✅ 완료

**파일**: `app/dashboard/page.tsx`, `app/dashboard/_components/lecture-list.tsx`

### 3-1. page.tsx 수정

Page Header + LectureList 래핑:

```tsx
import Link from "next/link";
import { LectureList } from "./_components/lecture-list";
import { supabaseClient } from "@/lib/supabase";
import { getCurrentUserId } from "@/lib/auth";
import type { LectureRow } from "@/lib/types";
import { toLecture } from "@/lib/types";

export default async function DashboardPage() {
  const userId = await getCurrentUserId();

  const { data, error } = await supabaseClient
    .from("lectures")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  const lectures = error
    ? []
    : (data ?? []).map((row) => toLecture(row as LectureRow));

  return (
    <div>
      <div className="page-header">
        <div className="page-header-row">
          <h1 className="page-header-title">내 강의</h1>
          <Link href="/dashboard/new" className="btn-primary">
            새 강의 업로드 →
          </Link>
        </div>
      </div>
      <LectureList lectures={lectures} />
    </div>
  );
}
```

### 3-2. lecture-list.tsx 수정

테스트 보호 대상:
- `lectures: Lecture[]` props — 유지
- `lecture.title` 텍스트 — 유지
- `STATUS_LABELS` 텍스트 (`"업로드됨"`, `"분석 중"`, `"분석 완료"`, `"분석 실패"`) — 유지
- `"등록된 강의가 없습니다"` — 유지
- `<a href={...}>` 링크 — 유지

```tsx
"use client";

import type { Lecture, LectureStatus } from "@/lib/types";

interface LectureListProps {
  lectures: Lecture[];
}

const STATUS_LABELS: Record<LectureStatus, string> = {
  uploaded: "업로드됨",
  processing: "분석 중",
  completed: "분석 완료",
  failed: "분석 실패",
};

const STATUS_CLASS: Record<LectureStatus, string> = {
  uploaded: "status-uploaded",
  processing: "status-processing",
  completed: "status-completed",
  failed: "status-failed",
};

export function LectureList({ lectures }: LectureListProps) {
  if (lectures.length === 0) {
    return (
      <div className="empty-state">
        <p className="empty-state-title">등록된 강의가 없습니다</p>
        <p className="empty-state-desc">첫 강의를 업로드해보세요</p>
        <a href="/dashboard/new" className="btn-primary">
          강의 업로드하기 →
        </a>
      </div>
    );
  }

  return (
    <div className="content-card" style={{ padding: 0, overflow: "hidden" }}>
      {lectures.map((lecture, i) => (
        <a
          key={lecture.id}
          href={`/lectures/${lecture.id}`}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "1.25rem",
            textDecoration: "none",
            color: "inherit",
            borderTop: i > 0 ? "1px solid var(--gray-100)" : "none",
            transition: "background 0.15s ease",
          }}
        >
          <div>
            <p style={{
              fontWeight: 700,
              fontSize: "0.9375rem",
              color: "var(--gray-900)",
              margin: "0 0 0.375rem",
            }}>
              {lecture.title}
            </p>
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              flexWrap: "wrap",
            }}>
              <span style={{
                fontSize: "0.75rem",
                color: "var(--gray-400)",
              }}>
                {new Date(lecture.createdAt).toLocaleDateString("ko-KR")}
              </span>
              <span className={`status-badge ${STATUS_CLASS[lecture.status]}`}>
                {STATUS_LABELS[lecture.status]}
              </span>
            </div>
          </div>
          <span style={{
            fontSize: "0.875rem",
            color: "var(--orange)",
            fontWeight: 600,
            flexShrink: 0,
          }}>
            보기 →
          </span>
        </a>
      ))}
    </div>
  );
}
```

### 검증

```bash
npm run validate
# 특히 확인:
# ✓ lecture-list.test.tsx — "등록된 강의가 없습니다", lecture.title, STATUS_LABELS 텍스트
```

---

## 단계 4: Upload 페이지 디자인 ✅ 완료

**파일**: `app/dashboard/new/page.tsx`, `app/dashboard/new/_components/upload-form.tsx`

### 4-1. page.tsx 수정

```tsx
"use client";

import Link from "next/link";
import { UploadForm } from "./_components/upload-form";

export default function NewLecturePage() {
  const handleSubmit = async (formData: FormData) => {
    const response = await fetch("/api/lectures", {
      method: "POST",
      body: formData,
    });
    const result = await response.json();
    if (result.success) {
      window.location.href = `/lectures/${result.data.id}`;
    }
  };

  return (
    <div style={{ maxWidth: 640, margin: "0 auto" }}>
      <div className="page-header">
        <Link href="/dashboard" className="page-header-back">
          ← 대시보드
        </Link>
        <h1 className="page-header-title">새 강의 업로드</h1>
        <p className="page-header-desc">
          강의 녹음과 자료를 업로드하면 AI가 분석합니다
        </p>
      </div>
      <div className="content-card" style={{ padding: "2rem" }}>
        <UploadForm onSubmit={handleSubmit} />
      </div>
    </div>
  );
}
```

### 4-2. upload-form.tsx 수정

테스트 보호 대상:
- `onSubmit: (formData: FormData) => void` props — 유지
- `<label htmlFor="title">강의 제목</label>` — 유지
- `<label htmlFor="audioFile">강의 녹음 파일</label>` — 유지
- `<label htmlFor="slideFile">강의자료 파일</label>` — 유지
- `<input id="title" name="title">` — id/name 유지
- `<input id="audioFile" name="audioFile">` — id/name 유지
- `<input id="slideFile" name="slideFile">` — id/name 유지
- `<button type="submit">업로드</button>` — role="button", name="업로드" 유지

```tsx
"use client";

interface UploadFormProps {
  onSubmit: (formData: FormData) => void;
}

export function UploadForm({ onSubmit }: UploadFormProps) {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Title */}
      <div style={{ marginBottom: "1.5rem" }}>
        <label htmlFor="title" className="form-label">강의 제목</label>
        <input
          id="title"
          name="title"
          type="text"
          required
          className="form-input"
          placeholder="예: GPU프로그래밍 1주차"
        />
      </div>

      {/* Audio file */}
      <div style={{ marginBottom: "1.5rem" }}>
        <label htmlFor="audioFile" className="form-label">강의 녹음 파일</label>
        <div className="upload-zone" style={{ marginTop: "0.375rem" }}>
          <svg className="upload-zone-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
          </svg>
          <span className="upload-zone-text">파일을 여기에 드래그하거나 클릭하여 선택</span>
          <span className="upload-zone-hint">mp3, mp4 파일 지원 (선택)</span>
          <input
            id="audioFile"
            name="audioFile"
            type="file"
            accept=".mp3,.mp4,audio/mpeg,video/mp4"
            style={{
              position: "absolute",
              width: "100%",
              height: "100%",
              top: 0,
              left: 0,
              opacity: 0,
              cursor: "pointer",
            }}
          />
        </div>
      </div>

      {/* Slide file */}
      <div style={{ marginBottom: "1.5rem" }}>
        <label htmlFor="slideFile" className="form-label">강의자료 파일</label>
        <div className="upload-zone" style={{ marginTop: "0.375rem", position: "relative" }}>
          <svg className="upload-zone-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
          </svg>
          <span className="upload-zone-text">파일을 여기에 드래그하거나 클릭하여 선택</span>
          <span className="upload-zone-hint">PDF, PPT 파일 지원 (선택)</span>
          <input
            id="slideFile"
            name="slideFile"
            type="file"
            accept=".pdf,.ppt,.pptx,application/pdf,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation"
            style={{
              position: "absolute",
              width: "100%",
              height: "100%",
              top: 0,
              left: 0,
              opacity: 0,
              cursor: "pointer",
            }}
          />
        </div>
      </div>

      <p style={{
        fontSize: "0.75rem",
        color: "var(--status-amber)",
        fontWeight: 500,
        margin: "0 0 1.5rem",
      }}>
        ※ 강의 녹음 파일 또는 강의자료 파일 중 하나는 반드시 업로드해야 합니다
      </p>

      <button type="submit" className="btn-primary" style={{
        width: "100%",
        justifyContent: "center",
      }}>
        업로드
      </button>
    </form>
  );
}
```

> **주의**: `<div className="upload-zone">` 래퍼에 `position: "relative"`를 추가하여 파일 input을 오버레이한다. `<input>` 자체는 `id`/`name` 속성이 동일하므로 테스트는 통과한다.

### 검증

```bash
npm run validate
# 특히 확인:
# ✓ upload-form.test.tsx — getByLabelText("강의 제목"), getByLabelText("강의 녹음 파일"),
#                           getByLabelText("강의자료 파일"), getByRole("button", { name: "업로드" })
```

---

## 단계 5: Lecture Detail 페이지 디자인 ✅ 완료

**파일**: `app/lectures/[id]/page.tsx`, `app/lectures/_components/lecture-status-badge.tsx`

### 5-1. lecture-status-badge.tsx 수정

테스트 보호 대상:
- `status: LectureStatus` props — 유지
- `STATUS_LABELS` 텍스트 (`"업로드됨"`, `"분석 중"`, `"분석 완료"`, `"분석 실패"`) — 유지

```tsx
"use client";

import type { LectureStatus } from "@/lib/types";

interface LectureStatusBadgeProps {
  status: LectureStatus;
}

const STATUS_LABELS: Record<LectureStatus, string> = {
  uploaded: "업로드됨",
  processing: "분석 중",
  completed: "분석 완료",
  failed: "분석 실패",
};

const STATUS_CLASS: Record<LectureStatus, string> = {
  uploaded: "status-uploaded",
  processing: "status-processing",
  completed: "status-completed",
  failed: "status-failed",
};

export function LectureStatusBadge({ status }: LectureStatusBadgeProps) {
  return (
    <span className={`status-badge ${STATUS_CLASS[status]}`}>
      {STATUS_LABELS[status]}
    </span>
  );
}
```

### 5-2. lectures/[id]/page.tsx 수정

```tsx
import Link from "next/link";
import { LectureStatusBadge } from "../_components/lecture-status-badge";
import { supabaseClient } from "@/lib/supabase";
import { getCurrentUserId } from "@/lib/auth";
import { notFound } from "next/navigation";
import type { LectureRow } from "@/lib/types";
import { toLecture } from "@/lib/types";

export default async function LectureDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const userId = await getCurrentUserId();

  const { data, error } = await supabaseClient
    .from("lectures")
    .select("*")
    .eq("id", id)
    .eq("user_id", userId)
    .single();

  if (error || !data) {
    notFound();
  }

  const lecture = toLecture(data as LectureRow);

  return (
    <div style={{ maxWidth: 800, margin: "0 auto" }}>
      <div className="page-header">
        <Link href="/dashboard" className="page-header-back">← 대시보드</Link>
        <div className="page-header-row">
          <h1 className="page-header-title">{lecture.title}</h1>
          <LectureStatusBadge status={lecture.status} />
        </div>
        <p className="page-header-desc">
          {new Date(lecture.createdAt).toLocaleDateString("ko-KR")} 등록
        </p>
      </div>

      {/* File cards */}
      <div style={{
        display: "grid",
        gridTemplateColumns: lecture.audioFileUrl && lecture.slideFileUrl ? "1fr 1fr" : "1fr",
        gap: "1rem",
        marginBottom: "2rem",
      }}>
        {lecture.audioFileUrl && (
          <div className="content-card" style={{ textAlign: "center" }}>
            <p style={{ fontWeight: 700, fontSize: "0.875rem", color: "var(--gray-900)", margin: "0 0 0.25rem" }}>녹음 파일</p>
            <p style={{ fontSize: "0.75rem", color: "var(--gray-400)", margin: 0, wordBreak: "break-all" }}>
              {lecture.audioFileUrl.split("/").pop()}
            </p>
          </div>
        )}
        {lecture.slideFileUrl && (
          <div className="content-card" style={{ textAlign: "center" }}>
            <p style={{ fontWeight: 700, fontSize: "0.875rem", color: "var(--gray-900)", margin: "0 0 0.25rem" }}>강의자료</p>
            <p style={{ fontSize: "0.75rem", color: "var(--gray-400)", margin: 0, wordBreak: "break-all" }}>
              {lecture.slideFileUrl.split("/").pop()}
            </p>
          </div>
        )}
      </div>

      {/* Status-dependent section */}
      <div style={{ borderTop: "1px solid var(--border)", paddingTop: "2rem" }}>
        {lecture.status === "completed" && (
          <Link href={`/lectures/${id}/report`} className="btn-primary">
            분석 리포트 보기 →
          </Link>
        )}
        {lecture.status === "processing" && (
          <div style={{ textAlign: "center" }}>
            <p style={{ fontSize: "0.9375rem", color: "var(--gray-700)", fontWeight: 600, margin: "0 0 1rem" }}>
              AI가 강의를 분석하고 있습니다...
            </p>
            <div className="progress-bar" style={{ maxWidth: 400, margin: "0 auto 0.75rem" }}>
              <div className="progress-bar-fill" />
            </div>
            <p style={{ fontSize: "0.75rem", color: "var(--gray-400)", margin: 0 }}>
              예상 소요 시간: 약 3분
            </p>
          </div>
        )}
        {lecture.status === "uploaded" && (
          <p style={{ fontSize: "0.9375rem", color: "var(--gray-500)", textAlign: "center" }}>
            분석 대기 중입니다
          </p>
        )}
        {lecture.status === "failed" && (
          <div style={{ textAlign: "center" }}>
            <p style={{ fontSize: "0.9375rem", color: "var(--status-red)", fontWeight: 600, margin: "0 0 1rem" }}>
              분석에 실패했습니다
            </p>
            <button className="btn-outline">다시 시도</button>
          </div>
        )}
      </div>
    </div>
  );
}
```

### 검증

```bash
npm run validate
# 특히 확인:
# ✓ lecture-status.test.tsx — "업로드됨", "분석 중", "분석 완료", "분석 실패"
```

---

## 단계 6: Report 페이지 디자인 ✅ 완료

**파일**: `app/lectures/[id]/report/page.tsx`, `app/lectures/_components/coverage-report.tsx`, `app/lectures/_components/delivery-report.tsx`, `app/lectures/_components/suggestions-report.tsx`

### 6-1. report/page.tsx 수정

```tsx
import Link from "next/link";
import { CoverageReport } from "../../_components/coverage-report";
import { DeliveryReport } from "../../_components/delivery-report";
import { SuggestionsReport } from "../../_components/suggestions-report";
import { supabaseClient } from "@/lib/supabase";
import { requireAuth } from "@/lib/auth";
import type {
  CoverageResultRow,
  DeliveryResultRow,
  ImprovementSuggestionRow,
} from "@/lib/types";
import {
  toCoverageResult,
  toDeliveryResult,
  toImprovementSuggestion,
} from "@/lib/types";

export default async function ReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAuth();
  const { id } = await params;

  const [coverageResult, deliveryResult, suggestionsResult] =
    await Promise.all([
      supabaseClient.from("coverage_results").select("*").eq("lecture_id", id),
      supabaseClient.from("delivery_results").select("*").eq("lecture_id", id),
      supabaseClient.from("improvement_suggestions").select("*").eq("lecture_id", id),
    ]);

  const coverageResults = (coverageResult.data ?? []).map((row) =>
    toCoverageResult(row as CoverageResultRow),
  );
  const deliveryResults = (deliveryResult.data ?? []).map((row) =>
    toDeliveryResult(row as DeliveryResultRow),
  );
  const suggestions = (suggestionsResult.data ?? []).map((row) =>
    toImprovementSuggestion(row as ImprovementSuggestionRow),
  );

  const coveredCount = coverageResults.filter(
    (r) => r.coverageLevel === "sufficient"
  ).length;

  return (
    <div style={{ maxWidth: 900, margin: "0 auto" }}>
      <div className="page-header">
        <Link href={`/lectures/${id}`} className="page-header-back">
          ← 강의 상세
        </Link>
        <h1 className="page-header-title">분석 리포트</h1>
      </div>

      {/* Summary */}
      <div className="report-summary">
        <div>
          <p className="report-summary-value">
            {coveredCount} / {coverageResults.length}
          </p>
          <p className="report-summary-label">슬라이드 커버리지</p>
        </div>
        <div>
          <p className="report-summary-value">{deliveryResults.length}건</p>
          <p className="report-summary-label">전달력 이슈</p>
        </div>
        <div>
          <p className="report-summary-value">{suggestions.length}건</p>
          <p className="report-summary-label">AI 제안</p>
        </div>
      </div>

      {/* Coverage */}
      <section style={{ marginBottom: "2.5rem" }}>
        <h2 style={{
          fontSize: "1.125rem",
          fontWeight: 800,
          color: "var(--gray-900)",
          margin: "0 0 1.25rem",
        }}>
          슬라이드 커버리지 분석
        </h2>
        <CoverageReport results={coverageResults} />
      </section>

      {/* Delivery */}
      <section style={{ marginBottom: "2.5rem" }}>
        <h2 style={{
          fontSize: "1.125rem",
          fontWeight: 800,
          color: "var(--gray-900)",
          margin: "0 0 1.25rem",
        }}>
          전달력 분석
        </h2>
        <DeliveryReport results={deliveryResults} />
      </section>

      {/* Suggestions */}
      <section style={{ marginBottom: "2.5rem" }}>
        <h2 style={{
          fontSize: "1.125rem",
          fontWeight: 800,
          color: "var(--gray-900)",
          margin: "0 0 1.25rem",
        }}>
          AI 보강 제안
        </h2>
        <SuggestionsReport suggestions={suggestions} />
      </section>
    </div>
  );
}
```

### 6-2. coverage-report.tsx 수정

테스트 보호: `"슬라이드 N"`, `COVERAGE_LABELS` 텍스트, `"커버리지 분석 결과가 없습니다"`.

```tsx
"use client";

import type { CoverageLevel, CoverageResult } from "@/lib/types";

interface CoverageReportProps {
  results: CoverageResult[];
}

const COVERAGE_LABELS: Record<CoverageLevel, string> = {
  sufficient: "충분히 설명됨",
  insufficient: "부족하게 설명됨",
  not_mentioned: "언급 안 됨",
};

export function CoverageReport({ results }: CoverageReportProps) {
  if (results.length === 0) {
    return <p style={{ color: "var(--gray-500)", fontSize: "0.875rem" }}>커버리지 분석 결과가 없습니다</p>;
  }

  return (
    <div className="content-card" style={{ padding: "0.5rem 1.25rem" }}>
      {results.map((result) => (
        <div key={result.id} className="coverage-row">
          <span className="coverage-label">
            슬라이드 {result.slideNumber}
          </span>
          <div className="coverage-bar">
            <div className={`coverage-bar-fill coverage-bar-fill--${result.coverageLevel}`} />
          </div>
          <span className={`coverage-status coverage-status--${result.coverageLevel}`}>
            {COVERAGE_LABELS[result.coverageLevel]}
          </span>
        </div>
      ))}
    </div>
  );
}
```

### 6-3. delivery-report.tsx 수정

테스트 보호: `"속도 분석"` 등 `ANALYSIS_TYPE_LABELS` 텍스트, `"02:00 ~ 03:00"` 포맷, `"전달력 분석 결과가 없습니다"`.

```tsx
"use client";

import type { DeliveryAnalysisType, DeliveryResult } from "@/lib/types";

interface DeliveryReportProps {
  results: DeliveryResult[];
}

const ANALYSIS_TYPE_LABELS: Record<DeliveryAnalysisType, string> = {
  speed: "속도 분석",
  repetition: "반복 표현",
  key_missing: "핵심 누락",
  strength: "강점 구간",
};

function formatTimestamp(seconds: number): string {
  const m = Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

export function DeliveryReport({ results }: DeliveryReportProps) {
  if (results.length === 0) {
    return <p style={{ color: "var(--gray-500)", fontSize: "0.875rem" }}>전달력 분석 결과가 없습니다</p>;
  }

  return (
    <div>
      {results.map((result) => (
        <div
          key={result.id}
          className={`delivery-card delivery-card--${result.analysisType}`}
        >
          <div className="delivery-card-header">
            <span className={`delivery-card-type delivery-card-type--${result.analysisType}`}>
              {ANALYSIS_TYPE_LABELS[result.analysisType]}
            </span>
            <span className="delivery-card-time">
              {formatTimestamp(result.timestampStart)} ~{" "}
              {formatTimestamp(result.timestampEnd)}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
```

### 6-4. suggestions-report.tsx 수정

테스트 보호: `"슬라이드 N"`, `SUGGESTION_TYPE_LABELS` 텍스트, `suggestion.content`, `"보강 제안이 없습니다"`.

```tsx
"use client";

import type { ImprovementSuggestion, SuggestionType } from "@/lib/types";

interface SuggestionsReportProps {
  suggestions: ImprovementSuggestion[];
}

const SUGGESTION_TYPE_LABELS: Record<SuggestionType, string> = {
  content: "내용 보강",
  example: "예시 추가",
  structure: "구조 개선",
};

export function SuggestionsReport({ suggestions }: SuggestionsReportProps) {
  if (suggestions.length === 0) {
    return <p style={{ color: "var(--gray-500)", fontSize: "0.875rem" }}>보강 제안이 없습니다</p>;
  }

  return (
    <div>
      {suggestions.map((suggestion) => (
        <div
          key={suggestion.id}
          className={`suggestion-card suggestion-card--${suggestion.suggestionType}`}
        >
          <div className="suggestion-card-header">
            <span className={`suggestion-card-type suggestion-card-type--${suggestion.suggestionType}`}>
              {SUGGESTION_TYPE_LABELS[suggestion.suggestionType]}
            </span>
            <span className="suggestion-card-slide">
              슬라이드 {suggestion.slideNumber}
            </span>
          </div>
          <p className="suggestion-card-body">{suggestion.content}</p>
        </div>
      ))}
    </div>
  );
}
```

### 검증

```bash
npm run validate
# 특히 확인:
# ✓ coverage-report.test.tsx  — "슬라이드 1/2/3", "충분히 설명됨/부족하게 설명됨/언급 안 됨", 빈 상태
# ✓ delivery-report.test.tsx  — "속도 분석", "강점 구간", "02:00 ~ 03:00", 빈 상태
# ✓ suggestions-report.test.tsx — "슬라이드 2", "내용 보강/예시 추가/구조 개선", content 텍스트, 빈 상태
```

---

## 단계 7: Auth 페이지 디자인 (Stub) ✅ 완료

**파일**: `app/(auth)/sign-in/page.tsx`, `app/(auth)/sign-up/page.tsx`

Clerk 미연동 상태에서 완전한 UI를 갖추되, 제출 시 `/dashboard`로 리다이렉트한다.

### 7-1. sign-in/page.tsx

```tsx
"use client";

import Link from "next/link";

export default function SignInPage() {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Clerk 연동 전 stub: 바로 대시보드로 이동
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
      {/* Logo */}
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

      {/* Form Card */}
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
          로그인
        </h1>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "1rem" }}>
            <label htmlFor="email" className="form-label">이메일</label>
            <input
              id="email"
              name="email"
              type="email"
              className="form-input"
              placeholder="name@example.com"
            />
          </div>
          <div style={{ marginBottom: "1.5rem" }}>
            <label htmlFor="password" className="form-label">비밀번호</label>
            <input
              id="password"
              name="password"
              type="password"
              className="form-input"
              placeholder="비밀번호"
            />
          </div>
          <button type="submit" className="btn-primary" style={{
            width: "100%",
            justifyContent: "center",
          }}>
            로그인
          </button>
        </form>

        <p style={{
          fontSize: "0.875rem",
          color: "var(--gray-500)",
          textAlign: "center",
          marginTop: "1.25rem",
        }}>
          계정이 없으신가요?{" "}
          <Link href="/sign-up" style={{
            color: "var(--orange)",
            fontWeight: 600,
            textDecoration: "none",
          }}>
            가입하기
          </Link>
        </p>
      </div>

      {/* Tagline */}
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
```

### 7-2. sign-up/page.tsx

sign-in과 동일 구조, 필드에 "이름" 추가, 버튼 "가입하기", 하단 링크 "이미 계정이 있으신가요? 로그인".

```tsx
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
          width: 36, height: 36, borderRadius: 9,
          background: "var(--orange)",
          display: "flex", alignItems: "center", justifyContent: "center",
          color: "#fff", fontWeight: 900, fontSize: 16,
        }}>L</div>
        <span style={{
          fontWeight: 700, fontSize: "1.25rem", color: "var(--gray-900)",
        }}>LectoGrow</span>
      </Link>

      <div className="content-card" style={{
        width: "100%", maxWidth: 400, padding: "2rem",
      }}>
        <h1 style={{
          fontSize: "1.25rem", fontWeight: 800,
          color: "var(--gray-900)", margin: "0 0 1.5rem", textAlign: "center",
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
            width: "100%", justifyContent: "center",
          }}>
            가입하기
          </button>
        </form>

        <p style={{
          fontSize: "0.875rem", color: "var(--gray-500)",
          textAlign: "center", marginTop: "1.25rem",
        }}>
          이미 계정이 있으신가요?{" "}
          <Link href="/sign-in" style={{
            color: "var(--orange)", fontWeight: 600, textDecoration: "none",
          }}>
            로그인
          </Link>
        </p>
      </div>

      <p style={{
        fontSize: "0.875rem", color: "var(--gray-400)", marginTop: "2rem",
      }}>
        AI 기반 강의 분석 플랫폼
      </p>
    </div>
  );
}
```

### 검증

```bash
npm run validate
```

---

## 최종 검증 체크리스트

모든 단계 완료 후 최종 확인:

| 항목 | 확인 |
|---|---|
| `npm run validate` 통과 (테스트 73개 + 타입 + 린트) | |
| 모든 색상이 `var(--*)` 변수 참조 (하드코딩 없음) | |
| 이모지 미사용 — 상태는 컬러 도트, 아이콘은 SVG | |
| 폰트 가중치: 800(제목) / 700(카드제목) / 600(버튼,라벨) / 400(본문) 만 사용 | |
| border-radius: 0.5rem(버튼·인풋) / 0.875rem(카드) / 9999px(뱃지) 만 사용 | |
| 배경: #ffffff / #f9fafb / #fff7ed — 밝은 라이트 톤 통일 | |
| Clerk 미연동 상태에서 모든 페이지 동작 확인 | |
| `/dashboard` → `/dashboard/new` → `/lectures/[id]` → `/lectures/[id]/report` 플로우 동작 | |
| `/sign-in`, `/sign-up` stub 폼 → `/dashboard` 리다이렉트 동작 | |

---

*마지막 업데이트: 2026-04-11*
*기반: `.agent/design/research.md`*

