# LectoGrow Infra + Clerk 연동 개발 계획

> **기반 문서**: `.agent/infra/research.md`
> **수동 작업**: `.agent/infra/do.md` (환경변수, 버킷 설정, SQS 큐 생성 등)
> **이전 계획**: `.agent/infra/plan.md` (Infra 전용 — 이 파일로 대체)
> **범위**: Next.js 웹 서버 개발 계획만 포함 (FastAPI AI 서버는 별도 관리)
> **기술 스택**: Next.js 16 · TypeScript · ESLint · Vitest · AWS SQS · Clerk v7

---

## 핵심 원칙

1. **모든 stub 완전 제거** — stub fallback 없이, 실제 서비스만 동작
2. **Clerk 인증은 Next.js 서버에서만 수행** — FastAPI 서버는 인증 미수행
3. **FastAPI 서버와 직접적인 HTTP 통신 없음** — Next.js → AWS SQS → FastAPI (polling)
4. **FastAPI는 응답을 Next.js에 주지 않음** — Supabase DB에 결과 저장, Next.js는 DB에서 읽기
5. **Storage는 private** — URL이 아닌 **key(경로)**로 파일을 참조

---

## 아키텍처 (목표)

```
사용자 → Clerk 인증 (sign-in / sign-up)
   └── Next.js Web API (/api/lectures POST)
           ├── Clerk auth()로 userId 추출
           ├── Supabase Storage에 파일 저장 (private 버킷)
           ├── lectures 테이블에 레코드 생성 (storage key 저장)
           └── AWS SQS에 분석 작업 메시지 전송   ← lib/sqs.ts (실제 SQS)

AWS SQS 큐
   └── FastAPI 워커 (polling)
           ├── 메시지 수신 → lectureId, userId, audioFileKey, slideFileKey 추출
           ├── Storage key로 파일 다운로드
           ├── 파이프라인 5단계 실행
           └── 결과를 DB에 저장 + status → completed/failed
               (Next.js에 응답하지 않음 — DB만 업데이트)
```

### SQS 메시지 형태

> Storage가 private이므로 URL이 아닌 **key(Storage 내부 경로)**를 전송한다.

```typescript
interface AnalysisJobMessage {
  lectureId: string;
  userId: string;
  audioFileKey: string;   // e.g. "{userId}/{lectureId}/audio.mp4"
  slideFileKey: string;   // e.g. "{userId}/{lectureId}/original.pdf"
}

interface SendMessageResult {
  success: boolean;
  messageId: string;
}
```

### Supabase Storage 파일 구조

> 파일명은 고정(deterministic)이고, `{user_id}/{lecture_id}/` 경로로 사용자·강의별로 격리한다.

```
lecture-audio (private 버킷)
    └── {user_id}/{lecture_id}/audio.mp4

lecture-slides (private 버킷)
    └── {user_id}/{lecture_id}/original.pdf
    └── {user_id}/{lecture_id}/original.pptx

slide-images (private 버킷 — AI 서버 전용)
    └── {user_id}/{lecture_id}/slide_001.png
    └── {user_id}/{lecture_id}/slide_002.png
    └── {user_id}/{lecture_id}/slide_003.png
```

**설계 이유:**
- 파일명이 고정이므로 `sanitizeFileName` 불필요 (한글/특수문자 문제 원천 차단)
- `{user_id}/{lecture_id}/` 디렉터리 구조로 강의별 파일 격리
- private 버킷이므로 public URL 사용 불가 → key(경로)로만 참조
- AI 서버(FastAPI)는 key를 받아 `storage.from_(bucket).download(key)`로 다운로드

---

## 자동 검증 절차 (모든 Step 공통)

**각 Step 완료 후 반드시 아래 절차를 거친다:**

1. `get_errors`로 변경 파일의 타입/린트 오류 확인
2. `npm run validate` 실행 → typecheck + lint + test 전체 통과
3. 실패 시 원인 분석 → 수정 → 재실행 (최대 3회 반복)
4. **통과해야만 다음 Step으로 진행**

```bash
npm run validate   # typecheck + lint + test (전체 통과 필수)
```

---

## Step 1: ✅ 완료 — Clerk SDK 설치 + ClerkProvider 설정

### 목표
Clerk 패키지를 설치하고, 루트 레이아웃에 `ClerkProvider`를 감싸서 전체 앱에서 Clerk 인증 컨텍스트를 사용 가능하게 한다.

### 1-1. Clerk 패키지 설치

