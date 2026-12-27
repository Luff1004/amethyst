/* AMETHYST - the notice shown on entering (v1.2: what the update brought).
   "다시 보지 않기" is remembered in its own localStorage key, never in the save. Skipped in the
   codex-only viewer and until the tutorial is done. */
(() => {
  const KEY = 'amethyst_notice_v1_3';
  const NOTICE = {
    ver: 'v1.2',
    title: '업데이트 완료!',
    lead: '아메시스트 v1.2 업데이트가 적용되었습니다',
    items: [
      ['map', '새 지도 2곳', '7번째 · 8번째 맵이 열렸습니다'],
      ['up', '별 압축', '6번째 맵부터 할 수 있는 새 콘텐츠'],
      ['sun', '새 날씨 · 오아시스, 인커션', '모든 맵에 나타나고, 그 날씨에서만 나오는 광물이 있습니다'],
      ['bolt', '새 보스 · 일식의 관리자', 'THE END OF THE WORLD가 끝나면 바로 나타납니다'],
      ['sound', '내 노래 파일', '설정 - 소리에서 가지고 있는 mp3를 넣으면 컷신에서 나옵니다 · 이 기기에만 저장'],
      ['moon', 'THE HEAVEN · NULL', '나타나는 방식이 바뀌고 더 드물어졌습니다 · CUBER는 사라졌습니다'],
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
