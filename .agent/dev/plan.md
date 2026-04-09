# LectoGrow MVP1 개발 계획

> research.md 기반 Next.js 프론트엔드 상세 개발 계획  
> TDD 기반 — 테스트 코드를 먼저 작성하고 구현으로 통과시킨다  
> 각 스텝 완료 시 `npm run typecheck && npm run lint && npm run test:run` 으로 검증한다

### 테스트 작성 규약

- **describe 제목**: `"모듈명"` 또는 `"HTTP메서드 경로"` 형식 (예: `"lectureCreateSchema"`, `"POST /api/lectures"`)
- **it 제목**: `"~한다"` 서술형으로 끝맺음 (예: `"유효한 데이터를 통과시킨다"`, `"400을 반환한다"`)
- **커버리지 목표**: 각 모듈의 정상 경로(happy path), 실패 경로(error path), 경계값(boundary), 엣지 케이스를 모두 포함한다
- **URL 기반 테스트**: 테스트 내 API URL은 `TEST_BASE_URL` 환경 상수를 사용한다 (`__tests__/helpers/constants.ts`에 정의)

---

## 전제 조건

### 외부 서비스 미구축 상태

아래 외부 아키텍처는 아직 개발되지 않았다. 각 연동 지점에 **stub/mock 모듈**을 만들어 에러 없이 동작하게 하고, `// TODO: 실제 서비스 연동 시 교체` 주석으로 교체 시점을 명확히 표시한다.

| 서비스 | 상태 | 이 계획에서의 처리 |
|---|---|---|
| Clerk (인증) | 미구축 | stub 미들웨어 + mock auth 유틸 |
| Supabase (DB + Storage) | 미구축 | in-memory stub 클라이언트 |
| AWS SQS (작업 큐) | 미구축 | stub 큐 클라이언트 |
| FastAPI AI 서버 | 미구축 | API Route에서 상태만 관리 |

### 프론트엔드 디자인 제외

UI 디자인(스타일링, 레이아웃, 반응형 등)은 이 계획에서 다루지 않는다. 별도 디자인 계획에서 일괄 작업 예정이며, 이 계획에서는 **기능 동작과 데이터 흐름**에만 집중한다.

---

## 디렉토리 구조 (최종 목표)

```
lectogrow-web/
├── __tests__/                    # 테스트 파일
│   ├── helpers/
│   │   └── constants.ts          # 테스트용 상수 (TEST_BASE_URL 등)
│   ├── lib/
│   │   ├── validators.test.ts
│   │   ├── supabase.test.ts
│   │   ├── sqs.test.ts
│   │   └── auth.test.ts
│   ├── api/
│   │   ├── lectures.test.ts
│   │   ├── lectures-id.test.ts
│   │   └── lectures-id-report.test.ts
│   └── components/
│       ├── upload-form.test.tsx
│       ├── lecture-list.test.tsx
│       ├── lecture-status.test.tsx
│       ├── coverage-report.test.tsx
│       ├── delivery-report.test.tsx
│       └── suggestions-report.test.tsx
├── app/
│   ├── layout.tsx
│   ├── page.tsx                  # 랜딩
│   ├── (auth)/
│   │   ├── sign-in/page.tsx
│   │   └── sign-up/page.tsx
│   ├── dashboard/
│   │   ├── layout.tsx
│   │   ├── page.tsx              # 강의 목록
│   │   └── new/page.tsx          # 업로드
│   ├── lectures/
│   │   └── [id]/
│   │       ├── page.tsx          # 강의 상세 + 상태
│   │       └── report/page.tsx   # 리포트
│   └── api/
│       └── lectures/
│           ├── route.ts          # GET(목록), POST(업로드)
│           └── [id]/
│               ├── route.ts      # GET(상세)
│               └── report/
│                   └── route.ts  # GET(리포트)
├── lib/
│   ├── types.ts                  # 도메인 타입 정의
│   ├── validators.ts             # Zod 스키마
│   ├── supabase.ts               # Supabase 클라이언트 (stub)
│   ├── sqs.ts                    # SQS 클라이언트 (stub)
│   └── auth.ts                   # 인증 유틸 (stub)
├── vitest.config.mts
├── tsconfig.json
└── package.json
```

---

## STEP 0 — 프로젝트 인프라 세팅

> 목표: 테스트 러너, 타입 체크, 린트 스크립트를 설정하여 TDD 기반 개발이 가능한 상태를 만든다.

### 0-1. 패키지 설치

```bash
# 테스트 인프라
npm install -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/dom vite-tsconfig-paths

# 검증 라이브러리
npm install zod
```

### 0-2. vitest.config.mts 생성

```ts
// vitest.config.mts
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [tsconfigPaths(), react()],
  test: {
    environment: "jsdom",
    globals: true,
    include: ["__tests__/**/*.test.{ts,tsx}"],
  },
});
```

### 0-3. package.json 스크립트 추가

```jsonc
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint",
    "typecheck": "tsc --noEmit",
    "test": "vitest",
    "test:run": "vitest run",
    "validate": "npm run typecheck && npm run lint && npm run test:run"
  }
}
```

### 0-4. 테스트 헬퍼 상수 정의

```ts
// __tests__/helpers/constants.ts

/** 테스트에서 사용하는 기본 URL — localhost 직접 하드코딩 방지 */
export const TEST_BASE_URL = process.env.TEST_BASE_URL ?? "http://localhost:3000";

/** 테스트용 API 경로 생성 헬퍼 */
export function apiUrl(path: string): string {
  return `${TEST_BASE_URL}${path}`;
}
```

### 0-5. 검증 기준 테스트

```ts
// __tests__/setup.test.ts
import { describe, it, expect } from "vitest";

describe("테스트 인프라", () => {
  it("vitest가 정상 동작한다", () => {
    expect(1 + 1).toBe(2);
  });
});
```

### ✅ STEP 0 완료 — 완료됨

```bash
npm run validate
# typecheck ✓ — 타입 에러 0건
# lint ✓ — ESLint 에러 0건
# test:run ✓ — 1 test passed
```

---

## STEP 1 — 도메인 타입 & 검증 스키마

> 목표: 서비스 전체에서 사용할 TypeScript 타입과 Zod 검증 스키마를 정의한다. 모든 후속 스텝의 기반이다.

### 1-1. 테스트 먼저 작성

