/* Evening chat on the old home computer. Phones are not allowed at school, so after dinner the friends
   find each other online. JourneyChat.play(def, api) → Promise<{effects, goto}>.
   def.menu: show the buddy list for tonight (story.chatsFor(state)) and play the chat the player picks.
   A chat script is a list of steps:
     ['nut', 'ข้อความ']                 a message (from 'me' is the player)
     ['nut', 'ข้อความ', {nudge: true}]  a message that shakes the window
     {sys: 'นัท ออฟไลน์'}               a grey system line
     {choice: [{text, effects, reply: [...steps]}]}   the player picks what to type
   Every reply the player picks is typed into the box letter by letter, then sent. */
(() => {
  'use strict';
  const story = window.JOURNEY_STORY;
  const sfx = (n, d) => window.JourneyAudio?.play(n, d);
  const h = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Chats tonight: story.chats entries whose day window, era and requirement fit, one per friend, not seen yet.
  story.chatsFor = state => {
    const era = state.era || null, seen = state.seenChats || {};
    const ok = c => !seen[c.id] && (c.era || null) === era && (c.from == null || (era ? state.day >= c.from : state.day <= c.from))
      && (c.until == null || (era ? state.day <= c.until : state.day >= c.until)) && (!c.when || c.when(state));
    const out = [];
    for (const c of story.chats || []) if (ok(c) && !out.some(x => x.who === c.who)) out.push(c);
    return out;
  };

  function play(def, api) {
    const state = api.state, T = t => api.replaceText(t || '');
    return new Promise(resolve => {
      const effects = [];
      const wrap = h('div', 'chat-wrap'), win = h('div', 'chat-win');
      const bar = h('div', 'chat-bar');
      bar.append(h('b', 'chat-app', '💬 แชทกับเพื่อน'), h('small', 'chat-clock', '20:' + String(10 + (state.day * 7) % 49).padStart(2, '0') + ' น.'));
      const body = h('div', 'chat-body'), side = h('aside', 'chat-side'), main = h('div', 'chat-main');
      const head = h('div', 'chat-head'), log = h('div', 'chat-log'), typing = h('div', 'chat-typing hidden');
      const picks = h('div', 'chat-picks'), inputRow = h('div', 'chat-input'), box = h('div', 'chat-box'), send = h('button', 'chat-send', 'ส่ง');
      send.type = 'button'; send.disabled = true;
      inputRow.append(box, send);
      main.append(head, log, typing, picks, inputRow);
      body.append(side, main);
      win.append(bar, body); wrap.append(win);
      document.getElementById('app').append(wrap);
      requestAnimationFrame(() => wrap.classList.add('in'));
      // Clicking the log hurries the friend along.
      let hurry = null;
      log.onclick = () => hurry?.();
      const wait = ms => new Promise(r => { const t = setTimeout(r, reduce ? 0 : ms); hurry = () => { clearTimeout(t); r(); }; });
      const scroll = () => { log.scrollTop = log.scrollHeight; };

      function buddyList(list, onPick) {
        side.replaceChildren(h('p', 'chat-side-title', 'เพื่อนออนไลน์'));
        const all = story.chatBuddies?.(state) || [];
        for (const b of all) {
          const chat = list.find(c => c.who === b.who);
          // An offline friend can still be written to when a chat says so (messages stay unread).
          const row = h('button', 'chat-buddy' + (chat ? (chat.offline ? ' offline open' : ' online') : ' offline'));
          row.type = 'button'; row.style.setProperty('--c', api.color(b.who) || '#ccc');
          const face = h('i'); face.dataset.portrait = b.who; const url = api.faceUrl(b.who,state.era==='after' && b.who==='jet'?'sad':'smile'); if (url) face.style.backgroundImage = `url("${url}")`;
          const txt = h('span'); txt.append(h('b', '', api.castName(b.who)), h('small', '', T(chat && !chat.offline ? chat.status || 'ออนไลน์' : b.status || 'ออฟไลน์')));
          row.append(face, txt);
          if (chat && onPick) row.onclick = () => onPick(chat); else row.disabled = true;
          side.append(row);
        }
      }
      function setHead(who) {
        head.replaceChildren();
        const face = h('i'); face.dataset.portrait = who; const url = api.faceUrl(who,state.era==='after' && who==='jet'?'sad':'smile'); if (url) face.style.backgroundImage = `url("${url}")`;
        face.style.setProperty('--c', api.color(who) || '#ccc');
        head.append(face, h('b', '', api.castName(who)));
      }
      function bubble(from, text, extra = {}) {
        const mine = from === 'me';
        const row = h('div', 'chat-msg' + (mine ? ' me' : ''));
        if (!mine) row.style.setProperty('--c', api.color(from) || '#ccc');
        const name = h('small', 'chat-name', mine ? T('{name}') : api.castName(from));
        const b = h('p', 'chat-text', T(text));
        row.append(name, b);
        if (extra.unread) row.append(h('small', 'chat-unread', 'ยังไม่ได้อ่าน'));
        log.append(row); scroll();
        if (extra.nudge && !reduce) { win.classList.remove('nudge'); void win.offsetWidth; win.classList.add('nudge'); sfx('thud'); }
      }
      async function incoming(from, text, extra) {
        if (extra?.pause) await wait(extra.pause);
        typing.textContent = `${api.castName(from)} กำลังพิมพ์...`;
        typing.classList.remove('hidden'); scroll();
        sfx('type');
        await wait(Math.min(2600, 500 + T(text).length * 32));
        typing.classList.add('hidden');
        bubble(from, text, extra);
        sfx('pop');
        await wait(260);
      }
      // The player's line is typed into the box first, then sent.
      async function typeOut(text) {
        const t = T(text);
        box.textContent = '';
        if (!reduce) for (let i = 0; i < t.length; i++) {
          box.textContent = t.slice(0, i + 1);
          if (i % 3 === 0) sfx('tick');
          await new Promise(r => setTimeout(r, 26));
        }
        box.textContent = t;
        send.disabled = false; send.classList.add('ready');
        await new Promise(r => { send.onclick = r; setTimeout(r, reduce ? 0 : 520); });
        send.disabled = true; send.classList.remove('ready');
        box.textContent = '';
        bubble('me', text); sfx('whoosh');
        await wait(300);
      }
      function choose(options) {
        return new Promise(r => {
          picks.replaceChildren(h('small', 'chat-picks-title', 'พิมพ์ตอบว่า...'));
          for (const o of options) {
            const b = h('button', 'chat-pick', T(o.text)); b.type = 'button';
            if (o.require && !window.JourneyCheck?.(o.require)) { b.disabled = true; b.classList.add('locked'); b.title = T(o.lockHint || ''); b.textContent = '🔒 ' + T(o.lockHint || o.text); }
            b.onclick = () => { picks.replaceChildren(); r(o); };
            picks.append(b);
          }
          scroll();
        });
      }
      async function run(steps) {
        for (const st of steps || []) {
          if (Array.isArray(st)) {
            const [from, text, extra = {}] = st;
            if (from === 'me') await typeOut(text); else await incoming(from, text, extra);
          } else if (st.sys) { log.append(h('p', 'chat-sys', T(st.sys))); scroll(); await wait(500); }
          else if (st.choice) {
            const o = await choose(st.choice);
            if (o.effects) effects.push(o.effects);
            await typeOut(o.text);
            await run(o.reply);
            if (o.goto) return o.goto;
          }
        }
        return null;
      }
      function close(goto) {
        picks.replaceChildren();
        const off = h('button', 'chat-off', 'ปิดคอม เข้านอน'); off.type = 'button';
        off.onclick = () => { wrap.classList.remove('in'); sfx('tick'); setTimeout(() => { wrap.remove(); resolve({effects, goto}); }, 260); };
        picks.append(off); scroll();
      }
      async function start(chat) {
        (state.seenChats ||= {})[chat.id] = true;
        setHead(chat.who);
        buddyList(story.chatsFor(state).concat(chat), null);
        side.querySelectorAll('.chat-buddy').forEach(b => b.classList.toggle('active', b.querySelector('b')?.textContent === api.castName(chat.who)));
        log.replaceChildren(h('p', 'chat-sys', T(chat.opening || `${api.castName(chat.who)} เข้าสู่ระบบ`)));
        const goto = await run(chat.script);
        close(goto);
      }
      sfx('chime');
      if (def.menu) {
        const list = story.chatsFor(state);
        head.replaceChildren(h('b', '', 'คืนนี้จะคุยกับใครดี'));
        log.replaceChildren(h('p', 'chat-sys', list.length ? 'คอมเครื่องเก่าเปิดติดแล้ว เสียงพัดลมในเครื่องดังกว่าเสียงทีวี เลือกเพื่อนทางซ้ายได้หนึ่งคน' : 'คืนนี้ไม่มีใครออนไลน์'));
        buddyList(list, chat => start(chat));
        if (!list.length) close(null);
      } else start(def);
    });
  }
  window.JourneyChat = {play};
})();
