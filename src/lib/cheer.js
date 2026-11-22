import {D0,ymd,streak,daysAway} from './core.js'

/**
 * Voice of the companion.
 * Principles (from the UX research): match tone to the moment, suggest instead of command, never blame or guilt-trip,
 * use the person's own words (habit name, minimum version, "why"), and never repeat the same line twice in a row.
 */
const recent=[]
/** random pick that avoids anything said in the last few messages */
const pick=a=>{const fresh=a.filter(x=>!recent.includes(x)),p=fresh.length?fresh:a,s=p[Math.floor(Math.random()*p.length)];recent.push(s);if(recent.length>10)recent.shift();return s}
const fill=(s,o)=>s.replace(/\{(\w+)\}/g,(_,k)=>o[k]??'')
const hr=()=>new Date().getHours()

/* ============================ right after a check-in ============================ */
const M={
 fa:{
  first:['شروع قشنگی بود 🌱','اولین قدم برداشته شد؛ سخت‌ترینش همین بود ✨','«{h}» انجام شد. امروز رسماً شروع شد','آفرین، امروز هم حاضر شدی 💪','یه تیک سبز و روزت یه جور دیگه شد ✅','شروع کردن کار سختیه و تو انجامش دادی'],
  early:['سحرخیز! «{h}» قبل از شلوغی روز انجام شد 🌅','صبحِ زود و «{h}» تموم. چه شروعی! ☀️'],
  night:['آخر شب هم نذاشتی امروز از دست بره 🌙','دیروقته و تو هنوز پای کارت هستی. قدرش رو بدون 🤍'],
  more:['یکی دیگه! ریتم گرفتی 🎯','«{h}» هم تیک خورد؛ داری میدرخشی ✨','پشت‌سر هم! آفرین 🔥','چه روزی! فقط یادت باشه عجله لازم نیست 😌','داری ساختنِ امروز رو جدی میگیری. دمت گرم 💪'],
  left1:['فقط «{l}» مونده. تقریباً تمومه 🎯','یه قدم تا کامل شدن امروز: «{l}» ✨'],
  all:['امروز کامل شد. بشین و از خودت راضی باش 🎉','همه‌ی کارای امروز تیک خورد؛ استراحتت حقته 🌙','به خودت یه آفرین بده، حسابی 🥹','امروزت رو بردی. فردا هم من اینجام ✨','کار امروز تموم. حالا بی‌عذاب‌وجدان استراحت کن 🛋️','یه روز دیگه به باغچه‌ت اضافه شد 🌳'],
  min:['حداقل رو زدی؛ از صفر خیلی بهتره و استریکت سالمه 🌱','کار کوچیک هم کار حساب میشه. افتخار میکنم ⚡','امروز سخت بود و تو باز هم اومدی. این یعنی قدرت 💛','همین قدم کوچیک رشته رو نگه داشت. اگه بعداً حال داشتی، کاملش کن'],
  up:['ارتقا دادی و کامل شد! 🌟','اول کوچیک، بعد کامل. دقیقاً همون کاری که باید 🚀'],
  comeback:['خوشحالم برگشتی 🤍 برگشتن مهم‌تر از وقفه‌ست','هیچ‌وقت دیر نیست. از همین امروز ادامه میدیم 🌱','دوباره شروع کردن یعنی قوی بودن 💪','خوش اومدی! هیچ‌چیز از دست نرفته ✨'],
  goal:['به هدف استریکت رسیدی! 🎯 باورنکردنیه','هدف تموم شد! تو واقعاً این کار رو کردی 🏆'],
  token:['یه روز استراحت جدید هم هدیه گرفتی 🧊'],
  streak:{3:'سه روز پشت‌سرهم! داره عادت میشه 🔥',5:'پنج روز! نیمه‌ی راهِ یه هفته‌ی کامل 🌿',7:'یه هفته کامل! عادت داره ریشه میزنه 🌳',10:'ده روز! عددش قشنگه، کارت قشنگ‌تر 🔟',14:'دو هفته! این دیگه جدیه 💎',21:'سه هفته؛ داره بخشی از تو میشه 🔥',30:'یه ماه کامل! 👑',40:'چهل روز! 🌟',50:'پنجاه روز! افسانه‌ای شدی 🌟',66:'روز شصت‌وشش؛ همون عدد معروفِ یه پژوهش برای خودکار شدن عادت! 🧠',75:'هفتاد و پنج روز! 🚀',100:'صد روز! باورم نمیشه 🏅',150:'صد و پنجاه روز! 🏔️',200:'دویست روز! 💫',365:'یه سال کامل. تو یه پیماگر واقعی هستی 🏆'},
 },
 en:{
  first:['Lovely start 🌱','First step taken. That was the hardest one ✨','"{h}" done. Today has officially begun','Nice, you showed up again 💪','One green tick and the day feels different ✅','Starting is hard, and you did it'],
  early:['Early bird! "{h}" done before the day gets busy 🌅','Morning and "{h}" is already done. What a start ☀️'],
  night:['Even this late, you did not let today slip 🌙','It is late and you are still showing up. That counts 🤍'],
  more:['Another one! You found your rhythm 🎯','"{h}" is ticked; you are glowing ✨','Back to back! Well done 🔥','What a day! No need to rush though 😌','You are taking today seriously. Nice 💪'],
  left1:['Only "{l}" is left. Almost there 🎯','One step from a complete day: "{l}" ✨'],
  all:['Today is complete. Sit back and be proud 🎉','Everything ticked; you have earned your rest 🌙','Give yourself a proper pat on the back 🥹','You won today. I will be here tomorrow too ✨','Done for today. Rest without guilt 🛋️','One more day added to your garden 🌳'],
  min:['Minimum done: way better than zero, and your streak is safe 🌱','A small thing is still a thing. Proud of you ⚡','Today was hard and you still came. That is strength 💛','That tiny step kept the thread. Finish the full one later if you feel like it'],
  up:['Upgraded to full! 🌟','Small first, then full. Exactly how it should go 🚀'],
  comeback:['So glad you are back 🤍 Coming back matters more than the break','It is never too late. We continue from today 🌱','Starting again takes strength 💪','Welcome back! Nothing is lost ✨'],
  goal:['You reached your streak goal! 🎯','Goal complete! You really did it 🏆'],
  token:['You also earned a new rest day 🧊'],
  streak:{3:'Three days in a row! It is becoming a habit 🔥',5:'Five days! Halfway to a full week 🌿',7:'A full week! The habit is taking root 🌳',10:'Ten days! Nice number, nicer work 🔟',14:'Two weeks! This is serious 💎',21:'Three weeks; it is becoming part of you 🔥',30:'A whole month! 👑',40:'Forty days! 🌟',50:'Fifty days! Legendary 🌟',66:'Day 66, the famous median from a habit-formation study! 🧠',75:'Seventy-five days! 🚀',100:'One hundred days! 🏅',150:'150 days! 🏔️',200:'Two hundred days! 💫',365:'A full year. You are a true Peyma-goer 🏆'},
 }
}
/** ctx: {L,name,streak,done,total,comeback,goal,token,min,upgrade,left:[names]} -> {msg, big} */
export function cheer(c){
  const m=M[c.L==='fa'?'fa':'en'],h=hr(),o={h:c.name,l:(c.left||[])[0]||''}
  let msg,big=false
  if(c.goal){msg=pick(m.goal);big=true}
  else if(m.streak[c.streak]&&!c.min){msg=m.streak[c.streak];big=c.streak>=7}
  else if(c.upgrade)msg=pick(m.up)
  else if(c.min)msg=pick(m.min)
  else if(c.comeback)msg=pick(m.comeback)
  else if(c.total>1&&c.done===c.total){msg=pick(m.all);big=true}
  else if(c.total===1&&c.done===1&&Math.random()<.6){msg=pick(m.all);big=true}
  else if(c.done<=1)msg=pick(h<7?m.early:h>=22?m.night:m.first)
  else if(c.total-c.done===1&&(c.left||[]).length)msg=pick(m.left1)
  else msg=pick(m.more)
  if(c.token)msg+=' · '+m.token[0]
  return{msg:fill(msg,o),big}
}