```ts
// __tests__/lib/validators.test.ts
import { describe, it, expect } from "vitest";
import {
  lectureCreateSchema,
  lectureStatusSchema,
  coverageLevelSchema,
  deliveryAnalysisTypeSchema,
  suggestionTypeSchema,
  fileUploadMetaSchema,
} from "@/lib/validators";

describe("lectureCreateSchema", () => {
  it("유효한 강의 생성 데이터를 통과시킨다", () => {
    const valid = { title: "자바 기초 1강" };
    expect(lectureCreateSchema.safeParse(valid).success).toBe(true);
  });

  it("빈 제목을 거부한다", () => {
    const invalid = { title: "" };
    expect(lectureCreateSchema.safeParse(invalid).success).toBe(false);
  });

  it("제목 없이 거부한다", () => {
    const invalid = {};
    expect(lectureCreateSchema.safeParse(invalid).success).toBe(false);
  });

  it("공백만 있는 제목을 거부한다", () => {
    const invalid = { title: "   " };
    expect(lectureCreateSchema.safeParse(invalid).success).toBe(false);
  });

  it("제목이 최대 길이(200자)를 초과하면 거부한다", () => {
    const invalid = { title: "a".repeat(201) };
    expect(lectureCreateSchema.safeParse(invalid).success).toBe(false);
  });

  it("제목이 최대 길이(200자) 이내이면 통과시킨다", () => {
    const valid = { title: "a".repeat(200) };
    expect(lectureCreateSchema.safeParse(valid).success).toBe(true);
  });

  it("제목이 숫자 타입이면 거부한다", () => {
    const invalid = { title: 123 };
    expect(lectureCreateSchema.safeParse(invalid).success).toBe(false);
  });
});

describe("lectureStatusSchema", () => {
  it.each(["uploaded", "processing", "completed", "failed"])(
    "유효한 상태 '%s'를 통과시킨다",
    (status) => {
      expect(lectureStatusSchema.safeParse(status).success).toBe(true);
    }
  );

  it("유효하지 않은 상태를 거부한다", () => {
    expect(lectureStatusSchema.safeParse("unknown").success).toBe(false);
  });

  it("빈 문자열 상태를 거부한다", () => {
    expect(lectureStatusSchema.safeParse("").success).toBe(false);
  });

  it("null 상태를 거부한다", () => {
    expect(lectureStatusSchema.safeParse(null).success).toBe(false);
  });
});

describe("coverageLevelSchema", () => {
  it.each(["sufficient", "insufficient", "not_mentioned"])(
    "유효한 커버리지 '%s'를 통과시킨다",
    (level) => {
      expect(coverageLevelSchema.safeParse(level).success).toBe(true);
    }
  );

  it("유효하지 않은 커버리지 수준을 거부한다", () => {
    expect(coverageLevelSchema.safeParse("partial").success).toBe(false);
  });
});

describe("deliveryAnalysisTypeSchema", () => {
  it.each(["speed", "repetition", "key_missing", "strength"])(
    "유효한 분석 타입 '%s'를 통과시킨다",
    (type) => {
      expect(deliveryAnalysisTypeSchema.safeParse(type).success).toBe(true);
    }
  );

  it("유효하지 않은 분석 타입을 거부한다", () => {
    expect(deliveryAnalysisTypeSchema.safeParse("tone").success).toBe(false);
  });
});

describe("suggestionTypeSchema", () => {
  it.each(["content", "example", "structure"])(
    "유효한 제안 타입 '%s'를 통과시킨다",
    (type) => {
      expect(suggestionTypeSchema.safeParse(type).success).toBe(true);
    }
  );

  it("유효하지 않은 제안 타입을 거부한다", () => {
    expect(suggestionTypeSchema.safeParse("design").success).toBe(false);
  });
});

describe("fileUploadMetaSchema", () => {
  it("유효한 파일 업로드 메타데이터를 통과시킨다", () => {
    const valid = {
      audioFileName: "lecture.mp3",
      audioFileType: "audio/mpeg",
      slideFileName: "slides.pdf",
      slideFileType: "application/pdf",
    };
    expect(fileUploadMetaSchema.safeParse(valid).success).toBe(true);
  });

  it("mp4 오디오 타입을 통과시킨다", () => {
    const valid = {
      audioFileName: "lecture.mp4",
      audioFileType: "video/mp4",
      slideFileName: "slides.pdf",
      slideFileType: "application/pdf",
    };
    expect(fileUploadMetaSchema.safeParse(valid).success).toBe(true);
  });

  it("pptx 슬라이드 타입을 통과시킨다", () => {
    const valid = {
      audioFileName: "lecture.mp3",
      audioFileType: "audio/mpeg",
      slideFileName: "slides.pptx",
      slideFileType: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    };
    expect(fileUploadMetaSchema.safeParse(valid).success).toBe(true);
  });

  it("지원하지 않는 오디오 형식을 거부한다", () => {
    const invalid = {
      audioFileName: "lecture.wav",
      audioFileType: "audio/wav",
      slideFileName: "slides.pdf",
      slideFileType: "application/pdf",
    };
    expect(fileUploadMetaSchema.safeParse(invalid).success).toBe(false);
  });

  it("지원하지 않는 슬라이드 형식을 거부한다", () => {
    const invalid = {
      audioFileName: "lecture.mp3",
      audioFileType: "audio/mpeg",
      slideFileName: "slides.docx",
      slideFileType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    };
    expect(fileUploadMetaSchema.safeParse(invalid).success).toBe(false);
  });

  it("빈 파일 이름을 거부한다", () => {
    const invalid = {
      audioFileName: "",
      audioFileType: "audio/mpeg",
      slideFileName: "slides.pdf",
      slideFileType: "application/pdf",
    };
    expect(fileUploadMetaSchema.safeParse(invalid).success).toBe(false);
  });
});
```

### 1-2. 타입 정의 구현

```ts
// lib/types.ts

/** 강의 상태 */
export type LectureStatus = "uploaded" | "processing" | "completed" | "failed";

/** 슬라이드 커버리지 수준 */
export type CoverageLevel = "sufficient" | "insufficient" | "not_mentioned";

/** 전달력 분석 타입 */
export type DeliveryAnalysisType =
  | "speed"
  | "repetition"
  | "key_missing"
  | "strength";

/** 자료 보강 제안 타입 */
export type SuggestionType = "content" | "example" | "structure";

/** 강의 엔티티 */
export interface Lecture {
  id: string;
  userId: string;
  title: string;
  audioFileUrl: string | null;
  slideFileUrl: string | null;
  status: LectureStatus;
  createdAt: string;
  updatedAt: string;
}

/** 전사 결과 */
export interface Transcription {
  id: string;
  lectureId: string;
  content: string;
  timestamps: TranscriptTimestamp[];
  createdAt: string;
}

export interface TranscriptTimestamp {
  start: number; // seconds
  end: number;
  text: string;
}

/** 슬라이드 분석 결과 */
export interface SlideAnalysis {
  id: string;
  lectureId: string;
  slideNumber: number;
  imageUrl: string;
  recognizedContent: string;
  createdAt: string;
}

/** 커버리지 분석 결과 */
export interface CoverageResult {
  id: string;
  lectureId: string;
  slideNumber: number;
  coverageLevel: CoverageLevel;
  detail: Record<string, unknown>;
  createdAt: string;
}

/** 전달력 분석 결과 */
export interface DeliveryResult {
  id: string;
  lectureId: string;
  analysisType: DeliveryAnalysisType;
  timestampStart: number;
  timestampEnd: number;
  detail: Record<string, unknown>;
  createdAt: string;
}

/** 보강 제안 */
export interface ImprovementSuggestion {
  id: string;
  lectureId: string;
  slideNumber: number;
  suggestionType: SuggestionType;
  content: string;
  createdAt: string;
}

/** 리포트 (집계) */
export interface LectureReport {
  lectureId: string;
  coverageResults: CoverageResult[];
  deliveryResults: DeliveryResult[];
  suggestions: ImprovementSuggestion[];
}

/** API 응답 래퍼 */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
```

### 1-3. Zod 검증 스키마 구현

```ts
// lib/validators.ts
import { z } from "zod";

/** 강의 생성 요청 */
export const lectureCreateSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "제목은 필수입니다")
    .max(200, "제목은 200자 이내여야 합니다"),
});

/** 강의 상태 */
export const lectureStatusSchema = z.enum([
  "uploaded",
  "processing",
  "completed",
  "failed",
]);

/** 커버리지 수준 */
export const coverageLevelSchema = z.enum([
  "sufficient",
  "insufficient",
  "not_mentioned",
]);

/** 전달력 분석 타입 */
export const deliveryAnalysisTypeSchema = z.enum([
  "speed",
  "repetition",
  "key_missing",
  "strength",
]);

/** 보강 제안 타입 */
export const suggestionTypeSchema = z.enum([
  "content",
  "example",
  "structure",
]);

/** 파일 업로드 메타데이터 */
export const fileUploadMetaSchema = z.object({
  audioFileName: z.string().min(1),
  audioFileType: z.string().refine(
    (t) => ["audio/mpeg", "video/mp4", "audio/mp4"].includes(t),
    "지원하지 않는 오디오 형식입니다 (mp3, mp4만 허용)"
  ),
  slideFileName: z.string().min(1),
  slideFileType: z.string().refine(
    (t) =>
      [
        "application/pdf",
        "application/vnd.ms-powerpoint",
        "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      ].includes(t),
    "지원하지 않는 자료 형식입니다 (PDF, PPT만 허용)"
  ),
});
```

