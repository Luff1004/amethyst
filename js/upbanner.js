/* AMETHYST - the update banner across the top of the main screen: one half for each new sky
   (js/data/weather.js oasis / worldfall). A tap opens what it brought. "배너 숨기기" is remembered in
   its own localStorage key, never in the save. */
(() => {
  const KEY = 'amethyst_upbanner_oasis_worldfall';
  const INFO = {
    oasis: { tag: '새 날씨', name: '오아시스', color: '#ffb86a', lead: '사막의 노을 아래에서만 나오는 광물 두 가지',
      items: [["DON'T LOOK BACK IN ANGER", '전용 광물 · 45초 컷신'], ['WONDERWALL', '전용 광물 · 45초 컷신'], ['확률 1 / 1,000,000', '행운과 상관없이 고정'], ['코인 x1.3', '모든 맵 · 5분 동안']] },
    worldfall: { tag: '새 날씨 · 새 보스', name: 'THE END OF THE WORLD', color: '#d88aff', lead: '「인커션」 - 다른 세계가 하늘에서 내려온다',
      items: [['THE END OF THE WORLD', '전용 광물 · 끝까지 봐야 하는 컷신'], ['보스 「일식의 관리자」', '컷신이 끝나면 바로 나타납니다'], ['확률 1 / 1,000,000', '행운과 상관없이 고정'], ['행운 x1.5', '모든 맵 · 4분 동안']] },
  };
  let hidden = false; try { hidden = localStorage.getItem(KEY) === '1'; } catch (e) {}
  const wrap = document.querySelector('#hud .wrap');
  if (hidden || G.config.viewer || !wrap) return;

  const bar = document.createElement('div'); bar.id = 'upBanner';
  bar.innerHTML = Object.keys(INFO).map(k => `<button class="ub ${k}" data-ub="${k}"><i></i><span><small>UPDATE · ${INFO[k].tag}</small><b>${INFO[k].name}</b></span></button>`).join('');
  wrap.insertBefore(bar, wrap.firstChild);
  const el = document.createElement('div'); el.id = 'upModal'; el.hidden = true; document.body.appendChild(el);
  const close = () => { el.classList.remove('show'); setTimeout(() => { el.hidden = true; }, 320); };
  bar.addEventListener('click', e => {
    const b = e.target.closest('[data-ub]'); if (!b) return;
    const n = INFO[b.dataset.ub]; G.audio.init(); G.audio.tab(); el.style.setProperty('--uc', n.color);
    el.innerHTML = `<div class="scrim"></div><div class="tcard bevel"><div class="ubart ${b.dataset.ub}"><i></i></div><small class="nver">UPDATE</small><h3>${n.name}</h3><p>${n.lead}</p>
      <ul class="nlist">${n.items.map(([t, s]) => `<li><span><b>${t}</b><small>${s}</small></span></li>`).join('')}</ul>
      <div class="nbtns"><button class="buy bevel small" data-uhide><span>배너 숨기기</span></button><button class="buy bevel small ready" data-uclose><span>닫기</span></button></div></div>`;
    el.hidden = false; void el.offsetWidth; el.classList.add('show');
  });
  el.addEventListener('click', e => {
    if (e.target.closest('[data-uhide]')) { try { localStorage.setItem(KEY, '1'); } catch (er) {} bar.remove(); }
    else if (!e.target.closest('[data-uclose]') && !e.target.classList.contains('scrim')) return;
    G.audio.tab(); close();
  });
})();
