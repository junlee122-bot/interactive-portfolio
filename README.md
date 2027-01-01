# 이승준 · Portfolio

AI 코딩 에이전트를 팀처럼 운용해 아이디어를 배포까지 끌고 가는 이승준(Seung Jun Lee)의 포트폴리오입니다.
당근의 오픈소스 디자인 시스템 [SEED Design](https://github.com/daangn/seed-design)으로 만들었습니다.

- Live: https://interactive-portfolio-gules.vercel.app

## Run locally

```bash
pnpm install
pnpm dev
```

## Build

```bash
pnpm build
```

## What's inside

- **Hero**: 실제 제품 스크린샷을 넘겨 보는 카드 스택과 공개 저장소 기준 요약 숫자
- **대표 작업**: 물비늘선, 범’s studio 2, moshi mosh! 2 등 11개 프로젝트 카드
- **전체 작업**: 분야별로 거를 수 있는 프로젝트 목록
- **프로젝트 다이얼로그**: 개요 / 만든 것 / 설계 / 한계 탭, 라이브·코드 링크
- **방식**: 문제 → 명세 → 검증 → 공개 단계와, 각 방식이 남아 있는 프로젝트로 바로 이동하는 근거 칩
- **주간 커밋 기록**: 공개 저장소 커밋을 주 단위로 모은 차트(툴팁, 방향키 이동, 표 보기)
- 자동/라이트/다크 색상 모드, `prefers-reduced-motion` 대응, 320px부터 반응형

## 마유라 한국어 현지화

2026.10.16–18에 진행한 번역·패치 개발·일본어 자료 조사를 종합한 사례입니다. 일본어 원문을 기준으로 말투와 고유명사를 다루고, 번역 전후·한글 깨짐 해결·미궁 검사·게임명 고증의 근거와 한계를 106쪽 포트폴리오에 기록했습니다.

- [상세 사례](public/case-studies/mayura/index.html) · [자료 기록](docs/mayura/)
- [포트폴리오 PDF](https://github.com/junlee122-bot/interactive-portfolio/releases/download/mayura-v1.3/Mayura-Portfolio.pdf)
- [한국어 패치 NAR 1.3](https://github.com/junlee122-bot/interactive-portfolio/releases/download/mayura-v1.3/Mayura-Korean-1.3-Final.nar)
- [전체 자료 ZIP](https://github.com/junlee122-bot/interactive-portfolio/releases/download/mayura-v1.3/Mayura-Portfolio.zip)

게임명 조사 항목은 1,397개입니다. 1.3에서는 115행에 걸친 131개 부분 교정을 적용했으며, 이 중 101개는 문장 경계 공백 교정입니다. 기본 네이티브 엔진 응답 3,236개, 변경 대상 265개, 미궁 278개 응답·262개 선택지 연결과 지선 37개를 검사했습니다. 검증 단위가 달라 이 수치를 하나의 테스트 수로 합산하지 않습니다.

게임명 후보 12개·미확인 2개와 미확인 대사 5개는 유지했습니다. 1.3의 SSP GUI 전체 검수와 신규 캡처는 완료하지 못했으며, SSP 캡처 7장은 기존 검수 기록입니다. 엔진 검증과 문헌 조사는 모든 게임의 전체 플레이 검증을 뜻하지 않습니다.

사용자는 일본어 원문 기준, 말투와 품질 기준, 조사·검수 범위를 정하고 반복 보완을 요청했습니다. Codex가 번역·자료 조사·패치 구현·자동 검증·포트폴리오 제작을 지원했습니다. 마유라 원작과 인용한 게임·잡지·이미지의 권리는 각 권리자에게 있습니다. 자료별 출처와 권리·크레딧 안내를 상세 사례와 함께 보존하며, 이 저장소의 공개가 원자료의 포괄적 재사용 허가를 뜻하지는 않습니다.

큰 PDF·NAR·전체 자료 ZIP은 Git 이력에 넣지 않고 `mayura-v1.3` GitHub Release에서 제공합니다. 웹 상세 사례와 가벼운 조사·검증 기록은 `public/case-studies/mayura/`와 `docs/mayura/`에서 관리합니다.

## 범타듀 밸리 1

친구 여덟 명(나 포함)만을 위한 브라우저 마을 게임의 1편(three.js 웹 버전)을 2026.09.10–12.27에 만든 과정을 정리한 사례입니다. 섬 게임과 카드 게임 회관에서 시작해 3D 마을과 구역 다섯 곳, 주민 29명, 서버가 판정하는 카드·보드게임 8종으로 키웠고, 12월에 Supabase에서 Cloudflare Durable Objects 상주 서버로 옮겼습니다. 12월 27일부터는 2편을 고도 엔진으로 새로 짓습니다.

- [상세 사례](public/case-studies/beomdew-valley/index.html) · [자료 기록](docs/beomdew-valley/)

main 커밋 689개(Claude 611 · Codex 37 · Jun 계정 41), 게임 코드 222,805줄, 테스트 파일 214개, 설계·점검 문서 56개를 근거로 썼습니다. 친구 움직임 보간은 30초 걷기 측정에서 멈춤을 82회에서 0회로 줄였으며, 이 개선은 아직 별도 브랜치에 있습니다. 친구 개인정보와 패러디 주민의 권리 때문에 플레이 주소, 코드 저장소, 친구 이름, 주민 이름과 그림은 싣지 않았습니다.

## 범타듀 밸리 2

같은 친구들의 마을을 고도 4.8에서 전부 3D로 새로 짓는 2편의 제작 과정입니다. 2026.12.25 웹과 고도로 같은 광장을 만들어 비교하고, 12.27 0시 48분에 고도로 정한 뒤 2027.01.02 새벽까지 섬과 친구 아홉 명, 이웃의 집과 하루, 네 철, 함께 접속하는 서버, 저절로 받는 새 판, 설계 문서 50장을 만들었습니다. 친구 둘이 진짜 인터넷에서 함께 해 보는 시험은 아직입니다. 진행 중인 작업이라 게임 저장소의 작업 브랜치에 있고 main에는 합치지 않았습니다.

- [상세 사례](public/case-studies/beomdew-valley-2/index.html) · [자료 기록](docs/beomdew-valley-2/)

작업 브랜치 커밋 226개(모두 Claude Code), 고도 스크립트 223개 파일 63,921줄(검사 포함), 셰이더 34개, 자동 검사 112가지 중 110가지 통과 기록을 근거로 썼습니다. 1편과 같은 기준으로 플레이 주소, 코드 저장소, 친구 이름, 패러디 주민 화면은 싣지 않았습니다.

## Content

- [최근 추가한 작업](https://interactive-portfolio-gules.vercel.app/?work=recent#index)은 2026년 11월과 12월에 진행한 22개 사례입니다. 화면이나 작업의 방향이 크게 바뀐 경우 별도 발표 자료를 두고 이전 작업과 연결했습니다.
- `src/data/projects.ts`에서 기존 프로젝트와 `src/data/recent.ts`의 새 프로젝트를 합칩니다. 공개한 작업 단위와 공개 저장소 수는 서로 다릅니다.
- 각 발표 자료는 `public/case-studies/<slug>/index.html`과 해당 폴더의 WebP 이미지로 구성됩니다. 공통 조작은 `_deck/deck.js`, 새 발표 자료의 모바일·인쇄 레이아웃은 `_deck/story.css`에서 관리합니다.
- 작업 중인 시안과 검증 범위, 다른 제작자의 기여는 각 자료 끝에서 확인할 수 있습니다. 개인 계정이나 대화가 필요한 사례는 가상 데이터나 도식으로 설명합니다.
- `src/data/profile.ts`: 프로필, 요약 숫자, 작업 방식
- `src/data/activity.ts`: 공개 저장소 `git log`에서 생성한 주간 커밋 수(AI 에이전트·협업자 커밋 포함)
- `public/work/`: 공개 배포 화면과 공개 저장소에 포함된 스크린샷

## Structure

- `seed-design/ui/`: `@seed-design/cli`로 추가한 SEED 스니펫 컴포넌트
- `src/sections/`: 페이지 섹션
- `src/components/`: 헤더, 카드, 다이얼로그 등
- `src/styles.css`: SEED 토큰(`--seed-*`) 위의 레이아웃 스타일
