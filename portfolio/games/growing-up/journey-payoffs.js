/* Things the player did come back. Each payoff is a short run of lines that plays only if a flag or item
   from earlier was earned, slotted in front of a fixed story beat. None of them changes what happens on
   the rainy day or at the hospital; they change who is there, what is said and what is kept. */
(() => {
  'use strict';
  const story = window.JOURNEY_STORY;
  const n = story.nodes;
  const rw = story.rewriteNode;

  const lastOf = (id, target) => { let k = id; while (n[k]?.next && n[k].next !== target) k = n[k].next; return k; };
  // Build optional steps in front of `target`: every step that qualifies plays, in order, then the target.
  function insertBefore(target, steps, opts = {}) {
    const ids = steps.map(s => {
      const id = `pay_${s.key}`;
      n[id] = {bg: opts.bg || n[target]?.bg, rain: opts.rain ?? n[target]?.rain, next: target};
      rw(id, s.lines, {end: target, ...opts, ...s.opts});
      return id;
    });
    const route = from => steps.slice(from).map((s, j) => ({require: s.req, goto: ids[from + j]}));
    ids.forEach((id, i) => { const last = lastOf(id, target); n[last].nextWhen = route(i + 1); });
    for (const [k, node] of Object.entries(n)) {
      if (ids.some(id => k === id || k.startsWith(id + '~'))) continue;
      if (node.next === target) node.nextWhen = [...route(0), ...(node.nextWhen || [])];
    }
  }

  story.insertBefore = insertBefore;

  // ---------- The rainy afternoon: what you prepared is there ----------
  insertBefore('storm2', [
    {key: 'stormMom', req: {anyFlag: ['momPickupDay', 'momPickupFriends']}, lines: [
      ['', 'ที่ประตูโรงเรียน ร่มสีเหลืองคันใหญ่ที่สุดในบ้านกางรออยู่'],
      ['mom', '“ลูก! แม่มาแล้ว ลางานมาตามสัญญา”'],
      ['mom', '(โบกมือเรียก) “มิ้ว เจ็ท มาหลบใต้ร่มป้าก่อน ฝนแรงขึ้นทุกที”'],
      ['mew:smile', '“ร่มแม่{name}ใหญ่จัง! ...เดี๋ยวหนูไปซื้อน้ำแป๊บเดียวแล้วมานะคะ”'],
    ]},
    {key: 'stormJet', req: {flag: 'askJetStayClose'}, lines: [
      ['jet:serious', '(ขยับไปยืนข้างมิ้ว) “ฉันอยู่ใกล้ ๆ นะ อย่างที่สัญญากับ{name}ไว้”'],
      ['mew:b-giggle', '“วันนี้ทุกคนเป็นองครักษ์เลยเหรอ!”'],
    ]},
    {key: 'stormSign', req: {anyFlag: ['reportedSpeeding', 'roadReport', 'letterToDirector']}, lines: [
      ['', 'ที่ทางโค้ง ป้ายสีเหลือง “ระวัง ทางโค้งอันตราย” ที่คุณกับเพื่อนขอไว้ ตั้งอยู่ใต้สายฝน'],
      ['me', '(มองป้ายนั้น) ...อย่างน้อยเราก็บอกแล้ว'],
    ]},
    {key: 'stormWait', req: {anyFlag: ['warnWaitInRain', 'tripPromise', 'bridgePromise']}, lines: [
      ['mew:smile', '(หันมาหาคุณ) “ฉันจำได้นะ สัญญาว่าจะรอทุกคน... ร้านแค่ตรงข้าม แป๊บเดียวจริง ๆ”'],
      ['me', 'มิ้ว...'],
    ]},
  ], {props: {cine: true, music: 'requiem'}});

  // ---------- The weeks after: promises kept ----------
  insertBefore('illness_1', [
    {key: 'kittens', req: {flag: 'catPromise'}, lines: [
      ['', 'ใต้บันได ลูกแมวสามตัวโตจนวิ่งไล่กันได้แล้ว ทุกเย็นคุณเอาข้าวมาให้ตามสัญญา', {sfx: 'meow'}],
      ['ying:gentle', '(ย่อตัวลงเทนมใส่ถ้วย) “นมชอบให้เกาคาง มิ้วบอกไว้”'],
      ['jet:withdrawn', '(ยืนอยู่หัวบันไดนานแล้ว ไม่ยอมลงมา) “...มันยังอยู่”'],
      ['', 'ลูกแมวสีขาวเดินไปคลอเคลียขาเจ็ท'],
      ['jet:sad', '(ย่อตัวลงช้า ๆ อุ้มมันขึ้นมา) “...ตัวนี้มิ้วชอบที่สุด”'],
      ['me', 'ช่วยกันดูแลนะ'],
      ['jet:gentle', '“...อืม ทุกเย็น”'],
    ], opts: {place: 'stairs', bg: 'classroom'}},
    {key: 'photo', req: {item: 'groupPhoto'}, lines: [
      ['nut:sad', '(ยื่นซองรูปที่ล้างแล้ว) “รูปที่ถ่ายด้วยกัน... ร้านล้างเสร็จแล้ว”'],
      ['', 'ในรูป มิ้วยิ้มกว้างกว่าทุกคน'],
      ['jet:withdrawn', '(มองรูปนาน) “...ขอใบนี้ได้ไหม”'],
      ['nut:gentle', '“อัดมาหกใบ ทุกคนได้หนึ่ง ใบที่หกของมิ้ว... ฝากเจ็ทเก็บ”'],
    ], opts: {place: 'classroom', bg: 'classroom'}},
  ], {props: {heavy: true}});

  // ---------- The hospital: Fers's thirteenth robot ----------
  insertBefore('fersnews', [
    {key: 'reqFersWings', req: {flag: 'reqFers'}, lines: [
      ['jet:sad', '(หยิบหุ่นยนต์กระดาษตัวที่สิบสี่ออกจากกระเป๋า ปีกสองข้างวาดด้วยสีเทียน) “...เฟิสวาดปีกเสร็จแล้วนะ วาดเองทั้งหมด”'],
      ['me', 'บินได้แล้ว'],
      ['jet:cry', '“...บินได้แล้ว”'],
    ]},
    {key: 'robotYou', req: {flag: 'robot13'}, lines: [
      ['me', '(ยื่นหุ่นยนต์กระดาษตัวที่สิบสาม แขนสี่ข้าง)'],
      ['jet:surprised', '“...ตัวที่สิบสาม”'],
      ['', 'เจ็ทกอดหุ่นกระดาษไว้กับอก แขนกระดาษสี่ข้างพับรอบนิ้วเขา'],
      ['jet:cry', '“เฟิสบอกว่า... สองแขนกอดพี่เจ็ท สองแขนกอดพี่{name}”'],
    ]},
    {key: 'robotJet', req: {flag: 'robot13Jet'}, lines: [
      ['jet:withdrawn', '(ล้วงหุ่นยนต์ตัวที่สิบสามออกจากกระเป๋า วางบนตัก) “...ฉันพกมาทุกวัน มันบอกว่าแขนสี่ข้างไว้กอดพี่”'],
      ['me', '...ยังกอดอยู่'],
    ]},
  ], {props: {heavy: true, music: 'uneasy'}});

  // ---------- Years later at the old playground ----------
  insertBefore('accept_3', [
    {key: 'reqMewSky', req: {flag: 'reqMew'}, lines: [
      ['jet:neutral', '(เปิดกล่องไม้ลายดอกไม้ใบเก่า ข้างในมีภาพท้องฟ้าหลังฝน แต้มเหลืองตรงขอบ) “...ดูนี่”'],
      ['jet:gentle', '“มิ้ววาดเสร็จก่อนวันนั้น... ฉันยังเปิดดูทุกครั้งที่ฝนหยุด”'],
    ]},
    {key: 'letterJet', req: {flag: 'jetLetterFuture'}, lines: [
      ['', 'ครูสมศรีส่งจดหมายสิบปีคืนมาก่อนวันจบการศึกษา ซองสีน้ำตาลเหลืองตามเวลา'],
      ['jet:neutral', '(เปิดซองของตัวเอง อ่านเงียบ ๆ) “...‘หวังว่าตอนโตยังซ่อมของให้คนที่ชอบได้’”'],
      ['jet:smile', '“ตอนนั้นเขียนไว้แบบนี้... ซ่อมได้แล้วนะ ช้าหน่อย แต่ได้แล้ว”'],
    ]},
    {key: 'letterYou', req: {flag: 'ownLetterFuture'}, lines: [
      ['me', '(อ่านจดหมายของตัวเองจาก ป.4) ...‘อย่าปล่อยให้เจ็ทอยู่คนเดียว’'],
      ['jet:surprised', '“...เขียนถึงฉันในจดหมายของตัวเองเหรอ”'],
      ['me', 'ทำได้แล้วนะ'],
      ['jet:smile', '“...อืม ทำได้แล้ว”'],
    ]},
    {key: 'mewNote', req: {anyFlag: ['mewThanksNote', 'letterToMew', 'mewDrewYou']}, lines: [
      ['me', '(หยิบกระดาษเก่าจากกระเป๋าสตางค์) อันนี้ของมิ้ว เก็บไว้ตั้งแต่ ป.4'],
      ['', 'ลายมือกลม ๆ และเส้นดินสอของมิ้วยังชัดอยู่บนกระดาษ'],
      ['jet:sad', '(มองนาน แล้วยิ้ม) “...ลายมือมิ้ว กลมเหมือนเดิม”'],
    ]},
    {key: 'sea', req: {anyFlag: ['seaPlan', 'tripPromise', 'bridgePromise']}, lines: [
      ['jet:neutral', '“{name}... ปิดเทอมนี้ไปทะเลกันไหม ทุกคน”'],
      ['me', 'ไปตามแผนของมิ้ว'],
      ['jet:smile', '“วันแรกเล่นน้ำ วันที่สองเก็บเปลือกหอย วันที่สามวาดรูปพระอาทิตย์ตก... ฉันจำได้ทุกข้อ”'],
    ]},
  ], {teen: true, bg: 'playground'});
})();
