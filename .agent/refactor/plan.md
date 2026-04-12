# LectoGrow 리팩토링 계획

> **날짜**: 2026-04-12
> **범위**: 파일 형식 제한 변경, 분석 리포트 개선, 파일 미리보기/다운로드, 슬라이드별 통합 분석 뷰
> **검증**: 각 Step 완료 후 `npm run validate` (typecheck + lint + test:run) 필수 통과
> **⚠️ 테스트 원칙**: 테스트는 정말 필요할 때만 수정할 수 있고, 임의로 통과시키는 등의 수정은 절대 수행해서는 안 된다.

---

## 현재 코드 분석

### 파일 형식 제한 (현재)
| 항목 | 현재 허용 | 변경 목표 |
|---|---|---|
| 강의 음성 | mp3, mp4, m4a, wav, ogg, webm, aac, flac (storage.ts MIME_MAP) | **mp3, m4a만** |
| 강의자료 | pdf, pptx, ppt (storage.ts MIME_MAP) | **pdf만** |
| 업로드 폼 accept | `.mp3,.mp4,audio/mpeg,video/mp4` | `.mp3,.m4a,audio/mpeg,audio/mp4` |
| 업로드 폼 힌트 | "mp3, mp4 지원" | "mp3, m4a 지원" |
| validators.ts fileUploadMetaSchema | `audio/mpeg, video/mp4, audio/mp4` | `audio/mpeg, audio/mp4` |
| validators.ts slideFileType | `pdf, ppt, pptx` | `pdf만` |

### 분석 리포트 구조 (현재 → 유지)
- **별도 페이지**: `/lectures/[id]/report` → `app/lectures/[id]/report/page.tsx`
- **별도 API**: `/api/lectures/[id]/report` → `app/api/lectures/[id]/report/route.ts`
- **3개 리포트 컴포넌트**: `coverage-report.tsx`, `delivery-report.tsx`, `suggestions-report.tsx`
- **강의 상세 페이지**: `completed` 상태일 때 "분석 리포트 보기" 링크 표시 (유지)
- **detail 필드**: DeliveryResult에 `detail: Record<string, string | number | boolean>` 있지만 UI에 미표시

### 파일 접근 (현재)
- 파일 카드에 파일명만 표시 (다운로드/재생/보기 기능 없음)
- Storage key가 DB에 저장되어 있지만 signed URL 생성 없음
- private 버킷이므로 `createSignedUrl()` 필요

### Supabase Storage 구조
```
lecture-audio/{user_id}/{lecture_id}/audio.mp3
lecture-slides/{user_id}/{lecture_id}/original.pdf
slide-images/{user_id}/{lecture_id}/slide_001.png (AI 서버가 저장)
```

---

## Step 1: ✅ 완료 — 파일 형식 제한 변경 (mp3/m4a, pdf만)

### 목표
음성 파일은 mp3, m4a만, 강의자료는 pdf만 허용하도록 모든 관련 코드를 변경한다.

### 1-1. `lib/validators.ts` — fileUploadMetaSchema 변경

```typescript
// 변경 전
audioFileType: z.string().refine(
  (t) => ["audio/mpeg", "video/mp4", "audio/mp4"].includes(t),
  "지원하지 않는 오디오 형식입니다 (mp3, mp4만 허용)"
),
slideFileType: z.string().refine(
  (t) => ["application/pdf", "application/vnd.ms-powerpoint",
           "application/vnd.openxmlformats-officedocument.presentationml.presentation"].includes(t),
  "지원하지 않는 자료 형식입니다 (PDF, PPT만 허용)"
),

// 변경 후
audioFileType: z.string().refine(
  (t) => ["audio/mpeg", "audio/mp4"].includes(t),
  "지원하지 않는 오디오 형식입니다 (mp3, m4a만 허용)"
),
slideFileType: z.string().refine(
  (t) => t === "application/pdf",
  "지원하지 않는 자료 형식입니다 (PDF만 허용)"
),
```

### 1-2. `lib/storage.ts` — MIME_MAP 정리

```typescript
// 변경 후 (불필요 항목 제거)
const MIME_MAP: Record<string, string> = {
  mp3: "audio/mpeg",
  m4a: "audio/mp4",
  pdf: "application/pdf",
};
```

### 1-3. `app/dashboard/new/_components/upload-form.tsx` — accept 및 힌트 변경

