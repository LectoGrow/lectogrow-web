# LectoGrow AI 서버 API 연동 리서치

> AI 서버(`lectogrow-ai`)의 코드를 분석하여, 프론트엔드(`lectogrow-web`)에서 API를 연동하기 위한 명세를 정리한다.

---

## 1. AI 서버 개요

| 항목 | 내용 |
|---|---|
| 프레임워크 | FastAPI (Python 3.x) |
| 엔트리포인트 | `main.py` → `uvicorn` |
| 기본 포트 | `8000` |
| API 접두사 | `/api/v1/lectures` |
| DB | Supabase (동일 인스턴스 — `dwwsbscvwyjfehrnnkut.supabase.co`) |
| AI 모델 | OpenAI `gpt-4o-transcribe`, `gpt-4o` (Vision), `gpt-4o-mini` (분석) |
| CORS | 현재 `allow_origins=["*"]` (TODO: Next.js 도메인 제한) |

---

## 2. API 엔드포인트 명세

### 2-1. `POST /api/v1/lectures/upload` — 강의 업로드

| 항목 | 값 |
|---|---|
| Method | `POST` |
| Content-Type | `multipart/form-data` |
| Status | `201 Created` |

**요청 파라미터 (FormData):**

| 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|
| `title` | `string` | ✅ | 강의 제목 |
| `user_id` | `string` | ✅ | 사용자 ID (Clerk 연동 전까지 직접 전달) |
| `audio_file` | `File` | ✅ | 오디오 파일 (mp3/mp4) |
| `slide_file` | `File` | ✅ | 슬라이드 파일 (pdf/ppt/pptx) |

> ⚠️ **AI 서버는 audio_file, slide_file 모두 필수**이다. 프론트엔드 Web API(`/api/lectures`)는 둘 중 하나만 필수인데, AI 서버는 둘 다 요구한다. 연동 시 이 차이를 처리해야 한다.

**응답:**
```json
{
  "lecture_id": "uuid",
  "status": "uploaded",
  "message": "강의 업로드 완료"
}
```

**처리 과정:**
1. Supabase Storage에 파일 저장 (`lecture-audio`, `lecture-slides` 버킷)
2. `lectures` 테이블에 레코드 생성 (status: `uploaded`)
3. Storage path를 `audio_file_url`, `slide_file_url`에 저장 (public URL이 아닌 **path**)

---

### 2-2. `POST /api/v1/lectures/{lecture_id}/analyze` — 분석 트리거

| 항목 | 값 |
|---|---|
| Method | `POST` |
| Content-Type | 없음 (body 없음) |
| Status | `202 Accepted` |

**경로 파라미터:**

| 필드 | 타입 | 설명 |
|---|---|---|
| `lecture_id` | `string` | 강의 UUID |

**응답:**
```json
{
  "lecture_id": "uuid",
  "status": "processing",
  "message": "분석을 시작합니다"
}
```

**처리 과정:**
1. 강의 존재 여부 확인
2. 이미 `processing`이면 409 반환
3. 상태를 `processing`으로 업데이트
4. Storage에서 파일 다운로드
5. `BackgroundTasks`로 파이프라인 비동기 실행
6. 파이프라인 완료 시 상태를 `completed`로, 실패 시 `failed`로 업데이트

**분석 파이프라인 5단계:**
```
Step 1: gpt-4o-transcribe → 음성 전사 (text + segments[{start, end, text}])
Step 2: pdf2image + gpt-4o Vision → 슬라이드별 내용 인식
Step 3: gpt-4o-mini → 커버리지 분석 (slide_number, level, detail)
Step 4: gpt-4o-mini → 전달력 분석 (analysis_type, timestamp_start/end, detail)
Step 5: gpt-4o-mini → 보강 제안 (slide_number, suggestion_type, content)
```

**DB 저장 (파이프라인 완료 시):**
- `transcriptions` 테이블: content, timestamps(JSONB)
- `slide_analyses` 테이블: slide_number, image_url, recognized_content
- `coverage_results` 테이블: slide_number, coverage_level, detail(JSONB)
- `delivery_results` 테이블: analysis_type, timestamp_start, timestamp_end, detail(JSONB)
- `improvement_suggestions` 테이블: slide_number, suggestion_type, content

---

### 2-3. `GET /api/v1/lectures/{lecture_id}` — 강의 상태 조회

| 항목 | 값 |
|---|---|
| Method | `GET` |
| Status | `200 OK` |

