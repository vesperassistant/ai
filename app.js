const KEY='albert-v1', $=s=>document.querySelector(s);
const key=(d=new Date())=>d.toLocaleDateString('en-CA');
const ago=n=>{const d=new Date();d.setDate(d.getDate()-n);return key(d)};
const uid=()=>Math.random().toString(36).slice(2,9);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
function demo(){
  const classes=[];
  for(let day=0;day<7;day++){
    const names=day%6?['Maths','Chemistry','English']:['Revision session','Study group'];
    names.forEach((name,i)=>classes.push({id:uid(),day,name,room:'Room '+(i+3),time:['09:00','11:30','15:00'][i],end:['10:00','12:30','16:00'][i]}));
  }
  return {name:'Vesper',food:[],tests:[],holidays:[],focus:0,water:{},exams:[{id:uid(),name:'Mock exam',date:ago(-12)}],xp:240,coins:240,classes,attended:[],eaten:[],days:[ago(1),ago(2),ago(3)],
  tasks:[{id:uid(),t:'Finish history essay plan',p:'High'},{id:uid(),t:'Revise 20 flashcards',p:'Medium'},{id:uid(),t:'Pack gym bag',p:'Low'},{id:uid(),t:'Email tutor',p:'Low',done:true,at:Date.now()-864e5}],
  gym:[{id:uid(),d:ago(2),ex:'Bench press',sets:3,reps:8,kg:50},{id:uid(),d:ago(1),ex:'Squat',sets:3,reps:6,kg:70}],
  runs:[{id:uid(),d:ago(3),km:3,min:18}],
  rewards:[{id:uid(),name:'Episode of a show',cost:100},{id:uid(),name:'Takeaway night',cost:400}]};
}
const EXTRA=[['Lie-in',150,'Rest'],['Night off revision',250,'Rest'],['Gaming hour',120,'Fun'],['Cinema trip',500,'Fun'],['New playlist session',80,'Fun'],['New running socks',600,'Kit'],['New trainers fund',2000,'Big goal']];
const KC=[450,400,420,600,400,350,550,550,500,300,250,250];
function advice(){
  const legs=S.gym.some(x=>x.d>=ago(1)&&/squat|deadlift|leg|lunge/i.test(x.ex)),runs=S.runs.filter(x=>x.d>=ago(6)&&/Run|Bleep/.test(x.kind||'Run')).length;
  if(legs)return ['Legs worked recently','Easy 20–30 min jog at talking pace, or rest. Then upper-body medicine ball throws.'];
  if(runs==0)return ['Start your running week','20–30 min steady run to build your base.'];
  if(runs==1)return ['Bleep test intervals','Warm up, then 8 × 20 m shuttle sets of 1 minute with 1 minute rest.'];
  if(runs==2)return ['Strength for the tests','Trap bar or rack pulls 4 × 4, then seated medicine ball throws 4 × 5.'];
  return ['Recover','You have run 3 or more times this week. Rest or do mobility.'];
}
function prep(){const best=Math.max(0,...S.tests.map(t=>+t.level)),a=advice();
  return `<h2>Sandhurst prep</h2><div class="card now"><b>${a[0]}</b><br>${a[1]}</div><div class="card"><b>Officer standards</b><br><small>Mid-thigh pull 76 kg, medicine ball throw 3.1 m, bleep test: aim above 8.7. Check the Army Jobs site before you apply.</small><br>Your best bleep level: <b>${best||'not logged'}</b><p>${btn('test','Log bleep test')}</p></div>`}