```bash
npm install @clerk/nextjs
```

### 1-2. `app/layout.tsx` — ClerkProvider 래핑

```tsx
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
```

### 1-3. 환경변수 확인 (수동 작업 — `do.md` 참조)

`.env.local`에 아래 변수가 설정되어 있어야 함:
```bash
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
```

### 검증

```bash
npm run validate
```

- `@clerk/nextjs` import 해결 확인 (타입체크)
- 기존 테스트에 영향 없음 확인

---

## Step 2: ✅ 완료 — Proxy(구 Middleware) — Clerk 인증 가드

### 목표
Next.js 16의 `proxy.ts` (구 middleware.ts) 파일을 생성하여, 인증이 필요한 경로(`/dashboard`, `/lectures`, `/api/lectures`)를 보호한다.

> **Next.js 16 변경사항**: `middleware.ts`가 `proxy.ts`로 이름 변경됨.
> 파일명: `proxy.ts` / export 함수명: `proxy` 또는 default export.
> Clerk의 `clerkMiddleware`는 내부적으로 함수를 래핑하므로 default export로 사용.

### 2-1. `proxy.ts` 신규 생성 (프로젝트 루트)

```typescript
import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const isPublicRoute = createRouteMatcher([
  "/",
  "/sign-in(.*)",
  "/sign-up(.*)",
]);

export default clerkMiddleware(async (auth, request) => {
  if (!isPublicRoute(request)) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    // Next.js 내부 파일 및 정적 파일 제외
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // API route는 항상 포함
    "/(api|trpc)(.*)",
  ],
};
```

### 2-2. `__tests__/proxy.test.ts` 신규 생성

```typescript
import { describe, it, expect } from "vitest";

// proxy.ts는 Clerk의 clerkMiddleware를 래핑하므로,
// 단위 테스트에서는 config export만 검증한다.
describe("Proxy 설정", () => {
  it("config.matcher가 정의되어 있다", async () => {
    // config만 추출 — clerkMiddleware는 서버 환경 필요하므로 dynamic import 사용
    const proxyModule = await import("../proxy");
    expect(proxyModule.config).toBeDefined();
    expect(proxyModule.config.matcher).toBeDefined();
    expect(Array.isArray(proxyModule.config.matcher)).toBe(true);
    expect(proxyModule.config.matcher.length).toBeGreaterThan(0);
  });
});
```

> **참고**: Clerk의 `clerkMiddleware`는 실제 HTTP 요청이 필요하므로, 단위 테스트에서는 config export만 검증한다. 필요 시 `vi.mock("@clerk/nextjs/server")` 로 모킹 추가.

### 검증

```bash
npm run validate
```

- `proxy.ts` 파일이 정상적으로 타입체크 통과
- proxy.test.ts 통과
- 기존 테스트에 영향 없음

---

## Step 3: ✅ 완료 — 로그인/회원가입 페이지 — Clerk 컴포넌트로 교체

### 목표
기존 커스텀 로그인/회원가입 폼(stub)을 Clerk의 `<SignIn />`, `<SignUp />` 컴포넌트로 **완전히 교체**한다.
Clerk는 catch-all 라우트(`[[...sign-in]]`)를 사용한다.

### 3-1. 파일 구조 변경

```
삭제: app/(auth)/sign-in/page.tsx
생성: app/(auth)/sign-in/[[...sign-in]]/page.tsx

삭제: app/(auth)/sign-up/page.tsx
생성: app/(auth)/sign-up/[[...sign-up]]/page.tsx
```

### 3-2. `app/(auth)/sign-in/[[...sign-in]]/page.tsx` 신규

```tsx
import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "linear-gradient(180deg, #fff7ed 0%, #ffffff 60%)",
    }}>
      <SignIn />
    </div>
  );
}
```

### 3-3. `app/(auth)/sign-up/[[...sign-up]]/page.tsx` 신규

```tsx
import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "linear-gradient(180deg, #fff7ed 0%, #ffffff 60%)",
    }}>
      <SignUp />
    </div>
  );
}
```

### 3-4. 환경변수에 Clerk 경로 설정 (수동 — `do.md`)

```bash
# .env.local에 추가
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL=/dashboard
NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL=/dashboard
```

### 검증

```bash
npm run validate
```

- 기존 sign-in, sign-up 파일 삭제 + 새 파일 생성 확인
- `"use client"` 제거됨 (Clerk 컴포넌트는 서버 컴포넌트에서도 렌더 가능)
- 타입체크 통과

