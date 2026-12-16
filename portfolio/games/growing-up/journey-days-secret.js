/* The player's secret: how much the friends suspect, the scenes it triggers, the timed storm choice,
   character voices for the typing blips, and ending titles for the endings gallery. */
(() => {
  'use strict';
  const story = window.JOURNEY_STORY;
  const n = story.nodes;
  const scene = story.scene;

  // Typing-blip pitch (Hz) and speed per speaker.
  Object.assign(story.cast.jet, {voice: 520});
  Object.assign(story.cast.mew, {voice: 760});
  Object.assign(story.cast.nut, {voice: 880, voiceFast: true});
  Object.assign(story.cast.ying, {voice: 330});
  Object.assign(story.cast.prapha, {voice: 640, voiceShort: true});
  Object.assign(story.cast.fers, {voice: 1040});
  Object.assign(story.cast.teacher, {voice: 300});
  Object.assign(story.cast.bas, {voice: 410});
  Object.assign(story.cast.auntie, {voice: 360});
  story.playerVoice = 460;

  // ---------- Secret scenes ----------
  // min: suspicion needed. A forced scene interrupts the next morning instead of waiting on the map.
  story.secretScenes = [];
  const secret = (id, min, def, forced) => { scene(id, {...def, secret: true}); story.secretScenes.push({id, min, forced, slots: def.slots}); };

  secret('secret_prapha', 3, {slots: [0, 1], place: 'library', title: 'ปภาจดชื่อคุณไว้', teaser: 'สมุดปกเขียวมีหน้าหนึ่งที่เขียนชื่อคุณ', lines: [
    ['prapha:b-study', '(เปิดสมุดปกเขียวหน้าหนึ่งแล้ววางตรงหน้าคุณ) “อธิบายหน่อย”'],
    ['', 'หน้ากระดาษมีชื่อคุณเป็นหัวข้อ ใต้นั้นเป็นรายการลายมือเรียบร้อยของปภา', {sfx: 'page'}],
    ['', '“ทำเลขได้เร็วผิดปกติ” “จดเวลารถที่ทางโค้ง” “พูดเหมือนรู้ว่าจะเกิดอะไรขึ้น” “มองมิ้วเหมือนจะร้องไห้”'],
    ['prapha:serious', '“ฉันไม่ได้จะฟ้องครู” (ปิดสมุดช้า ๆ) “ฉันแค่ไม่ชอบเรื่องที่หาเหตุผลไม่ได้”'],
    ['prapha:b-point', '“{you}เป็นอะไร”'],
  ], choice: {prompt: 'ปภาจ้องคุณไม่กะพริบ เธอจะจำทุกคำที่คุณพูด', allowWrite: true, options: [
    {text: 'หัวเราะกลบ แล้วบอกว่าเธอดูนักสืบมากไป', hint: 'ปัดให้เป็นเรื่องตลก', effects: {suspicion: -1, prapha: -1}, lines: [
      ['prapha:pout', '“ก็ได้” (เก็บสมุดเข้ากระเป๋า) “แต่ฉันจะจดต่อ”'],
      ['', 'เธอเดินออกไปโดยไม่หันกลับมา คุณรู้ว่าเรื่องนี้ยังไม่จบ']]},
    {text: 'บอกว่าอ่านหนังสือหนักตอนกลางคืน และฝันร้ายบ่อย', hint: 'ความจริงครึ่งหนึ่ง', effects: {suspicion: -2, prapha: 1, intellect: 1}, lines: [
      ['prapha:worried', '“ฝันร้าย...”'],
      ['prapha:smile', '(ฉีกหน้านั้นออกจากสมุด พับครึ่ง ยื่นให้คุณ) “งั้นเก็บไว้เอง ฉันไม่จดแล้ว”', {sfx: 'tear'}],
      ['prapha:serious', '“แต่ถ้าฝันร้ายนั้นเกี่ยวกับใคร บอกฉันได้นะ ฉันช่วยวางแผนเก่ง”']]},
    {text: 'บอกว่าบางเรื่องเธอเห็นในฝัน แล้วมันเกิดขึ้นจริง', hint: 'ไว้ใจปภาด้วยความจริงบางส่วน', effects: {suspicion: 1, prapha: 3, flag: 'praphaConfidant'}, lines: [
      ['prapha:b-frustrated', '(กุมหัว) “มันไม่มีเหตุผลเลย”'],
      ['prapha:serious', '(เงียบไปนาน แล้วเปิดสมุดหน้าใหม่) “งั้นเราจดด้วยกัน ถ้ามันเกิดซ้ำ จะได้มีหลักฐาน”'],
      ['', 'ปภาไม่ได้เชื่อ แต่เธอก็ไม่ได้หนี คุณได้คนช่วยจำมาเพิ่มอีกหนึ่งคน']]},
  ]}});

  secret('secret_journal', 6, {slots: [0], place: 'classroom', title: 'เจ็ทเจอสมุดของคุณ', music: 'uneasy', lines: [
    ['', 'คุณกลับเข้าห้องหลังเข้าแถว สมุดบันทึกเล่มที่ซ่อนไว้ใต้ลิ้นชักไม่ได้อยู่ที่เดิม', {sfx: 'heartbeat'}],
    ['jet:b-down', '(นั่งที่โต๊ะคุณ สมุดเปิดค้างอยู่ในมือ ไม่เงยหน้า) “...นี่ของ{you}ใช่ไหม”'],
    ['', 'หน้าที่เปิดอยู่เขียนด้วยลายมือคุณ “เหลืออีก ... วัน” “ร่มสีฟ้า” “ทางโค้งหลังสะพาน” และชื่อ “มิ้ว” ที่ถูกขีดเส้นใต้สองครั้ง'],
    ['jet:b-angry', '(ลุกขึ้น ยื่นสมุดมาตรงหน้า) “นี่อะไร ทำไมมีชื่อมิ้ว ทำไมนับวัน”'],
    ['jet:serious', '“{you}รู้อะไร บอกมาเดี๋ยวนี้”'],
  ], choice: {prompt: 'เจ็ทยืนขวางทางออก มือที่ถือสมุดสั่นเล็กน้อย', allowWrite: true, options: [
    {text: 'บอกความจริงทั้งหมด', hint: 'เจ็ทอาจไม่เชื่อ แต่จะไม่ต้องสงสัยอีก', effects: {suspicion: -10, jet: 2, flag: 'toldJet'}, lines: [
      ['me', 'ฉันมาจากอนาคต... ฉันไม่รู้ว่ามาได้ยังไง แต่ฉันจำได้ว่าวันฝนตกวันหนึ่ง มิ้ว...'],
      ['jet:b-reach', '(ยกมือห้าม) “หยุด”'],
      ['jet:think', '(นั่งลงช้า ๆ เงียบไปนาน) “...ฉันไม่เข้าใจ แต่ฉันจะไม่บอกใคร” (ระฆังดัง)', {sfx: 'bell'}],
      ['jet:serious', '“ฉันไม่เชื่อหรอก” (คืนสมุดให้) “แต่ถ้ามันจริง... ฉันจะเดินฝั่งถนนให้มิ้วทุกวัน ทุกวันเลย”'],
      ['', 'เจ็ทไม่ถามอะไรอีก แต่ตั้งแต่วันนั้น คุณเห็นเขาหันมองถนนทุกครั้งที่มิ้วเดินใกล้ขอบทาง']]},
    {text: 'โกหกว่าเป็นนิยายที่แต่งเล่น', hint: 'ปิดความลับไว้ แต่เจ็ทจะเจ็บ', effects: {suspicion: -3, jet: -2, flag: 'liedJet'}, lines: [
      ['me', 'แค่นิยายที่ฉันแต่งเล่น ใช้ชื่อเพื่อนเป็นตัวละคร'],
      ['jet:angry', '“เอาชื่อมิ้วไปแต่งเรื่องแบบนี้เหรอ”'],
      ['jet:b-down', '(วางสมุดลงบนโต๊ะแรง ๆ) “อย่ามายุ่งกับฉันกับมิ้วอีก” (เดินออกไป)', {sfx: 'thud'}],
      ['', 'ทั้งวันนั้นเจ็ทไม่คุยกับคุณ ความลับยังปลอดภัย แต่ราคาของมันนั่งอยู่หลังห้องคนเดียว']]},
    {text: 'ขอให้เขาเชื่อใจโดยยังไม่ต้องอธิบาย', hint: 'ไม่โกหก แต่ยังไม่พร้อมบอก', effects: {suspicion: -2, jet: 1, flag: 'trustMe'}, lines: [
      ['me', 'ฉันยังบอกไม่ได้ แต่ทุกอย่างในนั้นคือสิ่งที่ฉันอยากปกป้อง ไม่ใช่สิ่งที่อยากให้เกิด'],
      ['jet:think', '(มองหน้าคุณนาน แล้วมองสมุด) “...ฉันจะเชื่อ{you}ครั้งเดียว ครั้งเดียวนะ”'],
      ['jet:smile', '(คืนสมุดให้) “ก็ได้ แต่วันไหนพร้อม ต้องเล่าให้ฉันฟังเป็นคนแรก สัญญา”'],
      ['', 'เขายื่นนิ้วก้อยมา คุณเกี่ยวไว้ เป็นสัญญาที่คุณไม่แน่ใจว่าจะรักษาได้']]},
  ]}}, true);

  // ---------- Timed choice in the storm ----------
  n.stormchoice.timer = {seconds: 6, goto: 'stormfroze'};
  n.stormfroze = {bg: 'rain', rain: true, fx: 'impact', speaker: 'ผู้บรรยาย',
    text: 'ขาของคุณไม่ยอมขยับ ทั้งที่ใจตะโกนให้วิ่ง เสียงยางเสียดถนนดังขึ้นก่อนที่คุณจะตัดสินใจได้ เวลาไม่รอใครเลย แม้แต่คนที่รู้ล่วงหน้า',
    next: 'stormafter'};

  // ---------- Endings gallery ----------
  story.endingInfo = {
    endingBrother: {title: 'พี่น้องที่เลือกกันเอง', hint: 'อยู่ข้างเจ็ทจนเขากล้าขอให้ใครช่วยอีกครั้ง (ผู้เล่นชาย)'},
    endingFriend: {title: 'เพื่อนที่โทรหาได้', hint: 'เป็นเพื่อนของเจ็ทในช่วงที่ยากที่สุด (ผู้เล่นชาย)'},
    endingLove: {title: 'ทางที่เดินต่อด้วยกัน', hint: 'ความใกล้ชิดกับเจ็ทค่อย ๆ เปลี่ยนไป (ผู้เล่นหญิง)'},
    endingCompanion: {title: 'คนที่ยังอยู่ตรงนั้น', hint: 'อยู่ข้างเจ็ทโดยไม่เร่งให้ความสัมพันธ์มีชื่อ (ผู้เล่นหญิง)'},
    endingIndependent: {title: 'ทางของตัวเอง', hint: 'ทุ่มให้ความรู้และเส้นทางของตัวเองมากกว่าความสัมพันธ์'},
    endingDistant: {title: 'ระยะห่าง', hint: 'ความลับทำให้คุณยืนห่างจากทุกคน'},
  };
})();