**응답:** `lectures` 테이블 row 그대로 반환
```json
{
  "id": "uuid",
  "title": "강의 제목",
  "user_id": "user-id",
  "status": "uploaded | processing | completed | failed",
  "audio_file_url": "path/in/storage",
  "slide_file_url": "path/in/storage",
  "created_at": "2026-04-11T...",
  "updated_at": "2026-04-11T..."
}
```

---

### 2-4. `GET /api/v1/lectures` — 강의 목록 조회

| 항목 | 값 |
|---|---|
| Method | `GET` |
| Status | `200 OK` |

**쿼리 파라미터:**

| 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|
| `user_id` | `string` | ❌ | 사용자별 필터링 |

**응답:**
```json
{
  "lectures": [{ ... }, { ... }],
  "total": 2
}
```

---

### 2-5. `GET /api/v1/lectures/{lecture_id}/report` — 분석 리포트 조회

| 항목 | 값 |
|---|---|
| Method | `GET` |
| Status | `200 OK` |
| 전제조건 | lecture.status === "completed" (아니면 400) |

**응답:**
```json
{
  "lecture_id": "uuid",
  "coverage_results": [
    {
      "id": "uuid",
      "lecture_id": "uuid",
      "slide_number": 1,
      "coverage_level": "sufficient | insufficient | not_mentioned",
      "detail": { "text": "설명..." },
      "created_at": "..."
    }
  ],
  "delivery_results": [
    {
      "id": "uuid",
      "lecture_id": "uuid",
      "analysis_type": "speed | repetition | key_missing | strength",
      "timestamp_start": 120,
      "timestamp_end": 180,
      "detail": { "text": "설명..." },
      "created_at": "..."
    }
  ],
  "suggestion_results": [
    {
      "id": "uuid",
      "lecture_id": "uuid",
      "slide_number": 2,
      "suggestion_type": "content | example | structure",
      "content": "제안 내용",
      "created_at": "..."
    }
  ]
}
```

> ⚠️ AI 서버 리포트 응답 키는 `suggestion_results`이고, 프론트엔드 타입은 `suggestions`이다. 연동 시 키 매핑 필요.

---

### 2-6. `GET /` — 서버 상태

```json
{ "message": "LectoGrow AI Server", "version": "0.1.0" }
```

### 2-7. `GET /health` — 헬스체크

```json
{ "status": "ok" }
```

---

## 3. 현재 Web ↔ AI 서버 연동 상태 비교

### 3-1. 데이터 흐름 (현재 아키텍처)

```
사용자 → Next.js Web (/api/lectures POST)
           ├── Supabase Storage에 파일 저장 (public URL)
           ├── lectures 테이블에 레코드 생성
           └── SQS stub에 메시지 전송 (실제 전송 없음)

FastAPI AI 서버 (/api/v1/lectures/upload POST)
           ├── Supabase Storage에 파일 저장 (storage path)
           ├── lectures 테이블에 레코드 생성
           └── 별도 /analyze 호출로 파이프라인 시작
```

### 3-2. 핵심 차이점

| 항목 | Web (`lectogrow-web`) | AI (`lectogrow-ai`) |
|---|---|---|
| 파일 저장 URL | **public URL** (`getPublicUrl`) | **storage path** (상대 경로) |
| 파일 필수 조건 | audio OR slide (하나 이상) | audio AND slide (둘 다 필수) |
| 레코드 생성 | Web API가 직접 생성 | AI 서버가 직접 생성 |
| 분석 트리거 | SQS stub (미동작) | `/analyze` POST 호출 필요 |
| 강의 ID | DB auto-gen UUID | AI 서버가 `uuid4()` 생성 |
| 리포트 키 | `suggestions` | `suggestion_results` |
| `detail` 필드 | `Record<string, string\|number\|boolean>` | `{ "text": "..." }` (JSONB) |
| 인증 | `lib/auth.ts` stub → Clerk | `user_id` FormData 파라미터 |

---

## 4. 연동 전략 (2가지 방안)

### 방안 A: Web → AI 서버 호출 (프록시 패턴)

```
사용자 → Next.js Web API (/api/lectures POST)
           ├── FormData를 그대로 AI 서버로 전달
           │     → AI 서버 /api/v1/lectures/upload
           ├── 응답에서 lecture_id 수신
           ├── AI 서버에 분석 트리거 전송
           │     → AI 서버 /api/v1/lectures/{id}/analyze
           └── 사용자에게 lecture_id 반환
```

