````markdown
# LectoGrow Infra + Clerk 연동 — 수동 작업 목록

> 코드 변경 없이 **직접** 수행해야 하는 설정 작업만 정리한다.
> 코드 변경 작업은 `plan-full.md` 참조.

---

## 1. Clerk 프로젝트 설정

### 1-1. Clerk 대시보드에서 프로젝트 생성

1. [Clerk Dashboard](https://dashboard.clerk.com/) 접속
2. 새 프로젝트 생성 (이름: `LectoGrow`)
3. Sign-in 방법 선택: **Email + Password** (최소)
   - 추후 Google OAuth 등 소셜 로그인 추가 가능

### 1-2. API 키 복사

Dashboard → API Keys에서 아래 값을 복사:

- **Publishable Key**: `pk_test_...`
- **Secret Key**: `sk_test_...`

### 1-3. `.env.local`에 Clerk 환경변수 추가

```bash
# Clerk 인증
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...

# Clerk 라우트 설정
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL=/dashboard
NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL=/dashboard
```

### 확인

```bash
# .env.local 확인
grep CLERK .env.local
# 6개 변수가 모두 출력되어야 함
```

---

## 2. poppler 설치 (macOS)

AI 서버의 PDF→이미지 변환(`pdf2image`)에 필수.

```bash
brew install poppler

# 확인
pdftoppm -v   # poppler version 24.x.x
```

---

## 3. AWS SQS 큐 생성

### AWS 콘솔에서 생성

1. [AWS SQS 콘솔](https://console.aws.amazon.com/sqs) → **큐 생성**
2. 이름: `lectogrow-analysis`
3. 유형: **표준** (Standard)
4. 가시성 제한 시간: **300초** (파이프라인 소요 시간 고려)
5. 메시지 보존 기간: **4일** (기본값)
6. 나머지 기본값 유지 → **큐 생성**

### 메시지 형식 (Web → SQS → AI 워커)

```json
{
  "lectureId": "uuid",
  "audioFileUrl": "userId/timestamp-filename.mp3",
  "slideFileUrl": "userId/timestamp-filename.pdf"
}
```

### IAM 정책

Web 서버(Vercel)에서 SQS `SendMessage`를 사용하므로 IAM 사용자에 아래 정책 필요:

```json
{
  "Effect": "Allow",
  "Action": "sqs:SendMessage",
  "Resource": "arn:aws:sqs:ap-northeast-2:*:lectogrow-analysis"
}
```

AI 서버(EC2)에서 SQS `ReceiveMessage`, `DeleteMessage`를 사용하므로:

```json
{
  "Effect": "Allow",
  "Action": ["sqs:ReceiveMessage", "sqs:DeleteMessage"],
  "Resource": "arn:aws:sqs:ap-northeast-2:*:lectogrow-analysis"
}
```

---

## 4. Web 환경변수 추가 (SQS)

`.env.local` 파일에 SQS 관련 변수 추가:

```bash
# AWS SQS (없으면 stub 모드로 동작 — 로컬 개발 시 생략 가능)
SQS_QUEUE_URL=https://sqs.ap-northeast-2.amazonaws.com/123456789/lectogrow-analysis
AWS_REGION=ap-northeast-2
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=...
```

> **로컬 개발 시**: `SQS_QUEUE_URL`을 설정하지 않으면 기존 stub 동작 (console.log만 출력)
> **배포 시**: Vercel 환경변수에 실제 SQS 큐 URL + AWS 자격증명 설정

---

## 5. Supabase Storage 버킷 public 전환

현재 3개 버킷이 모두 **private**이다.
Step 6에서 public URL 대신 path를 저장하므로, 버킷 public 전환이 필수는 아니지만 강의 상세 페이지에서 파일을 직접 보여주려면 필요하다.

**Supabase 대시보드 → Storage → 각 버킷 설정:**

| 버킷 | 변경 | 이유 |
|---|---|---|
| `lecture-audio` | public으로 변경 | 프론트엔드에서 `toPublicUrl()`로 생성한 URL로 접근 |
| `lecture-slides` | public으로 변경 | 동일 |
| `slide-images` | 유지 (private) | AI 서버 내부에서만 사용 |

**변경 방법:**
1. [Supabase 대시보드](https://supabase.com/dashboard) → 프로젝트 선택
2. Storage → `lecture-audio` → Settings → Make public 토글 ON
3. `lecture-slides`도 동일하게 변경

---

## 6. 로컬 개발 서버 실행 순서

```bash
# 1. AI 서버 (터미널 1)
cd lectogrow-ai
source .venv/bin/activate
uvicorn main:app --reload --port 8000

# 2. Web 서버 (터미널 2)
cd lectogrow-web
npm run dev
```

> 로컬에서는 `SQS_QUEUE_URL` 미설정 → stub 모드로 동작.
> AI 서버 분석은 Swagger UI(`localhost:8000/docs`)에서 `/analyze` 직접 호출로 테스트.

---

## 7. Vercel 배포 시 환경변수

Vercel 프로젝트 Settings → Environment Variables에 추가:

| 변수 | 값 | 환경 |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://dwwsbscvwyjfehrnnkut.supabase.co` | Production, Preview, Development |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `(기존 값)` | 동일 |
| `SUPABASE_SERVICE_ROLE_KEY` | `(기존 값)` | 동일 |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | `pk_live_...` 또는 `pk_test_...` | Production: live, Preview: test |
| `CLERK_SECRET_KEY` | `sk_live_...` 또는 `sk_test_...` | Production: live, Preview: test |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | `/sign-in` | 동일 |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | `/sign-up` | 동일 |
| `NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL` | `/dashboard` | 동일 |
| `NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL` | `/dashboard` | 동일 |
| `SQS_QUEUE_URL` | `https://sqs.ap-northeast-2.amazonaws.com/...` | Production, Preview |
| `AWS_REGION` | `ap-northeast-2` | Production, Preview |
| `AWS_ACCESS_KEY_ID` | `AKIA...` | Production, Preview |
| `AWS_SECRET_ACCESS_KEY` | `(시크릿)` | Production, Preview |

---

## 8. Clerk 프로덕션 도메인 설정

Vercel 배포 후 Clerk 대시보드에서:

1. **Domains** → Production 도메인 추가 (예: `lectogrow.vercel.app`)
2. **Production instance** 활성화 → `pk_live_`, `sk_live_` 키 발급
3. Vercel 환경변수의 Production 환경에 live 키 설정

---

## 9. AWS EC2 (AI 서버 배포) — 향후

```bash
# EC2 t2.micro에서
sudo apt update && sudo apt install -y poppler-utils python3-pip

# 프로젝트 클론 + venv 설정
git clone <repo>
cd lectogrow-ai
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

# .env 파일 생성 (동일 내용)
# systemd 서비스 또는 screen으로 uvicorn 실행
uvicorn main:app --host 0.0.0.0 --port 8000
```

> EC2 보안 그룹에서 포트 8000 인바운드 허용 필요 (Vercel IP 또는 0.0.0.0/0).

---

## 체크리스트

```
[ ] Clerk 프로젝트 생성 + API 키 확인
[ ] .env.local에 Clerk 환경변수 6개 설정
[ ] brew install poppler
[ ] AWS SQS 큐 생성 (lectogrow-analysis)
[ ] IAM 사용자 생성 + SendMessage/ReceiveMessage 정책 부여
[ ] .env.local에 SQS_QUEUE_URL, AWS 자격증명 추가 (배포 시)
[ ] Supabase lecture-audio 버킷 public 전환
[ ] Supabase lecture-slides 버킷 public 전환
[ ] 로컬에서 AI 서버 + Web 서버 동시 실행 테스트
[ ] (배포 시) Vercel 환경변수 설정
[ ] (배포 시) Clerk 프로덕션 도메인 설정
[ ] (배포 시) EC2에 AI 서버 + SQS 워커 배포
```

---

*마지막 업데이트: 2026-04-12*
````