/* ============================== the companion ============================== */
const P={
 fa:{
  new:['سلام، من {p} هستم. هر وقت آماده بودی، اولین عادتت رو بساز؛ من همین‌جام 🌱','شروع‌های کوچیک بهترین شروع‌ان. یه عادتِ خیلی ساده انتخاب کن، مثلاً دو دقیقه 🌿','لازم نیست همه‌چیز آماده باشه. یه عادت، یه تیک، و راه افتادیم ✨'],
  morning:['صبح بخیر ☀️ امروز فقط یه قدم کوچیک لازمه. از «{h}» شروع کنیم؟','یه صبح تازه! دوست داری اول کدوم رو بزنی؟','روز هنوز دست‌نخورده‌ست و همه‌چیز ممکنه 🌤️','یه لیوان آب، یه نفس عمیق، بعد یه تیک؟ 🌿','صبح‌ها شروع کردن آسون‌تره. «{h}» منتظرته'],
  day:['وسط روزی؛ یه تیک کوچیک الان حالت رو بهتر میکنه ✨','هنوز کلی وقت داری. «{h}» رو برداریم؟','یه استراحت ده‌دقیقه‌ای از کار؟ شاید بشه یه قدم برای «{h}» 🌿','نیاز نیست عالی باشه، فقط شروع بشه','من اینجام و حواسم به امروزت هست 🤍'],
  evening:['عصر بخیر 🌆 هنوز میشه امروز رو یه جور قشنگ بست','«{h}» هنوز مونده؛ ولی با یه قدم کوچیک هم امروز حساب میشه','هیچ فشاری نیست. اگه حال نداری، نسخه‌ی کوچیک هم کافیه','یه تیک کوچیک الان، شب رو سبک‌تر میکنه 🌙','امروز چطور بود؟ یه چیزش رو ثبت کنیم؟'],
  sleepy:['دیروقته… اگه هنوز نزدی، یه قدم خیلی کوچیک و بعد استراحت 😴','بدن و ذهنت امروز زحمت کشیدن. اگه توان داری یه تیک، وگرنه فردا هم هست 🌙','شب بخیر ☁️ فردا دوباره از اول، بدون هیچ قضاوتی','خسته‌ای؟ استراحت هم بخشی از مسیره'],
  partial:['یکی انجام شد؛ ریتم گرفتی. «{h}» هم نوبتش میشه 💪','داری خوب پیش میری. هر تیک یه رأیه به آدمی که میخوای بشی','مونده: {left}','همین حالا هم از دیروزت جلوتری ✨'],
  last1:['فقط «{h}» مونده. تقریباً تمومه 🎯','یه قدم تا کامل شدن امروز: «{h}»'],
  cheer:['امروز کامل شد. به خودت افتخار کن 🎉','بی‌نقص بود. بهت افتخار میکنم 🥹','همه رو زدی! حالا یه استراحت حسابی 🙌','امروزت رو بردی. فردا هم من اینجام ✨'],
  rest:['امروز استراحتی؛ استریکت سالمه. فردا دوباره 🧊','استراحت هم یه جور پیشرفته. ازش لذت ببر ☁️'],
  back2:['یه روز جا موند؛ اتفاق عادیه. امروز ادامه میدیم 🌿','دیروز نشد، امروز هست. همین ساده 🤍'],
  back3:['خوش برگشتی 🤍 چند روز نبودی و هیچ مشکلی نیست. یه قدم کوچیک و راه می‌افتیم','برگشتن مهم‌تر از نرفتنه. بیا آروم شروع کنیم 🌱'],
  back7:['دلم برات تنگ شده بود 🤍 هیچ‌چیز از دست نرفته؛ هر تیک از اول معنی داره','سلام غریبه‌ی عزیز 😊 بیا با یه قدم خیلی کوچیک شروع کنیم'],
  minHint:['حال و حوصله نداری؟ «{m}» هم حساب میشه و استریک نمیپره ⚡','اگه امروز سخته، فقط «{m}»؛ همین کافیه ⚡','کوچیک شروع کن: «{m}». بعدش اگه حال داشتی، بیشتر 🌱'],
  fri:['جمعه‌ست؛ آروم و بدون عجله. یه قدم کوچیک هم عالیه ☕','روز تعطیله؛ اگه دلت خواست یه تیک، اگه نه هم استراحت 🌤️'],
  sat:['شنبه، شروع یه هفته‌ی تازه. اول کدوم رو بزنیم؟ 🗓️'],
  streak:['{n} روز پشت‌سر هم «{h}»! دارم باهات افتخار میکنم 🔥','استریک «{h}» به {n} رسید. این استمرار کم‌چیزی نیست','روز {n}ام «{h}»؛ داره بخشی از روزمرگی خوب تو میشه 🌱','{n} روزه که ول نکردی. من نگهبان استریکتم 🛡️'],
  rank:['عنوان فعلی تو: {t}','تو الان «{t}» هستی. بد نیست، نه؟ 😉'],
  why:['یادته چرا شروع کردی؟ «{w}»','یه یادآوری از خودت به خودت: «{w}»'],
  poke:['هی! قلقلکم میدی؟ 😄','من همیشه کنارتم 🤍','یه نفس عمیق، شونه‌ها پایین، یه قدم کوچیک 🌿','میدونستی؟ طبق یه پژوهش دانشگاه لندن، خودکار شدن یه عادت بین ۱۸ تا ۲۵۴ روز طول کشید (میانه‌ش ۶۶ روز). عجله‌ای نیست 📚','کارهای خیلی کوچیک شروع رو آسون میکنن؛ دو دقیقه هم حساب میشه ⏱️','هر تیک یه رأیه به آدمی که میخوای بشی 🗳️','پیشرفت همیشه خطی نیست. یه روز بد، مسیر رو پاک نمیکنه','شونه‌هات رو شل کن 😌','تو داری از دیروزت بهتر میشی، نه از بقیه','خودت رو مثل یه دوست خوب تشویق کن 🤝','امروز فقط یه کار رو خوب انجام بده؛ بقیه‌ش میاد','قدم‌های کوچیک، مسیرهای بلند 🛤️','آب خوردی؟ 💧 (نه که قضاوتت کنم)','هورا! 🎈'],
 },
 en:{
  new:['Hi, I am {p}. Create your first habit whenever you are ready; I am right here 🌱','Small starts are the best starts. Pick one very easy habit, maybe two minutes 🌿','Nothing needs to be perfect. One habit, one tick, and we are off ✨'],
  morning:['Good morning ☀️ One small step is all today needs. Shall we start with "{h}"?','A fresh morning! Which one do you feel like ticking first?','The day is untouched and anything is possible 🌤️','A glass of water, a deep breath, then a tick? 🌿','Starting is easier in the morning. "{h}" is waiting'],
  day:['Midday; a small tick now will lift your mood ✨','You still have plenty of time. Shall we take "{h}"?','A ten-minute break? Maybe one step for "{h}" 🌿','It does not need to be great, just started','I am here, keeping an eye on your day 🤍'],
  evening:['Good evening 🌆 You can still close today nicely','"{h}" is still open, but one small step counts today','No pressure. If you are low on energy, the small version is enough','One small tick now makes the night lighter 🌙','How was today? Shall we log one thing?'],
  sleepy:['It is late... if you have not yet, one very small step, then rest 😴','You worked hard today. One tick if you have the strength, otherwise tomorrow is there too 🌙','Good night ☁️ Tomorrow we start fresh, no judgment','Tired? Rest is part of the path too'],
  partial:['One done; you found a rhythm. "{h}" will get its turn 💪','You are doing well. Every tick is a vote for who you want to become','Left: {left}','You are already ahead of yesterday ✨'],
  last1:['Only "{h}" is left. Almost there 🎯','One step from a complete day: "{h}"'],
  cheer:['Today is complete. Be proud 🎉','Flawless. I am proud of you 🥹','You got them all! Now a proper rest 🙌','You won today. I will be here tomorrow too ✨'],
  rest:['Today is a rest day; your streak is safe. Tomorrow again 🧊','Rest is a kind of progress too. Enjoy it ☁️'],
  back2:['One day slipped; completely normal. We continue today 🌿','Yesterday did not happen, today can. Simple as that 🤍'],
  back3:['Welcome back 🤍 A few days away is totally fine. One small step and we are rolling','Coming back matters more than never leaving. Let us start gently 🌱'],
  back7:['I missed you 🤍 Nothing is lost; every tick counts from scratch','Hello, dear stranger 😊 Let us start with one very small step'],
  minHint:['Not feeling it? "{m}" counts too and your streak stays ⚡','If today is hard, just "{m}"; that is enough ⚡','Start tiny: "{m}". More if you feel like it afterwards 🌱'],
  fri:['It is Friday; slow and unhurried. One small step is lovely ☕','Day off; a tick if you feel like it, rest if not 🌤️'],
  sat:['Saturday, the start of a fresh week. Which one first? 🗓️'],
  streak:['{n} days in a row on "{h}"! I am proud of you 🔥','"{h}" streak reached {n}. That consistency is no small thing','Day {n} of "{h}"; it is becoming part of your good routine 🌱','{n} days without letting go. I am the guardian of your streak 🛡️'],
  rank:['Your current rank: {t}','You are "{t}" now. Not bad, right? 😉'],
  why:['Remember why you started? "{w}"','A reminder from you to you: "{w}"'],
  poke:['Hey! That tickles 😄','I am always by your side 🤍','Deep breath, drop your shoulders, one small step 🌿','Did you know? A UCL study found habits took 18 to 254 days to become automatic (median 66). No rush 📚','Very small actions make starting easy; two minutes counts ⏱️','Every tick is a vote for who you want to become 🗳️','Progress is not always linear. One bad day does not erase the path','Relax your shoulders 😌','You are getting better than yesterday-you, not than anyone else','Cheer yourself on like a good friend would 🤝','Do just one thing well today; the rest follows','Small steps, long roads 🛤️','Did you drink water? 💧 (not judging)','Yay! 🎈'],
 }
}
export function petMood(habits){
  const t=ymd(D0()),total=habits.length,done=habits.filter(h=>h.log[t]).length,away=daysAway(habits),h=hr()
  if(!total||away==null&&!done)return'new'
  if(done===total)return'cheer'
  if(done>0)return'happy'
  if(away>=2)return'back'
  if(h<5||h>=23)return'sleepy'
  return h<12?'morning':h<18?'day':'evening'
}
/** tick>0 = the person tapped the companion, so say something light */
export function petSay(habits,lang,tick=0,o={}){
  const fa=lang==='fa',l=P[fa?'fa':'en'],mood=petMood(habits),t=ymd(D0()),h=hr()
  const left=habits.filter(x=>!x.log[t]),first=left[0],best=[...habits].sort((a,b)=>streak(b)-streak(a))[0],away=daysAway(habits)
  const sep=fa?'، ':', ',base={p:o.name||(fa?'پیمو':'Peymo'),h:first?.name||'',left:left.slice(0,2).map(x=>'«'+x.name+'»').join(sep),t:o.rank||''}
  const say=(a,x={})=>fill(pick(a),{...base,...x})
  if(tick>0){
    const wh=habits.filter(x=>x.why)
    if(wh.length&&Math.random()<.25)return say(l.why,{w:wh[Math.floor(Math.random()*wh.length)].why})
    return say(l.poke)
  }
  const wd=new Date().getDay(),minH=left.find(x=>x.min)
  if(mood==='new')return say(l.new)
  if(mood==='cheer'){if(o.rank&&Math.random()<.35)return say(l.rank);return say(l.cheer)}
  if(mood==='happy'){
    if(best&&streak(best)>=3&&Math.random()<.3)return say(l.streak,{n:streak(best),h:best.name})
    return left.length===1?say(l.last1):say(l.partial)
  }
  if(habits.every(x=>x.log[t]||x.fz?.[t]))return say(l.rest)
  if(mood==='back'){
    const wh=habits.filter(x=>x.why)
    if(wh.length&&Math.random()<.3)return say(l.why,{w:wh[Math.floor(Math.random()*wh.length)].why})
    if(minH&&Math.random()<.35)return say(l.minHint,{m:minH.min})
    return say(away>=7?l.back7:away>=3?l.back3:l.back2)
  }
  if(minH&&Math.random()<.3)return say(l.minHint,{m:minH.min})
  if(best&&streak(best)>=3&&Math.random()<.35)return say(l.streak,{n:streak(best),h:best.name})
  if(wd===5&&Math.random()<.4)return say(l.fri)
  if(wd===6&&h<14&&Math.random()<.4)return say(l.sat)
  return say(l[mood==='sleepy'?'sleepy':mood])
}