```tsx
// 오디오 input accept 변경
accept=".mp3,.m4a,audio/mpeg,audio/mp4"
// 힌트 텍스트 변경
"mp3, m4a 지원 · 클릭하거나 드래그해서 선택 (선택)"

// 슬라이드 input accept 변경
accept=".pdf,application/pdf"
// 힌트 텍스트 변경
"PDF 지원 · 클릭하거나 드래그해서 선택 (선택)"
```

### 1-4. `__tests__/lib/validators.test.ts` — 테스트 업데이트

**허용 범위가 실제로 변경되었으므로**, 기존 테스트 중 변경된 허용 범위와 맞지 않는 것만 수정한다:
- `video/mp4` 통과 테스트 → **거부 테스트로 변경** (실제로 거부하게 되었으므로)
- `pptx` 통과 테스트 → **거부 테스트로 변경** (실제로 거부하게 되었으므로)
- `m4a` (`audio/mp4`) 통과 테스트 추가 (신규 허용 형식)

### 검증
```bash
npm run validate
```

---

## Step 2: ✅ 완료 — 파일 다운로드 API — Signed URL 엔드포인트

### 목표
private 버킷의 파일을 다운로드하기 위한 signed URL 생성 API를 만든다.
오디오 재생, PDF 보기, 슬라이드 이미지 보기, 파일 다운로드에 모두 사용된다.

### 2-1. `app/api/lectures/[id]/files/route.ts` 신규 생성

```typescript
import { requireAuth } from "@/lib/auth";
import { supabaseClient } from "@/lib/supabase";
import type { ApiResponse, LectureRow } from "@/lib/types";

interface FileUrls {
  audioUrl: string | null;
  slideUrl: string | null;
  slideImages: string[];   // slide-images 버킷의 이미지 signed URLs
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  const userId = await requireAuth();
  const { id } = await params;

  // 1. lectures 테이블에서 storage key 조회
  const { data, error } = await supabaseClient
    .from("lectures")
    .select("audio_file_url, slide_file_url")
    .eq("id", id)
    .eq("user_id", userId)
    .single();

  if (error || !data) {
    return Response.json(
      { success: false, error: "강의를 찾을 수 없습니다" } satisfies ApiResponse<never>,
      { status: 404 },
    );
  }

  const row = data as Pick<LectureRow, "audio_file_url" | "slide_file_url">;
  const SIGNED_URL_EXPIRY = 3600; // 1시간

  // 2. 오디오 signed URL
  let audioUrl: string | null = null;
  if (row.audio_file_url) {
    const { data: audioSigned } = await supabaseClient
      .storage.from("lecture-audio")
      .createSignedUrl(row.audio_file_url, SIGNED_URL_EXPIRY);
    audioUrl = audioSigned?.signedUrl ?? null;
  }

  // 3. 슬라이드 PDF signed URL
  let slideUrl: string | null = null;
  if (row.slide_file_url) {
    const { data: slideSigned } = await supabaseClient
      .storage.from("lecture-slides")
      .createSignedUrl(row.slide_file_url, SIGNED_URL_EXPIRY);
    slideUrl = slideSigned?.signedUrl ?? null;
  }

  // 4. slide-images 버킷에서 이미지 목록 조회 + signed URL 생성
  const slideImagesPath = `${userId}/${id}`;
  const { data: imageList } = await supabaseClient
    .storage.from("slide-images")
    .list(slideImagesPath, { sortBy: { column: "name", order: "asc" } });

  const slideImages: string[] = [];
  if (imageList && imageList.length > 0) {
    for (const file of imageList) {
      const { data: imgSigned } = await supabaseClient
        .storage.from("slide-images")
        .createSignedUrl(`${slideImagesPath}/${file.name}`, SIGNED_URL_EXPIRY);
      if (imgSigned?.signedUrl) {
        slideImages.push(imgSigned.signedUrl);
      }
    }
  }

  return Response.json(
    { success: true, data: { audioUrl, slideUrl, slideImages } } satisfies ApiResponse<FileUrls>,
    { status: 200 },
  );
}
```

### 2-2. `__tests__/api/lectures-id-files.test.ts` 신규 생성

Supabase `createSignedUrl`, `list`를 모킹하여 테스트.

### 검증
```bash
npm run validate
```

---

## Step 3: ✅ 완료 — 오디오 재생기 + PDF 뷰어 + 파일 다운로드

### 목표
강의 상세 페이지에서 오디오 재생, PDF 페이지 넘겨보기, 파일 다운로드 기능을 제공한다.

### 3-1. `app/lectures/_components/audio-player.tsx` 신규 생성

