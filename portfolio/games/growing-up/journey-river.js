// These short scenes rejoin the authored flow without changing slot costs or ending scores.
(() => {
  const story = window.JOURNEY_STORY, n = story.nodes;
  story.cast.mew.faces.secret = 'mew-secret';
  story.cast.jet.faces.breath = 'jet-breath';
  story.cast.mom.faces.concern = 'mom-b-concern';
  const pose = (id, who, face) => {
    for (const c of n[id]?.cast || []) if (c.who === who) c.face = face;
  };
  for (const id of ['fersnews~4','bond_jet_3_o1_2','s603_a_road_o1_2','s1grad_mewmom9']) pose(id,'jet','breath');
  for (const id of ['d21_home_o2_3','d10_home_o1_4','d7_home_o1_1','d7_home_o1_3','d30_home_o1_3']) pose(id,'mom','concern');
  const variants = (a,b) => [{require:{flag:'boatSignal'},text:a},{require:{flag:'boatSeat'},text:b}];
  const branch = (id, target) => {
    n[id].nextWhen = [...(n[id].nextWhen || []), ...['boatSignal','boatSeat'].map(flag=>({require:{flag},goto:target}))];
  };
  const line = (bg, text, next, who, face, extra={}) => ({
    bg, text, next, who, speaker:who ? story.cast[who].name : 'ผู้บรรยาย',
    cast:who ? [{who,face,focus:true}] : [], ...extra
  });
  const room = 'classroom-evening';
  const pair = (jet,mew,focus) => [{who:'jet',face:jet,focus:focus==='jet'},{who:'mew',face:mew,focus:focus==='mew'}];
  const walkHome = story.days[90].fixed[2];
  story.days[90].fixed[2] = 'boatFold';
  story.days[90].fixedTitle[2] = 'เรือกระดาษก่อนกลับบ้าน';
  n.boatFold = line(room,'หลังเลิกเรียน มิ้วดึงกระดาษสีฟ้าจากปกสมุดที่ขาด เจ็ทพับครึ่งให้ ส่วนคุณใช้เล็บรีดสันตามนิ้วที่เขาชี้','boatReveal',null,null,
    {transition:true,caption:'ป.4 · หลังเลิกเรียน',cue:'fold',cast:pair('think','smile')});
  n.boatReveal = line('paperboat','พอกางออก เรือก็เอียงวูบ คุณทั้งสามคนเอื้อมมือไปประคองพร้อมกัน หัวเลยโขกกันดังโป๊ก','boatAsk',null,null,{cue:'three'});
  n.boatAsk = line(room,'(ลูบหน้าผาก) “โอ๊ย… ถ้าเราสามคนเป็นลูกเรือ แล้วมีคนนึงมาช้าล่ะ {name} จะทำไง”','boatPick','mew','secret',
    {cast:pair('laugh','secret','mew')});
  n.boatPick = line('paperboat','เจ็ทเอานิ้วเดินไปที่ท้ายเรือ ทำท่าจะขึ้นไม่ทัน',undefined,null,null,{
    heading:'จะให้เรือรอยังไงดี',hint:'เลือกข้อตกลงของพวกคุณสามคน',
    choices:[
      {text:'เคาะโต๊ะสองที ให้รู้ว่ายังรออยู่',effects:{flag:'boatSignal'},goto:'boatTap'},
      {text:'เว้นที่ตรงกลางไว้ให้คนมาช้า',effects:{flag:'boatSeat'},goto:'boatSpace'}
    ]});
  n.boatTap = line(room,'(เคาะกลับสามที) “สองทีของแก อีกทีของฉัน แปลว่าได้ยินแล้ว”','boatTap2','jet','playful',{cue:'reply',cast:pair('playful','smile','jet')});
  n.boatTap2 = line(room,'“เบา ๆ สิ พรุ่งนี้ถ้าครูเคาะไม้เรียวสองที พวกเราก็เผลอตอบหรอก”','boatKeep','mew','laugh',{cast:pair('surprised','laugh','mew')});
  n.boatSpace = line(room,'“งั้นฉันขอเป็นคนมาช้า ตรงกลางไม่เปียกดี”','boatSpace2','mew','secret',{cast:pair('pout','secret','mew')});
  n.boatSpace2 = line(room,'“เอ้า แล้วฉันล่ะ” เจ็ทเลื่อนนิ้วไปชิดนิ้วคุณจนมิ้วต้องขยับให้ “อือ แบบนี้พอดี”','boatKeep','jet','smile',{cast:pair('smile','laugh','jet')});
  n.boatKeep = line('paperboat','มิ้วพลิกเรือให้ทั้งสามคนเขียนชื่อไว้ข้างใต้ พอหมึกแห้ง เจ็ทก็พับมันแบน ๆ สอดไว้ในสมุดวาดรูป',walkHome,null,null,{cue:'fold'});
  for(const id of ['storm1','stormB1','stormB2','stormB3','stormB4','stormB5']) n[id].bg='rainwalk';
  n.stormB4.textWhen = variants(
    '(เคาะด้ามร่มสองที) “{name}… ได้ยินไหม วันนี้เงียบจัง”',
    '(ขยับร่มไปทางเจ็ท) “ตรงกลางว่างอยู่ {name} เข้ามาสิ เดี๋ยวไหล่เปียก”');
  branch('stormB4','boatRain');
  n.boatRain = line('rainwalk','คุณเคาะด้ามร่มตอบสามที มิ้วพยักหน้าเบา ๆ คุณยังคิดคำอื่นไม่ออก','stormB5',null,null,
    {rain:true,cine:true,clock:'15:42',heartbeat:60,music:'requiem',cast:pair('serious','worried'),
     textWhen:[{require:{flag:'boatSeat'},text:'คุณเบียดเข้าไปตรงกลาง ไหล่ของมิ้วกับเจ็ทอุ่นจนคุณเผลอคิดว่า ถ้ายืนแบบนี้ไปเรื่อย ๆ ก็คงดี'}]});
  branch('aftermew~8','boatBook');
  n.boatBook = line('empty','ลมจากพัดลมเพดานพลิกสมุดเจ็ท กระดาษสีฟ้าแผ่นหนึ่งเลื่อนออกมา เขารีบเอาฝ่ามือทับไว้','boatSit',null,null,{music:'silence',heavy:true,cue:'fold'});
  n.boatSit = line('empty','เจ็ทไม่เงยหน้า คุณจะทำยังไง',undefined,null,null,{music:'silence',heavy:true,heading:'ข้างโต๊ะเจ็ท',hint:'ค่อย ๆ เลือกได้',choices:[
    {text:'ลากเก้าอี้มานั่งข้าง ๆ เงียบ ๆ',goto:'boatStay',effects:{flag:'satByJet'}},
    {text:'ถามเบา ๆ ว่าอยากอยู่คนเดียวไหม',goto:'boatWait',effects:{flag:'gaveJetRoom'}}
  ]});
  n.boatStay = line('empty','(เขยิบให้) “ตรงนี้ขาเก้าอี้มันสั้นนะ เอาเท้าเหยียบไว้ข้างนึง… อืม อย่างนั้นแหละ”','boatStill','jet','breath',{heavy:true,music:'silence'});
  n.boatWait = line('empty','“ขอแป๊บนึงนะ… แต่อย่าเพิ่งกลับได้ไหม”','boatStill','jet','breath',{heavy:true,music:'silence'});
  n.boatStill = line('empty','คุณเหยียบขาเก้าอี้ไว้จนมันหยุดโยก ผ่านไปพักใหญ่ เจ็ทถึงค่อยยกมือออกจากกระดาษ','aftermew~9',null,null,
    {music:'silence',heavy:true,textWhen:[{require:{flag:'gaveJetRoom'},text:'คุณถอยไปพิงขอบหน้าต่าง พอเพลงพักเที่ยงในลำโพงจบ เจ็ทก็เงยหน้าขึ้นมองว่าคุณยังอยู่ไหม'}]});
  branch('s501_m_class_5','boatWindow');
  n.boatWindow = line('classroom','คุณมองขาเก้าอี้ทั้งสี่ข้างของห้องใหม่ มันวางสนิทกับพื้นดีทุกขา','s501_m_class_6',null,null,
    {textWhen:[{require:{flag:'gaveJetRoom'},text:'เจ็ทหันไปทางหน้าต่างเหมือนกำลังมองหาใคร คุณยกมือขึ้นนิดหนึ่ง เขาเห็นแล้ว'}]});
  branch('s1grad_mewmom9','boatGrad');
  n.boatGrad = line('playground','(แตะปลายปากกากับกล่องรูปสองที) “จำได้ปะ”','boatFlash','jet','breath',
    {music:'silence',heavy:true,textWhen:[{require:{flag:'boatSeat'},text:'(ขยับมายืนข้างคุณ) “รู้ไหม ตอนถ่ายรูปห้องเมื่อเช้า ฉันเกือบบอกให้ทุกคนเว้นตรงกลาง”'}]});
  n.boatFlash = line('paperboat','บ่ายวันนั้นกลับมาชัดจนคุณจำได้ว่า ลายมือของใครล้ำเข้าไปในชื่อของใคร','boatAnswer',null,null,
    {caption:'ในความทรงจำ · ป.4',transition:true,heavy:true,music:'silence',cue:'three'});
  n.boatAnswer = line('playground','คุณขอยืมปากกาเขา เคาะกลับสามที คราวนี้เจ็ทหัวเราะออกมาทั้งที่ยังเช็ดหน้าไม่เสร็จ','boatThanks',null,null,
    {heavy:true,cue:'reply',textWhen:[{require:{flag:'boatSeat'},text:'คุณสองคนช่วยกันถือรูปของมิ้วไว้ตรงกลาง นัทเห็นเข้าก็วิ่งไปตามเพื่อน ๆ มาถ่ายอีกใบ',}]});
  n.boatThanks = line('playground','“ตอน ป.4 วันนั้น ขอบใจนะที่นั่งด้วยกัน… ฉันอยากให้แกอยู่ แต่ดันพูดได้แค่เรื่องเก้าอี้”','s1grad_tree1','jet','gentle',
    {heavy:true,textWhen:[{require:{flag:'gaveJetRoom'},text:'“วันนั้นฉันบอกว่าแป๊บเดียว จริง ๆ ตั้งนานเนอะ… ขอบใจนะที่ยังรออยู่ตรงหน้าต่าง”'},{require:{flag:'boatSeat'},text:'“ตรงกลางน่ะ… เป็นที่ของเขาอยู่ดีเนอะ”'},{require:{flag:'boatSignal'},text:'“ได้ยินแล้วนะ”'}]});
})();