**장점:** Web API 코드 변경 최소화, SQS 불필요
**단점:** 파일이 Web → AI 서버로 한 번 더 전송됨 (대용량 시 느림)

### 방안 B: 공유 DB + AI 서버 분석 전용 (권장)

```
사용자 → Next.js Web API (/api/lectures POST)
           ├── Supabase Storage에 파일 저장 (현재와 동일)
           ├── lectures 테이블에 레코드 생성 (현재와 동일)
           └── AI 서버에 분석만 요청
                 → AI 서버 /api/v1/lectures/{id}/analyze

AI 서버
  ├── lectures 테이블에서 파일 URL 조회
  ├── Storage에서 파일 다운로드
  └── 파이프라인 실행 → 결과를 DB에 저장
```

**장점:** 현재 Web 코드 변경 최소, 파일 이중 전송 없음
**단점:** Web이 저장한 URL 형식(public URL)과 AI가 기대하는 형식(path)이 다름

### 방안 B를 권장하는 이유
- Web API의 업로드 + DB 저장 로직은 이미 완성되어 있음
- AI 서버의 `/analyze` 엔드포인트가 DB에서 파일 경로를 읽고 Storage에서 다운로드함
- SQS stub 대신 AI 서버 `/analyze`에 HTTP POST만 보내면 됨

---

## 5. 연동 시 필요한 변경사항 (방안 B 기준)

### 5-1. Web 측 변경

#### (a) 환경변수 추가 (`.env.local`)
```
AI_SERVER_URL=http://localhost:8000
```

#### (b) `lib/sqs.ts` → `lib/ai-client.ts` 교체 또는 확장

```typescript
// lib/ai-client.ts
const AI_SERVER_URL = process.env.AI_SERVER_URL ?? "http://localhost:8000";

export async function triggerAnalysis(lectureId: string): Promise<{ success: boolean }> {
  const response = await fetch(`${AI_SERVER_URL}/api/v1/lectures/${lectureId}/analyze`, {
    method: "POST",
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail ?? "분석 트리거 실패");
  }

  return { success: true };
}
```

#### (c) `app/api/lectures/route.ts` — SQS 호출을 AI 서버 호출로 교체

```typescript
// 기존: await sqsClient.sendMessage({ ... });
// 변경: await triggerAnalysis(lectureData.id);
```

> 단, AI 서버 `/analyze`는 Storage **path**로 파일을 다운로드하는데, Web API는 **public URL**을 저장한다. 이 불일치를 해결해야 한다.

#### (d) Storage URL 형식 통일

**옵션 1**: Web API가 path만 저장하도록 변경 (AI 서버와 일치)
```typescript
// 현재: audioUrl = getPublicUrl(audioUpload.path).publicUrl;
// 변경: audioUrl = audioUpload.path;
```
→ 프론트엔드 강의 상세 페이지에서 파일 표시 시 public URL 재구성 필요

**옵션 2**: AI 서버가 public URL에서도 다운로드 가능하도록 수정
→ AI 서버 `lectures.py`의 다운로드 로직에서 `from_(bucket).download(path)` 대신 URL fetch 사용

**옵션 1 권장** — 스토리지 path가 기본이고 public URL은 표시용으로 생성하는 것이 정석

#### (e) 강의 상세 페이지 — 파일 상태 분기

현재 `uploaded` 상태에서 "분석 대기 중"으로만 표시되는데, 실제 분석이 시작되면 `processing` → `completed`/`failed`로 자동 전환된다. **폴링 또는 리얼타임** 업데이트가 필요하다.

**간단한 방법: 페이지 새로고침 안내**
**발전된 방법: Supabase Realtime으로 status 변경 구독**

### 5-2. AI 서버 측 변경

#### (a) `/analyze` 엔드포인트 — Web이 저장한 레코드 기반으로 동작

현재 AI 서버의 `/analyze`는 DB에서 `audio_file_url`, `slide_file_url` 을 읽어 `storage.from_(bucket).download(path)`로 다운로드한다. Web이 path를 저장하면 그대로 동작한다.

#### (b) audio OR slide 단독 분석 지원 (선택)

현재 AI 서버 파이프라인은 audio + slide 둘 다 필수이다. Web은 하나만 업로드 가능하므로, 파이프라인에 null 처리를 추가해야 한다.

- audio only → 전사 + 전달력 분석만 실행 (커버리지/슬라이드 인식 스킵)
- slide only → 슬라이드 인식만 실행 (전사/전달력 스킵)

---

## 6. DB 테이블 구조 (공유 Supabase)