> 강의 상세 페이지(`/lectures/[id]`)에서 사용하므로 `app/lectures/_components/`에 배치한다.

```tsx
"use client";

import { useState, useEffect, useRef } from "react";

interface AudioPlayerProps {
  lectureId: string;
}

export function AudioPlayer({ lectureId }: AudioPlayerProps) {
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    fetch(`/api/lectures/${lectureId}/files`)
      .then((res) => res.json())
      .then((body) => {
        if (body.success && body.data.audioUrl) {
          setAudioUrl(body.data.audioUrl);
        }
        setLoading(false);
      });
  }, [lectureId]);

  if (loading) return <p>로딩 중...</p>;
  if (!audioUrl) return null;

  return (
    <div className="content-card" style={{ padding: "1rem 1.25rem" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.75rem" }}>
        <p style={{ fontWeight: 700, fontSize: "0.875rem", color: "var(--gray-900)", margin: 0 }}>
          🎧 강의 녹음 재생
        </p>
        <a href={audioUrl} download className="btn-outline" style={{ fontSize: "0.75rem", padding: "0.25rem 0.75rem" }}>
          다운로드
        </a>
      </div>
      <audio ref={audioRef} controls src={audioUrl} style={{ width: "100%" }} />
    </div>
  );
}
```
### 4-2. `app/lectures/_components/pdf-viewer.tsx` 신규 생성

