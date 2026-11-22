import {useEffect,useRef,useState} from 'react'
import {D0,ymd,add,wi,cal,monthName,streak,bestS,rate,SH,EN,MAX_TOKENS} from '../lib/core.js'
import {useApp} from '../store.jsx'
import Icon from './Icon.jsx'
import {HeatMap} from './parts.jsx'

function Day({d,k,h,fu}){
  const {toggle,setSh,n,jal,fresh,say,X}=useApp(),tm=useRef(0),held=useRef(false),today=ymd(D0())
  const cls='d'+(h.log[k]?(h.log[k]===2?' on mn':' on'):h.fz?.[k]?' fz':'')+(k<today?' ro':'')+(k===today?' td':'')+(fu?' fu':'')+(h.notes[k]?' nt':'')+(fresh===h.id+k?' fresh':'')
  const num=n(cal.day(d,jal));if(fu)return <div className={cls}>{num}</div>
  const stop=()=>clearTimeout(tm.current)
  return <div className={cls} onContextMenu={e=>e.preventDefault()} onPointerLeave={stop} onPointerCancel={stop}
    onPointerDown={()=>{held.current=false;tm.current=setTimeout(()=>{held.current=true;navigator.vibrate?.(20);setSh({k:'note',id:h.id,d:k})},550)}}
    onPointerUp={()=>{stop();if(held.current)return;if(k===today)toggle(h.id,k);else say(X('روزهای گذشته قابل ویرایش نیستن','Past days can\'t be edited'))}}>{num}</div>
}
export default function Detail({id}){
  const {S,go,t,n,L,X,ar,jal,rest,toggle}=useApp(),h=S.habits.find(x=>x.id===id)
  const [cm,setCm]=useState(()=>cal.first(D0(),jal))
  useEffect(()=>setCm(cal.first(D0(),jal)),[jal])
  useEffect(()=>{if(!h)go('home')},[h])
  if(!h)return null
  const s=streak(h),T=D0(),st=add(cm,-wi(cm)),days=[...Array(42)].map((_,i)=>add(st,i))
  const tok=h.tokens??1,tk=ymd(T),restOn=!!h.fz?.[tk]&&!h.log[tk]
  const tiles=[[t('Best streak'),bestS(h)],[t('Total'),Object.keys(h.log).length],[t('30 days'),rate(h)+'%']]
  const dn=h.log[tk],plan=h.why||h.cue||h.act||h.rt
  return <div className="pg" style={{'--c':h.color}}>
    <div className="ch" style={{margin:'4px 4px 18px'}}><div className="ib big"><Icon n={h.icon}/></div>
      <div className="tx"><b style={{fontSize:28,fontWeight:800}}>{h.name}</b><small style={{fontSize:15}}>{h.desc}</small>
        <div className="mini"><span>🔥 {n(s)}</span>{h.goal>0&&<span>🎯 {n(`${s}/${h.goal}`)}</span>}<span title={X('روز استراحت','Rest days')}>🧊 {n(`${tok}/${MAX_TOKENS}`)}</span></div></div></div>
    <div className="dg">
      <div>
        <section className="panel today">
          {dn?<div className="tdone"><span className="tk"><Icon n="check"/></span>
              <div><b>{dn===2?X('نسخه‌ی حداقل انجام شد','Minimum done'):X('امروز انجام شد','Done today')}</b>
                <small>{dn===2?X('استریکت سالمه؛ اگه حال داشتی کاملش کن','Your streak is safe; finish the full one if you feel like it'):X('آفرین! فردا دوباره','Nice work! See you tomorrow')}</small></div>
              {dn===2?<button className="gbtn" onClick={()=>toggle(h.id,tk,false,1)}>{X('ارتقا به کامل','Upgrade')}</button>:<button className="gbtn" onClick={()=>toggle(h.id,tk)}>{X('لغو','Undo')}</button>}</div>
          :restOn?<div className="tdone"><span className="tk">🧊</span><div><b>{X('امروز استراحته','Rest day today')}</b><small>{X('استریکت سالمه (کاپ نمیده)','Your streak is safe (no trophies)')}</small></div>
              <button className="gbtn" onClick={()=>rest(h.id,false)}>{X('لغو','Undo')}</button></div>
          :<><button className="prim" onClick={()=>toggle(h.id,tk)}><Icon n="check"/>{X('انجامش دادم','I did it')}</button>
              {(h.min||(s>0&&tok>0))&&<div className="sec2">
                {h.min&&<button onClick={()=>toggle(h.id,tk,false,2)}><b>⚡ {X('حداقل','Minimum')}</b><span>{h.min}</span></button>}
                {s>0&&tok>0&&<button onClick={()=>rest(h.id,true)}><b>🧊 {X('استراحت','Rest day')}</b><span>{X(`${n(tok)} باقی‌مونده`,`${tok} left`)}</span></button>}</div>}
              {(h.min||(s>0&&tok>0))&&<p className="hint" style={{margin:'10px 0 0'}}>{h.min?X('روزای بی‌حالی: حداقل، استریک رو نگه میداره (نصف کاپ). ','Low-energy day: minimum keeps the streak (half trophies). '):''}{s>0&&tok>0?X('استراحت هم استریک رو نگه میداره (بدون کاپ).','A rest day also keeps it (no trophies).'):''}</p>}</>}
        </section>
        <section className="panel"><HeatMap h={h}/></section>
        <div className="strip">{tiles.map(([a,b])=><div key={a}><b>{n(b)}</b><span>{a}</span></div>)}</div>
      </div>
      <div>
        <section className="panel">
          <div className="cal sl" key={ymd(cm)}>
            {(L==='fa'?SH:EN).map(x=><div className="dh" key={x}>{x}</div>)}
            {days.map(d=>{const k=ymd(d);return <Day key={k} d={d} k={k} h={h} fu={d>T}/>})}
          </div>
          <div className="cn">
            <div className="pill"><Icon n="cal"/>{monthName(cal.mon(cm,jal),jal,L==='fa')} {n(cal.year(cm,jal))}</div>
            <div><button className="pill ar" onClick={()=>setCm(c=>cal.first(add(c,-1),jal))}><Icon n={ar('left')}/></button>
              <button className="pill ar" onClick={()=>setCm(c=>add(c,cal.len(c,jal)))}><Icon n={ar('right')}/></button></div>
          </div>
          <p className="hint">{t('Press and hold a day to add a note')}</p>
        </section>
        {plan&&<details className="panel plan"><summary>{X('چرا و برنامه‌ی من','My why and plan')}</summary><div className="mycard">
          {h.why&&<div><small>{X('چرا شروع کردم','WHY I STARTED')}</small><p dir="auto">«{h.why}»</p></div>}
          {(h.cue||h.act)&&<div><small>{X('برنامه‌ی من','MY PLAN')}</small><p dir="auto">{X('وقتی','When')} <b>{h.cue||'…'}</b>{X('، اون وقت','')} → <b>{h.act||h.name}</b></p></div>}
          {h.rt&&<div><small>{X('یادآور','REMINDER')}</small><p className="m">⏰ {n(h.rt)}</p></div>}</div></details>}
      </div>
    </div>
  </div>
}
