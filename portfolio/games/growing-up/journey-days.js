/* Day structure: cast/face registry, places, which days are played, fixed events per day, time-skip
   narration, and a small script format that compiles dialogue scenes into story nodes. */
(() => {
  'use strict';
  const story = window.JOURNEY_STORY;
  const n = story.nodes;

  // Faces map a mood name to a file in assets/faces. Moods without dedicated art point at the closest
  // existing face; swap the file name here when new art arrives and every scene picks it up.
  story.cast = {
    jet: {name: 'เจ็ท', color: '#8fc1ff', faces: {
      neutral: 'jet-neutral', smile: 'jet-smile', laugh: 'jet-laugh', surprised: 'jet-surprised', shock: 'jet-surprised',
      angry: 'jet-angry', serious: 'jet-angry', blush: 'jet-blush', cry: 'jet-cry', sad: 'jet-think', think: 'jet-think',
      worried: 'jet-worried', pout: 'jet-angry', gentle: 'jet-smile', smirk: 'jet-smile', proud: 'jet-laugh', playful: 'jet-playful', withdrawn: 'jet-withdrawn'}},
    mew: {name: 'มิ้ว', color: '#ffb3c8', faces: {
      neutral: 'mew-smile', smile: 'mew-smile', gentle: 'mew-smile', laugh: 'mew-laugh', surprised: 'mew-shock', shock: 'mew-shock',
      sad: 'mew-sad', cry: 'mew-cry', blush: 'mew-shy', shy: 'mew-shy', pout: 'mew-pout', angry: 'mew-pout',
      worried: 'mew-worried', serious: 'mew-worried', think: 'mew-sad', umbrella: 'mew-umbrella', milk: 'mew-milk'}},
    nut: {name: 'นัท', color: '#ffd27a', faces: {
      neutral: 'nut-smirk', smile: 'nut-smirk', smirk: 'nut-smirk', gentle: 'nut-smirk', blush: 'nut-smirk', laugh: 'nut-laugh',
      surprised: 'nut-shock', shock: 'nut-shock', annoyed: 'nut-annoyed', angry: 'nut-annoyed', pout: 'nut-annoyed',
      sad: 'nut-sad', worried: 'nut-sad', cry: 'nut-cry', serious: 'nut-serious', think: 'nut-serious'}},
    prapha: {name: 'ปภา', color: '#9fe0b8', faces: {
      neutral: 'prapha-neutral', serious: 'prapha-neutral', think: 'prapha-neutral', smile: 'prapha-smile', gentle: 'prapha-smile',
      laugh: 'prapha-laugh', angry: 'prapha-angry', pout: 'prapha-angry', worried: 'prapha-worried', surprised: 'prapha-worried',
      shock: 'prapha-worried', sad: 'prapha-worried', blush: 'prapha-blush', cry: 'prapha-cry'}},
    ying: {name: 'ยิ่ง', color: '#ffad7a', faces: {
      neutral: 'ying-smile', smile: 'ying-smile', laugh: 'ying-laugh', awkward: 'ying-awkward', worried: 'ying-awkward',
      sad: 'ying-awkward', serious: 'ying-serious', angry: 'ying-serious', think: 'ying-serious', cry: 'ying-cry',
      surprised: 'ying-shock', shock: 'ying-shock', gentle: 'ying-gentle', blush: 'ying-gentle'}},
    // Fers is drawn small (kindergarten) in sitting/lying poses on the same stance canvas.
    fers: {name: 'เฟิส', color: '#c9b6ff', faces: {
      neutral: 'fers-robot', smile: 'fers-robot', laugh: 'fers-hug', proud: 'fers-robot', hug: 'fers-hug',
      draw: 'fers-draw', think: 'fers-draw', sleepy: 'fers-sleepy', sad: 'fers-sleepy', sick: 'fers-sleepy'}},
    // Adults only exist as half-body art, so they always appear as a close-up while speaking.
    teacher: {name: 'ครูสมศรี', color: '#d8d0c8', faces: {
      neutral: 'teacher-b-scold', serious: 'teacher-b-scold', angry: 'teacher-b-scold', smile: 'teacher-b-tired',
      tired: 'teacher-b-tired', surprised: 'teacher-b-scold', shock: 'teacher-b-scold', worried: 'teacher-b-tired', sad: 'teacher-b-tired'}},
    bas: {name: 'บาส', color: '#c98a6a', faces: {
      neutral: 'bas-b-smug', smug: 'bas-b-smug', smirk: 'bas-b-stickers', angry: 'bas-b-stop', shock: 'bas-b-shock',
      surprised: 'bas-b-shock', awkward: 'bas-b-awkward', sad: 'bas-b-toy'}},
    auntie: {name: 'ป้าร้านขนม', color: '#e8c9a0', faces: {}},
  };
  const fileFor = (who, face) => face?.startsWith('b-') ? `${who}-${face}` : story.cast[who]?.faces?.[face] || story.cast[who]?.faces?.neutral;

  story.slotTimes = ['07:30', '12:10', '16:10', '19:30'];
  story.placeTimes = {
    gate: ['07:15', '12:25', '16:20'], field: ['07:55', '12:20', '16:30'], classroom: ['07:40', '12:35', '16:00'],
    corridor: ['07:35', '12:15', '16:05'], library: ['07:45', '12:30', '15:50'], canteen: ['07:20', '12:05', '15:55'],
    tree: ['07:25', '12:20', '16:40'], computer: ['08:10', '12:40', '16:15'], stairs: ['07:50', '12:15', '16:10'], road: ['07:05', '12:45', '17:10'], home: [null, null, null, '19:30'],
  };
  story.places = {
    classroom: {name: 'ห้องเรียน ป.4', icon: '✎', bg: 'classroom'},
    corridor: {name: 'ระเบียงหน้าห้อง', icon: '⌂', bg: 'classroom'},
    library: {name: 'ห้องสมุด', icon: '❒', bg: 'classroom'},
    canteen: {name: 'โรงอาหาร', icon: '◍', bg: 'classroom'},
    tree: {name: 'ใต้ต้นไม้ใหญ่', icon: '❦', bg: 'playground'},
    field: {name: 'สนามกีฬา', icon: '◎', bg: 'sports'},
    computer: {name: 'ห้องคอมพิวเตอร์', icon: '▣', bg: 'computer'},
    gate: {name: 'หน้าโรงเรียน · ร้านป้า', icon: '☂', bg: 'snack'},
    road: {name: 'ทางกลับบ้าน', icon: '↝', bg: 'snack'},
    stairs: {name: 'ใต้บันไดอาคารเรียน', icon: '⌇', bg: 'empty'},
    home: {name: 'ที่บ้าน', icon: '⌂', bg: 'home'},
  };

  // Played days. The first four run back to back so the player settles in; after that time jumps.
  story.schedule = [90, 89, 88, 87, 84, 80, 75, 73, 68, 64, 60, 54, 49, 45, 37, 33, 30, 21, 14, 10, 7, 3, 1];

  // Fixed events: which slot of the day they take (0 morning, 1 lunch, 2 after school).
  const eventSlot = {84: 0, 80: 1, 75: 1, 73: 2, 68: 2, 64: 2, 60: 1, 54: 0, 49: 2, 45: 2, 37: 2, 33: 0, 30: 2, 21: 1, 14: 2, 10: 2, 7: 1, 3: 2, 1: 2};
  const base = {75: ['sports', 'sports1', 'งานกีฬาสี'], 45: ['camp', 'camp1', 'ค่ายลูกเสือ'], 7: ['umbrella', 'umbrella1', 'ร่มสีฟ้า'], 1: ['storm', 'storm1', 'วันฝนตก']};
  story.events = {};
  for (const [day, [key, node]] of Object.entries(story.calendar || {})) {
    story.events[day] = {key, node, slot: eventSlot[day] ?? 2, title: n[node]?.chapter || n[node]?.caption?.replace(/^DAY \d+ · /, '') || 'เหตุการณ์'};
  }
  for (const [day, [key, node, title]] of Object.entries(base)) story.events[day] = {key, node, slot: eventSlot[day] ?? 2, title};

  story.sceneAlias = {};
  story.days = story.days || {};
  story.scenes = story.scenes || {};
  story.bondScenes = story.bondScenes || [];
  story.skipText = story.skipText || {};

  // Day 90 is the opening: morning in class, lunch on the map, then the walk home with Fers.
  n.firsthome_3.next = '@slot1';
  story.days[90] = {fixed: {2: 'firsthome_4'}, fixedTitle: {2: 'เดินกลับบ้านผ่านร้านป้า'}, slots: [[], [], []]};

  /* ---------- Scene script compiler ----------
     scene(id, {place, slot, title, teaser, who:[...], bg, cast:['jet:smile', ...], lines:[...], choice:{...}})
     A line is [speaker, text, extra?]:
       'jet:laugh'  character speaks with that face (joins the stage if absent; max three on stage)
       'jet'        speaks keeping the current face
       ''           narration
       'me'         the player speaks
     extra: {faces:{mew:'shy'}, exit:'nut', mood:'...', fx:'glow', action:'...', textFemale:'...'}  */
  function parse(token) { const [who, face] = String(token).split(':'); return {who, face}; }
  function compileLines(prefix, lines, ctx, end) {
    const ids = lines.map((_, i) => `${prefix}${i + 1}`);
    lines.forEach(([token, text, extra = {}], i) => {
      const {who, face} = parse(token);
      for (const out of [].concat(extra.exit || [])) ctx.cast = ctx.cast.filter(c => c.who !== out);
      for (const [w, f] of Object.entries(extra.faces || {})) {
        const member = ctx.cast.find(c => c.who === w);
        if (member) member.face = f; else ctx.cast.push({who: w, face: f});
      }
      const speaking = who && who !== 'me' && story.cast[who];
      if (speaking && story.cast[who].faces && Object.keys(story.cast[who].faces).length) {
        let member = ctx.cast.find(c => c.who === who);
        if (!member) { member = {who, face: face || 'neutral'}; ctx.cast.push(member); if (ctx.cast.filter(c => !/-b-/.test(fileFor(c.who, c.face))).length > 3) ctx.cast.shift(); }
        if (face) member.face = face;
      }
      // A close-up only lasts for its own line: the next line puts that character back in a standing face.
      const closeups = ctx.cast.filter(c => c.face?.startsWith('b-') && c.who !== who);
      for (const c of closeups) c.face = ctx.lastStand?.[c.who] || 'neutral';
      // Close-ups returning to a standing pose can push the stage past three: the oldest non-speaker leaves.
      while (ctx.cast.filter(c => !/-b-/.test(fileFor(c.who, c.face))).length > 3) ctx.cast.splice(Math.max(0, ctx.cast.findIndex(c => c.who !== who && !/-b-/.test(fileFor(c.who, c.face)))), 1);
      for (const c of ctx.cast) if (!c.face?.startsWith('b-')) (ctx.lastStand ||= {})[c.who] = c.face;
      for (const c of ctx.cast) ctx.faceUrls.add(`assets/faces/${fileFor(c.who, c.face)}.webp`);
      n[ids[i]] = {
        bg: extra.bg || ctx.bg, rain: ctx.rain, place: ctx.place, who: who || undefined,
        speaker: who === 'me' ? '{name}' : speaking ? story.cast[who].name : 'ผู้บรรยาย',
        text: who === 'me' && !/^[(（]/.test(text) ? `“${text}”` : text,
        textFemale: extra.textFemale, mood: extra.mood, fx: extra.fx, action: extra.action, sfx: extra.sfx, music: extra.music || ctx.music,
        cast: ctx.cast.map(c => ({who: c.who, face: c.face, focus: c.who === who})),
        time: ctx.time, lineIdx: (ctx.lineBase || 0) + i, sceneStart: i === 0 && !ctx.lineBase,
        next: i === lines.length - 1 ? end : ids[i + 1],
      };
      if (extra.bg) ctx.bg = extra.bg;
    });
    return ids[0];
  }
  // Used to rewrite older hand-built nodes in the same script format (see journey-events-talk.js).
  story.compileLines = (prefix, lines, opts, end) =>
    compileLines(prefix, lines, {faceUrls: new Set(), ...opts, cast: (opts.cast || []).map(parse)}, end);
  function scene(id, def) {
    const place = story.places[def.place] || story.places.classroom;
    const ctx = {bg: def.bg || place.bg, rain: def.rain, place: def.place, music: def.music, time: def.time, cast: (def.cast || []).map(parse), faceUrls: new Set()};
    const end = def.choice ? `${id}_choice` : '@turn';
    def.start = compileLines(`${id}_`, def.lines, ctx, end);
    n[def.start].transition = true;
    const who = new Set(def.who || []);
    for (const c of ctx.cast) who.add(c.who);
    if (def.choice) {
      const atChoice = ctx.cast.map(c => ({...c}));
      n[`${id}_choice`] = {bg: ctx.bg, rain: ctx.rain, speaker: 'ผู้บรรยาย', text: def.choice.prompt, heading: def.choice.heading || def.title,
        hint: def.choice.hint, allowWrite: def.choice.allowWrite !== false, cast: atChoice.map(c => ({...c, focus: false})),
        choices: def.choice.options.map((o, i) => {
          const branch = () => ({...ctx, cast: atChoice.map(c => ({...c})), lineBase: def.lines.length + 1});
          if (o.game) {
            // Mini-game option: intro line → game → win or lose lines.
            const gid = `${id}_o${i + 1}_g`;
            const win = compileLines(`${id}_o${i + 1}_w`, o.win.lines, branch(), '@turn');
            const lose = compileLines(`${id}_o${i + 1}_l`, o.lose.lines, branch(), '@turn');
            n[gid] = {bg: ctx.bg, rain: ctx.rain, speaker: 'ผู้บรรยาย', text: o.game.intro, cast: atChoice.map(c => ({...c, focus: false})),
              game: {...o.game, win, lose, effectsWin: o.win.effects, effectsLose: o.lose.effects}};
            return {text: o.text, hint: o.hint, effects: o.effects, goto: gid, game: true, require: o.require, lockHint: o.lockHint, unlockNote: o.unlockNote, textFemale: o.textFemale};
          }
          const goto = compileLines(`${id}_o${i + 1}_`, o.lines, branch(), '@turn');
          return {text: o.text, hint: o.hint, effects: o.effects, goto, require: o.require, lockHint: o.lockHint, unlockNote: o.unlockNote, textFemale: o.textFemale};
        })};
      def.preview = def.choice.options.reduce((acc, o) => { for (const [k, v] of Object.entries({...o.effects, ...o.win?.effects})) if (typeof v === 'number' && v > 0) acc[k] = 1; return acc; }, {});
      def.hasGame = def.choice.options.some(o => o.game);
    }
    def.who = def.who || [...who].filter(w => story.cast[w] && Object.keys(story.cast[w].faces).length);
    def.faceUrls = [...ctx.faceUrls];
    story.scenes[id] = def;
    if (def.pool != null) ((story.pool ||= [[], [], [], []])[def.pool] ||= []).push(id);
    else if (def.bond) story.bondScenes.push({id, ...def.bond, slots: def.slots});
    else if (def.day) {
      const day = story.days[def.day] ||= {slots: [[], [], []]};
      day.slots ||= [[], [], [], []];
      (day.slots[def.slot] ||= []).push(id);
    }
    return id;
  }
  story.scene = scene;

  // Narration shown right after the calendar flips, for the longer jumps.
  Object.assign(story.skipText, {
    84: 'สามวันผ่านไปเร็วกว่าที่คิด คุณเริ่มจำได้ว่าโต๊ะไหนโยกเยก ใครชอบนมรสอะไร และนัทจะมาสายทุกวันพุธ เสียงในห้องเรียนไม่ใช่เสียงของคนแปลกหน้าอีกแล้ว',
    80: 'ฝนตกสั้นๆ สองวันติด สนามเป็นโคลนจนครูพละยกเลิกคาบ เด็กทั้งห้องเลยหาเกมเล่นกันเองหลังห้อง ส่วนคุณยังจดเรื่องเล็กๆ ลงสมุดทุกเย็น',
    75: 'ทั้งโรงเรียนเริ่มซ้อมเชียร์ เสียงกลองจากสนามดังทุกเย็น เจ็ทแอบเอาลวดกับไม้ไผ่มาประกอบป้ายสี ปภาร่างตารางซ้อมให้ทั้งห้อง',
  });
})();
