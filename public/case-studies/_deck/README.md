# 사례 발표 자료 공용 틀 (`_deck`)

포트폴리오 상세 사례를 16:9 슬라이드로 보여 주는 공용 CSS·JS입니다. `public/case-studies/<slug>/index.html`에서 아래처럼 씁니다.

```html
<meta name="deck-title" content="범타듀 밸리 1 · 제작 과정">
<meta name="deck-back" content="/#work">
<link rel="stylesheet" href="../_deck/deck.css">
<main class="deck"><div class="stage">
  <section class="slide cover">…</section>
  <section class="slide split">…</section>
</div></main>
<script src="../_deck/deck.js" defer></script>
```

- 조작: ←/→, 스페이스, PageUp/PageDown, Home/End, 밀어서 넘기기, `G` 전체 보기. 주소의 `#번호`로 특정 슬라이드를 엽니다.
- `PDF로 저장`은 브라우저 인쇄로 슬라이드 한 장을 16×9인치 한 쪽에 찍습니다.
- 글자 크기는 슬라이드 높이(`cqh`)에 맞춰 커지고 줄어듭니다.

## 슬라이드 종류

| 클래스 | 쓰임 |
| --- | --- |
| `cover` | 표지. `<img class="bg">` + `<div class="veil">` + `<div class="inner">` |
| `chapter` | 장 표지(진한 바탕) |
| `split` / `split wide-img` | 왼쪽 글, 오른쪽 화면(넓은 화면은 `wide-img`) |
| `compare` | 전·후 화면 두 장. 각 `figure`에 `<span class="tag before">전</span>` / `<span class="tag">후</span>` |
| `cols-2` / `cols-3` / `cols-4` | `.card` 여러 개 |
| `gallery` | 화면 여러 장 격자. `style="--cols:3;--rows:2"`로 열·행 수를 정하고, 전·후는 `compare`처럼 `.tag`를 붙임 |

공통 부품: `.kicker`(작은 머리말), `.lead`, `.body`(내용 칸), `.card`, `.stats`, `.steps`(타임라인 띠), `table`, `.src`(아래쪽 출처 줄).

## 포트폴리오 안에서 열기

포트폴리오 첫 화면의 발표 자료 뷰어는 덱을 `iframe`으로 엽니다. 이때 `deck.js`는 `html.embedded`를 붙이고, `포트폴리오로` 버튼과 `Esc`가 부모 창에 `deck:close` 메시지를 보내 뷰어를 닫습니다.