let S,tab='Day',filter='All',chip='All',swap=0;
try{S=JSON.parse(localStorage.getItem(KEY))}catch{}
S=Object.assign({live:null,chores:[{id:'bed',name:'Make bed'},{id:'room',name:'Tidy room'},{id:'bag',name:'Pack school bag'}],food:[],tests:[],holidays:[],exams:[],water:{},focus:0},S||demo());if(S.name=='Albert')S.name='Vesper';
if(!S.v3){for(const [name,cost,type] of EXTRA)if(!S.rewards.some(r=>r.name==name))S.rewards.push({id:uid(),name,cost,type});S.v3=1}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{toast('Storage is full or blocked. Changes are not saved.')}};
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(t.h);t.h=setTimeout(()=>t.classList.remove('show'),3000)}
function earn(n,msg){S.xp=Math.max(0,S.xp+n);S.coins+=n;if(n>0&&!S.days.includes(key()))S.days.push(key());if(msg)toast(`${msg} ${n>0?'+':''}${n} XP`)}
function streak(){let i=S.days.includes(key())?0:1,n=0;while(S.days.includes(ago(i++)))n++;return n}
const clock=()=>new Date().toTimeString().slice(0,5);
const holiday=()=>S.holidays.find(h=>h.from<=key()&&key()<=h.to);
const today=()=>holiday()?[]:S.classes.filter(c=>c.day==new Date().getDay()).sort((a,b)=>a.time.localeCompare(b.time));
const nextClass=()=>today().find(c=>c.end>clock());
const pace=r=>{const s=Math.round(r.min*60/r.km);return `${s/60|0}:${String(s%60).padStart(2,'0')}/km`};
const btn=(a,label,id='',cls='')=>`<button type="button" class="${cls}" data-a="${a}" data-id="${esc(id)}">${label}</button>`;
const del=(list,id)=>btn('del','✕',list+'|'+id);
const card=(body,cls='')=>`<div class="card row ${cls}">${body}</div>`;
const info=(a,b)=>`<div class="grow"><b>${esc(a)}</b><br><small>${esc(b)}</small></div>`;
const chips=(a,list,cur)=>`<div class="row wrap">${list.map(x=>btn(a,x,x,x==cur?'on':'')).join('')}</div>`;
function insights(){
  const out=[],since=list=>{if(!list.length)return null;const last=list.map(x=>x.d).sort().pop();return Math.round((new Date(key())-new Date(last))/864e5)};
  for(const [n,l] of [['cardio session',S.runs],['gym session',S.gym]]){const d=since(l);if(d===null)out.push(`Log your first ${n}.`);else if(d>=3)out.push(`You haven't logged a ${n} in ${d} days.`)}
  const hrs=S.tasks.filter(t=>t.at).map(t=>new Date(t.at).getHours());
  if(hrs.length>2){const h=hrs.sort((a,b)=>hrs.filter(x=>x==b).length-hrs.filter(x=>x==a).length)[0];out.push(`You finish most tasks around ${h}:00.`)}
  const hi=S.tasks.filter(t=>!t.done&&t.p=='High').length;if(hi)out.push(`${hi} high-priority task${hi>1?'s':''} waiting.`);
  return out.length?out:['You are on track. Keep going.'];
}
const MEALS={Breakfast:[['Greek yoghurt, oats and berries','PQB'],['Eggs on wholemeal toast','PQB'],['Peanut butter banana porridge','QB']],Lunch:[['Chicken and rice bowl','P'],['Tuna bean salad','PQB'],['Lentil soup and bread','B']],Dinner:[['Salmon, potatoes and greens','P'],['Turkey chilli','PB'],['Veg fried rice with egg','QB']],Snack:[['Chocolate milk and a banana','QB'],['Cottage cheese on crackers','PQB'],['Protein shake and fruit','PQ']]};
function meal(){
  const h=new Date().getHours(),trained=[...S.gym,...S.runs].some(x=>x.d==key());
  const slot=h<11?'Breakfast':h<15?'Lunch':trained&&h<18?'Snack':h<22?'Dinner':'Snack';
  const list=MEALS[slot].filter(m=>chip=='All'||m[1].includes({'High protein':'P','Quick 15-min':'Q','Budget-friendly':'B'}[chip]));
  return {slot,name:list.length?list[swap%list.length][0]:null,trained};
}
const mmss=ms=>{const s=Math.ceil(ms/1000);return `${s/60|0}:${String(s%60).padStart(2,'0')}`};
function extras(){const w=S.water[key()]||0;
  return `<h2>Focus and water</h2>`+card(`<div class="grow"><b id="timer">${S.focus?mmss(Math.max(0,S.focus-Date.now())):'25:00'}</b><br><small>focus session, +20 XP</small></div>`+btn('focus',S.focus?'Stop':'Start','',S.focus?'':'main'))+card(info(w+' of 8 glasses','water today')+btn('water','−','-1')+btn('water','+','1'))
  +`<h2>Countdowns</h2>`+[...S.exams].sort((a,b)=>a.date.localeCompare(b.date)).map(x=>{const n=Math.round((new Date(x.date)-new Date(key()))/864e5);return card(info(x.name,n>0?`${n} day${n>1?'s':''} to go`:n?'Passed':'Today')+del('exams',x.id))}).join('')+`<p class="row">${btn('exam','Add exam or deadline')}</p>`}
