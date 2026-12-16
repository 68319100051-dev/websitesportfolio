/* Gameplay layer for the ninety days: daily energy, friends' requests with deadlines, choices that use
   what you know from the future (at the cost of suspicion), and the board of things prepared for the
   rainy day. The engine (journey.js) reads everything here from the story object. */
(() => {
  'use strict';
  const story = window.JOURNEY_STORY;
  const n = story.nodes;

  // ---------- Energy ----------
  // Four points a day. A plain scene costs one; a scene with a mini-game takes two. Fixed events are free.
  story.energy = {perDay: 4, rest: [
    {text: 'นั่งพักในห้องพยาบาล', hint: 'แรงหมดแล้ว พักสักช่วง', place: 'classroom', bg: 'classroom', effects: {},
      outcome: 'คุณนั่งพักบนเตียงห้องพยาบาลจนตัวเบาขึ้น เสียงเพื่อน ๆ ดังลอดหน้าต่างเข้ามา'},
    {text: 'ฟุบหลับบนโต๊ะช่วงพักเที่ยง', hint: 'แรงหมดแล้ว พักสักช่วง', place: 'classroom', bg: 'classroom', effects: {},
      outcome: 'คุณฟุบหลับบนโต๊ะ ตื่นมาเจอนมกล่องรสหวานวางอยู่ข้างแขน ไม่รู้ว่าใครวางไว้'},
    {text: 'กลับบ้านเร็ว', hint: 'แรงหมดแล้ว กลับไปพัก', place: 'road', bg: 'snack', effects: {},
      outcome: 'คุณเดินกลับบ้านคนเดียวช้า ๆ ผ่านร้านป้าที่เด็ก ๆ ยังนั่งดูการ์ตูนกันอยู่'},
    {text: 'เข้านอนเร็ว', hint: 'พรุ่งนี้มีแรงเพิ่มหนึ่งช่อง', place: 'home', bg: 'home', effects: {},
      outcome: 'คุณเข้านอนตั้งแต่สองทุ่ม แม่แอบเปิดประตูมาดู แล้วปิดไฟให้เบา ๆ'},
  ]};
  story.sceneCost = def => def?.cost ?? (def?.hasGame ? 2 : 1);

  // ---------- Friends' requests ----------
  const R = (id, who, short, title, desc, opens, deadline, need, games, scenes, success, fail) =>
    ({id, who, short, title, desc, opens, deadline, need, games, scenes, success, fail});
  story.requests = [
    R('ying', 'ying', 'ซ้อมกับยิ่ง', 'ทุนนักกีฬาของยิ่ง', 'ยิ่งต้องได้ทุนเพื่อให้น้อง ๆ ได้กินอิ่ม อยู่ซ้อมด้วยให้พอ และช่วยเขาชนะวิ่งผลัดสักครั้ง', 90, 10,
      {visits: 4, wins: 1}, ['relay'],
      ['d89_a_field', 'd84_a_field', 'd75_a_field', 'd75_phone_ying', 'd68_m_gate', 'd64_l_canteen', 'd49_m_class', 'd49_m_corridor', 'd49_phone_ying',
        'd33_a_field', 'd14_l_canteen', 'l_ying_tryout', 'm_ying_bandage', 'home_ying_sibs', 'event:ying49'],
      {effects: {ying: 6, flag: 'reqYing'}, note: 'ยิ่งบอกว่าทุนนี้ได้มาเพราะมีคนซ้อมด้วยทุกเย็น'},
      {effects: {ying: -3, flag: 'reqYingFail'}, note: 'ยิ่งยังพยายามคนเดียว เกือบพลาดทุนไปเพราะส่งไม้ไม่ตรงจังหวะ'}),
    R('nut', 'nut', 'อยู่ข้างนัท', 'คำพูดของนัท', 'นัทพูดเก่งที่สุดในห้อง แต่พูดเรื่องจริงไม่เป็น ช่วยให้เขากล้าก่อนวันพูดหน้าชั้น', 84, 33,
      {visits: 3, wins: 1}, ['radio'],
      ['d84_phone_nut', 'd80_m_corridor', 'd68_m_class', 'd68_phone_nut', 'd64_m_corridor', 'd37_l_canteen', 'd73_m_class',
        'home_radio', 'm_lost_eraser', 'l_library_ghost', 'event:bas68'],
      {effects: {nut: 6, flag: 'reqNut'}, note: 'นัทพูดหน้าชั้นจบโดยไม่ต้องมีมุก และมองหาคุณเป็นคนแรก'},
      {effects: {nut: -3, flag: 'reqNutFail'}, note: 'นัทกลับไปใช้มุกบังทุกอย่างอีกครั้ง'}),
    R('prapha', 'prapha', 'ติวปภา', 'การแข่งขันของปภา', 'ปภาไม่อยากชนะเพราะ “เรียนเก่งอยู่แล้ว” ช่วยเธอซ้อมให้พร้อมจริง ๆ ก่อนแข่งระดับเขต', 75, 10,
      {visits: 3, wins: 1}, ['quiz'],
      ['d80_a_library', 'd80_phone_prapha', 'd75_m_class', 'd68_l_library', 'd64_l_computer', 'd60_m_class', 'd49_m_corridor', 'd21_m_corridor',
        'd21_phone_prapha', 'd10_m_class', 'l_prapha_lunch', 'a_prapha_tutoring', 'm_prapha_dictation', 'event:library60'],
      {effects: {prapha: 6, flag: 'reqPrapha'}, note: 'ปภาบอกว่าครั้งแรกที่ไม่กลัวคะแนน เพราะรู้ว่ามีคนเห็นความพยายาม'},
      {effects: {prapha: -3, flag: 'reqPraphaFail'}, note: 'ปภาซ้อมคนเดียวจนดึก และตื่นเต้นจนลืมสองข้อที่รู้'}),
    R('jet', 'jet', 'ช่วยเจ็ท', 'กล่องไม้ของขวัญมิ้ว', 'เจ็ทอยากทำกล่องไม้ให้มิ้วทันวันเกิด อยู่ช่วยเขาทำ และช่วยซ่อมของให้สำเร็จสักชิ้น', 73, 30,
      {visits: 3, wins: 1}, ['repair', 'wire'],
      ['d84_a_gate', 'd84_l_tree', 'd73_l_canteen', 'd73_m_gate', 'd68_l_tree', 'd64_l_computer', 'd60_a_gate', 'd54_l_tree', 'd54_a_classroom',
        'd33_a_gate', 'a_jet_house', 'a_kite', 'event:workshop73'],
      {effects: {jet: 6, flag: 'reqJet'}, note: 'กล่องไม้เสร็จทันวันเกิด ฝาปิดสนิทดังกริ๊ก'},
      {effects: {jet: -3, flag: 'reqJetFail'}, note: 'เจ็ทอดนอนทำกล่องคนเดียวจนเสร็จหวุดหวิด มือเป็นแผลสามที่'}),
    R('fers', 'fers', 'เล่นกับเฟิส', 'หุ่นยนต์มีปีกของเฟิส', 'เฟิสอยากให้หุ่นยนต์บินได้ แวะไปเล่นกับเขาให้บ่อยพอจะช่วยพี่เจ็ทคิดเรื่องปีก', 60, 14,
      {visits: 3}, [],
      ['d73_m_gate', 'd37_m_gate', 'd21_m_gate', 'd3_m_gate', 'a_jet_house', 'l_fers_fence', 'home_fers_drawing', 'd60_phone_jet', 'd14_phone_jet', 'event:workshop73'],
      {effects: {jet: 3, flag: 'reqFers'}, note: 'เฟิสวาดปีกให้หุ่นยนต์ตัวที่สิบสี่เสร็จแล้ว'},
      {effects: {jet: -1, flag: 'reqFersFail'}, note: 'แบบร่างปีกยังค้างอยู่ในสมุดของเจ็ท'}),
    R('mew', 'mew', 'อยู่กับมิ้ว', 'ท้องฟ้าหลังฝนของมิ้ว', 'มิ้วอยากวาดท้องฟ้าหลังฝนให้สวยที่สุด ใช้เวลากับเธอ และช่วยผสมสีให้ได้สักครั้ง', 45, 7,
      {visits: 3, wins: 1}, ['paint'],
      ['d37_m_class', 'd37_phone_mew', 'd30_m_class', 'd30_m_gate', 'd30_l_tree', 'd30_phone_mew', 'd21_m_gate', 'd10_l_canteen', 'd7_m_gate',
        'd7_a_road', 'd7_a_stairs', 'home_phone_mew', 'a_market', 'l_ice_cream', 'l_umbrella_hunt', 'bond_mew_3', 'bond_mew_4', 'bond_mew_5', 'event:mew64'],
      {effects: {mew: 6, flag: 'reqMew'}, note: 'ภาพท้องฟ้าหลังฝนของมิ้วเสร็จแล้ว เธอเก็บไว้ในกล่องไม้ของเจ็ท'},
      {effects: {mew: -2, flag: 'reqMewFail'}, note: 'ภาพท้องฟ้าของมิ้วยังค้างอยู่ครึ่งแผ่น'}),
  ];

  // ---------- Suspicion: friends notice ----------
  story.suspicionLines = [
    {at: 4, text: 'นัท: “{name}เป็นหมอดูเหรอ ช่วงนี้ทายอะไรแม่นไปหมด”'},
    {at: 7, text: 'ปภา: “ฉันจดไว้แล้วนะ ว่า{you}รู้เรื่องก่อนมันเกิดกี่ครั้ง”'},
    {at: 9, text: 'เจ็ท: “...ถ้ามีอะไรปิดฉันอยู่ ฉันก็ไม่อยากรู้แล้ว” (เจ็ทเริ่มถอยห่าง)'},
  ];

  // ---------- Using what you know from the future ----------
  const endOf = ch => {
    let k = ch.choices[0].goto, guard = 0;
    while (n[k] && !n[k].choices && !n[k].game && guard++ < 60) { const nx = n[k].next; if (!n[nx]) return nx; k = nx; }
    return '@turn';
  };
  function future(choiceId, {text, hint, effects, lines}) {
    const ch = n[choiceId];
    if (!ch?.choices) return;
    const talk = new Set(lines.map(([t]) => t.split(':')[0]));
    const cast = (ch.cast || []).filter(c => talk.has(c.who)).map(c => `${c.who}:${c.face}`);
    const go = story.compileLines(`${choiceId}_future`, lines, {bg: ch.bg, rain: ch.rain, place: ch.place, cast, lineBase: 100}, endOf(ch));
    ch.choices.push({text, hint, effects, goto: go, future: true});
  }
  future('bas68_choice', {text: 'บอกเจ็ทว่าบาสจะเรียกเพื่อนมาล้อมเพิ่มอีกสองคน', hint: 'รู้ก่อนว่าเกมจะไม่ยุติธรรม',
    effects: {jet: 3, nut: 2, suspicion: 2, flag: 'basWitness'}, lines: [
      ['me', '(กระซิบ) เจ็ท บาสจะเรียกเพื่อนมาอีกสองคนตอนแต้มที่สาม'],
      ['jet:surprised', '“...รู้ได้ไง”'],
      ['', 'แต้มที่สาม เพื่อนของบาสสองคนเดินมาจริง ๆ เจ็ทยืนขวางไว้ก่อน'],
      ['nut:shock', '(รับสมุดคืน มองคุณตาโต) “{name}... นายเห็นอนาคตเหรอ”'],
      ['me', 'แค่เดาจากนิสัยบาส']]});
  future('d60_m_field_choice', {text: 'บอกเจ็ทว่าเฟิสต้องไปหาหมอให้ได้ภายในวันนี้', hint: 'คุณจำได้ว่าไข้นี้ไม่ใช่ไข้ธรรมดา',
    effects: {jet: 4, suspicion: 2, flag: 'fersCareTaught'}, lines: [
      ['me', 'เจ็ท วันนี้ต้องพาเฟิสไปหาหมอ ห้ามรอถึงพรุ่งนี้'],
      ['jet:worried', '(มองคุณนาน) “...พูดเหมือนรู้อะไรอยู่”'],
      ['me', 'แค่กลัว'],
      ['jet:serious', '“...โอเค เที่ยงนี้ฉันจะโทรหาแม่”'],
      ['nut:worried', '(กระซิบ) “{name}หน้าซีดกว่าเจ็ทอีก”']]});
  future('d80_m_class_choice', {text: 'บอกปภาว่าครูจะมาถึงในอีกสิบห้านาทีพอดี', hint: 'จำเช้าวันนี้ได้ชัดเกินไป',
    effects: {prapha: 3, suspicion: 2}, lines: [
      ['me', 'ครูจะมาอีกสิบห้านาที ให้ทุกคนทำโจทย์รอสิบห้าข้อพอดี'],
      ['prapha:surprised', '(เขียนโจทย์ตาม) “...ทำไมต้องสิบห้า”'],
      ['', 'ข้อที่สิบห้าเสร็จพอดีตอนครูเปิดประตูเข้ามา'],
      ['prapha:worried', '(หันมามองคุณช้า ๆ) “...สิบห้านาทีเป๊ะ”'],
      ['jet:smirk', '“นาฬิกาในหัว{name}เดินตรงกว่านาฬิกาโรงเรียน”']]});
  future('d49_phone_ying_choice', {text: 'บอกยิ่งว่าพรุ่งนี้เขาจะส่งไม้ได้สวยที่สุดในชีวิต', hint: 'คุณรู้ผลการแข่งอยู่แล้ว',
    effects: {ying: 4, suspicion: 2}, lines: [
      ['me', 'พรุ่งนี้นายส่งไม้ได้สวยที่สุดในชีวิต ฉันรู้'],
      ['telYing', '“...รู้ได้ไง”'],
      ['me', 'เชื่อฉันสักครั้ง'],
      ['telYing', '(เงียบไปนาน แล้วหัวเราะ) “...ก็ได้ เชื่อ ถ้าพรุ่งนี้จริง ฉันจะถามว่า{you}เป็นใครกันแน่”']]});
  future('d21_a_road_choice', {text: 'บอกเจ็ทเวลาที่รถกระบะคันนั้นมักขับผ่านโค้ง', hint: 'ข้อมูลที่คุณไม่ควรรู้',
    effects: {jet: 2, intellect: 2, suspicion: 2, flag: 'roadReport'}, lines: [
      ['me', 'รถกระบะคันสีน้ำเงินผ่านตรงนี้สามโมงสี่สิบห้าทุกวันที่ฝนตก ขับเร็วกว่าคันอื่น'],
      ['jet:serious', '(มองนาฬิกาข้อมือ แล้วมองถนน) “...จดไว้ได้ไหม ฉันจะเอาไปบอกครูพร้อมกัน”'],
      ['', 'สามโมงสี่สิบห้า รถกระบะสีน้ำเงินขับผ่านโค้งเร็วจนน้ำกระเซ็น', {sfx: 'car'}],
      ['jet:worried', '“...ตรงเวลาเลย {name} นายรู้มานานแค่ไหนแล้ว”', {textFemale: '“...ตรงเวลาเลย {name} เธอรู้มานานแค่ไหนแล้ว”'}]]});
  future('d10_l_library_choice', {text: 'บอกปภาว่าข้อสุดท้ายจะถามเรื่องฟ้าแลบกับฟ้าร้อง', hint: 'คุณจำคำถามข้อนั้นได้',
    effects: {prapha: 4, intellect: 1, suspicion: 3}, lines: [
      ['me', 'ทบทวนเรื่องแสงกับเสียงไว้ ข้อสุดท้ายจะถามเรื่องฟ้าแลบกับฟ้าร้อง'],
      ['prapha:surprised', '“...รู้ได้ไง ข้อสอบเป็นความลับนะ”'],
      ['me', 'เดา'],
      ['prapha:serious', '(จดลงสมุด) “เดาแม่นแบบนี้ ฉันจะจดไว้ว่า{you}เดาถูก แล้ววันแข่งเราจะได้รู้กัน”']]});
  future('d7_phone_jet_choice', {text: 'บอกเจ็ทตรง ๆ ว่ากลัววันสุดท้ายก่อนปิดเทอม', hint: 'ใกล้ความจริงที่สุดที่พูดได้',
    effects: {jet: 3, suspicion: 3, flag: 'askJetStayClose'}, lines: [
      ['me', 'ฉันกลัววันสุดท้ายก่อนปิดเทอม ตอนบ่ายสามโมงครึ่ง'],
      ['telJet', '(เงียบไปนานมาก) “...ทำไมต้องเวลานั้น”'],
      ['me', 'ไม่รู้จะอธิบายยังไง'],
      ['telJet', '“ไม่ต้องอธิบาย” (เสียงหนักแน่น) “วันนั้นฉันจะอยู่ใกล้ ๆ ทุกคน ตั้งแต่บ่ายสามโมง”']]});
  future('d14_m_class_choice', {text: 'เตรียมเทปกาวสำรองไว้ใต้เวที เพราะมงกุฎจะหักอีกครั้ง', hint: 'คุณจำละครวันนี้ได้',
    effects: {mew: 2, nut: 2, suspicion: 1}, lines: [
      ['me', '(ซ่อนเทปกาวไว้ใต้ขอบเวที)'],
      ['', 'กลางฉากสำคัญ มงกุฎของมิ้วหักอีกครั้ง คุณยื่นเทปขึ้นไปทันที'],
      ['mew:b-giggle', '(ซ่อมมงกุฎกลางเวทีแบบไม่สะดุด) “เจ้าหญิงสายลุยไม่แพ้มงกุฎหัก!”'],
      ['nut:surprised', '(กระซิบหลังเวที) “...{name}รู้ได้ไงว่ามันจะหักอีก”']]});

  // ---------- The rainy-day board ----------
  story.stormPrep = [
    {label: 'แม่มารับที่ประตูโรงเรียน', req: {anyFlag: ['momPickupDay', 'momPickupFriends']}, hint: 'ขอให้แม่มารับวันฝนตก แล้วบอกวันให้ชัด', done: 'แม่ลางานรอไว้แล้ว'},
    {label: 'ร่มคันใหญ่กางได้หลายคน', req: {item: 'bigUmbrella'}, hint: 'แม่อาจซื้อร่มใหม่ ถ้าคุณรับไว้', done: 'ร่มสีเหลืองพิงประตูบ้าน'},
    {label: 'เจ็ทสัญญาว่าจะอยู่ใกล้มิ้ว', req: {flag: 'askJetStayClose'}, hint: 'คุยกับเจ็ทตรง ๆ ในช่วงท้าย', done: 'เจ็ทรับปากโดยไม่ถามสักคำ'},
    {label: 'ป้ายเตือนที่ทางโค้ง', req: {anyFlag: ['reportedSpeeding', 'roadReport', 'letterToDirector']}, hint: 'แจ้งครูหรือเขียนจดหมายถึง ผอ.', done: 'ผู้ใหญ่รู้แล้วว่าโค้งนั้นอันตราย'},
    {label: 'มิ้วสัญญาว่าจะรอทุกคน', req: {anyFlag: ['warnWaitInRain', 'tripPromise', 'bridgePromise']}, hint: 'ขอให้มิ้วสัญญาเรื่องวันฝนตก', done: 'มิ้วเกี่ยวก้อยไว้แล้ว'},
    {label: 'ลูกแมวมีคนดูแลต่อ', req: {flag: 'catPromise'}, hint: 'มิ้วจะฝากอะไรบางอย่างไว้กับคุณ', done: 'คุณสัญญากับมิ้วแล้ว'},
    {label: 'หุ่นยนต์ตัวที่สิบสามของเฟิส', req: {anyFlag: ['robot13', 'robot13Jet']}, hint: 'เฟิสกำลังทำของขวัญให้ใครบางคน', done: 'หุ่นยนต์อยู่ในที่ที่ควรอยู่'},
  ];

})();