---

## Step 4: ✅ 완료 — `lib/auth.ts` — Clerk `auth()` 연동 (stub 완전 제거)

### 목표
기존 stub (`STUB_USER_ID`) 및 관련 TODO 주석을 **완전히 제거**하고, Clerk의 `auth()` 호출로 교체한다.
stub fallback 없이 Clerk만 사용한다.

### 4-1. `lib/auth.ts` 수정

```typescript
import { auth } from "@clerk/nextjs/server";

/**
 * 현재 인증된 사용자 ID를 반환한다.
 * Clerk auth()에서 userId를 추출한다.
 */
export async function getCurrentUserId(): Promise<string> {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Unauthorized");
  }
  return userId;
}

/**
 * 인증 여부를 확인하고 userId를 반환한다.
 * getCurrentUserId와 동일하지만 의미적으로 "인증 필수"를 나타낸다.
 */
export async function requireAuth(): Promise<string> {
  return getCurrentUserId();
}
```

> **stub 완전 제거 포인트**: `STUB_USER_ID` 상수, TODO 주석, 주석 처리된 import 모두 삭제.

### 4-2. `__tests__/lib/auth.test.ts` 수정

Clerk `auth()`를 모킹하여 테스트:

```typescript
import { describe, it, expect, vi } from "vitest";

vi.mock("@clerk/nextjs/server", () => ({
  auth: vi.fn().mockResolvedValue({ userId: "clerk-user-001" }),
}));

import { getCurrentUserId, requireAuth } from "@/lib/auth";

describe("Auth 유틸 (Clerk)", () => {
  it("Clerk에서 사용자 ID를 반환한다", async () => {
    const userId = await getCurrentUserId();
    expect(userId).toBe("clerk-user-001");
  });

  it("requireAuth도 동일한 userId를 반환한다", async () => {
    const userId = await requireAuth();
    expect(userId).toBe("clerk-user-001");
  });

  it("userId가 없으면 Unauthorized 에러를 던진다", async () => {
    const { auth } = await import("@clerk/nextjs/server");
    vi.mocked(auth).mockResolvedValueOnce({ userId: null } as never);
    await expect(getCurrentUserId()).rejects.toThrow("Unauthorized");
  });
});
```

### 4-3. 기존 테스트 호환성 확인

기존 API 테스트들은 이미 `vi.mock("@/lib/auth", ...)`로 `requireAuth`를 모킹하고 있으므로, `lib/auth.ts`의 내부 구현이 바뀌어도 **테스트 코드 변경 불필요**.

- `__tests__/api/lectures.test.ts` → `vi.mock("@/lib/auth")` 유지, 변경 없음
- `__tests__/api/lectures-id.test.ts` → 동일, 변경 없음
- `__tests__/api/lectures-id-report.test.ts` → 동일, 변경 없음

### 검증

```bash
npm run validate
```

- `lib/auth.ts` 타입체크 통과
- `auth.test.ts` 3개 케이스 통과 (Clerk mock 동작)
- 기존 API 테스트 전체 통과 (mock으로 Clerk 미호출)

---

## Step 5: ✅ 완료 — Dashboard/Lectures 레이아웃 — UserButton 추가

### 목표
대시보드와 강의 페이지 헤더에 Clerk `<UserButton />`을 추가하여 로그인 상태 표시 + 로그아웃 기능을 제공한다. 홈페이지 네비바에도 로그인 상태 분기를 적용한다.

### 5-1. `app/dashboard/layout.tsx` 수정

```tsx
import { UserButton } from "@clerk/nextjs";

// 기존 nav 영역의 마지막에 UserButton 추가:
<nav style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
  <Link href="/dashboard" className="btn-outline" ...>내 강의</Link>
  <Link href="/dashboard/new" className="btn-primary" ...>새 강의 업로드</Link>
  <UserButton />
</nav>
```

### 5-2. `app/lectures/layout.tsx` 수정

동일하게 nav 영역에 `<UserButton />` 추가.

### 5-3. `components/home/navbar.tsx` — 로그인 상태 분기

