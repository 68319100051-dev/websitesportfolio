/* Day 1, the rainy afternoon, staged as one cinematic sequence:
   build-up (letterbox, slow push-in, clock ticking toward 15:46, the last ordinary laugh) →
   the moment (slow motion, colour drains, music cuts to a heartbeat, six-second choice) →
   impact (white flash, silence, ringing, muffled world, grey) →
   Mew's last words (her theme alone on a music box) → colour and sound slowly come back. */
(() => {
  'use strict';
  const story = window.JOURNEY_STORY;
  const n = story.nodes;
  const cast = (...a) => a.map(s => { const [who, face, f] = s.split(':'); return {who, face, focus: f === '*'}; });
  const merge = (id, extra) => Object.assign(n[id], extra);

  // ---------- Build-up ----------
  merge('storm1', {cine: true, music: 'requiem', clock: '15:31', caption: 'DAY 1 · วันฝนตก', chapter: 'ฝนวันนั้น', next: 'stormB1',
    text: 'ท้องฟ้าเหนือโรงเรียนกลายเป็นสีเทาเข้มตั้งแต่บ่าย ลมพัดใบจามจุรีจนพลิกด้าน เด็กส่วนใหญ่กลับบ้านไปแล้ว เหลือคุณ เจ็ท มิ้ว และเสียงฝนที่เริ่มดังขึ้นทีละนิด'});
  Object.assign(n, {
    stormB1: {bg: 'rain', rain: true, cine: true, music: 'requiem', clock: '15:38', heartbeat: 48, speaker: 'ผู้บรรยาย',
      text: 'นาฬิกาหน้าอาคารเดินช้ากว่าทุกวัน คุณนับมาเก้าสิบวัน ทุกเช้า ทุกเย็น ทุกเรื่องเล็ก ๆ ที่จดไว้ ตอนนี้เหลือไม่ถึงสิบนาที', next: 'stormB2'},
    stormB2: {bg: 'rain', rain: true, cine: true, music: 'requiem', clock: '15:40', heartbeat: 52, who: 'jet', speaker: 'เจ็ท',
      cast: cast('jet:smile:*', 'mew:smile'),
      text: '(ยื่นร่มสีฟ้าให้มิ้วอย่างภูมิใจ) “ซ่อมเสร็จแล้วนะ กางมือเดียวได้ ลองดูสิ”',
      textWhen: [{require: {flag: 'umbrellaFixedEarly'}, text: '(ยื่นร่มสีฟ้าให้มิ้ว แล้วหันมามองคุณ) “ร่มที่เราหยอดน้ำมันด้วยกันวันนั้นไง ตอนนี้ลื่นที่สุดในโรงเรียนแล้ว”'}],
      next: 'stormB3'},
    stormB3: {bg: 'rain', rain: true, cine: true, music: 'requiem', clock: '15:41', heartbeat: 54, who: 'mew', speaker: 'มิ้ว', sfx: 'umbrella',
      cast: cast('jet:laugh', 'mew:b-giggle:*'),
      text: '(กางร่มด้วยมือเดียวแล้วหมุนหนึ่งรอบ หัวเราะเสียงใส) “ลื่นจริงด้วย! เจ็ทเก่งที่สุดเลย”', next: 'stormB4'},
    stormB4: {bg: 'rain', rain: true, cine: true, music: 'requiem', clock: '15:42', heartbeat: 58, who: 'mew', speaker: 'มิ้ว',
      cast: cast('jet:smile', 'mew:smile:*'),
      text: '(หันมาหาคุณ) “วันนี้{you}เงียบทั้งวันเลยนะ... ไม่เป็นไร พรุ่งนี้เราไปร้านป้ากันอีกนะ”',
      textWhen: [
        {require: {flag: 'flowerWalk'}, text: '(หันมาหาคุณ) “วันนี้{you}เงียบทั้งวันเลยนะ... เสาร์นี้ยังไปเก็บดอกไม้กันอยู่ใช่ไหม ห้ามผิดนัดนะ”'},
        {require: {flag: 'catPromise'}, text: '(หันมาหาคุณ) “วันนี้{you}เงียบทั้งวันเลยนะ... พรุ่งนี้อย่าลืมเอาข้าวไปให้ส้มฉุนด้วยนะ สัญญาแล้วนะ”'},
      ], next: 'stormB5'},
    stormB5: {bg: 'rain', rain: true, cine: true, music: 'requiem', clock: '15:43', heartbeat: 64, speaker: 'ผู้บรรยาย', slowText: true,
      text: 'คุณอยากบอกทุกอย่าง อยากจับมือเธอไว้ไม่ให้ไปไหน แต่ถ้าพูดออกไป จะมีใครเชื่อ เด็ก ป.4 คนหนึ่งจะหยุดฝนได้อย่างไร', next: 'storm2'},
  });
  merge('storm2', {cine: true, music: 'requiem', clock: '15:44', heartbeat: 70, who: 'mew', actor: undefined,
    cast: cast('jet:smile', 'mew:b-umbrella:*'),
    text: '(หันมาจากใต้ร่มสีฟ้า) “เดี๋ยวไปซื้อน้ำอัดลมถุงมาแบ่งกันนะ แป๊บเดียว” (เธอก้าวออกจากชายคา ร่มที่เจ็ทซ่อมกางได้ลื่นกว่าทุกครั้ง)'});
  if (n.stormPrepared1) merge('stormPrepared1', {cine: true, music: 'requiem', clock: '15:45', heartbeat: 80});
  if (n.stormReported1) merge('stormReported1', {cine: true, music: 'requiem', clock: '15:45', heartbeat: 80});

  // ---------- The moment ----------
  merge('storm3', {cine: true, slowmo: true, music: 'silence', clock: '15:46', heartbeat: 96, sfx: ['car', 'thunder'], fx: 'lightning'});
  merge('stormchoice', {cine: true, slowmo: true, music: 'silence', clock: '15:46', heartbeat: 128, actor: undefined, cast: cast('mew:umbrella'),
    text: 'เสียงฝนหายไป เหลือเพียงเสียงหัวใจของคุณเอง โลกช้าลงเพียงเสี้ยววินาที คุณวิ่งได้ ทำอะไรได้สักอย่าง แต่เวลาไม่พอให้คิดครบทุกทาง'});
  for (const id of ['stormpull', 'stormtogether', 'stormshelter', 'stormfroze']) if (n[id]) merge(id, {cine: true, slowmo: true, music: 'silence', heartbeat: 150, sfx: id === 'stormfroze' ? undefined : 'run'});
  if (n.stormfroze) delete n.stormfroze.fx;

  // ---------- Impact and the silence after ----------
  merge('stormafter', {cine: true, flash: true, fx: 'impact', music: 'silence', heartbeat: 0, muffle: true, grey: true, art: 'storm', slowText: true,
    sfx: ['impact', 'whiteout', 'ringing'], next: 'stormSilence',
    text: 'แสงขาวกลืนทุกอย่าง แล้วความเงียบก็เข้ามาแทนที่'});
  n.stormSilence = {bg: 'rain', rain: true, cine: true, muffle: true, grey: true, art: 'storm', music: 'silence', slowText: true, speaker: 'ผู้บรรยาย',
    text: 'เสียงฝนดังอยู่ไกลเหมือนอยู่ใต้น้ำ ร่มสีฟ้าติดอยู่กับพุ่มไม้ข้างทาง ถุงน้ำอัดลมแตกตรงขอบถนน มีคนวิ่งออกมาจากอาคาร คุณเห็นปากพวกเขาขยับ แต่ไม่ได้ยินอะไรเลย',
    next: 'stormjet'};
  merge('stormjet', {cine: true, muffle: true, grey: true, music: 'silence', slowText: true});

  // ---------- Mew's last words ----------
  merge('stormwords', {cine: true, grey: true, art: 'storm', music: 'mewtheme', fx: 'glow', slowText: true, muffle: false, actor: undefined});

  // ---------- Jet's reaction, beat by beat ----------
  // A real reaction isn't one line: he freezes, refuses to believe it, runs, can't bring himself to touch
  // her, shouts for help, holds on, and finally goes numb and blames himself. Bodies only tremble or sag
  // here (the "heavy" flag), and faces dissolve slowly.
  const beat = (face, text, extra = {}) => ({bg: 'rain', rain: true, cine: true, grey: true, heavy: true, music: 'silence',
    who: 'jet', speaker: 'เจ็ท', cast: cast(`jet:${face}:*`), slowText: true, ...extra, text});
  n.stormSilence.next = 'stormJ1';
  Object.assign(n, {
    stormJ1: beat('surprised', '(ยืนนิ่งอยู่ใต้ชายคา มือยังยกค้างเหมือนเพิ่งยื่นร่มให้ใคร) “...มิ้ว?”', {muffle: true, heartbeat: 40, next: 'stormJ2'}),
    stormJ2: beat('worried', '(กะพริบตาช้า ๆ เหมือนรอให้ภาพตรงหน้าหายไปเอง) “...ไม่ใช่... ไม่ใช่หรอก... มิ้วแค่ลื่น”', {muffle: true, heartbeat: 60, next: 'stormJ3'}),
    stormJ3: beat('shock', '“มิ้ว!!” (เขาวิ่งออกไปกลางฝน ลื่นจนเข่ากระแทกพื้น แล้วลุกขึ้นวิ่งต่อเหมือนไม่รู้สึกอะไร)',
      {sfx: ['run', 'splash'], heartbeat: 110, slowText: false, next: 'stormJ4'}),
    stormJ4: beat('b-reach', '(คุกเข่าลงข้างเธอ มือสั่นจนไม่กล้าแตะ) “มิ้ว... ลุกสิ... ฝนเข้าตาหมดแล้ว ลุกก่อน แล้วค่อยหัวเราะใส่ฉันก็ได้”',
      {heartbeat: 90, next: 'stormJ5'}),
    stormJ5: beat('worried', '(หันมาหาคุณ ตาเบิกกว้าง เสียงแตก) “{name}! เรียกครู! เรียกใครก็ได้! ทำไมยืนเฉยอยู่ล่ะ!”',
      {heartbeat: 100, slowText: false, next: 'stormJ6'}),
    stormJ6: {bg: 'rain', rain: true, cine: true, grey: true, heavy: true, music: 'silence', who: 'me', speaker: '{name}',
      cast: cast('jet:worried'), text: '“...เรียกแล้ว ครูกำลังวิ่งมา” (เสียงของคุณเองฟังเหมือนเสียงคนอื่น)', next: 'stormjet'},
  });
  merge('stormjet', {cine: true, grey: true, heavy: true, muffle: false, music: 'silence', slowText: true, actor: undefined, who: 'jet',
    cast: cast('jet:b-hold:*'), mood: 'คุกเข่า · มือสั่น',
    text: '(ประคองหัวเธอขึ้นวางบนตัก ก้มตัวบังฝนให้) “ไม่เป็นไรนะ... ร่มยังไม่พังเลย เห็นไหม ฉันซ่อมให้แล้ว... ซ่อมให้แล้วนะ”'});
  n.stormwords.next = 'stormJ7';
  Object.assign(n, {
    stormJ7: beat('cry', '(เขย่าไหล่เธอเบา ๆ เสียงสั่นจนแทบไม่เป็นคำ) “มิ้ว... เมื่อกี้ยังหัวเราะอยู่เลย... หัวเราะอีกทีสิ ทีเดียวก็ได้... นะ”',
      {music: 'sad', next: 'stormJ8'}),
    stormJ8: {bg: 'rain', rain: true, cine: true, grey: true, heavy: true, music: 'sad', speaker: 'ผู้บรรยาย', cast: [], slowText: true,
      text: 'ผู้ใหญ่หลายคนวิ่งมาถึง มือของเจ็ทถูกแกะออกจากมือเธอทีละนิ้ว', next: 'stormJ9'},
    stormJ9: beat('b-down', '(นั่งแปะลงบนถนนเปียก มองมือตัวเองที่ว่างเปล่า) “...ฉันน่าจะไปซื้อน้ำเอง... ถ้าฉันไปเอง... ถ้าฉันไม่ซ่อมร่มให้มันกางง่าย...”',
      {music: 'sad', next: 'stormcomfort'}),
  });

  // ---------- Sound and colour slowly come back ----------
  merge('stormcomfort', {cine: true, music: 'sad', heavy: true, actor: undefined, cast: cast('jet:withdrawn')});
  for (const id of ['stormquiet', 'stormhand', 'stormhelp']) if (n[id]) merge(id, {music: 'sad', heavy: true, actor: undefined});
  merge('stormquiet', {who: 'jet', speaker: 'เจ็ท', cast: cast('jet:withdrawn:*'),
    text: '(ผ่านไปนาน เขาขยับเข้ามาจนไหล่แตะกัน กำแหวนสีฟ้าของเธอไว้ในมือ) “...อย่าไปไหนนะ {name}... อย่าไปไหนอีกคน”'});
  merge('stormhand', {who: 'jet', speaker: 'เจ็ท', cast: cast('jet:cry:*'),
    text: '(เกร็งเหมือนจะดึงมือหนี แล้วกลับบีบมือคุณแน่น ลมหายใจขาดเป็นช่วง ๆ) “มือ{you}อุ่นจัง... มือมิ้วเย็นมากเลย... ฉันจับเมื่อกี้...”'});
  n.stormhelp2 = {bg: 'rain', rain: true, heavy: true, music: 'sad', who: 'jet', speaker: 'เจ็ท', cast: cast('jet:withdrawn:*'),
    text: '(ไม่เงยหน้า น้ำฝนหยดจากปลายผม) “...ทุกคนมาช้า... ฉันก็ช้า... ช้ากันหมดเลย”', next: n.stormhelp.next};
  merge('stormhelp', {cast: [], next: 'stormhelp2'});
  // Weeks later: the empty desk first, then Jet himself.
  merge('aftermew', {actor: undefined, cast: [], text: 'โต๊ะของมิ้วว่าง ไม่มีใครกล้านั่ง เจ็ทเลิกแกะของเล่น เขานั่งวาดหุ่นยนต์ในสมุดเล่มหนาไว้ให้น้องเฟิสทุกพักเที่ยง', next: 'aftermew2'});
  n.aftermew2 = {bg: 'empty', heavy: true, who: 'jet', speaker: 'เจ็ท', cast: cast('jet:withdrawn:*'),
    text: '(มือหยุดเมื่อมีคนเรียกชื่อมิ้วจากหน้าห้อง เส้นดินสอเบี้ยวออกนอกกรอบ) “...ลบให้หน่อยได้ไหม ฉันลบเองไม่ได้”', next: 'sketchchoice'};
})();