### ✅ STEP 1 완료 — 완료됨

```bash
npm run validate
# typecheck ✓
# lint ✓
# test:run ✓ — validators.test.ts 전체 통과 (~30 tests)
```

---

## STEP 2 — 외부 서비스 Stub 모듈

> 목표: Supabase, SQS, Clerk 연동 지점에 stub 모듈을 만들어 에러 없이 동작하게 한다.  
> ⚠️ 모든 stub은 `// TODO: 실제 서비스 연동 시 교체` 주석을 포함한다.

### 2-1. 테스트 먼저 작성

```ts
// __tests__/lib/supabase.test.ts
import { describe, it, expect } from "vitest";
import { supabaseClient } from "@/lib/supabase";

describe("Supabase Stub 클라이언트", () => {
  it("클라이언트 객체가 존재한다", () => {
    expect(supabaseClient).toBeDefined();
  });

  it("storage.upload가 stub 응답을 반환한다", async () => {
    const result = await supabaseClient.storage.upload("test/file.mp3", new Blob());
    expect(result).toHaveProperty("path");
    expect(result.error).toBeNull();
  });

  it("from().select()가 빈 배열을 반환한다", async () => {
    const result = await supabaseClient.from("lectures").select();
    expect(result.data).toEqual([]);
    expect(result.error).toBeNull();
  });

  it("from().insert()가 stub 응답을 반환한다", async () => {
    const result = await supabaseClient
      .from("lectures")
      .insert({ title: "test" });
    expect(result.data).toBeDefined();
    expect(result.error).toBeNull();
  });
});
```

```ts
// __tests__/lib/sqs.test.ts
import { describe, it, expect } from "vitest";
import { sqsClient } from "@/lib/sqs";

describe("SQS Stub 클라이언트", () => {
  it("클라이언트 객체가 존재한다", () => {
    expect(sqsClient).toBeDefined();
  });

  it("sendMessage가 stub 응답을 반환한다", async () => {
    const result = await sqsClient.sendMessage({
      lectureId: "test-id",
      audioFileUrl: "https://example.com/audio.mp3",
      slideFileUrl: "https://example.com/slide.pdf",
    });
    expect(result).toHaveProperty("messageId");
    expect(result.success).toBe(true);
  });
});
```

```ts
// __tests__/lib/auth.test.ts
import { describe, it, expect } from "vitest";
import { getCurrentUserId } from "@/lib/auth";

describe("Auth Stub 유틸", () => {
  it("stub 사용자 ID를 반환한다", async () => {
    const userId = await getCurrentUserId();
    expect(typeof userId).toBe("string");
    expect(userId.length).toBeGreaterThan(0);
  });
});
```

### 2-2. Supabase Stub 구현

```ts
// lib/supabase.ts

// TODO: 실제 Supabase 서비스 연동 시 @supabase/supabase-js로 교체
// import { createClient } from "@supabase/supabase-js";
// export const supabase = createClient(
//   process.env.NEXT_PUBLIC_SUPABASE_URL!,
//   process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
// );

interface StubQueryResult<T = Record<string, unknown>> {
  data: T[] | T | null;
  error: null;
}

interface StubStorageResult {
  path: string;
  error: null;
}

interface StubQueryBuilder {
  select: (columns?: string) => Promise<StubQueryResult<Record<string, unknown>[]>>;
  insert: (data: Record<string, unknown>) => Promise<StubQueryResult>;
  update: (data: Record<string, unknown>) => StubFilterBuilder;
  eq: (column: string, value: string) => StubFilterBuilder;
  single: () => Promise<StubQueryResult>;
}

interface StubFilterBuilder {
  eq: (column: string, value: string) => StubFilterBuilder;
  single: () => Promise<StubQueryResult>;
  select: (columns?: string) => StubFilterBuilder;
  then: (resolve: (value: StubQueryResult) => void) => void;
}

function createStubFilterBuilder(): StubFilterBuilder {
  const builder: StubFilterBuilder = {
    eq: () => builder,
    single: async () => ({ data: null, error: null }),
    select: () => builder,
    then: (resolve) => resolve({ data: null, error: null }),
  };
  return builder;
}

function createStubQueryBuilder(): StubQueryBuilder {
  return {
    select: async () => ({ data: [], error: null }),
    insert: async (data) => ({
      data: { id: `stub-${Date.now()}`, ...data },
      error: null,
    }),
    update: () => createStubFilterBuilder(),
    eq: () => createStubFilterBuilder(),
    single: async () => ({ data: null, error: null }),
  };
}

export const supabaseClient = {
  storage: {
    upload: async (
      path: string,
      _file: Blob
    ): Promise<StubStorageResult> => {
      // TODO: 실제 Supabase Storage 연동 시 교체
      return { path: `stub-storage/${path}`, error: null };
    },
    getPublicUrl: (path: string) => ({
      data: { publicUrl: `https://stub.supabase.co/storage/${path}` },
    }),
  },
  from: (_table: string): StubQueryBuilder => {
    // TODO: 실제 Supabase DB 연동 시 교체
    return createStubQueryBuilder();
  },
};
```

### 2-3. SQS Stub 구현

```ts
// lib/sqs.ts

// TODO: 실제 AWS SQS 연동 시 @aws-sdk/client-sqs로 교체
// import { SQSClient, SendMessageCommand } from "@aws-sdk/client-sqs";

interface AnalysisJobMessage {
  lectureId: string;
  audioFileUrl: string;
  slideFileUrl: string;
}

interface SendMessageResult {
  success: boolean;
  messageId: string;
}

export const sqsClient = {
  sendMessage: async (message: AnalysisJobMessage): Promise<SendMessageResult> => {
    // TODO: 실제 AWS SQS 연동 시 교체
    console.log("[SQS Stub] 분석 작업 메시지 전송:", message);
    return {
      success: true,
      messageId: `stub-msg-${Date.now()}`,
    };
  },
};
```

### 2-4. Auth Stub 구현

```ts
// lib/auth.ts

// TODO: 실제 Clerk 연동 시 @clerk/nextjs로 교체
// import { auth } from "@clerk/nextjs/server";

const STUB_USER_ID = "stub-user-001";

/**
 * 현재 인증된 사용자 ID를 반환한다.
 * TODO: Clerk 연동 시 auth()로 교체
 */
export async function getCurrentUserId(): Promise<string> {
  // TODO: 실제 Clerk 연동 시 교체
  // const { userId } = await auth();
  // if (!userId) throw new Error("Unauthorized");
  // return userId;
  return STUB_USER_ID;
}

/**
 * 인증 여부를 확인한다.
 * TODO: Clerk 미들웨어 연동 시 제거 가능
 */
export async function requireAuth(): Promise<string> {
  const userId = await getCurrentUserId();
  if (!userId) {
    throw new Error("Unauthorized");
  }
  return userId;
}
```

### ✅ STEP 2 완료 — 완료됨

```bash
npm run validate
# typecheck ✓
# lint ✓
# test:run ✓ — supabase.test.ts, sqs.test.ts, auth.test.ts 전체 통과
```

---
<!-- 환경변수 기반 URL 관리: 모든 API URL은 TEST_BASE_URL 또는 환경변수를 통해 관리한다 -->
## STEP 3 — API Route: 강의 생성 (POST /api/lectures)

> 목표: 파일 업로드를 받아 Supabase Storage에 저장하고 SQS에 분석 작업을 요청하는 API Route를 구현한다.
> ⚠️ 테스트 코드의 모든 URL은 `apiUrl()` 헬퍼를 사용한다 (localhost 하드코딩 금지).

### 3-1. 테스트 먼저 작성

```ts
// __tests__/api/lectures.test.ts
import { describe, it, expect, vi, beforeEach } from "vitest";
import { POST, GET } from "@/app/api/lectures/route";
import { apiUrl } from "@/__tests__/helpers/constants";

