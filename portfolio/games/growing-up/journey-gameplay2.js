/* Second gameplay layer: energy that forces a choice, gifts you find and give, options that only open
   because of what you did before, and invitations that clash so saying yes to one friend means
   letting another down. The engine reads all of it from the story object. */
(() => {
  'use strict';
  const story = window.JOURNEY_STORY;
  const n = story.nodes;
  const scene = story.scene;

  // Moods some scenes ask for that have no drawing yet point at the closest existing face.
  Object.assign(story.cast.nut.faces, {proud: 'nut-laugh', awkward: 'nut-smirk'});
  Object.assign(story.cast.ying.faces, {pout: 'ying-awkward'});
  Object.assign(story.cast.prapha.faces, {smirk: 'prapha-smile'});
  Object.assign(story.cast.fers.faces, {pout: 'fers-sleepy'});
  Object.assign(story.cast.bas.faces, {serious: 'bas-b-awkward'});

  // ---------- Energy ----------
  // After school is the big outing of the day (2), so a full day of plans no longer fits in four points:
  // the evening call or chat has to be saved for. A free "save your energy" card sits on every daytime map.
  story.sceneCost = def => def?.cost ?? (def?.hasGame ? 2 : (def?.slot ?? def?.pool) === 2 ? 2 : 1);
  story.energy.save = [
    {text: 'นั่งเงียบ ๆ รอเข้าแถว', hint: 'ไม่ใช้แรง · เก็บไว้ใช้ตอนเย็น', place: 'classroom', bg: 'classroom', cost: 0, effects: {},
      outcome: 'คุณนั่งดูเพื่อน ๆ วิ่งเล่นหน้าห้อง เสียงเพลงชาติดังขึ้นพอดีตอนคุณเริ่มง่วง'},
    {text: 'กินข้าวเงียบ ๆ แล้วพักสายตา', hint: 'ไม่ใช้แรง · เก็บไว้ใช้ตอนเย็น', place: 'canteen', bg: 'classroom', cost: 0, effects: {},
      outcome: 'ข้าวผัดกะเพราวันนี้เผ็ดกว่าทุกวัน คุณกินช้า ๆ ฟังเสียงช้อนกระทบถาดไปเรื่อย ๆ'},
    {text: 'กลับบ้านตรง ๆ ไม่แวะที่ไหน', hint: 'ไม่ใช้แรง · คืนนี้จะได้มีแรงคุยกับเพื่อน', place: 'road', bg: 'snack', cost: 0, effects: {},
      outcome: 'คุณเดินกลับบ้านทางเดิม แดดเย็นอุ่นบนหลัง ป้าร้านขนมโบกมือให้ตอนเดินผ่าน'},
  ];

  // ---------- Gifts ----------
  story.gifts = {
    screws: {name: 'น็อตเงาวับ', icon: '🔩', loves: ['jet'], likes: ['prapha']},
    foil: {name: 'สติ๊กเกอร์ฟอยล์', icon: '✨', loves: ['nut'], likes: ['mew', 'ying']},
    crayon: {name: 'ดินสอสีแท่งใหม่', icon: '🖍️', loves: ['mew'], likes: ['jet']},
    bookmark: {name: 'ที่คั่นหนังสือดอกไม้แห้ง', icon: '🔖', loves: ['prapha'], likes: ['mew']},
    sweets: {name: 'ขนมถุงห้าบาท', icon: '🍬', loves: ['ying'], likes: ['nut']},
    bandage: {name: 'พลาสเตอร์ลายการ์ตูน', icon: '🩹', loves: ['ying'], likes: ['jet']},
    cassette: {name: 'เทปคาสเซ็ตม้วนเปล่า', icon: '📼', loves: ['nut'], likes: ['jet']},
    redDrink: {name: 'น้ำแดงถุง', icon: '🥤', loves: ['mew'], likes: ['ying', 'nut']},
    star: {name: 'ดาวกระดาษพับ', icon: '⭐', loves: ['prapha'], likes: ['mew']},
    shell: {name: 'เปลือกหอยลายเกลียว', icon: '🐚', loves: ['mew'], likes: ['prapha']},
    marble: {name: 'ลูกแก้วลายรุ้ง', icon: '🔮', loves: ['jet'], likes: ['nut']},
  };
  // What a won mini-game leaves in your bag.
  const WIN_GIFT = {repair: 'screws', wire: 'screws', flick: 'foil', relay: 'bandage', quiz: 'bookmark', radio: 'cassette',
    paint: 'crayon', cook: 'sweets', change: 'marble', kittens: 'redDrink', umbrella: 'star'};
  story.giftForWin = (state, type) => WIN_GIFT[type] || 'sweets';
  // Mew is never there to give anything to after the rain.
  story.giftFriends = s => ['jet', 'mew', 'ying', 'nut', 'prapha'].filter(k => k !== 'mew' || (!s.era && s.arc === 'ก่อนพายุ'));
  const REACT = {
    jet: {love: ['(พลิกดูในแสงแดดนาน) “...นี่มันเบอร์ที่ฉันหาไม่เจอมาสามวัน ได้มาจากไหนเนี่ย”', '“เก็บไว้ใช้กับของชิ้นต่อไป... ชิ้นสำคัญ”'],
      like: ['“ขอบใจ ...เก็บไว้ก่อนนะ”', '(ใส่กระเป๋าเสื้อ ตบเบา ๆ สองที) “อยู่ตรงนี้แล้ว”'], ok: ['“เอ่อ... ขอบใจ” (ถือไว้อย่างงง ๆ)']},
    mew: {love: ['(ยิ้มกว้างจนตาหยี) “ของฉันจริงเหรอ! จะเก็บไว้ในกล่องของสำคัญเลย!”', '“รู้ได้ไงว่าชอบ! {name}อ่านใจได้เหรอ!”'],
      like: ['“น่ารักจัง ขอบใจนะ”', '“เอาไปอวดแม่ได้ไหม”'], ok: ['“ขอบใจนะ” (ยิ้มให้ แล้วเก็บเข้ากระเป๋า)']},
    ying: {love: ['“โห! อันนี้ต้องแบ่งให้น้องคนเล็ก... ไม่สิ อันนี้ของฉัน ฉันขอเก็บเองสักชิ้น!”', '(กอดคอคุณแน่น) “เพื่อนที่ดีที่สุดในโลก!”'],
      like: ['“ขอบใจ! เดี๋ยวแบ่งน้องด้วย”'], ok: ['“อ้าว ให้ฉันเหรอ ขอบใจนะ”']},
    nut: {love: ['“ท่านผู้ชมครับ! ผมได้รับของขวัญสด ๆ กลางรายการ!” (เสียงสั่นนิด ๆ) “...ขอบใจจริง ๆ นะ”', '“อันนี้ไม่แลกกับใคร สาบาน”'],
      like: ['“ไม่เลว ๆ รับไว้ในนามสถานีนัทเอฟเอ็ม”'], ok: ['“เอาไปทำมุกได้ไหม... ล้อเล่น ขอบใจ”']},
    prapha: {love: ['(มองนาน ไม่พูด แล้วยิ้มออกมาเอง) “...บันทึก: วันนี้ได้ของที่ชอบที่สุด”', '“ฉันจะใช้ให้ดี ไม่ทำหาย ไม่ทำยับ”'],
      like: ['“ขอบใจ... เป็นของที่มีประโยชน์”'], ok: ['“ขอบใจนะ ...ฉันจะหาที่เก็บให้เหมาะ”']},
  };
  story.giftReact = (who, gift, tier, state) => { const l = REACT[who]?.[tier] || []; return l[(state.day + gift.length) % Math.max(1, l.length)] || ''; };
  story.gameTips = {
    repair: 'เจ็ท: “ดูสีก่อน ชิ้นสนิมกับชิ้นงอมันสีขุ่นกว่า”', flick: 'นัท: “อย่ามองนิ้ว มองเข็ม”',
    relay: 'ยิ่ง: “ตะโกนก่อนฉันถึงเส้นนิดหนึ่ง เสียงนายไปช้ากว่าที่คิด”', quiz: 'ปภา: “อ่านคำถามให้จบก่อนกด”',
    radio: 'นัท: “หมุนช้า ๆ ตอนเสียงซ่าเบาลง”', paint: 'มิ้ว: “ระบายจากในออกนอก ไม่เลอะขอบ”', cook: 'ยิ่ง: “ไฟอ่อนดีกว่าไหม้”',
    change: 'ป้า: “นับเหรียญใหญ่ก่อนนะลูก”', wire: 'เจ็ท: “ไล่ตามสีสาย อย่าไล่ตามรู”', kittens: 'มิ้ว: “ค่อย ๆ ยื่น แมวกลัวมือไว”',
    umbrella: 'เจ็ท: “สนิมจะจางเร็วขึ้นตอนท้าย เตรียมนิ้วไว้”',
  };

  // Everyone on stage speaks: in each branch of these scenes, people who say nothing in it step off.
  // Branch lines are named <scene>_o<i>_<n>, <scene>_o<i>_w<n>/_l<n> (game result) or <scene>_x<i>_<n> (added option).
  story.trimSilent = ids => {
    const keys = Object.keys(n);
    for (const id of ids) {
      const groups = {};
      for (const k of keys) {
        if (!k.startsWith(id + '_o') && !k.startsWith(id + '_x')) continue;
        if (!/\d$/.test(k)) continue;
        (groups[k.replace(/\d+$/, '')] ||= []).push(n[k]);
      }
      for (const nodes of Object.values(groups)) {
        const speakers = new Set(nodes.map(x => x.who).filter(Boolean));
        for (const x of nodes) if (x.cast) x.cast = x.cast.filter(c => speakers.has(c.who));
      }
    }
  };

  // ---------- Options that open because of what you did ----------
  // Adds a compiled option to an existing scene's choice. Lines run with whoever is standing at the choice.
  function addOption(sceneId, o) {
    const node = n[`${sceneId}_choice`];
    if (!node) return;
    const i = node.choices.length + 1;
    const goto = story.compileLines(`${sceneId}_x${i}_`, o.lines, {bg: node.bg, rain: node.rain, cast: (node.cast || []).map(c => `${c.who}:${c.face}`)}, '@turn');
    node.choices.push({text: o.text, hint: o.hint, effects: o.effects, goto, require: o.require, lockHint: o.lockHint, unlockNote: o.unlockNote});
  }
  addOption('d60_a_gate', {text: 'ขอไขควง แล้วไขข้อต่อใหม่เอง', hint: 'อย่างที่เจ็ทเคยสอน', effects: {jet: 3, intellect: 1},
    require: {flag: 'jetTaught'}, lockHint: 'ต้องเคยให้เจ็ทสอนใช้ไขควง', unlockNote: 'เจ็ทเคยสอนคุณใช้ไขควง', lines: [
      ['me', '(คลายเกลียวแล้วหมุนกลับครึ่งรอบ แบบที่เจ็ทเคยสอน) หมุนเกินไป เกลียวมันเลยไม่กิน'],
      ['jet:surprised', '“...{you}จำได้ด้วยเหรอ ที่ฉันสอนวันนั้น”'],
      ['prapha:neutral', '(จด) “บันทึก: ทดลองครั้งที่สอง ผู้ช่วยซ่อมเอง ไม่รั่ว”'],
      ['mew:laugh', '“เท้าฉันแห้งแล้ว! ขอบคุณนะช่างคนที่สอง!”'],
      ['jet:smile', '(พยายามไม่ยิ้ม แต่ไม่สำเร็จ) “...ช่างคนที่สองก็ได้ ยังไม่ให้เป็นคนที่หนึ่ง”']]});
  addOption('d64_l_computer', {text: 'เขียนตารางผลัดกันใช้ทีละครึ่งชั่วโมง', hint: 'ใช้สิ่งที่รู้เรื่องคอม', effects: {prapha: 2, jet: 2, intellect: 1},
    require: {intellect: 14}, lockHint: 'ต้องมีความรู้มากกว่านี้', unlockNote: 'ความรู้ของคุณพอจะจัดการเรื่องนี้', lines: [
      ['me', '(เขียนตารางบนกระดาษ) ปภาพิมพ์ก่อน เซฟลงแผ่น แล้วเจ็ทวาดต่อ ไม่มีใครต้องรอเกินครึ่งชั่วโมง'],
      ['prapha:surprised', '“...เซฟลงแผ่น? {you}รู้วิธีด้วยเหรอ”'],
      ['jet:think', '“แล้วถ้ารูปฉันใหญ่จนแผ่นเต็มล่ะ”'],
      ['me', 'ลดขนาดภาพก่อน เดี๋ยวสอน'],
      ['teacher:smile', '“...ดีมาก ครูจะติดตารางนี้ไว้ข้างจอเลย”'],
      ['prapha:smile', '(กระซิบกับเจ็ท) “ยกนี้เสมอ”'],
      ['jet:smirk', '“ยกนี้เสมอ”']]});
  addOption('d49_l_canteen', {text: 'พูดสิ่งที่ทั้งคู่ไม่กล้าพูด', hint: 'ต้องสนิทกับทั้งสองคนพอ', effects: {jet: 3, mew: 3},
    require: {jet: 30, mew: 20}, lockHint: 'ต้องสนิทกับทั้งเจ็ทและมิ้วมากกว่านี้', unlockNote: 'คุณสนิทกับทั้งคู่พอจะพูดได้', lines: [
      ['me', 'เจ็ท มิ้วไม่ได้ว่านาย มิ้วกลัว ...มิ้ว เจ็ทก็ไม่ได้ไล่ เจ็ทอายที่ไม่มีเงิน'],
      ['jet:blush', '(ก้มหน้า หูแดง) “...ไม่ได้อาย”'],
      ['mew:sad', '(น้ำตาคลอ) “...ฉันก็ไม่ได้กลัว”'],
      ['me', 'งั้นไม่มีใครอายแล้วก็ไม่มีใครกลัว กินข้าวกันเถอะ'],
      ['mew:laugh', '(หัวเราะทั้งน้ำตา ดันถาดไปหาเจ็ท) “กินครึ่งหนึ่ง ครึ่งหนึ่งพอ”'],
      ['jet:smile', '(ตักคำแรก) “...อร่อย”']]});
  addOption('d10_l_library', {text: 'ใช้คำถามนอกคู่มือแบบที่เคยคิดกัน', hint: 'แบบฝึกที่ไม่มีในหนังสือ', effects: {prapha: 3, intellect: 2},
    require: {anyFlag: ['praphaRespect', 'praphaHint']}, lockHint: 'ต้องเคยช่วยปภาคิดโจทย์มาก่อน', unlockNote: 'คุณเคยช่วยปภาคิดโจทย์', lines: [
      ['me', 'ถ้าต้นไม้ไม่มีแดดสามวัน ใบจะเป็นยังไง แล้วทำไม'],
      ['prapha:think', '“...ไม่มีในคู่มือ” (หยุดคิด) “แต่ตอบได้ เพราะเราเคยดูถั่วงอกในตู้มืดด้วยกัน”'],
      ['nut:surprised', '“พวกนายปลูกถั่วงอกในตู้กันเหรอ ทำไมไม่ชวน”'],
      ['prapha:laugh', '“เพราะนายจะกินมันก่อนผลออก!”'],
      ['prapha:smile', '(เก็บบัตรคู่มือเข้ากระเป๋า) “ถามแบบนี้อีก ถามจนหมดเวลาพักเลย”']]});
  addOption('d33_l_tree', {text: 'บอกว่า “ประโยคที่ซ้อมกันคืนนั้น นายพูดครบนะ”', hint: 'สิ่งที่เขาไม่ได้ยินตัวเองพูด', effects: {nut: 4},
    require: {flag: 'nutPractice'}, lockHint: 'ต้องเคยซ้อมพูดกับนัท', unlockNote: 'คุณเคยซ้อมพูดกับนัทหลังเลิกเรียน', lines: [
      ['me', 'ประโยคที่ซ้อมกันหลังเลิกเรียน นายพูดครบทุกคำ ฉันนับ'],
      ['nut:surprised', '“...ครบเหรอ ฉันนึกว่าลืมไปครึ่งหนึ่ง”'],
      ['jet:neutral', '“ครบ ฉันก็นับ”'],
      ['nut:cry', '(หัวเราะออกมาแต่ตาแดง) “...พวกนายนับคำพูดฉันกันจริงจังขนาดนั้นเลยเหรอ”'],
      ['nut:smile', '(คลี่กระดาษยับออก) “งั้นครั้งหน้าพูดอีกรอบ คราวนี้ใครหัวเราะก่อน ฉันจะรอให้เขาหัวเราะจบแล้วค่อยพูด”']]});
  addOption('d21_a_road', {text: 'เปิดสมุดบันทึกถนนให้เจ็ทดู', hint: 'เขาจะเห็นว่าคุณจดอะไรไว้', effects: {jet: 3, intellect: 1, suspicion: 1, flag: 'jetSawRoadNotes'},
    require: {anyFlag: ['roadEvidence', 'roadnotes']}, lockHint: 'ต้องเคยจดบันทึกเรื่องถนนไว้', unlockNote: 'คุณเคยจดเวลารถไว้', lines: [
      ['me', '(ยื่นสมุด) นี่คือเวลาที่รถกระบะผ่านโค้ง จดมาตั้งแต่เดือนก่อน'],
      ['jet:surprised', '(พลิกดูทีละหน้า) “...สี่โมงสิบห้า สี่โมงสิบแปด สี่โมงสิบห้า... {you}จดทุกวันเลยเหรอ”'],
      ['jet:serious', '“งั้นตอนสี่โมงสิบห้า ห้ามใครเดินตรงนี้”'],
      ['me', 'ใช่'],
      ['jet:worried', '(ปิดสมุด ส่งคืน) “ฉันไม่ถามว่าทำไม ...แต่ฉันจะจำเวลาไว้ด้วยอีกคน”']]});
  addOption('d14_l_booth', {text: 'ใส่ล้อเองต่อหน้าคนดู', hint: 'ฝีมือจากการซ่อมรถด้วยกัน', effects: {jet: 4},
    require: {game: 'repair'}, lockHint: 'ต้องเคยซ่อมรถของเล่นสำเร็จ', unlockNote: 'คุณเคยซ่อมรถกับเจ็ทสำเร็จ', lines: [
      ['me', '(กดเพลาเข้าล้อ ใส่ตัวถ่วงหน้า แบบที่เคยทำด้วยกัน) เสร็จ'],
      ['jet:surprised', '“...ห้าวินาที! ตอนฉันทำครั้งแรกใช้ครึ่งชั่วโมง!”'],
      ['prapha:smile', '“บันทึก: ช่างคนที่สองเร็วกว่าช่างคนที่หนึ่ง”'],
      ['jet:pout', '“ปภา!”'],
      ['jet:laugh', '(ปล่อยรถวิ่งข้ามโต๊ะ เด็ก ๆ หน้าบูธปรบมือ) “ทันเฟิสมาแล้ว! ทันจริง ๆ!”', {sfx: 'toy'}]]});
  addOption('d73_l_stairs', {text: 'ท้าบาสดีดสติ๊กเกอร์ แลกลูกแก้วคืน', hint: 'นัทสอนคุณดีดมาแล้ว', effects: {nut: 2, jet: 2, flag: 'basFlickDuel'},
    require: {game: 'flick'}, lockHint: 'ต้องเคยชนะดีดสติ๊กเกอร์มาก่อน', unlockNote: 'คุณดีดสติ๊กเกอร์ชนะมาแล้ว', lines: [
      ['me', 'บาส ดีดกันหนึ่งตา ถ้าฉันชนะ คืนลูกแก้ว'],
      ['bas:smug', '“ถ้าฉันชนะล่ะ”'],
      ['nut:smirk', '“นายได้สติ๊กเกอร์ฟอยล์ของฉันแผ่นหนึ่ง”'],
      ['', 'สติ๊กเกอร์ของคุณพลิกคว่ำทับของบาสพอดีตั้งแต่ดีดแรก', {sfx: 'tick'}],
      ['bas:shock', '“...โชคช่วย!”'],
      ['bas:awkward', '(โยนลูกแก้วคืน) “เอาไป แต่วันหลังแข่งใหม่ ฉันจะซ้อม”'],
      ['mew:smile', '“บาสพูดว่าวันหลังด้วยนะ เขาอยากเล่นด้วยแหละ”']]});
  addOption('d75_a_field', {text: 'ตะโกนจังหวะส่งไม้แบบที่ซ้อมกัน', hint: 'ยิ่งจะรู้ทันทีว่าคุณพร้อม', effects: {ying: 4},
    require: {ying: 22}, lockHint: 'ต้องสนิทกับยิ่งมากกว่านี้', unlockNote: 'ยิ่งเชื่อใจคุณพอจะให้คุมจังหวะ', lines: [
      ['me', 'เหมือนตอนซ้อมนะ ฉันจะตะโกน "ยื่น!" ก่อนนายถึงเส้นสามก้าว'],
      ['ying:surprised', '“{you}จำได้ว่าสามก้าว!”'],
      ['ying:laugh', '“งั้นไม่ต้องคิดแล้ว วิ่งอย่างเดียว!”'],
      ['jet:smile', '“น้ำแดงฉันเตรียมไว้แล้ว”'],
      ['nut:laugh', '“ท่านผู้ชมครับ! ทีมนี้มีรหัสลับ! สามก้าว!”']]});

  // ---------- Invitations that clash: one card, one friend let down ----------
  // Both cards sit on the same map; picking one marks the other as missed (its `missed` note and effects).
  function clashPair(a, b) { story.scenes[a].clash = {with: b}; story.scenes[b].clash = {with: a}; }

  scene('d84_a_clash_ying', {day: 84, slot: 2, place: 'field', title: 'ยิ่งรอซ้อมวิ่งที่สนาม', teaser: 'ยิ่งบอกไว้ตั้งแต่เช้าว่าจะรอ',
    missed: {note: 'ยิ่งรอซ้อมวิ่งคนเดียวจนมืด', effects: {ying: -2, flag: 'missedYing84'}}, lines: [
      ['ying:smile', '(ยืนรอที่เส้นสตาร์ทมาสักพักแล้ว) “มาจริงด้วย! นึกว่าจะลืม”'],
      ['me', 'ไม่ลืม นัดไว้แล้ว'],
      ['ying:laugh', '“งั้นวิ่งห้ารอบ! ใครแพ้แบกกระเป๋าคนชนะถึงประตู!”'],
      ['', 'คุณแพ้ทั้งห้ารอบ แต่ยิ่งแบกกระเป๋าให้คุณเองตอนเดินออกจากสนาม', {sfx: 'run'}],
      ['ying:gentle', '“คนแพ้เหนื่อยกว่า คนชนะเลยแบกให้ กติกาใหม่ ฉันเพิ่งตั้ง”'],
    ], choice: {prompt: 'ยิ่งยื่นขวดน้ำครึ่งขวดมาให้', options: [
      {text: 'ขอบใจที่รอ', hint: 'เขาไม่ค่อยมีใครรอ', effects: {ying: 2}, lines: [
        ['me', 'ขอบใจที่รอนะ'],
        ['ying:awkward', '(เกาหัว) “ปกติฉันเป็นคนรอน้อง ๆ ...มีคนมาตามนัดแบบนี้ก็แปลกดีนะ”']]},
      {text: 'นัดวันหลังอีก', hint: 'ให้มันเป็นนิสัย', effects: {ying: 1, nut: 0}, lines: [
        ['me', 'อาทิตย์หน้าวันเดิมอีกนะ'],
        ['ying:laugh', '“จดไว้เลย! ถ้า{you}ไม่มา ฉันจะวิ่งไปลากถึงบ้าน!”']]}]}});
  scene('d84_a_clash_nut', {day: 84, slot: 2, place: 'gate', title: 'นัทชวนฟังรายการสด', teaser: 'นัทบอกว่าวันนี้มีตอนพิเศษ ต้องมีผู้ฟังสด',
    missed: {note: 'นัทจัดรายการตอนพิเศษโดยไม่มีผู้ฟัง', effects: {nut: -2, flag: 'missedNut84'}}, lines: [
      ['nut:smirk', '(นั่งบนเก้าอี้หน้าร้านป้า ถือไม้บรรทัดแทนไมค์) “ผู้ฟังคนแรกมาถึงแล้ว! เริ่มรายการได้!”'],
      ['nut:laugh', '“ตอนพิเศษวันนี้: สิบเรื่องที่ครูสมศรีไม่รู้ว่าเรารู้!”'],
      ['me', 'เรื่องแรก?'],
      ['nut:smirk', '“ครูสมศรีแอบกินขนมตอนเราสอบ ฉันเห็นห่อขนมใต้โต๊ะ!”'],
      ['', 'ป้าร้านขนมหัวเราะจนต้องวางตะหลิว', {sfx: 'giggle'}],
    ], choice: {prompt: 'นัทหยุดพูด รอฟังว่าคุณคิดยังไง', options: [
      {text: 'หัวเราะดัง ๆ ให้ทั้งร้านได้ยิน', hint: 'ผู้ฟังที่ดีที่สุด', effects: {nut: 2}, lines: [
        ['me', '(หัวเราะเสียงดัง)'],
        ['nut:laugh', '“เรตติ้งพุ่ง! รายการนี้ได้ไปต่อ!”']]},
      {text: 'ขอฟังเรื่องที่สิบก่อน', hint: 'ไม่ต้องรอถึงท้ายรายการ', effects: {nut: 1, intellect: 1}, lines: [
        ['nut:gentle', '“เรื่องที่สิบ... ครูสมศรีรู้ว่าบ้านฉันเสียงดัง เลยให้ฉันนั่งหน้าห้อง จะได้ไม่ต้องหลับ”'],
        ['me', '...'],
        ['nut:smirk', '“ช่วงซึ้งจบแล้ว! กลับมาที่เรื่องขนมใต้โต๊ะ!”']]}]}});
  clashPair('d84_a_clash_ying', 'd84_a_clash_nut');

  scene('d68_l_clash_mew', {day: 68, slot: 1, place: 'classroom', title: 'มิ้วขอให้ช่วยเลือกสีการ์ด', teaser: 'การ์ดวันแม่ของมิ้วยังไม่มีสี',
    missed: {note: 'มิ้วเลือกสีการ์ดวันแม่คนเดียว', effects: {mew: -2, flag: 'missedMew68'}}, lines: [
      ['mew:smile', '(วางกระดาษแข็งสองแผ่น) “สีฟ้ากับสีชมพู แม่ชอบสีไหนมากกว่ากัน ช่วยเดาหน่อย”'],
      ['me', 'แม่เธอชอบสีอะไรล่ะ'],
      ['mew:think', '“แม่บอกว่าชอบทุกสีที่ฉันเลือก ...ตอบแบบนี้เลือกยากที่สุดในโลก”'],
      ['mew:laugh', '“งั้นเอาทั้งสองสี! ครึ่งบนฟ้า ครึ่งล่างชมพู!”'],
    ], choice: {prompt: 'มิ้วยื่นดินสอสีมาให้ระบายครึ่งหนึ่ง', options: [
      {text: 'ระบายสีฟ้าครึ่งบน', hint: 'สีร่มของมิ้ว', effects: {mew: 2}, lines: [
        ['mew:gentle', '“ฟ้าเหมือนร่มฉันเลย แม่ต้องรู้แน่ว่าใครช่วย”']]},
      {text: 'วาดดอกไม้เล็ก ๆ ตรงกลาง', hint: 'ตรงรอยต่อของสองสี', effects: {mew: 3}, lines: [
        ['mew:surprised', '“ดอกไม้ตรงรอยต่อ! สองสีเลยไม่ทะเลาะกันแล้ว!”'],
        ['mew:smile', '“ฉันจะบอกแม่ว่าดอกนี้เพื่อนวาด”']]}]}});
  scene('d68_l_clash_jet', {day: 68, slot: 1, place: 'stairs', title: 'เจ็ทขอคนช่วยจับสายไฟ', teaser: 'เจ็ทซ่อมวิทยุให้ป้า ต้องใช้สามมือ',
    missed: {note: 'เจ็ทซ่อมวิทยุคนเดียวจนนิ้วโดนหัวแร้ง', effects: {jet: -2, flag: 'missedJet68'}}, lines: [
      ['jet:think', '(นั่งใต้บันได วิทยุเก่าเปิดฝาอยู่ตรงหน้า) “จับสายแดงไว้ อย่าให้แตะสายดำ ห้ามขยับ”'],
      ['me', 'ห้ามขยับเลยเหรอ'],
      ['jet:serious', '“ห้ามหายใจแรงด้วย”'],
      ['', 'ผ่านไปสามนาที วิทยุเปิดเสียงเพลงลูกทุ่งดังลั่นใต้บันได', {sfx: 'sparkle'}],
      ['jet:laugh', '“ติด! ป้าได้ฟังละครตอนเย็นแล้ว!”'],
    ], choice: {prompt: 'เจ็ทเป่านิ้วที่โดนหัวแร้งเมื่อกี้', options: [
      {text: 'เอาพลาสเตอร์ให้', hint: 'เขาจะบอกว่าไม่เจ็บ', effects: {jet: 2}, lines: [
        ['jet:pout', '“ไม่เจ็บ”'],
        ['me', 'ไม่เจ็บก็แปะ'],
        ['jet:blush', '(ยื่นนิ้วมา) “...แปะก็ได้”']]},
      {text: 'ขอให้สอนซ่อมวิทยุครั้งหน้า', hint: 'อยากเป็นมือที่สามตลอดไป', effects: {jet: 2, intellect: 1}, lines: [
        ['jet:smile', '“ครั้งหน้าเป็นมือที่หนึ่งเลย ฉันจับสายให้”']]}]}});
  clashPair('d68_l_clash_mew', 'd68_l_clash_jet');

  scene('d49_m_clash_prapha', {day: 49, slot: 0, place: 'library', title: 'ปภานัดทวนเลขก่อนสอบย่อย', teaser: 'ปภาจองโต๊ะห้องสมุดไว้สองที่',
    missed: {note: 'ปภานั่งรอที่โต๊ะสองที่ในห้องสมุดคนเดียว', effects: {prapha: -2, flag: 'missedPrapha49'}}, lines: [
      ['prapha:neutral', '(เลื่อนเก้าอี้ข้าง ๆ ออกให้) “มาตรงเวลา หนึ่งนาทีก่อนนัด บันทึกไว้”'],
      ['prapha:serious', '“ข้อสามกับข้อเจ็ด ฉันทำได้แต่อธิบายไม่ได้ ถ้าอธิบายไม่ได้แปลว่ายังไม่เข้าใจ”'],
      ['me', 'ลองอธิบายให้ฉันฟัง ผิดตรงไหนฉันจะถาม'],
      ['prapha:think', '(พูดไปเรื่อย ๆ จนหยุดกลางประโยค) “...อ๋อ เพราะแบบนี้เอง”'],
    ], choice: {prompt: 'ปภาหันมาเหมือนเพิ่งเข้าใจอะไรใหญ่ ๆ', options: [
      {text: 'บอกว่าเธอเข้าใจเองแล้ว', hint: 'ไม่ใช่เพราะฉัน', effects: {prapha: 3}, lines: [
        ['prapha:blush', '“...เข้าใจเอง แต่ต้องมีคนนั่งฟัง”']]},
      {text: 'ขอให้เธออธิบายข้อเจ็ดให้ฟังบ้าง', hint: 'สลับกันเป็นครู', effects: {prapha: 2, intellect: 2}, lines: [
        ['prapha:smile', '“ได้ ตั้งใจฟังนะ ฉันพูดครั้งเดียว ...ล้อเล่น พูดได้จนกว่าจะเข้าใจ”']]}]}});
  scene('d49_m_clash_nut', {day: 49, slot: 0, place: 'corridor', title: 'นัทขอให้ช่วยซ่อนรอยช้ำ', teaser: 'นัทใส่เสื้อแขนยาวทั้งที่อากาศร้อน',
    missed: {note: 'นัทนั่งใส่เสื้อแขนยาวกลางแดดคนเดียว', effects: {nut: -2, flag: 'missedNut49'}}, lines: [
      ['nut:smirk', '(ใส่เสื้อแขนยาวกลางแดดเช้า) “สไตล์ใหม่ นักจัดรายการต้องแต่งตัวมีสไตล์”'],
      ['me', 'ร้อนนะ'],
      ['nut:sad', '(ดึงแขนเสื้อลง) “...ไม่ต้องถามได้ไหม แค่ยืนบังตอนครูเดินผ่านพอ”'],
      ['', 'ครูเวรเดินผ่านไปโดยไม่หันมา นัทถอนหายใจยาว', {sfx: 'sigh'}],
    ], choice: {prompt: 'นัทยิ้มเหมือนทุกครั้ง แต่ไม่ได้เล่นมุก', options: [
      {text: 'ไม่ถาม แค่ยืนข้าง ๆ', hint: 'เขาขอแค่นั้น', effects: {nut: 2}, lines: [
        ['nut:gentle', '“...ขอบใจ ไม่ถามนี่แหละดีที่สุด”']]},
      {text: 'บอกว่าคืนไหนบ้านเสียงดัง ให้โทรมา', hint: 'ประตูที่เปิดไว้', effects: {nut: 3}, lines: [
        ['nut:surprised', '“...โทรตอนดึกได้เหรอ แม่{you}ไม่ว่าเหรอ”'],
        ['me', 'แม่ฉันนอนดึกกว่าฉันอีก'],
        ['nut:smile', '“งั้น... จะจำเบอร์ไว้”']]}]}});
  clashPair('d49_m_clash_prapha', 'd49_m_clash_nut');

  scene('d33_a_clash_jet', {day: 33, slot: 2, place: 'gate', title: 'เจ็ทชวนไปรับเฟิส', teaser: 'เฟิสอยากให้พี่ ๆ ไปรับพร้อมกันสักครั้ง',
    missed: {note: 'เฟิสถามหาคุณตอนพี่เจ็ทไปรับคนเดียว', effects: {jet: -2, flag: 'missedFers33'}}, lines: [
      ['jet:neutral', '“เฟิสบอกว่าเพื่อนที่อนุบาลไม่เชื่อว่าฉันมีเพื่อน”'],
      ['me', 'แล้วไง'],
      ['jet:pout', '“...เลยอยากให้ไปยืนให้เพื่อนเฟิสเห็นหน่อย แค่ยืนเฉย ๆ”'],
      ['fers:laugh', '(วิ่งออกมาจากห้องอนุบาล ชี้มาที่คุณ) “นี่ไง! เพื่อนพี่เจ็ท! มีจริง!”'],
    ], choice: {prompt: 'เพื่อนตัวเล็ก ๆ ของเฟิสมองคุณตาโต', options: [
      {text: 'โบกมือให้ทุกคนแล้วจับมือเฟิส', hint: 'ให้เฟิสได้อวดเต็มที่', effects: {jet: 2, flag: 'fersShowedFriend'}, lines: [
        ['fers:smile', '“เห็นไหม! พี่ฉันมีเพื่อนที่จับมือฉันด้วย!”'],
        ['jet:blush', '(หันหน้าหนี) “...เฟิส พอแล้ว กลับบ้าน”']]},
      {text: 'อุ้มเฟิสขึ้นขี่หลัง', hint: 'กลับบ้านแบบเท่ ๆ', effects: {jet: 3}, lines: [
        ['fers:laugh', '“สูงกว่าพี่เจ็ทอีก!”'],
        ['jet:smile', '“...ระวังหล่นนะ” (เดินประกบข้าง ๆ ตลอดทาง)']]}]}});
  scene('d33_a_clash_ying', {day: 33, slot: 2, place: 'field', title: 'ยิ่งขอให้จับเวลาคัดตัว', teaser: 'พรุ่งนี้คัดตัวนักกีฬา ยิ่งยังไม่มั่นใจ',
    missed: {note: 'ยิ่งจับเวลาตัวเองด้วยนาฬิกาที่เดินช้า', effects: {ying: -2, flag: 'missedYing33'}}, lines: [
      ['ying:worried', '(ยื่นนาฬิกาจับเวลาที่ยืมครูพละมา) “ฉันจับเองไม่ได้ วิ่งไปกดไปมันไม่แม่น”'],
      ['me', 'กี่รอบ'],
      ['ying:serious', '“จนกว่าจะต่ำกว่าสิบสี่วินาที”'],
      ['', 'รอบที่หก ตัวเลขบนนาฬิกาหยุดที่ 13.8', {sfx: 'whistle'}],
      ['ying:shock', '“...สิบสามจุดแปด! จริงเหรอ! นาฬิกาไม่เสียใช่ไหม!”'],
    ], choice: {prompt: 'ยิ่งยืนหอบ ยิ้มกว้างที่สุดตั้งแต่เคยเห็น', options: [
      {text: 'ยืนยันว่านาฬิกาไม่เสีย', hint: 'ให้เขาเชื่อตัวเอง', effects: {ying: 3}, lines: [
        ['ying:laugh', '(กระโดดตัวลอย) “สิบสามจุดแปด! น้อง ๆ ฉัน! พี่ทำได้!”']]},
      {text: 'ให้วิ่งอีกรอบเพื่อความชัวร์', hint: 'ปภาคงทำแบบนี้', effects: {ying: 1, intellect: 1}, lines: [
        ['ying:awkward', '“ใจร้าย! ...แต่ก็ได้ ถ้าได้อีกรอบ ฉันจะเชื่อ”'],
        ['', 'รอบที่เจ็ด 13.9 ยิ่งนอนแผ่กลางสนาม หัวเราะไม่หยุด']]}]}});
  clashPair('d33_a_clash_jet', 'd33_a_clash_ying');

  // ---------- Friends' requests: reachable without being good at mini-games ----------
  // A request now completes with its visits plus one win, or with `alt` more visits instead of the win.
  // Chats ('chat:<id>'), visits, and the clash invitations count as time spent with that friend.
  const req = id => story.requests.find(r => r.id === id);
  const more = (id, ...scenes) => req(id).scenes.push(...scenes);
  more('ying', 'd84_a_clash_ying', 'd33_a_clash_ying', 'chat:c_ying1', 'chat:c_ying2', 'v_ying_dinner');
  more('nut', 'd84_a_clash_nut', 'd49_m_clash_nut', 'chat:c_nut1', 'chat:c_nut2', 'd54_a_gate');
  more('prapha', 'd49_m_clash_prapha', 'chat:c_prapha1', 'chat:c_prapha2', 'v_prapha_book', 'd10_l_library');
  more('jet', 'd68_l_clash_jet', 'd33_a_clash_jet', 'chat:c_jet2');
  more('fers', 'd33_a_clash_jet', 'v_fers_gate', 'd60_m_field', 'chat:c_jet2');
  more('mew', 'chat:c_mew2', 'chat:c_mew3', 'v_mew_tired');
  // Prapha's contest is on day 10's evening and the result comes on day 3, so her window runs 80 → 7.
  Object.assign(req('prapha'), {opens: 80, deadline: 7});
  for (const r of story.requests) r.need.alt = r.need.wins ? 2 : 0;

  story.trimSilent(['d60_a_gate', 'd64_l_computer', 'd49_l_canteen', 'd10_l_library', 'd33_l_tree', 'd21_a_road', 'd14_l_booth', 'd73_l_stairs', 'd75_a_field',
    ...Object.keys(story.scenes).filter(k => /_clash_/.test(k))]);
})();