function tick(){if(!S.focus)return;const left=S.focus-Date.now();if(left<=0){S.focus=0;earn(20,'Focus session done.');update();return}const el=$('#timer');if(el)el.textContent=mmss(left)}
const VIEWS={
Day(){const h=new Date().getHours(),list=today(),nx=nextClass();
  return `<div class="row"><h1 class="grow">Good ${h<12?'morning':h<18?'afternoon':'evening'}. ${esc(S.name)} here.</h1>${btn('tab','⚙','Settings')}</div>
  <p class="mute">${new Date().toLocaleDateString([],{weekday:'long',day:'numeric',month:'long'})}, ${clock()}</p>
  <div class="card row"><div class="grow"><b>${list.filter(c=>!c.free&&c.end>clock()).length}</b><br><small>classes left</small></div><div class="grow"><b>${S.tasks.filter(t=>!t.done).length}</b><br><small>tasks left</small></div><div class="grow"><b>🔥 ${streak()}</b><br><small>day streak</small></div></div>
  ${level()}${extras()}<h2>Today's classes</h2>${list.map(c=>{const went=S.attended.includes(c.id+'|'+key());return card(info(label(c),`${c.time}–${c.end}, ${c.room}${nx==c?(c.time<=clock()?' (now)':' (next)'):''}`)+(c.time<=clock()?btn('attend',went?'✓':c.free?'Studied':'Attended',c.id,went?'on':''):'')+btn('class','✎',c.id)+del('classes',c.id),nx==c?'now':'')}).join('')||`<p class="mute">${holiday()?esc(holiday().name)+': no classes.':'No classes today.'}</p>`}
  <p class="row">${btn('tab','Edit timetable and holidays','Timetable')}</p><h2>${esc(S.name)} noticed</h2>${insights().map(x=>card(esc(x))).join('')}`},
Tasks(){const list=S.tasks.filter(t=>filter=='All'||(filter=='Done')==!!t.done);
  return `<h1>Tasks</h1><form id="quick" class="row wrap" style="margin:12px 0"><input name="t" required placeholder="New task" class="grow"><select name="p" aria-label="Priority"><option>High<option selected>Medium<option>Low</select><button class="main">Add</button></form>${chips('filter',['All','Pending','Done'],filter)}
  ${list.map(t=>card(btn('check',t.done?'✓':'○',t.id,t.done?'on':'')+info(t.t,t.p+' priority')+del('tasks',t.id),t.done?'done':'')).join('')||'<p class="card">Nothing here. Add a task above.</p>'}`},
Fitness(){const wk=x=>x.d>=ago(6),r=S.runs.filter(wk),km=r.reduce((a,x)=>a+x.km,0),min=r.reduce((a,x)=>a+x.min,0),g=S.gym.filter(wk);
  return `<h1>Fitness</h1>${prep()}<div class="card"><b>Last 7 days</b><br>${g.length} gym entries, ${Math.round(g.reduce((a,x)=>a+x.sets*x.reps*x.kg,0))} kg lifted<br>${km.toFixed(1)} km run${km?', average '+pace({km,min}):''}</div>
  <p class="row" style="margin-top:12px">${btn('gym','Log gym','','main')}${btn('run','Log run','','main')}</p>
  <h2>Gym</h2>${[...S.gym].reverse().map(x=>card(info(x.ex,`${x.sets} × ${x.reps} at ${x.kg} kg, ${x.d}`)+del('gym',x.id))).join('')}
  <h2>Runs</h2>${[...S.runs].reverse().map(x=>card(info(x.km+' km in '+x.min.toFixed(1)+' min',pace(x)+', '+x.d)+del('runs',x.id))).join('')}`},
Meals(){const m=meal(),ate=S.food.filter(e=>e.d==key()),total=ate.reduce((a,x)=>a+x.kcal,0),h=new Date().getHours();
  const tip=m.trained?'You trained today: have protein and carbs, such as rice, potatoes or oats.':S.runs.some(x=>x.d==ago(1))?'You ran yesterday: refuel with carbs and protein.':'Build each meal around protein, carbs and fruit or veg.';
  return `<h1>Food</h1><div class="card"><b>${total} kcal</b> logged today<br><small>Training needs fuel, so don't skip meals.${h>=15&&ate.length<2?' Remember to log lunch, and eat it if you missed it.':''}</small></div>
  <p class="row" style="margin:10px 0">${btn('food','Log food','','main')}</p>${ate.map(e=>card(info(e.name,e.kcal+' kcal')+del('food',e.id))).join('')}
  <h2>${m.slot} ideas</h2><p class="mute">${tip}</p>${chips('chip',['All','High protein','Quick 15-min','Budget-friendly'],chip)}
  <div class="card now"><h2 style="margin:0 0 12px">${m.name||'No match. Try another filter.'}</h2><div class="row">${btn('swap','Swap')}${m.name?btn('eat','Mark as eaten',m.name,'main'):''}</div></div><p class="mute">Calories for ideas are rough estimates.</p>`},
Rewards(){return `<h1>Rewards</h1>${level()}<p class="card"><b>${S.coins}</b> points to spend</p>${S.rewards.map(r=>card(info(r.name,(r.type||'Treat')+', '+r.cost+' points')+btn('redeem','Redeem',r.id)+del('rewards',r.id))).join('')}<p class="row">${btn('reward','Add reward')}</p>${badges()}`},
Settings(){return `<h1>Settings</h1><div class="card row wrap">${btn('rename','Rename assistant')}${btn('export','Export backup')}${btn('import','Import backup')}${btn('reset','Reset demo data')}</div>`}
,
Timetable(){const names=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  return `<div class="row"><h1 class="grow">Timetable</h1>${btn('tab','Done','Day','main')}</div><h2>Half terms and holidays</h2>${[...S.holidays].sort((a,b)=>a.from.localeCompare(b.from)).map(h=>card(info(h.name,h.from+' to '+h.to)+del('holidays',h.id))).join('')}<p class="row">${btn('holiday','Add holiday')}</p>`
  +[1,2,3,4,5,6,0].map(n=>`<h2>${names[n]}</h2>`+S.classes.filter(c=>c.day==n).sort((a,b)=>a.time.localeCompare(b.time)).map(c=>card(info(label(c),`${c.time}–${c.end}, ${c.room}`)+btn('class','✎',c.id)+del('classes',c.id))).join('')+`<p class="row">${btn('class','Add to '+names[n],'new'+n)}</p>`).join('')+`<p class="row">${btn('clear','Remove all classes')}</p>`}
};
const level=()=>`<div class="card"><b>Level ${(S.xp/100|0)+1}</b> <small>${S.xp%100}/100 XP</small><div class="bar"><i style="width:${S.xp%100}%"></i></div></div>`;
function render(){document.title=S.name;$('#view').innerHTML=VIEWS[tab]();$('#nav').innerHTML=Object.keys(VIEWS).slice(0,5).map(v=>btn('tab',v,v,v==tab?'on':'')).join('')}
const update=()=>{save();render()};
function ask(title,fields,done){
  const d=$('#dlg');
  d.innerHTML=`<form><h2 style="margin:0">${title}</h2>${fields.map(([k,l,type,v])=>type=='sel'?`<label>${l}<select name="${k}">${v.map(o=>`<option>${o}`).join('')}</select></label>`:`<label>${l}<input name="${k}" type="${type=='opt'?'text':type}" value="${esc(v)}" ${type=='opt'?'':'required'} ${type=='number'?'min="0" step="any"':''}></label>`).join('')}<div class="row"><button class="main">Save</button><button type="button">Cancel</button></div></form>`;
  d.querySelector('[type=button]').onclick=()=>d.close();
  d.querySelector('form').onsubmit=e=>{e.preventDefault();done(Object.fromEntries(new FormData(e.target)));d.close();update()};
  d.showModal();
}
const addTask=(t,p='Medium')=>S.tasks.unshift({id:uid(),t,p});
function finish(t){t.done=!t.done;t.at=t.done?Date.now():null;earn(t.done?10:-10,t.done?'Task done.':'Task reopened.')}
const addGym=(ex,sets,reps,kg)=>{S.gym.push({id:uid(),d:key(),ex,sets:+sets,reps:+reps,kg:+kg});earn(30,'Workout logged.')};
const addRun=(km,min)=>{S.runs.push({id:uid(),d:key(),km:+km,min:+min});earn(40,'Run logged.')};
const startFocus=()=>S.focus=Date.now()+15e5;
const ACT={
  test:()=>ask('Bleep test',[['level','Level reached (e.g. 8.7)','number']],v=>{S.tests.push({id:uid(),d:key(),level:+v.level});earn(40,'Test logged.')}),
  food:()=>ask('Log food',[['name','Food or drink','text'],['kcal','Calories (check the label)','number']],v=>S.food.push({id:uid(),d:key(),name:v.name,kcal:Math.round(v.kcal)})),
  holiday:()=>ask('Half term or holiday',[['name','Name','text','Half term'],['from','First day','date'],['to','Last day','date']],v=>{if(v.to<v.from)[v.from,v.to]=[v.to,v.from];S.holidays.push({id:uid(),...v})}),
  clear:()=>{if(confirm('Remove every class?'))S.classes=[]},
  focus:()=>S.focus?S.focus=0:startFocus(),water:n=>S.water[key()]=Math.max(0,(S.water[key()]||0)+ +n),
  exam:()=>ask('Exam or deadline',[['name','Name','text'],['date','Date','date']],v=>S.exams.push({id:uid(),...v})),
  tab:id=>{tab=id;scrollTo(0,0)},filter:id=>filter=id,chip:id=>{chip=id;swap=0},swap:()=>swap++,
  check:id=>finish(S.tasks.find(t=>t.id==id)),
  attend:id=>{const k=id+'|'+key(),i=S.attended.indexOf(k);if(i<0){S.attended.push(k);earn(15,'Class attended.')}else{S.attended.splice(i,1);earn(-15,'Attendance removed.')}},
  eat:name=>{S.food.push({id:uid(),d:key(),name,kcal:KC[Object.values(MEALS).flat().findIndex(m=>m[0]==name)]||0});swap++;toast('Marked as eaten.')},
  del:v=>{const [l,id]=v.split('|');if(!confirm('Delete this?'))return;S[l]=S[l].filter(x=>x.id!=id);if(l=='gym')earn(-30);if(l=='runs')earn(-40)},
  redeem:id=>{const r=S.rewards.find(x=>x.id==id);if(S.coins<r.cost)return toast(`You need ${r.cost-S.coins} more points.`);if(confirm('Redeem '+r.name+'?')){S.coins-=r.cost;toast('Enjoy: '+r.name)}},
  class:id=>{const c=S.classes.find(x=>x.id==id)||{day:id.startsWith('new')?+id.slice(3):new Date().getDay()};ask('Class',[['name','Name','text',c.name],['room','Room','text',c.room],['time','Starts','time',c.time],['end','Ends','time',c.end]],v=>{v.day=c.day;c.id?Object.assign(c,v):S.classes.push({id:uid(),...v})})},
  gym:()=>ask('Gym session',[['ex','Exercise','text'],['sets','Sets','number'],['reps','Reps','number'],['kg','Weight (kg)','number']],v=>addGym(v.ex,v.sets,v.reps,v.kg)),
  run:()=>ask('Run',[['km','Distance (km)','number'],['min','Time (minutes)','number']],v=>addRun(v.km,v.min)),
  reward:()=>ask('New reward',[['name','Reward','text'],['cost','Cost in points','number'],['type','Type (Treat, Rest, Fun, Kit)','text','Treat']],v=>S.rewards.push({id:uid(),name:v.name,cost:Math.round(v.cost),type:v.type})),
  rename:()=>ask('Assistant name',[['name','Name','text',S.name]],v=>S.name=v.name),
  export:()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download=`albert-backup-${key()}.json`;a.click()},
  import:()=>$('#file').click(),
  reset:()=>{if(confirm('Replace all your data with demo data?'))S=demo()}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;ACT[b.dataset.a](b.dataset.id);update()});