```
lectures
  ├── id (UUID, PK)
  ├── user_id (TEXT)
  ├── title (TEXT)
  ├── audio_file_url (TEXT, nullable)
  ├── slide_file_url (TEXT, nullable)
  ├── status (TEXT: uploaded | processing | completed | failed)
  ├── created_at (TIMESTAMPTZ)
  └── updated_at (TIMESTAMPTZ)

transcriptions
  ├── id (UUID, PK)
  ├── lecture_id (UUID, FK → lectures)
  ├── content (TEXT)
  ├── timestamps (JSONB: [{start, end, text}])
  └── created_at (TIMESTAMPTZ)

slide_analyses
  ├── id (UUID, PK)
  ├── lecture_id (UUID, FK → lectures)
  ├── slide_number (INTEGER)
  ├── image_url (TEXT)
  ├── recognized_content (TEXT)
  └── created_at (TIMESTAMPTZ)

coverage_results
  ├── id (UUID, PK)
  ├── lecture_id (UUID, FK → lectures)
  ├── slide_number (INTEGER)
  ├── coverage_level (TEXT: sufficient | insufficient | not_mentioned)
  ├── detail (JSONB)
  └── created_at (TIMESTAMPTZ)

delivery_results
  ├── id (UUID, PK)
  ├── lecture_id (UUID, FK → lectures)
  ├── analysis_type (TEXT: speed | repetition | key_missing | strength)
  ├── timestamp_start (INTEGER, 초)
  ├── timestamp_end (INTEGER, 초)
  ├── detail (JSONB)
  └── created_at (TIMESTAMPTZ)

improvement_suggestions
  ├── id (UUID, PK)
  ├── lecture_id (UUID, FK → lectures)
  ├── slide_number (INTEGER)
  ├── suggestion_type (TEXT: content | example | structure)
  ├── content (TEXT)
  └── created_at (TIMESTAMPTZ)
```

---

## 7. 타입 매핑 (AI 서버 Python ↔ Web TypeScript)

| AI 서버 (Python) | Web (TypeScript) | 매핑 |
|---|---|---|
| `LectureStatus` enum | `LectureStatus` union | 동일 값 (`uploaded`, `processing`, `completed`, `failed`) |
| `CoverageLevel` enum | `CoverageLevel` union | 동일 값 (`sufficient`, `insufficient`, `not_mentioned`) |
| `DeliveryType` enum | `DeliveryAnalysisType` union | 동일 값 (`speed`, `repetition`, `key_missing`, `strength`) |
| `SuggestionType` enum | `SuggestionType` union | 동일 값 (`content`, `example`, `structure`) |
| `CoverageResult.level` | `CoverageResult.coverageLevel` | **키 이름 다름** (DB 컬럼명 `coverage_level` 기준) |
| `CoverageResult.detail: str` | `CoverageResult.detail: Record<>` | AI는 `{"text": str}`로 저장, Web은 `Record` 타입 |
| `DeliveryResult.detail: str` | `DeliveryResult.detail: Record<>` | 동일 |
| `ReportResponse.suggestion_results` | `LectureReport.suggestions` | **응답 키 이름 다름** |

---

## 0. 연동 전 사전 준비 사항

### 0-1. 시스템 의존성 설치

#### poppler (pdf2image 필수 — AI 서버)

AI 서버의 `SlideProcessor`가 `pdf2image.convert_from_bytes()`를 호출하며, 이것은 시스템 레벨 `poppler`(`pdftoppm` 바이너리)에 의존한다. **현재 미설치 상태.**

```bash
# macOS
brew install poppler

# 설치 확인
which pdftoppm   # → /opt/homebrew/bin/pdftoppm 이면 성공
```

> poppler 없이 AI 서버를 실행하면 PDF 슬라이드 처리 시 `PDFInfoNotInstalledError` 발생.

### 0-2. 환경변수 설정

#### Web 서버 (`.env.local`) — 추가 필요

```bash
# 기존 (설정 완료)
NEXT_PUBLIC_SUPABASE_URL=https://dwwsbscvwyjfehrnnkut.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...

# 신규 추가 필요
AI_SERVER_URL=http://localhost:8000
```

#### AI 서버 (`.env`) — 설정 완료 ✅

```bash
SUPABASE_URL=https://dwwsbscvwyjfehrnnkut.supabase.co
SUPABASE_KEY=...(service_role)
OPENAI_API_KEY=sk-proj-...
APP_ENV=development
LOG_LEVEL=INFO
```

