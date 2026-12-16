(()=>{
 const $=id=>document.getElementById(id),native=navigator.userAgent.includes('GrowingUpOffline/1');
 const status=$('packStatus'),btn=$('pack'),meter=$('meter'),install=$('install');
 let reg,offer;
 function info(s){status.textContent=s}
 function message(type){
  return new Promise((resolve,reject)=>{
   if(!reg?.active)return reject();
   const ch=new MessageChannel();
   ch.port1.onmessage=e=>{ch.port1.close();resolve(e.data)};
   reg.active.postMessage(type,[ch.port2]);
  });
 }
 function view(result){
  btn.disabled=false;meter.hidden=true;
  if(result==='ready'){info('พร้อมเล่นออฟไลน์แล้ว');btn.textContent='ตรวจอัปเดต'}
  if(result==='update'){info('มีรุ่นใหม่ เซฟเดิมจะอยู่ครบ');btn.textContent='อัปเดตเกม'}
  if(result==='empty'){info('เก็บเกมไว้เล่นโดยไม่ใช้อินเทอร์เน็ต');btn.textContent='เก็บเกมออฟไลน์ · 100 MB'}
  if(result==='failed'){info('ดาวน์โหลดไม่ครบ กรุณาตรวจเครือข่ายและพื้นที่ว่าง');btn.textContent='ดาวน์โหลดต่อ'}
 }
 async function refresh(){
  reg=await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'});
  await navigator.serviceWorker.ready;
  const w=reg.installing;
  if(w)await new Promise(r=>w.addEventListener('statechange',()=>{if(['activated','redundant'].includes(w.state))r()}));
  view(await message('status'));
 }
 if(native){
   btn.hidden=install.hidden=true;info('เกมรุ่น Android มีไฟล์ออฟไลน์ครบแล้ว');$('how').hidden=true;
 }else if('serviceWorker' in navigator&&isSecureContext){
   navigator.serviceWorker.addEventListener('message',e=>{if(Number.isFinite(e.data?.progress)){meter.hidden=false;meter.value=e.data.progress;info('กำลังเก็บไฟล์ '+meter.value+'% · เปิดหน้านี้ไว้จนเสร็จ')}});
   refresh().catch(()=>info('ตรวจการเชื่อมต่อแล้วเปิดเกมอีกครั้ง'));
   btn.onclick=async()=>{
     btn.disabled=true;
     try{
       if(btn.textContent==='ตรวจอัปเดต'){await reg.update();await refresh();if(btn.textContent==='ตรวจอัปเดต')info('เป็นรุ่นล่าสุดแล้ว');return}
       const updating=btn.textContent==='อัปเดตเกม';
       info('กำลังเตรียมไฟล์…');const result=await message('download');view(result);
       if(updating&&result==='ready')location.reload();
     }catch{view('failed')}
   };
   window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();offer=e;install.hidden=false});
   install.onclick=async()=>{if(offer){await offer.prompt();offer=null;install.hidden=true}};
 }else{btn.hidden=true;info('เปิดผ่าน HTTPS หรือ localhost เพื่อเก็บเกมออฟไลน์')}
 if(!$('devicePanel'))return;
 const dialog=$('devicePanel');
 $('deviceBtn').onclick=()=>dialog.showModal();
 $('closeDevice').onclick=()=>dialog.close();
 const keys=['journey-to-growth-v1','journey-slots','journey-read','journey-endings'];
 const msg=s=>$('saveStatus').textContent=s;
 function snapshot(){return Object.fromEntries(keys.map(k=>[k,JSON.parse(localStorage.getItem(k)||'null')]))}
 $('exportSave').onclick=()=>{
  try{
   const data=snapshot();
   if(!data[keys[0]]&&!data[keys[1]]?.some(Boolean))return msg('ยังไม่มีเซฟให้ส่งออก');
   const value=JSON.stringify({game:'growing-up-s1',format:1,data});
   if(native){prompt('save-progress',value);return}
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([value],{type:'application/json'}));
   a.download='growing-up-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
   msg('เก็บไฟล์ JSON ไว้ในที่ปลอดภัย ไฟล์นี้มีชื่อและประวัติที่เล่น');
  }catch{msg('สำรองไม่ได้ โปรดตรวจพื้นที่ในเครื่อง')}
 };
 function valid(s){
  const special=['finished','skip','skipnote','custom','map','daily','summary','activity'];
  return s&&typeof s.current==='string'&&(Object.prototype.hasOwnProperty.call(window.JOURNEY_STORY.nodes,s.current)||special.includes(s.current))&&
    ['male','female'].includes(s.role)&&typeof s.name==='string'&&s.name.length<=18&&Number.isInteger(s.day)&&Number.isInteger(s.slot)&&s.slot>=0&&s.slot<=4&&
    s.bonds&&['jet','mew','nut','ying','prapha'].every(k=>Number.isFinite(s.bonds[k]))&&Array.isArray(s.history)&&Array.isArray(s.dayLog)&&
    (s.current!=='activity'||s.activityNode&&typeof s.activityNode.text==='string');
 }
 $('importSave').onclick=()=>$('saveFile').click();
 $('saveFile').onchange=async e=>{
   const f=e.target.files[0];e.target.value='';if(!f)return;
   try{
    if(f.size>3000000)throw Error();
    const backup=JSON.parse(await f.text(),(k,v)=>{if(['__proto__','constructor','prototype'].includes(k))throw Error();return v});
    const d=backup.data;
    if(backup.game!=='growing-up-s1'||backup.format!==1||!keys.every(k=>Object.prototype.hasOwnProperty.call(d,k)))throw Error();
    if(d[keys[0]]!==null&&!valid(d[keys[0]]))throw Error();
    const slots=d[keys[1]]||[];
    if(!Array.isArray(slots)||slots.length>3||slots.some(x=>x!==null&&!valid(x.state)))throw Error();
    if(!d[keys[0]]&&!slots.some(Boolean))throw Error();
    if(d[keys[2]]!==null&&(!Array.isArray(d[keys[2]])||d[keys[2]].some(x=>typeof x!=='string')))throw Error();
    if(d[keys[3]]!==null&&(typeof d[keys[3]]!=='object'||Array.isArray(d[keys[3]])))throw Error();
    if(!confirm('นำเข้าเซฟของ '+(d[keys[0]]||slots.find(Boolean).state).name+' แทนเซฟและช่องบันทึกทั้งหมดบนเครื่องนี้หรือไม่'))return;
    const old=snapshot(),apply=x=>keys.forEach(k=>x[k]===null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(x[k])));
    try{apply(d)}catch{apply(old);return msg('พื้นที่ไม่พอสำหรับนำเข้าเซฟ')}
    window.importingSave=true;location.reload();
   }catch{msg('ไฟล์เซฟไม่ถูกต้องหรือเป็นคนละเกม')}
 };
 window.phoneBack=()=>{
  const open=document.querySelector('dialog[open]');
  if(open){open.close();return true}
  if(!$('modal').classList.contains('hidden')){$('modal-close').click();return true}
  if(!$('ticket').hidden&&!$('start-panel').classList.contains('hidden')){$('return-title').click();return true}
  if($('start-panel').classList.contains('hidden')&&confirm('กลับเมนูหลักหรือไม่ เกมจะใช้จุดบันทึกล่าสุด'))location.assign('index.html');
  return $('start-panel').classList.contains('hidden')
 };
})();