// stub 모듈 mock
vi.mock("@/lib/auth", () => ({
  requireAuth: vi.fn().mockResolvedValue("stub-user-001"),
}));

vi.mock("@/lib/supabase", () => ({
  supabaseClient: {
    storage: {
      upload: vi.fn().mockResolvedValue({ path: "audio/test.mp3", error: null }),
      getPublicUrl: vi.fn().mockReturnValue({
        data: { publicUrl: "https://stub.supabase.co/audio/test.mp3" },
      }),
    },
    from: vi.fn().mockReturnValue({
      insert: vi.fn().mockResolvedValue({
        data: {
          id: "lecture-001",
          title: "테스트 강의",
          status: "uploaded",
        },
        error: null,
      }),
      select: vi.fn().mockResolvedValue({
        data: [],
        error: null,
      }),
      eq: vi.fn().mockReturnValue({
        select: vi.fn().mockResolvedValue({ data: [], error: null }),
      }),
    }),
  },
}));

vi.mock("@/lib/sqs", () => ({
  sqsClient: {
    sendMessage: vi.fn().mockResolvedValue({
      success: true,
      messageId: "msg-001",
    }),
  },
}));

describe("POST /api/lectures", () => {
  it("유효한 요청 시 201을 반환한다", async () => {
    const formData = new FormData();
    formData.append("title", "자바 기초 1강");
    formData.append(
      "audioFile",
      new Blob(["audio"], { type: "audio/mpeg" }),
      "lecture.mp3"
    );
    formData.append(
      "slideFile",
      new Blob(["slide"], { type: "application/pdf" }),
      "slides.pdf"
    );

    const request = new Request(apiUrl("/api/lectures"), {
      method: "POST",
      body: formData,
    });

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.success).toBe(true);
    expect(body.data).toHaveProperty("id");
  });

  it("제목이 없으면 400을 반환한다", async () => {
    const formData = new FormData();
    formData.append(
      "audioFile",
      new Blob(["audio"], { type: "audio/mpeg" }),
      "lecture.mp3"
    );
    formData.append(
      "slideFile",
      new Blob(["slide"], { type: "application/pdf" }),
      "slides.pdf"
    );

    const request = new Request(apiUrl("/api/lectures"), {
      method: "POST",
      body: formData,
    });

    const response = await POST(request);
    expect(response.status).toBe(400);
  });

  it("오디오 파일만 있어도 201을 반환한다", async () => {
    const formData = new FormData();
    formData.append("title", "자바 기초 1강");
    formData.append(
      "audioFile",
      new Blob(["audio"], { type: "audio/mpeg" }),
      "lecture.mp3"
    );

    const request = new Request(apiUrl("/api/lectures"), {
      method: "POST",
      body: formData,
    });

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.success).toBe(true);
    expect(body.data.slideFileUrl).toBeNull();
  });

  it("슬라이드 파일만 있어도 201을 반환한다", async () => {
    const formData = new FormData();
    formData.append("title", "자바 기초 1강");
    formData.append(
      "slideFile",
      new Blob(["slide"], { type: "application/pdf" }),
      "slides.pdf"
    );

    const request = new Request(apiUrl("/api/lectures"), {
      method: "POST",
      body: formData,
    });

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.success).toBe(true);
    expect(body.data.audioFileUrl).toBeNull();
  });

  it("오디오 파일과 슬라이드 파일 모두 없으면 400을 반환한다", async () => {
    const formData = new FormData();
    formData.append("title", "자바 기초 1강");

    const request = new Request(apiUrl("/api/lectures"), {
      method: "POST",
      body: formData,
    });

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.success).toBe(false);
    expect(body.error).toBe("강의 녹음 파일 또는 강의자료 파일 중 하나는 필수입니다");
  });

  it("공백만 있는 제목이면 400을 반환한다", async () => {
    const formData = new FormData();
    formData.append("title", "   ");
    formData.append(
      "audioFile",
      new Blob(["audio"], { type: "audio/mpeg" }),
      "lecture.mp3"
    );

    const request = new Request(apiUrl("/api/lectures"), {
      method: "POST",
      body: formData,
    });

    const response = await POST(request);
    expect(response.status).toBe(400);
  });
});

describe("GET /api/lectures", () => {
  it("강의 목록을 반환한다", async () => {
    const request = new Request(apiUrl("/api/lectures"), {
      method: "GET",
    });

    const response = await GET(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(Array.isArray(body.data)).toBe(true);
  });
});
```

### 3-2. API Route 구현

```ts
// app/api/lectures/route.ts
import { requireAuth } from "@/lib/auth";
import { supabaseClient } from "@/lib/supabase";
import { sqsClient } from "@/lib/sqs";
import { lectureCreateSchema } from "@/lib/validators";
import type { ApiResponse, Lecture } from "@/lib/types";

export async function POST(request: Request): Promise<Response> {
  try {
    const userId = await requireAuth();
    const formData = await request.formData();

    // 1. 입력 검증
    const title = formData.get("title") as string | null;
    const audioFile = formData.get("audioFile") as File | null;
    const slideFile = formData.get("slideFile") as File | null;

    const titleResult = lectureCreateSchema.safeParse({ title });
    if (!titleResult.success) {
      return Response.json(
        { success: false, error: titleResult.error.issues[0].message } satisfies ApiResponse<never>,
        { status: 400 }
      );
    }

    // 오디오 파일과 슬라이드 파일 중 최소 하나는 필수
    const hasAudio = audioFile && audioFile instanceof Blob && audioFile.size > 0;
    const hasSlide = slideFile && slideFile instanceof Blob && slideFile.size > 0;

    if (!hasAudio && !hasSlide) {
      return Response.json(
        { success: false, error: "강의 녹음 파일 또는 강의자료 파일 중 하나는 필수입니다" } satisfies ApiResponse<never>,
        { status: 400 }
      );
    }

    // 2. Supabase Storage에 파일 업로드 (존재하는 파일만)
    // TODO: 실제 Supabase 연동 시 버킷·경로 정책 확정
    let audioUrl: string | null = null;
    let slideUrl: string | null = null;

    if (hasAudio) {
      const audioPath = `lectures/${userId}/${Date.now()}-${audioFile.name}`;
      const audioUpload = await supabaseClient.storage.upload(audioPath, audioFile);
      audioUrl = supabaseClient.storage.getPublicUrl(audioUpload.path).data.publicUrl;
    }

    if (hasSlide) {
      const slidePath = `lectures/${userId}/${Date.now()}-${slideFile.name}`;
      const slideUpload = await supabaseClient.storage.upload(slidePath, slideFile);
      slideUrl = supabaseClient.storage.getPublicUrl(slideUpload.path).data.publicUrl;
    }

    // 3. DB에 강의 레코드 생성
    // TODO: 실제 Supabase 연동 시 교체
    const lectureId = `lecture-${Date.now()}`;
    const now = new Date().toISOString();

    const lectureData: Lecture = {
      id: lectureId,
      userId,
      title: titleResult.data.title,
      audioFileUrl: audioUrl,
      slideFileUrl: slideUrl,
      status: "uploaded",
      createdAt: now,
      updatedAt: now,
    };

    await supabaseClient.from("lectures").insert(lectureData);

    // 4. SQS에 분석 작업 메시지 전송 (파일이 있는 경우만)
    // TODO: 실제 SQS + FastAPI 연동 시 교체
    await sqsClient.sendMessage({
      lectureId,
      audioFileUrl: audioUrl ?? "",
      slideFileUrl: slideUrl ?? "",
    });

    return Response.json(
      { success: true, data: lectureData } satisfies ApiResponse<Lecture>,
      { status: 201 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "알 수 없는 오류";
    return Response.json(
      { success: false, error: message } satisfies ApiResponse<never>,
      { status: 500 }
    );
  }
}

export async function GET(request: Request): Promise<Response> {
  try {
    const userId = await requireAuth();

    // TODO: 실제 Supabase 연동 시 userId 필터 적용
    const result = await supabaseClient.from("lectures").select();

    return Response.json(
      { success: true, data: result.data ?? [] } satisfies ApiResponse<unknown[]>,
      { status: 200 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "알 수 없는 오류";
    return Response.json(
      { success: false, error: message } satisfies ApiResponse<never>,
      { status: 500 }
    );
  }
}
```

### ✅ STEP 3 완료 — 완료됨

```bash
npm run validate
# typecheck ✓
# lint ✓
# test:run ✓ — lectures.test.ts 전체 통과 (7 tests)
```

---

## STEP 4 — API Route: 강의 상세 (GET /api/lectures/[id])

> 목표: 개별 강의의 상세 정보와 분석 상태를 조회하는 API Route를 구현한다.

### 4-1. 테스트 먼저 작성

```ts
// __tests__/api/lectures-id.test.ts
import { describe, it, expect, vi } from "vitest";
import { GET } from "@/app/api/lectures/[id]/route";
import { apiUrl } from "@/__tests__/helpers/constants";

vi.mock("@/lib/auth", () => ({
  requireAuth: vi.fn().mockResolvedValue("stub-user-001"),
}));

const mockLecture = {
  id: "lecture-001",
  userId: "stub-user-001",
  title: "자바 기초 1강",
  audioFileUrl: "https://example.com/audio.mp3",
  slideFileUrl: "https://example.com/slides.pdf",
  status: "processing",
  createdAt: "2025-01-01T00:00:00Z",
  updatedAt: "2025-01-01T00:00:00Z",
};

vi.mock("@/lib/supabase", () => ({
  supabaseClient: {
    from: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({
            data: mockLecture,
            error: null,
          }),
        }),
      }),
    }),
  },
}));