function command(q){
  let m;const s=q.trim();
  if(m=s.match(/^add task (.+?)(?: !(high|medium|low))?$/i)){const p=m[2]?m[2][0].toUpperCase()+m[2].slice(1).toLowerCase():'Medium';addTask(m[1],p);return 'Task added.'}
  if(m=s.match(/^(?:done|complete) (.+)$/i)){const t=S.tasks.find(t=>!t.done&&t.t.toLowerCase().includes(m[1].toLowerCase()));if(!t)return 'No matching open task.';finish(t);return}
  if(m=s.match(/^log ([\d.]+) ?km(?: run)?(?: in)? (\d+(?::[0-5]\d|\.\d+)?) ?(?:min)?s?$/i)){const [a,b=0]=m[2].split(':'),min=+a+b/60;if(!(+m[1]>0&&min>0))return 'Distance and time must be above zero.';addRun(m[1],min);return}
  if(m=s.match(/^log (.+?) (\d+) ?x ?(\d+)(?: ([\d.]+) ?kg)?$/i)){addGym(m[1],m[2],m[3],+m[4]||0);return}
  if(/^(start )?focus$/i.test(s)){startFocus();tab='Day';return 'Focus started.'}
  if(/^(log )?water$/i.test(s)){ACT.water(1);return 'Glass of water logged.'}
  if(/next class/i.test(s)){const c=nextClass();return c?`${c.name} at ${c.time}, ${c.room}.`:'No more classes today.'}
  if(/tasks/i.test(s)){tab='Tasks';return 'Here are your tasks.'}
  return 'Try: add task essay !high, done essay, log 3km run 18min, log bench 3x8 60kg, next class?, focus, water.';
}
document.addEventListener('submit',e=>{
  if(e.target.id=='cmd'){e.preventDefault();const r=command($('#q').value);$('#q').value='';update();if(r)toast(r)}
  if(e.target.id=='quick'){e.preventDefault();const f=e.target.elements;addTask(f.t.value,f.p.value);update()}
});
$('#file').onchange=async e=>{
  try{const d={food:[],tests:[],holidays:[],exams:[],water:{},focus:0,...JSON.parse(await e.target.files[0].text())},base=demo();if(d.timetable){S.classes=d.classes;update();toast('Timetable added.');e.target.value='';return}
    if(Object.keys(base).some(k=>Array.isArray(base[k])&&!Array.isArray(d[k]))||!isFinite(d.xp)||!isFinite(d.coins))throw 0;
    if(confirm('Replace current data with this backup?')){S=d;update()}
  }catch{toast('That file is not an Vesper backup.')}
  e.target.value='';
};
setInterval(()=>{if(tab=='Day'&&!$('#dlg').open)render()},30000);
const N={T:'Tutorial',M:'Maths',F:'Further Maths',P:'Physics',C:'Chemistry'};
const STUDY={Maths:'exam questions on your weakest topic','Further Maths':'redo the latest problem set',Physics:'flashcards and 3 calculations',Chemistry:'past-paper questions, then mark them'};
const study=c=>{if(c.study)return c.study;const n=S.classes.filter(x=>x.day==c.day&&x.time>c.time&&STUDY[x.name]).sort((a,b)=>a.time.localeCompare(b.time))[0]?.name||'Maths';return `${n}: ${STUDY[n]}`};
const label=c=>c.free?'Free, '+study(c):c.name;
VIEWS.Tasks=(old=>()=>old()+`<h2>Daily chores</h2>${S.chores.map(c=>{const d=c.done==key();return card(btn('chore',d?'✓':'○',c.id,d?'on':'')+info(c.name,'resets every day')+del('chores',c.id),d?'done':'')}).join('')}<p class="row">${btn('addchore','Add chore')}</p>`)(VIEWS.Tasks);
const PLAN={'Upper A':['Bench press','Barbell row','Overhead press','Pull-up'],Legs:['Squat','Romanian deadlift','Leg press','Calf raise'],'Upper B':['Incline press','Lat pulldown','Lateral raise','Curl'],Other:[]};
const sets=x=>x.log?x.log.map(s=>s[0]+'×'+s[1]).join(', '):`${x.sets} sets of ${x.reps} at ${x.kg}`;
const last=n=>{const x=S.gym.filter(g=>g.ex==n).pop();return x?'Last: '+sets(x):'No history yet'};
const speed=x=>!x.km?'':/Run|Walk/.test(x.kind||'Run')?', '+pace(x):`, ${(x.km*60/x.min).toFixed(1)} km/h`;
VIEWS.Fitness=()=>{const wk=x=>x.d>=ago(6),r=S.runs.filter(wk),g=S.gym.filter(wk),L=S.live,groups={};
  S.gym.forEach(x=>(groups[x.sid||x.id]??=[]).push(x));
  return `<h1>Fitness</h1><div class="card"><b>Last 7 days</b><br>${Math.round(g.reduce((a,x)=>a+(x.log?x.log.reduce((t,s)=>t+s[0]*s[1],0):x.sets*x.reps*x.kg),0))} kg lifted<br>${r.reduce((a,x)=>a+x.km,0).toFixed(1)} km, ${Math.round(r.reduce((a,x)=>a+x.min,0))} min cardio</div>`+
  (L?`<h2>${L.name} in progress</h2>${L.ex.map((e,i)=>card(info(e.name,(e.sets.map(s=>s[0]+'×'+s[1]).join(', ')||'No sets yet')+'. '+last(e.name))+btn('set','+ Set',i,'main'))).join('')}<p class="row wrap">${btn('addex','Add exercise')}${btn('finish','Finish','','main')}${btn('discard','Discard')}</p>`
  :`<h2>Start a workout</h2>${chips('start',Object.keys(PLAN))}`)+
  `<p class="row" style="margin-top:12px">${btn('run','Log cardio','','main')}</p>${prep()}<h2>Workouts</h2>${Object.entries(groups).reverse().map(([id,a])=>card(info((a[0].session||a[0].ex)+', '+a[0].d,a.map(x=>x.ex+' '+sets(x)).join('; '))+del('gym',id))).join('')}<h2>Cardio</h2>${[...S.runs].reverse().map(x=>card(info(`${x.kind||'Run'}: ${x.km?x.km+' km, ':''}${Math.round(x.min)} min`,x.d+speed(x))+del('runs',x.id))).join('')}`};
