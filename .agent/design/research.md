# LectoGrow 페이지 디자인 리서치

> 이 문서는 현재 Home(`app/page.tsx`) 디자인 시스템을 분석하고, [NovaVoice](https://novavoice.app/) 랜딩 페이지의 레이아웃 구성을 참고하여 나머지 앱 페이지(대시보드, 업로드, 강의 상세, 리포트, 인증) 디자인 구성의 기반을 마련한다.

### 설계 원칙 (문서 전체에 적용)

1. **밝은 톤 통일**: 전 페이지 라이트 배경 (#ffffff / #f9fafb / #fff7ed) 기조 유지. 다크 모드·다크 히어로 미적용.
2. **이모티콘 미사용**: UI에 이모지를 쓰지 않는다. 상태 구분은 **색상 도트·컬러 바·보더 색상**으로 처리한다. 장식이 필요한 경우 Heroicons 등 MIT 라이선스 SVG 아이콘을 사용한다.
3. **globals.css 중심 스타일 관리**: 모든 공용 색상·컴포넌트 클래스를 globals.css의 CSS 변수와 클래스로 정의하고, 컴포넌트에서는 해당 변수·클래스를 참조한다.
4. **Clerk 미연동 상태에서 디자인 완성**: 인증 stub(`lib/auth.ts`)의 고정 userId로 모든 화면을 완전히 동작시킨다. Clerk 연동 시 `lib/auth.ts`만 교체하면 되도록 설계한다.
5. **디자인 통일성 지속 검증**: 색상·간격·폰트 가중치·라운드·그림자가 디자인 토큰에서 벗어나지 않는지 매 페이지 구현 후 점검한다.
6. **테스트 호환성 보장**: 디자인 변경 시 기존 `__tests__/` 테스트가 의존하는 요소(텍스트 콘텐츠, `name`/`id` 속성, 컴포넌트 props 인터페이스)를 변경하지 않는다. 매 디자인 작업 후 `npm run test:run`으로 검증한다.

---

## 1. 현재 Home 페이지 디자인 시스템 분석

### 1.1 디자인 토큰 (globals.css)

```
브랜드 색상 (Orange 계열)
├── --orange:        #f97316   ← 메인 액센트
├── --orange-dark:   #ea580c   ← 호버, 강조
├── --orange-light:  #fff7ed   ← 배경 tint
├── --orange-mid:    #ffedd5   ← 중간 배경
└── --orange-border: #fed7aa   ← 테두리

중립 색상 (Gray 계열)
├── --gray-900: #111827   ← 본문, 제목
├── --gray-700: #374151   ← 부제목, 버튼 텍스트
├── --gray-500: #6b7280   ← 설명 텍스트
├── --gray-400: #9ca3af   ← 비활성, 힌트
├── --gray-100: #f3f4f6   ← 구분선, 밝은 배경
├── --gray-50:  #f9fafb   ← 섹션 배경(gray)
├── --border:   #e5e7eb   ← 기본 테두리
└── --white:    #ffffff   ← 기본 배경

상태 색상 (신규 추가 예정)
├── --status-blue:       #2563eb   ← uploaded 텍스트
├── --status-blue-bg:    #eff6ff   ← uploaded 배경
├── --status-blue-border:#bfdbfe   ← uploaded 테두리
├── --status-green:       #16a34a  ← completed 텍스트
├── --status-green-bg:    #f0fdf4  ← completed 배경
├── --status-green-border:#bbf7d0  ← completed 테두리
├── --status-red:         #dc2626  ← failed 텍스트
├── --status-red-bg:      #fef2f2  ← failed 배경
├── --status-red-border:  #fecaca  ← failed 테두리
├── --status-amber:       #d97706  ← insufficient / speed
├── --status-amber-bg:    #fffbeb  ← insufficient 배경
├── --status-amber-border:#fde68a  ← insufficient 테두리
├── --status-violet:      #7c3aed  ← repetition / example
└── --status-violet-bg:   #f5f3ff  ← repetition 배경

리포트 분석 색상
├── --coverage-sufficient:    #16a34a (green)
├── --coverage-insufficient:  #d97706 (amber)
├── --coverage-not-mentioned: #dc2626 (red)
├── --delivery-speed:         #d97706 (amber)
├── --delivery-repetition:    #7c3aed (violet)
├── --delivery-key-missing:   #dc2626 (red)
├── --delivery-strength:      #16a34a (green)
├── --suggestion-content:     #f97316 (orange)
├── --suggestion-example:     #7c3aed (violet)
└── --suggestion-structure:   #2563eb (blue)
```

### 1.2 타이포그래피

| 용도 | 크기 | 가중치 | 자간 | 행간 |
|---|---|---|---|---|
| 히어로 제목 | `clamp(2.5rem, 5vw, 4rem)` | 800 | -0.03em | 1.1 |
| 섹션 제목 | `clamp(1.75rem, 3.5vw, 2.5rem)` | 800 | -0.025em | — |
| 페이지 제목 (앱) | 1.75rem | 800 | -0.02em | — |
| 통계 수치 | 2.25rem | 800 | -0.02em | — |
| 카드 제목 | 0.9375rem (15px) | 700 | — | — |
| 본문·설명 | 1.125rem (18px) | 400 | — | 1.7 |
| 카드 설명 | 0.875rem (14px) | 400 | — | 1.65 |
| 캡션·주석 | 0.75rem (12px) | 400 | — | — |
| 버튼 | 0.9375rem (15px) | 600 | — | 1 |
| 네비 링크 | 0.875rem (14px) | — | — | — |
| 폼 라벨 | 0.875rem (14px) | 600 | — | — |
| 폼 힌트 | 0.75rem (12px) | 400 | — | — |

- **폰트**: Inter (Google Fonts, `--font-inter`)
- **전체 기조**: 한글 최적화된 sans-serif, extrabold(800) 제목 + regular(400) 본문

### 1.3 컴포넌트 인벤토리

| 컴포넌트 | CSS 클래스 | 설명 |
|---|---|---|
| Primary Button | `.btn-primary` | 주황 배경, 흰 글자, 라운드 0.5rem, hover 시 translateY(-1px) + 그림자 강화 |
| Outline Button | `.btn-outline` | 흰 배경, #e5e7eb 테두리, hover 시 주황 테두리 + 연주황 배경 |
| Feature Card | `.feature-card` | 흰 배경, #e5e7eb 테두리, 라운드 0.875rem, hover 시 주황 테두리 + translateY(-2px) |
| Orange Pill | `.orange-pill` | 연주황 배경, 주황 텍스트, pill 모양(9999px), 주황 테두리 |
| Step Pill | `.step-pill` | 주황 원형, 흰 숫자, 2rem × 2rem |
| Navbar | `.site-nav` | fixed, 반투명 흰색(0.95), blur(8px), 하단 #f3f4f6 테두리 |
| Gradient Text | `.text-orange-gradient` | ea580c → f97316 → fb923c 그라데이션 텍스트 |

### 1.4 섹션 배경 패턴

| 클래스 | 스타일 | 사용처 |
|---|---|---|
| `.section-white` | `#ffffff` | Features, Pricing |
| `.section-gray` | `#f9fafb` | How it works |
| `.section-orange` | `#fff7ed` + 주황 상하 테두리 | Stats, CTA |
| Hero gradient | `linear-gradient(180deg, #fff7ed → #ffffff)` | Hero 전용 |

### 1.5 레이아웃 패턴

- **최대 너비**: 1100px (일반), 900–960px (좁은 콘텐츠), 600–720px (텍스트 중심)
- **패딩**: `0 1.5rem` (좌우 기본)
- **그리드**: CSS Grid 사용 (`repeat(3, 1fr)`, `repeat(4, 1fr)`)
- **간격(gap)**: 1.25rem (카드 간), 0.875rem (버튼 간)
- **센터링**: `margin: 0 auto`
- **스타일링 방식**: 인라인 style 객체 + globals.css 커스텀 클래스 (Tailwind 유틸리티 클래스 미사용)

### 1.6 현재 Home에 없는 컴포넌트 (page.tsx에 import되지 않음)

- `HowItWorksSection` — 4단계 스텝 카드 (구현됨, 미사용)
- `PricingSection` — 2단 요금제 카드 (구현됨, 미사용)

---

## 2. NovaVoice 디자인 참고 분석

> NovaVoice는 AI 기반 음성/비디오 SaaS이다. **색상 톤(다크 퍼플)은 채택하지 않고**, 레이아웃 구조와 정보 배치 패턴만 참고한다. LectoGrow는 밝은 라이트 톤을 유지한다.

### 2.1 채택하는 레이아웃 패턴

#### (a) 대시보드 프리뷰/목업 섹션
- 히어로 아래에 앱 UI 목업을 보여주는 배치
- **LectoGrow 적용**: 리포트 화면의 스크린샷이나 목업 이미지를 히어로 아래에 배치 가능 (향후)

#### (b) Feature Bento Grid
- 불규칙 크기의 기능 카드 그리드 (2큰 + 4작은 등)
- **LectoGrow 적용**: 현재 3×2 균등 그리드에서 핵심 기능 2개를 강조하는 벤토 레이아웃으로 확장 가능 (향후)

#### (c) 인앱 페이지 레이아웃
- 상단 네비게이션 + 콘텐츠 중심 레이아웃
- 카드 기반 콘텐츠 그룹핑
- **LectoGrow 적용**: 대시보드/리포트 페이지에 직접 적용

#### (d) 상태 표시 패턴
- 컬러 도트(●) 또는 컬러 바로 상태 구분 (이모지 미사용)
- 프로그레스 바 애니메이션
- **LectoGrow 적용**: 강의 상태 뱃지에 컬러 도트 + 텍스트 조합 사용

### 2.2 채택하지 않는 요소

| NovaVoice 요소 | 미채택 이유 |
|---|---|
| 다크 히어로 배경 | LectoGrow는 밝은 라이트 톤 통일 |
| 딥 퍼플/바이올렛 색상 기조 | 오렌지 브랜드 색상 유지 |
| 글래스모피즘(반투명 카드) | 솔리드 화이트 카드 기조와 불일치 |
| 그라데이션 버튼·글로우 효과 | 솔리드 오렌지 버튼 기조 유지 |
| 복잡한 스크롤 애니메이션 | MVP 단계에서 과도한 인터랙션 불필요 |

---

## 3. 디자인이 필요한 페이지 목록 및 현재 상태

| 페이지 | 경로 | 현재 상태 | 디자인 필요 수준 |
|---|---|---|---|
| 대시보드 (강의 목록) | `/dashboard` | `<h1>` + `<ul>` bare HTML | 전면 디자인 필요 |
| 강의 업로드 | `/dashboard/new` | `<h1>` + bare `<form>` | 전면 디자인 필요 |
| 강의 상세 | `/lectures/[id]` | `<h1>` + `<p>` bare HTML | 전면 디자인 필요 |
| 분석 리포트 | `/lectures/[id]/report` | `<h1>` + `<ul>` bare HTML | 전면 디자인 필요 |
| 로그인 | `/sign-in` | Clerk 교체 예정 placeholder | stub 상태에서 디자인 완성 |
| 회원가입 | `/sign-up` | Clerk 교체 예정 placeholder | stub 상태에서 디자인 완성 |
| 대시보드 레이아웃 | `/dashboard/layout.tsx` | bare `<section>` wrapper | 앱 헤더 + 콘텐츠 wrapper 필요 |

### Clerk 미연동 시 인증 페이지 전략

현재 `lib/auth.ts`가 `STUB_USER_ID`를 반환하므로, 로그인/가입 페이지도 stub 상태에서 완전한 디자인을 갖추되:
- 로그인 폼: 이메일/비밀번호 필드 + "로그인" 버튼 (동작은 `/dashboard`로 리다이렉트)
- 가입 폼: 이름/이메일/비밀번호 필드 + "가입하기" 버튼 (동작은 `/dashboard`로 리다이렉트)
- Clerk 연동 시 폼 부분만 `<SignIn />` / `<SignUp />` 컴포넌트로 교체

---

## 4. 앱 내부 페이지 디자인 시스템 제안

### 4.1 레이아웃 구조

```
┌─────────────────────────────────────────────────────┐
│  App Header (fixed, 높이 4rem)                       │
│  [Logo]          [강의목록] [새 강의]     [프로필]     │
├─────────────────────────────────────────────────────┤
│                                                     │
│  ┌─── Content Area (max-width: 1100px, 센터) ─────┐ │
│  │                                                 │ │
│  │  Page Header (제목 + 액션 버튼)                   │ │
│  │  ─────────────────────────────────              │ │
│  │                                                 │ │
│  │  Main Content                                   │ │
│  │  (카드 그리드 / 폼 / 리포트 등)                   │ │
│  │                                                 │ │
│  └─────────────────────────────────────────────────┘ │
│                                                     │
└─────────────────────────────────────────────────────┘
```

- **사이드바 없음**: MVP 규모에서는 상단 네비게이션 + 콘텐츠 중심 레이아웃이 적합
- **App Header**: Home의 `.site-nav` 스타일 재사용, 내부 링크 변경 (강의목록/새 강의/프로필). 새 CSS 클래스 `.app-nav`로 분리 (내용만 다르고 스타일은 `.site-nav` 동일)
- **콘텐츠 영역**: `max-width: 1100px`, `padding: 0 1.5rem`, `margin: 0 auto`, `padding-top: 6rem` (헤더 높이 + 여백)

### 4.2 globals.css에 추가할 공통 클래스

아래 클래스들을 globals.css에 정의하여 앱 전체에서 재사용한다.

#### 네비게이션
```css
.app-nav { /* .site-nav와 동일한 기본 스타일, 앱 내부용 */ }
```

#### 상태 뱃지 (이모지 없이 컬러 도트 + 텍스트)
```css
.status-badge {
  /* pill 형태, fontSize 0.75rem, fontWeight 600 */
  /* 좌측에 6px 컬러 도트(::before)로 상태 색상 표시 */
}
.status-uploaded    { /* 도트 #2563eb, 텍스트 #2563eb, 배경 #eff6ff, 테두리 #bfdbfe */ }
.status-processing  { /* 도트 #ea580c, 텍스트 #ea580c, 배경 #fff7ed, 테두리 #fed7aa, 도트에 pulse 애니메이션 */ }
.status-completed   { /* 도트 #16a34a, 텍스트 #16a34a, 배경 #f0fdf4, 테두리 #bbf7d0 */ }
.status-failed      { /* 도트 #dc2626, 텍스트 #dc2626, 배경 #fef2f2, 테두리 #fecaca */ }
```

#### 폼 요소
```css
.form-label  { /* 0.875rem, fontWeight 600, color var(--gray-700) */ }
.form-input  { /* padding, border 1.5px solid var(--border), 라운드 0.5rem, focus 시 border-color var(--orange) + ring */ }
.form-hint   { /* 0.75rem, color var(--gray-400) */ }
.form-error  { /* 0.75rem, color var(--status-red), fontWeight 500 */ }
```

#### 파일 업로드 영역
```css
.upload-zone         { /* 점선 테두리 2px dashed var(--border), 배경 var(--gray-50), 라운드 0.75rem */ }
.upload-zone--active { /* 테두리 var(--orange), 배경 var(--orange-light) */ }
```

#### 페이지 헤더
```css
.page-header { /* 하단 marginBottom 2rem, 제목+설명+액션 레이아웃 */ }
```

#### 콘텐츠 카드 (feature-card 확장)
```css
.content-card { /* feature-card와 동일 기본, 추가로 클릭 가능 시 cursor pointer */ }
```

#### 빈 상태
```css
.empty-state { /* 센터 정렬, 배경 var(--gray-50), 점선 테두리, 패딩 4rem 2rem, 라운드 0.875rem */ }
```

#### 리포트 전용
```css
.report-summary  { /* 3열 그리드, .section-orange 배경 */ }
.coverage-bar    { /* 가로 바, 높이 8px, 라운드 4px, 배경색은 커버리지 수준별 변수 사용 */ }
.suggestion-card { /* 좌측 보더 3px solid, 타입별 --suggestion-* 색상 */ }
.delivery-card   { /* 좌측 보더 3px solid, 타입별 --delivery-* 색상 */ }
```

#### 애니메이션
```css
@keyframes pulse-dot    { /* 상태 뱃지 processing 도트 펄스 */ }
@keyframes progress-bar { /* 프로그레스 바 반복 이동 */ }
```

### 4.3 공통 컴포넌트 (신규 필요)

#### Page Header
```
용도: 각 페이지 상단 — 제목 + 설명 + 액션 버튼
구조:
  ┌────────────────────────────────────────┐
  │  [← 뒤로가기]                          │
  │  페이지 제목              [액션 버튼]    │
  │  설명 텍스트                            │
  └────────────────────────────────────────┘
스타일:
  - 뒤로가기: 0.875rem, color var(--gray-500), hover 시 color var(--orange)
  - 제목: 1.75rem, fontWeight 800, color var(--gray-900), letterSpacing -0.02em
  - 설명: 0.9375rem, color var(--gray-500)
  - 하단 간격: marginBottom 2rem
```

#### Status Badge
```
용도: 강의 상태 표시 (uploaded | processing | completed | failed)
구조: [● 상태텍스트]  (● = 6px 컬러 도트, CSS ::before)
스타일:
  - uploaded:    도트 var(--status-blue),    텍스트 var(--status-blue),    배경 var(--status-blue-bg),    테두리 var(--status-blue-border)
  - processing:  도트 var(--orange-dark),    텍스트 var(--orange-dark),    배경 var(--orange-light),      테두리 var(--orange-border),  도트에 pulse-dot 애니메이션
  - completed:   도트 var(--status-green),   텍스트 var(--status-green),   배경 var(--status-green-bg),   테두리 var(--status-green-border)
  - failed:      도트 var(--status-red),     텍스트 var(--status-red),     배경 var(--status-red-bg),     테두리 var(--status-red-border)
  - 공통: pill 형태(9999px), padding 0.25rem 0.75rem, fontSize 0.75rem, fontWeight 600
```

#### Data Card
```
용도: 대시보드 강의 카드, 리포트 섹션 카드 등
스타일: .content-card (.feature-card 확장)
  - 흰 배경, var(--border) 테두리, 라운드 0.875rem
  - padding: 1.25rem ~ 1.5rem
  - hover: 주황 테두리 + translateY(-2px)
  - 내부: 제목(700) + 메타 정보(400, var(--gray-500)) + 상태 뱃지
```

#### Empty State
```
용도: 데이터 없는 상태 안내 (강의 없음, 리포트 없음 등)
구조:
  ┌───────────────────────────────┐
  │     등록된 강의가 없습니다      │
  │  첫 강의를 업로드해보세요        │
  │     [강의 업로드하기 →]         │
  └───────────────────────────────┘
스타일:
  - 텍스트 센터 정렬
  - 제목: 1.0625rem, fontWeight 700, color var(--gray-900)
  - 설명: 0.875rem, color var(--gray-500)
  - CTA: .btn-primary (작은 사이즈)
  - 패딩: 4rem 2rem
  - 배경: var(--gray-50), 라운드 0.875rem, 점선 테두리 var(--border)
```

#### Form Field
```
용도: 업로드 폼, 인증 폼, 향후 설정 폼
구조:
  [라벨]
  [인풋 필드]
  [도움말 텍스트 또는 에러 메시지]
스타일:
  - 라벨: .form-label
  - 인풋: .form-input — focus 시 border-color var(--orange) + box-shadow ring
  - 도움말: .form-hint
  - 에러: .form-error
```

#### File Upload Zone
```
용도: 파일 드래그앤드롭 영역
구조:
  ┌─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─┐
  │     파일을 여기에 드래그하거나    │
  │         클릭하여 선택           │
  │     mp3, mp4 지원 (선택)       │
  └─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─┘
스타일:
  - 기본: .upload-zone
  - 드래그 중: .upload-zone--active (테두리 주황, 배경 연주황)
  - 아이콘: SVG upload 아이콘 (Heroicons arrow-up-tray), color var(--gray-400) → 드래그 시 var(--orange)
  - 파일 선택 후: 파일명 + 크기 + 삭제(x) 버튼 인라인 표시
```

### 4.4 리포트 전용 컴포넌트

#### Coverage Bar
```
용도: 슬라이드별 커버리지 수준 시각화
구조:
  슬라이드 1  ████████████████  충분히 설명됨
  슬라이드 2  ████████░░░░░░░░  부족하게 설명됨
  슬라이드 3  ░░░░░░░░░░░░░░░░  언급 안 됨
스타일:
  - 라벨 영역: 0.875rem, var(--gray-700), 고정 너비
  - 바: 높이 8px, 라운드 4px, 배경 var(--gray-100)
  - 채움 색상:
    - sufficient:    var(--coverage-sufficient)    — 녹색
    - insufficient:  var(--coverage-insufficient)  — 앰버
    - not_mentioned: var(--coverage-not-mentioned) — 빨간
  - 상태 텍스트: 0.75rem, 해당 색상
```

#### Delivery Card
```
용도: 전달력 분석 결과 표시
구조:
  ┌────────────────────────────────────┐
  │  │ 속도 분석 · 03:20 ~ 05:40       │
  │  │ 이 구간에서 발화 속도가 빠릅니다    │
  ├────────────────────────────────────┤
  │  │ 강점 구간 · 08:00 ~ 12:30       │
  │  │ 명확하고 밀도 있는 설명 구간입니다  │
  └────────────────────────────────────┘
스타일:
  - 좌측 보더 3px solid, 타입별 색상:
    - speed:       var(--delivery-speed)       — 앰버
    - repetition:  var(--delivery-repetition)  — 바이올렛
    - key_missing: var(--delivery-key-missing) — 빨간
    - strength:    var(--delivery-strength)    — 녹색
  - 타입 라벨: 0.8125rem, fontWeight 600, 해당 색상
  - 타임스탬프: 0.75rem, var(--gray-400)
  - 설명: 0.875rem, var(--gray-700)
```

#### Suggestion Card
```
용도: AI 보강 제안 표시
구조:
  ┌────────────────────────────────┐
  │  │ 내용 보강 · 슬라이드 3       │
  │  │ ○○ 개념 예시를 추가하세요     │
  └────────────────────────────────┘
스타일:
  - 좌측 보더 3px solid, 타입별 색상:
    - content:   var(--suggestion-content)   — 주황
    - example:   var(--suggestion-example)   — 바이올렛
    - structure: var(--suggestion-structure) — 파랑
  - 타입 라벨: 0.8125rem, fontWeight 600, 해당 색상
  - 슬라이드 번호: 0.75rem, var(--gray-400)
  - 제안 내용: 0.875rem, var(--gray-700), lineHeight 1.65
```

#### Report Summary Card
```
용도: 리포트 상단 요약 수치
구조:
  ┌──────────┐ ┌──────────┐ ┌──────────┐
  │  8 / 12   │ │   3건     │ │   5건     │
  │ 슬라이드   │ │ 전달력    │ │ AI 제안   │
  │ 커버리지   │ │ 이슈      │ │          │
  └──────────┘ └──────────┘ └──────────┘
스타일:
  - 컨테이너: .section-orange 배경, 라운드 0.875rem, padding 1.5rem
  - 수치: 1.75rem, fontWeight 800, color var(--orange-dark)
  - 라벨: 0.875rem, fontWeight 600, color #92400e
  - 3열 그리드, gap 1rem
```

---

## 5. 페이지별 디자인 명세

### 5.1 대시보드 (`/dashboard`)

```
┌─────────────────────────────────────────────┐
│  App Header (.app-nav)                       │
├─────────────────────────────────────────────┤
│                                              │
│  내 강의                    [새 강의 업로드 →] │
│                                              │
│  ┌──────────────────────────────────────┐    │
│  │  GPU프로그래밍 1주차                   │    │
│  │  2026.04.11 · ● 분석 완료             │    │
│  │  mp3 + PDF                   [보기 →] │    │
│  ├──────────────────────────────────────┤    │
│  │  데이터구조 3주차                      │    │
│  │  2026.04.10 · ● 분석 중               │    │
│  │  mp4                         [보기 →] │    │
│  ├──────────────────────────────────────┤    │
│  │  알고리즘 2주차                        │    │
│  │  2026.04.09 · ● 업로드됨              │    │
│  │  pdf + pptx                  [보기 →] │    │
│  └──────────────────────────────────────┘    │
│                                              │
└─────────────────────────────────────────────┘
  ● = 컬러 도트 (녹색/주황/파랑/빨강)
```

- **Page Header**: "내 강의" 제목 + "새 강의 업로드 →" .btn-primary
- **강의 카드**: .content-card 스타일, 리스트 형태 (카드 간 border로 구분)
- **카드 내용**: 제목(700) + 날짜(var(--gray-400), 0.75rem) + Status Badge(컬러 도트) + 파일 종류(0.75rem, var(--gray-400)) + "보기 →" 링크
- **정렬**: 최신순 (created_at DESC) — API에서 이미 정렬됨
- **빈 상태**: .empty-state — "등록된 강의가 없습니다" + "첫 강의를 업로드해보세요" + CTA

#### 테스트 호환성 체크리스트
- `LectureList` 컴포넌트의 props 인터페이스 (`lectures: Lecture[]`) 변경 없음
- 각 강의 항목에 `lecture.title`, `STATUS_LABELS[lecture.status]` 텍스트 유지
- `<a href={/lectures/${lecture.id}}>` 링크 구조 유지

### 5.2 강의 업로드 (`/dashboard/new`)

```
┌─────────────────────────────────────────────┐
│  App Header (.app-nav)                       │
├─────────────────────────────────────────────┤
│                                              │
│  ← 대시보드                                   │
│  새 강의 업로드                                │
│  강의 녹음과 자료를 업로드하면 AI가 분석합니다      │
│                                              │
│  ┌──────────────────────────────────────┐    │
│  │  강의 제목                            │    │
│  │  [________________________]           │    │
│  │                                      │    │
│  │  강의 녹음 파일 (선택)                  │    │
│  │  ┌─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┐     │    │
│  │  │  [↑] mp3, mp4 파일 드래그     │     │    │
│  │  └─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┘     │    │
│  │                                      │    │
│  │  강의자료 파일 (선택)                   │    │
│  │  ┌─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┐     │    │
│  │  │  [↑] PDF, PPT 파일 드래그     │     │    │
│  │  └─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┘     │    │
│  │                                      │    │
│  │  최소 하나의 파일은 필수입니다           │    │
│  │                                      │    │
│  │            [업로드하기 →]              │    │
│  └──────────────────────────────────────┘    │
│                                              │
└─────────────────────────────────────────────┘
  [↑] = SVG arrow-up-tray 아이콘 (Heroicons MIT)
```

- **컨테이너**: max-width 640px, 센터 정렬
- **폼 카드**: .content-card 스타일의 큰 카드 안에 폼 배치
- **인풋**: .form-label + .form-input + .form-hint
- **파일 영역**: .upload-zone, SVG 아이콘 사용 (이모지 없음)
- **제출 버튼**: .btn-primary, 하단 센터, 로딩 시 "분석 요청 중..." 텍스트 + disabled 스타일(opacity 0.6)
- **에러 처리**: .form-error — 인라인 에러 메시지 (필드 아래)
- **성공**: `/lectures/[id]` 페이지로 자동 리다이렉트 (현재 구현됨)

#### 테스트 호환성 체크리스트
- `UploadForm` props 인터페이스 (`onSubmit: (formData: FormData) => void`) 변경 없음
- `<input id="title" name="title">`, `<input id="audioFile" name="audioFile">`, `<input id="slideFile" name="slideFile">` — id/name 속성 유지
- `<label htmlFor="title">강의 제목</label>` 등 label 텍스트 유지
- `<button type="submit">업로드</button>` 텍스트 유지 (또는 변경 시 테스트도 함께 수정)

### 5.3 강의 상세 (`/lectures/[id]`)

```
┌─────────────────────────────────────────────┐
│  App Header (.app-nav)                       │
├─────────────────────────────────────────────┤
│                                              │
│  ← 대시보드                                   │
│  GPU프로그래밍 1주차             ● 분석 완료    │
│  2026.04.11 등록                              │
│                                              │
│  ┌─────────┐ ┌─────────┐                    │
│  │ 녹음파일  │ │ 강의자료  │                    │
│  │ audio.mp3│ │ slide.pdf│                    │
│  │ 2.1 MB   │ │ 4.3 MB   │                    │
│  └─────────┘ └─────────┘                    │
│                                              │
│  ─────────────────────────────               │
│                                              │
│  (status === completed)                      │
│  [분석 리포트 보기 →]                          │
│                                              │
│  (status === processing)                     │
│  AI가 강의를 분석하고 있습니다...                │
│  ████████████░░░░░░░░ (주황 프로그레스 바)     │
│  예상 소요 시간: 약 3분                         │
│                                              │
│  (status === failed)                         │
│  분석에 실패했습니다                             │
│  [다시 시도]                                   │
│                                              │
└─────────────────────────────────────────────┘
```

- **Page Header**: 강의 제목 + Status Badge(컬러 도트) + 등록일
- **파일 카드**: 2열 그리드, .content-card 스타일, SVG 아이콘(document/music-note) + 파일명 + 크기
- **상태 분기 UI**: status 값에 따라 하단 영역 변경
  - `completed`: .btn-primary "분석 리포트 보기 →" 표시
  - `processing`: 주황색 프로그레스 바(CSS animation) + 안내 텍스트
  - `failed`: var(--status-red) 텍스트 + .btn-outline "다시 시도"
  - `uploaded`: "분석 대기 중입니다" 안내 텍스트
- **리포트 링크**: completed 상태에서만 활성화

#### 테스트 호환성 체크리스트
- `LectureStatusBadge` props 인터페이스 (`status: LectureStatus`) 변경 없음
- `STATUS_LABELS` 매핑 텍스트 ("업로드됨", "분석 중", "분석 완료", "분석 실패") 유지
- 강의 상세 페이지에서 `lecture.title` 텍스트 표시 유지

### 5.4 분석 리포트 (`/lectures/[id]/report`)

```
┌─────────────────────────────────────────────┐
│  App Header (.app-nav)                       │
├─────────────────────────────────────────────┤
│                                              │
│  ← GPU프로그래밍 1주차                         │
│  분석 리포트                                   │
│                                              │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐     │
│  │  8 / 12   │ │   3건     │ │   5건     │     │
│  │ 커버리지   │ │ 전달력    │ │ AI 제안   │     │
│  └──────────┘ └──────────┘ └──────────┘     │
│                                              │
│  ── 슬라이드 커버리지 분석 ──                    │
│                                              │
│  슬라이드 1  ████████████  충분히 설명됨         │
│  슬라이드 2  ████████░░░░  부족하게 설명됨       │
│  슬라이드 3  ░░░░░░░░░░░░  언급 안 됨          │
│  ...                                         │
│                                              │
│  ── 전달력 분석 ──                              │
│                                              │
│  ┌────────────────────────────────────┐      │
│  │  │ 속도 분석 · 03:20 ~ 05:40       │      │
│  │  │ 이 구간에서 발화 속도가 빠릅니다    │      │
│  ├────────────────────────────────────┤      │
│  │  │ 강점 구간 · 08:00 ~ 12:30       │      │
│  │  │ 명확하고 밀도 있는 설명 구간입니다  │      │
│  └────────────────────────────────────┘      │
│                                              │
│  ── AI 보강 제안 ──                            │
│                                              │
│  ┌────────────────────────────────────┐      │
│  │  │ 내용 보강 · 슬라이드 3            │      │
│  │  │ ○○ 개념 예시를 추가하세요          │      │
│  ├────────────────────────────────────┤      │
│  │  │ 구조 개선 · 슬라이드 7            │      │
│  │  │ 순서를 A→B→C로 변경하면...        │      │
│  └────────────────────────────────────┘      │
│                                              │
└─────────────────────────────────────────────┘
  │ = 좌측 3px 컬러 보더 (타입별 색상)
```

- **Report Summary**: 3열 그리드, .section-orange 배경, 수치 강조
- **섹션 구분**: .orange-pill 뱃지 + 섹션 제목 (이모지 없이 텍스트만)
- **커버리지**: Coverage Bar 컴포넌트 — 슬라이드 번호 + 컬러 바 + 상태 텍스트
- **전달력**: Delivery Card — 좌측 컬러 보더 + 분석 타입 라벨 + 타임스탬프 + 설명
- **제안**: Suggestion Card — 좌측 컬러 보더 + 제안 타입 라벨 + 슬라이드 번호 + 제안 내용
- **빈 상태**: 각 섹션별로 데이터 없을 시 "커버리지 분석 결과가 없습니다" 등 텍스트 표시

#### 테스트 호환성 체크리스트
- `CoverageReport` props (`results: CoverageResult[]`) 변경 없음
- `DeliveryReport` props (`results: DeliveryResult[]`) 변경 없음
- `SuggestionsReport` props (`suggestions: ImprovementSuggestion[]`) 변경 없음
- `COVERAGE_LABELS`, `ANALYSIS_TYPE_LABELS`, `SUGGESTION_TYPE_LABELS` 텍스트 유지
- "커버리지 분석 결과가 없습니다", "전달력 분석 결과가 없습니다", "보강 제안이 없습니다" 빈 상태 텍스트 유지

### 5.5 인증 페이지 (`/sign-in`, `/sign-up`)

```
┌─────────────────────────────────────────────┐
│  배경: linear-gradient(#fff7ed → #ffffff)    │
│                                              │
│           [L] LectoGrow                      │
│                                              │
│         ┌──────────────────┐                 │
│         │  이메일            │                 │
│         │  [____________]    │                 │
│         │  비밀번호           │                 │
│         │  [____________]    │                 │
│         │                   │                 │
│         │  [  로그인  ]      │                 │
│         │                   │                 │
│         │  계정이 없으신가요?  │                 │
│         │  가입하기           │                 │
│         └──────────────────┘                 │
│                                              │
│      AI 기반 강의 분석 플랫폼                   │
│                                              │
└─────────────────────────────────────────────┘
```

- **Clerk 미연동 상태**: 이메일/비밀번호 폼 직접 구현, 제출 시 `/dashboard`로 리다이렉트
- **Clerk 연동 시**: 폼 영역만 `<SignIn />` / `<SignUp />` 컴포넌트로 교체
- **배경**: Hero와 동일한 그라데이션 (`#fff7ed → #ffffff`)
- **폼 카드**: 센터 정렬 (max-width 400px), .content-card 스타일, padding 2rem
- **인풋**: .form-label + .form-input
- **상단 로고**: Home 로고와 동일 (주황 라운드 사각형 + "LectoGrow")
- **하단 태그라인**: 0.875rem, var(--gray-400)
- **링크**: "계정이 없으신가요? 가입하기" / "이미 계정이 있으신가요? 로그인"

---

## 6. 반응형 브레이크포인트

| 이름 | 너비 | 그리드 조정 |
|---|---|---|
| Mobile | < 640px | 1열, 패딩 1rem, 폼 풀 너비 |
| Tablet | 640px ~ 1024px | 2열, 패딩 1.5rem |
| Desktop | > 1024px | 3~4열, 패딩 1.5rem, max-width 제한 |

현재 Home 컴포넌트들은 반응형 미적용 (고정 `repeat(3, 1fr)` 등). 앱 페이지 디자인 시 globals.css에 `@media` 쿼리로 대응:

```css
/* globals.css에 추가 */
@media (max-width: 640px) {
  /* 그리드 1열, 패딩 축소, 폼 풀 너비 등 */
}
@media (min-width: 641px) and (max-width: 1024px) {
  /* 그리드 2열 */
}
```

---

## 7. 인터랙션 & 마이크로 애니메이션

### 7.1 현재 적용된 인터랙션

| 요소 | 인터랙션 | 구현 |
|---|---|---|
| `.btn-primary` hover | translateY(-1px) + 그림자 강화 | CSS transition 0.15s |
| `.btn-outline` hover | 주황 테두리 + 연주황 배경 | CSS transition 0.15s |
| `.feature-card` hover | 주황 테두리 + translateY(-2px) | CSS transition 0.2s |

### 7.2 추가할 인터랙션

| 요소 | 인터랙션 | 구현 방법 |
|---|---|---|
| 상태 뱃지 (processing) | 도트 펄스 애니메이션 | CSS `@keyframes pulse-dot` |
| 프로그레스 바 | 주황 바 반복 이동 | CSS `@keyframes progress-bar` |
| 파일 드래그 영역 | 테두리·배경 하이라이트 | JS dragover/dragleave + `.upload-zone--active` 토글 |
| 카드 클릭 | 살짝 눌림 | CSS `:active { transform: scale(0.98) }` |
| 폼 인풋 포커스 | 주황 보더 + 링 | CSS `.form-input:focus` |

---

## 8. 스타일링 전략

### 8.1 현재 방식

- **인라인 style 객체**: 모든 Home 컴포넌트에서 사용
- **globals.css 커스텀 클래스**: `.btn-primary`, `.feature-card`, `.orange-pill` 등
- **Tailwind**: `@import "tailwindcss"` 선언만 존재, 유틸리티 클래스 미사용

### 8.2 앱 페이지 스타일링 방식

Home과의 일관성을 위해 **동일한 패턴 유지**:

1. **인라인 style 객체** — 컴포넌트별 레이아웃·위치·크기
2. **globals.css 공통 클래스** — 재사용 가능한 시각 스타일 (버튼, 카드, 뱃지, 폼 등)
3. **CSS 변수(디자인 토큰)** — `var(--orange)`, `var(--gray-500)`, `var(--status-green)` 등 모든 색상을 변수로 참조

### 8.3 globals.css 확장 계획 요약

현재 globals.css (174줄)에 아래 블록을 추가:

```
/* ─── 상태 색상 변수 ─── */        (1.1의 상태/리포트 색상 변수)
/* ─── App Navigation ─── */       (.app-nav)
/* ─── Status Badges ─── */        (.status-badge, .status-uploaded 등)
/* ─── Form Elements ─── */        (.form-label, .form-input, .form-hint, .form-error)
/* ─── Upload Zone ─── */          (.upload-zone, .upload-zone--active)
/* ─── Page Header ─── */          (.page-header)
/* ─── Content Card ─── */         (.content-card)
/* ─── Empty State ─── */          (.empty-state)
/* ─── Report Components ─── */    (.report-summary, .coverage-bar, .delivery-card, .suggestion-card)
/* ─── Animations ─── */           (@keyframes pulse-dot, progress-bar)
/* ─── Responsive ─── */           (@media 브레이크포인트)
```

---

## 9. 디자인 통일성 검증 체크리스트

매 페이지 구현 완료 시 아래 항목을 확인한다:

| 항목 | 검증 기준 |
|---|---|
| 색상 | 모든 색상이 globals.css `--` 변수에서 참조되는가? 하드코딩된 색상 없는가? |
| 폰트 가중치 | 제목 800, 카드 제목 700, 버튼 600, 본문 400 — 이외의 가중치 사용하지 않았는가? |
| 라운드 | 0.5rem (버튼·인풋), 0.875rem (카드), 9999px (뱃지·pill) — 이외의 값 사용하지 않았는가? |
| 그림자 | `.btn-primary`의 box-shadow 패턴과 `.feature-card` hover 패턴만 사용하는가? |
| 간격 | 카드 간 gap 1.25rem, 섹션 패딩 5rem/3.5rem, 카드 내 padding 1.25~1.5rem — 일관되는가? |
| 상태 표시 | 이모지 없이 컬러 도트 + 텍스트로만 표시되는가? |
| 아이콘 | MIT 라이선스 SVG 아이콘만 사용하는가? (Heroicons 등) |
| 배경 톤 | 모든 페이지가 밝은 라이트 톤(#ffffff / #f9fafb / #fff7ed)인가? |
| 테스트 | `npm run test:run` 전체 통과하는가? |

---

## 10. 테스트 호환성 가이드

디자인 작업 시 기존 테스트가 의존하는 요소를 변경하지 않아야 한다.

### 10.1 변경하면 안 되는 것

| 파일 | 보호 대상 |
|---|---|
| `upload-form.tsx` | `name="title"`, `name="audioFile"`, `name="slideFile"`, `id` 속성, `<label>` 텍스트, `<button type="submit">` 텍스트 |
| `lecture-list.tsx` | `Lecture[]` props 타입, `lecture.title` 텍스트 렌더링, `STATUS_LABELS` 매핑 |
| `lecture-status-badge.tsx` | `LectureStatus` props 타입, `STATUS_LABELS` 텍스트 |
| `coverage-report.tsx` | `CoverageResult[]` props, `COVERAGE_LABELS` 텍스트, "커버리지 분석 결과가 없습니다" 빈 상태 |
| `delivery-report.tsx` | `DeliveryResult[]` props, `ANALYSIS_TYPE_LABELS` 텍스트, `formatTimestamp` 출력, "전달력 분석 결과가 없습니다" 빈 상태 |
| `suggestions-report.tsx` | `ImprovementSuggestion[]` props, `SUGGESTION_TYPE_LABELS` 텍스트, "보강 제안이 없습니다" 빈 상태 |

### 10.2 변경해도 되는 것

- HTML 구조 (div/section/article 등 래핑 요소 추가)
- CSS 클래스명 추가
- 인라인 style 추가·변경
- 새로운 시각적 요소 추가 (아이콘, 구분선, 카드 wrapper 등)
- 기존 텍스트를 포함하는 상위 요소의 스타일링

### 10.3 검증 절차

```bash
# 매 디자인 작업 후 실행
npm run test:run

# 타입 체크
npm run typecheck

# 전체 검증
npm run validate
```

---

## 11. 구현 우선순위

| 순서 | 작업 | 근거 |
|---|---|---|
| 1 | globals.css 확장 (변수 + 공통 클래스 + 애니메이션 + 반응형) | 모든 페이지의 디자인 토대 |
| 2 | Dashboard Layout — `.app-nav` + 콘텐츠 wrapper | 모든 앱 페이지의 공통 레이아웃 |
| 3 | Dashboard 페이지 (`/dashboard`) — 강의 리스트 + Empty State | 로그인 후 첫 화면, 핵심 흐름 시작점 |
| 4 | Upload 페이지 (`/dashboard/new`) — 폼 + 파일 업로드 영역 | 핵심 유저 플로우 (업로드 → 분석) |
| 5 | Lecture Detail 페이지 (`/lectures/[id]`) — 상태 분기 UI | 업로드 후 리다이렉트 대상 |
| 6 | Report 페이지 (`/lectures/[id]/report`) — 3종 리포트 시각화 | 서비스 핵심 가치 전달 화면 |
| 7 | Auth 페이지 (`/sign-in`, `/sign-up`) — stub 폼 완성 | Clerk 연동 전 디자인 완성 |

**각 단계 완료 시**: `npm run validate` 실행하여 테스트·타입·린트 모두 통과 확인