```tsx
"use client";

import Link from "next/link";
import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";

export function Navbar() {
  return (
    <header className="site-nav">
      <div style={{ /* 기존 스타일 유지 */ }}>
        {/* Logo — 기존과 동일 */}

        {/* CTA — Clerk 분기 */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <SignedOut>
            <a href="/sign-in" className="btn-outline" style={{ padding: "0.5rem 1.125rem", fontSize: "0.875rem" }}>
              로그인
            </a>
            <a href="/sign-up" className="btn-primary" style={{ padding: "0.5rem 1.125rem", fontSize: "0.875rem" }}>
              시작하기
            </a>
          </SignedOut>
          <SignedIn>
            <a href="/dashboard" className="btn-primary" style={{ padding: "0.5rem 1.125rem", fontSize: "0.875rem" }}>
              대시보드
            </a>
            <UserButton />
          </SignedIn>
        </div>
      </div>
    </header>
  );
}
```

### 검증

```bash
npm run validate
```

- `@clerk/nextjs` import 해결
- 기존 테스트에 영향 없음
- 모든 Clerk 컴포넌트 타입 정상

---

## Step 6: ✅ 완료 — Storage 파일 구조 변경 + key 기반 참조

### 문제

1. 기존: `${userId}/${Date.now()}-${filename}` 형태로 저장 → 파일명에 한글·공백 시 `Invalid key` 에러 발생.
2. 기존: `getPublicUrl()`로 **full URL**을 DB에 저장 → private 버킷에서는 사용 불가.
3. AI 서버는 `storage.from_(bucket).download(key)`로 **key**를 사용하여 다운로드.

### 변경 방향

**고정 파일명(deterministic) + `{user_id}/{lecture_id}/` 경로 구조** 적용:

```
lecture-audio/{userId}/{lectureId}/audio.mp4
lecture-slides/{userId}/{lectureId}/original.pdf   (또는 original.pptx)
```

- 파일명이 고정이므로 `sanitizeFileName` 불필요 (한글/특수문자 문제 원천 차단)
- DB에는 **key(경로)**만 저장 — public URL 생성 불가 (private 버킷)
- 강의 상세 페이지에서 파일 표시 시 key에서 확장자·파일 유형만 추출

### 6-1. `lib/storage.ts` 신규 생성

```typescript
/**
 * 오디오 파일의 Storage key를 생성한다.
 * 형태: {userId}/{lectureId}/audio.mp4
 */
export function buildAudioKey(userId: string, lectureId: string): string {
  return `${userId}/${lectureId}/audio.mp4`;
}

/**
 * 슬라이드 파일의 Storage key를 생성한다.
 * 확장자를 원본 파일에서 추출하여 original.{ext} 형태로 생성.
 * 형태: {userId}/{lectureId}/original.pdf
 */
export function buildSlideKey(
  userId: string,
  lectureId: string,
  originalFileName: string,
): string {
  const ext = extractExtension(originalFileName);
  return `${userId}/${lectureId}/original.${ext}`;
}

/**
 * 파일명에서 확장자를 추출한다.
 * 확장자가 없으면 "bin"을 반환한다.
 */
export function extractExtension(fileName: string): string {
  const dotIndex = fileName.lastIndexOf(".");
  if (dotIndex <= 0) return "bin";
  return fileName.slice(dotIndex + 1).toLowerCase();
}
```

> **`sanitizeFileName` 삭제**: 파일명이 `audio.mp4`, `original.pdf` 등 고정이므로 sanitize 불필요.
> **`toPublicUrl` 삭제**: private 버킷이므로 public URL 생성 불가.

### 6-2. `app/api/lectures/route.ts` 수정

```typescript
import { buildAudioKey, buildSlideKey } from "@/lib/storage";

// ── DB insert 후 lectureId를 얻은 뒤 파일 업로드 ──
// (기존: insert 전에 업로드 → 변경: insert 후 lectureId로 key 생성 → 업로드 → DB 업데이트)

// 1. 먼저 DB에 레코드 생성 (파일 URL 없이)
const { data: lectureRow, error: insertError } = await supabaseClient
  .from("lectures")
  .insert({
    user_id: userId,
    title: titleResult.data.title,
    audio_file_url: null,
    slide_file_url: null,
    status: "uploaded",
  })
  .select()
  .single();

if (insertError || !lectureRow) { /* 에러 처리 */ }

const lectureId = (lectureRow as LectureRow).id;

// 2. 파일 업로드 (lectureId 기반 key)
let audioKey: string | null = null;
let slideKey: string | null = null;

if (hasAudio) {
  audioKey = buildAudioKey(userId, lectureId);
  const { error: audioError } = await supabaseClient
    .storage.from("lecture-audio")
    .upload(audioKey, audioFile);

  if (audioError) { /* 에러 처리 — 레코드 삭제 또는 failed 처리 */ }
}

if (hasSlide) {
  slideKey = buildSlideKey(userId, lectureId, slideFile.name);
  const { error: slideError } = await supabaseClient
    .storage.from("lecture-slides")
    .upload(slideKey, slideFile);

  if (slideError) { /* 에러 처리 */ }
}

// 3. DB에 key 업데이트
await supabaseClient
  .from("lectures")
  .update({
    audio_file_url: audioKey,
    slide_file_url: slideKey,
  })
  .eq("id", lectureId);

// 4. SQS 메시지 전송 (key 기반)
await sqsClient.sendMessage({
  lectureId,
  userId,
  audioFileKey: audioKey ?? "",
  slideFileKey: slideKey ?? "",
});
```

