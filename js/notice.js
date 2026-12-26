/* AMETHYST - the notice shown on entering (v1.1: what the update brought).
   "다시 보지 않기" is remembered in its own localStorage key, never in the save. Skipped in the
   codex-only viewer and until the tutorial is done. */
(() => {
  const KEY = 'amethyst_notice_v1_2';
  const NOTICE = {
    ver: 'v1.1',
    title: '업데이트 완료!',
    lead: '아메시스트 v1.1 업데이트가 적용되었습니다',
    items: [
      ['heart', '정령', '광물을 캐면 알이 나옵니다 · 둥지에 넣고 채굴해 부화시키면 정령이 따라다니며 도와줍니다 (31종)'],
      ['up', '정령 합성', '같은 정령을 모아 ★8까지 합성 · ★이 오를 때마다 모습이 바뀝니다'],
      ['lock', '봉인된 알 · 금단 정령', '희귀 정령을 ★8까지 합성하면 열립니다 · 여기서만 나오는 정령 8종'],
      ['shop', '크리스탈 상자', '상점 탭에 상자가 돌아왔습니다'],
    ],
  };
  let hidden = false; try { hidden = localStorage.getItem(KEY) === '1'; } catch (e) {}
  if (hidden || G.config.viewer) return;

  const el = document.createElement('div'); el.id = 'noticeModal'; el.hidden = true;
  document.body.appendChild(el);
  function open() {
    el.innerHTML = `<div class="scrim"></div>
      <div class="tcard bevel">
        <small class="nver">AMETHYST ${NOTICE.ver}</small>
        <h3>${NOTICE.title}</h3>
        <p>${NOTICE.lead}</p>
        <ul class="nlist">${NOTICE.items.map(([ic, b, s]) => `<li><i>${G.icon(ic, 16)}</i><span><b>${b}</b>${s ? `<small>${s}</small>` : ''}</span></li>`).join('')}</ul>
        <div class="nbtns"><button class="buy bevel small" data-nhide><span>다시 보지 않기</span></button><button class="buy bevel small ready" data-nclose><span>닫기</span></button></div>
      </div>`;
    el.hidden = false; requestAnimationFrame(() => el.classList.add('show'));
  }
  function close() { el.classList.remove('show'); setTimeout(() => { el.hidden = true; }, 320); }
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    G.audio.tab();
    if (b.dataset.nhide != null) { try { localStorage.setItem(KEY, '1'); } catch (er) {} close(); }
    else if (b.dataset.nclose != null) close();
  });
  // wait until the tutorial is over and nothing else is on screen
  const tryOpen = () => {
    if (!G.state || !G.state.tutorialDone || G.cutscenes.active) { setTimeout(tryOpen, 1500); return; }
    open();
  };
  setTimeout(tryOpen, 1200);
})();