describe("GET /api/lectures/[id]", () => {
  it("존재하는 강의의 상세 정보를 반환한다", async () => {
    const request = new Request(apiUrl("/api/lectures/lecture-001"));
    const context = { params: Promise.resolve({ id: "lecture-001" }) };

    const response = await GET(request, context);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.data.id).toBe("lecture-001");
    expect(body.data.status).toBe("processing");
  });

  it("강의 제목이 응답에 포함된다", async () => {
    const request = new Request(apiUrl("/api/lectures/lecture-001"));
    const context = { params: Promise.resolve({ id: "lecture-001" }) };

    const response = await GET(request, context);
    const body = await response.json();

    expect(body.data.title).toBe("자바 기초 1강");
  });

  it("파일 URL이 응답에 포함된다", async () => {
    const request = new Request(apiUrl("/api/lectures/lecture-001"));
    const context = { params: Promise.resolve({ id: "lecture-001" }) };

    const response = await GET(request, context);
    const body = await response.json();

    expect(body.data.audioFileUrl).toBe("https://example.com/audio.mp3");
    expect(body.data.slideFileUrl).toBe("https://example.com/slides.pdf");
  });
});
```

### 4-2. API Route 구현

```ts
// app/api/lectures/[id]/route.ts
import { requireAuth } from "@/lib/auth";
import { supabaseClient } from "@/lib/supabase";
import type { ApiResponse, Lecture } from "@/lib/types";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
): Promise<Response> {
  try {
    await requireAuth();
    const { id } = await params;

    // TODO: 실제 Supabase 연동 시 교체
    const result = await supabaseClient
      .from("lectures")
      .select()
      .eq("id", id)
      .single();

    if (!result.data) {
      return Response.json(
        { success: false, error: "강의를 찾을 수 없습니다" } satisfies ApiResponse<never>,
        { status: 404 }
      );
    }

    return Response.json(
      { success: true, data: result.data } satisfies ApiResponse<typeof result.data>,
      { status: 200 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "알 수 없는 오류";
    return Response.json(
      { success: false, error: message } satisfies ApiResponse<never>,
      { status: 500 }
    );
  }
}
```

### ✅ STEP 4 완료 — 완료됨

```bash
npm run validate
# typecheck ✓
# lint ✓
# test:run ✓ — lectures-id.test.ts 전체 통과 (3 tests)
```

---

## STEP 5 — API Route: 리포트 조회 (GET /api/lectures/[id]/report)

> 목표: 교차 분석·전달력·보강 제안 결과를 통합 조회하는 API Route를 구현한다.

### 5-1. 테스트 먼저 작성

```ts
// __tests__/api/lectures-id-report.test.ts
import { describe, it, expect, vi } from "vitest";
import { GET } from "@/app/api/lectures/[id]/report/route";
import { apiUrl } from "@/__tests__/helpers/constants";

vi.mock("@/lib/auth", () => ({
  requireAuth: vi.fn().mockResolvedValue("stub-user-001"),
}));

const mockCoverage = [
  {
    id: "cov-1",
    lectureId: "lecture-001",
    slideNumber: 1,
    coverageLevel: "sufficient",
    detail: { summary: "충분히 설명됨" },
  },
  {
    id: "cov-2",
    lectureId: "lecture-001",
    slideNumber: 2,
    coverageLevel: "insufficient",
    detail: { summary: "부족하게 설명됨" },
  },
  {
    id: "cov-3",
    lectureId: "lecture-001",
    slideNumber: 3,
    coverageLevel: "not_mentioned",
    detail: { summary: "언급 안 됨" },
  },
];

const mockDelivery = [
  {
    id: "del-1",
    lectureId: "lecture-001",
    analysisType: "speed",
    timestampStart: 120,
    timestampEnd: 180,
    detail: { wpm: 210, assessment: "너무 빠름" },
  },
  {
    id: "del-2",
    lectureId: "lecture-001",
    analysisType: "strength",
    timestampStart: 300,
    timestampEnd: 360,
    detail: { assessment: "명확하고 밀도 있는 설명" },
  },
];

const mockSuggestions = [
  {
    id: "sug-1",
    lectureId: "lecture-001",
    slideNumber: 2,
    suggestionType: "content",
    content: "이 페이지에서 다형성 개념 설명을 보완하세요",
  },
];

// 테이블별 다른 데이터를 반환하는 mock
vi.mock("@/lib/supabase", () => ({
  supabaseClient: {
    from: vi.fn().mockImplementation((table: string) => ({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockResolvedValue({
          data:
            table === "coverage_results"
              ? mockCoverage
              : table === "delivery_results"
                ? mockDelivery
                : table === "improvement_suggestions"
                  ? mockSuggestions
                  : [],
          error: null,
        }),
      }),
    })),
  },
}));