> **핵심 변경**: DB insert → lectureId 획득 → key 생성 → 업로드 → DB update 순서.
> 기존에는 upload 후 getPublicUrl → DB insert 였으나, 이제 lectureId가 key에 포함되므로 순서 변경 필수.

### 6-3. `__tests__/lib/storage.test.ts` 신규 생성

```typescript
import { describe, it, expect } from "vitest";
import { buildAudioKey, buildSlideKey, extractExtension } from "@/lib/storage";

describe("buildAudioKey", () => {
  it("userId/lectureId/audio.mp4 형태의 key를 생성한다", () => {
    const key = buildAudioKey("user-001", "lecture-abc");
    expect(key).toBe("user-001/lecture-abc/audio.mp4");
  });
});

describe("buildSlideKey", () => {
  it("PDF 파일에 대해 original.pdf key를 생성한다", () => {
    const key = buildSlideKey("user-001", "lecture-abc", "강의자료_1주차.pdf");
    expect(key).toBe("user-001/lecture-abc/original.pdf");
  });

  it("PPTX 파일에 대해 original.pptx key를 생성한다", () => {
    const key = buildSlideKey("user-001", "lecture-abc", "my slides.pptx");
    expect(key).toBe("user-001/lecture-abc/original.pptx");
  });
});

describe("extractExtension", () => {
  it("확장자를 소문자로 추출한다", () => {
    expect(extractExtension("file.PDF")).toBe("pdf");
    expect(extractExtension("lecture.mp4")).toBe("mp4");
  });

  it("확장자가 없으면 bin을 반환한다", () => {
    expect(extractExtension("noextension")).toBe("bin");
  });
});
```

### 6-4. 기존 테스트 mock 업데이트

**`__tests__/api/lectures.test.ts`:**

```typescript
// 변경 전:
storage: {
  from: vi.fn().mockReturnValue({
    upload: vi.fn().mockResolvedValue({ data: { path: "audio/test.mp3" }, error: null }),
    getPublicUrl: vi.fn().mockReturnValue({
      data: { publicUrl: "https://stub.supabase.co/audio/test.mp3" },
    }),
  }),
},

// 변경 후:
storage: {
  from: vi.fn().mockReturnValue({
    upload: vi.fn().mockResolvedValue({ data: { path: "user-001/lecture-001/audio.mp4" }, error: null }),
  }),
},
```

> `getPublicUrl` mock 완전 제거 — private 버킷이므로 사용하지 않음.

**`__tests__/lib/supabase.test.ts`:**

```typescript
// 변경 전:
storage: {
  from: vi.fn().mockReturnValue({
    upload: vi.fn().mockResolvedValue({ data: { path: "test/file.mp3" }, error: null }),
    getPublicUrl: vi.fn().mockReturnValue({
      data: { publicUrl: "https://test.supabase.co/storage/test/file.mp3" },
    }),
  }),
},

// 변경 후:
storage: {
  from: vi.fn().mockReturnValue({
    upload: vi.fn().mockResolvedValue({ data: { path: "user-001/lecture-001/audio.mp4" }, error: null }),
  }),
},
```

### 6-5. `lib/types.ts` 필드명 의미 갱신 (주석만)

DB 컬럼명 `audio_file_url`, `slide_file_url`은 그대로 유지하되, 실제 저장 값은 **Storage key**임을 주석으로 명확히 한다:

```typescript
/** DB lectures 테이블 행 */
export interface LectureRow {
  id: string;
  user_id: string;
  title: string;
  audio_file_url: string | null;  // Storage key (e.g. "userId/lectureId/audio.mp4")
  slide_file_url: string | null;  // Storage key (e.g. "userId/lectureId/original.pdf")
  status: string;
  created_at: string;
  updated_at: string;
}
```

