# 디자인 토큰 시스템 설계서

> **구현**: `src/app/tokens.css` (이 문서의 토큰이 1:1로 등록되어 있다. 구현 방식은 §8, 이전 토큰과의 호환은 §12)
> **구조 기준**: [KRDS 디자인 토큰](https://www.krds.go.kr/html/site/style/style_07.html) (3계층 · 명명 규칙 · 모드)
> **값 기준**: [하나금융그룹](https://www.hanafn.com/main/index.do) 운영 CSS(`common/main/contents.min.css`, 2026-10-10 수집)에서 빈도 높은 값을 추출
> **표기**: `(추출)` = 하나금융 CSS에 실제로 있는 값, `(파생)` = 스케일을 채우거나 접근성 기준을 맞추려고 새로 정한 값

---

## 1. 설계 원칙

| # | 원칙 | 내용 |
|---|---|---|
| 1 | **3계층 참조** | Primitive → Semantic → Component. 위 계층만 아래 계층을 참조한다. 컴포넌트에서 Primitive나 hex를 직접 쓰지 않는다. |
| 2 | **브랜드 색 ≠ 텍스트 색** | 하나 그린 `#009178`은 흰 배경 대비 **3.95:1**이라 본문 텍스트(4.5:1)와 흰 글자 버튼 배경에 쓸 수 없다. 브랜드 원색은 장식·대형 요소에, 텍스트·버튼은 한 단계 짙은 `#007a65`(5.29:1)에 쓴다. |
| 3 | **모드는 Semantic에서 전환** | 기본 / 선명한 화면(고대비) / 반응형(large·small)은 Semantic 값만 바꾼다. Component 토큰은 모드를 모른다. |
| 4 | **단일 출처** | 토큰 정의 파일 하나에서 CSS 변수와 Tailwind 테마를 모두 생성한다. 디자인 툴(Figma Variables)도 같은 이름을 쓴다. |
| 5 | **기준 단위 4px** | 간격·크기는 4의 배수. 하나금융은 `html{font-size:10px}`(1rem=10px) 방식이지만 **이 시스템은 브라우저 기본 16px를 유지하고 rem으로 출력**한다(사용자 글꼴 크기 설정 존중, KRDS 접근성 원칙). |

---

## 2. 계층 구조

```
Primitive (원시값, 직접 사용 금지)
  color.green.60 = #007a65
        │ 참조
Semantic (역할·상태, 모드별 값 보유)
  color.action.primary = {color.green.60}
        │ 참조
Component (특정 UI 전용, 코드에서만 정의)
  button--primary-background = {color.action.primary}
```

| 계층 | 누가 정의 | 어디서 사용 | 모드 영향 |
|---|---|---|---|
| Primitive | 디자인 시스템 담당 | Semantic 토큰 정의에서만 | 없음 |
| Semantic | 디자인 툴 + 코드 | 페이지, 레이아웃 컴포넌트, Component 토큰 | **있음** (색·고대비·반응형) |
| Component | 코드 | 해당 컴포넌트 내부 | 없음 (Semantic이 대신 바뀜) |

**KRDS 예외 규칙 그대로 적용**: 레이아웃형 컴포넌트(`Header`, 푸터)와 외부 라이브러리 컴포넌트(캐러셀 등)는 Component 토큰 없이 Semantic 토큰을 직접 쓴다.

---

## 3. 명명 규칙

### 3.1 공통

- 네임스페이스: **`hn`** (Hana 기반 스토어 시스템. 프로젝트 확정 시 변경 가능)
- 소문자 kebab-case, 큰 개념 → 작은 개념 순
- 숫자 스케일은 KRDS 방식 **0~100(밝음→어두움)**, 5 단위 세분 허용(`5`, `95`)
- 상태 접미사: `-hover` `-pressed` `-focus` `-disabled` `-selected`
- 강도 접미사: `-subtle` < (없음) < `-strong` < `-bold`

### 3.2 계층별 패턴

| 계층 | 패턴 | 예 |
|---|---|---|
| Primitive | `{namespace}-{category}-{palette/scale}-{step}` | `--hn-color-green-60`, `--hn-space-4`, `--hn-radius-3` |
| Semantic | `{namespace}-{category}-{property}-{variant}-{state}` | `--hn-color-text-primary`, `--hn-color-border-input-focus`, `--hn-space-inset-card` |
| Component | `{namespace}-{component}--{variant}-{property}-{state}` | `--hn-button--primary-background-hover`, `--hn-card--padding-x` |

- Component 토큰은 KRDS처럼 **컴포넌트명 뒤 `--`** 로 속성과 구분한다.
- 속성명은 가능한 한 CSS 속성명을 따른다(`background`, `padding`, `border-radius`).
- 상하가 같으면 `-y`, 좌우가 같으면 `-x`.

---

## 4. Primitive 토큰

### 4.1 Color

**green — 브랜드 주색 (하나 그린)**

| 토큰 | 값 | 출처 | 흰 배경 대비 | 비고 |
|---|---|---|---|---|
| `green-5` | `#f5fbfa` | 추출 | — | 아주 옅은 섹션 배경 |
| `green-10` | `#e5f4f1` | 파생 | — | 선택 배경 |
| `green-20` | `#bfe5dd` | 파생 | — | |
| `green-30` | `#80cbbc` | 파생 | — | |
| `green-40` | `#16a087` | 추출 | 3.27 | 장식·일러스트 |
| `green-50` | `#009178` | 추출 | 3.95 | **브랜드 기준색** — 로고, 대형 그래픽, 18.66px bold 이상 텍스트만 |
| `green-60` | `#007a65` | 파생 | 5.29 | **텍스트·버튼 기준** |
| `green-70` | `#006b59` | 파생 | 6.47 | hover |
| `green-80` | `#004e42` | 추출 | 9.68 | pressed, 진한 헤딩 |
| `green-90` | `#003129` | 파생 | — | |

**red — 브랜드 보조색 (하나 레드)**

| 토큰 | 값 | 출처 | 흰 배경 대비 | 비고 |
|---|---|---|---|---|
| `red-5` | `#fdeef2` | 파생 | — | |
| `red-10` | `#fbd5df` | 파생 | — | |
| `red-50` | `#ed1651` | 추출 | 4.34 | 포인트 장식, 배지 배경(대형 텍스트) |
| `red-60` | `#d1003f` | 파생 | 5.55 | 텍스트·오류 |
| `red-70` | `#a80033` | 파생 | — | hover/pressed |

**gray — 중립색**

| 토큰 | 값 | 출처 | 흰 배경 대비 | 용도 한계 |
|---|---|---|---|---|
| `gray-0` | `#ffffff` | 추출 | — | |
| `gray-5` | `#f8f8f8` | 추출 | — | |
| `gray-10` | `#f2f2f2` | 추출 | — | |
| `gray-15` | `#eeeeee` | 추출 | — | |
| `gray-20` | `#dddddd` | 추출 | 1.36 | 구분선만 (비텍스트 3:1 미달) |
| `gray-30` | `#cccccc` | 추출 | — | |
| `gray-40` | `#aaaaaa` | 추출 | — | |
| `gray-50` | `#888888` | 추출 | 3.54 | 입력 테두리·비활성 (텍스트 불가) |
| `gray-60` | `#767676` | 추출 | 4.54 | 텍스트 최저선 (캡션·플레이스홀더) |
| `gray-70` | `#666666` | 추출 | 5.74 | 보조 텍스트 |
| `gray-80` | `#444444` | 추출 | — | |
| `gray-90` | `#222222` | 추출 | 15.91 | 기본 텍스트 |
| `gray-100` | `#000000` | 추출 | 21 | 고대비 모드 |

**system — 상태색** (하나금융 CSS의 보조 색상에서 추출 후 텍스트용으로 진하게 파생)

| 토큰 | 값 | 출처 | 대비 |
|---|---|---|---|
| `blue-50` / `blue-60` | `#1092d4` / `#0b6fa3` | 추출 / 파생 | 3.45 / 5.50 |
| `orange-50` / `orange-60` | `#cc7800` / `#9a5a00` | 추출 / 파생 | 3.36 / 5.47 |
| `lime-50` / `lime-60` | `#429500` / `#2f6b00` | 추출 / 파생 | 3.80 / 6.51 |
| `alpha-black-30` | `rgba(0,0,0,.3)` | 추출 | dim·그림자 |
| `alpha-teal-35` | `rgba(177,201,201,.35)` | 추출 | 브랜드 그림자 |

### 4.2 Typography

| 토큰 | 값 | 근거 |
|---|---|---|
| `font-family-base` | `"Pretendard Variable", Pretendard, -apple-system, BlinkMacSystemFont, system-ui, "Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", sans-serif` | 추출 (하나금융 본문 서체) |
| `font-family-brand` | `hana` → 폴백 `font-family-base` | 추출 (전용 서체, **라이선스 확인 필요** — §10) |
| `font-weight-regular` | 400 | 추출 |
| `font-weight-semibold` | 600 | 추출 |
| `font-weight-bold` | 700 | 추출 (최빈) |

**font-size 스케일** (하나금융 빈도 상위 값 기준, 단위 px → rem 출력)

| 토큰 | px | rem | 하나금융 사용 빈도 |
|---|---|---|---|
| `font-size-12` | 12 | 0.75 | 파생 (최소 크기) |
| `font-size-14` | 14 | 0.875 | 높음 |
| `font-size-16` | 16 | 1 | **최빈** |
| `font-size-18` | 18 | 1.125 | 높음 |
| `font-size-20` | 20 | 1.25 | 높음 |
| `font-size-24` | 24 | 1.5 | 높음 |
| `font-size-30` | 30 | 1.875 | 중간 |
| `font-size-36` | 36 | 2.25 | 중간 |
| `font-size-40` | 40 | 2.5 | 중간 |
| `font-size-48` | 48 | 3 | 파생 (디스플레이) |

| 토큰 | 값 |
|---|---|
| `line-height-tight` | 1.3 |
| `line-height-normal` | 1.5 (추출 최빈) |
| `line-height-relaxed` | 1.6 (추출) |
| `letter-spacing-tight` | -0.02em (한글 헤딩용, 파생) |
| `letter-spacing-normal` | 0 |

### 4.3 Spacing (4px 기준)

| 토큰 | px | 하나금융 근거 |
|---|---|---|
| `space-0` | 0 | |
| `space-1` | 4 | |
| `space-2` | 8 | `padding:8px 16px` |
| `space-3` | 12 | |
| `space-4` | 16 | `padding:0 16px`, `1.6rem` |
| `space-5` | 20 | `padding:0 2rem` |
| `space-6` | 24 | `2.4rem` (카드 패딩) |
| `space-8` | 32 | `3.2rem` |
| `space-10` | 40 | `padding:40px` |
| `space-12` | 48 | `4.8rem` |
| `space-16` | 64 | 파생 (섹션 간격) |
| `space-20` | 80 | 파생 |

### 4.4 Radius

| 토큰 | 값 | 근거 |
|---|---|---|
| `radius-0` | 0 | |
| `radius-1` | 4px | 파생 |
| `radius-2` | 6px | 추출 (`.6rem`) |
| `radius-3` | 8px | 추출 (`.8rem`) |
| `radius-4` | 10px | **추출 최빈** (`10px`, `1rem`) |
| `radius-5` | 20px | 추출 |
| `radius-full` | 9999px | 추출 (`50%` 원형·필) |

### 4.5 Shadow

| 토큰 | 값 | 근거 |
|---|---|---|
| `shadow-1` | `0 2px 4px 0 rgba(0,0,0,.18)` | 추출 |
| `shadow-2` | `0 3px 6px 0 rgba(0,0,0,.2)` | 추출 |
| `shadow-3` | `0 7px 20px 0 hsla(0,0%,78%,.6)` | 추출 (카드 hover) |
| `shadow-brand` | `-3px 4px 20px 0 rgba(177,201,201,.35)` | 추출 (하나 특유의 청록 그림자) |
| `shadow-overlay` | `0 0 12px 0 rgba(0,0,0,.3)` | 추출 (레이어·팝업) |

### 4.6 Motion · Layout · 기타

| 토큰 | 값 | 근거 |
|---|---|---|
| `duration-fast` | 150ms | 파생 |
| `duration-normal` | 300ms | 추출 (`.3s` 최빈) |
| `duration-slow` | 400ms | 추출 (`.4s`) |
| `easing-standard` | `ease` | 추출 |
| `easing-decelerate` | `cubic-bezier(0,0,.38,.9)` | 추출 (아코디언) |
| `breakpoint-sm` | 640px | 추출 |
| `breakpoint-md` | 1024px | 추출 (최빈) |
| `breakpoint-lg` | 1280px | 추출 (컨테이너) |
| `container-max` | 1280px | 추출 |
| `z-index-header` / `-dropdown` / `-modal` / `-toast` | 100 / 200 / 300 / 400 | 파생 |
| `border-width-1` / `-2` | 1px / 2px | |

---

## 5. Semantic 토큰

### 5.1 Color

**text**

| 토큰 | 기본 모드 | 선명한 화면 | 용도 |
|---|---|---|---|
| `color-text-basic` | `gray-90` | `gray-0` | 본문 |
| `color-text-subtle` | `gray-70` | `gray-15` | 보조 설명 |
| `color-text-disabled` | `gray-60` | `gray-40` | 비활성·플레이스홀더 |
| `color-text-primary` | `green-60` | `#4fe0c6` (파생, 12.81:1) | 링크·강조 |
| `color-text-point` | `red-60` | `#ff6b8e` (파생, 7.75:1) | 할인·포인트 강조 |
| `color-text-danger` | `red-60` | `#ff6b8e` | 오류 메시지 |
| `color-text-inverse` | `gray-0` | `gray-100` | 진한 배경 위 |
| `color-text-price` | `gray-90` | `gray-0` | 가격 숫자 (프로젝트 특화) |

**surface (배경)**

| 토큰 | 기본 | 선명한 화면 |
|---|---|---|
| `color-surface-default` | `gray-0` | `gray-100` |
| `color-surface-subtle` | `gray-5` | `#111111` |
| `color-surface-brand-subtle` | `green-5` | `#111111` |
| `color-surface-raised` | `gray-0` (+`shadow-3`) | `gray-100` (+테두리 `gray-0`) |
| `color-surface-dim` | `alpha-black-30` | `rgba(0,0,0,.7)` |

**border**

| 토큰 | 기본 | 선명한 화면 | 비고 |
|---|---|---|---|
| `color-border-divider` | `gray-20` | `gray-40` | 장식용 구분선 |
| `color-border-input` | `gray-50` | `gray-0` | 3:1 비텍스트 대비 충족 |
| `color-border-input-focus` | `green-60` | `#4fe0c6` | |
| `color-border-danger` | `red-60` | `#ff6b8e` | |
| `color-border-focus-ring` | `green-60` | `#ffd400` (파생) | 키보드 포커스 링 |

**action (인터랙티브 배경)**

| 토큰 | 기본 | 선명한 화면 |
|---|---|---|
| `color-action-primary` | `green-60` | `#4fe0c6` |
| `color-action-primary-hover` | `green-70` | `#7ce9d5` |
| `color-action-primary-pressed` | `green-80` | `#a8f0e3` |
| `color-action-secondary` | `gray-0` (+테두리 `green-60`) | `gray-100` (+테두리 `gray-0`) |
| `color-action-secondary-hover` | `green-10` | `#333333` |
| `color-action-disabled` | `gray-15` | `#333333` |
| `color-action-on-primary` | `gray-0` | `gray-100` |

**status**

| 토큰 | 기본(텍스트/아이콘) | 기본(배경) |
|---|---|---|
| `color-status-info` / `-subtle` | `blue-60` | `#eaf5fb` (파생) |
| `color-status-success` / `-subtle` | `lime-60` | `#eef6e6` (파생) |
| `color-status-warning` / `-subtle` | `orange-60` | `#fbf3e6` (파생) |
| `color-status-danger` / `-subtle` | `red-60` | `red-5` |

**brand (장식 전용)**

| 토큰 | 값 | 규칙 |
|---|---|---|
| `color-brand-primary` | `green-50` | 로고·일러스트·대형 그래픽만. 텍스트·버튼 배경 금지 |
| `color-brand-point` | `red-50` | 동일 |

### 5.2 Typography (역할 토큰 = 크기·굵기·행간 묶음)

반응형 모드에서 크기만 바뀐다. 굵기·행간은 고정.

| 토큰 | large (≥1024px) | small (<1024px) | weight | line-height |
|---|---|---|---|---|
| `typo-display` | 48 | 36 | bold | tight |
| `typo-heading-1` | 40 | 30 | bold | tight |
| `typo-heading-2` | 30 | 24 | bold | tight |
| `typo-heading-3` | 24 | 20 | bold | tight |
| `typo-title` | 20 | 18 | semibold | normal |
| `typo-body-large` | 18 | 16 | regular | relaxed |
| `typo-body` | 16 | 16 | regular | normal |
| `typo-body-small` | 14 | 14 | regular | normal |
| `typo-label` | 16 | 14 | semibold | normal |
| `typo-caption` | 14 | 12 | regular | normal |
| `typo-price` | 20 | 18 | bold | tight (프로젝트 특화) |

### 5.3 Spacing · Radius · Elevation

| 토큰 | large | small | 용도 |
|---|---|---|---|
| `space-inset-card` | `space-6` (24) | `space-4` (16) | 카드 내부 패딩 |
| `space-inset-section` | `space-16` (64) | `space-10` (40) | 섹션 상하 |
| `space-gutter-page` | `space-10` (40) | `space-4` (16) | 페이지 좌우 여백 |
| `space-gap-grid` | `space-6` (24) | `space-4` (16) | 상품 그리드 간격 |
| `space-gap-stack` | `space-4` | `space-3` | 세로 나열 |
| `space-gap-inline` | `space-2` | `space-2` | 아이콘-텍스트 |

| 토큰 | 값 | 용도 |
|---|---|---|
| `radius-small` | `radius-2` (6) | 배지·태그 |
| `radius-medium` | `radius-4` (10) | **버튼·입력·카드** (하나 기본 형태) |
| `radius-large` | `radius-5` (20) | 모달·바텀시트 |
| `radius-pill` | `radius-full` | 칩·원형 아이콘 |
| `elevation-0` | none | 평면 |
| `elevation-1` | `shadow-1` | 고정 헤더 |
| `elevation-2` | `shadow-3` | 카드 hover |
| `elevation-brand` | `shadow-brand` | 브랜드 강조 카드 |
| `elevation-overlay` | `shadow-overlay` | 드롭다운·모달 |

선명한 화면 모드에서 `elevation-*`은 그림자 대신 `border-width-2` + `gray-0` 테두리로 바뀐다(그림자는 어두운 배경에서 구분되지 않음).

---

## 6. Component 토큰 (현재 프로젝트 기준 예시)

PRD 범위인 `ProductCard`, `Header`, 그리고 앞으로 필요할 공통 요소만 정의한다. `Header`는 레이아웃형이므로 Component 토큰 없이 Semantic 직접 사용.

**button**

| 토큰 | 참조 |
|---|---|
| `button--primary-background` / `-hover` / `-pressed` / `-disabled` | `color-action-primary` / `-hover` / `-pressed` / `color-action-disabled` |
| `button--primary-color` | `color-action-on-primary` |
| `button--secondary-background` | `color-action-secondary` |
| `button--secondary-background-hover` | `color-action-secondary-hover` |
| `button--secondary-color` | `color-text-primary` |
| `button--secondary-border-color` | `color-action-primary` |
| `button--border-radius` | `radius-medium` |
| `button--large-height` / `--medium-height` / `--small-height` | 56px / 48px / 40px (터치 타깃 ≥ 40px) |
| `button--large-padding-x` / `--medium-padding-x` / `--small-padding-x` | `space-6` / `space-5` / `space-4` |
| `button--typo` | `typo-label` |
| `button--transition` | `duration-normal` `easing-standard` |

**card (ProductCard)**

| 토큰 | 참조 |
|---|---|
| `card--background` | `color-surface-raised` |
| `card--border-color` | `color-border-divider` |
| `card--border-radius` | `radius-medium` |
| `card--padding-x` / `card--padding-y` | `space-inset-card` |
| `card--shadow` / `card--shadow-hover` | `elevation-0` / `elevation-2` |
| `card--image-border-radius` | `radius-medium` |
| `card--title-typo` | `typo-title` |
| `card--price-typo` / `card--price-color` | `typo-price` / `color-text-price` |
| `card--transition` | `duration-slow` `easing-standard` (하나: `box-shadow .4s ease`) |

**input** (향후 검색 등)

| 토큰 | 참조 |
|---|---|
| `input--background` | `color-surface-default` |
| `input--border-color` / `-focus` / `-danger` | `color-border-input` / `-focus` / `color-border-danger` |
| `input--border-radius` | `radius-medium` |
| `input--height` | 48px |
| `input--padding-x` | `space-4` |
| `input--placeholder-color` | `color-text-disabled` |

**badge**

| 토큰 | 참조 |
|---|---|
| `badge--point-background` / `-color` | `color-text-point` / `color-text-inverse` |
| `badge--neutral-background` / `-color` | `color-surface-subtle` / `color-text-subtle` |
| `badge--border-radius` | `radius-small` |
| `badge--padding-x` / `-padding-y` | `space-2` / `space-1` |

---

## 7. 모드 설계

KRDS의 세 축을 그대로 따른다. 다크 모드는 별도로 두지 않는다(KRDS와 동일).

| 모드 축 | 값 | 전환 방법 | 바뀌는 토큰 |
|---|---|---|---|
| **색상 모드** | `default` / `high-contrast`(선명한 화면) | `<html data-mode="high-contrast">` | Semantic `color-*`, `elevation-*` |
| **반응형** | `large` / `small` | `@media (max-width: 1023px)` = small | Semantic `typo-*` 크기, `space-inset-*`, `space-gutter-*`, `space-gap-grid` |
| **사용자 설정** | `prefers-reduced-motion` | 미디어 쿼리 | `duration-*` → 0ms |

- 선명한 화면 모드 값은 **모든 텍스트 쌍 7:1 이상**(WCAG AAA)을 목표로 한다. 위 표의 고대비 값은 검정 배경 기준 7.75~21:1.
- 전환 지점은 Semantic뿐이다. Component·Primitive는 모드별 값이 없다.

---

## 8. 구현 구조

빌드 도구(Style Dictionary 등) 없이 **CSS 파일 하나가 단일 출처**다. 토큰 수가 적고 소비처가 이 앱 하나뿐이라 JSON → CSS 변환 단계를 두지 않았다. Figma 연동 등 소비처가 늘어나면 그때 JSON 원본 + 빌드 단계를 도입한다.

```
src/app/tokens.css
  1. PRIMITIVE   :root                          --hn-color-green-60 …
  2. SEMANTIC    :root                          기본 모드 · large
                 @media (max-width: 1023px)     small (크기·간격만)
                 :root[data-mode="high-contrast"] 선명한 화면 (색·그림자만)
                 @media (prefers-reduced-motion) duration → 0
  3. COMPONENT   :root                          --hn-button--* --hn-card--* --hn-input--* --hn-badge--*
  4. TAILWIND 브리지  @theme inline            Tailwind 유틸 이름 → hn 토큰
  5. 호환 별칭   :root                          이전 토큰 이름 → hn 토큰 (deprecated, §12)
src/app/globals.css   body·포커스 링에 Semantic 토큰 적용
```

**컴포넌트에서 쓰는 법** — 이 코드베이스의 기존 관례대로 Tailwind 임의값 구문으로 참조한다.

| 용도 | 예 |
|---|---|
| 색 | `bg-(--hn-color-surface-default)` `text-(--hn-color-text-subtle)` `border-(--hn-color-border-input)` |
| 타이포 (font 단축표기) | `[font:var(--hn-typo-heading-2)]` `[font:var(--hn-card--price-typo)]` |
| 간격 | `p-(--hn-space-inset-card)` `gap-(--hn-space-gap-grid)` |
| 라운드·그림자 | `rounded-(--hn-radius-medium)` `shadow-(--hn-elevation-2)` |

**Tailwind 브리지 규칙**

- 기본 색 팔레트는 `--color-*: initial`로 껐다. `bg-red-500` 같은 클래스는 생성되지 않는다.
- 색 유틸(`bg-surface-default` 같은)은 만들지 않았다. 호환 별칭 `--color-text-primary`(본문색)와 새 Semantic `text-primary`(링크색)의 이름이 겹쳐 혼동되기 때문이다. 별칭을 걷어낸 뒤 다시 검토한다.
- 기존 화면이 쓰는 Tailwind 이름은 hn 토큰을 가리키게 연결했다.

| Tailwind | hn 토큰 |
|---|---|
| `rounded-xs` / `-sm` / `-md` / `-lg` | `radius-small` / `radius-medium` / `radius-medium` / `radius-large` (`-sm`은 기존 화면에서 버튼·입력에 쓰여 medium으로 연결) |
| `shadow-xs` / `-md` / `-lg` | `elevation-1` / `elevation-brand` / `elevation-2` |
| `text-2xs` / `-sm` / `-base` / `-md` / `-lg` / `-xl` / `-2xl` / `-3xl` / `-4xl` | `font-size-12` / `14` / `16` / `18` / `20` / `24` / `30` / `36` / `48` |
| `font-sans` | `font-family-base` |

---

## 9. 운영 규칙

| 규칙 | 내용 |
|---|---|
| 금지 | 컴포넌트 코드에 hex/px 직접 기입, Primitive 직접 참조, `color-brand-*`를 텍스트·버튼 배경에 사용 |
| 신규 토큰 | Semantic으로 표현 가능하면 Component 토큰을 만들지 않는다. 같은 값이 3곳 이상 반복될 때 Semantic 추가를 검토 |
| 값 변경 | Primitive 변경은 영향 범위 전체 확인 후. Semantic 매핑 변경은 대비 재검증 필수 |
| 대비 검증 | 텍스트 4.5:1(대형 3:1), 비텍스트(테두리·아이콘·포커스) 3:1, 고대비 모드 7:1 |
| 검사 자동화(권장) | 린트로 hex·임의 Tailwind 값(`bg-[#…]`) 사용 금지, 토큰 빌드 시 대비 검사 |
| 버전 | 토큰 파일은 semver. 토큰 이름 변경·삭제 = major |

---

## 10. 하나금융 원본 대비 주요 차이와 그 이유

| 항목 | 하나금융 원본 | 이 설계 | 이유 |
|---|---|---|---|
| 주색 사용 | `#009178`을 텍스트·버튼에 그대로 사용 | 텍스트·버튼은 `#007a65` | 원본은 흰 배경 대비 3.95:1로 WCAG AA 미달 |
| 포인트 레드 | `#ed1651` 텍스트 사용 | 텍스트는 `#d1003f` | 4.34:1 → 5.55:1 |
| 구분선 `#ddd`를 입력 테두리로 사용 | 입력 테두리는 `#888` | 비텍스트 대비 3:1 확보 |
| 루트 글꼴 | `html{font-size:10px}` | 16px 유지, rem 출력 | 사용자 글꼴 확대 설정 존중 |
| 고대비 모드 | 없음 | KRDS 선명한 화면 모드 추가 | KRDS 기준 |
| 값 혼용 | px와 rem 혼용(`16px`, `1.6rem`) | 토큰 단일화 | 일관성 |

---

## 11. 확정된 결정

| 항목 | 결정 |
|---|---|
| 네임스페이스 | `hn` |
| 서체 | Pretendard만 사용 (하나 전용 서체 `hana`는 라이선스 미확인으로 제외) |
| 오류색 · 포인트색 | 둘 다 `red-60` 공유. 할인 배지와 오류를 구분할 필요가 생기면 분리 |
| 다크 모드 | 두지 않음 (KRDS와 동일). 이전 토큰의 `prefers-color-scheme: dark` 대응은 제거 |
| 기존 화면 | 수정하지 않고 호환 별칭으로 새 디자인 적용 (§12) |

---

## 12. 호환 별칭 (deprecated)

이전 토큰 체계(패스트캠퍼스 레드 기반)의 이름을 새 Semantic 토큰에 연결해 두었다. 기존 화면(Header, ProductCard, 상품 목록·상세, 로그인·회원가입, 404)은 코드 수정 없이 새 디자인으로 렌더링된다. **새 코드에서는 쓰지 않는다.** 화면을 `--hn-*`로 옮긴 뒤 `tokens.css` 5번 블록을 삭제한다.

| 이전 이름 | 연결된 hn 토큰 |
|---|---|
| `--color-bg-primary` / `-surface` / `-subtle` / `-brand` | `surface-default` / `surface-subtle` / `surface-brand-subtle` / `action-primary` |
| `--color-text-primary` / `-secondary` / `-tertiary` / `-inverse` | `text-basic` / `text-subtle` / `text-disabled` / `text-inverse` |
| `--color-text-brand` / `-on-brand` | `text-primary` / `action-on-primary` |
| `--color-border-default` / `-strong` / `-brand` / `-focus` | `border-divider` / `border-input` / `border-input-focus` / `border-focus-ring` |
| `--color-brand-primary` / `-secondary` / `--color-accent` | `text-primary` / `brand-point` / `text-point` |
| `--color-success` / `-warning` / `-danger` / `-info` | `status-*` |
| `--ring-width` / `--ring-offset` | `focus-ring-width` / `focus-ring-offset` |
| `--btn-primary-*` | `button--primary-*` |
| `--card-*` | `card--*` (`--card-shadow` → `elevation-brand`) |
| `--header-bg` / `--header-brand-text` | `surface-default` / `text-primary` |

**별칭으로 해결되지 않는 알려진 차이** (화면을 옮길 때 고친다)

- 로그인·회원가입 입력창 테두리가 `--color-border-default`(= 구분선 `#ddd`)를 써서 비텍스트 대비 3:1에 못 미친다. 이전 체계(`#d3d3d3`)에서도 같았다. `--hn-input--border-color`로 옮기면 해결된다.
- 상품 카드는 설계상 평상시 그림자가 없어야(`card--shadow` = `elevation-0`) 하지만, 기존 코드가 `shadow-md`를 써서 `elevation-brand`가 적용된다.
- `--hn-typo-*`의 반응형 크기는 기존 화면에 적용되지 않는다. 기존 화면은 Tailwind 크기 유틸(`text-2xl` 등)을 고정값으로 쓴다.
