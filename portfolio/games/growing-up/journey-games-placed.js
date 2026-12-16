/* Places the six newer mini-games as an extra option on existing choices, so most days offer one.
   Each option builds the same nodes the scene compiler builds for a game option: an intro line that
   runs the game, then win or lose lines. */
(() => {
  'use strict';
  const story = window.JOURNEY_STORY;
  const n = story.nodes;

  // Where the other options of this choice end up ('@turn' for day scenes, 'daily' for older events).
  const endOf = ch => {
    let k = ch.choices[0].goto, guard = 0;
    while (n[k] && !n[k].choices && !n[k].game && guard++ < 60) { const nx = n[k].next; if (!n[nx]) return nx; k = nx; }
    return '@turn';
  };
  function addGame(choiceId, {text, hint, game, win, lose}) {
    const ch = n[choiceId];
    if (!ch?.choices || ch.choices.some(c => c.game)) return;
    const end = endOf(ch);
    const cast = (ch.cast || []).map(c => `${c.who}:${c.face}`);
    const ctx = {bg: ch.bg, rain: ch.rain, place: ch.place, cast, lineBase: 100};
    const gid = `${choiceId}_game`;
    // Only the people who speak in a branch stay on stage for it.
    const speakers = lines => new Set(lines.map(([t]) => t.split(':')[0]));
    const only = lines => ({...ctx, cast: cast.filter(t => speakers(lines).has(t.split(':')[0]))});
    const w = story.compileLines(`${gid}_w`, win.lines, only(win.lines), end);
    const l = story.compileLines(`${gid}_l`, lose.lines, only(lose.lines), end);
    n[gid] = {bg: ch.bg, rain: ch.rain, speaker: 'ผู้บรรยาย', text: game.intro, cast: (ch.cast || []).map(c => ({...c, focus: false})),
      game: {...game, win: w, lose: l, effectsWin: win.effects, effectsLose: lose.effects}};
    ch.choices.push({text, hint, effects: {}, goto: gid, game: true});
    const sceneId = choiceId.replace(/_choice$/, '');
    if (story.scenes?.[sceneId]) story.scenes[sceneId].hasGame = true;
  }

  // ---------- Paint (Mew) ----------
  addGame('d30_l_tree_choice', {text: 'ลองผสมสีท้องฟ้าหลังฝนให้มิ้วดู', hint: 'ครูศิลปะคนแรกของมิ้ว', game: {type: 'paint', title: 'ท้องฟ้าหลังฝน', intro: 'มิ้วเปิดกล่องสีน้ำแล้วยื่นพู่กันให้ “ลองผสมให้ดูหน่อย ฟ้า ขาว แล้วแต้มเหลือง”', winLine: 'สีบนกระดาษเหมือนท้องฟ้าหลังฝนจริง ๆ', loseLine: 'สีออกมาเป็นสีน้ำในคลองอีกแล้ว'},
    win: {effects: {mew: 3, flag: 'skyPainted'}, lines: [
      ['mew:b-giggle', '“เหมือนเป๊ะ! {name}ต้องเป็นครูศิลปะแทนฉันแล้ว!”'],
      ['me', 'มิ้วเป็นครู ฉันเป็นผู้ช่วย'],
      ['mew:smile', '(เก็บกระดาษใส่สมุดอย่างระวัง) “รูปนี้ฉันจะเก็บไว้ ใส่กล่องไม้ของเจ็ทด้วย”']]},
    lose: {effects: {mew: 2}, lines: [
      ['mew:laugh', '“สีน้ำในคลองอีกแล้ว! มีขวดลอยด้วยไหมเนี่ย!”'],
      ['me', 'ขวดลอยเป็นศิลปะ'],
      ['mew:smile', '“งั้นตั้งชื่อรูปว่า ‘ท้องฟ้าของ{name}’ ไม่ต้องเหมือนใครก็ได้”']]}});
  addGame('home_phone_mew_choice', {text: 'ลองผสมสีตามที่เธอบอกไปด้วยกัน', hint: 'ระบายไปคุยไป', game: {type: 'paint', title: 'สีท้องฟ้าผ่านโทรศัพท์', intro: 'คุณหยิบสีน้ำของตัวเองมาวางข้างโทรศัพท์ “เดี๋ยวลองผสมไปพร้อมกันนะ”', winLine: 'สีของสองคนออกมาเหมือนกันพอดี', loseLine: 'สีของคุณเข้มกว่าของมิ้วเยอะ'},
    win: {effects: {mew: 3}, lines: [
      ['telMew', '“ของฉันก็ได้สีนั้นเหมือนกัน! เราวาดท้องฟ้าเดียวกันอยู่สองบ้านเลย!”'],
      ['me', 'ท้องฟ้าเดียวกัน']]},
    lose: {effects: {mew: 2}, lines: [
      ['telMew', '“ของ{you}สีฟ้ามืดเลย! เหมือนก่อนฝนตก ไม่ใช่หลังฝน!”'],
      ['me', 'ก่อนฝนก็ได้... ไม่สิ เอาหลังฝน'],
      ['telMew', '(หัวเราะ) “หลังฝนดีกว่าเสมอแหละ”']]}});
  addGame('d10_l_canteen_choice', {text: 'ช่วยมิ้วลงสีรูปทุกคน', hint: 'ภาพที่ครบทุกคน', game: {type: 'paint', title: 'สีพื้นหลังรูปห้าคน', intro: 'มิ้วยื่นรูปลายเส้นทุกคนมาให้ “พื้นหลังต้องเป็นท้องฟ้าหลังฝน ช่วยผสมหน่อย”', winLine: 'พื้นหลังสว่างเหมือนแดดเพิ่งออก', loseLine: 'พื้นหลังเข้มจนทุกคนดูเศร้า'},
    win: {effects: {mew: 2, nut: 1, ying: 1, flag: 'mewDrewYou'}, lines: [
      ['mew:b-giggle', '“เสร็จแล้ว! ทุกคนยิ้มอยู่ใต้ท้องฟ้าเดียวกัน!”'],
      ['nut:laugh', '“ทำไมฉันยังมีหนวดอยู่!”'],
      ['ying:laugh', '“เพราะนายยังมีคราบนม!”']]},
    lose: {effects: {mew: 1, ying: 1}, lines: [
      ['mew:pout', '“ฟ้ามืดไป เหมือนจะฝนตก...”'],
      ['ying:smile', '“ไม่เป็นไร ฝนตกก็มีพวกเราอยู่ในรูปด้วยกัน”'],
      ['nut:smirk', '“ฉันถือร่มให้ทุกคนในรูปเอง”']]}});

  // ---------- Change (Mew's mother's stall) ----------
  addGame('a_market_choice', {text: 'ช่วยแม่มิ้วทอนเงินช่วงลูกค้าแน่น', hint: 'คิดเลขให้ไวกว่าแม่ค้า', game: {type: 'change', title: 'แผงผักแม่มิ้ว', intro: 'ลูกค้าห้าคนยืนต่อแถวพร้อมกัน แม่มิ้วยื่นกระป๋องเงินมาให้ “ช่วยทอนหน่อยนะลูก”', winLine: 'ทอนถูกทุกคน แม่มิ้วยกนิ้วให้', loseLine: 'ทอนพลาดไปหลายคน ต้องวิ่งตามคืน'},
    win: {effects: {mew: 3, intellect: 1, flag: 'helpedMewMom'}, lines: [
      ['mewmom', '“เด็กคนนี้เก่งเลขกว่าแม่ค้าอีก มาช่วยทุกเย็นได้ไหมจ๊ะ”'],
      ['mew:b-giggle', '“แม่ชอบ{you}แล้ว! ค่าจ้างเป็นขนมครกนะ!”']]},
    lose: {effects: {mew: 2}, lines: [
      ['mewmom', '(หัวเราะ) “ไม่เป็นไรจ้ะ ลูกค้าแถวนี้รู้จักกันหมด ไปเอาคืนได้”'],
      ['mew:laugh', '“เดี๋ยวฉันวิ่งตามป้าคนนั้นเอง!”']]}});
  addGame('mew64_choice', {text: 'ช่วยแม่มิ้วขายของจนแผงว่าง', hint: 'ให้มิ้วได้อยู่กับแม่นานขึ้น', game: {type: 'change', title: 'ก่อนตลาดวาย', intro: 'ตลาดเย็นคนแน่นขึ้นอีกรอบ มิ้วกระซิบ “ขายหมดเร็ว แม่จะได้กลับบ้านพร้อมเรา”', winLine: 'ผักหมดแผงก่อนฟ้ามืด', loseLine: 'ผักเหลือครึ่งตะกร้า'},
    win: {effects: {mew: 3, flag: 'mewFamily'}, lines: [
      ['mewmom', '“หมดแผงแล้ว! วันนี้กลับบ้านพร้อมลูกได้แล้ว”'],
      ['mew:smile', '(จับมือแม่ข้างหนึ่ง จับแขนเสื้อคุณอีกข้าง) “เดินกลับด้วยกันสามคนนะ”']]},
    lose: {effects: {mew: 2}, lines: [
      ['mewmom', '“เหลือนิดหน่อยไม่เป็นไร พรุ่งนี้ขายใหม่”'],
      ['mew:gentle', '“ขอบใจนะที่ช่วย แม่ยิ้มทั้งเย็นเลย”']]}});

  // ---------- Radio (Nut) ----------
  addGame('home_radio_choice', {text: 'เป็นคนกดเพลงประกอบให้รายการ', hint: 'ทีมงานเบื้องหลังคลื่นนัทเอฟเอ็ม', game: {type: 'radio', title: 'คลื่นนัทเอฟเอ็ม ออกอากาศ', intro: 'นัทนับถอยหลังผ่านโทรศัพท์ “สาม สอง หนึ่ง... ออนแอร์! กดคิวตามฉันนะ!”', winLine: 'ทุกคิวลงพอดี รายการลื่นไหล', loseLine: 'คิวมุกมาก่อนเพลง ทั้งรายการปั่นป่วน'},
    win: {effects: {nut: 3, flag: 'radioPartner'}, lines: [
      ['telNut', '“รายการที่ดีที่สุดในประวัติศาสตร์คลื่น! {name}คือโปรดิวเซอร์ประจำสถานี!”'],
      ['me', 'โปรดิวเซอร์ได้เงินเดือนเท่าไหร่'],
      ['telNut', '“ยางลบไดโนเสาร์ยืมได้ตลอดชีพ!”']]},
    lose: {effects: {nut: 2}, lines: [
      ['telNut', '(หัวเราะลั่น) “เพลงมาตอนพยากรณ์อากาศ! แต่ฟังแล้วตลกดี ใช้แบบนี้ต่อไปเลย!”']]}});
  addGame('d84_phone_nut_choice', {text: 'ช่วยกดเสียงประกอบมุกให้', hint: 'มุกจะตลกขึ้นถ้ามีเสียงประกอบ', game: {type: 'radio', title: 'มุกพร้อมเสียงประกอบ', intro: 'นัทกระแอม “ฉันเล่ามุก นายกดเสียงตามคิวนะ ห้ามพลาด!”', winLine: 'เสียงประกอบลงพอดีทุกมุก', loseLine: 'เสียงประกอบมาผิดจังหวะ'},
    win: {effects: {nut: 3}, lines: [
      ['telNut', '“ได้ผล! พอมีเสียงประกอบ มุกปลากลายเป็นมุกระดับชาติ!”'],
      ['mom', '(ตะโกนจากครัว) “ลูกเปิดรายการอะไร ตลกดี!”']]},
    lose: {effects: {nut: 2}, lines: [
      ['telNut', '“เสียงปรบมือมาก่อนมุกจบ! ...แต่ก็ตลกไปอีกแบบนะ”']]}});
  addGame('d14_m_gate_choice', {text: 'ซ้อมเปิดรายการพร้อมคิวกับนัท', hint: 'ให้เขาพร้อมต่อหน้าพ่อ', game: {type: 'radio', title: 'ซ้อมพิธีกรหน้าเวที', intro: 'นัทยืนบนม้านั่ง จับไมค์กระดาษแน่น “กดคิวให้ฉันนะ ถ้าคิวตรง ฉันจะไม่ตื่นเต้น”', winLine: 'นัทพูดตามคิวได้ไม่ติดสักคำ', loseLine: 'คิวพลาด นัทหัวเราะจนพูดไม่จบ'},
    win: {effects: {nut: 3, flag: 'nutDadShow'}, lines: [
      ['nut:b-cheer', '“พร้อมแล้ว! พ่อต้องภูมิใจแน่!”'],
      ['ying:b-thumbs', '“ฉันจะนั่งข้างพ่อนาย แล้วปรบมือดังที่สุด”']]},
    lose: {effects: {nut: 2}, lines: [
      ['nut:laugh', '“พลาดก็ได้! ละครเราแนวตลกอยู่แล้ว!”'],
      ['ying:smile', '“นั่นแหละ เอาความตลกนี้ขึ้นเวทีไปเลย”']]}});
  addGame('d37_l_canteen_choice', {text: 'จับจังหวะพูดกับนัทแบบรายการวิทยุ', hint: 'ให้เขาพูดเรื่องจริงด้วยจังหวะของตัวเอง', game: {type: 'radio', title: 'พูดตามคิว ไม่ต้องมีมุก', intro: 'คุณบอกนัท “คิดว่าเป็นรายการวิทยุ ฉันกดคิวให้ นายพูดทีละประโยค”', winLine: 'นัทพูดจบทั้งย่อหน้าโดยไม่มีมุก', loseLine: 'นัทหลุดมุกตรงคิวที่สาม'},
    win: {effects: {nut: 3}, lines: [
      ['nut:surprised', '“...พูดจบแล้ว ไม่มีมุกเลย”'],
      ['mew:smile', '“ฟังแล้วอยากร้องไห้เลยนัท”'],
      ['ying:gentle', '“ใช่ ฉันด้วย”']]},
    lose: {effects: {nut: 2, mew: 1}, lines: [
      ['nut:b-laughcry', '“หลุดมุกจนได้! ความเคยชินระดับชาติ!”'],
      ['mew:laugh', '“แต่สองประโยคแรกดีมากนะ!”']]}});

  // ---------- Cook (Ying) ----------
  addGame('d64_l_canteen_choice', {text: 'ขอเรียนผัดข้าวกับยิ่งพรุ่งนี้เช้า', hint: 'ตีห้า ครัวบ้านยิ่ง', game: {type: 'cook', title: 'ข้าวผัดสูตรแม่ยิ่ง', intro: 'เช้าวันต่อมา ยิ่งยื่นตะหลิวให้ในครัวเล็ก ๆ “คุมไฟให้ดี แล้วใส่ของตามที่ฉันบอก”', winLine: 'ข้าวผัดหอมจนน้อง ๆ ตื่น', loseLine: 'ข้าวติดก้นกระทะนิดหน่อย'},
    win: {effects: {ying: 3, flag: 'yingRecipe'}, lines: [
      ['ying:b-thumbs', '“ผ่าน! น้อง ๆ ขอเติมทุกคน!”'],
      ['me', 'ใส่น้ำตาลนิดเดียว ทำตอนอารมณ์ดี'],
      ['ying:laugh', '“จำสูตรลับได้ด้วย! ต่อไปเป็นผู้ช่วยเชฟประจำบ้านฉันเลย”']]},
    lose: {effects: {ying: 2}, lines: [
      ['ying:laugh', '(ขูดก้นกระทะ) “ข้าวตังแบบนัทชอบ!”'],
      ['ying:smile', '“ครั้งแรกของฉันไหม้กว่านี้อีก ไม่เป็นไรหรอก”']]}});
  addGame('d45_l_cook_choice', {text: 'คุมไฟหม้อสนามเองกับยิ่ง', hint: 'ไม่ให้หมวกนัทเสียสละอีก', game: {type: 'cook', title: 'หม้อสนามค่ายลูกเสือ', intro: 'ยิ่งยึดหมวกนัทไปเก็บ แล้วชี้ไปที่กองไฟ “คุมไฟด้วยกัน ใส่ของตามที่ฉันบอกนะ”', winLine: 'ข้าวสุกทั้งหม้อ ไม่ไหม้สักเม็ด', loseLine: 'ก้นหม้อเป็นข้าวตังหนาเตอะ'},
    win: {effects: {ying: 3, nut: 1}, lines: [
      ['ying:b-thumbs', '“ข้าวหม้อสนามที่ดีที่สุดในค่าย!”'],
      ['nut:sad', '“...แล้วข้าวตังของฉันล่ะ”'],
      ['ying:laugh', '“ไม่มี! วันนี้ไม่มีอะไรไหม้!”']]},
    lose: {effects: {ying: 2, nut: 2}, lines: [
      ['nut:b-cheer', '“ข้าวตัง! ข้าวตังหนาที่สุดในค่าย!”'],
      ['ying:laugh', '“นัทดีใจกว่าตอนข้าวสุกอีก”']]}});
  addGame('d3_l_tree_choice', {text: 'ช่วยยิ่งผัดข้าวกล่องลายแมวเพิ่มอีกกล่อง', hint: 'ให้ทุกคนได้อิ่ม', game: {type: 'cook', title: 'ข้าวผัดฉลองปิดเทอม', intro: 'ยิ่งยกเตาแก๊สปิกนิกออกมาจากกระเป๋า “ยังเหลือข้าว ทำเพิ่มอีกกล่องให้ใครที่หิว”', winLine: 'ข้าวผัดกล่องสุดท้ายหอมที่สุด', loseLine: 'ข้าวไหม้นิดหน่อย แต่ยังกินได้'},
    win: {effects: {ying: 2, mew: 1, jet: 1}, lines: [
      ['ying:b-snack', '“กล่องนี้ของ{name} ฝีมือตัวเอง!”'],
      ['mew:b-giggle', '“ขอชิมคำหนึ่ง!”'],
      ['jet:smile', '“...อร่อยกว่าของยิ่งนิดหนึ่ง”'],
      ['ying:laugh', '“ว่าไงนะ!”']]},
    lose: {effects: {ying: 2}, lines: [
      ['ying:laugh', '“ไหม้นิดหน่อย กินกับนัทได้ นัทชอบข้าวตัง”'],
      ['jet:smile', '“...ก็อร่อยดี”']]}});
  addGame('d49_home_choice', {text: 'ช่วยแม่ผัดข้าวให้ได้รสแบบของยิ่ง', hint: 'ทำตามสูตรที่จำมา', game: {type: 'cook', title: 'ข้าวผัดสูตรยิ่งในครัวแม่', intro: 'แม่ยื่นตะหลิวให้ “ลูกคุมไฟ แม่ดูอยู่ ข้อสุดท้ายห้ามลืม ทำตอนอารมณ์ดี”', winLine: 'รสเหมือนของยิ่งจนแม่ตกใจ', loseLine: 'ไหม้ไปหน่อย แต่แม่กินหมดจาน'},
    win: {effects: {ying: 1, intellect: 1, flag: 'momFriedRiceYing'}, lines: [
      ['mom', '“อร่อยกว่าที่แม่ทำอีก! พรุ่งนี้ทำไปให้ยิ่งชิมนะ”'],
      ['me', 'ใส่ไข่ดาวสามฟอง'],
      ['mom', '(หัวเราะ) “นักกีฬาต้องกินเยอะ”']]},
    lose: {effects: {ying: 1}, lines: [
      ['mom', '“ไหม้นิดเดียว แม่ชอบตรงนี้แหละ กรอบดี”']]}});

  // ---------- Wire (Jet) ----------
  addGame('a_jet_house_choice', {text: 'ต่อสายวิทยุใหม่ทั้งชุดกับเจ็ท', hint: 'ให้วิทยุเก่าร้องเพลงอีกครั้ง', game: {type: 'wire', title: 'วิทยุเก่าของพ่อเจ็ท', intro: 'เจ็ทเปิดฝาหลังวิทยุ สายไฟสี่เส้นหลุดออกมา “ต่อสีเดียวกัน ซ้ายไปขวา อย่าให้ช็อต”', winLine: 'วิทยุมีเสียงขึ้นมา เพลงลูกทุ่งดังเต็มห้อง', loseLine: 'มีควันบาง ๆ ลอยออกมา'},
    win: {effects: {jet: 3, intellect: 1}, lines: [
      ['jet:b-laugh', '“มีเสียงแล้ว! วิทยุพ่อฉันกลับมาแล้ว!”'],
      ['fers:laugh', '(เต้นจนล้ม) “เพลงหุ่นยนต์!”'],
      ['jet:gentle', '(มองวิทยุนาน) “...พ่อเคยฟังเครื่องนี้ทุกเย็น”']]},
    lose: {effects: {jet: 2}, lines: [
      ['jet:surprised', '(รีบดึงปลั๊ก) “ควัน! ...ไม่เป็นไร ฟิวส์ขาดแค่นั้น”'],
      ['fers:smile', '“วิทยุตดเหรอพี่!”'],
      ['jet:laugh', '“...ใช่ วิทยุตด พรุ่งนี้ซ่อมใหม่”']]}});
  addGame('computer21_choice', {text: 'ช่วยเจ็ทต่อสายเมาส์กับคีย์บอร์ดใหม่', hint: 'เครื่องเก่าต้องได้รับการซ่อมก่อน', game: {type: 'wire', title: 'สายหลังเครื่องคอมเก่า', intro: 'เจ็ทกระซิบ “ปภาไม่ให้ถอดสาย... แต่มันหลวมอยู่แล้ว ช่วยต่อให้ถูกที”', winLine: 'จอกลับมาติด เมาส์ขยับลื่นขึ้น', loseLine: 'จอดับไปวูบหนึ่ง ปภาหันมามอง'},
    win: {effects: {jet: 2, prapha: 1, flag: 'earlyCode'}, lines: [
      ['jet:smile', '“ลื่นกว่าเดิมอีก”'],
      ['prapha:pout', '“...บอกแล้วว่าห้ามถอดสาย” (แต่ลองขยับเมาส์แล้วพยักหน้า) “ก็ดีขึ้นจริง”']]},
    lose: {effects: {jet: 1, prapha: 1}, lines: [
      ['prapha:angry', '“ใครถอดสาย!”'],
      ['jet:pout', '“...มันหลุดเอง”'],
      ['mew:laugh', '“สายมันอยากไปเที่ยว!”']]}});

  // ---------- Kittens (everyone) ----------
  addGame('d33_l_stairs_choice', {text: 'ตามหาลูกแมวที่หนีไปซ่อนให้ครบ', hint: 'ลูกแมวซนกว่าที่คิด', game: {type: 'kittens', title: 'ลูกแมวใต้บันได', intro: 'ลูกแมวทั้งสามวิ่งหายเข้าไปในกองของใต้บันได มิ้วกระซิบ “ดูหูมันนะ มันจะโผล่มา”', winLine: 'เจอครบทั้งสามตัว', loseLine: 'ยังหาไม่เจออีกตัวหนึ่ง'},
    win: {effects: {mew: 2, nut: 1, ying: 1, flag: 'kittensNamed'}, lines: [
      ['mew:b-giggle', '“ครบแล้ว! นม ไข่เจียว แล้วก็ดีเจ!”'],
      ['nut:b-cheer', '“ดีเจซ่อนเก่งที่สุด สมชื่อ!”'],
      ['ying:laugh', '“ซ่อนในรองเท้าฉัน!”']]},
    lose: {effects: {mew: 1, ying: 1}, lines: [
      ['ying:smile', '(ยกรองเท้าตัวเองขึ้น ลูกแมวตัวสุดท้ายนอนอยู่ข้างใน) “เจอแล้ว ในรองเท้าฉันเอง”'],
      ['mew:laugh', '“ยิ่งเป็นบ้านแมวไปแล้ว!”']]}});
  addGame('d80_a_stairs_choice', {text: 'หาลูกแมวตัวเล็กที่หลบฝนอยู่แถวนั้น', hint: 'อาจไม่ได้มีตัวเดียว', game: {type: 'kittens', title: 'ใครหลบฝนอยู่บ้าง', intro: 'เสียงร้องเล็ก ๆ ดังมาจากกองกล่องข้างบันได เจ็ทเลิกคิ้ว “มีอีกเหรอ”', winLine: 'เจอลูกแมวหลบฝนครบทุกตัว', loseLine: 'ตัวสุดท้ายวิ่งหนีไปหลังถังน้ำ'},
    win: {effects: {mew: 2, jet: 1}, lines: [
      ['mew:surprised', '“{cat}มีเพื่อนด้วย! สามตัวเลย!”'],
      ['jet:smile', '(ห่อทุกตัวไว้ในเสื้อกั๊ก) “เสื้อฉันกลายเป็นบ้านแมวแล้ว”']]},
    lose: {effects: {mew: 1, jet: 1}, lines: [
      ['jet:smirk', '“ตัวนั้นเร็วกว่ารถของเล่นฉันอีก”'],
      ['mew:laugh', '“พรุ่งนี้มันต้องกลับมาแน่ ฉันจะเอาข้าวมาล่อ”']]}});
  addGame('d7_a_stairs_choice', {text: 'เล่นซ่อนหากับลูกแมวรอบสุดท้ายก่อนฝนตก', hint: 'ความทรงจำเล็ก ๆ ใต้บันได', game: {type: 'kittens', title: 'ซ่อนหาใต้บันได', intro: 'มิ้วปิดตานับหนึ่งถึงสิบ ลูกแมวกระจายตัวไปซ่อนทันที “{name} หาให้ครบนะ!”', winLine: 'เจอครบทั้งสามตัว มิ้วหัวเราะลั่น', loseLine: 'นมยังซ่อนอยู่ในตะกร้า'},
    win: {effects: {mew: 2, ying: 1}, lines: [
      ['mew:laugh', '“เก่งที่สุด! จำได้ด้วยว่าใครชอบซ่อนตรงไหน”'],
      ['ying:smile', '“ต่อไป{name}ต้องหาเจอทุกวันนะ ตามสัญญา”']]},
    lose: {effects: {mew: 1, ying: 1}, lines: [
      ['mew:smile', '(ยกตะกร้าขึ้น นมนอนหลับอยู่ข้างใน) “นมชอบซ่อนตรงนี้ จำไว้นะ”'],
      ['me', '...จำไว้แล้ว']]}});
})();
