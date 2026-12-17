import { saveText } from '../lib/nativeBridge';
import { useEffect, useRef, useState } from 'react';
import { Play, Square, Send, Download } from 'lucide-react';
import { useStore } from '../store/useStore';
import { useUi } from '../store/uiStore';
import { sendTelegramReport, telegramStatus } from '../lib/aiClient';
import { selectQueue, runQueue } from '../lib/autoQueue.mjs';

const wait = (ms:number) => new Promise<void>(r=>window.setTimeout(r,ms));
function read(key:string) { try {return localStorage.getItem(key) || '';} catch{return '';} }
function write(key:string,value:string) {try{localStorage.setItem(key,value);}catch{/* unavailable */}}
function report(title:string) {
  const s=useStore.getState();
  const stats=(slug?:string)=>{const t=s.tasks.filter(t=>!slug||t.assignee===slug);return `Tasdiqlangan: ${t.filter(x=>x.status==='completed').length} | Ko‘rikda: ${t.filter(x=>x.status==='waiting_approval').length} | Navbat: ${t.filter(x=>x.status==='pending').length} | To‘siq: ${t.filter(x=>x.status==='blocked').length} | Ishda: ${t.filter(x=>x.status==='working').length}`;};
  return `ZAX AI OFFICE — ${title}\n${new Date().toLocaleString('uz-UZ',{timeZone:'Asia/Tashkent'})}\nJami loyihalar: ${s.projects.length}\n${stats()}\n\n${s.employees.filter(e=>e.slug!=='ceo').map(e=>`${e.name}: ${stats(e.slug)}`).join('\n')}\nHolatlar ilova yozuvlaridan; tashqi ishlar tasdiqlanmagan.`;
}
export function AutoWork({visible}:{visible:boolean}) {
  const tasks=useStore(s=>s.tasks), projects=useStore(s=>s.projects), runningTask=useStore(s=>s.runningTask), loaded=useStore(s=>s.loaded);
  const lang=useUi(s=>s.lang);
  const L=(uz:string,en:string,ru:string)=>lang==='ru'?ru:lang==='en'?en:uz;
  const [project,setProject]=useState('all'), [active,setActive]=useState(false), [status,setStatus]=useState(''), [notify,setNotify]=useState(()=>read('zax_v2_notify')==='yes'), [configured,setConfigured]=useState(false), [sending,setSending]=useState(false);
  const stop=useRef(false), busy=useRef(false), sendingRef=useRef(false);
  const count=selectQueue(tasks,project).length;
  const refresh=async()=>{try{setConfigured(await telegramStatus());}catch{setConfigured(false);}};
  useEffect(()=>{void refresh();},[]);
  async function send(title:string) {
    if(sendingRef.current)return false;
    sendingRef.current=true;setSending(true);
    try{await sendTelegramReport(report(title));setStatus('Telegram: hisobot yuborildi.');return true;}
    catch(e){setStatus('Telegram: '+(e instanceof Error?e.message:'error'));return false;}
    finally{sendingRef.current=false;setSending(false);}
  }
  // Reports only while this local office is open. One attempt per Tashkent day.
  useEffect(()=>{
    if(!loaded||!notify||!configured)return;
    const check=()=>{
      const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tashkent',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23'}).formatToParts(new Date());
      const get=(type:string)=>parts.find(p=>p.type===type)?.value||'';
      const day=`${get('year')}-${get('month')}-${get('day')}`;
      if(Number(get('hour'))<20||read('zax_v2_daily_attempt')===day||sendingRef.current)return;
      write('zax_v2_daily_attempt',day);void send('Kunlik holat');
    };
    const timer=window.setInterval(check,60000);check();return()=>window.clearInterval(timer);
  // Only reschedule on settings or load changes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[loaded,notify,configured]);
  async function start(){
    if(busy.current||runningTask||!count)return;
    busy.current=true;stop.current=false;setActive(true);setStatus('');
    const go=async()=>{
      const ids=selectQueue(useStore.getState().tasks,project);
      const result=await runQueue({ids,shouldStop:()=>stop.current,eligible:id=>useStore.getState().tasks.some(t=>t.id===id&&t.status==='pending'),execute:id=>useStore.getState().runTask(id),outcome:id=>useStore.getState().tasks.find(t=>t.id===id)?.status,onStep:(id,n)=>setStatus(`${n}/${ids.length}: ${useStore.getState().tasks.find(t=>t.id===id)?.title||id}`),delay:()=>wait(8000)});
      const message=`Navbat ${result.stopped?'to‘xtatildi':result.blocked?'xato sabab to‘xtadi':'yakunlandi'}: ${result.ready} ta ko‘rikka tayyor, ${result.blocked} ta xato, ${result.skipped} ta o‘tkazildi. Tasdiqlash: Vazifalar bo‘limida.`;
      setStatus(message);
      await useStore.getState().addActivity({type:'report',employee:'manager',project:null,task:null,message});
      if(notify&&configured&&result.attempted>0){try{await sendTelegramReport(report('Avtomatik navbat'));setStatus(message+' Telegram: yuborildi.');}catch(e){setStatus(message+' Telegram: '+(e instanceof Error?e.message:'error'));}}
    };
    try{if(navigator.locks){await navigator.locks.request('zax-auto-work',{ifAvailable:true},async lock=>{if(lock)await go();else setStatus('Boshqa oynada navbat ishlayapti.');});}else await go();}
    catch(e){setStatus(e instanceof Error?e.message:'Queue error');}
    finally{busy.current=false;setActive(false);}
  }
  function backup(){if(!window.confirm('Zaxira faylida shaxsiy chatlar va loyiha ma’lumotlari bo‘ladi. Uni boshqalarga yubormang. Davom etasizmi?'))return;const s=useStore.getState();saveText('ZAX-office-backup.json',JSON.stringify({employees:s.employees,projects:s.projects,tasks:s.tasks,messages:s.messages,activities:s.activities,settings:s.settings},null,2),'application/json');}
  return <section className="panel p-4 mb-6 border-neon/30 space-y-3" hidden={!visible}>
    <div className="flex flex-wrap justify-between items-center gap-2"><div><h2 className="font-display text-lg font-bold text-white">AUTO WORK V2</h2><p className="text-xs text-slate-400">{L('Bitta navbat, har safar 10 tagacha vazifa. Natijalar CEO tasdig‘iga yuboriladi.','One queue, up to 10 tasks per batch. Results require CEO review.','Одна очередь, до 10 задач. Результаты требуют проверки CEO.')}</p></div><span className="text-xs text-neon-bright">{active?'RUNNING':'STOPPED'}</span></div>
    <div className="flex flex-wrap gap-2 items-center"><select className="input !w-auto max-w-full text-xs" value={project} disabled={active} onChange={e=>setProject(e.target.value)}><option value="all">{L('Barcha loyihalar','All projects','Все проекты')}</option>{projects.map(p=><option key={p.id} value={p.id}>{p.title}</option>)}</select><button className="btn-primary" disabled={!loaded||active||!!runningTask||!count} onClick={()=>void start()}><Play size={14}/> START ({count})</button><button className="btn-ghost" disabled={!active} onClick={()=>{stop.current=true;setStatus('STOP: joriy vazifa tugagach navbat to‘xtaydi.');}}><Square size={14}/> STOP</button><button className="btn-ghost" onClick={backup}><Download size={14}/> JSON</button></div>
    <p className="text-xs text-slate-400">{L('Brauzer va CMD ochiq qolishi kerak. STOP joriy so‘rovni bekor qilmaydi. Xato yuz bersa navbat to‘xtaydi.','Keep this tab and CMD open. STOP finishes the current request; errors stop the queue.','Не закрывайте вкладку и CMD. STOP завершает текущий запрос; ошибка останавливает очередь.')}</p>
    <div className="flex flex-wrap gap-3 items-center border-t border-neon/10 pt-3"><span className="text-xs">Telegram: {configured?'CONFIGURED':'NOT CONFIGURED'}</span><button className="btn-ghost !py-1" onClick={()=>void refresh()}>↻</button><button className="btn-ghost" disabled={!configured||sending||active} onClick={()=>void send('CEO hisoboti')}><Send size={14}/> {L('Hisobot yuborish','Send report','Отправить отчёт')}</button><label className="text-xs flex items-center gap-2"><input type="checkbox" checked={notify} disabled={!configured||active} onChange={e=>{setNotify(e.target.checked);write('zax_v2_notify',e.target.checked?'yes':'no');}}/>{L('Navbat yakuni va 20:00 (Toshkent) hisobotlari','Batch and 20:00 Tashkent reports','Отчёт после очереди и в 20:00 (Ташкент)')}</label></div>
    {status&&<p role="status" className="text-xs whitespace-pre-wrap text-neon-bright">{status}</p>}
  </section>;
}