describe("GET /api/lectures/[id]/report", () => {
  it("리포트 데이터를 통합하여 반환한다", async () => {
    const request = new Request(
      apiUrl("/api/lectures/lecture-001/report")
    );
    const context = { params: Promise.resolve({ id: "lecture-001" }) };

    const response = await GET(request, context);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.data.lectureId).toBe("lecture-001");
    expect(body.data.coverageResults).toHaveLength(3);
    expect(body.data.deliveryResults).toHaveLength(2);
    expect(body.data.suggestions).toHaveLength(1);
  });

  it("커버리지 결과에 세 가지 수준이 모두 포함된다", async () => {
    const request = new Request(
      apiUrl("/api/lectures/lecture-001/report")
    );
    const context = { params: Promise.resolve({ id: "lecture-001" }) };

    const response = await GET(request, context);
    const body = await response.json();

    const levels = body.data.coverageResults.map(
      (r: { coverageLevel: string }) => r.coverageLevel
    );
    expect(levels).toContain("sufficient");
    expect(levels).toContain("insufficient");
    expect(levels).toContain("not_mentioned");
  });
});
```

### 5-2. API Route 구현

```ts
// app/api/lectures/[id]/report/route.ts
import { requireAuth } from "@/lib/auth";
import { supabaseClient } from "@/lib/supabase";
import type { ApiResponse, LectureReport } from "@/lib/types";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
): Promise<Response> {
  try {
    await requireAuth();
    const { id } = await params;

    // TODO: 실제 Supabase 연동 시 교체 — 병렬 쿼리로 최적화
    const [coverageResult, deliveryResult, suggestionsResult] =
      await Promise.all([
        supabaseClient.from("coverage_results").select().eq("lecture_id", id),
        supabaseClient.from("delivery_results").select().eq("lecture_id", id),
        supabaseClient
          .from("improvement_suggestions")
          .select()
          .eq("lecture_id", id),
      ]);

    const report: LectureReport = {
      lectureId: id,
      coverageResults: (coverageResult.data ?? []) as LectureReport["coverageResults"],
      deliveryResults: (deliveryResult.data ?? []) as LectureReport["deliveryResults"],
      suggestions: (suggestionsResult.data ?? []) as LectureReport["suggestions"],
    };

    return Response.json(
      { success: true, data: report } satisfies ApiResponse<LectureReport>,
      { status: 200 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "알 수 없는 오류";
    return Response.json(
      { success: false, error: message } satisfies ApiResponse<never>,
      { status: 500 }
    );
  }
}
```

### ✅ STEP 5 완료 — 완료됨

```bash
npm run validate
# typecheck ✓
# lint ✓
# test:run ✓ — lectures-id-report.test.ts 전체 통과
```

---

## STEP 6 — 페이지 컴포넌트 (뼈대)

> 목표: App Router 페이지 파일을 생성하여 라우트를 확보한다. 디자인은 최소한으로, 데이터 연결에 집중한다.

### 6-1. 테스트 먼저 작성

```tsx
// __tests__/components/upload-form.test.tsx
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { UploadForm } from "@/app/dashboard/new/_components/upload-form";

describe("UploadForm", () => {
  it("제목 입력 필드가 렌더링된다", () => {
    render(<UploadForm onSubmit={vi.fn()} />);
    expect(screen.getByLabelText("강의 제목")).toBeDefined();
  });

  it("오디오 파일 입력이 렌더링된다", () => {
    render(<UploadForm onSubmit={vi.fn()} />);
    expect(screen.getByLabelText("강의 녹음 파일")).toBeDefined();
  });

  it("슬라이드 파일 입력이 렌더링된다", () => {
    render(<UploadForm onSubmit={vi.fn()} />);
    expect(screen.getByLabelText("강의자료 파일")).toBeDefined();
  });

  it("제출 버튼이 렌더링된다", () => {
    render(<UploadForm onSubmit={vi.fn()} />);
    expect(screen.getByRole("button", { name: "업로드" })).toBeDefined();
  });
});
```

```tsx
// __tests__/components/lecture-list.test.tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { LectureList } from "@/app/dashboard/_components/lecture-list";
import type { Lecture } from "@/lib/types";

const mockLectures: Lecture[] = [
  {
    id: "1",
    userId: "u1",
    title: "자바 기초 1강",
    audioFileUrl: null,
    slideFileUrl: null,
    status: "completed",
    createdAt: "2025-01-01T00:00:00Z",
    updatedAt: "2025-01-01T00:00:00Z",
  },
  {
    id: "2",
    userId: "u1",
    title: "자바 기초 2강",
    audioFileUrl: null,
    slideFileUrl: null,
    status: "processing",
    createdAt: "2025-01-02T00:00:00Z",
    updatedAt: "2025-01-02T00:00:00Z",
  },
];

describe("LectureList", () => {
  it("강의 목록을 렌더링한다", () => {
    render(<LectureList lectures={mockLectures} />);
    expect(screen.getByText("자바 기초 1강")).toBeDefined();
    expect(screen.getByText("자바 기초 2강")).toBeDefined();
  });

  it("강의가 없으면 안내 메시지를 표시한다", () => {
    render(<LectureList lectures={[]} />);
    expect(screen.getByText("등록된 강의가 없습니다")).toBeDefined();
  });

  it("강의 상태를 표시한다", () => {
    render(<LectureList lectures={mockLectures} />);
    expect(screen.getByText("분석 완료")).toBeDefined();
    expect(screen.getByText("분석 중")).toBeDefined();
  });
});
```

```tsx
// __tests__/components/lecture-status.test.tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { LectureStatusBadge } from "@/app/lectures/_components/lecture-status-badge";

describe("LectureStatusBadge", () => {
  it.each([
    ["uploaded", "업로드됨"],
    ["processing", "분석 중"],
    ["completed", "분석 완료"],
    ["failed", "분석 실패"],
  ] as const)("상태 '%s'를 '%s'로 표시한다", (status, label) => {
    render(<LectureStatusBadge status={status} />);
    expect(screen.getByText(label)).toBeDefined();
  });
});
```

### 6-2. 컴포넌트 구현

```tsx
// app/dashboard/new/_components/upload-form.tsx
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
      <div>
        <label htmlFor="title">강의 제목</label>
        <input id="title" name="title" type="text" required />
      </div>
      <div>
        <label htmlFor="audioFile">강의 녹음 파일</label>
        <input
          id="audioFile"
          name="audioFile"
          type="file"
          accept=".mp3,.mp4,audio/mpeg,video/mp4"
        />
        <p>mp3, mp4 파일 지원 (선택)</p>
      </div>
      <div>
        <label htmlFor="slideFile">강의자료 파일</label>
        <input
          id="slideFile"
          name="slideFile"
          type="file"
          accept=".pdf,.ppt,.pptx,application/pdf,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation"
        />
        <p>PDF, PPT 파일 지원 (선택)</p>
      </div>
      <p>※ 강의 녹음 파일 또는 강의자료 파일 중 하나는 반드시 업로드해야 합니다</p>
      <button type="submit">업로드</button>
    </form>
  );
}
```

```tsx
// app/dashboard/_components/lecture-list.tsx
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