const slotNow=()=>{const h=new Date().getHours();return h<11?'Breakfast':h<15?'Lunch':h>=17&&h<22?'Dinner':'Snack'};
const FOODS={Banana:[105,1,27,0],Egg:[70,6,0,5],'Toast slice':[95,4,17,1],'Porridge bowl':[300,11,45,7],'Chicken breast 150 g':[240,45,0,5],'Cooked rice 180 g':[235,5,51,1],'Cooked pasta 200 g':[310,11,62,2],'Milk 250 ml':[125,9,12,5],'Greek yoghurt 150 g':[140,15,6,6],'Protein shake':[120,24,3,2]};
const logFood=f=>S.food.push({id:uid(),d:key(),slot:slotNow(),name:f.name,kcal:Math.round(f.kcal),p:+f.p||0,c:+f.c||0,f:+f.f||0});
const foodForm=(v={})=>ask('Check and save',[['name','Food','text',v.name],['kcal','Calories','number',v.kcal],['p','Protein (g)','number',v.p??0],['c','Carbs (g)','number',v.c??0],['f','Fat (g)','number',v.f??0]],logFood);
VIEWS.Meals=()=>{const m=meal(),ate=S.food.filter(e=>e.d==key()),sum=k=>Math.round(ate.reduce((a,x)=>a+(x[k]||0),0)),recent=[...new Set(S.food.map(x=>x.name).reverse())].slice(0,4);
  return `<h1>Food</h1><div class="card"><b>${sum('kcal')} kcal</b><br>Protein ${sum('p')} g, carbs ${sum('c')} g, fat ${sum('f')} g<br><small>Training needs fuel, so don't skip meals.</small></div>
  <p class="row wrap" style="margin:10px 0">${btn('photo','📷 Photo','','main')}${btn('quickfood','Quick add')}${btn('food','Enter manually')}</p>${recent.length?'<p class="mute">Log again</p>'+chips('again',recent.map(esc)):''}
  ${['Breakfast','Lunch','Dinner','Snack'].map(s=>{const l=ate.filter(x=>(x.slot||'Snack')==s);return l.length?`<h2>${s}</h2>`+l.map(e=>card(info(e.name,`${e.kcal} kcal, P ${e.p||0} C ${e.c||0} F ${e.f||0}`)+del('food',e.id))).join(''):''}).join('')}
  <h2>${m.slot} idea</h2>${chips('chip',['All','High protein','Quick 15-min','Budget-friendly'],chip)}<div class="card now"><b>${m.name||'No match. Try another filter.'}</b><div class="row">${btn('swap','Swap')}${m.name?btn('eat','Log it',m.name,'main'):''}</div></div>`};
