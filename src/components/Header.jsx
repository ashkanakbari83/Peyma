import {troph} from '../lib/core.js'
import {useApp} from '../store.jsx'
import Icon from './Icon.jsx'

/** Global header: shown on every page. Kept deliberately quiet: back/settings, title, and at most two actions. */
export default function Header(){
  const {R,S,go,n,t,X,ar,setSh,tm,fmt}=useApp(),det=R.v==='h',home=!['stats','road','timer','plan','h'].includes(R.v)
  const title=det?S.habits.find(x=>x.id===R.id)?.name:R.v==='stats'?t('Insights'):R.v==='road'?t('Trophy Road'):R.v==='timer'?X('تایمر','Timer'):R.v==='plan'?X('برنامه‌ی روز','Day plan'):X('پیما','Peyma')
  return <header className="hd">
    {det?<button className="rb" onClick={()=>go('home')} aria-label={X('بازگشت','Back')}><Icon n={ar('left')}/></button>:<button className="rb" onClick={()=>setSh({k:'set'})} aria-label={X('تنظیمات','Settings')}><Icon n="gear"/></button>}
    <h1 className="ttl">{title}</h1>
    {det?<button className="rb" onClick={()=>setSh({k:'form',id:R.id})} aria-label={X('ویرایش','Edit')}><Icon n="edit"/></button>
    :<>{tm.run&&R.v!=='timer'&&<button className="rb tr" onClick={()=>go('timer')}>⏱ {n(fmt(tm.left))}</button>}
      {R.v!=='road'&&<button className="rb tr" onClick={()=>go('road')}>🏆 {n(troph(S.habits).total)}</button>}
      {home&&<button className="rb pl" onClick={()=>setSh({k:'form'})} aria-label={X('عادت جدید','New habit')}><Icon n="plus"/></button>}</>}
  </header>
}
