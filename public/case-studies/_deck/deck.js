// 사례 발표 자료 공용 동작: ←/→·스페이스·PageUp/Down·Home/End, 주소의 #번호, 전체 보기(G), 밀어서 넘기기.
(() => {
  const stage = document.querySelector('.stage');
  if (!stage) return;
  const slides = [...stage.querySelectorAll(':scope > .slide')];
  const total = slides.length;
  const title = document.querySelector('meta[name="deck-title"]')?.content || document.title;
  const progress = Object.assign(document.createElement('div'), { className: 'deck-progress' });
  const top = document.createElement('div');
  top.className = 'deck-top';
  const back = document.querySelector('meta[name="deck-back"]')?.content;
  top.innerHTML = `<span class="title"></span><span class="tools">${back ? `<a href="${back}">포트폴리오로</a>` : ''}<button type="button" data-act="overview" aria-expanded="false">전체 보기</button><button type="button" data-act="print">PDF로 저장</button></span>`;
  top.querySelector('.title').textContent = title;
  const bar = document.createElement('nav');
  bar.className = 'deck-bar';
  bar.setAttribute('aria-label', '슬라이드 넘기기');
  bar.innerHTML = '<button type="button" data-act="prev" aria-label="이전 슬라이드">←</button><span class="count" aria-live="polite"></span><button type="button" data-act="next" aria-label="다음 슬라이드">→</button>';
  const ov = document.createElement('div');
  ov.className = 'overview';
  ov.setAttribute('role', 'dialog');
  ov.setAttribute('aria-label', '슬라이드 전체 보기');
  const list = document.createElement('ol');
  slides.forEach((s, i) => {
    const h = s.querySelector('h1,h2');
    const k = s.querySelector('.kicker');
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.go = String(i);
    b.innerHTML = '<span></span>';
    b.querySelector('span').textContent = `${i + 1}${k ? ' · ' + k.textContent : ''}`;
    b.append(h ? h.textContent : `슬라이드 ${i + 1}`);
    li.append(b);
    list.append(li);
  });
  ov.append(list);
  document.body.append(progress, top, bar, ov);
  let cur = 0;
  const go = (n, push = true) => {
    cur = Math.max(0, Math.min(total - 1, n));
    slides.forEach((s, i) => {
      s.classList.toggle('is-current', i === cur);
      s.setAttribute('aria-hidden', String(i !== cur));
      if (i === cur) s.scrollTop = 0;
    });
    bar.querySelector('.count').textContent = `${cur + 1} / ${total}`;
    progress.style.width = `${((cur + 1) / total) * 100}%`;
    list.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-current', String(i === cur)));
    if (push) history.replaceState(null, '', `#${cur + 1}`);
  };
  const openOv = (open) => {
    ov.classList.toggle('open', open);
    top.querySelector('[data-act=overview]').setAttribute('aria-expanded', String(open));
    if (open) list.querySelectorAll('button')[cur].focus();
  };
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-act],[data-go]');
    if (!t) return;
    if (t.dataset.go) { go(+t.dataset.go); openOv(false); return; }
    const a = t.dataset.act;
    if (a === 'prev') go(cur - 1);
    if (a === 'next') go(cur + 1);
    if (a === 'overview') openOv(!ov.classList.contains('open'));
    if (a === 'print') window.print();
  });
  document.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (ov.classList.contains('open')) {
      if (e.key === 'Escape' || e.key === 'g') {
        e.preventDefault();
        openOv(false);
        top.querySelector('[data-act=overview]').focus();
      }
      return;
    }
    if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); go(cur + 1); }
    else if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); go(cur - 1); }
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(total - 1);
    else if (e.key === 'g') openOv(true);
  });
  let sx = null;
  let sy = 0;
  stage.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; });
  stage.addEventListener('pointercancel', () => { sx = null; });
  stage.addEventListener('pointerup', (e) => {
    if (sx === null) return;
    const dx = e.clientX - sx; sx = null;
    if (Math.abs(dx) > Math.max(50, Math.abs(e.clientY - sy))) go(cur + (dx < 0 ? 1 : -1));
  });
  // 포트폴리오 안의 뷰어(iframe)에서 열리면 '포트폴리오로'와 Esc가 뷰어를 닫는다.
  if (window.self !== window.top) {
    document.documentElement.classList.add('embedded');
    const close = () => window.parent.postMessage('deck:close', window.location.origin);
    top.querySelector('a')?.addEventListener('click', (e) => { e.preventDefault(); close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !e.defaultPrevented && !ov.classList.contains('open')) close(); });
  }
  window.addEventListener('hashchange', () => go((parseInt(location.hash.slice(1), 10) || 1) - 1, false));
  go((parseInt(location.hash.slice(1), 10) || 1) - 1, false);
})();