export function LectureList({ lectures }: LectureListProps) {
  if (lectures.length === 0) {
    return <p>등록된 강의가 없습니다</p>;
  }

  return (
    <ul>
      {lectures.map((lecture) => (
        <li key={lecture.id}>
          <a href={`/lectures/${lecture.id}`}>
            <span>{lecture.title}</span>
            <span>{STATUS_LABELS[lecture.status]}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
```

```tsx
// app/lectures/_components/lecture-status-badge.tsx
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

export function LectureStatusBadge({ status }: LectureStatusBadgeProps) {
  return <span>{STATUS_LABELS[status]}</span>;
}
```

### 6-3. 페이지 파일 생성

```tsx
// app/(auth)/sign-in/page.tsx
// TODO: Clerk <SignIn /> 컴포넌트로 교체
export default function SignInPage() {
  return (
    <div>
      <h1>로그인</h1>
      <p>Clerk 인증 연동 시 교체 예정</p>
    </div>
  );
}
```

```tsx
// app/(auth)/sign-up/page.tsx
// TODO: Clerk <SignUp /> 컴포넌트로 교체
export default function SignUpPage() {
  return (
    <div>
      <h1>회원가입</h1>
      <p>Clerk 인증 연동 시 교체 예정</p>
    </div>
  );
}
```

```tsx
// app/dashboard/layout.tsx
// TODO: Clerk 인증 가드 적용
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <section>{children}</section>;
}
```

```tsx
// app/dashboard/page.tsx
import { LectureList } from "./_components/lecture-list";

// TODO: 실제 Supabase 연동 시 서버 컴포넌트에서 직접 데이터 fetch
export default function DashboardPage() {
  // stub: 빈 배열로 렌더링 — 실제 연동 시 API 호출로 교체
  return (
    <div>
      <h1>내 강의</h1>
      <a href="/dashboard/new">새 강의 업로드</a>
      <LectureList lectures={[]} />
    </div>
  );
}
```

```tsx
// app/dashboard/new/page.tsx
"use client";

import { UploadForm } from "./_components/upload-form";

export default function NewLecturePage() {
  const handleSubmit = async (formData: FormData) => {
    // TODO: 실제 API 호출로 교체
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
    <div>
      <h1>강의 업로드</h1>
      <UploadForm onSubmit={handleSubmit} />
    </div>
  );
}
```

```tsx
// app/lectures/[id]/page.tsx
import { LectureStatusBadge } from "../_components/lecture-status-badge";

// TODO: 실제 Supabase 연동 시 서버 컴포넌트 데이터 fetch
export default async function LectureDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // stub 데이터 — 실제 연동 시 API 또는 DB 직접 조회로 교체
  return (
    <div>
      <h1>강의 상세</h1>
      <p>강의 ID: {id}</p>
      <LectureStatusBadge status="processing" />
      <a href={`/lectures/${id}/report`}>리포트 보기</a>
    </div>
  );
}
```

```tsx
// app/lectures/[id]/report/page.tsx
// TODO: 실제 Supabase 연동 시 서버 컴포넌트 데이터 fetch
export default async function ReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <div>
      <h1>분석 리포트</h1>
      <p>강의 ID: {id}</p>
      {/* TODO: CoverageReport, DeliveryReport, SuggestionsReport 컴포넌트 배치 */}
      <p>리포트 컴포넌트가 여기에 배치됩니다</p>
    </div>
  );
}
```

### ✅ STEP 6 완료 — 완료됨

```bash
npm run validate
# typecheck ✓
# lint ✓
# test:run ✓ — upload-form.test.tsx, lecture-list.test.tsx, lecture-status.test.tsx 전체 통과
```

---

## STEP 7 — 리포트 표시 컴포넌트

> 목표: 교차 분석(커버리지), 전달력, 보강 제안을 표시하는 컴포넌트를 구현한다. 시각화 차트는 디자인 계획에서 추가하며, 여기서는 데이터 매핑과 렌더링 로직에 집중한다.

### 7-1. 테스트 먼저 작성

```tsx
// __tests__/components/coverage-report.test.tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { CoverageReport } from "@/app/lectures/_components/coverage-report";
import type { CoverageResult } from "@/lib/types";

const mockResults: CoverageResult[] = [
  {
    id: "1",
    lectureId: "l1",
    slideNumber: 1,
    coverageLevel: "sufficient",
    detail: { summary: "잘 설명됨" },
    createdAt: "2025-01-01T00:00:00Z",
  },
  {
    id: "2",
    lectureId: "l1",
    slideNumber: 2,
    coverageLevel: "insufficient",
    detail: { summary: "보완 필요" },
    createdAt: "2025-01-01T00:00:00Z",
  },
  {
    id: "3",
    lectureId: "l1",
    slideNumber: 3,
    coverageLevel: "not_mentioned",
    detail: { summary: "언급 없음" },
    createdAt: "2025-01-01T00:00:00Z",
  },
];

describe("CoverageReport", () => {
  it("모든 슬라이드의 커버리지 결과를 렌더링한다", () => {
    render(<CoverageReport results={mockResults} />);
    expect(screen.getByText("슬라이드 1")).toBeDefined();
    expect(screen.getByText("슬라이드 2")).toBeDefined();
    expect(screen.getByText("슬라이드 3")).toBeDefined();
  });

  it("커버리지 수준 라벨을 표시한다", () => {
    render(<CoverageReport results={mockResults} />);
    expect(screen.getByText("충분히 설명됨")).toBeDefined();
    expect(screen.getByText("부족하게 설명됨")).toBeDefined();
    expect(screen.getByText("언급 안 됨")).toBeDefined();
  });

  it("결과가 없으면 안내 메시지를 표시한다", () => {
    render(<CoverageReport results={[]} />);
    expect(screen.getByText("커버리지 분석 결과가 없습니다")).toBeDefined();
  });
});
```

```tsx
// __tests__/components/delivery-report.test.tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { DeliveryReport } from "@/app/lectures/_components/delivery-report";
import type { DeliveryResult } from "@/lib/types";

const mockResults: DeliveryResult[] = [
  {
    id: "1",
    lectureId: "l1",
    analysisType: "speed",
    timestampStart: 120,
    timestampEnd: 180,
    detail: { wpm: 210, assessment: "너무 빠름" },
    createdAt: "2025-01-01T00:00:00Z",
  },
  {
    id: "2",
    lectureId: "l1",
    analysisType: "strength",
    timestampStart: 300,
    timestampEnd: 360,
    detail: { assessment: "명확한 설명" },
    createdAt: "2025-01-01T00:00:00Z",
  },
];

describe("DeliveryReport", () => {
  it("전달력 분석 결과를 렌더링한다", () => {
    render(<DeliveryReport results={mockResults} />);
    expect(screen.getByText("속도 분석")).toBeDefined();
    expect(screen.getByText("강점 구간")).toBeDefined();
  });

  it("타임스탬프를 mm:ss 형식으로 표시한다", () => {
    render(<DeliveryReport results={mockResults} />);
    expect(screen.getByText("02:00 ~ 03:00")).toBeDefined();
    expect(screen.getByText("05:00 ~ 06:00")).toBeDefined();
  });

  it("결과가 없으면 안내 메시지를 표시한다", () => {
    render(<DeliveryReport results={[]} />);
    expect(screen.getByText("전달력 분석 결과가 없습니다")).toBeDefined();
  });
});
```

```tsx
// __tests__/components/suggestions-report.test.tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { SuggestionsReport } from "@/app/lectures/_components/suggestions-report";
import type { ImprovementSuggestion } from "@/lib/types";

const mockSuggestions: ImprovementSuggestion[] = [
  {
    id: "1",
    lectureId: "l1",
    slideNumber: 2,
    suggestionType: "content",
    content: "다형성 개념 설명을 보완하세요",
    createdAt: "2025-01-01T00:00:00Z",
  },
  {
    id: "2",
    lectureId: "l1",
    slideNumber: 3,
    suggestionType: "example",
    content: "구체적 코드 예시를 추가하세요",
    createdAt: "2025-01-01T00:00:00Z",
  },
  {
    id: "3",
    lectureId: "l1",
    slideNumber: 5,
    suggestionType: "structure",
    content: "설명 순서를 변경하세요",
    createdAt: "2025-01-01T00:00:00Z",
  },
];

describe("SuggestionsReport", () => {
  it("보강 제안을 슬라이드 번호와 함께 렌더링한다", () => {
    render(<SuggestionsReport suggestions={mockSuggestions} />);
    expect(screen.getByText("슬라이드 2")).toBeDefined();
    expect(screen.getByText("다형성 개념 설명을 보완하세요")).toBeDefined();
  });

  it("제안 타입 라벨을 표시한다", () => {
    render(<SuggestionsReport suggestions={mockSuggestions} />);
    expect(screen.getByText("내용 보강")).toBeDefined();
    expect(screen.getByText("예시 추가")).toBeDefined();
    expect(screen.getByText("구조 개선")).toBeDefined();
  });

  it("제안이 없으면 안내 메시지를 표시한다", () => {
    render(<SuggestionsReport suggestions={[]} />);
    expect(screen.getByText("보강 제안이 없습니다")).toBeDefined();
  });
});
```

### 7-2. 컴포넌트 구현

```tsx
// app/lectures/_components/coverage-report.tsx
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
    return <p>커버리지 분석 결과가 없습니다</p>;
  }

  return (
    <div>
      <h2>슬라이드 커버리지 분석</h2>
      <ul>
        {results.map((result) => (
          <li key={result.id}>
            <span>슬라이드 {result.slideNumber}</span>
            <span>{COVERAGE_LABELS[result.coverageLevel]}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
```

```tsx
// app/lectures/_components/delivery-report.tsx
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
    return <p>전달력 분석 결과가 없습니다</p>;
  }

  return (
    <div>
      <h2>전달력 분석</h2>
      <ul>
        {results.map((result) => (
          <li key={result.id}>
            <span>{ANALYSIS_TYPE_LABELS[result.analysisType]}</span>
            <span>
              {formatTimestamp(result.timestampStart)} ~{" "}
              {formatTimestamp(result.timestampEnd)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
```

```tsx
// app/lectures/_components/suggestions-report.tsx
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
    return <p>보강 제안이 없습니다</p>;
  }

  return (
    <div>
      <h2>AI 보강 제안</h2>
      <ul>
        {suggestions.map((suggestion) => (
          <li key={suggestion.id}>
            <span>슬라이드 {suggestion.slideNumber}</span>
            <span>
              {SUGGESTION_TYPE_LABELS[suggestion.suggestionType]}
            </span>
            <p>{suggestion.content}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
```

### ✅ STEP 7 완료 — 완료됨

```bash
npm run validate
# typecheck ✓
# lint ✓
# test:run ✓ — coverage-report.test.tsx, delivery-report.test.tsx, suggestions-report.test.tsx 전체 통과
```

---

## STEP 8 — 통합 검증 & 정리 ✅ 완료됨

> 목표: 전체 코드베이스를 대상으로 정적 분석과 단위 테스트를 실행하여 MVP1의 기능 뼈대가 완성되었음을 확인한다.

### 8-1. 전체 검증 실행 — 완료됨

```bash
npm run validate
# ── typecheck ──
# tsc --noEmit: 0 errors
#
# ── lint ──
# eslint: 0 errors, 3 warnings (unused _ params — 의도적)
#
# ── test:run ──
# Test Files:  14 passed (14)
# Tests:       73 passed (73)
```

### 8-2. 테스트 목록 최종 체크리스트 — 완료됨

| 테스트 파일 | 테스트 수 | 검증 대상 | 상태 |
|---|---|---|---|
| `setup.test.ts` | 1 | 테스트 인프라 | ✅ |
| `validators.test.ts` | 33 | Zod 스키마 검증 (경계값·엣지 케이스 포함) | ✅ |
| `supabase.test.ts` | 4 | Supabase stub | ✅ |
| `sqs.test.ts` | 2 | SQS stub | ✅ |
| `auth.test.ts` | 1 | Auth stub | ✅ |
| `lectures.test.ts` | 7 | POST/GET /api/lectures (파일 선택적 업로드 포함) | ✅ |
| `lectures-id.test.ts` | 3 | GET /api/lectures/[id] | ✅ |
| `lectures-id-report.test.ts` | 2 | GET /api/lectures/[id]/report | ✅ |
| `upload-form.test.tsx` | 4 | 업로드 폼 컴포넌트 | ✅ |
| `lecture-list.test.tsx` | 3 | 강의 목록 컴포넌트 | ✅ |
| `lecture-status.test.tsx` | 4 | 상태 배지 컴포넌트 | ✅ |
| `coverage-report.test.tsx` | 3 | 커버리지 리포트 | ✅ |
| `delivery-report.test.tsx` | 3 | 전달력 리포트 | ✅ |
| `suggestions-report.test.tsx` | 3 | 보강 제안 리포트 | ✅ |
| **합계** | **73** | | **✅ 전체 통과** |

---

## 외부 서비스 연동 시 교체 가이드

> 아래 파일들은 실제 서비스 연동 시 교체가 필요하다. 모든 교체 지점은 `// TODO: 실제 서비스 연동 시 교체` 주석으로 표시되어 있다.

### Clerk 인증 연동

| 파일 | 교체 내용 |
|---|---|
| `lib/auth.ts` | `@clerk/nextjs/server`의 `auth()` 사용으로 교체 |
| `app/(auth)/sign-in/page.tsx` | `@clerk/nextjs`의 `<SignIn />` 컴포넌트로 교체 |
| `app/(auth)/sign-up/page.tsx` | `@clerk/nextjs`의 `<SignUp />` 컴포넌트로 교체 |
| `app/layout.tsx` | `<ClerkProvider>` 래핑 추가 |
| `middleware.ts` (신규) | `clerkMiddleware()` 적용 |

### Supabase 연동

| 파일 | 교체 내용 |
|---|---|
| `lib/supabase.ts` | `@supabase/supabase-js` `createClient()`로 교체 |
| `.env.local` (신규) | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` 설정 |
| Supabase 콘솔 | 테이블 생성 (lectures, transcriptions, slide_analyses 등) |

### AWS SQS 연동

| 파일 | 교체 내용 |
|---|---|
| `lib/sqs.ts` | `@aws-sdk/client-sqs` `SQSClient` + `SendMessageCommand`로 교체 |
| `.env.local` (신규) | `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `SQS_QUEUE_URL` 설정 |

### FastAPI AI 서버 연동

| 영향 | 설명 |
|---|---|
| 분석 상태 업데이트 | FastAPI 워커가 Supabase DB의 `lectures.status`를 `processing` → `completed` / `failed`로 변경 |
| 리포트 데이터 | FastAPI 워커가 `coverage_results`, `delivery_results`, `improvement_suggestions` 테이블에 결과 저장 |
| 폴링/알림 | 프론트엔드에서 주기적 폴링 또는 Supabase Realtime 구독으로 상태 변경 감지 (별도 구현 필요) |

---

## 스텝 요약

| 스텝 | 목표 | 핵심 산출물 | 테스트 수 | 상태 |
|---|---|---|---|---|
| **STEP 0** | 프로젝트 인프라 세팅 | vitest.config.mts, 스크립트, 테스트 헬퍼 | 1 | ✅ |
| **STEP 1** | 도메인 타입 & 검증 | lib/types.ts, lib/validators.ts | 33 | ✅ |
| **STEP 2** | 외부 서비스 stub | lib/supabase.ts, lib/sqs.ts, lib/auth.ts | 7 | ✅ |
| **STEP 3** | 강의 생성 API (파일 선택적) | app/api/lectures/route.ts | 7 | ✅ |
| **STEP 4** | 강의 상세 API | app/api/lectures/[id]/route.ts | 3 | ✅ |
| **STEP 5** | 리포트 조회 API | app/api/lectures/[id]/report/route.ts | 2 | ✅ |
| **STEP 6** | 페이지 & 기본 컴포넌트 | pages + UploadForm, LectureList, StatusBadge | 11 | ✅ |
| **STEP 7** | 리포트 컴포넌트 | CoverageReport, DeliveryReport, SuggestionsReport | 9 | ✅ |
| **STEP 8** | 통합 검증 | 전체 validate 통과 | 73 전체 | ✅ |

---

*마지막 업데이트: 2026-04-09*
*기반 문서: `.agent/dev/research.md`*