> DB 마이그레이션은 하지 않음 — 컬럼명은 유지하되 저장 값의 의미만 변경 (URL → key).

### 검증

```bash
npm run validate
```

---

## Step 7: ✅ 완료 — SQS stub → 실제 AWS SQS 연동 (stub 완전 제거)

### 7-1. AWS SDK 설치

```bash
npm install @aws-sdk/client-sqs
```

### 7-2. `lib/sqs.ts` 교체

기존 stub를 **완전히 제거**하고, 실제 AWS SQS만 사용한다.
`SQS_QUEUE_URL` 환경변수가 없으면 에러를 발생시킨다 (stub fallback 없음).
SQS 메시지에 `userId`, `audioFileKey`, `slideFileKey` 필드를 포함한다.

```typescript
import { SQSClient, SendMessageCommand } from "@aws-sdk/client-sqs";

interface AnalysisJobMessage {
  lectureId: string;
  userId: string;
  audioFileKey: string;
  slideFileKey: string;
}

interface SendMessageResult {
  success: boolean;
  messageId: string;
}

const AWS_REGION = process.env.AWS_REGION ?? "ap-northeast-2";
const SQS_QUEUE_URL = process.env.SQS_QUEUE_URL;

if (!SQS_QUEUE_URL) {
  throw new Error("SQS_QUEUE_URL 환경변수가 설정되지 않았습니다");
}

const client = new SQSClient({
  region: AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID ?? "",
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY ?? "",
  },
});

export const sqsClient = {
  sendMessage: async (
    message: AnalysisJobMessage
  ): Promise<SendMessageResult> => {
    const command = new SendMessageCommand({
      QueueUrl: SQS_QUEUE_URL,
      MessageBody: JSON.stringify(message),
      MessageAttributes: {
        lectureId: {
          DataType: "String",
          StringValue: message.lectureId,
        },
      },
    });

    const response = await client.send(command);
    return {
      success: true,
      messageId: response.MessageId ?? `sqs-${Date.now()}`,
    };
  },
};
```

### 핵심 설계 (기존 plan과의 차이점)

- ~~`SQS_QUEUE_URL` 없음 → stub 동작~~ → **삭제**: 환경변수 없으면 에러
- ~~`audioFileUrl` / `slideFileUrl`~~ → **`audioFileKey` / `slideFileKey`**: private 버킷이므로 URL 아닌 key 사용
- `AnalysisJobMessage`에 `userId` 필드 추가 (AI 서버에서 사용자 컨텍스트 필요)
- export 이름 `sqsClient`, 메서드 `sendMessage` 유지 (기존 호출부 호환)

### 7-3. `app/api/lectures/route.ts` SQS 메시지 변경

```typescript
// 변경 전:
await sqsClient.sendMessage({
  lectureId: lectureData.id,
  audioFileUrl: audioUrl ?? "",
  slideFileUrl: slideUrl ?? "",
});

// 변경 후:
await sqsClient.sendMessage({
  lectureId,
  userId,
  audioFileKey: audioKey ?? "",
  slideFileKey: slideKey ?? "",
});
```

> `TODO: 실제 SQS + FastAPI 연동 시 교체` 주석도 함께 제거한다.

### 7-4. `__tests__/lib/sqs.test.ts` 수정

stub가 제거되었으므로 테스트에서 SQS를 완전히 모킹해야 한다:

```typescript
import { describe, it, expect, vi } from "vitest";

vi.mock("@aws-sdk/client-sqs", () => ({
  SQSClient: vi.fn().mockImplementation(() => ({
    send: vi.fn().mockResolvedValue({ MessageId: "test-msg-123" }),
  })),
  SendMessageCommand: vi.fn(),
}));

// SQS_QUEUE_URL 환경변수가 필요하므로 테스트 전에 설정
process.env.SQS_QUEUE_URL = "https://sqs.ap-northeast-2.amazonaws.com/123456789/lectogrow-test";

import { sqsClient } from "@/lib/sqs";

describe("SQS 클라이언트", () => {
  it("메시지를 전송하고 결과를 반환한다", async () => {
    const result = await sqsClient.sendMessage({
      lectureId: "lecture-001",
      userId: "user-001",
      audioFileKey: "user-001/lecture-001/audio.mp4",
      slideFileKey: "user-001/lecture-001/original.pdf",
    });
    expect(result.success).toBe(true);
    expect(result.messageId).toBe("test-msg-123");
  });
});
```