> 양쪽 서버가 동일 Supabase 인스턴스를 공유하고, 동일 service_role 키를 사용한다.

### 0-3. Supabase Storage 버킷 상태

| 버킷 | 존재 | public | 용도 |
|---|---|---|---|
| `lecture-audio` | ✅ | ❌ (private) | 오디오 파일 저장 |
| `lecture-slides` | ✅ | ❌ (private) | 슬라이드 파일 저장 |
| `slide-images` | ✅ | ❌ (private) | 슬라이드 PNG 변환 이미지 (AI 서버 사용) |

> ⚠️ 버킷이 **private**이므로, 프론트엔드에서 파일을 직접 표시하려면 `getPublicUrl()` 대신 `createSignedUrl()`로 임시 URL을 생성하거나, 버킷을 public으로 변경해야 한다. 현재 Web API는 `getPublicUrl()`을 사용하는데, private 버킷에서는 인증 없이 접근 불가하다.

**해결 방안:**
- **방안 A**: 버킷을 public으로 변경 → 간단, 파일이 외부 노출 가능
- **방안 B**: `createSignedUrl()`로 임시 URL 생성 → 보안 유지, 추가 코드 필요
- **방안 C (현재 작동하는 이유)**: Supabase 대시보드에서 RLS가 꺼져 있거나 public policy가 적용되어 있을 수 있음 → 확인 필요

### 0-4. Supabase DB 테이블 상태

| 테이블 | 존재 | Web 사용 | AI 서버 사용 |
|---|---|---|---|
| `lectures` | ✅ | 읽기/쓰기 | 읽기/쓰기 (상태 업데이트) |
| `coverage_results` | ✅ | 읽기 | 쓰기 |
| `delivery_results` | ✅ | 읽기 | 쓰기 |
| `improvement_suggestions` | ✅ | 읽기 | 쓰기 |
| `transcriptions` | ✅ | 미사용 | 쓰기 |
| `slide_analyses` | ✅ | 미사용 | 쓰기 |

> 모든 필요한 테이블이 존재한다. 추가 마이그레이션 불필요.

### 0-5. AI 서버 Python 패키지 상태 ✅

venv 내 핵심 패키지 모두 설치 완료:
- `fastapi` 0.135.3
- `uvicorn` 0.44.0
- `openai` 2.31.0
- `supabase` 2.28.3
- `pdf2image` 1.17.0 (⚠️ poppler 시스템 의존성 필요)
- `pillow` 12.2.0

### 0-6. 사전 준비 체크리스트

```
[x] Supabase 프로젝트 생성 및 환경변수 설정 (양쪽 서버)
[x] OpenAI API 키 설정 (AI 서버)
[x] DB 테이블 전체 생성 완료
[x] Storage 버킷 3개 생성 완료
[x] AI 서버 Python venv + 패키지 설치
[ ] poppler 설치 (brew install poppler)
[ ] Web .env.local에 AI_SERVER_URL 추가
[ ] Storage 버킷 public 설정 또는 signed URL 전환 확인
```

---

## 8. 연동 작업 체크리스트

```
[ ] 1. .env.local에 AI_SERVER_URL 환경변수 추가
[ ] 2. lib/ai-client.ts 생성 (triggerAnalysis 함수)
[ ] 3. app/api/lectures/route.ts — sqsClient → triggerAnalysis 교체
[ ] 4. Storage URL 형식 통일 (public URL → path로 변경)
[ ] 5. 강의 상세 페이지 — 분석 진행 상태 반영 (폴링 또는 Realtime)
[ ] 6. AI 서버 — audio/slide 단독 분석 지원 추가 (선택적)
[ ] 7. 리포트 응답 키 매핑 (suggestion_results → suggestions)
[ ] 8. E2E 테스트: 업로드 → 분석 트리거 → 상태 확인 → 리포트 조회
```

---

## 9. 로컬 개발 환경 실행

```bash
# AI 서버 실행
cd lectogrow-ai
source .venv/bin/activate
uvicorn main:app --reload --port 8000

# Web 서버 실행
cd lectogrow-web
npm run dev   # port 3000
```

**테스트 흐름:**
1. Web에서 `/dashboard/new` → 강의 업로드
2. AI 서버 `/api/v1/lectures/{id}/analyze` 수동 호출 (연동 전)
3. 분석 완료 후 Web에서 `/lectures/{id}/report` 확인

---

*마지막 업데이트: 2026-04-11*
*분석 대상: `lectogrow-ai/` 전체 소스코드*