```tsx
"use client";

import { useState, useEffect } from "react";

interface PdfViewerProps {
  lectureId: string;
}

/**
 * PDF 파일을 iframe으로 보여주는 뷰어.
 * 브라우저 내장 PDF 뷰어로 페이지 넘기기 가능.
 * 다운로드 버튼 제공.
 */
export function PdfViewer({ lectureId }: PdfViewerProps) {
  const [slideUrl, setSlideUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/lectures/${lectureId}/files`)
      .then((res) => res.json())
      .then((body) => {
        if (body.success && body.data.slideUrl) {
          setSlideUrl(body.data.slideUrl);
        }
        setLoading(false);
      });
  }, [lectureId]);

  if (loading) return <p>로딩 중...</p>;
  if (!slideUrl) return null;

  return (
    <div className="content-card" style={{ padding: "1rem 1.25rem" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.75rem" }}>
        <p style={{ fontWeight: 700, fontSize: "0.875rem", color: "var(--gray-900)", margin: 0 }}>
          📄 강의자료 보기
        </p>
        <a href={slideUrl} download className="btn-outline" style={{ fontSize: "0.75rem", padding: "0.25rem 0.75rem" }}>
          다운로드
        </a>
      </div>
      <iframe
        src={slideUrl}
        title="강의자료 PDF"
        style={{ width: "100%", height: 600, border: "1px solid var(--border)", borderRadius: 8 }}
      />
    </div>
  );
}
```

### 3-3. `app/lectures/[id]/page.tsx` — 기존 파일 카드를 AudioPlayer + PdfViewer로 교체

기존 정적 파일 카드 영역을 제거하고, AudioPlayer와 PdfViewer를 삽입한다.

### 검증
```bash
npm run validate
```

---

## Step 4: ✅ 완료 — 슬라이드별 통합 뷰 — 커버리지 + AI 제안 + 슬라이드 이미지 (분석 리포트 페이지)

### 목표
분석 리포트 페이지(`/lectures/[id]/report`)에서 슬라이드 번호별로 커버리지 분석, AI 보강 제안, 슬라이드 이미지를 함께 보여준다.

### 4-1. `app/lectures/[id]/report/_components/slide-analysis-view.tsx` 신규 생성

> 분석 리포트 페이지(`/lectures/[id]/report`)에서만 사용하므로 `report/_components/`에 배치한다.

```tsx
"use client";

import { useState, useEffect } from "react";
import type { CoverageResult, ImprovementSuggestion, CoverageLevel, SuggestionType } from "@/lib/types";

interface SlideAnalysisViewProps {
  lectureId: string;
  coverageResults: CoverageResult[];
  suggestions: ImprovementSuggestion[];
}

const COVERAGE_LABELS: Record<CoverageLevel, string> = {
  sufficient: "충분히 설명됨",
  insufficient: "부족하게 설명됨",
  not_mentioned: "언급 안 됨",
};

const SUGGESTION_TYPE_LABELS: Record<SuggestionType, string> = {
  content: "내용 보강",
  example: "예시 추가",
  structure: "구조 개선",
};

export function SlideAnalysisView({
  lectureId,
  coverageResults,
  suggestions,
}: SlideAnalysisViewProps) {
  const [slideImages, setSlideImages] = useState<string[]>([]);

  useEffect(() => {
    fetch(`/api/lectures/${lectureId}/files`)
      .then((res) => res.json())
      .then((body) => {
        if (body.success && body.data.slideImages) {
          setSlideImages(body.data.slideImages);
        }
      });
  }, [lectureId]);

  const sortedCoverage = [...coverageResults].sort((a, b) => a.slideNumber - b.slideNumber);

  return (
    <div>
      {sortedCoverage.map((coverage, index) => {
        const slideSuggestions = suggestions.filter(
          (s) => s.slideNumber === coverage.slideNumber
        );
        const imageUrl = slideImages[index] ?? null;

        return (
          <div key={coverage.id} className="content-card" style={{ padding: "1.25rem", marginBottom: "1rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
              <h3 style={{ fontSize: "1rem", fontWeight: 700, margin: 0 }}>
                슬라이드 {coverage.slideNumber}
              </h3>
              <span className={`coverage-status coverage-status--${coverage.coverageLevel}`}>
                {COVERAGE_LABELS[coverage.coverageLevel]}
              </span>
            </div>

            {imageUrl && (
              <img
                src={imageUrl}
                alt={`슬라이드 ${coverage.slideNumber}`}
                style={{ width: "100%", borderRadius: 8, border: "1px solid var(--border)", marginBottom: "1rem" }}
              />
            )}

            {slideSuggestions.length > 0 && (
              <div style={{ marginTop: "0.5rem" }}>
                <p style={{ fontSize: "0.8125rem", fontWeight: 600, color: "var(--gray-700)", margin: "0 0 0.5rem" }}>
                  AI 보강 제안
                </p>
                {slideSuggestions.map((s) => (
                  <div key={s.id} style={{
                    padding: "0.625rem 0.875rem",
                    background: "var(--orange-light)",
                    borderRadius: 6,
                    marginBottom: "0.5rem",
                  }}>
                    <span style={{ fontSize: "0.6875rem", fontWeight: 600, color: "var(--orange-dark)" }}>
                      {SUGGESTION_TYPE_LABELS[s.suggestionType]}
                    </span>
                    <p style={{ fontSize: "0.8125rem", color: "var(--gray-800)", margin: "0.25rem 0 0" }}>
                      {s.content}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
```

### 4-2. `app/lectures/[id]/report/page.tsx` — CoverageReport + SuggestionsReport를 SlideAnalysisView로 교체

분석 리포트 페이지에서:
- 기존 `<CoverageReport>` 섹션 + `<SuggestionsReport>` 섹션 → 삭제
- `<SlideAnalysisView>` 하나로 통합 (슬라이드별 커버리지 + AI 제안 + 이미지)
- `<DeliveryReport>` 섹션은 유지

### 4-3. 기존 CoverageReport, SuggestionsReport 컴포넌트

- 파일 자체는 유지 (테스트에서 참조하므로)
- 분석 리포트 페이지에서 import를 제거하고, SlideAnalysisView로 대체

### 검증
```bash
npm run validate
```

---

## Step 5: ✅ 완료 — 전달력 분석 detail UI 표시 (분석 리포트 페이지)

### 목표
분석 리포트 페이지에서 DeliveryReport 컴포넌트의 `detail` 필드 내용을 UI에 함께 보여준다.

### 5-1. `app/lectures/_components/delivery-report.tsx` 수정

```tsx
// 기존: 타입 라벨 + 타임스탬프만 표시
// 변경: detail 필드의 key-value를 카드 본문에 표시

<div className={`delivery-card delivery-card--${result.analysisType}`}>
  <div className="delivery-card-header">
    <span className={`delivery-card-type delivery-card-type--${result.analysisType}`}>
      {ANALYSIS_TYPE_LABELS[result.analysisType]}
    </span>
    <span className="delivery-card-time">
      {formatTimestamp(result.timestampStart)} ~ {formatTimestamp(result.timestampEnd)}
    </span>
  </div>
  {/* 추가: detail 필드 표시 */}
  {Object.keys(result.detail).length > 0 && (
    <div style={{ padding: "0.5rem 0.875rem 0.75rem", fontSize: "0.8125rem", color: "var(--gray-700)" }}>
      {Object.entries(result.detail).map(([key, value]) => (
        <p key={key} style={{ margin: "0.125rem 0" }}>
          <span style={{ fontWeight: 600, color: "var(--gray-500)" }}>{key}</span>: {String(value)}
        </p>
      ))}
    </div>
  )}
</div>
```

### 5-2. `__tests__/components/delivery-report.test.tsx` 업데이트

**실제 코드 변경(detail 표시)에 맞춰** detail 필드 내용이 렌더링되는지 테스트 추가:

```tsx
it("detail 필드의 내용을 표시한다", () => {
  render(<DeliveryReport results={mockResults} />);
  expect(screen.getByText(/210/)).toBeDefined();     // wpm: 210
  expect(screen.getByText(/너무 빠름/)).toBeDefined(); // assessment: 너무 빠름
});
```

### 검증
```bash
npm run validate
```

---

## Step 간 의존 관계

```
Step 1 (파일 형식 제한) ─── 독립, 가장 먼저

Step 2 (파일 다운로드 API) ─── 독립
  └──→ Step 3 (오디오 재생기 + PDF 뷰어 + 다운로드) — 강의 상세 페이지
  └──→ Step 4 (슬라이드 이미지 표시) — 분석 리포트 페이지

Step 5 (전달력 detail 표시) ─── 독립
```

**실행 순서: Step 1 → Step 2 → Step 3 → Step 4 → Step 5**

---

## 페이지별 최종 구성

### 강의 상세 페이지 (`/lectures/[id]`)
- 강의 헤더 (제목, 상태 뱃지, 등록일)
- **AudioPlayer** — 오디오 재생 + 다운로드 (Step 3) — `app/lectures/_components/`
- **PdfViewer** — PDF 보기 + 다운로드 (Step 3) — `app/lectures/_components/`
- 상태 섹션 (uploaded/processing/completed/failed)
- completed 시 "분석 리포트 보기" **링크** (기존 유지)

### 분석 리포트 페이지 (`/lectures/[id]/report`)
- 리포트 요약 (커버리지 비율, 전달력 이슈 수, AI 제안 수)
- **SlideAnalysisView** — 슬라이드별 통합 (커버리지 + 이미지 + AI 제안) (Step 4) — `app/lectures/[id]/report/_components/`
- **DeliveryReport** — 전달력 분석 + detail 표시 (Step 5) — `app/lectures/_components/` (기존 위치 유지)

---

## 스텝별 파일 변경 요약

| Step | 파일 | 변경 |
|---|---|---|
| 1 | `lib/validators.ts` | fileUploadMetaSchema: 오디오 mp3/m4a만, 슬라이드 pdf만 |
| 1 | `lib/storage.ts` | MIME_MAP 정리 (mp3, m4a, pdf만) |
| 1 | `app/dashboard/new/_components/upload-form.tsx` | accept, 힌트 텍스트 변경 |
| 1 | `__tests__/lib/validators.test.ts` | 형식 제한 테스트 업데이트 (허용 범위 변경에 맞춤) |
| 2 | `app/api/lectures/[id]/files/route.ts` | 신규 — signed URL 생성 (audio, slide, slide-images) |
| 2 | `__tests__/api/lectures-id-files.test.ts` | 신규 — files API 테스트 |
| 3 | `app/lectures/_components/audio-player.tsx` | 신규 — 오디오 재생기 + 다운로드 |
| 3 | `app/lectures/_components/pdf-viewer.tsx` | 신규 — PDF 뷰어 + 다운로드 |
| 3 | `app/lectures/[id]/page.tsx` | 기존 파일 카드 → AudioPlayer + PdfViewer로 교체 |
| 4 | `app/lectures/[id]/report/_components/slide-analysis-view.tsx` | 신규 — 슬라이드별 통합 뷰 |
| 4 | `app/lectures/[id]/report/page.tsx` | CoverageReport + SuggestionsReport → SlideAnalysisView |
| 5 | `app/lectures/_components/delivery-report.tsx` | detail 필드 UI 표시 추가 |
| 5 | `__tests__/components/delivery-report.test.tsx` | detail 렌더링 테스트 추가 (실제 변경에 맞춤) |

---

## 삭제 대상

없음. 모든 기존 파일 유지.

> **유지**: `app/lectures/[id]/report/page.tsx` — 분석 리포트는 별도 페이지로 분리 유지
> **유지**: `app/api/lectures/[id]/report/route.ts` — API Route 유지
> **유지**: `coverage-report.tsx`, `suggestions-report.tsx` — 테스트에서 참조하므로 파일 유지 (분석 리포트 페이지에서 SlideAnalysisView로 대체)

---

*마지막 업데이트: 2026-04-12*