### 7-5. `__tests__/api/lectures.test.ts` mock 업데이트

SQS mock에서 `audioFileKey`/`slideFileKey` 필드를 포함하도록 검증 추가:

```typescript
// 기존 vi.mock("@/lib/sqs") 유지, 변경 불필요 (mock이므로)
// 단, sendMessage 호출 시 userId, audioFileKey, slideFileKey 포함 여부를 검증할 수 있음
```

### 검증

```bash
npm run validate
```

---

## Step 8: ✅ 완료 — 강의 상세 페이지 상태 폴링

`/lectures/[id]` 페이지에서 `processing` 상태일 때 자동으로 상태를 갱신한다.
(FastAPI는 DB만 업데이트하고 Next.js에 직접 응답하지 않으므로, Next.js에서 DB를 폴링해야 한다.)

### 8-1. `app/lectures/_components/status-poller.tsx` 신규

```tsx
"use client";

import { useEffect } from "react";
import type { LectureStatus } from "@/lib/types";

interface StatusPollerProps {
  lectureId: string;
  status: LectureStatus;
  intervalMs?: number;
}

/**
 * processing 상태일 때 5초 간격으로 페이지를 새로고침하여
 * 서버 컴포넌트가 최신 상태를 렌더링하게 한다.
 *
 * FastAPI AI 서버는 분석 완료 시 DB만 업데이트하므로,
 * Next.js 서버 컴포넌트가 매 새로고침 때 DB에서 최신 status를 읽는다.
 */
export function StatusPoller({
  lectureId,
  status,
  intervalMs = 5000,
}: StatusPollerProps) {
  useEffect(() => {
    if (status !== "processing") return;

    const timer = setInterval(() => {
      window.location.reload();
    }, intervalMs);

    return () => clearInterval(timer);
  }, [lectureId, status, intervalMs]);

  return null;
}
```

### 8-2. `app/lectures/[id]/page.tsx`에 삽입

```tsx
import { StatusPoller } from "../_components/status-poller";

// return 문 최상위에 추가:
<StatusPoller lectureId={id} status={lecture.status} />
```

### 검증

```bash
npm run validate
```

---

## 최종 검증 체크리스트

| # | 항목 | 관련 Step | 상태 |
|---|---|---|---|
| 1 | `npm run validate` 통과 (테스트 전체 + 타입 + 린트) | 전체 | ✅ |
| 2 | `@clerk/nextjs` 설치 및 import 정상 | 1 | ✅ |
| 3 | `app/layout.tsx` — ClerkProvider 래핑 | 1 | ✅ |
| 4 | `proxy.ts` — Clerk 인증 가드 (공개 경로 제외) | 2 | ✅ |
| 5 | `app/(auth)/sign-in` — Clerk `<SignIn />` 컴포넌트 | 3 | ✅ |
| 6 | `app/(auth)/sign-up` — Clerk `<SignUp />` 컴포넌트 | 3 | ✅ |
| 7 | `lib/auth.ts` — Clerk `auth()` 연동, **stub 완전 제거** | 4 | ✅ |
| 8 | `__tests__/lib/auth.test.ts` — Clerk mock 테스트 통과 | 4 | ✅ |
| 9 | Dashboard/Lectures 레이아웃 — `<UserButton />` 추가 | 5 | ✅ |
| 10 | `components/home/navbar.tsx` — Show when="signed-in/out" 분기 (Clerk v7) | 5 | ✅ |
| 11 | `lib/storage.ts` — buildAudioKey, buildSlideKey, extractExtension 동작 | 6 | ✅ |
| 12 | `__tests__/lib/storage.test.ts` — 테스트 통과 | 6 | ✅ |
| 13 | `app/api/lectures/route.ts` — key 기반 업로드 + DB insert→upload→update 순서 | 6 | ✅ |
| 14 | mock에서 getPublicUrl 제거 (lectures.test.ts, supabase.test.ts) | 6 | ✅ |
| 15 | `lib/sqs.ts` — 실제 SQS 전용 (**stub 완전 제거**), `audioFileKey`/`slideFileKey` + `userId` | 7 | ✅ |
| 16 | `app/api/lectures/route.ts` — SQS 메시지에 `userId`, `audioFileKey`, `slideFileKey` | 7 | ✅ |
| 17 | `app/lectures/[id]/page.tsx` — processing 시 자동 폴링 | 8 | ✅ |
| 18 | 기존 API 테스트 3개 전체 통과 (mock으로 Clerk/SQS 미호출) | 4,6,7 | ✅ |
| 19 | 기존 컴포넌트 테스트 전체 통과 | 전체 | ✅ |
| 20 | 기존 validators 테스트 통과 | 전체 | ✅ |

