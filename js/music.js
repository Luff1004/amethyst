/*
  Recorded music (everything else in the game is synthesized - js/core/audio.js).
  A cutscene with def.music plays that file from the top instead of its synth score; a theme with
  theme.music loops it quietly as background music while it's on (paused under other cutscenes).
  The file is routed through the game's own audio graph, so 음소거 / 전체 볼륨 / 컷신 소리 /
  백그라운드에서 소리 끄기 all apply to it like to every other sound.
*/
(() => {
  const tracks = {};                 // src -> { el, gain }
  let cutTrack = null;               // the track a cutscene is playing right now
  const BGM_LEVEL = 0.45;

  function track(src) {
    const core = G.audio.core();
    if (!core) return null;          // no audio context until the first tap
    let t = tracks[src];
    if (!t) {
      // the whole file is fetched into memory and played from a blob URL: then seeking (musicAt) works
      // on any server - a server without range requests would otherwise snap every seek back to 0:00
      const el = new Audio(); el.loop = true; el.preload = 'auto';
      const gain = core.ctx.createGain(); gain.gain.value = 0;
      core.ctx.createMediaElementSource(el).connect(gain); gain.connect(core.master);
      t = tracks[src] = { el, gain, ready: false };
      fetch(src).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => { el.src = URL.createObjectURL(b); el.load(); t.ready = true; }).catch(() => { t.missing = true; });
    }
    return t;
  }
  function fade(t, to, sec) {
    const c = G.audio.core(); if (!c) return;
    const now = c.ctx.currentTime;
    t.gain.gain.cancelScheduledValues(now); t.gain.gain.setValueAtTime(t.gain.gain.value, now);
    t.gain.gain.linearRampToValueAtTime(Math.max(0.0001, to), now + sec);
  }
  const cutLevel = () => (G.opt('cutVolume') == null ? 100 : G.opt('cutVolume')) / 100;
  const bgmSrc = () => { const th = G.activeTheme && G.activeTheme(); return th && th.music; };

  // a film with a recording: def.music (file), def.musicAt (seconds into it to start from). With a
  // blackout (def.pre) the song comes in the instant the picture does - on cut:go - not before.
  let waiting = null;
  function startScore(a) {
    const t = track(a.def.music); if (!t) return;
    t.el.loop = false; cutTrack = t;
    // a seek made before the file's metadata is in gets thrown away (it would play from 0:00) -
    // so seek only once the browser knows the file, then play
    const go = () => {
      if (cutTrack !== t) return;
      t.el.currentTime = (a.def.musicAt || 0) + (a.def.sync ? Math.max(0, a.time / 1000) + 0.04 : 0);   // a film cut to its song joins it where the film is by now
      t.el.play().catch(() => {});
      fade(t, cutLevel(), a.def.musicAt ? 0.05 : 0.6);
    };
    const wait = () => { if (cutTrack !== t) return; if (t.ready && t.el.readyState >= 1) go(); else setTimeout(wait, 40); };
    wait();
  }
  G.on('cut:start', a => {
    const src = a.def.music;
    for (const k in tracks) if (k !== src || !src) fade(tracks[k], 0, 0.4);   // any background music ducks out
    if (src && tracks[src]) fade(tracks[src], 0, 0.3);
    waiting = null;
    if (!src) return;
    G.audio.stopCut();               // this film has a real recording: silence its synth score
    if (a.pre > 0) { waiting = a; track(src); }   // creating the track starts fetching it, during the blackout
    else startScore(a);
  });
  G.on('cut:go', a => { if (waiting === a) { waiting = null; startScore(a); } });
  G.on('cut:end', () => {
    waiting = null;
    if (cutTrack) cutTrack.el.loop = true;
    if (cutTrack) { const t = cutTrack; cutTrack = null; fade(t, 0, 1.5); setTimeout(() => { if (t !== cutTrack && !(bgmSrc() && tracks[bgmSrc()] === t)) t.el.pause(); }, 1600); }
  });

  /* def.sync: the film is cut to the song's beat, so the two are kept together - after a skip, a slow
     download or a sleeping tab the song is put back where the film is. Past def.musicLen it fades out. */
  setInterval(() => {
    const a = G.cutscenes.active, t = cutTrack; if (!a || !t || !a.def.sync || a.frozen != null || a.time < 0 || !t.ready || t.el.readyState < 1) return;
    const at = a.time / 1000; if (at > a.def.musicLen) { if (!a.faded) { a.faded = true; fade(t, 0, 2.5); setTimeout(() => { if (cutTrack === t) t.el.pause(); }, 2600); } return; }
    const want = a.def.musicAt + at; if (Math.abs(t.el.currentTime - want) > 0.12) { t.el.currentTime = want; if (t.el.paused) t.el.play().catch(() => {}); }
  }, 400);

  /* The recordings of the synced films are not part of the public site. Where a file is missing the film gets a
     piece written for this game instead, played on the synth at the film's own tempo (def.bpm): pad, bass,
     bells and - between def.drums [from, to] - a beat. MIDI notes, one chord per bar. */
  const SCORE = {
    oasis: { ch: [[50, 57, 61, 64], [47, 54, 57, 64], [55, 62, 66, 69], [52, 59, 62, 69]], bell: [81, 78, 76, 73, 74, 76, 69, 71] },
    worldfall: { ch: [[49, 56, 59, 63], [45, 52, 59, 61], [42, 49, 56, 57], [44, 51, 54, 60]], bell: [80, 75, 73, 71, 68, 71, 72, 63] },
  };
  let beatAt = -1, beatOf = null;
  setInterval(() => {
    const a = G.cutscenes.active, t = cutTrack; if (!a || !t || !t.missing || !a.def.sync || !a.def.bpm || a.frozen != null || a.time < 0) return;
    const d = a.def, spb = 60 / d.bpm, T = a.time / 1000, S = SCORE[d.wx], tone = G.audio.tone, hz = n => 440 * 2 ** ((n - 69) / 12), lv = cutLevel();
    if (beatOf !== a) { beatOf = a; beatAt = Math.ceil(T / spb) - 1; }
    if (T / spb - beatAt > 2) beatAt = Math.floor(T / spb);
    while ((beatAt + 1) * spb < T + 0.25) {
      const n = ++beatAt, at = Math.max(0, n * spb - T), sec = n * spb; if (sec > d.musicLen - 3 || lv <= 0) continue;
      const quiet = d.hush && sec >= d.hush[0] && sec < d.hush[1]; if (quiet) continue;
      const bar = Math.floor(n / 4), c = S.ch[bar % 4], on = sec >= d.drums[0] && sec < d.drums[1], v = lv * (on ? 1 : 0.7);
      if (n % 4 === 0) c.forEach((m, i) => { tone({ f: hz(m), type: 'triangle', t: at, d: spb * 4.6, v: 0.06 * v, a: 0.35 }); tone({ f: hz(m + 12) * 1.003, type: 'sine', t: at, d: spb * 4.6, v: 0.03 * v, a: 0.6 }); });
      if (on || n % 4 === 0) tone({ f: hz(c[0] - 12), type: 'triangle', t: at, d: spb * 0.95, v: 0.16 * v, a: 0.01 });
      if ((n * 5 + bar) % 8 < 5) { const b = hz(S.bell[(n + bar * 3) % 8]); tone({ f: b, type: 'sine', t: at, d: 1.4, v: 0.06 * v }); tone({ f: b * 2.01, type: 'sine', t: at, d: 0.5, v: 0.018 * v }); }
      if (on) {
        if (n % 2 === 0) tone({ f: 130, f2: 42, type: 'sine', t: at, d: 0.26, v: 0.4 * v }); else G.audio.noise({ t: at, d: 0.17, v: 0.12 * v, f: 1900, q: 0.6 });
        for (const h of [0, 0.5]) G.audio.noise({ t: at + h * spb, d: 0.04, v: 0.035 * v, f: 8500, q: 1.5 });
      }
    }
  }, 60);
  const missing = src => !!(tracks[src] && tracks[src].missing);

  G.music = { tracks, missing };              // for inspection in the console

  // background music for the theme on screen (checked twice a second; cheap)
  setInterval(() => {
    if (G.config.viewer || cutTrack || G.cutscenes.active) return;
    const src = bgmSrc();
    for (const k in tracks) if (k !== src && !tracks[k].el.paused) { const t = tracks[k]; fade(t, 0, 0.8); setTimeout(() => { if (bgmSrc() !== k) t.el.pause(); }, 900); }
    if (!src) return;
    const t = track(src); if (!t || !t.ready) return;          // still downloading
    if (t.el.paused) { t.el.play().catch(() => {}); }
    fade(t, BGM_LEVEL, 1.2);
  }, 500);
})();
