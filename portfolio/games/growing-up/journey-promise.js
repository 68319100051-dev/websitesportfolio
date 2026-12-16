/* The frame of the story: a promise the player once broke.
   In the original life Mew asked "อยู่กับเขาหน่อยนะ" on the rainy day and the player drifted away from Jet.
   Years later, on a rainy bus to meet Jet after his first message in years, the bus crashes at the same
   curve and the player wakes in grade 4. Time only runs forward: there is no way back to that future, and
   the story closes inside the new life. This file holds the opening, the goal for each phase with its
   progress measure, Mew's last words, and the closing rainy evening. */
(() => {
  'use strict';
  const story = window.JOURNEY_STORY;
  const n = story.nodes;

  // ---------- Opening: the evening of the crash ----------
  story.opening = 'future1';
  Object.assign(n, {
    future1: {bg: 'rain', cine: true, rain: true, music: 'sad', caption: 'อีกหลายปีข้างหน้า · รถเมล์สายสุดท้าย', speaker: 'ผู้บรรยาย',
      text: 'ฝนไหลเป็นทางบนกระจกรถเมล์ ไฟถนนสีส้มลอดผ่านทีละดวง คุณนั่งแถวหลังสุด เสื้อทำงานยังเปียกไหล่ข้างหนึ่ง วันนี้ยาวเหมือนทุกวันที่ผ่านมาหลายปี', next: 'future2'},
    future2: {bg: 'rain', cine: true, rain: true, music: 'sad', speaker: 'ผู้บรรยาย', sfx: 'pop',
      phone: {from: 'เจ็ท', time: '18:42', text: 'วันนี้ครบรอบมิ้ว... นายยังจำร่มสีฟ้าได้ไหม', textFemale: 'วันนี้ครบรอบมิ้ว... เธอยังจำร่มสีฟ้าได้ไหม'},
      text: 'โทรศัพท์สั่นในมือ ชื่อที่ขึ้นบนจอเป็นชื่อที่คุณไม่ได้เห็นมาหลายปี', next: 'future3'},
    future3: {bg: 'empty', cine: true, music: 'sad', speaker: 'ผู้บรรยาย',
      text: 'คุณจำได้ วันฝนตกตอน ป.4 มิ้วหันมาหาคุณเป็นคนสุดท้าย เธอพูดเบาจนเกือบกลืนไปกับเสียงฝน “อยู่กับเขาหน่อยนะ”', next: 'future4'},
    future4: {bg: 'empty', cine: true, music: 'sad', speaker: 'ผู้บรรยาย',
      text: 'แต่คุณยังเด็กเกินไป หลังมิ้ว ตามมาด้วยเฟิส เจ็ทผลักทุกคนออกไป และคุณก็ยอมถอยออกมาจริง ๆ ทีละก้าว จนวันหนึ่งไม่เหลือเหตุผลจะโทรหากันอีก', next: 'future5'},
    future5: {bg: 'rain', cine: true, rain: true, music: 'uneasy', speaker: 'ผู้บรรยาย',
      text: 'คุณพิมพ์ตอบ “กำลังไปหา” แล้วกดส่งไม่ทัน รถเมล์ลงจากเนินสะพาน ป้ายโรงเรียนประถมเก่าเลือนผ่านหน้าต่าง ทางโค้งตรงนั้น คุณจำมันได้ดีเกินไป', next: 'future6'},
    future6: {bg: 'rain', cine: true, rain: true, music: 'storm', fx: 'lightning', speaker: 'ผู้บรรยาย',
      text: 'เสียงยางเสียดถนนเปียกดังขึ้นพร้อมแสงไฟหน้าจากอีกฝั่ง โลกหมุนช้าลง คุณนึกถึงประโยคเดียวที่ไม่เคยทำตาม', next: 'future7'},
    future7: {bg: 'rain', cine: true, rain: true, music: 'storm', fx: 'impact', speaker: 'ผู้บรรยาย', text: 'แล้วทุกอย่างก็มืดลง', next: 'wake', blackout: true},
  });
  n.wake.wakeUp = true;
  n.wake.chapter = 'เก้าสิบวันก่อนฝนวันนั้น';
  // The waking memories now point back at that evening.
  n.self_1.text = 'คุณจำได้ว่าเมื่อครู่ยังอยู่บนรถเมล์ ฝนตก ข้อความ “กำลังไปหา” ยังส่งไม่ออก แล้วเสียงเบรกก็กลืนทุกอย่าง ไม่มีประตูวิเศษ ไม่มีคำอธิบาย มีเพียงห้องเรียนที่คุณจากมานานแล้ว';
  n.self_5.text = 'คุณลองนึกถึงทางกลับไปเย็นวันนั้น กลับพบเพียงกลิ่นฝนกับเสียงเบรก แต่มีอีกเสียงหนึ่งชัดกว่า “อยู่กับเขาหน่อยนะ” ครั้งนี้คุณยังมีเวลาเก้าสิบวัน';
  n.self_5.chapter = undefined;

  // ---------- Progress measures, one per phase ----------
  const FRIENDS = ['ying', 'nut', 'prapha'];
  story.progress = state => ({
    memories: state.memoryCount || 0,
    support: FRIENDS.filter(k => (state.bonds[k] || 0) >= 12).length + ((state.bonds.jet || 0) >= 20 ? 1 : 0),
    growth: ['nonviolence', 'anchor', 'coded', 'rest', 'technical', 'team', 'earlyCode'].filter(f => state.flags[f]).length,
  });
  story.goals = state => {
    const p = story.progress(state);
    const before = state.arc === 'ก่อนพายุ';
    const teen = /ม\.|จบ|สรุป/.test(state.arc) && !/ป\.5/.test(state.arc);
    return {
      promise: 'คำสัญญาที่เคยทิ้งไป: อยู่ข้างเจ็ท อย่าปล่อยให้เขาผ่านมันไปคนเดียว',
      phases: [
        {title: 'ก่อนวันฝนตก', goal: 'สร้างความทรงจำกับมิ้วและเพื่อน ๆ ให้มากที่สุด วันนั้นจะมาถึงอยู่ดี แต่สิ่งที่ทุกคนจำได้จะเปลี่ยนไป',
          measure: `ความทรงจำร่วมกัน ${p.memories}`, value: p.memories, max: 60, active: before},
        {title: 'หลังความสูญเสีย', goal: 'อย่าถอยออกมาเหมือนครั้งก่อน และช่วยให้เจ็ทมีคนอื่นข้าง ๆ นอกจากคุณ',
          measure: `คนที่ยังอยู่ข้างเจ็ท ${p.support}/4`, value: p.support, max: 4, active: !before && !teen},
        {title: 'วันที่โตขึ้น', goal: 'ช่วยให้เจ็ทหาทางสร้างสิ่งใหม่ แทนการใช้กำปั้นหรือปิดตัวเอง',
          measure: `ก้าวที่เจ็ทเลือกเอง ${p.growth}`, value: p.growth, max: 5, active: teen},
      ],
    };
  };

  // ---------- Mew's last words: the request is always there; memories decide what surrounds it ----------
  n.stormwords.text = 'ท่ามกลางเสียงฝน มิ้วหันมาหาคุณ เสียงเธอเบาจนเกือบกลืนหาย “อยู่กับเขาหน่อยนะ” ประโยคเดิม ประโยคเดียวกับที่คุณเคยได้ยินมาแล้วครั้งหนึ่ง และไม่เคยทำตาม';
  n.stormwords.textWhen = [
    {require: {memories: 45}, text: 'มิ้วกำแหวนกับกล่องไม้ไว้แน่น เธอยิ้มให้คุณทั้งที่ฝนยังตก “เก้าสิบวันนี้สนุกที่สุดเลยนะ... อยู่กับเขาหน่อยนะ” คราวนี้คุณพยักหน้าทันที และเธอเห็นมัน'},
    {require: {memories: 22}, text: 'มิ้วเรียกชื่อเจ็ทก่อน แล้วหันมาหาคุณ “ขอบใจที่อยู่ด้วยกันตลอดเลยนะ... อยู่กับเขาหน่อยนะ” คุณจับมือเธอไว้ ครั้งนี้คุณไม่ได้แค่ยืนดู'},
  ];

  // ---------- Closing: the same rainy evening, years later, inside this life ----------
  // Every ending flows here before the credits. There is no return to the old future.
  for (const id of ['endingBrother', 'endingFriend', 'endingLove', 'endingCompanion', 'endingIndependent', 'endingDistant']) n[id].next = 'promise1';
  Object.assign(n, {
    promise1: {bg: 'rain', rain: true, music: 'tender', caption: 'หลายปีต่อมา · วันครบรอบมิ้ว', transition: true, speaker: 'ผู้บรรยาย',
      text: 'ฝนตกในเย็นวันเดียวกับที่ในชีวิตเดิมคุณเคยนั่งอยู่บนรถเมล์ คุณไม่ได้กลับไปที่นั่น และจะไม่มีวันได้กลับ ชีวิตนี้คือชีวิตเดียวที่คุณมี', next: 'promise2'},
    promise2: {bg: 'snack', rain: true, music: 'tender', speaker: 'ผู้บรรยาย',
      text: 'ครั้งนี้ไม่มีข้อความที่ส่งไม่ทัน เจ็ทยืนรออยู่หน้าร้านป้าที่ปิดไปแล้ว ถือร่มสีฟ้าที่ก้านยังลื่นเหมือนวันที่ซ่อม',
      textWhen: [
        {require: {flag: 'liedJet', suspicionMin: 6}, text: 'ครั้งนี้คุณเป็นคนส่งข้อความไปก่อน “ไปหาที่ร้านป้านะ” ไม่ถึงนาทีเจ็ทก็ตอบกลับ คุณยังเก็บความลับไว้ แต่ไม่ได้ทิ้งคำสัญญา'},
      ], next: 'promise3'},
    promise3: {bg: 'snack', rain: true, music: 'hopeful', speaker: 'เจ็ท', who: 'jet', cast: [{who: 'jet', face: 'smile', focus: true}],
      text: '“มาช้านะ” (เขายื่นร่มให้ครึ่งหนึ่ง) “ไปเดินทางเดิมกัน มิ้วชอบให้เราเดินฝั่งในเสมอ”',
      textWhen: [
        {require: {flag: 'toldJet'}, text: '“วันนี้ใช่ไหม วันที่{you}เคยเล่าให้ฟังตอน ป.4” (เขายื่นร่มให้ครึ่งหนึ่ง) “ฉันไม่เคยเชื่อทั้งหมดหรอก แต่ฉันจำวันที่ได้ทุกปี”'},
        {require: {flag: 'trustMe'}, text: '“{you}สัญญาว่าจะเล่าให้ฉันฟังเป็นคนแรก” (เขายื่นร่มให้ครึ่งหนึ่ง) “ยังไม่ต้องเล่าวันนี้ก็ได้ แค่เดินด้วยกันก่อน”'},
      ], textFemale: '“มาช้านะ” (เขายื่นร่มให้ครึ่งหนึ่ง) “ไปเดินทางเดิมกัน มิ้วชอบให้เราเดินฝั่งในเสมอ”', next: 'promise4'},
    promise4: {bg: 'rain', rain: true, music: 'hopeful', speaker: 'ผู้บรรยาย',
      text: 'คุณเดินผ่านทางโค้งหลังสะพานด้วยกัน รถคันหนึ่งลงเนินมาช้า ๆ ไม่มีอะไรเกิดขึ้น เจ็ทเดินฝั่งถนน คุณเดินฝั่งใน เหมือนเด็กสองคนที่ไม่เคยถูกพรากออกจากกัน', next: 'promise5'},
    promise5: {bg: 'playground', music: 'hopeful', speaker: 'ผู้บรรยาย',
      text: 'คุณไม่ได้ช่วยใครให้รอด และไม่ได้ลบวันฝนตกออกจากโลก แต่ครั้งนี้ คำสัญญาที่มิ้วฝากไว้ไม่ได้ถูกทิ้งไว้ข้างทาง', next: 'credits'},
  });
  n.credits.text = 'อดีตไม่ได้ถูกแก้ไขทั้งหมด แต่ชีวิตไม่ได้หยุดอยู่ตรงนั้น เรื่องของเจ็ท และเรื่องของคุณ ยังเดินหน้าต่อไปด้วยกัน';
})();
