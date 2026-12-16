/* Short in-scene mini-games (20–40 s). JourneyGames.play(type, opts) → Promise<{win, score}>.
   Each game has its own themed board drawn with inline SVG, a friend who "hosts" it in the header,
   a 3-2-1 countdown, and a result card with stars (and confetti on a win). Pointer events only, so mouse
   and touch both work. A lost game can be retried once; "ข้าม" counts as a loss. */
(() => {
  'use strict';
  const sfx = (n, d) => window.JourneyAudio?.play(n, d);
  const ASSET_V = (/[?&]v=(\d+)/.exec(document.currentScript?.src || '') || [])[1] || '';
  const h = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const svg = markup => { const t = document.createElement('template'); t.innerHTML = markup.trim(); return t.content.firstElementChild; };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // Who hosts each game, and what they say while you play.
  const HOSTS = {
    repair: {who: 'jet', face: 'jet-smile', color: '#8fc1ff', say: 'ลากชิ้นที่ใช้ได้ไปใส่ในช่องบนรถ ระวังของพังนะ!'},
    flick: {who: 'nut', face: 'nut-smirk', color: '#ffd27a', say: 'กดดีดตอนเข็มอยู่ในช่องเขียว ชนะฉัน 2 ใน 3 ตาสิ!'},
    relay: {who: 'ying', face: 'ying-smile', color: '#ffad7a', say: 'ตะโกนส่งไม้ตอนฉันวิ่งเข้าเขตเหลือง ต้องได้ 2 ใน 3 รอบ'},
    quiz: {who: 'prapha', face: 'prapha-neutral', color: '#9fe0b8', say: 'ตอบถูก 3 ใน 4 ข้อ ข้อละ 7 วินาที ห้ามโกง'},
    umbrella: {who: 'jet', face: 'jet-think', color: '#8fc1ff', say: 'แตะจุดสนิมให้ทันก่อนมันจาง หยอดให้ได้ 4 จาก 5 จุด'},
  };

  // ---------- Art ----------
  const ART = {
    axle: '<svg viewBox="0 0 80 40"><rect x="6" y="17" width="68" height="6" rx="3" fill="#c9d2dc"/><rect x="6" y="17" width="68" height="2" rx="1" fill="#fff" opacity=".6"/><circle cx="8" cy="20" r="6" fill="#8a96a3"/><circle cx="72" cy="20" r="6" fill="#8a96a3"/></svg>',
    bentAxle: '<svg viewBox="0 0 80 40"><path d="M8 26 L38 26 L46 14 L72 14" stroke="#9aa4ae" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="8" cy="26" r="6" fill="#77818c"/><circle cx="72" cy="14" r="6" fill="#77818c"/></svg>',
    wheel: '<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="26" fill="#e2463f"/><circle cx="30" cy="30" r="26" fill="none" stroke="#a52a24" stroke-width="4" stroke-dasharray="4 3"/><circle cx="30" cy="30" r="15" fill="#f6f1ea"/><text x="30" y="35" font-size="13" text-anchor="middle" fill="#c4362f" font-weight="700">น้ำปลา</text><circle cx="30" cy="30" r="3" fill="#333"/></svg>',
    weight: '<svg viewBox="0 0 60 60"><circle cx="18" cy="16" r="9" fill="#f2b8c6"/><circle cx="42" cy="16" r="9" fill="#f2b8c6"/><rect x="10" y="16" width="40" height="34" rx="14" fill="#f6c9d4"/><circle cx="23" cy="30" r="3" fill="#3a2a30"/><circle cx="37" cy="30" r="3" fill="#3a2a30"/><ellipse cx="30" cy="38" rx="5" ry="3.5" fill="#d98aa0"/></svg>',
    spring: '<svg viewBox="0 0 80 40"><path d="M6 20 q6 -14 12 0 t12 0 t12 0" stroke="#b9c2cb" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M50 22 l8 -6 M54 26 l10 -2" stroke="#b9c2cb" stroke-width="4" stroke-linecap="round"/><path d="M44 12 l4 6 -4 4 4 6" stroke="#f06a6a" stroke-width="2" fill="none"/></svg>',
    car: '<svg viewBox="0 0 420 170" class="rp-art"><defs><linearGradient id="rpb" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#e06a58"/><stop offset="1" stop-color="#a63a30"/></linearGradient></defs><path d="M40 112 Q40 70 90 64 L150 30 Q170 20 200 20 L280 20 Q310 22 330 50 L360 64 Q392 70 392 112 Z" fill="url(#rpb)"/><path d="M165 38 L200 30 L272 30 Q294 32 308 52 L165 56 Z" fill="#bfe3f5" opacity=".85"/><rect x="60" y="88" width="320" height="6" rx="3" fill="#ffffff" opacity=".25"/><circle cx="356" cy="82" r="7" fill="#ffe08a"/><g transform="translate(318 118)"><circle r="34" fill="#2b2b33"/><circle r="22" fill="#e2463f"/><circle r="22" fill="none" stroke="#a52a24" stroke-width="3" stroke-dasharray="4 3"/><circle r="12" fill="#f6f1ea"/><circle r="3" fill="#333"/></g><text x="210" y="100" font-size="20" text-anchor="middle" fill="#ffffffcc" font-weight="700">JET-01</text></svg>',
    sticker: c => `<svg viewBox="0 0 60 60"><rect x="4" y="4" width="52" height="52" rx="12" fill="${c}" stroke="#fff" stroke-width="4"/><path d="M16 40 q4 -16 18 -16 q10 0 12 8 l-6 2 q-2 -4 -6 -4 q-8 0 -10 10 z" fill="#2c6b3f"/><circle cx="40" cy="28" r="2" fill="#fff"/><path d="M20 24 l3 -6 3 6 M28 20 l3 -6 3 6" fill="#2c6b3f"/></svg>`,
    runner: '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#ffad7a" stroke="#fff" stroke-width="3"/><path d="M12 16 q4 -8 16 0" fill="#3b2a20"/><circle cx="15" cy="21" r="2" fill="#2a1a10"/><circle cx="25" cy="21" r="2" fill="#2a1a10"/><path d="M15 27 q5 4 10 0" stroke="#7a3a1a" stroke-width="2" fill="none"/></svg>',
    umbrella: '<svg viewBox="0 0 440 260" class="um-art"><defs><linearGradient id="umg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#7fb8ee"/><stop offset="1" stop-color="#3f7fc4"/></linearGradient></defs><g class="um-canopy"><path d="M20 150 Q220 -40 420 150 Q395 135 370 150 Q345 135 320 150 Q295 135 270 150 Q245 135 220 150 Q195 135 170 150 Q145 135 120 150 Q95 135 70 150 Q45 135 20 150 Z" fill="url(#umg)"/><g stroke="#2f69a8" stroke-width="2" opacity=".7"><path d="M220 40 L70 150"/><path d="M220 40 L120 150"/><path d="M220 40 L170 150"/><path d="M220 40 L220 150"/><path d="M220 40 L270 150"/><path d="M220 40 L320 150"/><path d="M220 40 L370 150"/></g><circle cx="220" cy="38" r="6" fill="#dfe8f2"/></g><path d="M220 150 L220 232 q0 16 -14 16 q-12 0 -12 -12" stroke="#e8eef4" stroke-width="7" fill="none" stroke-linecap="round"/></svg>',
  };
  // The repair game is reused for other objects; each variant keeps the three slots in the same places.
  ART.fan = '<svg viewBox="0 0 420 180" class="rp-art"><path d="M210 168 L120 120" stroke="#9aa4ae" stroke-width="10" stroke-linecap="round"/><rect x="150" y="150" width="120" height="22" rx="10" fill="#6e7882"/><circle cx="95" cy="118" r="52" fill="#cfe0ee" opacity=".35" stroke="#e8eef4" stroke-width="4"/><g stroke="#e8eef4" stroke-width="2" opacity=".6"><path d="M43 118 H147 M95 66 V170 M58 81 L132 155 M132 81 L58 155"/></g><rect x="320" y="40" width="80" height="70" rx="12" fill="#8a96a3"/><g fill="#5b6570"><circle cx="336" cy="56" r="5"/><circle cx="384" cy="56" r="5"/><circle cx="336" cy="94" r="5"/><circle cx="384" cy="94" r="5"/></g><text x="210" y="40" font-size="20" text-anchor="middle" fill="#ffffffaa" font-weight="700">พัดลมห้อง ป.4</text></svg>';
  ART.base = '<svg viewBox="0 0 80 40"><rect x="6" y="20" width="68" height="14" rx="6" fill="#7d8792"/><rect x="34" y="6" width="12" height="16" rx="3" fill="#9aa4ae"/></svg>';
  ART.rustBase = '<svg viewBox="0 0 80 40"><rect x="6" y="20" width="68" height="14" rx="6" fill="#8a5a3a"/><circle cx="22" cy="27" r="4" fill="#c4743a"/><circle cx="50" cy="25" r="5" fill="#b8652e"/><path d="M60 18 l8 -8" stroke="#8a5a3a" stroke-width="4"/></svg>';
  ART.blade = '<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="6" fill="#e8eef4"/><g fill="#9cc8ee"><path d="M30 30 q-4 -24 8 -26 q6 14 -8 26z"/><path d="M30 30 q22 -6 26 6 q-14 8 -26 -6z"/><path d="M30 30 q-2 24 -14 24 q-4 -16 14 -24z"/></g></svg>';
  ART.brokenBlade = '<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="6" fill="#e8eef4"/><g fill="#9cc8ee"><path d="M30 30 q-4 -24 8 -26 q6 14 -8 26z"/><path d="M30 30 q14 -2 18 4 l-6 2z"/></g><path d="M44 36 l8 8 M48 30 l10 2" stroke="#f06a6a" stroke-width="3"/></svg>';
  ART.bolts = '<svg viewBox="0 0 60 60"><g fill="#c9d2dc" stroke="#7d8792" stroke-width="2"><circle cx="18" cy="18" r="8"/><circle cx="42" cy="18" r="8"/><circle cx="18" cy="42" r="8"/><circle cx="42" cy="42" r="8"/></g><g stroke="#7d8792" stroke-width="2"><path d="M14 18h8M38 18h8M14 42h8M38 42h8"/></g></svg>';
  ART.pipe = '<svg viewBox="0 0 420 180" class="rp-art"><rect x="62" y="20" width="66" height="110" rx="18" fill="#bfe3f5" opacity=".85"/><rect x="62" y="70" width="66" height="60" rx="14" fill="#7fb8ee" opacity=".8"/><rect x="80" y="10" width="30" height="14" rx="4" fill="#3f7fc4"/><path d="M95 130 Q95 160 160 160 L260 160 Q330 160 330 110 L330 90" stroke="#4caf72" stroke-width="12" fill="none" stroke-linecap="round"/><rect x="300" y="40" width="70" height="60" rx="10" fill="#e8eef4"/><path d="M335 100 v18" stroke="#9aa4ae" stroke-width="6"/><text x="230" y="30" font-size="18" text-anchor="middle" fill="#ffffffaa" font-weight="700">เครื่องกดน้ำของกลุ่ม</text></svg>';
  ART.hose = '<svg viewBox="0 0 80 40"><path d="M6 20 Q40 4 74 20" stroke="#4caf72" stroke-width="10" fill="none" stroke-linecap="round"/></svg>';
  ART.leakyHose = '<svg viewBox="0 0 80 40"><path d="M6 20 Q40 4 74 20" stroke="#4caf72" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="40" cy="22" r="3" fill="#7fb8ee"/><path d="M40 26 v8 M36 28 l-3 6 M44 28 l3 6" stroke="#7fb8ee" stroke-width="2"/></svg>';
  ART.straw = '<svg viewBox="0 0 60 60"><rect x="24" y="6" width="12" height="48" rx="6" fill="#f2b8c6"/><path d="M24 14h12M24 24h12M24 34h12M24 44h12" stroke="#e08aa0" stroke-width="2"/></svg>';
  ART.tape = '<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="22" fill="#d9d9d9"/><circle cx="30" cy="30" r="10" fill="#4a4f57"/><path d="M48 40 L58 52" stroke="#d9d9d9" stroke-width="8"/></svg>';
  ART.crackedCap = '<svg viewBox="0 0 60 60"><rect x="12" y="20" width="36" height="22" rx="5" fill="#3f7fc4"/><path d="M24 20 l6 10 -4 6 6 6" stroke="#f06a6a" stroke-width="3" fill="none"/></svg>';
  const REPAIR = {
    car: {art: 'car', slots: [['weight', 'ตัวถ่วงหน้า', 'rp-s3'], ['axle', 'เพลา', 'rp-s1'], ['wheel', 'ล้อ', 'rp-s2']],
      parts: [['axle', 'เพลาตรง', 'axle'], ['wheel', 'ล้อฝาขวด', 'wheel'], ['weight', 'ยางลบหมี', 'weight'], ['bad', 'สปริงหัก', 'spring'], ['bad', 'เพลางอ', 'bentAxle']],
      sound: 'toy', done: 'drive'},
    fan: {art: 'fan', slots: [['bolts', 'น็อตฐาน', 'rp-s3'], ['base', 'ขาตั้ง', 'rp-s1'], ['blade', 'ใบพัด', 'rp-s2']],
      parts: [['base', 'ขาตั้งใหม่', 'base'], ['blade', 'ใบพัดสามใบ', 'blade'], ['bolts', 'น็อตสี่ตัว', 'bolts'], ['bad', 'ฐานขึ้นสนิม', 'rustBase'], ['bad', 'ใบพัดหัก', 'brokenBlade']],
      sound: 'whoosh', done: 'spin'},
    pipe: {art: 'pipe', slots: [['tape', 'พันรอยต่อ', 'rp-s3'], ['hose', 'สายยาง', 'rp-s1'], ['straw', 'ข้อต่อ', 'rp-s2']],
      parts: [['hose', 'สายยางเส้นใหม่', 'hose'], ['straw', 'หลอดของป้า', 'straw'], ['tape', 'เทปพันท่อ', 'tape'], ['bad', 'สายยางรั่ว', 'leakyHose'], ['bad', 'ฝาขวดแตก', 'crackedCap']],
      sound: 'splash', done: 'spin'},
  };
  const STAR = '<svg viewBox="0 0 24 24"><path d="M12 2l2.9 6.9 7.1.6-5.4 4.7 1.7 7-6.3-3.9-6.3 3.9 1.7-7L2 9.5l7.1-.6z"/></svg>';

  function shell(type, title, seconds) {
    const host = HOSTS[type];
    const wrap = h('div', 'mg'), card = h('div', 'mg-card mg-' + type);
    card.style.setProperty('--host', host.color);
    const head = h('div', 'mg-head');
    const avatar = h('i', 'mg-avatar'); avatar.style.backgroundImage = `url("assets/faces/${host.face}.webp${ASSET_V && '?v=' + ASSET_V}")`;
    const titles = h('div', 'mg-titles'); titles.append(h('small', 'mg-kicker', 'มินิเกม'), h('b', 'mg-title', title));
    const timer = h('span', 'mg-timer'), bar = h('i', 'mg-timebar'); timer.append(bar);
    head.append(avatar, titles, timer);
    const bubble = h('p', 'mg-bubble', host.say);
    const stage = h('div', 'mg-stage'), foot = h('div', 'mg-foot');
    const status = h('span', 'mg-status'), skip = h('button', 'mg-skip', 'ข้ามมินิเกม'); skip.type = 'button';
    foot.append(status, skip); card.append(head, bubble, stage, foot); wrap.append(card);
    document.getElementById('app').append(wrap);
    requestAnimationFrame(() => wrap.classList.add('in'));
    let tId = null, resolveTimer;
    const time = new Promise(r => { resolveTimer = r; });
    const startTimer = () => {
      if (!seconds) return;
      timer.classList.add('on'); bar.style.animationDuration = seconds + 's'; bar.classList.add('run');
      tId = setTimeout(() => resolveTimer('timeout'), seconds * 1000);
    };
    const setStatus = (text, tone = '') => { status.textContent = text; status.className = 'mg-status ' + tone; status.classList.remove('bump'); void status.offsetWidth; status.classList.add('bump'); };
    const close = () => { clearTimeout(tId); wrap.classList.remove('in'); setTimeout(() => wrap.remove(), 300); };
    return {wrap, card, stage, setStatus, skip, time, startTimer, close};
  }
  async function countdown(ui) {
    const c = h('div', 'mg-count'); ui.stage.append(c);
    for (const n of ['3', '2', '1', 'เริ่ม!']) { c.textContent = n; c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); sfx(n === 'เริ่ม!' ? 'chime' : 'tick'); await wait(520); }
    c.remove();
  }
  function confetti(card) {
    const box = h('div', 'mg-confetti');
    const colors = ['#f3d38b', '#9fe0b8', '#ffb3c8', '#8fc1ff', '#ffad7a', '#fff'];
    for (let i = 0; i < 46; i++) {
      const p = h('i'); p.style.left = 50 + (Math.random() - .5) * 20 + '%';
      p.style.setProperty('--dx', (Math.random() - .5) * 520 + 'px'); p.style.setProperty('--dy', -(140 + Math.random() * 260) + 'px');
      p.style.setProperty('--r', Math.random() * 720 - 360 + 'deg'); p.style.background = colors[i % colors.length];
      p.style.animationDelay = Math.random() * .15 + 's'; box.append(p);
    }
    card.append(box); setTimeout(() => box.remove(), 2200);
  }
  function result(ui, win, line, stars) {
    return new Promise(resolve => {
      const r = h('div', 'mg-result ' + (win ? 'win' : 'lose'));
      const st = h('div', 'mg-stars');
      for (let i = 0; i < 3; i++) { const s = h('i', i < stars ? 'on' : ''); s.innerHTML = STAR; s.style.animationDelay = .15 + i * .18 + 's'; st.append(s); }
      r.append(st, h('b', '', win ? 'สำเร็จ!' : 'ไม่ทันซะแล้ว'), h('p', '', line));
      const row = h('div', 'mg-result-row');
      const go = h('button', 'mg-btn primary', 'ไปต่อ'); go.type = 'button'; go.onclick = () => resolve('go');
      row.append(go);
      if (!win && !ui.retried) { const again = h('button', 'mg-btn', 'ลองอีกครั้ง'); again.type = 'button'; again.onclick = () => resolve('retry'); row.append(again); }
      r.append(row); ui.card.append(r);
      if (win) { confetti(ui.card); sfx('memory'); sfx('cheer', .2); } else sfx('sadnote');
    });
  }

  // ---------- 1. Repair Jet's toy car ----------
  async function repair(ui) {
    const kind = REPAIR[ui.variant] || REPAIR.car;
    const board = h('div', 'rp-board'), car = h('div', 'rp-car');
    car.append(svg(ART[kind.art]));
    const slots = kind.slots;
    for (const [id, label, cls] of slots) { const s = h('div', 'rp-slot ' + cls); s.dataset.need = id; s.append(h('small', '', label)); car.append(s); }
    const tray = h('div', 'rp-tray');
    const parts = shuffle([...kind.parts]);
    for (const [id, label, art] of parts) { const p = h('div', 'rp-part'); p.dataset.id = id; p.append(svg(ART[art]), h('small', '', label)); tray.append(p); }
    board.append(car, tray); ui.stage.append(board);
    await countdown(ui); ui.startTimer();
    let placed = 0, mistakes = 0;
    const done = new Promise(resolve => {
      tray.querySelectorAll('.rp-part').forEach(p => {
        p.onpointerdown = e => {
          e.preventDefault(); try { p.setPointerCapture(e.pointerId); } catch (_) {}
          p.classList.add('drag'); sfx('tick');
          const r0 = p.getBoundingClientRect(), dx = e.clientX - r0.left, dy = e.clientY - r0.top;
          const move = ev => { p.style.position = 'fixed'; p.style.left = ev.clientX - dx + 'px'; p.style.top = ev.clientY - dy + 'px'; p.style.width = r0.width + 'px'; };
          move(e);
          p.onpointermove = move;
          p.onpointerup = ev => {
            p.onpointermove = p.onpointerup = null; p.classList.remove('drag');
            const slot = [...car.querySelectorAll('.rp-slot:not(.ok)')].find(s => { const r = s.getBoundingClientRect(); return ev.clientX > r.left - 10 && ev.clientX < r.right + 10 && ev.clientY > r.top - 10 && ev.clientY < r.bottom + 10; });
            p.style.position = p.style.left = p.style.top = p.style.width = '';
            if (slot && slot.dataset.need === p.dataset.id) {
              slot.classList.add('ok'); slot.append(p); p.classList.add('in'); p.onpointerdown = null; sfx('thud'); placed++;
              ui.setStatus(`ใส่แล้ว ${placed}/3`, 'good');
              if (placed === 3) resolve(true);
            } else if (slot) { mistakes++; slot.classList.remove('shake'); void slot.offsetWidth; slot.classList.add('shake'); sfx('warn'); ui.setStatus(p.dataset.id === 'bad' ? 'ชิ้นนี้พังแล้ว ใช้ไม่ได้!' : 'ผิดช่อง ลองใหม่', 'bad'); }
          };
        };
      });
    });
    const out = await Promise.race([done, ui.time.then(() => false), new Promise(r => { ui.skip.onclick = () => r(false); })]);
    if (out) { sfx(kind.sound); car.classList.add(kind.done); await wait(1100); }
    return {win: !!out, score: placed, stars: out ? (mistakes === 0 ? 3 : mistakes < 3 ? 2 : 1) : (placed ? 1 : 0)};
  }

  // ---------- 2. Sticker flick with Nut ----------
  async function flick(ui) {
    const desk = h('div', 'fl-desk');
    const score = h('div', 'fl-score');
    const mine = h('div', 'fl-side you'), his = h('div', 'fl-side nut');
    mine.append(svg(ART.sticker('#8fc1ff')), h('b', '', '0'), h('small', '', 'คุณ'));
    his.append(svg(ART.sticker('#ffd27a')), h('b', '', '0'), h('small', '', 'นัท'));
    score.append(mine, h('span', 'fl-vs', 'VS'), his);
    const meter = h('div', 'fl-meter'), zone = h('i', 'fl-zone'), needle = h('i', 'fl-needle'); meter.append(zone, needle);
    const rounds = h('div', 'fl-rounds'); for (let i = 0; i < 3; i++) rounds.append(h('i'));
    const btn = h('button', 'mg-btn primary big', 'ดีด!'); btn.type = 'button';
    desk.append(score, meter, rounds, btn); ui.stage.append(desk);
    await countdown(ui);
    let me = 0, nut = 0, skipped = false;
    ui.skip.onclick = () => { skipped = true; btn.onclick?.(); };
    for (let round = 0; round < 3 && !skipped; round++) {
      const width = [26, 20, 14][round], left = 10 + Math.random() * (80 - width);
      zone.style.left = left + '%'; zone.style.width = width + '%';
      const speed = [1.15, 1.45, 1.8][round];
      let pos = 0, dir = 1, last = performance.now(), raf;
      const tick = now => { pos += dir * speed * (now - last) / 10; last = now; if (pos > 100) { pos = 100; dir = -1; } if (pos < 0) { pos = 0; dir = 1; } needle.style.left = pos + '%'; raf = requestAnimationFrame(tick); };
      raf = requestAnimationFrame(tick);
      await new Promise(r => { btn.onclick = r; });
      cancelAnimationFrame(raf);
      const hit = !skipped && pos >= left && pos <= left + width;
      const nutHit = Math.random() < [.55, .45, .35][round];
      if (hit) { me++; sfx('sparkle'); mine.classList.add('flash'); } else sfx('thud');
      if (nutHit) { nut++; his.classList.add('flash'); }
      meter.classList.add(hit ? 'hit' : 'miss');
      rounds.children[round].className = hit ? 'win' : 'lose';
      mine.querySelector('b').textContent = me; his.querySelector('b').textContent = nut;
      ui.setStatus((hit ? 'โดนเต็ม ๆ! ' : 'เลยเป้า... ') + (nutHit ? 'นัทก็ดีดโดน' : 'นัทพลาด'), hit ? 'good' : 'bad');
      await wait(900); meter.classList.remove('hit', 'miss'); mine.classList.remove('flash'); his.classList.remove('flash');
    }
    const win = !skipped && me >= 2 && me >= nut;
    return {win, score: me, stars: me};
  }

  // ---------- 3. Relay timing with Ying ----------
  async function relay(ui) {
    const field = h('div', 'rl-field');
    const track = h('div', 'rl-track'), zone = h('i', 'rl-zone'), runner = h('i', 'rl-runner');
    runner.append(svg(ART.runner)); zone.append(h('small', '', 'เขตส่งไม้'));
    track.append(h('i', 'rl-lane'), zone, runner, h('i', 'rl-finish'));
    const legs = h('div', 'fl-rounds'); for (let i = 0; i < 3; i++) legs.append(h('i'));
    const btn = h('button', 'mg-btn primary big', 'ส่งไม้!'); btn.type = 'button';
    field.append(track, legs, btn); ui.stage.append(field);
    await countdown(ui);
    let ok = 0, skipped = false;
    ui.skip.onclick = () => { skipped = true; btn.onclick?.(); };
    for (let leg = 0; leg < 3 && !skipped; leg++) {
      const start = 62 + Math.random() * 18, width = [14, 11, 8][leg];
      zone.style.left = start + '%'; zone.style.width = width + '%';
      runner.style.left = '0%'; runner.classList.add('running');
      const dur = [2300, 1800, 1400][leg];
      let t0 = performance.now(), pos = 0, raf, pressed = false;
      sfx('run');
      const out = await new Promise(r => {
        const tick = now => { pos = (now - t0) / dur * 100; runner.style.left = Math.min(pos, 100) + '%'; if (pos >= 100) return r(false); raf = requestAnimationFrame(tick); };
        raf = requestAnimationFrame(tick);
        btn.onclick = () => { if (pressed) return; pressed = true; cancelAnimationFrame(raf); r(!skipped && pos >= start && pos <= start + width); };
      });
      runner.classList.remove('running');
      legs.children[leg].className = out ? 'win' : 'lose';
      if (out) { ok++; sfx('clap'); track.classList.add('hit'); ui.setStatus('ส่งไม้สวย!', 'good'); }
      else { sfx('warn'); track.classList.add('miss'); ui.setStatus(pos < start ? 'เร็วไป!' : 'ช้าไป!', 'bad'); }
      await wait(900); track.classList.remove('hit', 'miss');
    }
    return {win: !skipped && ok >= 2, score: ok, stars: ok};
  }

  // ---------- 4. Quiz with Prapha ----------
  const QUIZ = [
    ['ถ้าแบ่งขนม 3/4 ชิ้นให้ 3 คน คนละเท่าไร', ['1/4 ชิ้น', '1/3 ชิ้น', '3/4 ชิ้น'], 0],
    ['พืชใช้อะไรสร้างอาหาร', ['แสงแดด', 'เสียงเพลง', 'ลม'], 0],
    ['น้ำเดือดที่กี่องศาเซลเซียส', ['100', '50', '212'], 0],
    ['7 × 8 เท่ากับเท่าไร', ['56', '54', '64'], 0],
    ['ดาวเคราะห์ที่ใหญ่ที่สุดในระบบสุริยะ', ['ดาวพฤหัสบดี', 'ดาวอังคาร', 'โลก'], 0],
    ['ถ่านไฟฉายเปลี่ยนพลังงานเคมีเป็นพลังงานอะไร', ['ไฟฟ้า', 'เสียง', 'แสงจันทร์'], 0],
    ['รถพลังลมวิ่งได้ไกลขึ้นเมื่อ', ['ใบเรือรับลมได้มากขึ้น', 'ล้อหนักขึ้น', 'ทาสีสวยขึ้น'], 0],
  ];
  async function quiz(ui) {
    const paper = h('div', 'qz-paper');
    const top = h('div', 'qz-top'), num = h('b', 'qz-num'), dots = h('div', 'qz-dots');
    for (let i = 0; i < 4; i++) dots.append(h('i'));
    top.append(num, dots);
    const bar = h('div', 'qz-bar'), fill = h('i'); bar.append(fill);
    const q = h('p', 'qz-q'), opts = h('div', 'qz-opts');
    paper.append(top, bar, q, opts); ui.stage.append(paper);
    await countdown(ui);
    let right = 0, skipped = false;
    ui.skip.onclick = () => { skipped = true; opts.querySelector('button')?.click(); };
    const set = shuffle([...QUIZ]).slice(0, 4);
    for (let k = 0; k < set.length; k++) {
      if (skipped) break;
      const [text, answers, correct] = set[k];
      num.textContent = `ข้อ ${k + 1}`;
      q.textContent = text; opts.replaceChildren();
      q.classList.remove('in'); void q.offsetWidth; q.classList.add('in');
      fill.classList.remove('run'); void fill.offsetWidth; fill.classList.add('run');
      const order = shuffle(answers.map((a, i) => [a, i]));
      const picked = await new Promise(r => {
        const tm = setTimeout(() => r(-1), 7000);
        order.forEach(([a, i], j) => { const b = h('button', 'qz-note', a); b.type = 'button'; b.style.setProperty('--i', j); b.onclick = () => { clearTimeout(tm); r(i); }; opts.append(b); });
      });
      const good = !skipped && picked === correct;
      if (good) { right++; sfx('chime'); } else sfx('warn');
      dots.children[k].className = good ? 'win' : 'lose';
      [...opts.children].forEach((b, j) => { if (order[j][1] === correct) b.classList.add('ok'); else if (order[j][1] === picked) b.classList.add('bad'); b.disabled = true; });
      ui.setStatus(good ? 'ถูกต้อง!' : picked === -1 ? 'หมดเวลา!' : 'ผิดจ้า', good ? 'good' : 'bad');
      await wait(900);
    }
    return {win: !skipped && right >= 3, score: right, stars: right >= 4 ? 3 : right === 3 ? 2 : right ? 1 : 0};
  }

  // ---------- 5. Oil the blue umbrella ----------
  async function umbrella(ui) {
    const um = h('div', 'um'); um.append(svg(ART.umbrella));
    const can = h('i', 'um-can'); um.append(can);
    const count = h('div', 'fl-rounds um-count'); for (let i = 0; i < 5; i++) count.append(h('i'));
    ui.stage.append(um, count);
    await countdown(ui);
    let got = 0, skipped = false, k = 0;
    ui.skip.onclick = () => { skipped = true; };
    const spots = [[17, 52], [31, 33], [50, 22], [69, 33], [83, 52]];
    for (const [x, y] of shuffle(spots)) {
      if (skipped) break;
      const s = h('button', 'um-rust'); s.type = 'button'; s.style.left = x + '%'; s.style.top = y + '%';
      um.append(s);
      const hit = await new Promise(r => { const tm = setTimeout(() => r(false), 1500); s.onpointerdown = () => { clearTimeout(tm); r(true); }; });
      if (hit) {
        got++; s.classList.add('oiled'); sfx('drip');
        can.style.left = x + '%'; can.style.top = y + '%'; can.classList.remove('pour'); void can.offsetWidth; can.classList.add('pour');
        ui.setStatus(`หยอดแล้ว ${got} จุด`, 'good');
      } else { s.classList.add('gone'); sfx('tick'); ui.setStatus('ไม่ทันจุดนั้น!', 'bad'); }
      count.children[k++].className = hit ? 'win' : 'lose';
      await wait(420); s.remove();
    }
    const win = !skipped && got >= 4;
    if (win) { um.classList.add('open'); sfx('umbrella'); await wait(900); }
    return {win, score: got, stars: got >= 5 ? 3 : got === 4 ? 2 : got >= 2 ? 1 : 0};
  }

  const GAMES = {repair: [repair, 30], flick: [flick, 0], relay: [relay, 0], quiz: [quiz, 0], umbrella: [umbrella, 0]};
  async function play(type, {title = 'มินิเกม', winLine = '', loseLine = '', variant = '', say = '', practice = 0, tip = ''} = {}) {
    const [game, base] = GAMES[type];
    const seconds = base ? Math.round(base * (1 + .15 * Math.min(3, practice))) : base;
    let retried = false, retries = practice >= 2 ? 2 : 1;
    for (;;) {
      const ui = shell(type, title, seconds);
      ui.retried = retried; ui.variant = variant; ui.practice = practice; ui.ease = 1 + .15 * Math.min(3, practice);
      if (say) ui.card.querySelector('.mg-bubble').textContent = say;
      if (practice && tip) { const t = h('p', 'mg-tip', `ฝึกมาแล้ว ${practice} ครั้ง · ${tip}`); ui.card.querySelector('.mg-bubble').after(t); }
      const res = await game(ui);
      const next = await result(ui, res.win, res.win ? winLine : loseLine, res.stars);
      ui.close();
      if (next === 'retry') { retries--; retried = retries <= 0; await wait(320); continue; }
      return res;
    }
  }
  // Other files add game types through register(); the helpers keep their look consistent.
  const register = (type, fn, seconds, host) => { GAMES[type] = [fn, seconds]; HOSTS[type] = host; };
  window.JourneyGames = {play, register, get types() { return Object.keys(GAMES); },
    kit: {h, svg, wait, shuffle, sfx, countdown}};
})();
