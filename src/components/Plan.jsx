import {useEffect,useMemo,useRef,useState} from 'react'
import {C,D0,ymd,add,p2,uid,cal,monthName,FA,EF} from '../lib/core.js'
import {useApp} from '../store.jsx'
import Icon from './Icon.jsx'

/* ---------- time-blocking: add today's tasks first, then drop them onto a timeline ---------- */
const SNAP=15,PPM=1.1,DAY=1440,GUT=54            // snap (min), pixels per minute, hour-label gutter (px)
const DURS=[15,30,45,60,90,120]
const PAL=[C[1],C[5],C[9],C[13],C[3],C[15],C[7],C[11]]
const hm=m=>`${p2(Math.floor(m/60))}:${p2(m%60)}`
const toMin=v=>{const [h,m]=(v||'').split(':').map(Number);return Number.isFinite(h)&&Number.isFinite(m)?h*60+m:null}
const snap=m=>Math.round(m/SNAP)*SNAP
const fit=(s,d)=>Math.max(0,Math.min(DAY-d,s))      // keep a block inside the day
const MAX_DAYS=30

/** side-by-side lanes for overlapping blocks */
function lanes(list){
  const a=[...list].sort((x,y)=>x.s-y.s||y.d-x.d),out=[];let grp=[],end=0
  const flush=()=>{const n=Math.max(1,...grp.map(g=>g.l+1));grp.forEach(g=>out.push({...g,n}));grp=[]}
  a.forEach(t=>{
    if(grp.length&&t.s>=end){flush();end=0}
    const used=new Set(grp.filter(g=>g.s+g.d>t.s).map(g=>g.l));let l=0;while(used.has(l))l++
    grp.push({...t,l});end=Math.max(end,t.s+t.d)})
  flush();return out
}
const conflict=list=>{const a=[...list].sort((x,y)=>x.s-y.s);return a.some((t,i)=>i&&t.s<a[i-1].s+a[i-1].d)}

function Sheet({title,onClose,children}){
  const [out,setOut]=useState(false)
  const close=()=>{setOut(true);setTimeout(onClose,220)}
  return <div className={'ov'+(out?' out':'')} onPointerDown={e=>e.target===e.currentTarget&&close()}>
    <div className="sheet"><div className="sh-h"><button className="rb" onClick={close} aria-label="close"><Icon n="x"/></button><h2>{title}</h2><span style={{width:39}}/></div>{children(close)}</div></div>
}
const Lb=({children})=><span className="lb" style={{cursor:'default'}}>{children}</span>

function Stepper({v,on,X,n}){
  return <div className="pl-step">
    <button className="rb" onClick={()=>on(Math.max(5,v-5))} aria-label="-"><span>−</span></button>
    <b className="m">{n(v)}<small>{X('دقیقه','min')}</small></b>
    <button className="rb" onClick={()=>on(Math.min(720,v+5))} aria-label="+"><Icon n="plus"/></button></div>
}

/** edit one task: title, length, start time, colour, done / unschedule / delete */
function Edit({task,upd,del,onClose,X,n}){
  const [f,setF]=useState({t:task.t,d:task.d,s:task.s,c:task.c,x:task.x}),set=(k,v)=>setF(o=>({...o,[k]:v}))
  const save=close=>{const t=f.t.trim();if(!t)return;const d=Math.max(5,f.d);upd(task.id,{t,d,c:f.c,x:f.x,s:f.s==null?null:fit(f.s,d)});close()}
  return <Sheet title={X('ویرایش کار','Edit task')} onClose={onClose}>{close=><div style={{'--c':f.c}}>
    <Lb>{X('عنوان','TITLE')}</Lb><input className="in" dir="auto" maxLength={60} value={f.t} onChange={e=>set('t',e.target.value)}/>
    <Lb>{X('مدت','DURATION')}</Lb>
    <div className="pl-chips">{DURS.map(m=><button key={m} className={'pre'+(f.d===m?' sel':'')} onClick={()=>set('d',m)}>{n(m)}<small>{X('دقیقه','min')}</small></button>)}</div>
    <Stepper v={f.d} on={v=>set('d',v)} X={X} n={n}/>
    <Lb>{X('ساعت شروع','START TIME')}</Lb>
    <div className="pl-row"><input className="in" type="time" step="300" value={f.s==null?'':hm(f.s)} onChange={e=>set('s',toMin(e.target.value))}/>
      {f.s!=null&&<button className="fb" onClick={()=>set('s',null)}>{X('بدون زمان','Unschedule')}</button>}</div>
    {f.s!=null&&<p className="hint" style={{margin:'8px 6px 0'}}>{n(hm(f.s))} → {n(hm(Math.min(DAY,f.s+f.d)))}</p>}
    <Lb>{X('رنگ','COLOR')}</Lb><div className="sws">{PAL.map(c=><button key={c} className={'sw'+(c===f.c?' sel':'')} style={{background:c}} onClick={()=>set('c',c)}/>)}</div>
    <button className="save" disabled={!f.t.trim()} onClick={()=>save(close)}>{X('ذخیره','Save')}</button>
    <button className="save gh" onClick={()=>{set('x',!f.x);upd(task.id,{x:!f.x});close()}}>{f.x?X('برگردان به انجام‌نشده','Mark as not done'):X('انجام شد ✓','Mark as done ✓')}</button>
    <button className="dellink" onClick={()=>{del(task.id);close()}}><Icon n="trash"/>{X('حذف کار','Delete task')}</button>
  </div>}</Sheet>
}

