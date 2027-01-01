// 수첩 옆 갈피와, 수첩 뒤로 흐리게 보이는 섬. 슬라이드를 넘기는 일은 ../_deck/deck.js가 합니다.
(() => {
  const stage = document.querySelector('.stage');
  const slides = [...stage.querySelectorAll(':scope > .slide')];
  const parts = slides.flatMap((s, i) => (s.dataset.part ? [{ at: i, name: s.dataset.part, sky: s.dataset.sky }] : []));
  const world = Object.assign(document.createElement('div'), { className: 'world' });
  world.setAttribute('aria-hidden', 'true');
  const tabs = Object.assign(document.createElement('nav'), { className: 'tabs' });
  tabs.setAttribute('aria-label', '부분으로 가기');
  parts.forEach((p) => {
    const sky = document.createElement('i');
    sky.style.backgroundImage = `url(img/sky-${p.sky}.jpg)`;
    world.append(sky);
    const b = Object.assign(document.createElement('button'), { type: 'button', textContent: p.name });
    b.dataset.go = String(p.at);
    tabs.append(b);
  });
  document.body.prepend(world);
  stage.append(tabs);
  const show = () => {
    const cur = slides.findIndex((s) => s.classList.contains('is-current'));
    const on = parts.findLastIndex((p) => p.at <= Math.max(0, cur));
    [...world.children].forEach((e, i) => e.classList.toggle('on', i === on));
    [...tabs.children].forEach((e, i) => e.setAttribute('aria-current', String(i === on)));
  };
  const fit = () => { tabs.hidden = (innerWidth - stage.clientWidth) / 2 < 84; };
  new MutationObserver(show).observe(stage, { subtree: true, attributes: true, attributeFilter: ['class'] });
  addEventListener('resize', fit);
  show();
  fit();
})();
