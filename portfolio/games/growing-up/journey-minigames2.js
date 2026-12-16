/* Six more mini-games, one per friend's world: mixing Mew's after-rain sky, giving change at her mother's
   stall, cueing Nut's radio show, keeping Ying's wok at the right heat, wiring Jet's old radio, and finding
   the kittens under the stairs. Each returns {win, score, stars} like the originals. */
(() => {
  'use strict';
  const G = window.JourneyGames;
  if (!G?.register) return;
  const {h, wait, shuffle, sfx, countdown} = G.kit;
  const race = (ui, work) => Promise.race([work, new Promise(r => { ui.skip.onclick = () => r(null); })]);

  // ---------- Mew · mix the sky after rain ----------
  async function paint(ui) {
    const target = {blue: 3, white: 4, yellow: 1};
    const rgb = {blue: [79, 150, 226], white: [250, 250, 248], yellow: [247, 214, 92]};
    const mix = c => { const n = c.blue + c.white + c.yellow || 1; return [0, 1, 2].map(i => Math.round((c.blue * rgb.blue[i] + c.white * rgb.white[i] + c.yellow * rgb.yellow[i]) / n)); };
    const css = a => `rgb(${a.join(',')})`;
    const box = h('div', 'pt-box'), swatches = h('div', 'pt-swatches');
    const goal = h('div', 'pt-sw goal'), mine = h('div', 'pt-sw mine');
    goal.style.background = css(mix(target)); goal.append(h('small', '', 'ท้องฟ้าหลังฝน'));
    mine.append(h('small', '', 'จานสีของคุณ'));
    swatches.append(goal, mine);
    const drops = {blue: 0, white: 0, yellow: 0};
    const row = h('div', 'pt-row');
    const meter = h('div', 'pt-meter'), fill = h('i'); meter.append(fill);
    const refresh = () => {
      const total = drops.blue + drops.white + drops.yellow;
      mine.style.background = total ? css(mix(drops)) : '#ffffff10';
      const a = mix(drops), b = mix(target), d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
      fill.style.width = Math.max(0, 100 - d) + '%';
      return d;
    };
    for (const [k, label] of [['blue', 'ฟ้า'], ['white', 'ขาว'], ['yellow', 'เหลือง']]) {
      const b = h('button', 'pt-drop ' + k, '+ ' + label); b.type = 'button';
      b.onclick = () => { drops[k]++; sfx('drip'); refresh(); };
      row.append(b);
    }
    const wash = h('button', 'mg-btn', 'ล้างจาน'); wash.type = 'button';
    wash.onclick = () => { drops.blue = drops.white = drops.yellow = 0; sfx('splash'); refresh(); };
    const send = h('button', 'mg-btn primary', 'ระบายเลย!'); send.type = 'button';
    const acts = h('div', 'pt-acts'); acts.append(wash, send);
    box.append(swatches, h('small', 'pt-label', 'สีใกล้เคียงแค่ไหน'), meter, row, acts); ui.stage.append(box);
    refresh();
    await countdown(ui); ui.startTimer();
    const out = await race(ui, Promise.race([new Promise(r => { send.onclick = () => r('send'); }), ui.time]));
    const d = refresh();
    const win = out === 'send' && d < 22;
    if (win) sfx('sparkle');
    return {win, score: Math.max(0, Math.round(100 - d)), stars: !win ? (d < 40 ? 1 : 0) : d < 8 ? 3 : d < 15 ? 2 : 1};
  }

  // ---------- Mew's mother's stall · give the right change ----------
  async function change(ui) {
    const stall = h('div', 'ch-stall'), ticket = h('div', 'ch-ticket'), opts = h('div', 'ch-opts');
    const dots = h('div', 'fl-rounds'); for (let i = 0; i < 5; i++) dots.append(h('i'));
    const bar = h('div', 'qz-bar'), fill = h('i'); bar.append(fill);
    stall.append(ticket, bar, opts, dots); ui.stage.append(stall);
    await countdown(ui);
    const goods = [['ผักบุ้ง 2 กำ', 10], ['ฟักทอง 1 ลูก', 15], ['แตงกวา 3 ลูก', 10], ['พริก 1 ถุง', 5], ['ผักกาด 2 หัว', 14], ['ถั่วฝักยาว', 12], ['มะนาว 4 ลูก', 8]];
    let right = 0, skipped = false;
    ui.skip.onclick = () => { skipped = true; opts.querySelector('button')?.click(); };
    for (let k = 0; k < 5 && !skipped; k++) {
      const [item, price] = goods[Math.random() * goods.length | 0];
      const paid = [20, 20, 50, 100][Math.random() * 4 | 0];
      const answer = paid - price;
      ticket.innerHTML = `<b>${item}</b><span>ราคา ${price} บาท · ลูกค้าจ่าย ${paid} บาท</span><small>ทอนเท่าไหร่?</small>`;
      ticket.classList.remove('in'); void ticket.offsetWidth; ticket.classList.add('in');
      fill.classList.remove('run'); void fill.offsetWidth; fill.style.animationDuration = '6s'; fill.classList.add('run');
      const choices = shuffle([answer, answer + 5, Math.max(1, answer - 5), answer + 10].filter((v, i, a) => a.indexOf(v) === i)).slice(0, 3);
      if (!choices.includes(answer)) choices[0] = answer;
      opts.replaceChildren();
      const picked = await new Promise(r => {
        const tm = setTimeout(() => r(-1), 6000);
        shuffle(choices).forEach((v, j) => { const b = h('button', 'ch-coin', v + ' บาท'); b.type = 'button'; b.style.setProperty('--i', j); b.onclick = () => { clearTimeout(tm); r(v); }; opts.append(b); });
      });
      const good = !skipped && picked === answer;
      if (good) { right++; sfx('coin'); } else sfx('warn');
      dots.children[k].className = good ? 'win' : 'lose';
      ui.setStatus(good ? 'ทอนถูก! ลูกค้ายิ้ม' : picked === -1 ? 'ลูกค้ารอนานไป' : `ต้องทอน ${answer} บาท`, good ? 'good' : 'bad');
      await wait(800);
    }
    return {win: !skipped && right >= 4, score: right, stars: right >= 5 ? 3 : right === 4 ? 2 : right >= 2 ? 1 : 0};
  }

  // ---------- Nut · cue the radio show ----------
  async function radio(ui) {
    const desk = h('div', 'rd-desk'), lane = h('div', 'rd-lane'), line = h('i', 'rd-hit');
    lane.append(line);
    const count = h('div', 'rd-count');
    const btn = h('button', 'mg-btn primary big', 'กด!'); btn.type = 'button';
    desk.append(lane, count, btn); ui.stage.append(desk);
    await countdown(ui);
    const labels = ['เพลง', 'มุก', 'ข่าว', 'เพลง', 'ฝน', 'มุก', 'โฆษณา', 'เพลง'];
    const notes = labels.map((label, i) => ({label, t: 600 + i * 780 + (Math.random() * 260 | 0), hit: null}));
    const travel = 1700, t0 = performance.now();
    for (const nt of notes) { nt.el = h('i', 'rd-note', nt.label); lane.append(nt.el); }
    let hits = 0, done = false;
    const judge = now => {
      const target = notes.find(nt => nt.hit === null && Math.abs(now - t0 - nt.t - travel) < 260);
      if (target) { target.hit = true; hits++; target.el.classList.add('ok'); sfx('pop'); ui.setStatus('ตรงคิว!', 'good'); }
      else { sfx('tick'); ui.setStatus('ยังไม่ถึงคิว', 'bad'); }
      count.textContent = `${hits} / ${notes.length}`;
    };
    btn.onclick = () => judge(performance.now());
    const finished = new Promise(resolve => {
      const tick = now => {
        for (const nt of notes) {
          const p = (now - t0 - nt.t) / travel;
          nt.el.style.left = (100 - p * 82) + '%';
          nt.el.style.opacity = p < 0 || p > 1.25 ? 0 : 1;
          if (nt.hit === null && now - t0 - nt.t - travel > 260) { nt.hit = false; nt.el.classList.add('miss'); }
        }
        if (notes.every(nt => nt.hit !== null) || done) return resolve();
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    count.textContent = `0 / ${notes.length}`;
    const out = await race(ui, finished);
    done = true;
    const win = out !== null && hits >= 6;
    return {win, score: hits, stars: hits >= 8 ? 3 : hits >= 7 ? 2 : hits >= 5 ? 1 : 0};
  }

  // ---------- Ying · keep the wok at the right heat ----------
  async function cook(ui) {
    const wok = h('div', 'ck-wok'), gauge = h('div', 'ck-gauge'), band = h('i', 'ck-band'), needle = h('i', 'ck-needle');
    gauge.append(band, needle);
    const pan = h('div', 'ck-pan', '🍳');
    const asks = h('div', 'ck-asks');
    const fire = h('button', 'mg-btn primary big', 'เติมไฟ'); fire.type = 'button';
    wok.append(pan, gauge, asks, fire); ui.stage.append(wok);
    await countdown(ui);
    let heat = 40, holding = false, inBand = 0, total = 0, added = 0, asked = 0, skipped = false;
    fire.onpointerdown = () => { holding = true; }; fire.onpointerup = fire.onpointerleave = () => { holding = false; };
    ui.skip.onclick = () => { skipped = true; };
    const steps = [['ไข่', ['ไข่', 'ผักบุ้ง', 'ไอติม']], ['ข้าว', ['ข้าว', 'ขนมปัง', 'ไข่']], ['น้ำตาลนิดหนึ่ง', ['น้ำตาลนิดหนึ่ง', 'พริกทั้งถุง', 'น้ำปลาครึ่งขวด']]];
    const askAt = [2500, 6000, 9500];
    const t0 = performance.now(), length = 12000;
    let last = t0;
    await new Promise(resolve => {
      const tick = now => {
        const dt = (now - last) / 1000; last = now;
        heat += (holding ? 34 : -22) * dt + Math.sin(now / 420) * 4 * dt;
        heat = Math.max(0, Math.min(100, heat));
        needle.style.left = heat + '%';
        const ok = heat >= 45 && heat <= 70;
        wok.classList.toggle('good', ok); wok.classList.toggle('hot', heat > 70); total += dt; if (ok) inBand += dt;
        const t = now - t0;
        if (asked < steps.length && t > askAt[asked]) {
          const [want, list] = steps[asked++];
          asks.replaceChildren(h('small', '', `ใส่${want}!`));
          shuffle([...list]).forEach(item => { const b = h('button', 'ck-item', item); b.type = 'button'; b.onclick = () => {
            asks.replaceChildren(); if (item === want) { added++; sfx('crunch'); ui.setStatus(`ใส่${want}แล้ว`, 'good'); } else { sfx('warn'); ui.setStatus(`ยิ่ง: “${item}ไม่ใช่!”`, 'bad'); } }; asks.append(b); });
        }
        if (t >= length || skipped) return resolve();
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    const ratio = total ? inBand / total : 0;
    const win = !skipped && ratio >= .6 && added >= 2;
    return {win, score: Math.round(ratio * 100), stars: !win ? (ratio > .4 ? 1 : 0) : ratio > .8 && added === 3 ? 3 : 2};
  }

  // ---------- Jet · wire the old radio ----------
  async function wire(ui) {
    const board = h('div', 'wr-board'), left = h('div', 'wr-col'), right = h('div', 'wr-col');
    const lines = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); lines.setAttribute('class', 'wr-lines');
    const colors = [['#e2463f', 'แดง'], ['#3f7fc4', 'น้ำเงิน'], ['#f2c14e', 'เหลือง'], ['#4caf72', 'เขียว']];
    const mk = ([c, name], side) => { const b = h('button', 'wr-pin ' + side); b.type = 'button'; b.style.setProperty('--c', c); b.dataset.c = c; b.append(h('small', '', name)); return b; };
    colors.forEach(c => left.append(mk(c, 'l')));
    shuffle([...colors]).forEach(c => right.append(mk(c, 'r')));
    const bulb = h('div', 'wr-bulb', '📻');
    board.append(lines, left, bulb, right); ui.stage.append(board);
    await countdown(ui); ui.startTimer();
    let pick = null, joined = 0, mistakes = 0;
    const draw = (a, b, c) => {
      const r0 = board.getBoundingClientRect(), ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      const l = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      const x1 = ra.right - r0.left, y1 = ra.top + ra.height / 2 - r0.top, x2 = rb.left - r0.left, y2 = rb.top + rb.height / 2 - r0.top;
      l.setAttribute('d', `M${x1} ${y1} C${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2} ${y2} ${x2} ${y2}`); l.setAttribute('stroke', c);
      lines.append(l);
    };
    const done = new Promise(resolve => {
      board.querySelectorAll('.wr-pin').forEach(p => p.onclick = () => {
        if (p.classList.contains('done')) return;
        if (p.classList.contains('l')) { board.querySelectorAll('.wr-pin.l').forEach(x => x.classList.remove('sel')); p.classList.add('sel'); pick = p; sfx('tick'); return; }
        if (!pick) { ui.setStatus('เลือกสายฝั่งซ้ายก่อน', 'bad'); return; }
        if (p.dataset.c === pick.dataset.c) {
          pick.classList.add('done'); p.classList.add('done'); pick.classList.remove('sel'); draw(pick, p, p.dataset.c); pick = null; joined++; sfx('sparkle');
          ui.setStatus(`ต่อแล้ว ${joined}/4`, 'good');
          if (joined === 4) { bulb.classList.add('on'); resolve(true); }
        } else { mistakes++; p.classList.remove('shake'); void p.offsetWidth; p.classList.add('shake'); sfx('warn'); ui.setStatus('สีไม่ตรง ไฟจะช็อต!', 'bad'); }
      });
    });
    const out = await race(ui, Promise.race([done, ui.time.then(() => false)]));
    if (out) { sfx('chime'); await wait(700); }
    const win = !!out && mistakes <= 2;
    return {win, score: joined, stars: !win ? (joined >= 2 ? 1 : 0) : mistakes === 0 ? 3 : 2};
  }

  // ---------- Everyone · find the kittens under the stairs ----------
  async function kittens(ui) {
    const yard = h('div', 'kt-yard');
    const spots = ['📦', '🪣', '🧺', '🌿', '📦', '👟', '🌿', '🪣'];
    const hidden = new Set(shuffle([...spots.keys()]).slice(0, 3));
    const buttons = spots.map((icon, i) => { const b = h('button', 'kt-spot', icon); b.type = 'button'; b.style.setProperty('--i', i); yard.append(b); return b; });
    const info = h('div', 'kt-info');
    ui.stage.append(yard, info);
    await countdown(ui); ui.startTimer();
    // A kitten's ears peek out now and then: the only hint.
    const peek = setInterval(() => { const list = [...hidden].filter(i => !buttons[i].classList.contains('found')); const i = list[Math.random() * list.length | 0]; if (i == null) return; buttons[i].classList.add('peek'); sfx('meow', .15); setTimeout(() => buttons[i].classList.remove('peek'), 450); }, 1600);
    let found = 0, taps = 0;
    info.textContent = 'เหลือแตะได้ 6 ครั้ง';
    const done = new Promise(resolve => {
      buttons.forEach((b, i) => b.onclick = () => {
        if (b.classList.contains('open')) return;
        taps++; b.classList.add('open');
        if (hidden.has(i)) { found++; b.classList.add('found'); b.textContent = '🐱'; sfx('meow'); ui.setStatus(`เจอแล้ว ${found}/3`, 'good'); }
        else { sfx('rustle'); ui.setStatus('ว่างเปล่า...', 'bad'); }
        info.textContent = `เหลือแตะได้ ${Math.max(0, 6 - taps)} ครั้ง`;
        if (found === 3) resolve(true); else if (taps >= 6) resolve(false);
      });
    });
    const out = await race(ui, Promise.race([done, ui.time.then(() => false)]));
    clearInterval(peek);
    const win = !!out;
    return {win, score: found, stars: !win ? (found ? 1 : 0) : taps <= 4 ? 3 : 2};
  }

  G.register('paint', paint, 25, {who: 'mew', face: 'mew-laugh', color: '#ffb3c8', say: 'ผสมสีให้เหมือนท้องฟ้าหลังฝน ฟ้า ขาว แล้วแต้มเหลืองนิดเดียวนะ!'});
  G.register('change', change, 0, {who: 'mew', face: 'mew-smile', color: '#ffb3c8', say: 'ลูกค้ามาแล้ว! ทอนเงินให้ถูก 4 ใน 5 คน แม่ฉันดูอยู่นะ'});
  G.register('radio', radio, 0, {who: 'nut', face: 'nut-laugh', color: '#ffd27a', say: 'คลื่นนัทเอฟเอ็มออกอากาศ! กดตอนคิวเข้าเส้น ต้องตรงคิว 6 ใน 8'});
  G.register('cook', cook, 0, {who: 'ying', face: 'ying-laugh', color: '#ffad7a', say: 'กดค้างเติมไฟ ให้เข็มอยู่ในแถบเขียว แล้วใส่ของตามที่ฉันบอก!'});
  G.register('wire', wire, 25, {who: 'jet', face: 'jet-think', color: '#8fc1ff', say: 'ต่อสายสีเดียวกันซ้ายไปขวา ผิดเกินสองครั้งวิทยุช็อตนะ'});
  G.register('kittens', kittens, 20, {who: 'mew', face: 'mew-smile', color: '#ffb3c8', say: 'ลูกแมวซ่อนอยู่สามตัว สังเกตหูที่โผล่ออกมา แตะได้แค่ 6 ครั้ง!'});
})();
