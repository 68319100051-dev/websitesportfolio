// Additional scenes use stable IDs. Rejoining the previous next target keeps calendar slots intact.
(() => {
  'use strict';
  const s=window.JOURNEY_STORY, n=s.nodes;
  s.cast.jet.faces.low='jet-low';
  s.cast.jet.faces.last='jet-last';
  const one=(who,face)=>who && who!=='me' ? [{who,face,focus:true}] : [];
  function line(id,bg,who,face,text,next,more={}) {
    n[id]={bg,who,speaker:who==='me'?'{name}':s.cast[who]?.name||'ผู้บรรยาย',text,cast:one(who,face),next,...more};
  }
  function after(id,first) {const next=n[id].next; n[id].next=first;return next}
  const pick=(text,goto,flag,who,feeling,note)=>({text,goto,effects:{flag},journal:{who,feeling,note}});
  const when=(flag,text)=>({require:{flag},text});
  const room='classroom';
  let back=after('firsthome_3','littleNote');
  line('littleNote',room,'prapha','smile','(เลื่อนกระดาษพับมาตามโต๊ะ) “ส่งต่อให้หน่อย ห้ามเปิดนะ”','noteChoice');
  line('noteChoice',room,null,null,'กระดาษพับไม่สนิท เห็นชื่อตัวเองอยู่ข้างใน',null,{
    heading:'กระดาษของปภา',hint:'เจ็ทรออยู่โต๊ะถัดไป',choices:[
      pick('พับมุมให้แน่นแล้วส่งต่อ','noteKept','noteTrust','prapha','trust','ส่งกระดาษต่อโดยไม่แอบอ่าน'),
      pick('ขอปภาอ่านตรงที่มีชื่อเรา','noteRead','noteAsk','prapha','care','ถามปภาก่อนเปิดกระดาษ')]});
  line('noteKept',room,'prapha','gentle','“ไม่เปิดจริงด้วย… คราวหลังจะฝากอีก”','milkStart');
  line('noteRead',room,'prapha','blush','“ก็ได้ แต่ห้ามขำ” (ในนั้นเขียนว่า ชวน {name} มากินข้าวด้วย เห็นนั่งคนเดียว)','milkStart');
  line('milkStart',room,'mew','smile','(วางนมสองกล่องเรียงกัน) “เมื่อกี้ลืมให้เลือกก่อน เธอชอบแบบไหน”','milkPick');
  line('milkPick',room,null,null,'กล่องหนึ่งเย็นจนมีหยดน้ำเกาะ อีกกล่องวางไว้จนหายเย็นแล้ว',null,{
    heading:'นมกล่องไหนของคุณ',hint:'มิ้วรอให้คุณเลือกก่อน',choices:[
      pick('เอากล่องเย็น ชอบจับให้มือเย็น ๆ','milkCold','coldCarton','mew','care','มิ้วจำได้ว่าคุณชอบนมเย็นจัด'),
      pick('เอากล่องที่หายเย็นแล้ว เสียวฟัน','milkWarm','warmCarton','mew','care','มิ้วเอานมออกมาวางรอให้หายเย็น')]});
  line('milkCold',room,'mew','secret','“อ๋อ รู้แล้วว่าทำไมชอบเอามือมาแตะคอคนอื่น” (รีบดึงคอเสื้อขึ้นปิด)','milkEnd');
  line('milkWarm',room,'mew','smile','“เหมือนแม่เราเลย งั้นวันไหนเราไปซื้อก่อน จะเอาออกมาวางให้”','milkEnd');
  line('milkEnd',room,null,null,'เสียงดูดหลอดดังแข่งกันจนปภาหันมาจ้อง มิ้วเอามือปิดปาก แต่ไหล่ยังสั่นอยู่',back);
  back=after('boatKeep','laneStop');
  line('laneStop','road',null,null,'คุณก้มผูกเชือกรองเท้าแค่แป๊บเดียว พอเงยหน้าขึ้น สองคนนั้นไปถึงประตูแล้ว','laneWait');
  line('laneWait','road','jet','playful','“ยืนรอจนจะขึ้น ป.5 แล้วเนี่ย!” (ปากบ่น แต่เขาเดินย้อนกลับมารับคุณครึ่งทาง)',back);
  back=after('firsthome_5','lace');
  line('lace','kindergarten',null,null,'เมื่อครู่ที่หน้าอาคารอนุบาล เชือกรองเท้าเฟิสก็หลุด เจ็ทคุกเข่าผูกให้สองทบ เฟิสยืนขาแข็งทื่อราวกับกำลังตรวจแถว','lace2');
  line('lace2','kindergarten','fers','draw','“โตขึ้นเฟิสจะผูกให้พี่บ้าง พี่ห้ามซื้อรองเท้าแปะ ๆ นะ”',back);
  back=after('d89_a_field_1','ballWait');
  line('ballWait','playground',null,null,'นัทอุ้มบอลรออยู่ใต้ต้นไม้ ยิ่งชี้นาฬิกาแล้วชี้สนาม คุณเพิ่งรู้ว่าเขาสองคนตกลงกันไว้แล้วว่าใครจะเป็นกรรมการ',back);
  back=after('workshop73_1~5','littlePlan');
  line('littlePlan','kindergarten','fers','draw','“ดูนี่ หุ่นตัวนี้มีมือสองมือ ข้างนึงถือของ อีกข้างจับพี่”','littlePlan2');
  line('littlePlan2','kindergarten','jet','think','“แล้วเวลาพี่ต้องใช้สองมือล่ะ”','littlePlan3');
  line('littlePlan3','kindergarten','fers','draw','“งั้นเฟิสจับชายเสื้อเอง”',back);
  // A promise can be kept or broken. Prapha and Nut recall the player's exact choice.
  back='daily';
  for(const id of ['nut33_result1~4','nut33_result2~5','nut33_result3~4'])n[id].next='radioAsk';
  line('radioAsk',room,'nut','serious','“อยากอัดเก็บไว้ด้วย อยู่ฟังตอนอัดได้ปะ”','radioPick');
  line('radioPick',room,null,null,'ปภารอคุณอยู่ที่ประตู ส่วนนัทยังถือกระดาษแผ่นเดิม',null,{heading:'ก่อนกลับบ้าน',hint:'เลือกว่าจะบอกนัทยังไง',choices:[
    pick('อยู่ฟังจนจบ แม้เขาจะต้องเริ่มหลายรอบ','radioStay','heardNut','nut','trust','เป็นคนฟังให้นัทตอนซ้อม'),
    pick('บอกว่าวันนี้ไปไม่ได้ ขออ่านต้นฉบับแทน','radioHonest','readNut','nut','care','ขออ่านต้นฉบับนัทกลับบ้าน'),
    pick('รับปากว่าจะกลับมา แล้วออกไปหาปภา','radioMiss','leftNut','nut','hurt','เคยปล่อยให้นัทรออยู่คนเดียว')]});
  line('radioStay',room,'nut','gentle','“อย่าเพิ่งปรบมือดิ ยังไม่ได้เริ่มเลย” (เขาลองอ่านอีกครั้ง คราวนี้ผ่านประโยคแรกไปได้)',back);
  line('radioHonest',room,'nut','blush','“เออ งั้นช่วยวงตรงที่อ่านแล้วงงให้หน่อย… ยกเว้นลายมือ อันนั้นรู้ตัว”',back);
  line('radioMiss','corridor',null,null,'กว่าจะคุยกับปภาเสร็จ ห้องก็ล็อกแล้ว คุณเห็นรอยยางลบเป็นกองเล็ก ๆ อยู่ตรงที่นัทเคยนั่ง',back);
  for (let i=1;i<=3;i++) n['birthday30_result'+i+'~4'].next='boxReturn';
  line('boxReturn',room,null,null,'ยิ่งวิ่งไปตามมิ้วกลับขึ้นห้อง นัทนับถึงสองแล้วดันลืมสาม ทุกคนเลยร้องเพลงคนละคีย์คนละจังหวะ','boxOpen');
  line('boxOpen',room,'mew','laugh','“อ้าว… รู้กันหมดเลยเหรอ” (เธอหัวเราะทั้งน้ำตา พลิกกล่องดูทีละด้าน)','boxScratch');
  line('boxScratch',room,'jet','think','“ข้างล่างมีรอยขูดนิดนึง เดี๋ยวเอาไปขัดให้”','boxKeep');
  line('boxKeep',room,'mew','gentle','“ไม่เอา เดี๋ยวถ้าใครมีกล่องเหมือนกัน เราจะได้รู้ว่าอันนี้ของเรา”','daily');
  back=after('lastday3_1','milkAgain');
  line('milkAgain','snack','mew','smile','“{name} เอานมไหม เราจะซื้ออยู่พอดี”','milkPromise',{textWhen:[
    when('coldCarton','“กล่องของเธออยู่ข้างในสุดนะ เย็นจนมือชาเลย”'),
    when('warmCarton','“ของเธอเราวางไว้ตั้งแต่ก่อนเข้าแถวแล้ว หายเย็นพอดี”')]});
  line('milkPromise','snack','mew','smile','“คราวหน้าเธอซื้อให้เราบ้างนะ เรากินรสหวาน จำได้ไหม”',back);
  back='illness_1';
  for (const v of Object.values(n)) if(v.next==='illness_1')v.next='milkAfter';
  line('milkAfter','snack',null,null,'เย็นนั้นที่ร้านป้า คุณวางนมสองกล่องลงบนตู้แช่ กล่องของมิ้วเป็นรสหวาน','milkQuestion',{caption:'หลังเลิกเรียน',music:'silence',heavy:true});
  line('milkQuestion','snack',null,null,'ป้าหยิบหลอดมาสองอัน ชะงัก แล้ววางทั้งคู่ลงข้างเงินทอน','milkSilence',{music:'silence',heavy:true});
  line('milkSilence','snack',null,null,'คุณดันกล่องหนึ่งกลับไป มือยังจับมันอยู่ตอนป้าพูดว่า “ฝากไว้ตรงนี้ก่อนก็ได้ลูก”',back,{music:'silence',heavy:true});
  back=after('s501_m_class_6','newWindow');
  line('newWindow',room,'prapha','sad','(กอดสมุดปกเขียว) “ถ้าใครอยากนั่งก็นั่งได้นะ… ขอวันนี้วันเดียวก่อน”',back);
  back=after('s601_m_flag_1','testMic');
  line('testMic','playground','nut','serious','“เสียงไปถึงหลังแถวไหม วันนี้ฉันอ่านประกาศคนเดียวครั้งแรกเลย”',back,{textWhen:[
    when('heardNut','“วันนี้ถ้าติดตรงไหน ฉันจะมองมาทางแกนะ เหมือนตอนซ้อมกัน”'),
    when('readNut','“จำย่อหน้าที่แกวงไว้ได้ไหม ฉันตัดทั้งย่อหน้าเลย เร็วขึ้นตั้งครึ่งนาที”'),
    when('leftNut','(ยื่นบทให้คนอื่น) “ไม่เป็นไร วันนี้ฉันให้ยิ่งช่วยฟังแล้ว”')]});
  n.testMic.nextWhen=[{require:{flag:'leftNut'},goto:'sorryNut'}];
  line('sorryNut','playground',null,null,'คุณนึกถึงวันนั้นที่ปล่อยให้นัทรอ ตอนนี้ยังเหลืออีกนาทีก่อนเปิดไมค์',null,{heading:'จะพูดอะไรกับนัท',choices:[
    pick('ขอโทษที่วันนั้นไม่กลับมา','nutHears','apology','nut','repair','ขอโทษเรื่องที่ให้นัทรอ'),
    pick('ถอยให้ยิ่งช่วยเขาซ้อม','nutSpace','stillApart','nut','care','เคารพการตัดสินใจของนัท')]});
  line('nutHears','playground','nut','serious','“วันนั้นรอจนภารโรงมาไล่เลยนะ… เออ ได้ยินแล้ว ไว้คุยกันตอนพัก”',back);
  line('nutSpace','playground',null,null,'นัทขยับกระดาษให้ยิ่งอ่านได้ถนัดขึ้น คุณเดินกลับไปท้ายแถว',back);
  back=after('s501_l_tree_1','yingTreat');
  line('yingTreat','tree','ying','gentle','“แม่ห่อเกินมาถุงนึง” (ยิ่งยื่นขนมให้ พอเห็นคุณมองถุงที่มีชื่อคุณ เขาก็รีบพลิกมันกลับ)','yingChoice');
  line('yingChoice','tree',null,null,'น้ำหมึกบนถุงยังไม่แห้ง ยิ่งก้มหน้าแกะหนังยาง',null,{heading:'ขนมที่ห่อเกินมา',choices:[
    pick('แบ่งครึ่งแล้วนั่งกินด้วยกัน','shareTreat','sharedTreat','ying','trust','แบ่งขนมที่ยิ่งห่อมาให้'),
    pick('ถามว่าวันนี้ต้องกลับไปช่วยแม่ไหม','helpTreat','helpedTreat','ying','care','ฟังยิ่งเล่าเรื่องงานที่บ้าน')]});
  line('shareTreat','tree','ying','blush','“เฮ้ย ไม่ต้องแบ่ง… เออ งั้นเอาครึ่งที่กรอบ ๆ”',back);
  line('helpTreat','tree','ying','serious','“อือ ไปช่วยล้างถาด เมื่อวานทำแตกไปใบ แม่บอกไม่เป็นไร แต่ฉันเห็นแม่เอามานั่งติดกาว”',back);
  n.s1grad_9.textWhen=[when('noteTrust','(พับมุมแขนเสื้อคุณ) “เขียนไว้ข้างในนะ เหมือนกระดาษที่เคยฝากส่งไง”'),when('noteAsk','“คราวนี้มีชื่อเธออยู่ด้วย อ่านได้เลย” (เขียนเล็ก ๆ ว่า กินข้าวด้วยกันอีกนะ)')];
  n.s1grad_10.textWhen=[when('sharedTreat','“ถ้าวันไหนเจอขนมห่อเกินมาอีก อย่าลืมแบ่งครึ่งนะ”'),when('helpedTreat','“แม่ฝากบอกว่าถาดใบนั้นยังใช้อยู่เลย ว่าง ๆ แวะไปนะ”')];
  n.s1grad_8.textWhen=[when('apology','“วันนี้ไปฟังฉันอัดเสียงไหม… ถ้าไปไม่ได้ก็บอกนะ”'),when('stillApart','นัทเขียนชื่อสถานีวิทยุไว้ตรงชายเสื้อ แล้วส่งปากกาให้ปภา'),when('leftNut','(หยุดตรงหน้าแล้วเก็บปากกา) “ฉันไม่รู้จะเขียนอะไร… วันนั้นฉันรอแกนานจริง ๆ นะ”')];
  n.s1grad_5.text='(รับไมค์ต่อจากครู) “ผม… ผมเขียนมาเต็มหน้าเลยครับ” (เขาเงยหน้าขึ้น สูดจมูก) “ไม่ได้ร้องนะ เหงื่อออกตา”';
  n.s1grad_mewmom5.text='ในรูปมีพวกคุณห้าคนยืนอยู่ใต้ต้นไม้ เสื้อนักเรียนเต็มไปด้วยลายมือ ข้างเจ็ท มิ้ววาดตัวเองไว้อีกคน กางร่มสีฟ้า';
  n.s1grad_mewmom9.text='(รับรูปไว้ทั้งสองมือ) “เขาวาดเสื้อตัวนี้ไว้… ตั้งแต่ตอนนั้นเลยเหรอครับ”';
  n.boatAnswer.text='คุณเคาะปากกาตอบสามครั้ง เจ็ทเม้มปากแน่น เขารอต่ออีกพักหนึ่งทั้งที่ไม่มีใครเคาะอีกแล้ว';
  n.boatAnswer.textWhen=[when('boatSeat','คุณเว้นที่ตรงกลางให้รูปของมิ้ว เจ็ทก้มมองช่องว่างนั้นอยู่นานจนปลายปากกาซึมเป็นจุดดำบนเสื้อ')];
  n.boatThanks.text='“วันนี้ฉันนึกว่า… จะได้ยินเสียงเขาอีกที”';
  n.boatThanks.textWhen=[when('gaveJetRoom','“วันนั้นแกยืนรอฉันตรงหน้าต่าง… วันนี้ขออีกหน่อยได้ไหม”'),when('satByJet','“จำเก้าอี้ขาสั้นตัวนั้นได้ไหม… ฉันอยากกลับไปนั่งตรงนั้นอีก”')];
  n.s1grad_last1.text='เพื่อนเริ่มเล่ากันทีละคน เจ็ทนั่งหันหน้าไปทางสนาม ไม่พูดสักคำ แม้ตอนที่ยิ่งเว้นจังหวะรอเขา';
  n.s1grad_last2.text='เจ็ทลูบรอยถลอกบนด้ามร่มที่ห้อยอยู่กับกระเป๋า พอทุกคนลุก เขายังนั่งอยู่';
  Object.assign(n.s1grad_last2,{who:null,speaker:'ผู้บรรยาย',cast:[]});
  const routes={
    Brother:['(กำปากกาไว้) “ที่บ้านยังมีรองเท้าเฟิสอยู่ตรงบันได”','เจ็ทหมุนฝาปากกาไปมา จนหมึกเลอะนิ้วโป้ง','“อยากให้ฉันไปส่งไหม”','“แม่เรียกแกว่าลูกอีกคนใช่ไหม… วันนี้ช่วยเข้าไปก่อนฉันที”','“ฉันเห็นรองเท้าคู่นั้นแล้ว… มันก้าวไม่ออกว่ะ”'],
    Friend:['“ขึ้น ม.1 คงอยู่คนละห้องแล้ว”','“เบอร์ที่บ้านฉันยังเบอร์เดิมนะ”','“ถ้าโทรไปแล้วไม่พูดอะไรล่ะ”','“ก็วางหูไว้ข้าง ๆ ฉันจะทำการบ้านไปด้วย”','“อือ… แต่คืนนี้ฉันคงยังไม่โทร”'],
    Love:['(วางดาวกระดาษสีฟ้าลงในมือคุณ) “พับไว้ปีละดวง… นี่ดวงที่สาม”','“อยากให้ฉันเก็บไว้ให้เหรอ”','“อยากให้เธอเก็บ แต่พอจะพูด… ฉันนึกถึงวันที่มิ้วสอนพับทุกที”','คุณประคองดาวที่ยุบไปข้างหนึ่งไว้ในอุ้งมือ','“ฉันคิดถึงเขา… วันนี้ฉันพูดได้แค่นี้จริง ๆ”'],
    Companion:['“เมื่อกี้ฉันหันไปอีกแล้ว”','“ตรงที่เว้นว่างไว้เหรอ”','“ตรงที่เคยมีคนเรียกชื่อฉัน… พอหันไปก็เจอเธอ”','“อยากให้ฉันนั่งตรงนี้ต่อไหม”','“ขอแป๊บหนึ่ง… อย่าเพิ่งถามอะไรนะ”'],
    Independent:['ใบตอบรับห้องเรียนวิทย์ในเมืองอยู่ในกระเป๋าคุณ พรุ่งนี้ต้องไปมอบตัวแต่เช้า','“เห็นชื่อในประกาศแล้ว… ฉันว่าจะบอกตั้งแต่เช้า”','“ไว้คุยกันวันอื่นก็ได้”','“ฉันอยากดีใจกับแกนะ… แต่วันนี้ฉันทำไม่ได้”'],
    Distant:['เสียงคนเก็บเก้าอี้ดังมาจากหอประชุม คุณกับเจ็ทเหลือกันอยู่สองคน','คุณนั่งลงที่ปลายม้านั่งอีกด้าน เว้นที่ไว้เท่ากระเป๋าสองใบ','“เรื่องวันนั้น… ยังมีอะไรที่ไม่ได้บอกฉันอีกไหม”','“มี แต่ฉันไม่รู้จะเริ่มยังไง”','“งั้นพอก่อน วันนี้ฉันไม่ไหวแล้ว”']
  };
  for(const [route,lines] of Object.entries(routes)) lines.forEach((text,i)=>{
    const v=n['ending'+route+(i?'~'+(i+1):'')];
    Object.assign(v,{text,textMale:null,textFemale:null,textWhen:[],action:null});
  });
  Object.assign(s.endingInfo.endingBrother,{hint:'เจ็ทยอมขอให้คุณเดินเข้าบ้านก่อนเขา'});
  Object.assign(s.endingInfo.endingLove,{title:'ดาวดวงที่สาม',hint:'รับฝากสิ่งที่เจ็ทยังพูดออกมาไม่ได้'});
  s.endingInfo.endingDistant.hint='ความลับที่ยังคั่นกลางระหว่างคุณกับเจ็ท';
  const close=[
    'ตอนออกจากโรงเรียน เจ็ทหยุดตรงประตู หันกลับไปมองอาคาร ป.4 จนไฟห้องสุดท้ายดับ',
    '“ปกติเฟิสจะวิ่งมาจากตรงนั้น”',
    'ฝนเริ่มตกตรงทางโค้งหลังสะพาน เจ็ทดึงร่มออกมา นิ้ววางอยู่ที่ปุ่ม แต่ไม่ยอมกด',
    '“วันนั้นฉันซ่อมมัน… ฉันเป็นคนยื่นให้เขาเอง”',
    '“เจ็ท…”',
    '“ฉันรู้ว่าแกจะพูดอะไร” (เขาส่ายหน้า) “ขอวันนี้อย่าเพิ่งพูดเลย”',
    'เจ็ททรุดนั่งบนขั้นบันไดใต้กันสาด เอาหน้าซุกแขน เสียงสะอื้นขาดเป็นช่วง ๆ ทุกครั้งที่รถผ่าน',
    'ร่มสีฟ้ายังพับอยู่บนตักเขา ฝนสาดถึงปลายรองเท้า ไม่มีใครขยับ'];
  close.forEach((text,i)=>{
    const v=n['s1close_'+(i+1)];
    Object.assign(v,{text,textWhen:[],textFemale:null,textMale:null,bg:i<2?'playground':'rain',rain:i>1,cast:i===3||i===5?one('jet','last'):[],music:i<3?'lateBell':'silence',sfx:null,fx:null,slowText:i>=5});
  });
  n.s1close_8.textWhen=[when('satByJet','คุณนั่งลงห่างเขาหนึ่งฝ่ามือเหมือนตอน ป.4 คราวนี้ไม่มีเก้าอี้ขาสั้นให้พูดถึง เจ็ทยังซุกหน้าอยู่กับแขน'),when('gaveJetRoom','คุณถอยไปยืนตรงเสาให้เขามองเห็น เหมือนที่เคยรออยู่ตรงหน้าต่าง แต่คราวนี้เจ็ทไม่เงยหน้าขึ้นมา')];
  Object.assign(n.s2card,{bg:'rain',rain:true,music:'silence',endCard:{kicker:'การเดินทางสู่การเติบโต',title:'จบซีซั่น 1',sub:'สิ้นปีการศึกษา ป.6',note:'ฝนยังตกอยู่'}});
  Object.assign(n.credits,{bg:'rain',rain:true,music:'silence',text:'คืนนั้น ในช่องสนทนาของเจ็ท คำว่า “กำลังพิมพ์” ขึ้นอยู่หลายครั้ง จนหน้าจอมืดไป ไม่มีข้อความส่งมา'});
  for (const [id,v] of Object.entries(n)){
    if (/^(echo_(mem|rivalFinal|rivalShirts)|s1grad|boat(Grad|Flash|Answer|Thanks)|ending[A-Z]|s1close|pay_s1|credits|s2card)/.test(id)){
      v.heavy=true;v.quietEnding=true;
      if(!/^s1close|^credits|^s2card/.test(id))v.music='lateBell';
      for(const c of v.cast||[])if(c.who==='jet')c.face=/mewmom9|boatThanks|~5$|s1close/.test(id)?'last':'low';
    }
  }

  n.s1close_2.art='album-gate';
  n.echo_memFers_1.text='“เฟิสพูดถึง{you}ทุกคืนเลยนะ… ฉันยังจำได้ว่าเขาออกเสียงชื่อยังไง”';
  n.echo_rivalShirts_3.text='(เก็บปากกาเข้ากระเป๋า) “อย่าเพิ่งอ่านนะ”';
  for (const outcome of ['jet','prapha','tie']){
    n['echo_rivalFinal_'+outcome+'_3'].text='“วันนี้… พอแค่นี้ก่อนได้ไหม”';
    n['echo_rivalFinal_'+outcome+'_5'].text='(ก้มมองกระดาษ) “อือ… ศูนย์ศูนย์”';
  }
  n.stormSilence.text=n.stormSilence.text.replace('ติดอยู่กับพุ่มไม้ข้างทาง','ตกอยู่ในแอ่งน้ำข้างทาง');
  n.s1grad_mewmom4.text='(ลูบรอยขูดใต้กล่อง) “ป้าเกือบให้ลุงขัดรอยนี้ออก มิ้วเขาห้ามไว้” (คลี่กระดาษจากในกล่อง) “ป้าเจอรูปนี้ในสมุดเขา เขียนว่า ให้ทุกคนวันจบ ป.6”';
  n.workshop73_1.text='(เทน็อตออกจากกระป๋องขนม) “รถของเฟิส วันนี้ต้องเสร็จ”';
  n.mewhello.text='“{name}… ได้ยินไหม” มิ้วโน้มตัวมองคุณใกล้ ๆ “เรียกตั้งสามที นึกว่าหลับอีกแล้ว”';
  n.firstreply_talk.text='“เจ็ท อย่าให้รถวิ่งบนโต๊ะปภาสิ เดี๋ยวโดนจดชื่ออีก” (หันกลับมา) “แล้วเธอมองหน้าเราทำไม มีข้าวติดเหรอ”';
  n.milkStart.text='(วางนมสองกล่องบนโต๊ะ) “เอ้า เราเก็บไว้ให้ เลือกก่อนเลย”';
  n.s1grad_6.text='(ยื่นผ้าเช็ดหน้าให้นัท) “เอ้า ของฉันมีสองผืน”';
  n.littlePlan.text='“นี่หุ่นอีกตัวของเฟิส มือข้างนึงถือของ อีกข้างจับพี่”';
  n.testMic.text='(กระซิบ) “เดี๋ยวถึงคิวฉันอ่านประกาศ ฟังให้หน่อยนะ”';
  n.s601_m_flag_2.text='(ครูย้ำวันสอบอีกครั้ง นัทหันมากระซิบ) “กุมภา! อีกตั้งห้าเดือน ทำไมพูดเหมือนพรุ่งนี้”';
  n.nutSpace.text='คุณขยับให้ยิ่งอ่านบทได้ถนัดขึ้น นัทซ้อมออกเสียงชื่อโรงเรียนเบา ๆ';
  n.s501_l_tree_2.text='(พอยิ่งกลับไป คุณชี้ที่แหวนในมือเจ็ท) “เชือกใหม่เหรอ”';
  n.yingTreat.text='(ยิ่งแวะเอาขนมมาให้ก่อนกลับโรงอาหาร) “แม่ห่อเกินมาถุงนึง” พอเห็นคุณมองชื่อบนถุง เขาก็รีบพลิกมันกลับ';
  for(const id of ['endingBrother~6','endingLove~6']){
    Object.assign(n[id],{text:'(เขาก้มหน้าลง) “ขอโทษนะ… ฉันยังคิดถึงเขาอยู่”',cast:one('jet','last'),next:'s1close_1'});
  }
  n.s1close_4.cast=one('jet','low');
  n.s1close_4.reaction='last';
  n.s1close_5.cast=[{who:'jet',face:'last',focus:false}];
  n.s1close_8.slowText=true;
  // Album entries are attached to the actual rendered line; legacy saves remain valid.
  s.album=[
   ['desk','โต๊ะตัวเดิม','wake2'],['awake','ลืมตาขึ้นมาเจอเธอ','mewhello'],
   ['note','มุมกระดาษที่พับไว้','littleNote'],['milk','กล่องไหนของเธอ','milkStart'],
   ['lunch','โต๊ะประจำ','d90_canteen_6'],['boat','เรือของสามคน','boatReveal'],
   ['lane','เดินย้อนกลับมารับ','laneStop'],['shoes','เชือกสองทบ','lace'],
   ['ball','กรรมการจำเป็น','ballWait'],['car','ล้อเล็ก ๆ ของเฟิส','workshop73_1'],
   ['robot','มืออีกข้าง','littlePlan'],['gift','รอยขูดใต้กล่อง','boxOpen'],
   ['repair','ซ่อมเสร็จแล้ว','stormB2'],['blue','หันกลับมา','storm2'],
   ['fallen','หลังเสียงเบรก','stormSilence'],['shock','มือที่ยังค้างอยู่','stormJ1'],
   ['empty','ชื่อที่ไม่ได้ขาน','aftermew'],['sketch','เส้นดินสอ','aftermew~5'],
   ['counter','หลอดสองอัน','milkAfter'],['hospital','คืนที่รอ','fershospital~2'],
   ['window','ที่ริมหน้าต่าง','newWindow'],['snack','ห่อเกินมาถุงหนึ่ง','yingTreat'],
   ['mic','เต็มหน้ากระดาษ','s1grad_5'],['tears','เสียงคนรอบตัว','s1grad_mewmom9'],
   ['bench','ใต้จามจุรี','s1grad_tree1'],['profile','ตอนที่ยิ่งเว้นจังหวะ','s1grad_last1'],
   ['bag','รอยถลอกที่ด้าม','s1grad_last2'],['gate','หน้าประตูโรงเรียน','s1close_1']
  ].map(([id,title,target])=>({id:'album-'+id,title,target,detail:'ภาพเหตุการณ์',file:'assets/memories/album-'+id+'.png'}));
  for(const item of s.album)n[item.target].art=item.id;
  for (const [id,v] of Object.entries(n)){
    if (v.quietEnding || v.music==='silence') continue;
    if (/^(milk(Start|Pick|Warm|Cold|End|Again|Promise)|box|mewhello|firstreply|mew64_)/.test(id)) v.music='milkSong';
    if (/^(workshop73|littlePlan|lace|d89_m_gate)/.test(id)) v.music='wheels';
    if (/^(ballWait|d89_a_field|d90_canteen|littleNote|note|radio|nut33_|lane|boat(Fold|Reveal|Ask|Pick|Tap|Space|Keep))/.test(id)) v.music='schoolyard';
    if (/^(storm1$|stormB|boatRain)/.test(id)) v.music='beforeRain';
    if (/^(aftermew|sketch|newWindow|s501_m_class|fershospital)/.test(id)) v.music='emptySeat';
  }
  // Nonverbal reactions are local to this line, never carried across scenes.
  const react=(id,who,face)=>{const v=n[id];if(v.who!==who)v.cast=[...(v.cast||[]).filter(x=>x.who!==who),{who,face,focus:false}]};
  react('milkCold','prapha','worried');react('milkEnd','mew','laugh');
  react('littlePlan2','fers','draw');react('littlePlan3','jet','gentle');
  react('boxScratch','mew','shock');react('boxKeep','jet','blush');
  react('radioStay','prapha','smile');react('nutHears','ying','serious');
  react('s1grad_mewmom6','jet','last');react('s1grad_mewmom7','jet','last');
  react('s1grad_mewmom8','jet','last');
  n.boxScratch.reaction='blush';n.milkCold.reaction='laugh';n.nutHears.reaction='sad';
})();