/** place an unscheduled task at a time (opened from the inbox or by tapping the timeline) */
function Place({tasks,at,pick,place,add:addNew,onClose,X,n,free}){
  const [sel,setSel]=useState(pick||tasks[0]?.id||''),[time,setTime]=useState(at==null?free:at)
  const [title,setTitle]=useState(''),[dur,setDur]=useState(30),nu=!tasks.length||sel==='_new'
  const go=close=>{const s=toMin(hm(time))??time
    if(nu){const t=title.trim();if(!t)return;addNew(t,dur,fit(s,dur))}
    else{const k=tasks.find(x=>x.id===sel);if(!k)return;place(k.id,fit(s,k.d))}
    close()}
  return <Sheet title={X('جایگذاری روی تایم‌لاین','Place on timeline')} onClose={onClose}>{close=><div>
    <Lb>{X('ساعت شروع','START TIME')}</Lb>
    <input className="in" type="time" step="300" value={hm(time)} onChange={e=>{const m=toMin(e.target.value);if(m!=null)setTime(m)}}/>
    <div className="pl-quick">{[['الان','Now',snap(new Date().getHours()*60+new Date().getMinutes())],['بعد از آخرین کار','After last task',free]].map(([fa,en,m])=>
      <button key={en} className="fb" onClick={()=>setTime(Math.min(DAY-SNAP,m))}>{X(fa,en)}</button>)}</div>
    <Lb>{X('کدام کار؟','WHICH TASK?')}</Lb>
    <div className="pl-pick">{tasks.map(k=><button key={k.id} className={'fb'+(sel===k.id?' sel':'')} style={{'--c':k.c}} onClick={()=>setSel(k.id)}><u/>{k.t}<small className="m">{n(k.d)}′</small></button>)}
      <button className={'fb'+(nu?' sel':'')} style={{'--c':'var(--ac)'}} onClick={()=>setSel('_new')}>+ {X('کار جدید','New task')}</button></div>
    {nu&&<><Lb>{X('عنوان','TITLE')}</Lb><input className="in" dir="auto" maxLength={60} autoFocus value={title} onChange={e=>setTitle(e.target.value)}/>
      <Lb>{X('مدت','DURATION')}</Lb><div className="pl-chips">{DURS.map(m=><button key={m} className={'pre'+(dur===m?' sel':'')} onClick={()=>setDur(m)}>{n(m)}<small>{X('دقیقه','min')}</small></button>)}</div></>}
    <button className="save" disabled={nu&&!title.trim()} onClick={()=>go(close)}>{X('بذار اینجا','Place here')}</button>
  </div>}</Sheet>
}