---

## 스텝별 파일 변경 요약

| Step | 파일 | 변경 |
|---|---|---|
| 1 | `package.json` | `@clerk/nextjs` 추가 |
| 1 | `app/layout.tsx` | `ClerkProvider` 래핑 |
| 2 | `proxy.ts` (루트) | 신규 생성 (Clerk 인증 가드) |
| 2 | `__tests__/proxy.test.ts` | 신규 생성 |
| 3 | `app/(auth)/sign-in/page.tsx` | 삭제 |
| 3 | `app/(auth)/sign-in/[[...sign-in]]/page.tsx` | 신규 (Clerk `<SignIn />`) |
| 3 | `app/(auth)/sign-up/page.tsx` | 삭제 |
| 3 | `app/(auth)/sign-up/[[...sign-up]]/page.tsx` | 신규 (Clerk `<SignUp />`) |
| 4 | `lib/auth.ts` | stub **완전 제거** → Clerk `auth()` |
| 4 | `__tests__/lib/auth.test.ts` | Clerk mock 테스트로 변경 |
| 5 | `app/dashboard/layout.tsx` | `<UserButton />` 추가 |
| 5 | `app/lectures/layout.tsx` | `<UserButton />` 추가 |
| 5 | `components/home/navbar.tsx` | SignedIn/SignedOut 분기 |
| 6 | `lib/storage.ts` | 신규 생성 (buildAudioKey, buildSlideKey, extractExtension) |
| 6 | `__tests__/lib/storage.test.ts` | 신규 생성 |
| 6 | `app/api/lectures/route.ts` | key 기반 업로드, insert→upload→update 순서, getPublicUrl 제거 |
| 6 | `__tests__/api/lectures.test.ts` | mock에서 getPublicUrl 제거, key 형태 path mock |
| 6 | `__tests__/lib/supabase.test.ts` | mock에서 getPublicUrl 제거 |
| 6 | `lib/types.ts` | 주석 갱신 (url → key 의미 명시) |
| 7 | `lib/sqs.ts` | stub **완전 제거** → 실제 SQS 전용 + `audioFileKey`/`slideFileKey` + `userId` |
| 7 | `__tests__/lib/sqs.test.ts` | AWS SDK 모킹 + key 필드 포함 테스트 |
| 7 | `app/api/lectures/route.ts` | SQS 메시지에 `userId`, `audioFileKey`, `slideFileKey` |
| 7 | `package.json` | `@aws-sdk/client-sqs` 추가 |
| 8 | `app/lectures/_components/status-poller.tsx` | 신규 생성 |
| 8 | `app/lectures/[id]/page.tsx` | StatusPoller 추가 |

---

## Step 간 의존 관계

```
Step 1 (ClerkProvider)
  └──→ Step 2 (Proxy)
         └──→ Step 3 (Sign-in/up 교체)
                └──→ Step 4 (lib/auth.ts Clerk 연동 — stub 완전 제거)
                       └──→ Step 5 (UserButton UI)

Step 6 (Storage key 기반 구조 변경) ─── 독립 (Step 1~5와 병렬 가능)
  └──→ Step 7 (SQS 실제 연동 — stub 완전 제거 + key 필드)

Step 8 (상태 폴링) ─── 독립
```

- **Step 1→2→3→4→5**: Clerk 인증 관련, 반드시 순서대로
- **Step 6→7**: Infra 관련, Step 1~5와 독립적이나 Step 6 이후 Step 7 진행
- **Step 8**: 완전 독립, 언제든 실행 가능
- **각 Step 완료 시 반드시 `npm run validate` 통과 확인 후 다음 진행**

---

*마지막 업데이트: 2026-04-12 — **모든 Step 완료 ✅***
*기반: `.agent/infra/research.md`, Clerk v7 (`@clerk/nextjs@7.0.12`), Next.js 16 `proxy.ts` 규약*
*실제 변경 사항: `SignedIn`/`SignedOut` 대신 Clerk v7의 `Show` 컴포넌트 사용 (`when="signed-in"` / `when="signed-out"`)*
*`SQS_QUEUE_URL` 테스트 환경 주입: `vitest.config.mts` `env` 설정으로 처리*
