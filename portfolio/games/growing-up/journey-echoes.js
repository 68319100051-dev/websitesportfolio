/* Friends remember. Every "✦ เรื่องนี้จะถูกจดจำ" now comes back: a later scene opens with the friend
   bringing it up (story.echo), the day summary lists who remembered what, and missed invitations and
   gifts come back the same way. Also here: ending signs (a friend's behaviour shifts once a bond
   crosses a line) and the one-line hint in the goals panel about where the story is heading. */
(() => {
  'use strict';
  const story = window.JOURNEY_STORY;
  const n = story.nodes;
  story.echoes ||= {};

  // echo(target, key, who, note, req, lines): before node `target` shows, play `lines` if `req` holds.
  // A scene id as target means its second line (the scene has already set where and when it is).
  story.echo = (target, key, who, note, req, lines, opts = {}) => {
    const id = n[target] ? target : `${target}_2`;
    const node = n[id];
    if (!node) { console.warn('echo target missing', target); return; }
    const start = story.compileLines(`echo_${key}_`, lines, {bg: node.bg, rain: node.rain, place: node.place,
      cast: (node.cast || []).map(c => `${c.who}:${c.face}`)}, '@back:' + id);
    const e = story.echoes[id] ||= {max: opts.max || 1, list: []};
    if (opts.max) e.max = opts.max;
    e.list.push({key, who, note, req, start});
  };
  const echo = story.echo;
  const F = flag => ({flag});

  // ---------- The ninety days ----------
  echo('d80_a_stairs', 'catName', 'mew', 'ชื่อที่ตั้งให้แมว', {anyFlag: ['catName', 'catNameMew', 'catNameJet']}, [
    ['mew:laugh', '“{cat}! มาอีกแล้ว!” (หันมาหาคุณ) “ชื่อที่ตั้งวันนั้นติดปากทั้งห้องเลยนะ ครูสมศรียังเรียกตาม”'],
    ['jet:smirk', '“ครูเรียกผิดด้วย เรียกเป็นชื่ออื่นตั้งสองรอบ”']]);
  echo('d73_m_gate', 'fersFan', 'fers', 'หุ่นยนต์ที่คุณชมว่าเท่', F('fersFan'), [
    ['fers:laugh', '(วิ่งมาชูหุ่นยนต์กระดาษ) “พี่! ตัวที่พี่บอกว่าเท่ที่สุด ผมทำตัวใหม่แล้ว! เท่กว่าเดิมอีก!”'],
    ['jet:smile', '“...เขาทำทั้งคืนเลย บอกว่าต้องให้พี่คนนั้นดูก่อน”']]);
  echo('d60_a_road', 'roadSide', 'mew', 'คุณเดินฝั่งถนนให้ตั้งแต่วันแรก', F('roadSide'), [
    ['mew:gentle', '“รู้ไหม {you}เดินฝั่งถนนให้ฉันตั้งแต่วันแรกที่กลับบ้านด้วยกันเลยนะ ...ฉันสังเกตตั้งนานแล้ว”']]);
  echo('d60_a_road', 'warnedEarly', 'mew', 'คำเตือนเรื่องถนนวันฝนตก', F('warnedEarly'), [
    ['mew:think', '“{you}เคยบอกให้ระวังตรงนี้ตอนฝนตก ...ฉันยังจำ เลยเดินช้าลงทุกครั้งที่ผ่าน”']]);
  echo('d75_m_field', 'windCar', 'jet', 'รถพลังลมที่ทำกันสามคน', F('windCar'), [
    ['jet:proud', '“รถพลังลมที่เราทำกับตารางของปภา ฉันจะเอาไปวิ่งโชว์ตอนพักครึ่ง ทีมเราต้องมีอะไรเท่ ๆ บ้าง”']]);
  echo('d64_l_canteen', 'nutLunch', 'nut', 'ข้าวกล่องครึ่งหนึ่งที่คุณแบ่งให้', F('nutLunch'), [
    ['nut:smirk', '(วางกล่องข้าวลงตรงหน้าคุณ) “คืนครึ่งกล่องที่ติดไว้! ...ยืมยิ่งมาคืนนะ ไม่ได้ทำเอง”'],
    ['ying:laugh', '“นั่นของฉัน!”']]);
  echo('d60_m_class', 'praphaHint', 'prapha', 'คำถามนำทีละขั้น', F('praphaHint'), [
    ['prapha:worried', '(กระซิบ) “{you}เคยถามนำทีละขั้นให้ฉันคิดเอง ...ข้อที่ผิดวันนี้ ถามแบบนั้นอีกทีได้ไหม”']]);
  echo('d37_m_gate', 'fersSwing', 'fers', 'ชิงช้าที่ไกวสูง ๆ', {anyFlag: ['fersSwing', 'fersTalk']}, [
    ['fers:smile', '“พี่! พี่คนที่ไกวชิงช้าให้ผมวันนั้น! วันนี้ไกวสูง ๆ อีกได้ไหม ผมหายป่วยแล้ว!”']]);
  echo('d37_m_gate_3', 'fersCare', 'jet', 'คำแนะนำให้พาเฟิสไปหาหมอ', {anyFlag: ['fersCareTaught', 'askedFersDoctor']}, [
    ['jet:gentle', '(พูดเบา ๆ ไม่ให้เฟิสได้ยิน) “...หมอบอกว่าพามาทันพอดี เพราะ{you}บอกให้รีบ ขอบใจนะ”']]);
  echo('d68_m_gate', 'yingHome', 'ying', 'วันที่ช่วยถือถุงไปส่งที่บ้าน', F('yingHome'), [
    ['ying:laugh', '“น้องคนกลางถามถึง{you}ทุกวันเลย ตั้งแต่วันที่{you}ช่วยถือถุงไปส่ง ‘พี่คนนั้นจะมาอีกไหม’”']]);
  echo('d75_m_class', 'yingNurse', 'ying', 'วันที่พาไปห้องพยาบาล', F('yingNurse'), [
    ['ying:smile', '(ยกเข่าให้ดู) “แผลที่{you}ลากฉันไปห้องพยาบาลหายสนิทแล้ว วันนี้จะไม่ล้มอีกแน่นอน”']]);
  echo('d33_l_stairs', 'catPromise', 'mew', 'สัญญาว่าจะให้ข้าวแมวทุกวัน', F('catPromise'), [
    ['mew:gentle', '“{you}มาให้ข้าวมันทุกวันจริง ๆ ตามที่สัญญา ...แม่แมวเลยไว้ใจ ให้เราเห็นลูกมัน”']]);
  echo('d68_m_class', 'nutKeep', 'nut', 'ของที่คุณบอกให้เก็บไว้', F('nutKeep'), [
    ['nut:smirk', '“ของที่{you}บอกให้เก็บไว้ อย่าแลก ...ยังอยู่นะ ไม่แลกกับใครเลย ใครขอก็ไม่ให้”']]);
  echo('d64_l_computer', 'firstWord', 'jet', 'คำแรกที่พิมพ์คือชื่อเฟิส', F('firstWord'), [
    ['jet:smile', '“...คำแรกที่ฉันพิมพ์เป็นชื่อเฟิส ตามที่{you}บอก ตอนนี้เฟิสให้พิมพ์ชื่อตัวเองทุกครั้งที่มารอฉัน”']]);
  echo('d54_l_tree', 'believeJet', 'jet', 'คำที่บอกว่าเขาจะสร้างของที่ช่วยคนได้', F('believeJet'), [
    ['jet:sad', '(ไม่หันมา) “{you}เคยบอกว่าฉันจะสร้างของที่ช่วยคนได้จริง ...วันนี้ฉันไม่แน่ใจแล้ว”']]);
  echo('d54_l_tree', 'stayAnswer', 'mew', 'คำว่าอยากอยู่ตรงนี้ไปนาน ๆ', F('stayAnswer'), [
    ['mew:worried', '(กระซิบ) “{you}เคยบอกว่าอยากอยู่ตรงนี้กับเราไปนาน ๆ ...งั้นอยู่กับเจ็ทตอนนี้หน่อยนะ”']]);
  echo('d37_m_class', 'umbrellaAsk', 'jet', 'คำขอให้ซ่อมร่มเร็ว ๆ', F('umbrellaAsk'), [
    ['jet:serious', '“{you}ขอให้ซ่อมร่มนี้เร็วที่สุด ...ฉันไม่ได้ลืม ชิ้นส่วนยังไม่มาเฉย ๆ”']]);
  echo('d37_m_class', 'umbrellaNoRush', 'jet', 'คำบอกว่าไม่ต้องรีบซ่อม', F('umbrellaNoRush'), [
    ['jet:neutral', '“{you}บอกให้ซ่อมช้า ๆ ไม่ต้องรีบ ...แต่ฉันว่ามันควรเสร็จก่อนหน้าฝน”']]);
  echo('d7_m_gate', 'rainMemory', 'mew', 'เย็นที่ยืนฟังฝนด้วยกัน', F('rainMemory'), [
    ['mew:smile', '“วันที่เรายืนฟังฝนเงียบ ๆ หน้าร้านป้า ฉันยังจำเสียงได้เลย ฝนวันนั้นเพราะที่สุด”']]);
  echo('d30_l_tree', 'sportsSunset', 'mew', 'พระอาทิตย์ตกหลังกีฬาสี', F('sportsSunset'), [
    ['mew:gentle', '“จำวันกีฬาสีที่เรานั่งดูพระอาทิตย์ตกใต้ต้นนี้ได้ไหม ...ฉันมาอธิษฐานตรงนี้เพราะวันนั้นแหละ”']]);
  echo('d49_m_corridor', 'yingTrainingPromise', 'ying', 'สัญญาว่าจะไปซ้อมทุกเย็น', F('yingTrainingPromise'), [
    ['ying:laugh', '“{you}สัญญาว่าจะไปซ้อมด้วยทุกเย็น ...ไปจริงเกือบทุกวันเลยนะ ฉันนับไว้ ขาดไปแค่สองวัน”']]);
  echo('d14_l_booth', 'sawFersDesign', 'jet', 'แบบรถที่เฟิสวาด', F('sawFersDesign'), [
    ['jet:neutral', '“...รถคันนี้ใช้แบบที่เฟิสวาด วันที่{you}นั่งดูแบบกับเขา จำได้ไหม”']]);
  echo('d60_a_gate', 'groupBoughtScrews', 'jet', 'น็อตที่ทุกคนรวมเงินซื้อ', F('groupBoughtScrews'), [
    ['jet:smile', '“น็อตที่ทุกคนรวมเงินซื้อ ใช้ยึดเครื่องนี้หมดเลย ไม่เหลือสักตัว”']]);
  echo('d60_phone_jet', 'sangToFers', 'jet', 'เพลงกล่อมเฟิส', F('sangToFers'), [
    ['telJet', '“เฟิสให้ฉันร้องเพลงที่{you}ร้องวันนั้น ...ฉันร้องไม่เพราะเท่า เขาบ่นทุกคืน”']]);
  echo('d14_home', 'momMeetFriends', 'mom', 'แม่ได้เจอเพื่อน ๆ', F('momMeetFriends'), [
    ['mom', '“แม่ได้เจอเพื่อน ๆ ตามที่ลูกชวนไว้ตั้งนานแล้วนะ ...เด็กพวกนี้ดีกว่าที่ลูกเล่าอีก”']]);
  echo('d64_m_corridor', 'warnedNutStickers', 'nut', 'คำเตือนเรื่องสมุดสติ๊กเกอร์', F('warnedNutStickers'), [
    ['nut:surprised', '“สมุดสติ๊กเกอร์ยังอยู่ครบ! เพราะ{you}เตือนให้เก็บในกระเป๋า วันนั้นบาสวนอยู่แถวรั้วจริงด้วย!”']]);
  echo('d10_m_class', 'guardedPraphaNap', 'prapha', 'วันที่ยืนบังให้ปภาหลับ', F('guardedPraphaNap'), [
    ['prapha:blush', '“...วันที่ฉันหลับในห้องสมุด {you}ยืนบังให้ใช่ไหม นัทบอก ...ห้ามเล่าให้ใครฟังนะ”']]);
  echo('d54_a_gate', 'nutOpenedUp', 'nut', 'คืนที่คุณฟังเขาเงียบ ๆ', F('nutOpenedUp'), [
    ['nut:gentle', '“รายการวันนี้มีช่วงใหม่ ชื่อ ‘เรื่องที่เล่าได้ตอนดึก’ ...ได้ไอเดียจากคืนที่{you}ฟังฉันเงียบ ๆ”']]);
  echo('d49_m_class', 'praphaScoreTalk', 'prapha', 'คำว่าคะแนนไม่ได้บอกว่าเธอเป็นใคร', F('praphaScoreTalk'), [
    ['prapha:neutral', '“{you}เคยบอกว่าคะแนนไม่ได้บอกว่าฉันเป็นคนแบบไหน ...ฉันเขียนไว้หลังสมุดแล้ว”']]);
  echo('d37_phone_mew', 'mewWalkInside', 'mew', 'การดึงเธอเดินฝั่งใน', F('mewWalkInside'), [
    ['telMew', '“{you}ดึงฉันเดินฝั่งในทุกครั้งที่ผ่านโค้งนั้น ...ฉันเลยอยากถามมานานแล้ว”']]);
  echo('d10_m_field_3', 'jetFixFan', 'teacher', 'พัดลมที่เจ็ทซ่อม', F('jetFixFan'), [
    ['teacher:smile', '“พัดลมห้องครูที่เจ็ทซ่อม ยังหมุนดีอยู่เลย ครูขอบใจเธอที่ชวนเขามาซ่อมนะ”']]);
  echo('d3_m_class', 'teacherApology', 'teacher', 'คำขอโทษของครูต่อเจ็ท', F('teacherApology'), [
    ['teacher:tired', '(มองเจ็ทแวบหนึ่งก่อนเริ่มคาบ) “...เธอเป็นคนบอกให้ครูขอโทษเขาตรง ๆ ครูยังจำนะ ขอบใจ”']]);
  echo('d30_l_canteen', 'lunchFund', 'jet', 'ค่าข้าวที่ทุกคนแบ่งให้', F('lunchFund'), [
    ['jet:serious', '“...เงินค่าข้าวที่ทุกคนแบ่งให้ ฉันจดไว้หมดนะ วันหนึ่งจะคืนทุกบาท”'],
    ['ying:laugh', '“ใครอยากได้คืนล่ะ! เขียนการ์ดต่อไป!”']]);
  echo('d14_l_canteen', 'momFriedRiceYing', 'ying', 'ข้าวผัดของแม่', F('momFriedRiceYing'), [
    ['ying:laugh', '“ข้าวผัดแม่{you}อร่อยมาก น้อง ๆ ยังถามว่าเมื่อไหร่ป้าจะทำอีก ฉันบอกว่าต้องสอบได้ที่หนึ่งก่อน”']]);
  echo('d21_m_corridor', 'campNavigator', 'prapha', 'การหาทิศจากดวงอาทิตย์ที่ค่าย', F('campNavigator'), [
    ['prapha:smile', '“ตอนค่าย{you}หาทิศจากดวงอาทิตย์ได้ ...ฉันเพิ่มช่องทิศลมลงในตารางฝนด้วยนะ”']]);
  echo('d3_phone_mew', 'starWish', 'mew', 'คำอธิษฐานใต้ดาวที่ค่าย', F('starWish'), [
    ['telMew', '“คืนที่ค่าย {you}ขอพรอะไร ...ไม่ต้องบอกก็ได้ ฉันขอให้มันเป็นจริงด้วยอีกคน”']]);
  echo('d21_m_gate', 'fersJoke', 'fers', 'มุกที่เล่าให้เฟิสฟัง', {anyFlag: ['fersJoke', 'fersBackHelp']}, [
    ['fers:laugh', '“พี่ที่เล่ามุกให้ผมวันที่ผมกลับมาเรียน! เล่าอีก! มุกไก่ข้ามถนน!”']]);
  echo('d7_a_road', 'toldMewDream', 'mew', 'ฝันร้ายเรื่องทางโค้ง', F('toldMewDream'), [
    ['mew:gentle', '“{you}เคยบอกว่าฝันร้ายเรื่องทางโค้ง ...วันนี้ฉันเลยเดินข้างในเอง ไม่ต้องดึงแล้วนะ”']]);
  echo('d7_a_stairs', 'kittensNamed', 'ying', 'ชื่อลูกแมวสามตัว', F('kittensNamed'), [
    ['ying:smile', '“ลูกแมวสามตัวที่เราตั้งชื่อกัน ตัวเล็กสุดตอนนี้ตัวใหญ่สุดแล้ว เหมือนฉันเลย”']]);
  echo('d3_m_gate', 'boxFlowerIdea', 'mew', 'ลายดอกไม้บนกล่องไม้', F('boxFlowerIdea'), [
    ['mew:smile', '“กล่องไม้ลายดอกไม้ ฉันเปิดดูทุกคืนเลย ดอกสีม่วงจากค่าย ...ใครคิดลายนี้นะ”'],
    ['jet:blush', '(หันไปมองคุณแวบหนึ่ง) “...ใครก็ไม่รู้”']]);
  echo('d3_m_gate_4', 'fersFamilyDrawing', 'fers', 'รูปครอบครัวใหญ่', F('fersFamilyDrawing'), [
    ['fers:laugh', '“รูปครอบครัวใหญ่ที่พี่วาดตัวเองลงไปด้วย ผมติดไว้ที่ผนังแล้ว! พี่อยู่ข้างพี่เจ็ท!”']]);
  echo('d14_m_gate', 'nutNoJoke', 'nut', 'ส่วนแรกที่ไม่ต้องตัด', F('nutNoJoke'), [
    ['nut:gentle', '“ส่วนแรกที่{you}บอกว่าสมบูรณ์แล้ว ฉันไม่ตัดอีกเลย ...พ่อฟังตอนซ้อมแล้วยิ้มด้วย”']]);
  echo('d10_l_canteen', 'birthdayCardLong', 'mew', 'ช่องที่เขียนยาวที่สุดในการ์ด', F('birthdayCardLong'), [
    ['mew:blush', '“ช่องของ{you}ในการ์ดวันเกิดยาวที่สุดเลย ...ฉันอ่านทุกคืนก่อนนอน”']]);
  echo('d7_home', 'wishEveryone', 'mom', 'คำอธิษฐานว่าอยากให้ทุกคนอยู่ครบ', F('wishEveryone'), [
    ['mom', '(ลูบหัว) “ลูกเคยขอพรวันเกิดว่าอยากให้ทุกคนอยู่ครบ ...แม่ยังจำ”']]);
  echo('d3_l_canteen', 'rainLog', 'prapha', 'ตารางฝนที่ขอให้จดต่อ', F('rainLog'), [
    ['prapha:serious', '“ตารางฝนที่{you}ขอให้จดต่อ ฉันจดมาถึงวันนี้ ...สามวันนี้ฝนจะหนักขึ้น”']]);
  echo('d7_m_class', 'jetNoFight', 'jet', 'วันงานโรงเรียนที่เฟิสจำไปตลอด', F('jetNoFight'), [
    ['jet:smile', '“{you}บอกว่าเฟิสจะจำวันงานโรงเรียนไปตลอด ...จริงด้วย เขาเล่าให้ทุกคนฟังทุกวันเลย”']]);
  echo('d3_m_class_3', 'mewDrewYou', 'mew', 'รูปที่คุณนั่งให้วาด', F('mewDrewYou'), [
    ['mew:smile', '(กระซิบข้ามโต๊ะ) “รูปที่{you}นั่งให้วาด เสร็จแล้วนะ จะให้วันปิดเทอม ห้ามแอบดู”']]);

  // Invitations you could not take: the friend brings it up, and lets it go.
  echo('d75_a_field', 'missedYing84', 'ying', 'วันที่ยิ่งรอซ้อมจนมืด', F('missedYing84'), [
    ['ying:awkward', '“วันนั้นฉันรอ{you}ซ้อมจนมืดเลยนะ ...แต่วันนี้ถ้า{you}ลงแทน ก็หายกันแล้ว”']]);
  echo('d80_m_corridor', 'missedNut84', 'nut', 'รายการที่ไม่มีผู้ฟัง', F('missedNut84'), [
    ['nut:smirk', '“ผู้ฟังคนแรกที่หายไปวันนั้น... ไม่เป็นไร รายการวันนั้นห่วยเองแหละ ...แต่ครั้งหน้ามานะ”']]);
  echo('d64_m_class', 'missedMew68', 'mew', 'การ์ดวันแม่ที่ระบายคนเดียว', F('missedMew68'), [
    ['mew:smile', '“การ์ดวันแม่ แม่ชอบมากนะ ...ถึงฉันจะระบายเลอะขอบคนเดียวก็เถอะ”']]);
  echo('d60_m_field', 'missedJet68', 'jet', 'นิ้วที่โดนหัวแร้ง', F('missedJet68'), [
    ['jet:pout', '(นิ้วยังมีรอยแผลเป็นจุดเล็ก ๆ) “...วิทยุป้าติดแล้วนะวันนั้น ไม่ต้องมองนิ้ว”']]);
  echo('d45_m_hike', 'missedPrapha49', 'prapha', 'โต๊ะสองที่ในห้องสมุด', F('missedPrapha49'), [
    ['prapha:neutral', '“วันนั้นฉันจองโต๊ะไว้สองที่ ...ไม่เป็นไร ข้อเจ็ดฉันเข้าใจเองแล้ว แต่อธิบายคนเดียวมันเงียบ”']]);
  echo('d45_l_cook', 'missedNut49', 'nut', 'เสื้อแขนยาวกลางแดด', F('missedNut49'), [
    ['nut:gentle', '(พับแขนเสื้อขึ้นช้า ๆ รอยช้ำจางแล้ว) “เสื้อแขนยาววันนั้นไม่มีใครเห็นหรอก ...ไม่ต้องห่วง”']]);
  echo('d14_l_booth_3', 'missedFers33', 'jet', 'วันที่เฟิสถามหาคุณ', F('missedFers33'), [
    ['jet:neutral', '“วันที่ฉันไปรับเฟิสคนเดียว เขาถามหา{you}ทั้งทาง ...วันนี้เขาจะมาดูบูธ อยู่ด้วยนะ”']]);
  echo('d10_m_field', 'missedYing33', 'ying', 'นาฬิกาที่เดินช้า', F('missedYing33'), [
    ['ying:awkward', '“นาฬิกาวันนั้นเดินช้า ฉันเลยไม่รู้ว่าวิ่งได้เท่าไหร่จริง ...แต่ผ่านคัดตัวนะ ไม่ต้องทำหน้าแบบนั้น”']]);

  // Gifts you gave come back too.
  echo('d3_phone_mew_3', 'giftMewShell', 'mew', 'เปลือกหอยที่คุณให้', F('gave_mew_shell'), [
    ['telMew', '“เปลือกหอยที่{you}ให้ ฉันจะเอาไปเทียบกับที่ทะเลจริง ว่าที่ไหนสวยกว่า”']]);
  echo('d7_a_road_3', 'giftJetScrews', 'jet', 'น็อตที่คุณให้', F('gave_jet_screws'), [
    ['jet:neutral', '“น็อตที่{you}ให้ ...ใช้ยึดซี่ร่มคันนี้ตัวหนึ่ง ตรงที่มันชอบหลุด”']]);
  echo('d10_l_library_3', 'giftPraphaStar', 'prapha', 'ดาวกระดาษที่คุณพับให้', F('gave_prapha_star'), [
    ['prapha:smile', '(ดาวกระดาษห้อยอยู่ที่ซิปกระเป๋า) “เอาไปแข่งด้วย เป็นเครื่องราง ...ไม่ได้งมงายนะ แค่อยากพก”']]);
  echo('d64_m_corridor_3', 'giftNutCassette', 'nut', 'เทปม้วนเปล่าที่คุณให้', F('gave_nut_cassette'), [
    ['nut:laugh', '“เทปม้วนที่{you}ให้ อัดรายการเต็มแล้วทั้งสองหน้า! หน้าบีเป็นช่วงพิเศษ ห้ามให้ใครฟังก่อน{you}”']]);
  echo('d49_m_corridor_3', 'giftYingBandage', 'ying', 'พลาสเตอร์ลายการ์ตูน', F('gave_ying_bandage'), [
    ['ying:smile', '(ยกศอกให้ดู พลาสเตอร์ลายการ์ตูนแปะอยู่) “ใช้ของ{you} น้อง ๆ อิจฉาตาร้อนเลย”']]);

  // ---------- Ending signs ----------
  // Once a bond crosses a line, the next morning opens with a small change in how a friend treats you,
  // then the morning map shows as usual.
  const signScene = (key, bg, lines) => ({key, start: story.compileLines(`sign_${key}_`, lines, {bg, place: 'classroom', cast: []}, 'daily')});
  const signs = [
    {when: s => !s.era && s.role === 'male' && s.bonds.jet >= 70, ...signScene('jetBrother', 'classroom', [
      ['', 'เช้านี้มีนมกล่องรสจืดวางรออยู่บนโต๊ะคุณ รสที่คุณชอบ'],
      ['jet:neutral', '(ไม่หันมา) “ซื้อเกิน ...ถ้าฉันมีพี่ชาย คงต้องซื้อเกินแบบนี้ทุกวันแหละ”'],
      ['me', 'พี่ชาย?'],
      ['jet:blush', '“ไม่ได้พูด! ไม่ได้พูดอะไรทั้งนั้น ดื่มไป!”']])},
    {when: s => !s.era && s.role === 'female' && s.bonds.jet >= 70 && s.bonds.mew >= 18, ...signScene('jetSeat', 'classroom', [
      ['mew:smile', '(กระซิบข้างหู) “รู้ไหม เจ็ทเก็บที่นั่งข้าง ๆ ไว้ให้เธอทุกเช้าเลย ใครมานั่งเขาไล่หมด”'],
      ['jet:pout', '(ได้ยิน) “...ก็ตรงนั้นแดดไม่เข้าตา แค่นั้น”'],
      ['mew:laugh', '“แค่นั้นจริง ๆ!”']])},
    {when: s => !s.era && s.intellect >= 30 && s.bonds.jet < 60, ...signScene('independent', 'classroom', [
      ['prapha:think', '(มองสมุดของคุณที่จดล่วงหน้าไปสามบท) “{you}เก่งขึ้นเร็วมาก ...บางทีฉันรู้สึกว่า{you}มองไปไกลกว่าพวกเรา”'],
      ['jet:neutral', '(เหลือบมองจากหลังห้อง) “...เก่งจริง” (แล้วหันกลับไปซ่อมของต่อ)']])},
    {when: s => s.suspicion >= 7, ...signScene('distant', 'classroom', [
      ['', 'เจ็ทเลื่อนเก้าอี้ออกห่างจากโต๊ะคุณนิดหนึ่ง เหมือนไม่ได้ตั้งใจ'],
      ['jet:worried', '“...บางทีฉันก็ไม่รู้ว่า{you}คิดอะไรอยู่ ไม่รู้ว่า{you}มาจากไหน”'],
      ['nut:awkward', '(พยายามเปลี่ยนเรื่อง) “เอ้า ใครทำการบ้านเลขข้อสี่ได้บ้าง!”']])},
    {when: s => ['ying', 'nut', 'prapha'].every(k => s.bonds[k] >= 25), ...signScene('group', 'snack', [
      ['', 'หน้าประตูโรงเรียน ยิ่ง นัท และปภายืนรออยู่ด้วยกัน ไม่มีใครนัด'],
      ['ying:laugh', '“มาช้า! เรารอ{you}อยู่”'],
      ['nut:smirk', '“ไม่ได้รอ ยืนตรงนี้ทุกเช้าอยู่แล้ว ...ตั้งแต่อาทิตย์ที่แล้ว”'],
      ['prapha:smile', '“ตั้งแต่สิบสองวันที่แล้ว ฉันนับ”']])},
    // Grade 5-6 versions, without Mew.
    {when: s => s.era === 'after' && s.bonds.jet >= 75, ...signScene('afterBrother', 'classroom', [
      ['jet:neutral', '(วางขนมปังครึ่งก้อนบนโต๊ะคุณ) “แม่ฝากมา บอกว่า ‘ให้คนที่เดินกลับบ้านกับลูกทุกวัน’”'],
      ['jet:smile', '“...แม่ฉันเรียก{you}ว่าลูกอีกคนแล้วนะ ไม่ได้ขอความเห็นใคร”']])},
    {when: s => s.era === 'after' && s.suspicion >= 7 && s.bonds.jet < 70, ...signScene('afterDistant', 'classroom', [
      ['', 'ช่วงนี้เจ็ทนั่งกินข้าวกับยิ่งกับนัท ส่วนคุณนั่งปลายโต๊ะ'],
      ['ying:worried', '(กระซิบ) “{you}กับเจ็ททะเลาะอะไรกันหรือเปล่า เจ็ทบอกว่า{you}มีเรื่องที่ไม่ยอมเล่า”']])},
  ];
  story.signFor = state => {
    state.signsSeen ||= {};
    const s = signs.find(x => !state.signsSeen[x.key] && x.when(state));
    if (!s) return null;
    state.signsSeen[s.key] = true;
    return s.start;
  };

  // ---------- Where it is heading ----------
  // Mirrors the ending choice in journey.js, worded as a feeling rather than a number.
  story.endingHint = s => {
    if (s.day > 80 && !s.era) return 'ยังเร็วเกินจะรู้ ...เพิ่งเริ่มต้นเท่านั้นเอง';
    if (s.suspicion >= 10 && s.bonds.jet < 75) return 'ความลับเริ่มทำให้คุณยืนห่างจากทุกคน แม้แต่เจ็ท';
    const close = story.endingClose ?? 90;
    if (s.intellect >= (story.endingIntellect ?? 40) && s.bonds.jet < close) return 'คุณเก่งขึ้นในทางของตัวเอง เร็วจนเพื่อน ๆ เริ่มมองตามไม่ทัน';
    if (s.role === 'male') return s.bonds.jet >= close ? 'เจ็ทเริ่มมองคุณเหมือนคนในครอบครัว' : s.bonds.jet >= 60 ? 'เจ็ทนับคุณเป็นเพื่อนแล้ว แต่ยังมีบางอย่างที่เขาไม่ยอมพูด' : 'เจ็ทยังเว้นระยะกับคุณอยู่';
    if (s.bonds.jet >= close && s.bonds.mew >= 25) return 'มีใครบางคนเก็บที่นั่งข้าง ๆ ไว้ให้คุณเสมอ';
    return s.bonds.jet >= 60 ? 'คุณเป็นคนที่เจ็ทหันมาหาเวลามีเรื่อง' : 'เจ็ทยังเว้นระยะกับคุณอยู่';
  };
})();