export default function Plan(){
  const {S,up,X,n,L,jal,say,go,setDur,start,setTH,tm}=useApp()
  const [off,setOff]=useState(0),[title,setTitle]=useState(''),[dur,setDurN]=useState(30)
  const [sh,setSh]=useState(null),[now,setNow]=useState(()=>new Date()),tl=useRef(null),scrolled=useRef(false)
  const day=add(D0(),off),key=ymd(day),isToday=off===0
  const tasks=S.plan?.[key]||[]
  const unplaced=tasks.filter(t=>t.s==null),placed=tasks.filter(t=>t.s!=null)
  const from=Math.min(6,Math.floor(Math.min(...placed.map(t=>t.s),360)/60)),H=(24-from)*60*PPM
  const nowMin=now.getHours()*60+now.getMinutes()
  const lay=useMemo(()=>lanes(placed),[tasks])
  const total=tasks.reduce((a,t)=>a+t.d,0),done=tasks.filter(t=>t.x).length,doneMin=tasks.filter(t=>t.x).reduce((a,t)=>a+t.d,0)
  const free=useMemo(()=>{const e=placed.reduce((a,t)=>Math.max(a,t.s+t.d),0);return Math.min(DAY-SNAP,isToday?Math.max(e,snap(nowMin)):Math.max(e,480))},[tasks,isToday,nowMin])
  const yest=S.plan?.[ymd(add(day,-1))]?.filter(t=>!t.x)||[]

  useEffect(()=>{const i=setInterval(()=>setNow(new Date()),30000);return()=>clearInterval(i)},[])
  useEffect(()=>{scrolled.current=false},[off])
  useEffect(()=>{if(scrolled.current||!isToday||!tl.current||!placed.length)return;scrolled.current=true
    const y=tl.current.getBoundingClientRect().top+scrollY+(nowMin-from*60)*PPM-200;if(y>0)scrollTo({top:y,behavior:'smooth'})},[off,placed.length])

  /* ---- state helpers: S.plan[date] = [{id,t,d,s,c,x}]  (t title, d minutes, s start minute or null, c colour, x done) ---- */
  const mut=fn=>up(s=>{s.plan=s.plan||{};const l=s.plan[key]=s.plan[key]||[];fn(l,s)
    Object.keys(s.plan).forEach(k=>{if(k<ymd(add(D0(),-MAX_DAYS))||!s.plan[k].length)delete s.plan[k]})})
  const addTask=(t,d,s=null)=>mut(l=>{l.push({id:uid(),t,d,s,c:PAL[l.length%PAL.length],x:false})})
  const upd=(id,p)=>mut(l=>{Object.assign(l.find(x=>x.id===id)||{},p)})
  const del=id=>mut(l=>{const i=l.findIndex(x=>x.id===id);if(i>-1)l.splice(i,1)})
  const submit=e=>{e?.preventDefault();const t=title.trim();if(!t)return;addTask(t,dur);setTitle('')}
  const carry=()=>{mut(l=>{yest.forEach(t=>l.push({...t,id:uid(),s:null,x:false}))});say(X('کارهای نیمه‌تمام دیروز اضافه شد','Yesterday’s unfinished tasks added'))}
  const focus=t=>{setTH('');setDur(t.d*60);start();go('timer')}

  /* ---- desktop drag & drop (mouse): inbox -> timeline, and move blocks around ---- */
  const drop=e=>{e.preventDefault();const id=e.dataTransfer.getData('text/plain'),t=tasks.find(x=>x.id===id);if(!t)return
    const r=tl.current.getBoundingClientRect(),m=snap((e.clientY-r.top)/PPM+from*60-(t.d>30?15:0))
    upd(id,{s:fit(m,t.d)})}
  const slotTap=e=>{if(e.target.closest('.pl-blk'))return;const r=tl.current.getBoundingClientRect(),m=snap((e.clientY-r.top)/PPM+from*60-SNAP/2)
    setSh({k:'place',at:Math.max(0,Math.min(DAY-SNAP,m))})}
  const dnd=id=>({draggable:true,onDragStart:e=>{e.dataTransfer.setData('text/plain',id);e.dataTransfer.effectAllowed='move'}})

  const dayLabel=isToday?X('امروز','Today'):off===1?X('فردا','Tomorrow'):off===-1?X('دیروز','Yesterday'):(L==='fa'?FA:EF)[(day.getDay()+1)%7]
  const dateLabel=`${n(cal.day(day,jal))} ${monthName(cal.mon(day,jal),jal,L==='fa')}`
  const hours=[];for(let h=from;h<=24;h++)hours.push(h)
  const warn=conflict(placed)

  return <div className="pg plp">
    <div className="pl-day">
      <button className="rb" onClick={()=>setOff(off-1)} aria-label={X('روز قبل','Previous day')}><Icon n={L==='fa'?'right':'left'}/></button>
      <button className="pl-dl" onClick={()=>setOff(0)} disabled={isToday}><b>{dayLabel}</b><span>{dateLabel}</span></button>
      <button className="rb" onClick={()=>setOff(off+1)} aria-label={X('روز بعد','Next day')}><Icon n={L==='fa'?'left':'right'}/></button>
    </div>

    <div className="tiles t3 pl-sum">
      <div className="tile"><b>{n(tasks.length?`${done}/${tasks.length}`:'0')}</b><span>{X('کار انجام‌شده','Tasks done')}</span></div>
      <div className="tile"><b>{n(Math.round(total/6)/10)}<small>{X('ساعت','h')}</small></b><span>{X('برنامه‌ریزی‌شده','Planned')}</span></div>
      <div className="tile"><b>{n(Math.round(doneMin/6)/10)}<small>{X('ساعت','h')}</small></b><span>{X('انجام‌شده','Completed')}</span></div>
    </div>

    <div className="pl-grid">
      <div className="pl-side">
        <section className="panel">
          <h3>{X('۱ · کارهای امروزت رو بنویس','1 · Write down your tasks')}</h3>
          <form className="pl-add" onSubmit={submit}>
            <input className="in" dir="auto" maxLength={60} value={title} onChange={e=>setTitle(e.target.value)} placeholder={X('مثلاً: جواب ایمیل‌ها','e.g. Reply to emails')} enterKeyHint="done"/>
            <button className="rb pl" type="submit" disabled={!title.trim()} aria-label={X('افزودن','Add')}><Icon n="plus"/></button>
          </form>
          <div className="pl-chips sm">{DURS.map(m=><button key={m} type="button" className={'pre'+(dur===m?' sel':'')} onClick={()=>setDurN(m)}>{n(m)}<small>{X('دقیقه','min')}</small></button>)}</div>
        </section>

        <section className="panel">
          <h3>{X('۲ · بدون زمان‌بندی','2 · Not scheduled yet')}<span className="pl-cnt">{n(unplaced.length)}</span></h3>
          {unplaced.length?<div className="pl-list">{unplaced.map(t=>
            <div key={t.id} className={'pl-item'+(t.x?' x':'')} style={{'--c':t.c}} {...dnd(t.id)}>
              <button className="pl-ck" onClick={()=>upd(t.id,{x:!t.x})} aria-label={X('انجام شد','Done')}><Icon n="check"/></button>
              <button className="pl-tx" onClick={()=>setSh({k:'edit',id:t.id})}><b dir="auto">{t.t}</b><small className="m">{n(t.d)} {X('دقیقه','min')}</small></button>
              <button className="pl-go" onClick={()=>setSh({k:'place',pick:t.id})}><Icon n="clock"/><span>{X('زمان‌بندی','Schedule')}</span></button>
            </div>)}</div>
          :<p className="pl-empty">{tasks.length?X('همه‌ی کارها روی تایم‌لاین جا گرفتن 🎯','Every task is on the timeline 🎯'):X('هنوز کاری ننوشتی. بالا یکی اضافه کن ✨','No tasks yet. Add one above ✨')}</p>}
          {!tasks.length&&yest.length>0&&<button className="fb pl-carry" onClick={carry}>↻ {X(`انتقال ${n(yest.length)} کار نیمه‌تمام دیروز`,`Carry over ${yest.length} unfinished from yesterday`)}</button>}
        </section>
      </div>

      <section className="panel pl-main">
        <h3>{X('۳ · تایم‌لاین','3 · Timeline')}{warn&&<span className="pl-warn">⚠ {X('تداخل زمانی','Overlap')}</span>}
          <button className="fb pl-addat" onClick={()=>setSh({k:'place',at:free})}>+ {X('کار در تایم‌لاین','Add to timeline')}</button></h3>
        <div className="pl-tl" ref={tl} style={{height:H,'--gut':GUT+'px'}} onClick={slotTap} onDragOver={e=>e.preventDefault()} onDrop={drop}>
          {hours.map(h=><div key={h} className="pl-hr" style={{top:(h-from)*60*PPM}}><span className="m">{n(p2(h%24)+':00')}</span></div>)}
          {isToday&&nowMin>=from*60&&<div className="pl-now" style={{top:(nowMin-from*60)*PPM}}><i/><span className="m">{n(hm(nowMin))}</span></div>}
          {!placed.length&&<div className="pl-hint">{X('روی هر ساعت بزن یا کار رو بکش اینجا','Tap any hour, or drag a task here')}</div>}
          {lay.map(t=>{const sm=t.d<40
            return <div key={t.id} className={'pl-blk'+(t.x?' x':'')+(sm?' sm':'')} style={{'--c':t.c,top:(t.s-from*60)*PPM,height:Math.max(24,t.d*PPM-2),
              insetInlineStart:`calc(${GUT}px + (100% - ${GUT}px) * ${t.l/t.n})`,width:`calc((100% - ${GUT}px) / ${t.n} - 4px)`}} {...dnd(t.id)}>
              <button className="pl-bk" onClick={()=>upd(t.id,{x:!t.x})} aria-label={X('انجام شد','Done')}><Icon n="check"/></button>
              <button className="pl-bt" onClick={()=>setSh({k:'edit',id:t.id})}><b dir="auto">{t.t}</b>{!sm&&<small className="m">{n(hm(t.s))} – {n(hm(Math.min(DAY,t.s+t.d)))}</small>}</button>
              {isToday&&!t.x&&!tm.run&&t.d>=40&&<button className="pl-fc" onClick={()=>focus(t)} aria-label={X('شروع تمرکز','Start focus')}><Icon n="play"/></button>}
            </div>})}
        </div>
      </section>
    </div>

    {sh?.k==='edit'&&tasks.find(t=>t.id===sh.id)&&<Edit task={tasks.find(t=>t.id===sh.id)} upd={upd} del={del} onClose={()=>setSh(null)} X={X} n={n}/>}
    {sh?.k==='place'&&<Place tasks={unplaced.filter(t=>!t.x||sh.pick===t.id)} pick={sh.pick} at={sh.at} free={free} place={(id,s)=>upd(id,{s})} add={addTask} onClose={()=>setSh(null)} X={X} n={n}/>}
  </div>
}
