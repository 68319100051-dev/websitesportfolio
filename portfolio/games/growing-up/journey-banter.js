/* The older narrated nodes show a character sprite while only the narrator talks. Each gets a spoken line
   from the person on screen: after the narration, or just before it when the node is a choice. */
(() => {
  'use strict';
  const story = window.JOURNEY_STORY;
  const n = story.nodes;
  const NAMES = {jet: 'เจ็ท', mew: 'มิ้ว', nut: 'นัท', prapha: 'ปภา', ying: 'ยิ่ง'};
  const LINES = {
    jettoy: ['jet', '“ดูนี่! มอเตอร์จากพัดลมเก่า หมุนได้จริงนะ... เอ้า ชมสิ ชมเร็ว ๆ”'],
    firstreply: ['mew', '“ทำไมมองหน้าฉันแบบนั้น หน้าฉันมีข้าวติดเหรอ” (เช็ดแก้มสองที)'],
    firstday: ['prapha', '“ยิ่งสาย นัทสาย... ส่วน{name}มาก่อนเวลาครั้งแรกในชีวิต จดไว้แล้วนะ”'],
    camp1: ['jet', '(ยื่นดอกไม้ไม้แกะเล็ก ๆ ให้ดู) “ไม่ได้ทำให้ใครหรอก... มือมันว่าง” (ยิ่งกรนดังขึ้นข้าง ๆ)'],
    campchoice: ['mew', '“พวงกุญแจนั่นสวยจัง... ทำให้ใครเหรอเจ็ท” (เจ็ทก้มหน้าลงทันที)'],
    umbrella1: ['mew', '“ช่างซ่อมเจ็ท ร่มฉันป่วย ก้านมันฝืด ช่วยรักษาหน่อย ค่ารักษาเป็นนมหนึ่งกล่อง”'],
    umbrellachoice: ['jet', '(หยอดน้ำมันหยดสุดท้าย) “เสร็จแล้ว... ทำไม{you}มองร่มเหมือนจะร้องไห้”'],
    sketchquiet: ['jet', '(เหลือบมองดอกไม้ของคุณ) “...กลีบเบี้ยว” (ขยับสมุดให้) “...วาดตรงนี้ก็ได้”'],
    fersnews: ['jet', '(เสียงแหบ) “...หมอบอกว่าอะไร ไม่มีใครบอกฉันเลย... เฟิสยังรอฉันอยู่ใช่ไหม”'],
    ferschoice: ['jet', '“เพราะฉันแท้ ๆ... คืนนั้นฉันหลับ... ทุกอย่างที่ฉันซ่อม ไปหมดเลย”'],
    fersstay: ['jet', '(ไม่หันมา) “...ไม่ต้องอยู่ก็ได้” (แต่เลื่อนร่มเข้ามาใกล้อีกนิด) “...อยู่ก็ได้”'],
    rumorschoice: ['jet', '(กำมือแน่น พูดลอดไรฟัน) “พูดอีกคำสิ... พูดชื่อน้องฉันอีกคำเดียว”'],
    rumorsfire: ['jet', '(ยืนขวางหน้าคุณ) “ถอยไป{name}... ไม่ ฉันไม่ต่อย ฉันไม่ต่อย... ดึงฉันออกไปที”'],
    jetcode: ['jet', '“ผิดอีกแล้ว... เดี๋ยว ลืมเซมิโคลอน” (ยิ้มมุมปาก) “เหมือนน็อตตัวเล็กที่ลืมขันเลย”'],
    flowercode: ['jet', '(แตะแหวนที่ห้อยคอ) “...บานแล้วนะ ดอกนี้ไม่มีวันเหี่ยว”'],
    hackresolve: ['jet', '(มองมือทุกคนที่ยื่นเข้ามา) “...ขอบใจ ครั้งนี้ฉันทำคนเดียวไม่ไหวจริง ๆ”'],
    home84_result2: ['nut', '“นอกเรื่องแต่ซึ้ง! ครูต้องให้คะแนนพิเศษ ไม่งั้นฉันประท้วงหน้าห้อง!”'],
    stickers80_result1: ['prapha', '“ครั้งนี้หนังยางช่วยนาย! หลังเลิกเรียนแข่งใหม่ ห้ามใช้หนังยาง!”'],
    stickers80_result2: ['jet', '“คนเล่นสติ๊กเกอร์ไม่ควรต้องจดตาราง... แต่ก็ดีดแม่นขึ้นจริงแฮะ”'],
    stickers80_result3: ['nut', '“กติกาข้อสิบสาม! ใครแพ้ต้องเก็บขยะสามชิ้น! ...อ้าว ฉันแพ้เหรอ”'],
    library60_result1: ['ying', '“กลไกของเจ็ท ตัวเลขของปภา ชื่อทุกคนลายมือมิ้ว... ทีมนี้ไม่มีใครแพ้เลยนะ”'],
    library60_result2: ['mew', '“กดปุ่มเดียวน้ำไหล! วันกีฬาสีไม่มีใครต้องต่อแถวแล้ว!”'],
    teacher54_result1: ['jet', '(วางยางลบไว้บนโต๊ะคุณ) “...ตก” (เดินกลับไปสองก้าว แล้วหยุด) “...ขอบใจด้วย”'],
    teacher54_result2: ['nut', '“ครูขอโทษเบามาก แต่ฉันได้ยิน! บันทึกไว้ในประวัติศาสตร์ห้อง ป.4!”'],
    road37_result2: ['mew', '“อย่างน้อยเราก็บอกแล้วนะ {name}... ไม่ต้องทำหน้าแบบนั้น ยิ้มหน่อย”'],
    road37_result3: ['jet', '“ร้อยสี่สิบสองก้าว... ฉันเดินฝั่งถนนเอง {you}เดินข้างในพอ”'],
    birthday30_result2: ['prapha', '“...แบบนายสวยกว่า ยอมรับครั้งเดียวนะ ห้ามบอกใคร”'],
    birthday30_result3: ['mew', '“ของแพงฉันไม่อยากได้หรอก ของที่มีคนทำให้ต่างหาก มันจำได้ว่าใครทำ”'],
    computer21_result1: ['prapha', '“วงเล็บหายตัวเดียว ดาวไม่ขึ้นทั้งดวง... เหมือนนายเลยเจ็ท ขาดนิดเดียวก็งอน”'],
    computer21_result2: ['ying', '“ช้าลงอีกนิดปภา... โอเค ตามทันแล้ว! ฉันก็เข้าใจคอมได้นะเนี่ย!”'],
    computer21_result3: ['mew', '“ชื่อไฟล์ ‘พรุ่งนี้ก็โตอีกวัน’ เพราะไหม ห้ามหัวเราะนะเจ็ท”'],
    lastday3_result1: ['nut', '“ทุกคนอยู่ในเฟรม! ยิ่งก็ไม่บังใคร! รูปนี้ระดับรางวัล!”'],
    lastday3_result2: ['mew', '“{name}! มาเข้ารูปสิ!” (คุณส่ายหน้า) “...งั้นรูปหน้าต้องมี{you}นะ สัญญา”'],
    lastday3_result3: ['jet', '“...ทำไมมองร่มแบบนั้นอีกแล้ว ถ้ามีอะไร บอกฉันได้นะ”'],
    workshop73_result1: ['mew', '“เก็บป้ายแผ่นแรกไว้เหรอเจ็ท แอบซึ้งนะเนี่ย” (เจ็ทหันหน้าหนี)'],
    mew64_result1: ['mew', '“แปลกนะ ไม่เคยเล่าให้ใครฟัง แต่พอเล่าให้{you}ฟังมันจำได้หมดเลย”'],
    ying49_result1: ['ying', '“แบบนี้แหละ! ต่อไปโค้ช{name}ถือไม้ให้ทีมได้เลย”'],
    ying49_result2: ['nut', '“ไม้ผลัดมันลื่น! ไม่ใช่ฉันออกตัวผิด! ...ครั้งที่สองก็ลื่น!”'],
    nut33_result1: ['nut', '“...พูดจบแล้ว ไม่มีมุกสักคำ ฉันทำได้ด้วยเหรอเนี่ย”'],
    nut33_result2: ['nut', '“ทุกคนจริงจังเกินไปแล้ว!” (หน้าแดง) “...แต่ขอบใจนะ”'],
    prapha10_result1: ['prapha', '“ข้อหน้าฉันจะออกยากกว่านี้ เตรียมตัวไว้ได้เลย”'],
    prapha10_result2: ['prapha', '“...ขนมนั่นไม่ได้ให้นะ แค่วางลืม”'],
    prapha10_result3: ['ying', '“สองคนนี้เถียงกันเรื่องวิธีสอน แต่ฉันเข้าใจทั้งสองแบบเลยนะ”'],
  };
  const refs = id => Object.values(n).flatMap(x => [
    x.next === id && (v => { x.next = v; }),
    ...(x.nextWhen || []).map(w => w.goto === id && (v => { w.goto = v; })),
    ...(x.choices || []).map(c => c.goto === id && (v => { c.goto = v; })),
  ]).filter(Boolean);
  for (const [id, [who, text]] of Object.entries(LINES)) {
    const node = n[id];
    if (!node) continue;
    const talk = {bg: node.bg, rain: node.rain, actor: node.actor, actors: node.actors, music: node.music,
      who, speaker: NAMES[who], text};
    const tid = `${id}_talk`;
    if (node.choices) {
      // Choice nodes: the line comes first, then the choice as before.
      for (const set of refs(id)) set(tid);
      for (const [k, v] of Object.entries(story.calendar || {})) if (v?.[1] === id) v[1] = tid;
      n[tid] = {...talk, caption: node.caption, chapter: node.chapter, next: id};
      delete node.caption; delete node.chapter;
    } else {
      n[tid] = {...talk, next: node.next, nextWhen: node.nextWhen};
      node.next = tid; delete node.nextWhen;
    }
  }
})();