let sampler;window.claude?.use?.('sample').then(x=>sampler=x);
function photo(){
  if(!sampler)return toast('Photo analysis only works in the Claude version.');
  const i=document.createElement('input');i.type='file';i.accept='image/*';
  i.onchange=async()=>{try{toast('Analysing photo…');const bm=await createImageBitmap(i.files[0]),k=Math.min(1,1024/Math.max(bm.width,bm.height)),cv=document.createElement('canvas');cv.width=bm.width*k;cv.height=bm.height*k;cv.getContext('2d').drawImage(bm,0,0,cv.width,cv.height);
    const img=await new Promise(r=>cv.toBlob(r,'image/jpeg',.8));
    const v=await sampler.json('Estimate the food in this photo for the whole portion shown. Reply only with JSON {"name":string,"kcal":number,"p":number,"c":number,"f":number}; p, c, f are grams. If there is no food, use an empty name.',{images:[img]});
    v.name?foodForm(v):toast('No food found. Try a clearer photo.')}catch{toast('Could not analyse that. Enter it manually.')}};
  i.click();
}
const KINDS=['Run','Cycle','Row','Swim','Walk','Skipping','Bleep intervals'];
const oldDel=ACT.del,oldClass=ACT.class;
Object.assign(ACT,{
  chore:id=>{const c=S.chores.find(x=>x.id==id),d=c.done==key();c.done=d?'':key();earn(d?-5:5,'Chore.')},
  addchore:()=>ask('New chore',[['name','Chore','text']],v=>S.chores.push({id:uid(),name:v.name})),
  start:n=>{const prev=S.gym.filter(x=>x.session==n).pop(),names=prev?S.gym.filter(x=>x.sid==prev.sid).map(x=>x.ex):PLAN[n];S.live={name:n,ex:names.map(name=>({name,sets:[]}))}},
  set:i=>{const e=S.live.ex[i],s=e.sets.at(-1)||S.gym.filter(g=>g.ex==e.name).pop()?.log?.[0]||[];ask(esc(e.name),[['kg','Weight (kg, 0 for bodyweight)','number',s[0]],['reps','Reps','number',s[1]]],v=>e.sets.push([+v.kg,+v.reps]))},
  addex:()=>ask('Add exercise',[['name','Exercise','text']],v=>S.live.ex.push({name:v.name,sets:[]})),
  finish:()=>{const done=S.live.ex.filter(e=>e.sets.length),sid=uid();if(!done.length)return toast('Add at least one set first.');done.forEach(e=>S.gym.push({id:uid(),sid,d:key(),session:S.live.name,ex:e.name,sets:e.sets.length,reps:e.sets[0][1],kg:Math.max(...e.sets.map(s=>s[0])),log:e.sets}));S.live=null;earn(30,'Workout saved.')},
  discard:()=>{if(confirm('Discard this workout?'))S.live=null},
  del:v=>{const [l,id]=v.split('|');if(l!='gym')return oldDel(v);if(!confirm('Delete this workout?'))return;S.gym=S.gym.filter(x=>(x.sid||x.id)!=id);earn(-30)},
  run:()=>ask('Cardio',[['kind','Type','sel',KINDS],['km','Distance in km (0 if none)','number',0],['min','Time (minutes)','number']],v=>{if(+v.min>0){S.runs.push({id:uid(),d:key(),kind:v.kind,km:+v.km,min:+v.min});earn(40,'Cardio logged.')}}),
  food:()=>foodForm(),photo,
  quickfood:()=>ask('Quick add',[['name','Food','sel',Object.keys(FOODS)],['n','Servings','number',1]],v=>{const [kcal,p,c,f]=FOODS[v.name].map(x=>x*v.n);logFood({name:v.name,kcal,p,c,f})}),
  again:n=>{const x=S.food.filter(e=>esc(e.name)==n).pop();logFood(x)},
  eat:name=>foodForm({name,kcal:KC[Object.values(MEALS).flat().findIndex(m=>m[0]==name)]}),
  class:id=>{const c=S.classes.find(x=>x.id==id);if(!c?.free)return oldClass(id);ask('Free period',[['study','What to study (blank for a suggestion)','opt',c.study]],v=>c.study=v.study)}
});
const QUOTES=['Start before you feel ready.','One focused hour beats three distracted ones.','Do the hard thing first.','Small reps, every week, add up.','Your standard is what you do when tired.','Finish this task, then pick the next.','Put the phone down and begin.','Rest well so you can work well.','Turn up, especially on ordinary days.','Lead yourself first.','Progress counts, even when it is slow.','Serve to lead.','Make the next ten minutes count.','Prepared beats lucky.'];
const MUSCLES=[['Chest',/bench|press.?up|push.?up|chest|fly|dip|incline/i,/overhead|leg/i],['Front delts',/overhead|shoulder press|bench|incline|front raise/i],['Side delts',/lateral raise|side raise|overhead|shoulder press|upright/i],['Rear delts',/rear|face pull|reverse fly|\brow/i],['Traps',/shrug|face pull|deadlift|\brow|mid.?thigh|rack pull|upright/i,/romanian/i],['Lats',/pull.?up|chin.?up|pulldown|\brow/i,/upright/i],['Biceps',/curl|chin.?up|pull.?up|pulldown|\brow/i,/leg|ham|upright/i],['Triceps',/tricep|pushdown|dip|skull|bench|overhead|incline|shoulder press|press.?up|push.?up/i],['Forearms',/wrist|farmer|hammer|deadlift|curl/i,/leg|ham/i],['Abs',/crunch|sit.?up|plank|leg raise|ab /i],['Obliques',/twist|side plank|woodchop|side bend/i],['Lower back',/deadlift|back ext|good morning|rack pull/i],['Glutes',/squat|deadlift|hip thrust|lunge|leg press|rack pull/i],['Quads',/squat|leg press|leg ext|lunge|mid.?thigh/i],['Hamstrings',/romanian|leg curl|ham|deadlift|good morning/i],['Calves',/calf|calves/i]];
const heartMin=()=>S.runs.filter(x=>x.d>=ago(6)).reduce((a,x)=>a+x.min,0);
const worked=([,re,not])=>Math.min(1,S.gym.filter(x=>x.d>=ago(6)&&re.test(x.ex)&&!not?.test(x.ex)).reduce((a,x)=>a+x.sets,0)/8);
const heat=f=>`hsl(${Math.round(f*120)} 75% 46%)`;
function bodyMap(){
  const val=Object.fromEntries(MUSCLES.map(m=>[m[0],worked(m)]));val.Heart=Math.min(1,heartMin()/150);
  const back=S.side=='back';
  const outline='M0 52H11L13 68C25 76 38 78 50 82C66 86 72 100 70 118C76 135 80 150 80 165C88 190 94 210 98 238C108 248 110 262 104 270C96 268 90 255 86 242C76 222 66 200 60 178C56 165 50 150 47 135C44 160 36 185 36 205C40 225 50 240 50 265C52 300 44 330 38 345C46 370 44 395 32 430C32 445 44 458 38 464H18C16 450 18 440 17 430C14 400 8 375 14 345C8 320 4 280 0 245';
  const forearm='M65 168C76 160 84 180 88 195C92 212 96 225 96 236L87 238C78 220 68 195 65 168Z';
  const parts=back?{Traps:'M1 56L11 61C18 74 32 79 42 82C28 90 14 105 1 142Z','Rear delts':'M43 83C62 84 70 98 70 116C58 112 46 102 34 88Z',Lats:'M5 134C16 108 30 98 45 100C46 125 36 150 32 172L11 155Z',Triceps:'M52 110C66 106 76 130 78 155L68 165C58 150 50 128 52 110Z',Forearms:forearm,'Lower back':'M1 148L11 159L19 188L1 196Z',Glutes:'M2 200C16 186 40 194 43 218C44 240 26 248 13 243C5 238 1 228 2 200Z',Hamstrings:'M42 245C50 270 46 310 36 338L28 305L29 250ZM26 249V305L23 338C12 315 6 280 6 248Z',Calves:'M17 348C29 346 30 372 24 400C12 390 10 368 17 348ZM32 348C46 360 44 390 28 402C32 380 29 362 32 348Z'}
  :{Traps:'M13 68C20 76 30 79 40 81L13 85Z',Chest:'M1 90C14 82 32 82 44 93C46 108 38 120 24 122C12 124 3 118 1 114Z','Front delts':'M36 83C50 80 59 90 56 107L47 116C46 100 44 92 36 83Z','Side delts':'M51 83C68 86 73 102 69 119C64 111 58 108 56 107C59 96 57 88 51 83Z',Biceps:'M55 112C66 110 75 130 76 150C74 163 68 167 62 160C54 145 50 125 55 112Z',Forearms:forearm,Abs:'M2 126Q12 122 19 127V139H2ZM2 142H19V155H2ZM2 158H18L17 171H2ZM2 174H17L11 214L2 222Z',Obliques:'M22 126C30 126 40 121 44 112C44 140 34 165 34 195L14 218L21 183Z',Quads:'M36 212C50 235 51 270 46 300L37 340L32 300ZM32 214L30 300L26 336C17 318 13 285 15 258ZM12 286C18 300 25 322 22 342C13 337 9 315 12 286Z',Calves:'M37 355C45 372 42 398 32 420C29 395 30 372 37 355ZM15 352C24 368 25 388 20 406C12 388 10 368 15 352Z'};
  const half=Object.entries(parts).map(([n,d])=>`<path d="${d}" fill="${heat(val[n])}"><title>${n} ${Math.round(val[n]*100)}%</title></path>`).join('');
  const side=flip=>`<g transform="scale(${flip} 1)"><path d="${outline}" fill="#1b1130"/>${half}</g>`;
  return `<div class="card"><svg viewBox="-115 0 230 470" width="100%" style="max-height:460px" role="img" aria-label="Muscles worked, ${back?'back':'front'} view" stroke="#f4f1ff" stroke-width="1.6" stroke-linejoin="round"><ellipse cx="0" cy="30" rx="18" ry="24" fill="#1b1130"/>${side(1)}${side(-1)}${back?'':`<path transform="translate(12 102)" d="M0 9C-18-3-8-17 0-7C8-17 18-3 0 9Z" fill="${heat(val.Heart)}"><title>Heart</title></path>`}</svg>
  <p style="text-align:center">${btn('rotate',back?'↻ Show front':'↻ Show back')}</p><div class="bar" style="background:linear-gradient(90deg,${heat(0)},${heat(.25)},${heat(.5)},${heat(.75)},${heat(1)})"></div><small>Red is untouched, green is 8 sets this week (heart: 150 cardio minutes).</small>
  <p>${Object.entries(val).map(([n,f])=>`<span style="display:inline-block;width:50%;font-size:14px"><span style="color:${heat(f)}">●</span> ${n} ${Math.round(f*100)}%</span>`).join('')}</p></div>`;
}
VIEWS.Fitness=(old=>()=>old().replace('</h1>','</h1>'+bodyMap()))(VIEWS.Fitness);
VIEWS.Day=(old=>()=>old().replace('</p>',`</p><div class="card now"><b>${QUOTES[Math.floor((Date.parse(key())/864e5))%QUOTES.length]}</b></div>`))(VIEWS.Day);
const EMBED=true;
const spot=document.createElement('div');$('#view').after(spot);
const spotPath=u=>u?.match(/^https:\/\/open\.spotify\.com\/(?:intl-\w+\/)?(playlist|album|track)\/(\w+)/)?.slice(1).join('/');
function player(){
  const p=spotPath(S.spotify);spot.hidden=tab!='Day';
  if(spot.dataset.p===String(p))return;spot.dataset.p=String(p);
  spot.innerHTML='<h2>Music</h2>'+(!p?'<p class="mute">Add a Spotify playlist, album or track link to play it here.</p>':EMBED?`<iframe title="Spotify player" src="https://open.spotify.com/embed/${p}" style="width:100%;height:352px;border:0;border-radius:12px" allow="autoplay; encrypted-media; clipboard-write; fullscreen"></iframe>`:`<p class="card">The player only works in the installed app. <a style="color:var(--glow)" target="_blank" rel="noopener" href="https://open.spotify.com/${p}">Open in Spotify</a></p>`)+`<p class="row">${btn('playlist',p?'Change music':'Add my music')}</p>`;
}
new MutationObserver(player).observe($('#view'),{childList:true});
ACT.playlist=()=>ask('Spotify music',[['url','Paste the share link','url',S.spotify]],v=>{if(spotPath(v.url))S.spotify=v.url;else toast('Use a playlist, album or track link.')});
ACT.rotate=()=>S.side=S.side=='back'?'front':'back';
function celebrate(msg){
  toast('🎉 '+msg);if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  for(let i=0;i<60;i++){const e=document.createElement('i');e.style.cssText=`position:fixed;z-index:20;pointer-events:none;top:-12px;left:${Math.random()*100}vw;width:8px;height:14px;background:hsl(${250+Math.random()*80} 90% 72%)`;document.body.append(e);
    e.animate([{transform:'none'},{transform:`translate(${Math.random()*120-60}px,105vh) rotate(${Math.random()*900}deg)`}],{duration:1400+Math.random()*1200,easing:'ease-in'}).onfinish=()=>e.remove()}
}
let wasFocus=S.focus,first=!S.hit;S.hit??=[];
function goals(){
  const d=key(),g={['Level '+((S.xp/100|0)+1)+' reached']:S.xp>=100,'Water goal hit':(S.water[d]||0)>=8,'All chores done':S.chores.length>0&&S.chores.every(c=>c.done==d),'All tasks done':S.tasks.length>0&&S.tasks.every(t=>t.done),'Weekly cardio goal hit':heartMin()>=150,'Workout complete':S.gym.some(x=>x.d==d&&x.sid)};
  badgeList().forEach(([n,got])=>g['Badge: '+n]=got);
  MUSCLES.forEach(m=>g[m[0]+' fully worked']=worked(m)>=1);
  let msg;for(const k in g){if(!g[k])continue;const id=k+'|'+(/cardio|fully/.test(k)?Math.floor(Date.now()/6048e5):/Level|Badge/.test(k)?'':d);if(!S.hit.includes(id)){S.hit.push(id);msg=k}}
  if(wasFocus&&!S.focus&&Date.now()>=wasFocus)msg='Focus session complete';wasFocus=S.focus;
  if(msg){save();if(!first)celebrate(msg)}first=false;
}
setInterval(goals,500);
QUOTES.push('Discipline is remembering what you want.','Ten minutes is enough to start.','Ask the question in class.','Sleep is part of the plan.','One missed day is not a failed week.','Be early once today.','Write it down, then do it.','Help someone on your team.','Calm is a skill you can practise.','Check your work once more.','Effort today makes tomorrow easier.','Keep the promise you made to yourself.','Tidy space, clearer head.','Train the weak point, kindly and often.','Listen first, then lead.','Good enough and finished beats perfect and missing.','Look how far you have come.');
function badgeList(){
  S.got??=[];const w=new Set(S.gym.map(x=>x.sid||x.id)).size,t=S.tasks.filter(x=>x.done).length,km=S.runs.reduce((a,x)=>a+x.km,0),s=streak(),best=Math.max(0,...S.tests.map(x=>x.level));
  return [['First workout',w>0],['10 workouts',w>=10],['50 workouts',w>=50],['First cardio',S.runs.length>0],['5 km in one go',S.runs.some(x=>x.km>=5)],['50 km total',km>=50],['All-rounder: 4 cardio types',new Set(S.runs.map(x=>x.kind||'Run')).size>=4],['10 tasks',t>=10],['50 tasks',t>=50],['3-day streak',s>=3],['7-day streak',s>=7],['30-day streak',s>=30],['Level 5',S.xp>=400],['Level 10',S.xp>=900],['Level 25',S.xp>=2400],['Hydrated',(S.water[key()]||0)>=8],['10 classes attended',S.attended.length>=10],['Chores champion',S.chores.length>0&&S.chores.every(c=>c.done==key())],['Heart of gold: 150 minutes',heartMin()>=150],['Bleep 8.7',best>=8.7],['Bleep 10.2',best>=10.2]].map(([n,ok])=>{if(ok&&!S.got.includes(n))S.got.push(n);return [n,S.got.includes(n)]});
}
function badges(){const b=badgeList();return `<h2>Badges, ${b.filter(x=>x[1]).length} of ${b.length}</h2><div class="row wrap">${b.map(([n,got])=>`<div class="card ${got?'now':'done'}">${got?'🏅':'🔒'} ${n}</div>`).join('')}</div>`}
VIEWS.Day=(old=>()=>{const wk=x=>x.d>=ago(6),since=Date.now()-6048e5,due=EMBED&&(!S.backup||S.backup<ago(7));
  return old()+`<h2>Your last 7 days</h2><div class="card">${new Set(S.gym.filter(wk).map(x=>x.sid||x.id)).size} workouts, ${S.runs.filter(wk).length} cardio sessions, ${S.tasks.filter(x=>x.done&&x.at>since).length} tasks done</div>`+(due?`<div class="card">Back up your progress so you don't lose it.<p>${btn('export','Export backup','','main')}</p></div>`:'')})(VIEWS.Day);
const oldExport=ACT.export;ACT.export=()=>{if(EMBED)S.backup=key();oldExport()};
navigator.storage?.persist?.().catch(()=>{});
render();save();tick();setInterval(tick,1000);
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
