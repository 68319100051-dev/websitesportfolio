(() => {
  'use strict';

  const catalog = [
    {id:'cover', title:'การเดินทางสู่การเติบโต', detail:'ปกเรื่อง', file:'assets/covers/journey-cover-v2.png'},
    {id:'sports', title:'วันที่ทุกคนยังยิ้ม', detail:'Day 75 · งานกีฬาสี', file:'assets/memories/sports-day.png'},
    {id:'camp', title:'แสงไฟของพวกเรา', detail:'Day 45 · ค่ายลูกเสือ', file:'assets/memories/scout-camp.png'},
    {id:'umbrella', title:'ร่มสีฟ้าของมิ้ว', detail:'Day 7 · ฝนแรก', file:'assets/memories/blue-umbrella.png'},
    {id:'storm', title:'ร่มสีฟ้ากลางฝน', detail:'Day 1 · วันฝนตก', file:'assets/memories/storm-day.png'},
    {id:'hospital', title:'รูปที่ยังวาดไม่เสร็จ', detail:'คืนที่น้องเฟิสป่วย', file:'assets/memories/hospital-night.png'}
  ];
  const unlockOn = {sportsend:'sports',camp1:'camp',umbrella1:'umbrella',stormquiet:'storm',stormhand:'storm',stormhelp:'storm',fersnews:'hospital'};
  const showOn = {sportsend:'sports',camp1:'camp',umbrella1:'umbrella',stormquiet:'storm',stormhand:'storm',stormhelp:'storm',fersnews:'hospital'};
  const byId = Object.fromEntries(catalog.map(item => [item.id,item]));
  const app = document.getElementById('app');
  const weather = document.getElementById('weather');
  const portrait=matchMedia('(max-aspect-ratio: 4/5)');
  const alternate=new Set(['milk','lunch','note','ball','lane','shoes','repair','gift','snack']);
  const focus={blue:58,profile:40,window:31,bag:44,counter:46,bench:68};
  let displayed;
  function frame(){
    const key=displayed?.id.replace(/^album-/,'');
    const tall=portrait.matches && alternate.has(key);
    const file=tall?'assets/memories/tall-'+key+'.png':displayed?.file;
    art.style.backgroundImage=file?'url("'+file+'")':'none';
    art.style.setProperty('--focus',(!tall&&portrait.matches?focus[key]||50:50)+'%');
    art.dataset.frame=tall?'portrait':'wide';
  }
  portrait.addEventListener('change',frame);
  const art = document.createElement('div');
  art.id = 'event-art';
  art.className = 'event-art';
  art.setAttribute('aria-hidden','true');
  app.insertBefore(art, weather);

  const actions = document.querySelector('.top-actions');
  const button = document.createElement('button');
  button.id = 'memory-btn';
  button.type = 'button';
  button.textContent = 'ภาพ';
  button.setAttribute('aria-label','เปิดภาพความทรงจำ');
  actions.insertBefore(button, document.getElementById('settings-btn'));

  const modal = document.getElementById('modal');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  let currentState = null;

  function open(title, content) {
    modalTitle.textContent = title;
    modalBody.replaceChildren(content);
    modal.classList.remove('hidden');modal.querySelector('.modal-card').scrollTop=0;
  }

  function unlocked(item) {
    return item.id === 'cover' || Boolean(currentState?.memories?.[item.id]);
  }

  function detail(item) {
    if (!unlocked(item)) return;
    const wrap = document.createElement('div');
    wrap.className = 'memory-detail';
    const image = document.createElement('img');
    image.src = item.file;
    image.alt = `${item.title} — ${item.detail}`;
    image.tabIndex=0;image.setAttribute('role','button');image.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();enlarge(item);}};image.loading = 'eager'; image.onclick=()=>enlarge(item); image.style.cursor='zoom-in';
    const caption = document.createElement('p');
    caption.textContent = item.detail;
    const controls = document.createElement('div');
    controls.className = 'memory-controls';
    const back = document.createElement('button');
    back.type = 'button';
    back.textContent = '← ดูภาพทั้งหมด';
    back.onclick = showGallery;
    const save = document.createElement('a');
    save.href = item.file;
    save.download = `การเดินทางสู่การเติบโต-${item.id}.png`;
    save.textContent = '↓ บันทึกภาพ';
    save.setAttribute('aria-label',`บันทึกภาพ ${item.title}`);
    controls.append(back, save);
    if(alternate.has(item.id.slice(6))){
      const vertical=save.cloneNode();vertical.href='assets/memories/tall-'+item.id.slice(6)+'.png';
      vertical.download=item.id+'-portrait.png';vertical.textContent='↓ แนวตั้ง';
      vertical.setAttribute('aria-label','บันทึกแนวตั้ง '+item.title);
      save.textContent='↓ แนวนอน';controls.append(vertical);
    }
    const pages=catalog.filter(unlocked);
    if(pages.length>1){
      const nav=document.createElement('div');nav.className='memory-controls';
      for(const step of [-1,1]){
        const b=document.createElement('button');b.type='button';b.textContent=step<0?'‹ ภาพก่อนหน้า':'ภาพต่อไป ›';
        b.onclick=()=>detail(pages[(pages.indexOf(item)+step+pages.length)%pages.length]);nav.append(b);
      }
      wrap.append(nav);
    }
    wrap.prepend(image,caption);wrap.append(controls);
    open(item.title, wrap);
  }

  function showGallery() {
    const grid = document.createElement('div');
    grid.className = 'memory-grid';
    for (const item of [...catalog].sort((a,b)=>Number(unlocked(b))-Number(unlocked(a)))) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `memory-card${unlocked(item) ? '' : ' locked'}`;
      card.disabled = !unlocked(item);
      const preview = document.createElement('span');
      preview.className = 'memory-preview';
      if (unlocked(item)) preview.style.backgroundImage = `url("${item.file}")`;
      else preview.textContent = '?';
      const label = document.createElement('strong');
      label.textContent = unlocked(item) ? item.title : 'ยังไม่ปลดล็อก';
      const sub = document.createElement('small');
      sub.textContent = unlocked(item)?item.detail:'อ่านต่อเพื่อค้นพบภาพนี้';
      card.append(preview,label,sub);
      if (unlocked(item)) card.onclick = () => detail(item);
      grid.append(card);
    }
    const wrap = document.createElement('div');
    const intro = document.createElement('p');
    intro.className = 'memory-intro';
    intro.textContent = 'ภาพเหตุการณ์จะปลดล็อกเมื่อคุณอ่านถึงฉากนั้น แตะภาพเพื่อเปิดดูและบันทึกไฟล์';
    const journal=document.createElement('button');journal.type='button';journal.className='open-notes';journal.textContent='สมุดเพื่อน  ↗';journal.onclick=book;
    intro.textContent='ภาพเหตุการณ์ '+catalog.slice(1).filter(unlocked).length+' / '+(catalog.length-1)+'  ·  แตะภาพที่เปิดแล้วเพื่อดูเต็มจอ';
    wrap.append(journal,intro,grid);
    open('ภาพความทรงจำ',wrap);
  }

  // A picture can be viewed without advancing dialogue or revealing locked entries.
  const full=document.createElement('dialog');
  full.className='album-view';
  const print=document.createElement('img'), leave=document.createElement('button');
  leave.textContent='กลับเข้าเกม ×'; leave.type='button';
  full.append(print,leave);document.body.append(full);
  full.onclick=()=>full.close();
  function enlarge(item){
    leave.textContent=modal.classList.contains('hidden')?'กลับเข้าเกม ×':'กลับไปดูภาพ ×';print.src=item.file;print.alt=item.title;
    full.showModal();
  }
  const expand=document.createElement('button');
  expand.type='button';expand.id='inspect-cg';expand.textContent='⛶  ดูภาพเต็ม';
  expand.hidden=true;app.append(expand);
  const album=window.JOURNEY_STORY.album;
  for (const item of album) {
    catalog.push(item);byId[item.id]=item;unlockOn[item.target]=item.id;
  }
  const light=document.createElement('div');
  light.id='daylight';light.setAttribute('aria-hidden','true');
  app.insertBefore(light,weather);
  for(let i=0;i<9;i++){
    const leaf=document.createElement('i');
    leaf.style.cssText='left:'+(4+i*11)+'%;animation-delay:-'+(i*3.8)+'s;animation-duration:'+(9+i%4*2)+'s';
    light.append(leaf);
  }
  function book(){
    const list=document.createElement('div');list.className='friend-notes';
    const headline=document.createElement('p');
    headline.textContent='สมุดของ '+currentState.name;
    list.append(headline);
    const captions={trust:'ไว้ใจ',care:'ใส่ใจ',hurt:'ค้างใจ',repair:'กลับมาคุยกัน'};
    for(const who of ['mew','jet','prapha','nut','ying','fers']){
      const c=window.JOURNEY_STORY.cast[who], section=document.createElement('section');
      const portrait=document.createElement('img');
      const file=who==='fers'?'fers-robot':who==='jet' && (currentState.era==='after'||currentState.items?.ring||currentState.flags?.ending)?'jet-sad':c.faces.smile;
      portrait.src='assets/faces/'+file+'.webp';portrait.alt='';portrait.className=who;
      const title=document.createElement('strong');title.textContent=c.name;
      const notes=document.createElement('div');notes.append(title);section.append(portrait,notes);
      const records=Object.values(currentState.journal||{}).filter(x=>x.who===who);
      if(who==='jet'){
        if(currentState.flags.boatSignal)records.unshift({feeling:'trust',note:'เคาะสองที อีกคนตอบสามที'});
        if(currentState.flags.boatSeat)records.unshift({feeling:'trust',note:'ที่ตรงกลางของเรือกระดาษ'});
        if(currentState.flags.satByJet||currentState.flags.gaveJetRoom)records.push({feeling:'care',note:currentState.flags.satByJet?'นั่งเงียบ ๆ ข้างเจ็ท':'รอเจ็ทอยู่ตรงหน้าต่าง'});
      }
      if(who==='fers' && currentState.memories?.['album-shoes'])records.push({feeling:'care',note:'เฟิสอยากผูกเชือกรองเท้าให้พี่บ้าง'});
      if(who==='mew' && currentState.memories?.['album-gift'])records.push({feeling:'care',note:'มิ้วจำกล่องของตัวเองได้จากรอยขูด'});
      if(!records.length)records.push({note:'ยังไม่มีบันทึกพิเศษ'});
      for(const r of records){
        const t=document.createElement('p');
        t.textContent=(captions[r.feeling]?captions[r.feeling]+' · ':'')+r.note;notes.append(t);
      }
      list.append(section);
    }
    const back=document.createElement('button');back.type='button';back.textContent='ดูภาพความทรงจำ';back.onclick=showGallery;list.append(back);
    open('สมุดเพื่อน',list);
  }
  window.addEventListener('journey:scene',({detail:{node,state,id}})=>{
    const item=byId[node.art||showOn[id]];
    expand.hidden=!item;
    expand.onclick=e=>{e.stopPropagation();if(item)enlarge(item)};
    app.classList.toggle('last-evening',!!node.quietEnding);
    app.dataset.hour=node.quietEnding?'dusk':node.rain?'rain':state.slot===3?'night':state.slot===2?'sunset':state.slot===0?'morning':'noon';
    light.classList.toggle('leaves',!item&&!node.rain&&!node.blackout&&!node.quietEnding&&['tree','playground','road','sports'].includes(node.bg));
    if(item)art.setAttribute('aria-label',item.title);else art.removeAttribute('aria-label');
  });

  window.addEventListener('journey:rest',({detail})=>{
    currentState=detail.state;
    displayed=null;frame();expand.hidden=true;expand.onclick=null;
    app.classList.remove('memory-scene','last-evening');
    light.classList.remove('leaves');art.removeAttribute('aria-label');art.setAttribute('aria-hidden','true');
  });
  button.onclick = showGallery;
  window.addEventListener('journey:scene', event => {
    const {id,state} = event.detail;
    currentState = state;
    state.memories ||= {};
    const unlockedId = unlockOn[id];
    if (unlockedId) state.memories[unlockedId] = true;
    const scene = byId[event.detail.node?.art || showOn[id]];
    app.classList.toggle('memory-scene',Boolean(scene));
    displayed=scene;frame();
    art.setAttribute('aria-hidden', scene ? 'false' : 'true');
  });
})();
