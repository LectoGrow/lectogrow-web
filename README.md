# LectoGrow

AI 기반 강의 분석 플랫폼. 강의 녹음과 슬라이드를 업로드하면 발표 전달력과 슬라이드 커버리지를 분석한 리포트를 생성한다.

## 주요 기능

- 강의 녹음(mp3, m4a)과 슬라이드(PDF) 업로드
- 발표 분석: 말하기 속도, 반복 표현, 핵심 내용 누락, 강점 구간
- 슬라이드 커버리지 분석: 슬라이드별 설명 충분도 (sufficient / insufficient / not_mentioned)
- AI 개선 제안: 슬라이드별 내용 보완, 예시 추가, 구조 개선 제안
- 비동기 처리: 파일 업로드 후 분석이 백그라운드에서 진행되며 상태를 실시간으로 확인

## 기술 스택

| 분류 | 기술 |
|------|------|
| 프레임워크 | Next.js 16, React 19 |
| 언어 | TypeScript |
| 스타일 | Tailwind CSS v4 |
| 인증 | Clerk |
| 데이터베이스 / 스토리지 | Supabase |
| 메시지 큐 | AWS SQS |
| 유효성 검사 | Zod |
| 테스트 | Vitest, Testing Library |

## 설치 및 실행

### 요구사항

- Node.js 20 이상
- npm

### 환경 변수 설정

프로젝트 루트에 `.env.local` 파일을 생성하고 아래 값을 설정한다.

```
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
AWS_REGION=
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
SQS_QUEUE_URL=
```

### 실행

```bash
npm install
npm run dev
```

`http://localhost:3000`에서 확인한다.

### 빌드

```bash
npm run build
npm run start
```

### 검증

```bash
npm run validate   # 타입 체크 + 린트 + 테스트 순서로 실행
```
