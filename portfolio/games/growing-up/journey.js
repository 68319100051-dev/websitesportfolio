(() => {
  'use strict';
  const KEY = 'journey-to-growth-v1';
  // Asset version stamped by tools/bump.py on this script's URL; reused so regenerated faces are refetched.
  const ASSET_V = (/[?&]v=(\d+)/.exec(document.currentScript?.src || '') || [])[1] || '';
  const story = window.JOURNEY_STORY;
  const $ = id => document.getElementById(id);
  const el = {
    app: $('app'), backdrop: $('backdrop'), backdropNext: $('backdrop-next'), actor: $('actor'), cast: $('cast'),
    caption: $('scene-caption'), speaker: $('speaker'), mood: $('mood-indicator'), line: $('line-text'), next: $('next-btn'),
    dialogue: $('dialogue'), choices: $('choices'), choiceList: $('choice-list'), choiceHeading: $('choice-heading'),
    choiceHint: $('choice-hint'), chapter: $('chapter-label'), time: $('time-label'), slot: $('slot-label'), bonds: $('bond-bar'),
    start: $('start-panel'), roleMale: $('role-male'), roleFemale: $('role-female'), playerName: $('player-name'),
    continue: $('continue-btn'), modal: $('modal'), modalTitle: $('modal-title'), modalBody: $('modal-body'),
    map: $('school-map'), mapCards: $('map-cards'), mapEyebrow: $('map-eyebrow'), mapTitle: $('map-title'), mapHint: $('map-hint'),
    summary: $('day-summary'), skip: $('day-skip'), toasts: $('toasts'),
  };
  const scriptPromises = new Map();
  // Four parts of each played day; the evening happens at home.
  const SLOT_NAMES = ['เช้า', 'พักเที่ยง', 'หลังเลิกเรียน', 'ค่ำ'];
  const LAST_SLOT = SLOT_NAMES.length - 1;
  const SLOT_BG = ['classroom', 'playground', 'snack', 'home'];
  const BOND_KEYS = ['jet', 'mew', 'ying', 'nut', 'prapha'];
  const BOND_LEVELS = [0, 4, 9, 15, 22, 30];
  // Horizontal centre of each actor for 1, 2 or 3 people on stage.
  const SEATS = [['63%'], ['36%', '70%'], ['22%', '51%', '80%']];
  let state = null, selectedRole = 'male', renderToken = 0, reduceMotion = false, autoAdvance = false, autoTimer = null,
    textTimer = null, fullLine = '', textWriting = false, lastBackground = '', activeChoiceNode = null, bgTimer = null, choiceTimer = null;
  const ENDINGS_KEY = 'journey-endings';
  const seenEndings = () => { try { return JSON.parse(localStorage.getItem(ENDINGS_KEY)) || {}; } catch (_) { return {}; } };
  const castEls = new Map();
  const items = {toy: 'รถของเล่นที่เจ็ทดัดแปลง', photo: 'ภาพถ่ายวันกีฬาสี', flower: 'พวงกุญแจไม้รูปดอกไม้', roadnotes: 'บันทึกถนนหน้าโรงเรียน', umbrella: 'ร่มสีฟ้า', ring: 'แหวนของมิ้ว', sketch: 'สมุดวาดภาพของเฟิส', code: 'โปรแกรมดอกไม้', book: 'หนังสือวิทยาศาสตร์ปกเก่า', box: 'กล่องไม้ลายดอกไม้', pixelFlower: 'ไฟล์ดอกไม้สีฟ้า', groupPhoto: 'ภาพถ่ายหน้าโรงเรียน', ...(story.items || {})};

  const castName = who => story.cast?.[who]?.name || who;

  function initialState() {
    return {current: story.opening, role: selectedRole, name: (el.playerName.value.trim() || 'คุณ').slice(0, 18), day: 90, slot: 0, stamina: 3, energy: story.energy?.perDay || 4, requests: {}, gameWins: {},
      intellect: 0, suspicion: 0, bonds: {jet: 0, mew: 0, ying: 0, nut: 0, prapha: 0}, items: {}, flags: {}, seen: {}, seenScenes: {},
      dayLog: [], dayGain: {}, history: [], arc: 'ก่อนพายุ', customText: '', pendingGoto: null};
  }
  let storageWarning=false;
  function save() {
    try {localStorage.setItem(KEY,JSON.stringify(state));storageWarning=false;}
    catch {if(!storageWarning)toast('บันทึกอัตโนมัติไม่สำเร็จ โปรดตรวจพื้นที่เก็บข้อมูล','warn');storageWarning=true;}
  }
  function restoreState(v){
    return Object.assign({seenScenes:{},dayLog:[],dayGain:{},history:[],seen:{},flags:{},items:{},requests:{},gameWins:{},energy:story.energy?.perDay||4},v);
  }
  function saved() {
    try {
      const v = JSON.parse(localStorage.getItem(KEY));
      if (!v || !v.current || !v.bonds) return null;
      return restoreState(v);
    } catch (_) { return null; }
  }
  function loadScript(file) {
    if (scriptPromises.has(file)) return scriptPromises.get(file);
    const p = new Promise((resolve, reject) => { const s = document.createElement('script'); s.src = file; s.onload = resolve; s.onerror = () => reject(new Error(file)); document.head.append(s); });
    scriptPromises.set(file, p);
    return p;
  }
  function preload(urls) { for (const url of urls) { const i = new Image(); i.src = url; } }

  // ---------- Backdrop: cross-fade between places instead of a hard cut ----------
  async function sceneUrl(id) {
    const real = story.sceneAlias?.[id] || id;
    try { await loadScript('scene-' + real + '.js'); } catch (_) { return null; }
    return window.sceneImages?.[real] || null;
  }
  async function setBackground(id, token) {
    if (!id) return;
    const url = await sceneUrl(id);
    if (token !== renderToken) return;
    const value = url ? `url("${url}")` : id === 'home'
      ? 'radial-gradient(ellipse at 28% 30%,#ffcf8a66 0,#a8683a33 22%,transparent 46%),radial-gradient(ellipse at 80% 85%,#3a2a4a 0,transparent 60%),linear-gradient(160deg,#4a3326,#24181a 55%,#120c10)'
      : 'linear-gradient(135deg,#313244,#11121b)';
    if (el.backdrop.dataset.bg === id) return;
    el.backdrop.dataset.bg = id;
    clearTimeout(bgTimer);
    if (reduceMotion || !el.backdrop.style.backgroundImage) { el.backdrop.style.backgroundImage = value; return; }
    el.backdropNext.dataset.bg=id; el.backdropNext.style.backgroundImage = value;
    el.backdropNext.classList.remove('show'); void el.backdropNext.offsetWidth; el.backdropNext.classList.add('show');
    bgTimer = setTimeout(() => { el.backdrop.style.backgroundImage = value; el.backdropNext.classList.remove('show'); }, 720);
  }

  // ---------- Legacy single actor / ensemble (base64 sprite sheets used by older chapters) ----------
  async function setActor(id, pose, token) {
    if (!id) { el.actor.className = 'actor'; el.actor.style.backgroundImage = 'none'; return; }
    try {
      await loadScript('actor-' + id + '.js');
      if (token !== renderToken) return;
      const url = window.actorImages?.[id], sheet = id.endsWith('Sheet'), expressions = id.endsWith('Expressions');
      el.actor.className = 'actor' + (sheet ? ' sheet' : expressions ? ' expr' : '');
      el.actor.style.backgroundImage = url ? `url("${url}")` : 'none';
      if (sheet) { const col = (pose || 0) % 3, row = Math.floor((pose || 0) / 3); el.actor.style.backgroundPosition = `${col * 50}% ${row * 100}%`; }
      else if (expressions) { const col = (pose || 0) % 2, row = Math.floor((pose || 0) / 2); el.actor.style.backgroundPosition = `${col * 100}% ${row * 100}%`; }
      else el.actor.style.backgroundPosition = 'center bottom';
      requestAnimationFrame(() => el.actor.classList.add('visible'));
    } catch (_) { el.actor.className = 'actor'; }
  }
  async function setEnsemble(actors, token) {
    const wrap = $('ensemble');
    wrap.replaceChildren();
    el.app.classList.toggle('has-ensemble', Array.isArray(actors) && actors.length > 0);
    if (!actors?.length) return;
    el.actor.className = 'actor'; el.actor.style.backgroundImage = 'none';
    const cast = actors.slice(0, 3);
    await Promise.all(cast.map(x => loadScript('actor-' + x.id + '.js').catch(() => null)));
    if (token !== renderToken) return;
    cast.forEach((x, i) => {
      const d = document.createElement('div'), id = x.id, sheet = id.endsWith('Sheet'), expressions = id.endsWith('Expressions');
      d.className = 'ensemble-actor' + (sheet ? ' sheet' : expressions ? ' expr' : '') + (x.focus ? ' focus' : '');
      d.style.setProperty('--seat', String(i));
      d.style.backgroundImage = window.actorImages?.[id] ? `url("${window.actorImages[id]}")` : 'none';
      if (sheet) d.style.backgroundPosition = `${(x.pose || 0) % 3 * 50}% ${Math.floor((x.pose || 0) / 3) * 100}%`;
      else if (expressions) d.style.backgroundPosition = `${(x.pose || 0) % 2 * 100}% ${Math.floor((x.pose || 0) / 2) * 100}%`;
      wrap.append(d);
      requestAnimationFrame(() => d.classList.add('visible'));
    });
  }

  // ---------- Cast: persistent actors whose faces cross-fade line by line ----------
  // A face is either a mood name from the cast registry or a direct close-up name like 'b-ring'.
  function faceFile(who, face) {
    const c = story.cast?.[who];
    if (face?.startsWith('b-')) return `${who}-${face}`;
    return c?.faces?.[face] || c?.faces?.neutral || null;
  }
  function faceUrl(who, face) { const f = faceFile(who, face); return f ? `assets/faces/${f}.webp${ASSET_V && '?v=' + ASSET_V}` : null; }
  const isBust = (who, face) => /-b-/.test(faceFile(who, face) || '');
  // How a figure moves when it changes to a face, by mood keyword.
  function motionFor(face) {
    // In heavy moments (grey/slow-motion/cinematic grief) bodies don't hop: they tremble, sag or stay still.
    if (/(grey|slowmo|heavy)/.test(document.getElementById('app')?.className || '')) {
      if (/cry|sad|down|withdrawn|hold/.test(face)) return 'm-sag';
      if (/shock|surprised|reach|worried/.test(face)) return 'm-tremble';
      return 'm-still';
    }
    if (/laugh|cheer|giggle|playful|thumbs|snack/.test(face)) return 'm-bounce';
    if (/shock|surprised/.test(face)) return 'm-jolt';
    if (/cry|sad|down|withdrawn|sulk|plead/.test(face)) return 'm-sink';
    if (/angry|annoyed|pout|frustrated|stop|scold/.test(face)) return 'm-shake';
    if (/blush|shy/.test(face)) return 'm-sway';
    return 'm-hop';
  }
  function playMotion(d, face) {
    if (reduceMotion || el.app.classList.contains('last-evening')) return;
    const m = ['breath','concern','secret'].includes(face) ? 'm-still' : motionFor(face);
    d.classList.remove('m-bounce', 'm-jolt', 'm-sink', 'm-shake', 'm-sway', 'm-hop', 'm-sag', 'm-tremble', 'm-still');
    void d.offsetWidth;
    d.classList.add(m);
    window.JourneyAudio?.motion(m);
  }
  function swapFace(d, url, face, moving) {
    const img = new Image();
    img.className = 'face incoming'; img.alt = ''; img.src = url;
    const show = () => {
      d.append(img);
      requestAnimationFrame(() => img.classList.remove('incoming'));
      // Only clear faces older than this one: a quicker later swap must keep its own image.
      setTimeout(() => { let x = img.previousElementSibling; while (x) { const p = x.previousElementSibling; if (x.matches('img.face')) x.remove(); x = p; } }, 280);
      if (moving) playMotion(d, face);
    };
    img.decode ? img.decode().then(show, show) : show();
  }
  // Close-up: a half-body shot of the speaker fills the lower screen for an emotional beat.
  function setCloseup(c) {
    const box = $('closeup');
    if (!c) { el.app.classList.remove('in-closeup'); box.dataset.key = ''; return; }
    const key = c.who + ':' + c.face;
    el.app.classList.add('in-closeup');
    box.style.setProperty('--c', story.cast?.[c.who]?.color || '#fff');
    if (box.dataset.key === key) return;
    const fresh = !box.dataset.key || box.dataset.who !== c.who;
    box.dataset.key = key; box.dataset.who = c.who;
    if (fresh) { box.replaceChildren(); box.classList.remove('in'); void box.offsetWidth; box.classList.add('in'); }
    swapFace(box, faceUrl(c.who, c.face), c.face, true);
  }
  function setCast(list) {
    const all = (list || []).filter(c => faceUrl(c.who, c.face));
    const speaker = all.find(c => c.focus && isBust(c.who, c.face));
    setCloseup(speaker || null);
    // Close-up-only characters (the teacher) never stand in the line-up.
    // At most three people stand on stage; the speaker always stays, the one who has waited longest steps out.
    const cast = all.filter(c => !isBust(c.who, c.face));
    while (cast.length > 3) cast.splice(Math.max(0, cast.findIndex(c => !c.focus)), 1);
    el.app.classList.toggle('has-cast', cast.length > 0);
    const keep = new Set(cast.map(c => c.who));
    for (const [who, d] of castEls) if (!keep.has(who)) { d.classList.remove('visible'); d.classList.add('leaving'); setTimeout(() => d.remove(), 420); castEls.delete(who); }
    const anyFocus = cast.some(c => c.focus);
    cast.forEach((c, i) => {
      const url = faceUrl(c.who, c.face);
      let d = castEls.get(c.who);
      if (!d) {
        d = document.createElement('div');
        d.className = 'cast-actor'; d.dataset.who = c.who;
        const img = new Image(); img.className = 'face'; img.alt = ''; img.src = url; d.append(img);
        el.cast.append(d); castEls.set(c.who, d);
        d.style.setProperty('--x', SEATS[cast.length - 1][i]);
        requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('visible')));
      } else if (d.dataset.face !== c.face) swapFace(d, url, c.face, c.focus);
      d.dataset.face = c.face;
      d.style.setProperty('--x', SEATS[cast.length - 1][i]);
      d.classList.toggle('focus', !!c.focus);
      d.classList.toggle('dim', anyFocus && !c.focus);
    });
  }

  // Older chapters point at the 2x2 expression sheets; map those poses onto the single-face files so
  // every scene uses the same sharp art and smooth face swaps.
  const SHEET_FACES = {jet: ['neutral', 'smile', 'surprised', 'angry'], mew: ['smile', 'laugh', 'sad', 'shy'], nut: ['smirk', 'laugh', 'shock', 'annoyed'], prapha: ['neutral', 'smile', 'angry', 'worried'], ying: ['smile', 'laugh', 'awkward', 'serious']};
  // Single full-frame child sprites, now rescaled pose faces (see tools/add_poses.py).
  const SINGLE_FACES = {jetPlayful: ['jet', 'playful'], jetWithdrawn: ['jet', 'withdrawn'], jetConcerned: ['jet', 'worried'], jetNeutral: ['jet', 'neutral'], mewUmbrella: ['mew', 'umbrella'], mewSmile: ['mew', 'milk'], mewNeutral: ['mew', 'smile']};
  function legacyCast(node) {
    const list = node.actors || (node.actor ? [{id: node.actor, pose: node.pose, focus: true}] : null);
    if (!list?.length) return null;
    const cast = [];
    for (const a of list) {
      const m = /^(jet|mew|nut|prapha|ying)Expressions$/.exec(a.id);
      const single = SINGLE_FACES[a.id];
      if (!m && !single) return null;
      const [who, face] = single || [m[1], SHEET_FACES[m[1]][a.pose || 0]];
      cast.push({who, face, focus: !!a.focus || list.length === 1});
    }
    // When one of them is speaking, light that one up and dim the rest.
    if (node.who && cast.some(c => c.who === node.who)) for (const c of cast) c.focus = c.who === node.who;
    return cast;
  }
  function applyFx(node) {
    el.app.classList.toggle('rain', !!node.rain);
    el.app.classList.remove('fx-lightning', 'fx-impact', 'fx-fade', 'fx-glow');
    if (reduceMotion || !node.fx) return;
    void el.app.offsetWidth;
    el.app.classList.add('fx-' + node.fx);
    setTimeout(() => el.app.classList.remove('fx-' + node.fx), node.fx === 'impact' ? 900 : 1400);
  }
  function replaceText(s) {
    return String(s || '').replaceAll('{name}', state.name).replaceAll('{you}', state.role === 'female' ? 'เธอ' : 'นาย').replaceAll('{cat}', state.flags?.catName ? 'ส้มฉุน' : 'ข้าวปั้น').replaceAll('{they}', state.role === 'female' ? 'เธอ' : 'เขา');
  }
  function nodeText(node) {
    const variant = node.textWhen?.find(x => checkRequirement(x.require));
    const line = replaceText(variant?.text || (state.role === 'female' ? node.textFemale : node.textMale) || node.text || '');
    return node.action ? `(${replaceText(node.action)})\n${line}` : line;
  }
  function nodeNext(node) { return node.nextWhen?.find(x => checkRequirement(x.require))?.goto || node.next || ''; }
  // A line is split into speech (“…”), action ((…) or a character's unquoted description) and narration,
  // each rendered as its own block so the reader always knows which is which.
  function segmentsOf(value, node) {
    const plain = node.who || (node.speaker && node.speaker !== 'ผู้บรรยาย') ? 'act' : 'narr';
    const out = [];
    const push = (text, cls) => {
      text = text.trim();
      if (!text) return;
      const prev = out.at(-1);
      if (prev && prev.cls === cls && cls !== 'say') prev.text += ' ' + text; else out.push({cls, text});
    };
    const re = /(“[^”]*”|"[^"]*"|\([^)]*\)|（[^）]*）)/g;
    let last = 0, m;
    while ((m = re.exec(value))) {
      push(value.slice(last, m.index), plain);
      const t = m[0];
      if (t[0] === '(' || t[0] === '（') push(t.slice(1, -1), 'act'); else push(t, 'say');
      last = re.lastIndex;
    }
    push(value.slice(last), plain);
    return out;
  }
  const graphemes = s => Intl.Segmenter ? Array.from(new Intl.Segmenter('th', {granularity: 'grapheme'}).segment(s), x => x.segment) : Array.from(s);
  let typed = null;
  function finishText() {
    if (!textWriting) return;
    clearInterval(textTimer); textWriting = false;
    typed?.forEach(t => { t.span.textContent = t.text; t.span.classList.add('shown'); });
    el.line.classList.remove('typing');
  }
  function animateText(value, node = {}) {
    clearInterval(textTimer);
    fullLine = value;
    el.line.setAttribute('aria-label', value);
    const segs = segmentsOf(value, node);
    el.line.replaceChildren();
    typed = segs.map(s => {
      const span = document.createElement('span');
      span.className = 'seg seg-' + s.cls;
      // Lay out the complete Thai sentence from the start. The invisible suffix
      // reserves its space so a partly typed word never jumps between lines.
      const visible = document.createElement('span');
      const rest = document.createElement('span'); rest.className = 'typing-rest';
      rest.setAttribute('aria-hidden', 'true'); rest.textContent = s.text;
      span.append(visible, rest);
      el.line.append(span);
      return {span, visible, rest, text: s.text, parts: graphemes(s.text)};
    });
    if (reduceMotion || instantText || !value) { textWriting = true; finishText(); return; }
    let seg = 0, pos = 0, ticks = 0, pause = 0;
    // Spoken text "talks" with a soft blip in the speaker's own pitch; narration and actions stay silent.
    const cast = story.cast?.[node.who];
    const voice = node.who === 'me' ? story.playerVoice : cast?.voice;
    const every = cast?.voiceFast ? 2 : 3;
    textWriting = true; el.line.classList.add('typing');
    const speed = node.slowText ? 62 : node.heavy ? 31 : 24;
    textTimer = setInterval(() => {
      if (pause > 0) { pause--; return; }
      const t = typed[seg];
      if (!t) return finishText();
      t.span.classList.add('shown');
      const old = pos;
      pos = Math.min(t.parts.length, pos + 2);
      if (!node.timer && !node.choices && !node.game && !node.chat) {
        const chunk = t.parts.slice(old,pos).join('');
        if (chunk.includes('…') || (t.parts[pos-1] === '.' && t.parts[pos-2] === '.' && t.parts[pos] !== '.')) pause = node.heavy ? 7 : 4;
        else if (pos === t.parts.length && typed[seg+1]) pause = 4;
      }
      t.visible.textContent = t.parts.slice(0, pos).join('');
      t.rest.textContent = t.parts.slice(pos).join('');
      if (voice && t.span.classList.contains('seg-say') && ticks++ % every === 0) window.JourneyAudio?.blip(voice, cast?.voiceShort);
      if (pos >= t.parts.length) { seg++; pos = 0; }
    }, speed);
  }

  // ---------- Clock: what time of day a line happens ----------
  function addMinutes(hhmm, m) {
    const [h, mi] = hhmm.split(':').map(Number), total = (h * 60 + mi + m + 1440) % 1440;
    return String(Math.floor(total / 60)).padStart(2, '0') + ':' + String(total % 60).padStart(2, '0');
  }
  function clockFor(node) {
    if (state.arc !== 'ก่อนพายุ' || !node) return '';
    if (node.clock) return node.clock;
    const slot = Math.min(state.slot, LAST_SLOT);
    const base = node.time || story.placeTimes?.[node.place]?.[slot] || story.slotTimes?.[slot] || '';
    return base ? addMinutes(base, (node.lineIdx || 0) * 2) : '';
  }
  let currentClock = '';

  // ---------- HUD ----------
  function bondLevel(v) { let l = 0; BOND_LEVELS.forEach((t, i) => { if (v >= t) l = i; }); return l; }
  function renderBonds(pulse) {
    if (!state) return;
    if (!el.bonds.children.length) {
      for (const k of BOND_KEYS) {
        const chip = document.createElement('div');
        chip.className = 'bond-chip'; chip.dataset.who = k; chip.style.setProperty('--c', story.cast?.[k]?.color || '#eab3ca');
        // Not <span>: the legacy `.hud span` pill style would paint over the face.
        const face = document.createElement('i'); face.className = 'bond-face';
        const url = faceUrl(k, 'smile'); if (url) face.style.backgroundImage = `url("${url}")`;
        const meta = document.createElement('div'); meta.className = 'bond-meta';
        const name = document.createElement('b'); name.textContent = castName(k);
        const hearts = document.createElement('i'); hearts.className = 'bond-hearts';
        meta.append(name, hearts); chip.append(face, meta); el.bonds.append(chip);
      }
      // Secret meter: how close the friends are to finding out.
      const sec = document.createElement('div'); sec.className = 'secret-chip'; sec.title = 'ความลับของคุณ';
      const eye = document.createElement('i'); eye.className = 'secret-eye'; eye.textContent = '👁';
      const meter = document.createElement('div'); meter.className = 'secret-meter';
      for (let i = 0; i < 5; i++) meter.append(document.createElement('i'));
      const label = document.createElement('b'); label.className = 'secret-label';
      sec.append(eye, meter, label); el.bonds.after(sec); el.secret = sec;
    }
    if (el.secret) {
      const s = Math.max(0, state.suspicion), lit = Math.min(5, Math.ceil(s / 2));
      [...el.secret.querySelectorAll('.secret-meter i')].forEach((d, i) => d.classList.toggle('on', i < lit));
      el.secret.querySelector('.secret-label').textContent = s >= 6 ? 'อันตราย' : s >= 3 ? 'มีคนสงสัย' : 'ปลอดภัย';
      el.secret.dataset.level = s >= 6 ? 'high' : s >= 3 ? 'mid' : 'low';
      if (pulse === 'secret' && !reduceMotion) { el.secret.classList.remove('pulse'); void el.secret.offsetWidth; el.secret.classList.add('pulse'); }
    }
    for (const chip of el.bonds.children) {
      const k = chip.dataset.who, v = state.bonds[k] || 0, lvl = bondLevel(v);
      const next = BOND_LEVELS[lvl + 1], prev = BOND_LEVELS[lvl];
      chip.querySelector('.bond-hearts').textContent = '♥'.repeat(lvl) + '♡'.repeat(5 - lvl);
      chip.style.setProperty('--p', next ? String((v - prev) / (next - prev)) : '1');
      chip.title = `${castName(k)} · ความสนิท ${v}`;
      if (Array.isArray(pulse) && pulse.includes(k) && !reduceMotion) { chip.classList.remove('pulse'); void chip.offsetWidth; chip.classList.add('pulse'); }
    }
  }
  function updateHud() {
    const before = state.arc === 'ก่อนพายุ' || state.era === 'after';
    el.time.textContent = before ? dayLabel() : state.arc;
    el.time.parentElement.classList.toggle('near', before && !state.era && state.day <= 7);
    // In the last month the clock shows how long is left before the rain.
    el.slot.textContent = before ? (SLOT_NAMES[Math.min(state.slot, LAST_SLOT)] || '') + (currentClock ? ` · ${currentClock} น.` : '') + (state.day <= 30 && !state.era ? ` · ฝนตกในอีก ${state.day} วัน` : '') + ` · แรง ${energyText()}` : '';
    el.chapter.textContent = state.arc;
    const phase = state.era === 'after' ? 'grief' : before ? (state.day > 60 ? 'warm' : state.day > 30 ? 'signs' : 'storm') : state.arc.includes('หลัง') || state.arc.includes('เฟิส') || state.arc.includes('ป.5') ? 'grief' : 'teen';
    for (const name of ['warm', 'signs', 'storm', 'grief', 'teen']) el.app.classList.toggle('phase-' + name, name === phase);
    for (let i = 0; i <= LAST_SLOT; i++) el.app.classList.toggle('time-' + i, before && Math.min(state.slot, LAST_SLOT) === i);
    el.app.classList.toggle('show-bonds', before);
    renderBonds();
  }
  const TOAST_SFX = {bond: 'heart', memory: 'memory', item: 'item', warn: 'warn', info: 'pop'};
  function toast(text, cls = '', color) {
    window.JourneyAudio?.play(TOAST_SFX[cls] || 'pop', el.toasts.children.length * .12);
    const t = document.createElement('div');
    t.className = 'toast ' + cls; t.textContent = text;
    if (color) t.style.setProperty('--c', color);
    el.toasts.append(t);
    setTimeout(() => t.classList.add('out'), 2100);
    setTimeout(() => t.remove(), 2700);
  }

  // Lines read in any playthrough, so a second run can fast-forward through them.
  const readSet = (() => { try { return new Set(JSON.parse(localStorage.getItem('journey-read') || '[]')); } catch { return new Set(); } })();
  let skipMode = false, readDirty = 0;
  function markRead(id) {
    const before = readSet.has(id);
    if (!before) { readSet.add(id); if (++readDirty > 4) { readDirty = 0; try { localStorage.setItem('journey-read', JSON.stringify([...readSet])); } catch {} } }
    return before;
  }
  function setSkip(on) {
    skipMode = on; $('tool-skip')?.setAttribute('aria-pressed',String(on)); $('tool-skip')?.classList.toggle('on', on);
    if (!on) { try { localStorage.setItem('journey-read', JSON.stringify([...readSet])); } catch {} }
  }
  function record(id, node) {
    if (state.history.at(-1)?.id === id) return;
    state.history.push({id, speaker: replaceText(node.speaker || 'ผู้บรรยาย'), text: (node.phone ? node.phone.from+' · '+node.phone.time+'\n'+replaceText(state.role==='female' && node.phone.textFemale || node.phone.text)+'\n\n':'')+nodeText(node)});
    state.history = state.history.slice(-160);
  }
  
  let instantText = false;
  try { instantText = localStorage.getItem('journey-instant') === 'yes'; } catch {}
  function readingBlocked(){
    return document.hidden || !el.modal.classList.contains('hidden') ||
      !el.start.classList.contains('hidden') || !!document.querySelector('.album-view[open]');
  }
  function stopReading(){
    clearTimeout(autoTimer);clearTimeout(choiceTimer);setSkip(false);
    autoAdvance=false;
    $('tool-auto')?.classList.remove('on');
    $('tool-auto')?.setAttribute('aria-pressed','false');
  }
  function countChoice(node,fill){
    const token=renderToken,total=node.timer.seconds*1000;
    let remaining=total,last=performance.now();
    fill.style.animation='none';
    fill.style.transformOrigin='left';
    function tick(){
      if(token!==renderToken||!fill.isConnected)return;
      const now=performance.now();
      fill.parentElement.hidden=reduceMotion;
      if(!readingBlocked()&&!reduceMotion){
        remaining-=Math.min(125,now-last);
        fill.style.transform='scaleX('+Math.max(0,remaining/total)+')';
        if(remaining<=0){go(node.timer.goto);return;}
      }
      last=now;
      choiceTimer=setTimeout(tick,50);
    }
    tick();
  }
  function saveLabel(s){
    if(s.current==='finished')return 'จบซีซั่น 1';
    if(story.nodes[s.current]?.bg?.startsWith('night-'))return 'บทนำ · รถเมล์เที่ยวสุดท้าย';
    if(story.nodes[s.current]?.quietEnding)return 'วันจบการศึกษา';
    return dayLabel(s.day);
  }
  function queueReading(delay) {
    clearTimeout(autoTimer);
    const token = renderToken;
    const check = () => {
      if (!autoAdvance || token !== renderToken || el.next.classList.contains('hidden') || el.dialogue.classList.contains('hidden')) return;
      if (textWriting || readingBlocked()) {
        autoTimer = setTimeout(check, 850);
        return;
      }
      el.next.click();
    };
    autoTimer = setTimeout(check, delay);
  }
  function toggleReading() {
    if(skipMode)setSkip(false);autoAdvance = !autoAdvance; $('tool-auto')?.setAttribute('aria-pressed',String(autoAdvance));
    $('tool-auto')?.classList.toggle('on', autoAdvance);
    clearTimeout(autoTimer);
    if (autoAdvance) queueReading(2600);
  }
  function renderNode(node, id) {
    const quiet = node.heavy || node.slowText || node.music === 'silence';
    el.app.dataset.tone = node.grey ? 'grey' : node.rain ? 'rain' : quiet ? 'quiet' :
      ['paperboat','classroom-evening','tree','home'].includes(node.bg) ? 'warm' : 'day';
    el.line.scrollTop=0;el.app.dataset.scene=id; el.app.dataset.stage = node.bg || 'classroom';
    el.app.dataset.delivery = node.cast?.find(c=>c.focus)?.face || '';

    const token = ++renderToken;
    clearTimeout(autoTimer); clearTimeout(choiceTimer); finishText();
    hideOverlays();
    const bg = node.bg || 'classroom';
    if (node.transition && !reduceMotion) { const wipe = $('scene-wipe'); wipe.className = 'scene-wipe'; void wipe.offsetWidth; wipe.classList.add('playing', 'soft'); }
    lastBackground = bg;
    el.speaker.textContent = replaceText(node.speaker && node.speaker !== 'ผู้บรรยาย' ? node.speaker : 'บรรยาย');
    el.speaker.style.color = story.cast?.[node.who]?.color || (node.who === 'me' ? '#f6e3a1' : '');
    el.dialogue.classList.toggle('narration', !node.who && (!node.speaker || node.speaker === 'ผู้บรรยาย'));
    el.mood.textContent = node.mood || '';
    const head = el.speaker.parentElement;
    head.classList.remove('enter'); void head.offsetWidth; head.classList.add('enter');
    animateText(nodeText(node), node);
    currentClock = clockFor(node);
    const autoCaption = node.sceneStart && currentClock ? `${currentClock} น. · ${placeName(story.places?.[node.place])}` : '';
    el.caption.textContent = node.caption || autoCaption;
    el.caption.style.display = el.caption.textContent ? 'block' : 'none';
    el.choices.classList.add('hidden'); $('write-dock').classList.add('hidden');
    el.app.classList.remove('has-choice', 'has-write');
    el.dialogue.classList.remove('hidden'); el.next.classList.remove('hidden');
    el.next.dataset.next = node.next || '';
    $('progress-text').textContent = state.arc === 'ก่อนพายุ' || state.era === 'after' ? `${dayLabel()} · ${SLOT_NAMES[Math.min(state.slot, LAST_SLOT)] || ''}` : state.arc;
    updateHud();
    $('day-card').classList.remove('playing','chapter');
    if (node.chapter && !reduceMotion) { const card = $('day-card'); card.textContent = node.chapter; card.classList.remove('playing'); void card.offsetWidth; card.classList.add('playing', 'chapter'); }
    showPhone(node.phone);
    $('pause-scene').hidden=!node.cine||!!node.blackout;
    const nextScene=story.nodes[node.next];
    if(nextScene?.bg?.startsWith('night-') && nextScene.bg!==node.bg) {
      const vertical=nextScene.bg==='night-seat' && matchMedia('(max-aspect-ratio:4/5)').matches;
      preload(['assets/backgrounds/'+nextScene.bg+(vertical?'-tall':'')+'.webp']);
    }
    el.app.classList.toggle('blackout', !!node.blackout);
    // Cinematic treatment for the big moments: letterbox, slow motion, drained colour, white flash.
    el.app.classList.toggle('cine', !!node.cine);
    el.app.classList.toggle('slowmo', !!node.slowmo && !reduceMotion);
    el.app.classList.toggle('grey', !!node.grey);
    el.app.classList.toggle('heavy', !!node.heavy);
    if (node.flash && !reduceMotion) { el.app.classList.remove('flash'); void el.app.offsetWidth; el.app.classList.add('flash'); setTimeout(() => el.app.classList.remove('flash'), 2600); }
    if (node.clock) { const c = $('cine-clock') || Object.assign(document.createElement('div'), {id: 'cine-clock', className: 'cine-clock'}); c.textContent = node.clock; el.app.append(c); c.classList.remove('tick'); void c.offsetWidth; c.classList.add('tick'); }
    else $('cine-clock')?.remove();
    if(node.quietEnding||!node.flash) el.app.classList.remove('flash');
    if (node.wakeUp) wakeUp();else el.app.classList.remove('waking');
    showEndCard(node.endCard);
    window.dispatchEvent(new CustomEvent('journey:scene', {detail: {id, state, node}}));
    // Characters talking push the music down; narration lets it come back up.
    window.JourneyAudio?.duck(!!node.who || !!(node.speaker && node.speaker !== 'ผู้บรรยาย'));
    applyFx(node);
    setBackground(bg, token);
    const cast = node.cast || legacyCast(node);
    if (cast) { setEnsemble(null, token); setActor(null, 0, token); setCast(cast); }
    else {
      setCast([]);
      if (node.actors) setEnsemble(node.actors, token);
      else { setEnsemble(null, token); setActor(node.actor, node.pose, token); }
    }
    if (node.reaction && cast && !reduceMotion) {
      setTimeout(()=>{
        if (token===renderToken && !reduceMotion && !skipMode)
          setCast(cast.map(c=>c.who===node.who?{...c,face:node.reaction}:c));
      },950);
    }
    if (node.choices) { el.next.classList.add('hidden'); showChoices(node); }
    if (node.game) runGame(node, token);
    if (node.chat) runChat(node, token);
    if (id && !['daily','custom'].includes(id)) record(id==='activity'?'activity:'+state.day+':'+state.slot:id,node);
    save();
    const wasRead = id ? markRead(id) : false;
    const flows = !node.choices && !node.game && !node.chat && node.next && node.next !== 'finished';
    if (skipMode) {
      // Skip only what has been read before; anything new, a choice or a game stops it.
      if (wasRead && flows) { finishText(); const skipNext=()=>{
        if(token!==renderToken||!skipMode)return;
        if(readingBlocked())autoTimer=setTimeout(skipNext,250);else go(node.next);
      };autoTimer=setTimeout(skipNext,90); return; }
      setSkip(false);
      if (!wasRead) toast('หยุดข้าม · บทที่ยังไม่เคยอ่าน', 'info');
    }
    if (autoAdvance && flows) queueReading(Math.max(2700, Math.min(8100, nodeText(node).length * 86)) + (quiet ? 1150 : 0));
  }

  // A game node shows its intro line, then the mini-game; the result picks the branch and its rewards.
  async function runGame(node, token) {
    el.next.classList.add('hidden');
    await new Promise(r => setTimeout(r, 1400));
    while(token===renderToken&&readingBlocked())await new Promise(r=>setTimeout(r,150));
    if (token !== renderToken || !window.JourneyGames) return;
    const g = node.game;
    state.gamePlays ||= {};
    const practice = state.gamePlays[g.type] || 0;
    state.gamePlays[g.type] = practice + 1;
    const res = await window.JourneyGames.play(g.type, {title: g.title, winLine: g.winLine, loseLine: g.loseLine, variant: g.variant, say: g.say, practice, tip: story.gameTips?.[g.type]});
    if(token!==renderToken)return;
    state.flags['game_' + g.type] = res.win ? 'win' : 'lose';
    if (res.win && story.giftForWin) giveFound(story.giftForWin(state, g.type));
    if (res.win) { state.gameWins ||= {}; state.gameWins[g.type] = (state.gameWins[g.type] || 0) + 1; checkRequests(false); }
    if (res.win) state.memoryCount = (state.memoryCount || 0) + 1;
    applyEffects(res.win ? g.effectsWin : g.effectsLose);
    go(res.win ? g.win : g.lose);
  }
  // A season's closing card: title and what comes next, over the last background.
  function showEndCard(card) {
    $('end-card')?.remove();
    if (!card) return;
    const box = document.createElement('div'); box.id = 'end-card'; box.className = 'end-card';
    for (const [tag, cls, text] of [['small', 'end-kicker', card.kicker], ['h2', 'end-title', card.title], ['p', 'end-sub', card.sub], ['p', 'end-note', card.note]]) {
      if (!text) continue;
      const e = document.createElement(tag); e.className = cls; e.textContent = replaceText(text); box.append(e);
    }
    el.app.append(box);
  }
  // A chat node hands the screen to the messenger window; the replies picked there carry their effects.
  async function runChat(node, token) {
    el.next.classList.add('hidden'); el.dialogue.classList.add('hidden');
    if (!window.JourneyChat) return go(node.next);
    const res = await window.JourneyChat.play(node.chat, {state, replaceText, castName, faceUrl, color: k => story.cast?.[k]?.color});
    if (token !== renderToken) return;
    for (const fx of res.effects || []) applyEffects(fx);
    if (node.chat.who) (state.chatted ||= {})[node.chat.who] = (state.chatted[node.chat.who] || 0) + 1;
    checkRequests(false);
    go(res.goto || node.next);
  }
  // Effect tags tell the player who a choice brings them closer to, without exposing numbers.
  function effectTags(fx = {}) {
    const tags = [];
    for (const k of BOND_KEYS) if (fx[k] > 0) tags.push({text: '♥ ' + castName(k), color: story.cast?.[k]?.color});
    if (fx.intellect > 0) tags.push({text: '✎ ความรู้'});
    if (fx.suspicion > 0) tags.push({text: '👁 เสี่ยงถูกสงสัย', cls: 'warn'});
    if (fx.suspicion < 0) tags.push({text: '👁 ลดความสงสัย'});
    if (fx.item) tags.push({text: '◆ ได้ของ'});
    if (fx.flag) tags.push({text: '✦ จะถูกจดจำ'});
    return tags;
  }
  // Choices read as feelings by default; the numbers wait for the end-of-day summary unless the player asks.
  let showEffects = (() => { try { return localStorage.getItem('journey-show-effects') === 'on'; } catch { return false; } })();
  function tagRow(fx) {
    const row = document.createElement('span'); row.className = 'tag-row';
    if (!showEffects) return row;
    for (const t of effectTags(fx)) { const s = document.createElement('span'); s.className = 'tag ' + (t.cls || ''); s.textContent = t.text; if (t.color) s.style.setProperty('--c', t.color); row.append(s); }
    return row;
  }
  function showChoices(node) {
    activeChoiceNode = node;el.choices.scrollTop=0;el.choiceList.scrollTop=0;
    el.choiceHeading.textContent = replaceText(node.heading || 'คุณจะทำอย่างไร?');
    el.choiceHint.textContent = node.hint || 'การเลือกจะเปลี่ยนความสัมพันธ์และความทรงจำ';
    let prompt = el.choices.querySelector('.choice-prompt');
    if (!prompt) { prompt = document.createElement('p'); prompt.className = 'choice-prompt'; el.choices.querySelector('.choice-head').after(prompt); }
    prompt.textContent = nodeText(node);
    el.choiceList.replaceChildren();
    node.choices.forEach((choice, i) => {
      const b = document.createElement('button');
      b.className = 'choice-button'; b.type = 'button'; b.style.setProperty('--i', String(i));
      const strong = document.createElement('strong'); strong.textContent = replaceText(state.role === 'female' && choice.textFemale || choice.text);
      const hint = document.createElement('small'); hint.textContent = choice.hint || '';
      const tags = tagRow(choice.effects);
      if (choice.game) { const t = document.createElement('span'); t.className = 'tag game'; t.textContent = '🎮 มินิเกม'; tags.prepend(t); }
      if (choice.future) { const t = document.createElement('span'); t.className = 'tag future'; t.textContent = '⟲ ใช้สิ่งที่รู้จากอนาคต · เพื่อนอาจสงสัย'; tags.prepend(t); b.classList.add('future'); }
      b.append(strong, hint, tags);
      if (choice.require && !checkRequirement(choice.require)) { b.classList.add('locked'); b.disabled = true; hint.textContent = '🔒 ' + replaceText(choice.lockHint || 'ต้องมีเงื่อนไขเพิ่มเติม'); }
      else {
        if (choice.require) { const t = document.createElement('span'); t.className = 'tag unlock'; t.textContent = '🔓 ' + replaceText(choice.unlockNote || 'เปิดได้เพราะสิ่งที่คุณเคยทำ'); tags.prepend(t); b.classList.add('unlocked'); }
        b.onclick = () => choose(choice);
      }
      el.choiceList.append(b);
    });
    // Timed choice: a draining bar, and silence picks the timeout branch.
    clearTimeout(choiceTimer);
    el.choices.querySelector('.choice-timer')?.remove();
    if (node.timer && !reduceMotion) {
      const bar = document.createElement('div'); bar.className = 'choice-timer';
      const fill = document.createElement('i'); fill.style.animationDuration = node.timer.seconds + 's'; bar.append(fill);
      el.choices.querySelector('.choice-head').after(bar);
      window.JourneyAudio?.play('heartbeat');
      countChoice(node,fill);
    }
    el.choices.classList.remove('hidden');
    $('write-dock').classList.toggle('hidden', !node.allowWrite);
    $('write-input').value = '';
    el.app.classList.add('has-choice');
    el.app.classList.toggle('has-write', !!node.allowWrite);
  }
  function checkRequirement(req = {}) {
    if (req.intellect && state.intellect < req.intellect) return false;
    if (req.item && !state.items[req.item]) return false;
    if (req.flag && !state.flags[req.flag]) return false;
    if (req.anyFlag && !req.anyFlag.some(f => state.flags[f] || state.items[f])) return false;
    if (req.role && state.role !== req.role) return false;
    if (req.gift && !(state.gifts?.[req.gift] > 0)) return false;
    if (req.noFlag && state.flags[req.noFlag]) return false;
    if (req.game && !(state.gameWins?.[req.game] > 0)) return false;
    if (req.rivalLead) { const r = state.rival || {jet: 0, prapha: 0}; const lead = r.jet > r.prapha ? 'jet' : r.prapha > r.jet ? 'prapha' : 'tie'; if (lead !== req.rivalLead) return false; }
    if (req.rivalAny && !state.rival) return false;
    for (const k of BOND_KEYS) if (req[k] && state.bonds[k] < req[k]) return false;
    if (req.suspicionMin && state.suspicion < req.suspicionMin) return false;
    if (req.suspicionMax !== undefined && state.suspicion > req.suspicionMax) return false;
    const prog = story.progress?.(state);
    if (req.memories && (prog?.memories || 0) < req.memories) return false;
    if (req.support && (prog?.support || 0) < req.support) return false;
    return true;
  }
  // Other modules (the chat window) check requirements the same way choices do.
  window.JourneyCheck = req => checkRequirement(req);
  function applyEffects(fx = {}) {
    const raised = [];
    // When the secret has grown too big, Jet keeps a little distance: his warmth comes back at half speed.
    if (state.suspicion >= 9 && fx.jet > 0) fx = {...fx, jet: Math.ceil(fx.jet / 2)};
    for (const k of BOND_KEYS) {
      if (typeof fx[k] !== 'number' || !fx[k]) continue;
      // story.bondCurve[k] = [[upTo, factor], ...]: the closer a friend already is, the slower a gain adds up.
      // Fractions carry over (state.bondFrac) so many small gains still count.
      const curve = fx[k] > 0 && story.bondCurve?.[k];
      if (curve) {
        const factor = (curve.find(([upTo]) => state.bonds[k] < upTo) || curve[curve.length - 1])[1];
        state.bondFrac ||= {};
        const raw = (state.bondFrac[k] || 0) + fx[k] * factor;
        const whole = Math.floor(raw);
        state.bondFrac[k] = raw - whole;
        if (!whole) continue;
        fx = {...fx, [k]: whole};
      }
      state.bonds[k] = Math.max(0, Math.min(100, state.bonds[k] + fx[k]));
      state.dayGain[k] = (state.dayGain[k] || 0) + fx[k];
      if (fx[k] > 0) { raised.push(k); if (showEffects) toast(`♥ ${castName(k)} +${fx[k]}`, 'bond', story.cast?.[k]?.color); }
      else if (showEffects) toast(`${castName(k)} ${fx[k]}`, 'down');
    }
    if (fx.intellect) { state.intellect = Math.max(0, state.intellect + fx.intellect); state.dayGain.intellect = (state.dayGain.intellect || 0) + fx.intellect; if (fx.intellect > 0 && showEffects) toast(`✎ ความรู้ +${fx.intellect}`, 'info'); }
    if (fx.suspicion) {
      const before = state.suspicion;
      state.suspicion = Math.max(0, state.suspicion + fx.suspicion);
      for (const t of story.suspicionLines || []) if (before < t.at && state.suspicion >= t.at) setTimeout(() => toast(replaceText(t.text), 'warn'), 900);
      state.dayGain.suspicion = (state.dayGain.suspicion || 0) + fx.suspicion;
      toast(fx.suspicion > 0 ? '👁 มีคนเริ่มสงสัยคุณ' : '👁 ความสงสัยลดลง', fx.suspicion > 0 ? 'warn' : 'info');
    }
    if (fx.item) { state.items[fx.item] = true; toast('◆ ได้รับ ' + (items[fx.item] || fx.item), 'item'); }
    if (fx.gift) giveFound(fx.gift);
    if (fx.rival) {
      state.rival ||= {jet: 0, prapha: 0};
      state.rival[fx.rival]++;
      (state.dayGain.rival ||= []).push(fx.rival);
      toast(`⚔ คู่กัด · เจ็ท ${state.rival.jet} : ${state.rival.prapha} ปภา`, 'info');
    }
    if (fx.flag) { state.flags[fx.flag] = true; state.dayGain.memories = (state.dayGain.memories || 0) + 1; toast('✦ เรื่องนี้จะถูกจดจำ', 'memory'); }
    renderBonds(raised);
    if (fx.suspicion) renderBonds('secret');
    save();
  }
  function choose(choice) {
    clearTimeout(choiceTimer);
    state.history.push({id:'picked:'+state.current,speaker:state.name+' · คำตอบที่เลือก',text:replaceText(state.role==='female'&&choice.textFemale||choice.text)});
    window.JourneyAudio?.choice();
    if (choice.goto) (state.picked ||= {})[choice.goto] = true;
    if (choice.journal) (state.journal ||= {})[choice.effects.flag] = {...choice.journal,day:state.day};
    applyEffects(choice.effects);
    if (choice.outcome) {
      state.current = 'activity';
      state.activityNode = {bg: choice.bg || 'classroom', place: choice.place, sceneStart: true, actor: choice.actor, pose: choice.pose, cast: choice.cast, speaker: 'ผู้บรรยาย', text: choice.outcome, next: '@turn'};
      renderNode(state.activityNode, 'activity');
      return;
    }
    go(choice.goto || 'daily');
  }
  function chooseCustom(value, node) {
    clearTimeout(choiceTimer);
    state.customText = value;
    const lowered = value.toLowerCase();
    let choice = node.choices[0];
    if (/ตาย|อุบัติเหตุ|อนาคต|รู้ว่า|เตือน|ระวัง/.test(lowered)) choice = node.choices.find(x => (x.effects?.suspicion || 0) > 0) || choice;
    else if (/เงียบ|รอ|อยู่ข้าง|นั่ง|ฟัง/.test(lowered)) choice = node.choices.find(x => /เงียบ|นั่ง|อยู่|ฟัง/.test(x.text)) || choice;
    else if (/ช่วย|ด้วยกัน|จับมือ|กอด|ขอบคุณ/.test(lowered)) choice = node.choices.find(x => /ช่วย|ด้วยกัน|ชวน/.test(x.text)) || node.choices.find(x => (x.effects?.jet || 0) >= 2) || choice;
    applyEffects(choice.effects);
    state.pendingGoto = choice.goto || 'daily';
    state.current = 'custom';
    const isAction = /^[\(（*【\[]/.test(value);
    renderNode({bg: node.bg, actor: node.actor, pose: node.pose, actors: node.actors, cast: node.cast?.map(c => ({...c, focus: false})), speaker: state.name, who: 'me', text: isAction ? value : '“' + value + '”', next: 'custom-next'}, 'custom');
    state.history.push({id: 'custom', speaker: state.name, text: value});
    save();
  }

  // ---------- Day structure: fixed events, the school map, the end-of-day summary and time skips ----------
  function fixedFor(day, slot) {
    const plan = story.days?.[day];
    const key = `fixed${day}_${slot}`;
    if (plan?.fixed?.[slot] && !state.seen[key]) return {key, node: plan.fixed[slot], slot, title: plan.fixedTitle?.[slot]};
    const ev = story.events?.[day];
    if (ev && !state.seen[ev.key] && ev.slot <= slot) return ev;
    return null;
  }
  function dayFlow() {
    // A fixed event keeps showing its own time of day; the clock moves on once it hands back control.
    if (state.afterEvent != null) { state.slot = state.afterEvent; state.afterEvent = null; }
    if (state.slot > LAST_SLOT) return showSummary();
    // A request about to run out is announced as the day starts.
    if (state.slot === 0 && state.remindDay !== state.day) {
      state.remindDay = state.day;
      for (const r of activeRequests()) {
        const left = daysLeft(r);
        if (left <= 2 && !requestProgress(r).done) setTimeout(() => toast(`★ ${r.short} · ${left === 1 ? 'วันสุดท้ายแล้ว' : 'เหลืออีก 2 วัน'}`, 'warn', story.cast?.[r.who]?.color), 900);
      }
    }
    // Each school morning opens with a small ritual with one friend, then maybe a joke only this group has.
    if (state.slot === 0 && (state.day < 90 || state.era === 'after') && state.ritualDay !== state.day) {
      state.ritualDay = state.day;
      const r = state.era === 'after' ? story.afterRitualFor?.(state) : story.ritualFor?.(state);
      if (r) return go(r);
    }
    if (state.slot === 0 && (state.day < 90 || state.era === 'after') && state.jokeDay !== state.day) {
      state.jokeDay = state.day;
      const j = state.era === 'after' ? story.afterJokeFor?.(state) : story.jokeFor?.(state);
      if (j) return go(j);
    }
    if (state.slot === 0 && state.signDay !== state.day) {
      state.signDay = state.day;
      const sign = story.signFor?.(state);
      if (sign) return go(sign);
    }
    // A secret that has grown too big interrupts the morning before anything else.
    const forced = state.slot === 0 && !state.era && (story.secretScenes || []).find(s => s.forced && !state.seenScenes[s.id] && state.suspicion >= s.min);
    if (forced) {
      state.seenScenes[forced.id] = true;
      state.dayLog.push({title: story.scenes[forced.id].title, place: 'event'});
      window.JourneyAudio?.play('heartbeat');
      return go(story.scenes[forced.id].start);
    }
    const fixed = fixedFor(state.day, state.slot);
    if (fixed) {
      state.seen[fixed.key] = true;
      state.slot = Math.max(state.slot, fixed.slot);
      state.afterEvent = state.slot + 1;
      state.memoryCount = (state.memoryCount || 0) + 1;
      state.dayLog.push({title: fixed.title || story.nodes[fixed.node]?.caption?.replace(/^DAY \d+ · |^Day \d+ · /, '') || 'เหตุการณ์สำคัญ', place: 'event'});
      return go(fixed.node);
    }
    showMap();
  }
  function baseDailyChoices(slot) {
    const sets = [
      [{text: 'คุยกับมิ้วที่โต๊ะเรียน', place: 'classroom', effects: {mew: 2}, outcome: 'มิ้วเล่าเรื่องน้องแมวที่มาหลบฝนใต้บันได ก่อนแบ่งขนมชิ้นสุดท้ายให้คุณ', cast: [{who: 'mew', face: 'laugh', focus: true}], bg: 'classroom'},
        {text: 'ดูเจ็ทประดิษฐ์ของหลังห้อง', place: 'classroom', effects: {jet: 2}, outcome: 'เจ็ทให้คุณถือสปริงไว้ “อย่าปล่อยนะ!” เมื่อรถของเล่นวิ่งได้ เขาหัวเราะเหมือนเพิ่งชนะการแข่งขันใหญ่', cast: [{who: 'jet', face: 'laugh', focus: true}], bg: 'classroom'},
        {text: 'ช่วยปภาจัดหนังสือและตรวจงาน', place: 'library', effects: {intellect: 2, prapha: 2}, outcome: 'ปภาอธิบายวิธีแก้โจทย์โดยไม่ดูถูกว่าคุณยังไม่รู้ ก่อนกระซิบว่าเจ็ทตอบได้เร็วกว่าที่เขายอมรับ', cast: [{who: 'prapha', face: 'smile', focus: true}], bg: 'classroom'}],
      [{text: 'กินข้าวและเล่นสติ๊กเกอร์กับยิ่งและนัท', place: 'canteen', effects: {ying: 2, nut: 2}, outcome: 'นัทแพ้สามครั้งติดแล้วกล่าวหาว่ายิ่งหายใจแรงเกินไป ยิ่งขำจนเกือบทำน้ำหก ทั้งโต๊ะหัวเราะตาม', cast: [{who: 'ying', face: 'laugh'}, {who: 'nut', face: 'annoyed', focus: true}], bg: 'classroom'},
        {text: 'นั่งใต้ต้นไม้กับเจ็ทและมิ้ว', place: 'tree', effects: {jet: 2, mew: 2}, outcome: 'มิ้วแบ่งขนม เจ็ทแบ่งเรื่องรถของเล่น ส่วนคุณแบ่งเวลาที่ไม่มีใครต้องรีบไปไหน', cast: [{who: 'jet', face: 'smile'}, {who: 'mew', face: 'smile', focus: true}], bg: 'playground'},
        {text: 'แวะห้องคอมพิวเตอร์ของโรงเรียน', place: 'computer', effects: {intellect: 2}, outcome: 'จอหนาเปิดช้าจนคุณเกือบถอดใจ แต่หน้าต่างเล็กๆ บนจอทำให้คุณคิดถึงอนาคตที่เจ็ทยังไม่รู้จัก', bg: 'computer'}],
      [{text: 'ชวนเจ็ทกับมิ้วไปร้านขนมหน้าโรงเรียน', place: 'gate', effects: {jet: 2, mew: 2}, outcome: 'เจ็ทใช้เหรียญสุดท้ายซื้อขนมให้มิ้ว แล้วทำเป็นบอกว่าเขาไม่ได้อยากกินอยู่แล้ว มิ้วจึงหักครึ่งส่งคืน', cast: [{who: 'jet', face: 'blush', focus: true}, {who: 'mew', face: 'laugh'}], bg: 'snack'},
        {text: 'ไปช่วยยิ่งซ้อมกีฬา แล้วเดินกลับกับนัท', place: 'field', effects: {ying: 2, nut: 2}, outcome: 'ยิ่งให้คุณจับเวลา ส่วนนัททำหน้าที่พากย์การแข่งขันที่ไม่มีผู้ชม พวกคุณเดินกลับพร้อมเรื่องให้คุยไม่หมด', cast: [{who: 'ying', face: 'laugh', focus: true}, {who: 'nut', face: 'laugh'}], bg: 'sports'},
        {text: 'สำรวจถนนและทางข้ามหน้าโรงเรียน', place: 'road', effects: {intellect: 2, suspicion: 1}, outcome: 'คุณจำทางโค้ง ตำแหน่งป้าย และเวลาที่รถผ่านไว้ เจ็ทถามว่าหาอะไร คุณตอบได้เพียงว่าอยากจำทางกลับบ้าน', bg: 'snack'}]];
    const phase = state.day > 60 ? 'warm' : state.day > 30 ? 'signs' : 'storm';
    const group = story.dailyVariants?.[phase]?.[slot];
    return sets[slot].map((c, i) => { const v = group?.[i]; return v?.length ? {...c, outcome: v[(state.day + Math.floor(state.day / 7)) % v.length]} : c; });
  }
  function mapEntries() {
    const slot = Math.min(state.slot, LAST_SLOT);
    const ids = (story.days?.[state.day]?.slots?.[slot] || []).filter(id => story.scenes?.[id] && !state.seenScenes[id]);
    const entries = ids.map(id => ({id, def: story.scenes[id]}));
    // A friend coming to you takes the first place on the map; it costs no energy.
    const eraOk = def => (def?.era || null) === (state.era || null);
    const visit = (story.visits || []).find(v => !state.seenScenes[v.id] && v.slots.includes(slot) && eraOk(story.scenes[v.id]) && v.when(state));
    if (visit) entries.unshift({id: visit.id, def: story.scenes[visit.id], visit: true});
    const bond = (story.bondScenes || []).find(b => !state.seenScenes[b.id] && eraOk(story.scenes[b.id]) && (state.bonds[b.who] || 0) >= b.min && (b.slots || [0, 1, 2]).includes(slot) && (!b.requires || b.requires.every(r => state.seenScenes[r])));
    if (bond) entries.push({id: bond.id, def: story.scenes[bond.id], special: true});
    const secret = !state.era && (story.secretScenes || []).find(s => !s.forced && !state.seenScenes[s.id] && state.suspicion >= s.min && (s.slots || [0, 1, 2]).includes(slot));
    if (secret) entries.push({id: secret.id, def: story.scenes[secret.id], danger: true});
    // Unseen pool scenes fill the map: all three cards on a day with nothing authored, otherwise one extra
    // card next to the day's own scenes so the shared everyday scenes still turn up.
    const room = ids.length ? Math.max(0, 3 - entries.length) && 1 : 3;
    if (room) {
      const phase = state.day > 60 ? 'warm' : state.day > 30 ? 'signs' : 'storm';
      const pool = ((state.era === 'after' ? story.afterPool : story.pool)?.[slot] || []).filter(id => !state.seenScenes[id] && (state.era || !story.scenes[id].phases || story.scenes[id].phases.includes(phase)));
      // Stable order per day so reopening the map shows the same cards.
      const pick = pool.map(id => [id, (id.length * 31 + state.day * 17 + id.charCodeAt(id.length - 1)) % 97]).sort((a, b) => a[1] - b[1]).slice(0, room);
      for (const [id] of pick) entries.push({id, def: story.scenes[id]});
      if (!ids.length && !pick.length && slot < 3 && !state.era) for (const c of baseDailyChoices(slot)) entries.push({generic: c});
    }
    // Energy: the evening always offers an early night; with nothing affordable left, resting is the way on.
    // Evening computer: chat with whoever is online (written chats, see journey-chat.js).
    const chat = slot === LAST_SLOT && story.chatEntry?.(state);
    if (chat) entries.push({id: chat, def: story.scenes[chat], chat: true});
    const rest = story.energy?.rest?.[slot];
    const keep = story.energy?.save?.[slot];
    if (rest && (slot === LAST_SLOT || !entries.some(e => costOf(e) <= state.energy))) entries.push({generic: {...rest, rest: slot === LAST_SLOT}});
    else if (keep && entries.length) entries.push({generic: keep});
    return entries;
  }
  // ---------- Energy and friends' requests ----------
  const costOf = entry => entry.generic ? (entry.generic.cost || 0) : entry.visit ? 0 : story.sceneCost?.(entry.def) ?? 1;
  // Visits count scenes, events ('event:'), and evening chats ('chat:'). The win can be replaced by
  // `need.alt` extra visits, so a friend's request never depends on being good at a mini-game.
  function requestProgress(r) {
    const visits = r.scenes.filter(id => id.startsWith('event:') ? state.seen[id.slice(6)] : id.startsWith('chat:') ? state.seenChats?.[id.slice(5)] : state.seenScenes[id]).length;
    const wins = (r.games || []).reduce((a, t) => a + (state.gameWins?.[t] || 0), 0);
    const needWins = r.need.wins || 0, alt = r.need.alt || 0;
    const winsOk = wins >= needWins || (alt && visits >= r.need.visits + alt);
    return {visits, wins, winsOk, done: visits >= r.need.visits && winsOk};
  }
  // Played days left before a request's deadline, counting today.
  // A day's place in time: the countdown first, then the grade 5–6 days in their own order.
  function rank(d) { const i = (story.afterSchedule || []).indexOf(d); return i >= 0 ? 1000 + i : 90 - d; }
  const isOpen = r => rank(state.day) >= rank(r.opens);
  const isLive = r => isOpen(r) && rank(state.day) < rank(r.deadline);
  function daysLeft(r) { return [...(story.schedule || []), ...(story.afterSchedule || [])].filter(d => rank(d) >= rank(state.day) && rank(d) < rank(r.deadline)).length; }
  function activeRequests() { return (story.requests || []).filter(r => !state.requests?.[r.id] && isLive(r)); }
  // Called after anything that can move a request forward, and at each new day for deadlines.
  function checkRequests(dayChanged, final = false) {
    state.requests ||= {};
    for (const r of story.requests || []) {
      if (state.requests[r.id] || !isOpen(r)) continue;
      const p = requestProgress(r);
      if (p.done && isLive(r)) {
        state.requests[r.id] = 'done'; applyEffects(r.success.effects);
        toast(`★ สำเร็จ · ${r.title}`, 'memory'); (state.dayGain.requests ||= []).push(`★ ${r.title} — ${r.success.note}`);
      } else if (dayChanged && (final || rank(state.day) >= rank(r.deadline))) {
        state.requests[r.id] = 'missed'; applyEffects(r.fail.effects);
        toast(`✕ ไม่ทัน · ${r.title}`, 'warn'); (state.dayGain.requests ||= []).push(`✕ ${r.title} — ${r.fail.note}`);
      }
    }
  }
  function requestFor(id) { return activeRequests().find(r => r.scenes.includes(id)); }
  function energyText() { const max = (story.energy?.perDay || 4) + (state.restBonus ? 1 : 0); return '●'.repeat(Math.max(0, state.energy)) + '○'.repeat(Math.max(0, max - state.energy)); }
  function mapCard(entry, i) {
    const def = entry.def || {}, c = entry.generic;
    const place = story.places?.[def.place || c?.place] || {name: 'โรงเรียน', bg: 'classroom'};
    const card = document.createElement('button');
    card.type = 'button'; card.className = 'map-card' + (entry.special || entry.visit ? ' special' : '') + (entry.visit ? ' visit' : '') + (entry.danger ? ' danger' : '');
    card.style.setProperty('--i', String(i));
    const thumb = document.createElement('span'); thumb.className = 'map-thumb';
    // Places without a drawn background get a warm placeholder with their icon instead of an empty box.
    sceneUrl(def.bg || c?.bg || place.bg).then(url => { if (url) thumb.style.backgroundImage = `url("${url}")`; else { thumb.classList.add('no-art'); thumb.dataset.icon = entry.chat ? '💬' : place.icon || '✦'; } });
    const faces = document.createElement('span'); faces.className = 'map-faces';
    for (const who of (def.who || c?.cast?.map(x => x.who) || [])) {
      const f = document.createElement('i'); f.title = castName(who); f.dataset.portrait = who;
      const url = faceUrl(who, 'smile'); if (url) f.style.backgroundImage = `url("${url}")`;
      f.style.setProperty('--c', story.cast?.[who]?.color || '#fff'); faces.append(f);
    }
    thumb.append(faces);
    const body = document.createElement('span'); body.className = 'map-body';
    const where = document.createElement('small'); where.className = 'map-place'; where.textContent = (place.icon ? place.icon + ' ' : '') + placeName(place);
    const title = document.createElement('strong'); title.textContent = replaceText(def.title || c.text);
    const teaser = document.createElement('span'); teaser.className = 'map-teaser'; teaser.textContent = replaceText(def.teaser || c?.hint || '');
    const tags = tagRow(def.preview || c?.effects);
    if (def.hasGame) { const t = document.createElement('span'); t.className = 'tag game'; t.textContent = '🎮 มินิเกม'; tags.prepend(t); }
    const req = entry.id && requestFor(entry.id);
    if (req) { const t = document.createElement('span'); t.className = 'tag request'; t.style.setProperty('--c', story.cast?.[req.who]?.color); t.textContent = '★ ' + req.short; tags.prepend(t); }
    const cost = costOf(entry);
    const energy = document.createElement('span'); energy.className = 'map-cost'; energy.textContent = cost ? 'ใช้แรง ' + '●'.repeat(cost) : 'ไม่ใช้แรง';
    body.append(where, title, teaser, tags, energy);
    if (cost > state.energy) { card.disabled = true; card.classList.add('tired'); energy.textContent += ' · แรงไม่พอ'; }
    if (entry.special || entry.danger || entry.visit) { const badge = document.createElement('em'); badge.className = 'map-badge'; badge.textContent = entry.danger ? '👁 มีคนสงสัยคุณ' : entry.visit ? '♥ มีคนมาหาคุณ' : '★ ช่วงเวลาพิเศษ'; card.append(badge); }
    else if (def.clash && !state.seenScenes[def.clash.with]) { const badge = document.createElement('em'); badge.className = 'map-badge clash'; badge.textContent = '⚡ นัดชนกัน · ไปได้ที่เดียว'; card.append(badge); card.classList.add('clash'); }
    else if (def.rival) { const badge = document.createElement('em'); badge.className = 'map-badge rival'; badge.textContent = '⚔ คู่กัด'; card.append(badge); }
    else if (entry.chat) { const badge = document.createElement('em'); badge.className = 'map-badge chat'; badge.textContent = '💬 มีคนออนไลน์'; card.append(badge); }
    card.append(thumb, body);
    card.onclick = () => pickEntry(entry, card);
    return card;
  }
  function leaveScene(screen){
    clearTimeout(choiceTimer);
    setSkip(false);
    $('pause-scene').hidden=true;el.app.dataset.scene=screen;
    el.app.classList.remove('cine','waking','blackout','slowmo','grey','heavy','flash','in-closeup','has-choice','has-write');
    el.app.dataset.stage=screen;
    $('cine-clock')?.remove();
    showPhone(null);showEndCard(null);
    $('day-card').classList.remove('playing','chapter');
    window.dispatchEvent(new CustomEvent('journey:rest',{detail:{state}}));
  }
  function showMap() {
    leaveScene('map');el.map.scrollTop=0;
    state.current = 'map';
    save();
    renderToken++;
    clearTimeout(autoTimer); finishText();
    el.dialogue.classList.add('hidden'); el.choices.classList.add('hidden'); $('write-dock').classList.add('hidden');
    el.app.classList.remove('has-choice', 'has-write');
    setCast([]); setEnsemble(null, renderToken); setActor(null, 0, renderToken);
    el.caption.style.display = 'none';
    $('day-card').classList.remove('playing', 'chapter');
    const slot = Math.min(state.slot, LAST_SLOT);
    currentClock = story.slotTimes?.[slot] || '';
    updateHud();
    el.mapEyebrow.textContent = `${dayLabel()} · ${SLOT_NAMES[slot]} · ${currentClock} น.`;
    el.mapTitle.textContent = story.days?.[state.day]?.mapTitle?.[slot] || ['เช้านี้จะไปไหนดี?', 'พักเที่ยงนี้ไปหาใครดี?', 'หลังเลิกเรียนจะไปไหนต่อ?', 'คืนนี้ที่บ้าน จะทำอะไรดี?'][slot];
    el.mapHint.textContent = story.days?.[state.day]?.mapHint?.[slot] || (slot === 3 ? 'เวลาก่อนนอนมีไม่มาก เลือกได้อย่างเดียว' : 'มีเวลาไปได้ที่เดียว เพื่อนแต่ละคนอยู่คนละที่');
    el.mapCards.replaceChildren(...mapEntries().map(mapCard));
    let giftBtn = $('map-gift');
    if (!giftBtn) { giftBtn = Object.assign(document.createElement('button'), {id: 'map-gift', type: 'button', className: 'map-gift'}); giftBtn.onclick = giftDialog; el.map.querySelector('.map-head').append(giftBtn); }
    const bag = Object.values(state.gifts || {}).reduce((a, c) => a + c, 0);
    giftBtn.textContent = `🎁 ของในกระเป๋า ${bag}` + (state.giftDay === state.day ? ' · ให้แล้ววันนี้' : '');
    giftBtn.classList.toggle('hidden', !state.gifts);
    el.map.classList.remove('hidden', 'leaving');
    window.JourneyAudio?.scene({bg: SLOT_BG[slot]}, state);
    window.JourneyAudio?.play('paper');
    setBackground(story.days?.[state.day]?.mapBg?.[slot] || SLOT_BG[slot], renderToken);
  }
  function pickEntry(entry, card) {
    if(el.map.classList.contains('leaving')||state.current!=='map')return;
    window.JourneyAudio?.play('whoosh');
    card.classList.add('picked');
    el.map.classList.add('leaving');
    state.energy = Math.max(0, state.energy - costOf(entry));
    const run = () => {
      el.map.classList.add('hidden');
      if (entry.generic) {
        const c = entry.generic;
        if (c.rest) state.restBonus = 1;
        state.dayLog.push({title: c.text, place: c.place});
        state.memoryCount = (state.memoryCount || 0) + 1;
        return choose(c);
      }
      state.seenScenes[entry.id] = true;
      const clash = entry.def.clash;
      if (clash && !state.seenScenes[clash.with]) {
        state.seenScenes[clash.with] = true;
        const other = story.scenes[clash.with];
        applyEffects(other?.missed?.effects || {});
        if (other?.missed?.note) (state.dayGain.missed ||= []).push(other.missed.note);
      }
      checkRequests(false);
      state.dayLog.push({title: entry.def.title, place: entry.def.place});
      state.memoryCount = (state.memoryCount || 0) + (entry.special ? 2 : 1);
      preload(entry.def.faceUrls || []);
      go(entry.def.start);
    };
    reduceMotion ? run() : setTimeout(run, 420);
  }
  function showSummary() {
    leaveScene('summary');el.summary.scrollTop=0;
    state.current = 'summary';
    save();
    clearTimeout(autoTimer); finishText();
    el.dialogue.classList.add('hidden'); el.choices.classList.add('hidden'); $('write-dock').classList.add('hidden');
    renderToken++;
    setCast([]); setEnsemble(null, renderToken); setActor(null, 0, renderToken);
    el.caption.style.display = 'none';
    updateHud();
    $('summary-eyebrow').textContent = 'จบวัน';
    $('summary-title').textContent = dayLabel();
    const log = $('summary-log'); log.replaceChildren();
    state.dayLog.forEach((entry, i) => {
      const li = document.createElement('li'); li.style.setProperty('--i', String(i));
      const place = story.places?.[entry.place];
      const s = document.createElement('small'); s.textContent = entry.place === 'event' ? '★ เหตุการณ์' : placeName(place);
      const b = document.createElement('b'); b.textContent = replaceText(entry.title);
      li.append(s, b); log.append(li);
    });
    const gains = $('summary-gains'); gains.replaceChildren();
    for (const k of BOND_KEYS) if (state.dayGain[k] > 0) {
      const g = document.createElement('span'); g.className = 'tag'; g.style.setProperty('--c', story.cast?.[k]?.color);
      g.textContent = `♥ ${castName(k)} +${state.dayGain[k]}`; gains.append(g);
    }
    if (state.dayGain.intellect > 0) { const g = document.createElement('span'); g.className = 'tag'; g.textContent = `✎ ความรู้ +${state.dayGain.intellect}`; gains.append(g); }
    for (const k of BOND_KEYS) if (state.dayGain[k] < 0) {
      const g = document.createElement('span'); g.className = 'tag down'; g.textContent = `${castName(k)} ${state.dayGain[k]}`; gains.append(g);
    }
    if (state.dayGain.suspicion) { const g = document.createElement('span'); g.className = 'tag ' + (state.dayGain.suspicion > 0 ? 'warn' : ''); g.textContent = state.dayGain.suspicion > 0 ? `👁 เพื่อนเริ่มสงสัย +${state.dayGain.suspicion}` : `👁 ความสงสัยลดลง ${state.dayGain.suspicion}`; gains.append(g); }
    for (const note of state.dayGain.requests || []) { const g = document.createElement('span'); g.className = 'tag ' + (note.startsWith('✕') ? 'warn' : 'request'); g.textContent = note; gains.append(g); }
    if (state.dayGain.memories) { const g = document.createElement('span'); g.className = 'tag'; g.textContent = `✦ เรื่องที่จะถูกจดจำ ${state.dayGain.memories}`; gains.append(g); }
    for (const e of state.dayGain.echoes || []) { const g = document.createElement('span'); g.className = 'tag echo'; g.style.setProperty('--c', story.cast?.[e.who]?.color); g.textContent = `♥ ${castName(e.who)}จำได้ · ${replaceText(e.note)}`; gains.append(g); }
    if (state.dayGain.rival?.length) { const g = document.createElement('span'); g.className = 'tag rival'; g.textContent = `⚔ สกอร์คู่กัดตอนนี้ · เจ็ท ${state.rival.jet} : ${state.rival.prapha} ปภา`; gains.append(g); }
    for (const m of state.dayGain.missed || []) { const g = document.createElement('span'); g.className = 'tag down'; g.textContent = `⚡ ${replaceText(m)}`; gains.append(g); }
    for (const gi of state.dayGain.gifts || []) { const g = document.createElement('span'); g.className = 'tag gift'; g.style.setProperty('--c', story.cast?.[gi.who]?.color); g.textContent = `🎁 ${replaceText(gi.note)}`; gains.append(g); }
    groupGains(gains);
    el.summary.classList.remove('hidden');
    window.JourneyAudio?.setMood('evening');
    window.JourneyAudio?.play('chime', .3);
  }
  // Sorts the summary tags into groups by what they are about (their leading symbol tells).
  function groupGains(box) {
    const text = t => t.textContent;
    const groups = [
      ['ความสัมพันธ์', t => !t.classList.contains('echo') && (/^♥ .*\+\d/.test(text(t)) || t.classList.contains('down') && !text(t).startsWith('⚡'))],
      ['เพื่อนจำได้', t => t.classList.contains('echo')],
      ['คำขอของเพื่อน', t => /^[★✕] /.test(text(t))],
      ['เรื่องของวันนี้', () => true]];
    const tags = [...box.children];
    box.replaceChildren();
    for (const [title, test] of groups) {
      const mine = tags.filter(t => !t.dataset.placed && test(t));
      if (!mine.length) continue;
      const g = document.createElement('div'); g.className = 'gain-group';
      const h = document.createElement('small'); h.textContent = title;
      const row = document.createElement('div'); row.className = 'gain-row';
      mine.forEach(t => { t.dataset.placed = '1'; row.append(t); });
      g.append(h, row); box.append(g);
    }
  }
  function playDaySkip(prev, next) {
    const gap = prev - next;
    const label = gap === 1 ? 'วันรุ่งขึ้น' : `${gap} วันต่อมา`;
    window.JourneyAudio?.dayTurn();
    el.skip.classList.remove('hidden', 'done');
    $('skip-label').textContent = '';
    const num = $('skip-num'), page = $('cal-page');
    num.textContent = String(prev);
    if (reduceMotion) { num.textContent = String(next); $('skip-label').textContent = label; return new Promise(r => setTimeout(r, 700)); }
    return new Promise(resolve => {
      const days = []; for (let d = prev - 1; d >= next; d--) days.push(d);
      const step = Math.max(90, Math.min(360, 1100 / days.length));
      let i = 0;
      const flip = () => {
        if (i >= days.length) { $('skip-label').textContent = label; el.skip.classList.add('done'); return setTimeout(resolve, 1100); }
        page.classList.remove('flip'); void page.offsetWidth; page.classList.add('flip');
        window.JourneyAudio?.play('tear');
        setTimeout(() => { num.textContent = String(days[i++]); }, step / 2);
        setTimeout(flip, step);
      };
      setTimeout(flip, 450);
    });
  }
  // Places can carry another name for grades 5–6 (the grade 4 classroom is not theirs any more).
  function placeName(p) { return !p ? '' : state?.era === 'after' && p.nameAfter || p.name; }
  function dayLabel(day = state.day) { return story.dayLabels?.[day] || `DAY ${day}`; }
  function startDay(day) {
    state.day = day; state.slot = 0; state.dayLog = []; state.dayGain = {};
    state.restedYesterday = !!state.restBonus;
    state.energy = (story.energy?.perDay || 4) + (state.restBonus ? 1 : 0); state.restBonus = 0;
  }
  // '@term:N' leaves the story line and opens school day N of the grade 5-6 calendar.
  function enterTerm(day) {
    state.era = 'after';
    startDay(day);
    checkRequests(true);
    if (story.dayArc?.[day]) state.arc = story.dayArc[day];
    save();
    const text = story.skipText?.[day];
    if (text) { state.current = 'skipnote'; return renderNode({bg: story.days?.[day]?.mapBg?.[0] || 'classroom', speaker: 'ผู้บรรยาย', text, next: 'daily', caption: dayLabel(day), transition: true}, 'skipnote'); }
    go('daily');
  }
  function nextDay() {
    const prev = state.day;
    if (state.era === 'after') {
      el.summary.classList.add('hidden');
      const list = story.afterSchedule || [], next = list[list.indexOf(prev) + 1];
      const hand = story.afterHandoff?.[prev];
      if (hand) { state.era = null; save(); return go(hand); }
      if (next == null) { checkRequests(true, true); state.era = null; save(); return go(story.afterEnd || 'ending'); }
      return enterTerm(next);
    }
    const next = (story.schedule || []).find(d => d < prev) ?? Math.max(1, prev - 1);
    state.day = next; state.slot = 0; state.dayLog = []; state.dayGain = {}; state.current = 'skip';
    state.restedYesterday = !!state.restBonus;
    state.energy = (story.energy?.perDay || 4) + (state.restBonus ? 1 : 0); state.restBonus = 0;
    checkRequests(true);
    save();
    el.summary.classList.add('hidden');
    playDaySkip(prev, next).then(() => {
      el.skip.classList.add('hidden');
      const text = story.skipText?.[next];
      if (text) { state.current = 'skipnote'; renderNode({bg: story.days?.[next]?.mapBg?.[0] || 'classroom', speaker: 'ผู้บรรยาย', text, next: 'daily', caption: `DAY ${next}`}, 'skipnote'); }
      else go('daily');
    });
  }
  function hideOverlays() { el.map.classList.add('hidden'); el.summary.classList.add('hidden'); }

  function ending() {
    state.arc = 'บทสรุป';
    let id;
    // Thresholds follow the full ninety days: a random playthrough ends near Jet 70, one spent with Jet reaches 100.
    const close = story.endingClose ?? 90;
    if (state.suspicion >= 10 && state.bonds.jet < 75) id = 'endingDistant';
    else if (state.intellect >= (story.endingIntellect ?? 40) && state.bonds.jet < close) id = 'endingIndependent';
    else if (state.role === 'male') id = state.bonds.jet >= close ? 'endingBrother' : 'endingFriend';
    else id = state.bonds.jet >= close && state.bonds.mew >= 25 ? 'endingLove' : 'endingCompanion';
    state.flags.ending = id;
    // Endings are remembered across playthroughs for the gallery.
    try { const all = seenEndings(); all[id] = Date.now(); localStorage.setItem(ENDINGS_KEY, JSON.stringify(all)); } catch (_) {}
    go(id);
  }
  function endingsGallery() {
    const box = document.createElement('div'); box.className = 'endings';
    const got = seenEndings(), info = story.endingInfo || {};
    const count = Object.keys(info).filter(k => got[k]).length;
    const head = document.createElement('p'); head.className = 'endings-count'; head.textContent = `ปลดล็อกตอนจบแล้ว ${count} / ${Object.keys(info).length}`;
    box.append(head);
    for (const [id, e] of Object.entries(info)) {
      const d = document.createElement('div'); d.className = 'ending-card' + (got[id] ? ' got' : '') + (state?.flags?.ending === id ? ' now' : '');
      const b = document.createElement('b'); b.textContent = got[id] ? e.title : '???';
      const s = document.createElement('small'); s.textContent = got[id] ? (state?.flags?.ending === id ? 'ตอนจบรอบนี้' : 'เคยไปถึงแล้ว') : 'คำใบ้: ' + e.hint;
      d.append(b, s); box.append(d);
    }
    return box;
  }
  function finish() {
    leaveScene('finished');state.current = 'finished'; save();
    updateHud();
    stopReading();el.choices.scrollTop=0;el.choices.classList.remove('hidden'); el.dialogue.classList.add('hidden');
    el.choiceHeading.textContent = 'จบเส้นทางนี้แล้ว';
    el.choiceHint.textContent = 'คุณสามารถกลับไปเลือกอีกทางและดูเหตุการณ์ที่แตกต่าง';
    el.choiceList.replaceChildren();
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'choice-button';
    el.choices.querySelector('.choice-prompt')?.remove();
    b.innerHTML = '<strong>กลับเมนูหลัก</strong><small>เก็บฉากจบนี้ไว้ในบันทึกอัตโนมัติ</small>';
    b.onclick = () => location.assign('index.html');
    el.choiceList.append(endingsGallery(), b);
  }
  function go(id) {
    clearTimeout(choiceTimer); const from = story.nodes[state?.current];
    if (from?.nextWhen && id === from.next) id = nodeNext(from);
    clearTimeout(autoTimer);
    if (id === 'custom-next') { const n = state.pendingGoto; state.pendingGoto = null; return go(n || 'daily'); }
    if (id === '@turn' || id === 'advance') { state.slot = Math.min(LAST_SLOT + 1, state.slot + 1); return go('daily'); }
    const termJump = /^@term:(\d+)$/.exec(id);
    if (termJump) return enterTerm(Number(termJump[1]));
    const slotJump = /^@slot(\d)$/.exec(id);
    if (slotJump) { state.slot = Number(slotJump[1]); return go('daily'); }
    if (id === 'daily' || id === 'skip-days') return dayFlow();
    if (id === 'activity') return state.activityNode && renderNode(state.activityNode, 'activity');
    if (id === 'ending') return ending();
    if (id === 'finished') return finish();
    const back = /^@back:(.+)$/.exec(id);
    if (back) return go(back[1]);
    const echo = echoFor(id);
    if (echo) return go(echo);
    const node = story.nodes[id];
    if (!node) return;
    state.current = id;
    if (id === 'aftermew') { state.arc = 'หลังวันฝนตก'; state.items.ring = true; }
    if (id === 'fershospital') { state.arc = 'คืนที่น้องเฟิสป่วย'; state.items.sketch = true; }
    if (id === 'rumors') state.arc = 'ป.5–ป.6 · ยืนระยะ';
    if (id === 'teenfight') state.arc = 'ม.1 · จุดเปลี่ยน';
    if (id === 'computer1') state.arc = 'ม.2 · สิ่งที่สร้างใหม่';
    if (id === 'flowercode') state.items.code = true;
    if (id === 'hack1') state.arc = 'ม.6 · ทีมเดียวกัน';
    if (id === 'endinggate') state.arc = 'ก่อนวันจบการศึกษา';
    renderNode(node, id);
  }

  // story.echoes[nodeId] = {max, list: [{key, req, start, who, note}]}: before that node shows, up to `max`
  // remembered moments whose requirement is met play first (each only once per playthrough).
  function echoFor(id) {
    const e = story.echoes?.[id];
    if (!e) return null;
    state.echoed ||= {};
    const used = state.echoRun?.id === id ? state.echoRun.n : 0;
    const c = used < (e.max || 1) && e.list.find(x => !state.echoed[x.key] && checkRequirement(x.req));
    if (!c) { state.echoRun = null; return null; }
    state.echoed[c.key] = true;
    state.echoRun = {id, n: used + 1};
    if (c.note) (state.dayGain.echoes ||= []).push({who: c.who, note: c.note});
    if (c.note && c.who && !story.nodes[id]?.quietEnding) toast(`♥ ${castName(c.who)}ยังจำได้`, 'memory', story.cast?.[c.who]?.color);
    return c.start;
  }
  function giveFound(id) {
    const gift = story.gifts?.[id];
    if (!gift) return;
    state.gifts ||= {};
    state.gifts[id] = (state.gifts[id] || 0) + 1;
    toast(`🎁 เก็บ${gift.name}ไว้ในกระเป๋า`, 'item');
  }
  // One gift a day. Each friend likes different things; what they got stays with them (flag gave_<who>_<gift>).
  function giftDialog() {
    const box = document.createElement('div'); box.className = 'gift-box';
    const have = Object.entries(state.gifts || {}).filter(([, c]) => c > 0);
    if (state.giftDay === state.day) { box.textContent = 'วันนี้ให้ของไปแล้ว พรุ่งนี้ค่อยให้ใหม่นะ'; return openModal('ของในกระเป๋า', box); }
    if (!have.length) { box.textContent = 'กระเป๋ายังว่างอยู่ ลองชนะมินิเกมหรือเก็บของจากฉากต่าง ๆ ดูสิ'; return openModal('ของในกระเป๋า', box); }
    const list = document.createElement('div'); list.className = 'gift-list';
    let pick = null;
    const who = document.createElement('div'); who.className = 'gift-who';
    for (const [id, c] of have) {
      const g = story.gifts[id], b = document.createElement('button'); b.type = 'button'; b.className = 'gift-item';
      const icon = document.createElement('span'); icon.textContent = g.icon || '🎁';
      const name = document.createElement('b'); name.textContent = g.name;
      const count = document.createElement('small'); count.textContent = '×' + c;
      b.append(icon, name, count);
      b.onclick = () => { pick = id; list.querySelectorAll('.gift-item').forEach(x => x.classList.toggle('on', x === b)); who.classList.add('ready'); };
      list.append(b);
    }
    const friends = story.giftFriends?.(state) || BOND_KEYS;
    for (const k of friends) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'gift-friend'; b.style.setProperty('--c', story.cast?.[k]?.color);
      const face = document.createElement('i'); const url = faceUrl(k, 'smile'); if (url) face.style.backgroundImage = `url("${url}")`;
      b.append(face, document.createTextNode(castName(k)));
      b.onclick = () => {
        if (!pick) return;
        const g = story.gifts[pick], tier = g.loves?.includes(k) ? 'love' : g.likes?.includes(k) ? 'like' : 'ok';
        state.gifts[pick]--; state.giftDay = state.day;
        applyEffects({[k]: {love: 4, like: 2, ok: 1}[tier]});
        state.flags[`gave_${k}_${pick}`] = true;
        (state.gaveTo ||= {})[k] = [...(state.gaveTo[k] || []), pick];
        const line = story.giftReact?.(k, pick, tier, state) || '';
        (state.dayGain.gifts ||= []).push({who: k, note: `ให้${g.name}กับ${castName(k)}`});
        el.modal.classList.add('hidden');
        window.JourneyAudio?.play(tier === 'love' ? 'sparkle' : 'item');
        if (line) toast(`${castName(k)}: ${replaceText(line)}`, 'bond', story.cast?.[k]?.color);
        showMap();
      };
      who.append(b);
    }
    const p1 = document.createElement('p'); p1.textContent = 'เลือกของหนึ่งชิ้น แล้วเลือกว่าจะให้ใคร (วันละครั้ง ให้ได้ทุกช่วงของวัน)';
    box.append(p1, list, who);
    openModal('ให้ของขวัญ', box);
  }
  function openModal(title, content) {
    el.modalTitle.textContent = title;
    el.modalBody.replaceChildren();
    if (typeof content === 'string') { const p = document.createElement('p'); p.textContent = content; el.modalBody.append(p); }
    else el.modalBody.append(content);
    el.modal.classList.remove('hidden');el.modal.querySelector('.modal-card').scrollTop=0;
  }
  function showTimeline() {
    const box = document.createElement('div');
    const events = Object.entries(story.events || {}).sort((a, b) => Number(b[0]) - Number(a[0]));
    const milestones = [['ตื่นขึ้นใน ป.4', true], ...events.map(([day, ev]) => [`DAY ${day} · ${ev.title}`, !!state.seen[ev.key]]),
      ...(story.afterSchedule || []).map(d => [story.dayLabels?.[d] || `DAY ${d}`, state.era === 'after' ? state.day >= d : !!state.flags.ending]),
      ['ป.6 · วันปัจฉิม', !!state.flags.ending], ...(story.season2Placeholder ? [['ซีซั่น 2 · ม.ต้น (รอพัฒนา)', false]] : [['ม.2 · ห้องคอมพิวเตอร์', !!state.history.find(x => x.id === 'computer1')], ['ม.6 · ทีมแข่งขัน', !!state.history.find(x => x.id === 'hack1')]])];
    for (const [title, seen] of milestones) {
      const d = document.createElement('div'); d.className = 'modal-item';
      const b = document.createElement('b'); b.textContent = (seen ? '● ' : '○ ') + title;
      const s = document.createElement('small'); s.textContent = seen ? 'ผ่านเหตุการณ์แล้ว' : 'ยังไม่ถึงเหตุการณ์นี้';
      d.append(b, s); box.append(d);
    }
    const endTitle = document.createElement('h3'); endTitle.className = 'endings-title'; endTitle.textContent = 'ตอนจบที่ค้นพบ';
    box.append(endTitle, endingsGallery());
    openModal('เส้นทางที่ผ่านมา', box);
  }
  // A message on the player's phone in the opening, drawn as a lock-screen notification.
  function showPhone(p) {
    let box = $('phone');
    if (!p) { box?.classList.remove('show'); return; }
    if (!box) { box = document.createElement('div'); box.id = 'phone'; box.className = 'phone'; el.app.append(box); }
    box.replaceChildren();
    const top = document.createElement('div'); top.className = 'phone-top';
    const from = document.createElement('b'); from.textContent = p.from;
    const time = document.createElement('small'); time.textContent = p.time || '';
    top.append(from, time);
    const msg = document.createElement('p'); msg.textContent = replaceText(state.role === 'female' && p.textFemale || p.text);
    box.append(top, msg);
    box.classList.remove('show'); void box.offsetWidth; box.classList.add('show');
  }
  // The goal of the whole story and of the current phase, with progress and the endings found so far.
  function showGoals() {
    const g = story.goals?.(state);
    const box = document.createElement('div'); box.className = 'goals';
    if (g) {
      const promise = document.createElement('p'); promise.className = 'goal-promise'; promise.textContent = g.promise;
      box.append(promise);
      for (const ph of g.phases) {
        const d = document.createElement('div'); d.className = 'goal-phase' + (ph.active ? ' active' : '');
        const t = document.createElement('b'); t.textContent = (ph.active ? '▶ ' : '') + ph.title;
        const s = document.createElement('p'); s.textContent = ph.goal;
        const m = document.createElement('div'); m.className = 'goal-meter';
        const fill = document.createElement('i'); fill.style.width = Math.min(100, ph.value / ph.max * 100) + '%';
        const label = document.createElement('small'); label.textContent = ph.measure;
        m.append(fill); d.append(t, s, m, label); box.append(d);
      }
    }
    if (state.rival) { const d = document.createElement('div'); d.className = 'goal-phase rival-board'; const t = document.createElement('b'); t.textContent = '⚔ สกอร์คู่กัด เจ็ท vs ปภา'; const s = document.createElement('p'); s.textContent = `เจ็ท ${state.rival.jet} : ${state.rival.prapha} ปภา` + (state.rival.jet === state.rival.prapha ? ' · เสมอกันอยู่ ปภาบอกว่ายอมไม่ได้' : state.rival.jet > state.rival.prapha ? ' · เจ็ทนำ ปภาจดไว้แล้ว' : ' · ปภานำ เจ็ทบอกว่ายังไม่นับ'); d.append(t, s); box.append(d); }
    const hint = story.endingHint?.(state);
    if (hint) { const d = document.createElement('div'); d.className = 'goal-phase ending-hint'; const t = document.createElement('b'); t.textContent = 'ทางที่กำลังเดินไป'; const s = document.createElement('p'); s.textContent = replaceText(hint); d.append(t, s); box.append(d); }
    if (story.requests?.length) {
      const h = document.createElement('h3'); h.className = 'endings-title'; h.textContent = 'คำขอของเพื่อน'; box.append(h);
      for (const r of story.requests) {
        const st = state.requests?.[r.id], p = requestProgress(r), open = isOpen(r);
        const d = document.createElement('div'); d.className = 'goal-phase request-card' + (st ? ' ' + st : open ? ' active' : ' later');
        d.style.setProperty('--c', story.cast?.[r.who]?.color);
        const t = document.createElement('b'); t.textContent = (st === 'done' ? '★ ' : st === 'missed' ? '✕ ' : '') + r.title;
        const desc = document.createElement('p'); desc.textContent = !open && !st ? `เปิดตั้งแต่ ${dayLabel(r.opens)}` : r.desc;
        const m = document.createElement('div'); m.className = 'goal-meter';
        const total = r.need.visits + (r.need.wins || 0), got = Math.min(p.visits, r.need.visits) + (p.winsOk ? r.need.wins || 0 : 0);
        const fill = document.createElement('i'); fill.style.width = (st === 'done' ? 100 : got / total * 100) + '%';
        const label = document.createElement('small');
        const winText = !r.need.wins ? '' : p.winsOk ? ' · มินิเกม ✓' : ` · ชนะมินิเกม 0/${r.need.wins} (หรือไปหาเพิ่มอีก ${r.need.alt} ครั้ง)`;
        label.textContent = st === 'done' ? r.success.note : st === 'missed' ? r.fail.note : `ไปหา ${Math.min(p.visits, r.need.visits + (p.winsOk ? 0 : r.need.alt || 0))}/${r.need.visits}${winText}` + (!open ? ` · ก่อน ${dayLabel(r.deadline)}` : daysLeft(r) ? ` · เหลืออีก ${daysLeft(r)} วันที่เล่นได้` : ' · หมดเวลาแล้ว');
        m.append(fill); d.append(t, desc, m, label); box.append(d);
      }
    }
    if (story.stormPrep?.length) {
      const ready = story.stormPrep.filter(x => checkRequirement(x.req));
      const h = document.createElement('h3'); h.className = 'endings-title'; h.textContent = `เตรียมวันฝนตก ${ready.length}/${story.stormPrep.length}`; box.append(h);
      const note = document.createElement('p'); note.className = 'start-note'; note.textContent = 'วันนั้นจะยังมาถึง สิ่งที่เตรียมไว้เปลี่ยนว่าใครจะอยู่ตรงนั้น และคุณจะได้บอกลาแบบไหน'; box.append(note);
      const list = document.createElement('div'); list.className = 'prep-list';
      for (const x of story.stormPrep) {
        const ok = checkRequirement(x.req);
        const row = document.createElement('div'); row.className = 'prep-row' + (ok ? ' ok' : '');
        const icon = document.createElement('i'); icon.textContent = ok ? '✔' : '○';
        const text = document.createElement('span'); const b = document.createElement('b'); b.textContent = x.label;
        const sm = document.createElement('small'); sm.textContent = ok ? x.done : x.hint; text.append(b, sm);
        row.append(icon, text); list.append(row);
      }
      box.append(list);
    }
    const tl = document.createElement('h3'); tl.className = 'endings-title'; tl.textContent = 'ตอนจบที่ค้นพบ';
    box.append(tl, endingsGallery());
    openModal('เป้าหมาย', box);
  }
  function showBag() {
    const box = document.createElement('div');
    const found = Object.keys(state.items).filter(x => state.items[x]);
    if (!found.length) { const p = document.createElement('p'); p.textContent = 'ยังไม่มีไอเท็มสำคัญในบันทึก'; box.append(p); }
    for (const id of found) { const d = document.createElement('div'); d.className = 'modal-item'; const b = document.createElement('b'); b.textContent = items[id] || id; d.append(b);
      const details={
        sketch:'รอยดินสอจาง ๆ ข้างหูหุ่นยนต์ มีเส้นเล็กอีกเส้นที่เฟิสวาดทับ',
        ring:'มิ้วชอบใช้นิ้วโป้งหมุนมันตอนคิดอะไรเพลิน ๆ',
        umbrella:state.items.ring?'ปลายนิ้วสะดุดรอยซ่อมตรงด้ามร่มของมิ้ว':'เวลาหุบต้องจับซี่นี้ไว้ เจ็ทเคยสอน',
        toy:'ล้อทำจากยางลบ มีรอยไม้บรรทัดขีดกะระยะไว้',
        box:'ตรงฝายังมีรอยนิ้วเล็ก ๆ บนสีที่แห้งแล้ว',
        groupPhoto:state.items.ring?'ยิ่งยังยืนเบียดเพื่อนอยู่ตรงขอบภาพเหมือนเดิม':'ทุกคนพยายามยืนให้พอดีกับกรอบเล็ก ๆ'
      };
      if(details[id]){const p=document.createElement('small');p.textContent=details[id];d.append(p);}
      box.append(d); }
    openModal('ของที่ยังอยู่กับคุณ', box);
  }
  function showSettings() {
    const box = document.createElement('div');
    const row = (label, get, toggle) => {
      const r = document.createElement('div'); r.className = 'setting-row'; r.innerHTML = `<span>${label}</span>`;
      const b = document.createElement('button'); b.textContent = get() ? 'เปิดอยู่' : 'ปิดอยู่';
      b.onclick = () => { toggle(); b.textContent = get() ? 'เปิดอยู่' : 'ปิดอยู่'; };
      r.append(b); return r;
    };
    const stats = document.createElement('p');
    stats.textContent = `ความรู้ ${state.intellect} · ความสงสัยของเจ็ท ${state.suspicion} · ` + BOND_KEYS.map(k => `${castName(k)} ${state.bonds[k]}`).join(' · ');
    box.append(
      row('เอฟเฟกต์การเคลื่อนไหว<br><small>ฝน ฟ้าผ่า การเปลี่ยนฉาก และหน้าจอสั่น</small>', () => !reduceMotion, () => { reduceMotion = !reduceMotion;try{localStorage.setItem('journey-reduce',String(reduceMotion));}catch{} el.app.classList.toggle('reduced-motion', reduceMotion); if (reduceMotion) finishText(); }),
      row('อ่านต่ออัตโนมัติ', () => autoAdvance, toggleReading),
      row('แสดงข้อความทันที<br><small>อ่านเต็มประโยคโดยยังเห็นท่าทางตัวละคร</small>', () => instantText, () => {
        instantText = !instantText;
        if (instantText) finishText();
        try { localStorage.setItem('journey-instant', instantText ? 'yes' : 'no'); } catch {}
      }),
      row('แสดงผลของตัวเลือก<br><small>ปิดไว้ เลือกตามใจได้ แล้วค่อยดูผลตอนจบวัน</small>', () => showEffects, () => {
        showEffects = !showEffects; try { localStorage.setItem('journey-show-effects', showEffects ? 'on' : 'off'); } catch {} }),
      row('เสียงทั้งหมด<br><small>ฝน กองไฟ และเสียงประกอบการกระทำ</small>', () => window.JourneyAudio?.enabled, () => window.JourneyAudio?.toggle()),
      row('ดนตรีพื้นหลัง<br><small>เพลงเปลี่ยนตามอารมณ์ของฉาก</small>', () => window.JourneyAudio?.musicOn, () => window.JourneyAudio?.toggleMusic()),
      ...[['music', 'ระดับเสียงดนตรี'], ['voice', 'เสียงขณะพิมพ์บทพูด'], ['sfx', 'ระดับเสียงประกอบ'], ['amb', 'ระดับเสียงบรรยากาศ']].map(([kind, label]) => {
        const r = document.createElement('label'); r.className = 'setting-row volume-row';
        const name = document.createElement('span'); name.textContent = label;
        const out = document.createElement('b');
        const range = document.createElement('input'); range.type = 'range'; range.min = 0; range.max = 100; range.step = 5;
        range.value = Math.round((window.JourneyAudio?.volumes?.[kind] ?? .5) * 100);
        out.textContent = range.value + '%';
        range.oninput = () => { out.textContent = range.value + '%'; window.JourneyAudio?.setVolume(kind, range.value / 100); };
        r.append(name, range, out); return r;
      }),
      stats);
    const more=document.createElement('div');more.className='quick-links';
    for(const [label,fn] of [['เป้าหมาย',showGoals],['ของที่เก็บไว้',showBag],['ย้อนอ่าน',showHistory],['บันทึกเกม',()=>showSlots()]]){
      const b=document.createElement('button');b.textContent=label;b.onclick=fn;more.append(b);
    }
    box.prepend(more);openModal('ตั้งค่าการอ่าน', box);
  }
  function showHistory() {
    const box = document.createElement('div');
    for (const h of state.history.slice(-80).reverse()) {
      const d = document.createElement('div'); d.className = 'modal-item';
      const b = document.createElement('b'); b.textContent = h.speaker;
      const p = document.createElement('p'); p.textContent = h.text;
      d.append(b, p); box.append(d);
    }
    openModal('บทสนทนาก่อนหน้า', box);
  }
  function resume() {
    if (state.current === 'daily' || state.current === 'map' || state.current === 'skip') return dayFlow();
    if (state.current === 'summary') return showSummary();
    if (state.current === 'finished') return finish();
    if (state.current === 'custom') return go(state.pendingGoto || 'daily');
    if (state.current === 'activity' && state.activityNode) return renderNode(state.activityNode, 'activity');
    if (state.current === 'skipnote') return dayFlow();
    if(story.nodes[state.current])return renderNode(story.nodes[state.current],state.current);
    go(state.current);
  }

  el.roleMale.onclick = () => { selectedRole = 'male'; el.roleMale.classList.add('selected'); el.roleFemale.classList.remove('selected'); };
  el.roleFemale.onclick = () => { selectedRole = 'female'; el.roleFemale.classList.add('selected'); el.roleMale.classList.remove('selected'); };
  // Opening: the player's eyes open in the classroom — two heavy blinks while the room comes into focus.
  function wakeUp() {
    if (reduceMotion) return;
    el.app.classList.remove('waking'); void el.app.offsetWidth; el.app.classList.add('waking');
    window.JourneyAudio?.play('wake');
    const wakingToken=renderToken;setTimeout(() => {if(wakingToken===renderToken)window.JourneyAudio?.play('bell')},2600);
    setTimeout(() => {if(wakingToken===renderToken)el.app.classList.remove('waking')},4300);
  }
  $('start-btn').onclick = () => { window.JourneyAudio?.start(); state = initialState(); el.start.classList.add('hidden'); go(state.current); };
  el.continue.onclick = () => { state = saved(); if (!state) return; window.JourneyAudio?.start(); el.start.classList.add('hidden'); resume(); };
  // A hidden dialogue (map, summary, chat) must not be advanced by a stray click or key.
  el.next.onclick = () => { if (el.dialogue.classList.contains('hidden') || el.next.classList.contains('hidden')) return; if (textWriting) { finishText(); return; } go(el.next.dataset.next); };
  $('summary-next').onclick = () => nextDay();
  $('write-send').onclick = () => { const input = $('write-input'); const value = input.value.trim(); if (!value) return input.focus(); if (activeChoiceNode) chooseCustom(value, activeChoiceNode); };
  $('write-input').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('write-send').click(); } });
  document.addEventListener('keydown', e => {
    if (document.querySelector('dialog[open]')) return;
    if (e.isComposing || e.target.closest('textarea,input')) return;
    if (e.key === 'Escape') el.modal.classList.add('hidden');
    if(e.repeat || e.target.closest('button,a,select,[contenteditable]'))return;
    if ((e.key === 'Enter' || e.key === ' ') && el.modal.classList.contains('hidden') && el.choices.classList.contains('hidden') && el.start.classList.contains('hidden') && !el.dialogue.classList.contains('hidden')) { e.preventDefault(); el.next.click(); }
  });
  // Tapping anywhere on the scene advances the line, like most visual novels.
  $('stage').addEventListener('click', () => { if (state && !el.dialogue.classList.contains('hidden') && !el.next.classList.contains('hidden')) el.next.click(); });
  $('map-btn').onclick = () => state && showGoals();
  $('bag-btn').onclick = () => state && showBag();
  $('pause-scene').onclick=()=>state&&showSettings();
  $('settings-btn').onclick = () => state && showSettings();
  $('modal-close').onclick = () => el.modal.classList.add('hidden');
  el.modal.onclick = e => { if (e.target === el.modal) el.modal.classList.add('hidden'); };
  // Accessible history entry by double-clicking the dialogue; keeps the reading UI uncluttered.
  el.dialogue.ondblclick = e => { if(state&&!e.target.closest('button'))showHistory(); };
  // Reading tools under the dialogue: read back, auto, skip what was read before, save slots.
  function readSlots() {
    try {
      const slots = JSON.parse(localStorage.getItem('journey-slots'));
      if (Array.isArray(slots)) return slots.slice(0,3).map(s=>s?.state?.current && s.state.bonds ? s : null);
    } catch {}
    return [];
  }
  function showSlots(fromTitle=false) {
    const box = document.createElement('div');
    const draw = () => {
      box.replaceChildren();
      const slots = readSlots();
      for (let i=0;i<3;i++) {
        const s=slots[i], r=document.createElement('div'), info=document.createElement('span');
        r.className='setting-row slot-row';
        const title=document.createElement('b'),subtitle=document.createElement('small');
        title.textContent='ช่อง '+(i+1)+(s?' · '+saveLabel(s.state):'');
        subtitle.textContent=s ? s.state.name+' · '+new Date(s.at).toLocaleString('th-TH',{dateStyle:'short',timeStyle:'short'}) : 'ว่าง';
        info.append(title,document.createElement('br'),subtitle);
        if(s){
          const last=s.state.history?.at(-1), thumb=document.createElement('i');
          const text=document.createElement('span');text.className='slot-line';
          text.textContent=last?.text || s.label;
          info.append(text);thumb.className='slot-thumb';info.prepend(thumb);
          const scene=story.nodes[s.state.current] || story.nodes[last?.id];
          const file=story.album.find(x=>x.id===scene?.art)?.file;
          if(file)thumb.style.backgroundImage='url("'+file+'")';
          else sceneUrl(scene?.bg||'classroom').then(url=>{if(url)thumb.style.backgroundImage='url("'+url+'")'});
        }
        r.append(info);
        if(!fromTitle){
          const saveB=document.createElement('button');saveB.textContent=s?'บันทึกทับ':'บันทึก';
          saveB.onclick=()=>{
            if(s && !confirm('บันทึกทับช่อง '+(i+1)+' ของ '+s.state.name+' ใช่ไหม'))return;
            const all=readSlots();
            all[i]={at:Date.now(),day:state.day,label:$('chapter-label').textContent,state};
            try {localStorage.setItem('journey-slots', JSON.stringify(all)); toast('บันทึกลงช่อง '+(i+1)+' แล้ว','info');}
            catch {toast('บันทึกไม่สำเร็จ โปรดตรวจพื้นที่เก็บข้อมูล','warn');}
            draw();
          };
          r.append(saveB);
        }
        const loadB=document.createElement('button');loadB.textContent='โหลด';loadB.disabled=!s;
        loadB.setAttribute('aria-label','โหลดช่อง '+(i+1));
        loadB.onclick=()=>{
          state=restoreState(s.state);
          window.JourneyAudio?.start();
          el.start.classList.add('hidden');el.modal.classList.add('hidden');el.summary.classList.add('hidden');
          stopReading(); save(); resume();
        };
        r.append(loadB);box.append(r);
      }
      const note=document.createElement('p');note.className='start-note';
      note.textContent='เมื่อโหลดช่องที่เลือก เกมจะบันทึกอัตโนมัติต่อจากจุดนั้น';box.append(note);
    };
    draw();openModal(fromTitle?'โหลดเกม':'บันทึกเกม',box);
  }
  const tools = document.createElement('div'); tools.className = 'read-tools';
  for (const [id, label, fn] of [
    ['tool-log', 'ย้อนอ่าน', () => showHistory()],
    ['tool-auto', 'อัตโนมัติ', toggleReading],
    ['tool-skip', 'ข้ามที่อ่านแล้ว', () => { if(autoAdvance)toggleReading();
      if(skipMode){setSkip(false);clearTimeout(autoTimer);return;}
      if(!el.next.dataset.next||el.next.classList.contains('hidden'))return;
      setSkip(true);finishText();el.next.click(); }],
    ['tool-save', 'บันทึก', () => showSlots()],
  ]) { const b = document.createElement('button'); b.type = 'button'; b.id = id; b.textContent = label; b.onclick = e => { e.stopPropagation(); if (state) fn(); }; tools.append(b); }
  el.dialogue.querySelector('.dialogue-footer').prepend(tools);
  reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false;
  try{const motion=localStorage.getItem('journey-reduce');if(motion!==null)reduceMotion=motion==='true';}catch{}
  el.app.classList.toggle('reduced-motion', reduceMotion);
  const prior=saved();
  const ticket=$('ticket'), enter=$('new-trip');
  function setup(open){
    ticket.hidden=!open;
    el.start.classList.toggle('choosing',open);
    (open?$('player-name'):enter).focus({preventScroll:true});
    if(open)$('player-name').select();
  }
  enter.onclick=()=>setup(true);
  $('load-trip').hidden=!readSlots().some(Boolean);
  $('load-trip').onclick=()=>showSlots(true);
  $('player-name').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('start-btn').focus();}});
  window.addEventListener('pagehide',()=>{if(window.importingSave)return;try{localStorage.setItem('journey-read',JSON.stringify([...readSet]));}catch{}});
  if(prior)$('replace-note').hidden=false;
  $('return-title').onclick=()=>setup(false);
  if(prior){
    el.continue.classList.remove('hidden');
    el.continue.textContent=prior.current==='finished'?'ดูบทสรุปอีกครั้ง':'เล่นต่อ · '+saveLabel(prior);
    enter.textContent='เริ่มเกมใหม่';
    const late=prior.era==='after'||prior.current==='finished'||prior.memories?.['album-tears'];
    if(late||prior.items?.ring){
      el.start.dataset.loss=late?'two':'one';
      $('night-line').textContent=late?'ที่นั่งข้าง ๆ ยังว่างอยู่':'ฝนตกอีกแล้ว มิ้ว';
    }
  }
})();
