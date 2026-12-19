import tasks from './tasks.js'
const $=s=>document.querySelector(s),ui=$('main'),dlg=$('dialog'),canvas=$('canvas'),c=canvas.getContext('2d')
const names=['Christmas Village','Magic Forest','North Pole'],ids=tasks.map((_,i)=>i),num=i=>tasks[i].id,clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
// Mouth center, then points on the front snow lip, in image coordinates.
const openings = [[0.78, 0.05405, 0.73, 0.08378, 0.774, 0.09189, 0.818, 0.08919, 0.848, 0.08378],
 [0.794, 0.06216, 0.742, 0.09459, 0.786, 0.1027, 0.832, 0.1, 0.862, 0.09459],
 [0.822, 0.07838, 0.774, 0.10811, 0.8, 0.11622, 0.84, 0.11622, 0.87, 0.11081],
 [0.21, 0.05676, 0.156, 0.08919, 0.208, 0.09459, 0.26, 0.08919],
 [0.202, 0.05135, 0.14, 0.08108, 0.19, 0.08919, 0.248, 0.08378],
 [0.798, 0.05676, 0.748, 0.08649, 0.798, 0.09189, 0.862, 0.08649],
 [0.724, 0.06757, 0.676, 0.1, 0.706, 0.10541, 0.756, 0.1027, 0.79, 0.0973],
 [0.21, 0.05405, 0.162, 0.08649, 0.204, 0.09189, 0.26, 0.08649],
 [0.22, 0.05946, 0.172, 0.09189, 0.222, 0.0973, 0.27, 0.09189],
 [0.786, 0.05405, 0.732, 0.08649, 0.798, 0.09189, 0.856, 0.08649],
 [0.784, 0.05405, 0.738, 0.08649, 0.774, 0.09459, 0.81, 0.08919, 0.844, 0.08378],
 [0.2, 0.05946, 0.148, 0.09189, 0.2, 0.1, 0.27, 0.09189],
 [0.202, 0.06486, 0.15, 0.1, 0.198, 0.10541, 0.27, 0.0973],
 [0.806, 0.05676, 0.76, 0.08649, 0.808, 0.09189, 0.87, 0.08649],
 [0.788, 0.08919, 0.746, 0.11892, 0.788, 0.12432, 0.848, 0.11892]]
const buildings=ids.map(i=>{
 const [u,v,...lip]=openings[i]
 const w=[375,355,386,364,380][i%5],h=[278,270,285,274,282][i%5]
 const left=340+i%5*600-w/2,top=646-h
 return {left,top,w,h,x:left+u*w,y:top+v*h,lip,u,v}
})
const X=i=>buildings[i].x,Y=i=>buildings[i].y
const maxHealth=10
const fresh=()=>({version:1,healthMax:maxHealth,lives:maxHealth,l:0,x:205,y:220,done:[],ready:[],pending:[],stars:[],sound:true,orders:tasks.map(q=>shuffle(q.options.map(o=>o.id)))})
function shuffle(a){
 for(let i=a.length-1;i>0;i--){
 const j=Math.floor(Math.random()*(i+1))
 ;[a[i],a[j]]=[a[j],a[i]]
 }
 return a
}
let s=fresh(),saved=false,bad=false
try{
 let p=JSON.parse(localStorage.santaNight||'null')
 if(p){
 if(!p.done.every(i=>p.ready.includes(i))||typeof p.sound!=='boolean'||p.x<140||p.x>2940||p.y<100||p.y>530||p.version!==1||![0,1,2].includes(p.l)||![p.x,p.y].every(Number.isFinite)||![p.done,p.ready,p.stars].every(a=>Array.isArray(a)&&a.every(i=>ids.includes(i))&&new Set(a).size===a.length)||!tasks.every((q,i)=>p.orders[i].slice().sort().join()==q.options.map(o=>o.id).sort().join()))throw Error()
 s=p;saved=true
 }
}catch{bad=true}
// Preserve the remaining fraction of an older five-life save.
if(!s.healthMax&&Number.isInteger(s.lives))s.lives*=2
s.healthMax=maxHealth
if(!Number.isInteger(s.lives)||s.lives<0||s.lives>maxHealth)s.lives=maxHealth
s.pending=Array.isArray(s.pending)?s.pending.filter(i=>ids.includes(i)&&!s.done.includes(i)):[]
let mode='menu',keys={},vx=0,vy=0,dir=1,gift,target,cam=0,t=0,msgEnd=0,finish=0,fx=[],ac,beat=0,nextBeat=0,selected,art={},W,H,scale,anim={},reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const save=()=>{if(lesson)return;try{localStorage.santaNight=JSON.stringify(s)}catch{}}
function tone(...notes){
 if(!ac||!s.sound)return
 notes.forEach((f,i)=>{let o=ac.createOscillator(),g=ac.createGain(),a=ac.currentTime+i*.12;o.frequency.value=f;g.gain.setValueAtTime(.043,a);g.gain.exponentialRampToValueAtTime(.0001,a+.85);o.connect(g).connect(ac.destination);o.start(a);o.stop(a+.9)})
}
function rustle(){
 if(!ac||!s.sound)return
 let buffer=ac.createBuffer(1,8000,ac.sampleRate),data=buffer.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=(Math.random()-.5)*.045*Math.sin(i/8000*Math.PI)
 let src=ac.createBufferSource();src.buffer=buffer;src.connect(ac.destination);src.start()
}
function sound(){if(window.AudioContext){ac??=new AudioContext();ac.resume()}}
onpointerdown= sound
const btn=(a,b,k='')=>'<button class="'+k+'" data-a="'+a+'">'+b+'</button>',audio=()=>btn('sound','Sound '+(s.sound?'on':'off'))
// Activities share the same state and audio as the flight.
let lesson=null, chosen=null, undo=[], returning='close'
const toys=['a teddy bear','a train','a rocket','a bunny','a robot','a rocking horse']
const children='Mia Ben Ava Leo Lily Noah Zoe Max Ella Oliver Lucy Finn Ivy Jack Emma'.split(' ')
const candies=['Peppermint','Snowflake','Star','Bow','Candy cane','Gingerbread friend','Holly','Heart','Gumdrop','Lollipop','Wreath','Macaron','Cookie','Bell','Sweet']
const question=i=>lesson?.bank[i]||tasks[i]
const picture=(key,alt='',cls='')=>'<img draggable="false" class="'+cls+'" alt="'+alt+'" src="'+art[key].src+'">'
function speak(text){
 if(!window.speechSynthesis)return
 speechSynthesis.cancel()
 const u=new SpeechSynthesisUtterance(text.replace(/___/g,' blank '))
 u.lang='en-US';u.rate=.83
 const voice=speechSynthesis.getVoices().find(v=>v.lang.startsWith('en')&&v.localService)
 if(voice)u.voice=voice
 u.onerror=()=>{if($('#listenStatus'))$('#listenStatus').textContent='English voice unavailable.'}
 speechSynthesis.speak(u)
}
function readQuestion(){
 const q=question(target)
 let text=q.instruction+' '+q.prompt
 if(s.done.includes(target)){
  const reply=q.correctTokens?q.correctTokens.map(k=>q.options[k].text).join(' ')+q.end:q.options.find(o=>o.id===q.correctOptionId).text
  text=q.prompt.includes('___')?q.prompt.replace('___',reply):q.instruction.startsWith('True')?q.explanation:reply
 }
 speak(text)
}
function wish(i){
 return 'Dear Santa, may I have '+toys[i%toys.length]+'?<br>Love, '+children[i]
}
function toyShelf(i){
 const buttons=shuffle(toys.map((_,k)=>k)).map(k=>
  btn('pick'+k,picture('toy'+k,toys[k]),'toyChoice')).join('')
 modal('<div class="toyShelf">'+btn('close','×','close')+
  '<h2>Choose a gift for '+children[i]+'</h2><p>'+wish(i)+'</p>'+
  (window.speechSynthesis?btn('readWish','Listen'):'')+
  '<small id="listenStatus"></small><div class="toyGrid">'+buttons+
  '</div><div role="status" id="toyHint">Click the toy in the letter.</div></div>')
}
function chooseToy(k){
 const i=target
 if(!dlg.open||!s.pending.includes(i)||!s.ready.includes(i)||s.done.includes(i))return
 if(k!==i%toys.length){
  $('#toyHint').textContent='Not quite. Read the letter and try again!'
  return
 }
 window.speechSynthesis?.cancel()
 deliver(i);quiz(i)
}
function letter(i,ok){
 if(!ok)return '<div class="letter"><img src="'+question(i).image+'" alt="Christmas scene '+num(i)+'"><p>'+wish(i)+'</p></div>'
 return '<div><div class="unwrap">'+picture('gift-0'+(i%5+1),'Gift','box')+picture('toy'+i%6,toys[i%6],'toy')+'</div><p>Thank you, Santa!<br>Love, '+children[i]+'</p>'+(lesson?'':picture('candy'+i,candies[i],'prize')+' New decoration!')+'</div>'
}
function route(){
 const stops=names.map((name,l)=>{
  const count=lesson?(l===s.l?s:lesson.stops[l]?.state)?.done.length||0:s.done.filter(i=>Math.floor(i/5)===l).length
  const total=lesson?(l===s.l?lesson.pool.length:lesson.stops[l]?.pool.length||lesson.amount):5
  return '<button data-a="l'+l+'" aria-current="'+(s.l===l)+'"><span>'+name+'<br>'+count+' / '+total+'</span></button>'
 }).join('')
 const house=btn('bake','My gingerbread house'+(lesson?'':' · '+s.done.length+'/15'),'red')
 modal('<div class="route">'+btn('close','×','close')+'<h2>Santa’s journey</h2>'+house+'<p>Tap a place to fly there!</p><div class="islands">'+picture('map','')+stops+'</div></div>')
}
function travel(l){
 if(l===s.l)return
 if(!lesson)return play(l)
 const {pool,missed,scores}=lesson
 lesson.stops[s.l]={state:s,words,pool,missed,scores}
 const next=lesson.stops[l]
 if(next){
  s=next.state;words=next.words
  Object.assign(lesson,{pool:next.pool,missed:next.missed,scores:next.scores})
 }else{
  lesson.pool=ids.slice(l*5,l*5+lesson.amount)
  restartLesson(l);return
 }
 play(l)
}
function restartLesson(l){
 lesson.missed=new Set();lesson.scores=[0,0]
 s={...fresh(),sound:s.sound,l,orders:lesson.bank.map(q=>shuffle(q.options.map(o=>o.id)))}
 words={};play()
}
// Each piece has its own normalized position, scale and rotation.
let pieces=[],placing=false
const kindOf=id=>id.split('-')[0]
const pieceName=id=>id.startsWith('candy')?candies[Number(kindOf(id).slice(5))]:kindOf(id)==='pane'?'Window':'Door'
const current=()=>pieces.find(p=>p.id===chosen)
const makePiece=(id,x,y)=>({id,x,y,size:100,angle:0})
const countParts=kind=>pieces.filter(p=>kindOf(p.id)===kind).length
function dimensions(p){
 const kind=kindOf(p.id),image=art[kind]
 const ratio=({pane:.16,door:.35}[kind]||.115)*p.size/100/Math.max(image.width,image.height)
 return {image,w:image.width*ratio,h:image.height*ratio,r:p.angle*Math.PI/180}
}
function contain(p){
 const {w,h,r}=dimensions(p)
 const dx=(w*Math.abs(Math.cos(r))+h*Math.abs(Math.sin(r)))/2
 const dy=(h*Math.abs(Math.cos(r))+w*Math.abs(Math.sin(r)))/2
 p.x=clamp(p.x,dx,1-dx);p.y=clamp(p.y,dy,1-dy)
}
function drawCookie(ctx,selection=true){
 const w=ctx.canvas.width
 ctx.drawImage(art.cookie,0,0,w,w)
 for(const p of pieces){
  const {image,w:pw,h,r}=dimensions(p)
  ctx.save();ctx.translate(p.x*w,p.y*w);ctx.rotate(r)
  ctx.drawImage(image,-pw*w/2,-h*w/2,pw*w,h*w)
  if(selection&&p.id===chosen){
   ctx.lineWidth=4;ctx.strokeStyle='#fff';ctx.shadowColor='#352751';ctx.shadowBlur=6
   ctx.strokeRect(-pw*w/2-5,-h*w/2-5,pw*w+10,h*w+10)
  }
  ctx.restore()
 }
}
function snapshot(){return {data:JSON.stringify(pieces),chosen}}
function commit(before){
 if(before.data!==JSON.stringify(pieces)){
  undo.push(before);if(undo.length>80)undo.shift()
  save()
 }
 refreshCookie()
}
function refreshCookie(){
 drawCookie($('#board').getContext('2d'))
 const p=current()
 for(const b of dlg.querySelectorAll('[data-piece]')){
  b.setAttribute('aria-pressed',String(placing&&!!chosen&&b.dataset.piece===kindOf(chosen)))
  b.classList.toggle('used',countParts(b.dataset.piece)>0)
 }
 for(const kind of ['pane','door']){
  const count=countParts(kind)
  $('#'+kind+'Count').textContent=count
  $('#'+kind+'Less').disabled=!count
  $('#'+kind+'More').disabled=count>=({pane:12,door:6}[kind])
 }
 $('#partName').textContent=chosen?pieceName(chosen):'Select a piece'
 for(const prop of ['size','angle']){
  const input=$('#'+prop)
  input.disabled=!p
  input.value=p?p[prop]:input.defaultValue
  $('#'+prop+'Value').textContent=input.value+(prop==='size'?'%':'°')
 }
 $('#duplicate').disabled=!p||!p.id.startsWith('candy')
 $('#erase').disabled=!p;$('#undo').disabled=!undo.length
}
function newPartId(kind){
 let k=0
 while(pieces.some(p=>p.id===kind+'-'+k))k++
 return kind+'-'+k
}
function addPart(kind){
 const before=snapshot(),door=kind==='door',n=countParts(kind)
 chosen=newPartId(kind);placing=false
 const slots=door?[[.5,.72],[.7,.72],[.3,.72],[.84,.72],[.16,.72],[.5,.42]]:
 [[.25,.66],[.75,.66],[.5,.33],[.34,.48],[.66,.48],[.5,.49],[.19,.49],[.81,.49],[.25,.81],[.75,.81],[.41,.64],[.59,.64]]
 const pos=slots.find(([x,y])=>!pieces.some(p=>kindOf(p.id)===kind&&Math.hypot(p.x-x,p.y-y)<.09))||slots[n]
 pieces.push(makePiece(chosen,...pos));tone(784);commit(before)
}
function removePart(p){
 if(!p)return
 const before=snapshot()
 pieces.splice(pieces.indexOf(p),1);chosen=null;placing=false;commit(before)
}
function counter(kind,title){
 return '<div class="counter">'+title+'<button id="'+kind+'Less" aria-label="Fewer '+title+'">−</button><b id="'+kind+'Count"></b><button id="'+kind+'More" aria-label="More '+title+'">+</button></div>'
}
function slider(key,label,min,max,value){
 return '<label class="adjust">'+label+'<input type="range" id="'+key+'" min="'+min+'" max="'+max+'" value="'+value+'"><b id="'+key+'Value"></b></label>'
}
function decorate(back){
 returning=back
 const owner=lesson||s
 const earned=lesson?[...lesson.sweets]:s.done
 if(!Array.isArray(owner.design)){
  owner.design=[]
  if(!lesson&&s.icing){
   owner.design.push(makePiece('pane-0',.25,.66),makePiece('pane-1',.75,.66),makePiece('door-0',.5,.72))
   for(const id of s.done)if(Array.isArray(s.icing[id])&&s.icing[id].length===2&&s.icing[id].every(Number.isFinite))owner.design.push(makePiece('candy'+id,...s.icing[id]))
  }
 }
 pieces=owner.design
 chosen=null;placing=false;undo=[]
 modal('<div class="studio"><canvas id="board" aria-label="My gingerbread house" width="1000" height="1000"></canvas><div class="tools"><h2>My gingerbread house</h2>'+
 counter('pane','Windows')+counter('door','Doors')+
 '<p>'+(earned.length?'Tap a sweet to add one. Tap again for more. Drag to move.':'Add windows and doors. Deliver gifts to earn sweets!')+'</p><div class="tray">'+earned.map(i=>'<button data-piece="candy'+i+'" title="'+candies[i]+'">'+picture('candy'+i,candies[i])+'</button>').join('')+'</div>'+
 '<div class="inspector"><strong id="partName"></strong>'+slider('size','Size',30,210,100)+slider('angle','Turn',-180,180,0)+'</div><button id="duplicate">+ Copy</button><button id="erase">Remove</button><button id="undo">Undo</button>'+btn('photo','Save picture')+btn(back,back==='finishGame'?'Light it up!':'Done','red')+'</div></div>')
 const board=$('#board')
 for(const kind of ['pane','door']){
  $('#'+kind+'More').onclick=()=>addPart(kind)
  $('#'+kind+'Less').onclick=()=>removePart(pieces.filter(p=>kindOf(p.id)===kind).pop())
 }
 function addSweet(kind,source=null){
  const before=snapshot()
  chosen=newPartId(kind);placing=true
  const p={...makePiece(chosen,.5,.5),...source,id:chosen}
  // Prefer empty spots across the roof, then the walls.
  const slots=[.39,.53,.67,.81,.25].flatMap(y=>
   (y===.25?[.5,.36,.64]:[.5,.36,.64,.22,.78]).map(x=>[x,y]))
  const pos=slots.find(([x,y])=>pieces.every(a=>Math.hypot(a.x-x,a.y-y)>.125))
  if(pos)[p.x,p.y]=pos
  else{
   p.x=.2+.6*((pieces.length*.618)%1)
   p.y=.3+.5*((pieces.length*.414)%1)
  }
  contain(p);pieces.push(p);commit(before)
 }
 $('#duplicate').onclick=()=>{const p=current();if(p)addSweet(kindOf(p.id),p)}
 $('#erase').onclick=()=>removePart(current())
 $('#undo').onclick=()=>{
  const last=undo.pop();if(!last)return
  pieces=owner.design=JSON.parse(last.data);chosen=last.chosen;placing=false
  save();refreshCookie()
 }
 for(const key of ['size','angle']){
  const input=$('#'+key)
  let before
  input.oninput=()=>{
   const p=current();if(!p)return
   before??=snapshot();p[key]=+input.value;contain(p);refreshCookie()
  }
  input.onchange=()=>{if(before)commit(before);before=null}
 }
 const point=e=>{const r=board.getBoundingClientRect();return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]}
 function hit(x,y){
  return [...pieces].reverse().find(p=>{
   const {w,h,r}=dimensions(p),dx=x-p.x,dy=y-p.y
   return Math.abs(dx*Math.cos(r)+dy*Math.sin(r))<w/2+.009&&Math.abs(dy*Math.cos(r)-dx*Math.sin(r))<h/2+.009
  })
 }
 let dragPart
 function start(e,id,fromTray){
  if(dragPart)return
  e.preventDefault()
  const [x,y]=point(e),before=snapshot()
  chosen=id;const p=current()
  dragPart={pointer:e.pointerId,before,dx:p&&!fromTray?p.x-x:0,dy:p&&!fromTray?p.y-y:0}
  e.currentTarget.setPointerCapture(e.pointerId)
  if(!fromTray)move(e)
  refreshCookie()
 }
 function move(e){
  if(!dragPart||dragPart.pointer!==e.pointerId)return
  const [x,y]=point(e)
  if(x<0||x>1||y<0||y>1)return
  if(!current())pieces.push(makePiece(chosen,x,y))
  const p=current()
  p.x=x+dragPart.dx;p.y=y+dragPart.dy;contain(p);refreshCookie()
 }
 function end(e){
  if(!dragPart||dragPart.pointer!==e.pointerId)return
  if(e.type==='pointerup')move(e)
  const before=dragPart.before
  dragPart=null
  if(!current()&&e.currentTarget.dataset.piece){
   chosen=before.chosen
   if(e.type==='pointerup')addSweet(e.currentTarget.dataset.piece)
   else{placing=false;refreshCookie()}
  }else commit(before)
 }
 for(const b of dlg.querySelectorAll('[data-piece]')){
  b.onpointerdown=e=>{placing=true;start(e,newPartId(b.dataset.piece),true)}
  b.onclick=e=>{if(!e.detail)addSweet(b.dataset.piece)}
 }
 board.onpointerdown=e=>{
  const p=hit(...point(e))
  if(p){placing=false;start(e,p.id,false)}
  else if(placing&&chosen)start(e,newPartId(kindOf(chosen)),true)
  else{chosen=null;refreshCookie()}
 }
 for(const el of [board,...dlg.querySelectorAll('[data-piece]')]){
  el.onpointermove=move;el.onpointerup=end;el.onpointercancel=end;el.onlostpointercapture=end
 }
 refreshCookie()
}
function download(el,name){
 const link=document.createElement('a');link.download=name+'.png';link.href=el.toDataURL();link.click()
}
function diploma(){
 modal(btn('close','×','close')+'<h2>Christmas certificate</h2><label>Your name <input id="pupil" maxlength="36" placeholder="Santa’s helper"></label><canvas id="award" width="1500" height="1050"></canvas>'+btn('printAward','Save certificate','red'))
 const a=$('#award').getContext('2d')
 function render(){
  a.fillStyle='#ffefd2';a.fillRect(0,0,1500,1050)
  a.fillStyle='#182f55';a.fillRect(0,0,1500,240)
  a.strokeStyle='#dca450';a.lineWidth=7;a.strokeRect(22,22,1456,1006)
  a.textAlign='center'
  function line(text,y,size,color='#182f55'){a.fillStyle=color;a.font='bold '+size+'px Georgia';a.fillText(text,750,y,1300)}
  line('Santa’s Christmas Night',133,85,'#ffe2a0')
  line('CERTIFICATE OF ACHIEVEMENT',202,39,'#fff')
  line('Awarded to',331,46)
  line($('#pupil').value.trim()||'Santa’s helper',462,106,'#a12436')
  line('for delivering 15 gifts and completing',565,48)
  line('15 English missions with Santa.',629,48)
  line('Merry Christmas!',788,76,'#20644e')
  line('cherryladyenglish',944,43)
  a.drawImage(art.santa,55,695,267,300)
  for(let i=0;i<3;i++)a.drawImage(art['candy'+[2,5,14][i]],1200+i*54,810-i*76,110,110)
 }
 $('#pupil').oninput=render;render()
}
function teacher(){
 modal(btn('close','×','close')+'<h2>Teacher mode</h2><p>Play a separate lesson. Your adventure stays saved.</p><form id="teacher"><label>Location <select id="where">'+names.map((n,l)=>'<option value="'+l+'">'+n+'</option>').join('')+'</select></label><label>Topic <select id="topic"><option>Present Continuous</option><option>Present Simple</option><option>Past Simple</option></select></label><label>Houses <select id="amount">'+[5,4,3,2,1].map(n=>'<option>'+n+'</option>').join('')+'</select></label><label><input id="mix" type="checkbox"> Shuffle missions</label><label><input id="teams" type="checkbox"> Two teams · alternate deliveries</label></form>'+btn('startLesson','Start lesson','red'))
}
const verbs=['decorate','make','sleep','eat','wrap','wear','sleep','skate','read','drink','eat','dance','make','open','fly']
const subjects=['She','They','The cat','He','The elves','I','The dog','They','The girl','The boy','One reindeer','The elves','Mum','The children','Santa']
function simple(i){
 const singular=![1,4,5,7,11,13].includes(i),verb=verbs[i],third=verb==='fly'?'flies':verb+'s'
 return {image:tasks[i].image,type:'choice',instruction:'Present Simple · Choose the verb.',prompt:subjects[i]+' ___ every Christmas.',options:[verb,third].map((text,id)=>({id,text})),correctOptionId:+singular,hint:'Who does it every Christmas?',explanation:subjects[i]+' '+(singular?third:verb)+' every Christmas.'}
}
// One Past Simple mission per illustration. Answer IDs stay fixed when shuffled.
const pastBank=[
 ['Yesterday she ___ the Christmas tree.','decorated','decorates','decorate','Add -d to decorate.'],
 ['They ___ a snowman yesterday.','make','made','makes','Make becomes made.'],
 ['The cat ___ under the tree last night.','sleeps','sleep','slept','Sleep becomes slept.'],
 ['___ he eat a cookie yesterday?','Did','Does','Do','Start a past question with Did.'],
 ['The elves ___ the presents last night.','wrap','wrapped','wrapping','Double the p before adding -ed.'],
 ['I ___ a warm hat yesterday.','wear','wears','wore','Wear becomes wore.'],
 ["The dog didn’t ___ yesterday.",'ran','run','runs','Use the base verb after didn’t.'],
 ['They ___ on the ice last weekend.','skated','skate','skates','Add -d to skate.'],
 ['___ the girl read a book last night?','Does','Do','Did','Use Did to ask about last night.'],
 ['The boy ___ milk yesterday.','drinks','drank','drink','Drink becomes drank.'],
 ['The reindeer ___ a carrot yesterday.','ate','eat','eats','Eat becomes ate.'],
 ['Did the elves ___ last night?','danced','dancing','dance','Use the base verb after Did.'],
 ['Mum ___ a cake yesterday.','makes','made','make','Make becomes made.'],
 ['The children ___ their presents yesterday.','opened','opens','open','Add -ed to open.'],
 ['Santa ___ over the town last night.','fly','flies','flew','Fly becomes flew.']
]
function pastSimple(i){
 const [prompt,a,b,c,rule]=pastBank[i],correctOptionId=[0,1,2,0,1,2,1,0,2,1,0,2,1,0,2][i]
 const options=[a,b,c].map((text,id)=>({id,text}))
 return {image:tasks[i].image,type:'choice',instruction:'Past Simple · Choose the verb.',prompt,options,correctOptionId,
  hint:/did/i.test(prompt)?'Which form follows did or didn’t?':'Look at the time words. This happened in the past.',
  explanation:prompt.replace('___',options[correctOptionId].text)+' '+rule}
}
function startLesson(){
 const l=+$('#where').value,pool=ids.slice(l*5,l*5+5),amount=+$('#amount').value
 const bank=tasks.slice(),makeTask=[i=>tasks[i],simple,pastSimple][$('#topic').selectedIndex]
 for(let level=0;level<3;level++){
  const group=ids.slice(level*5,level*5+5)
  const order=$('#mix').checked?shuffle([...group]):group
  group.forEach((id,k)=>bank[id]=makeTask(order[k]))
 }
 lesson={sweets:new Set(),original:s,saved,words,teams:$('#teams').checked,bank,pool:pool.slice(0,amount),amount,stops:{}}
 dlg.close();restartLesson(l)
}
function lessonEnd(){
 modal('<h2>Lesson complete!</h2><p>'+s.done.length+' English missions completed</p>'+(lesson.teams?'<p>Red '+lesson.scores[0]+' · Green '+lesson.scores[1]+'</p>':'')+(lesson.missed.size?btn('review','Practise again','red'):'')+btn('route','Journey map','red')+btn('menu','Back to menu'))
}
function review(){
 lesson.pool=[...lesson.missed];lesson.missed.clear();lesson.scores=[0,0]
 s.lives=maxHealth;s.done=[];s.pending=[];s.ready=[];words={};s.x=X(lesson.pool[0]);dlg.close();play()
}
function exitLesson(){
 s=lesson.original;saved=lesson.saved;words=lesson.words;lesson=null;menu()
}
function holidayAction(a){
 switch(a){
 case 'listen':readQuestion();break
 case 'teacher':teacher();break
 case 'startLesson':startLesson();break
 case 'review':review();break
 case 'route':route();break
 case 'bake':decorate(mode==='fly'?'route':'close');break
 case 'photo':{
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=1254
  drawCookie(canvas.getContext('2d'),false)
  download(canvas,'My-gingerbread-house');break
 }
 case 'finishGame':
  tone(523,659,784,1047,1319,1568)
  chosen=null;refreshCookie();$('#board').classList.add('lit')
  dlg.querySelector('[data-a=finishGame]').disabled=true
  setTimeout(()=>{if($('#board.lit')){dlg.close();menu(true);if(s.sound)speak('You did it! Christmas is magical because of you!')}},1500)
  break
 case 'diploma':diploma();break
 case 'printAward':download($('#award'),'Christmas-certificate');break
 default:return false
 }
 return true
}
const windows=[[.306,.778],[.285,.74],[.264,.732],[.296,.755],[.29,.74],[.26,.76],[.5,.57],[.28,.766],[.315,.73],[.31,.69],[.265,.75],[.29,.748],[.29,.743],[.26,.73],[.27,.735]]
function happyWindow(i,j){
 const {left,top,w,h}=buildings[i], [u,v]=windows[i]
 const x=left+w*u,y=top+h*v
 const rise=clamp((t-(anim['h'+i]??-3))/.65,0,1)
 c.save();c.beginPath();c.roundRect(x-18,y-25,36,39,4);c.clip()
 glow(x,y,36);pic(i%2?'boy':'girl',x,y-4+(1-rise)*36,34,36,.06*Math.sin(j*4))
 c.restore()
}

function menu(final=false){
 if(lesson)return exitLesson()
 mode=final?'final':'menu';keys={};gift=null
 ui.innerHTML='<section>'+(final?'<h1>Christmas Mission Complete!</h1><h2>You saved Christmas!</h2><p>Gifts delivered: 15/15<br>Stars collected: '+s.stars.length+'/15<br>English missions completed: 15/15</p>'+btn('diploma','My certificate','red')+btn('bake','My house')+btn('new','Play again')+'<br>'+btn('play','Explore the village')+btn('menu','Back to menu'):
 '<h1><i>Santa’s</i><br>Christmas<br>Night</h1><p>Fly, deliver &amp; practise English!</p>'+btn('play',saved?'Continue':'Start adventure','red')+'<br>'+btn('help','How to play')+btn('teacher','Teacher mode')+(s.done.length===15?btn('final','My rewards'):'')+(saved?btn('new','New game'):'')+(bad?'<p>Save unavailable. Start a new game.</p>':''))+'</section><aside>'+audio()+'</aside>'+(final?'<footer>cherryladyenglish</footer>':'')
}
// Keep the owl ahead of the reindeer visible on narrow screens.
function cameraGoal(){
 const lookAhead=clamp(385-W/2,0,115)
 return clamp(s.x-W/2+dir*lookAhead,0,3080-W)
}
let impact=null
function lifeMeter(){
 return '<div id="lives" role="meter" aria-label="Lives" aria-valuemin="0" aria-valuemax="10"><svg viewBox="0 0 32 30" aria-hidden="true"><path fill="#ff5966" stroke="#ffe4bd" stroke-width="2" d="M16 28C-15 7 10 -6 16 7C22 -6 47 7 16 28Z"/></svg><div class="track"><i></i></div></div>'
}
function updateLives(){
 const bar=$('#lives')
 bar.setAttribute('aria-valuenow',s.lives)
 bar.querySelector('i').style.width=s.lives*100/maxHealth+'%'
 bar.classList.toggle('low',s.lives<=3)
 bar.classList.toggle('warm',s.lives>3&&s.lives<=6)
}
function bump(bird){
 bird.hit=t;slowUntil=t+.7;vx*=.18
 impact={time:t,x:clamp(bird.x,teamX()-136,teamX()+136),y:(bird.y+s.y)/2}
 s.lives--;updateLives();save()
 if(!reduced)$('#lives').animate([{transform:'scale(1.12)'},{transform:'scale(1)'}],350)
 tone(294,196)
 toast(s.lives?'Ouch! Fly above or below!':'Time for a rest!',1.35)
 if(!s.lives){keys={};vx=vy=0;$('article button').disabled=true}
}
function drawImpact(){
 if(!impact)return
 const age=t-impact.time
 if(age>.85){impact=null;return}
 c.save();c.translate(impact.x,impact.y)
 c.globalAlpha=clamp((.85-age)*3,0,1)
 if(!reduced){
  const p=Math.min(1,age*2)
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6,r=12+(i%2?75:54)*p
   twinkle(Math.cos(a)*r,Math.sin(a)*r,12*(1-p),1-p)
  }
 }
 glow(0,0,48*(1-age/.85))
 c.restore()
}
function rest(){
 modal('<h2>Let’s rest the reindeer!</h2><p>Your gifts and stars are safe. Rest and keep flying.</p>'+btn('refill','Keep flying','red')+btn('menu','Back to menu'))
}
function play(l=s.l){
 if(l!==s.l)Object.assign(s,{l,x:205,y:220})
 saved=true;mode='fly';gift=null;finish=0;vx=vy=0;cam=cameraGoal();fx=[];target=null;save()
 ui.innerHTML='<header>'+btn('pause',names[l]+' II')+'<b id=count></b><b id=left></b><b><img width=23 src="assets/sprites/star.png"> <span></span></b>'+lifeMeter()+btn('route','Map')+btn('new','Restart')+audio()+'</header><output></output><nav>'+['Up','Left','Down','Right'].map((a,i)=>'<button aria-label="'+a+'" data-key="Arrow'+a+'">'+'↑←↓→'[i]+'</button>').join('')+'</nav><article><div></div>'+btn('action','Drop gift','red')+'</article>'
 impact=null;passing=[];flightNumber=0;nextVisitor=t+3;slowUntil=0
 hud();toast('Dodge the pairs! • Dive below the roofs ↓',2.8)
}
function hud(){
 updateLives()
 if(lesson){
 $('#count').textContent='Delivered '+s.done.length+'/'+lesson.pool.length
 $('#left').textContent=lesson.teams?('Red '+lesson.scores[0]+' · Green '+lesson.scores[1]+' · '+(s.done.length%2?'Green':'Red')+' turn'):'Lesson'
 $('header span').textContent=s.stars.length;return
 }
 $('#count').textContent='Delivered '+s.done.length+'/15';$('#left').textContent='Gifts left '+(15-s.done.length);$('header span').textContent=s.stars.length
}
function toast(a,d=2){$('output').textContent=a;msgEnd=t+d}
const complete=l=>(lesson?.pool||ids.slice(l*5,l*5+5)).every(i=>s.done.includes(i))
function modal(html){
 keys={};dlg.innerHTML=html;if(!dlg.open)dlg.showModal();dlg.scrollTop=0
}
function pause(){
 if(lesson)return modal('<h2>Lesson paused</h2>'+btn('close','Resume','red')+btn('menu','End lesson'))
 modal('<h2>Flight paused</h2>'+btn('close','Resume','red') +btn('route','Journey map')+btn('bake','My gingerbread house')+(s.done.length===15?btn('final','My rewards'):'')+'<br>'+btn('menu','Back to menu'))
}
let words={},drag
function quiz(i,feedback=''){
 if(s.ready.includes(i)&&!s.done.includes(i))return toyShelf(i)
 const q=question(i),order=q.type==='order',w=words[i]??=[],ok=s.done.includes(i),token=id=>q.options.find(o=>o.id===id).text
 const strip=(a,k)=>a.map(id=>btn(k+id,token(id),order?'word':'choice')).join('')
 modal('<div class=quiz>'+letter(i,ok)+'<div>'+btn('close','×','close')+'House '+num(i)+(window.speechSynthesis?btn('listen',ok?'Hear answer':'Listen'):'')+'<small id=listenStatus></small>'+'<p>'+q.instruction+'</p><h2>'+q.prompt+'</h2>'+(ok?'<h2>Great job! Gift delivered!</h2><p>'+q.explanation+'</p>'+(complete(s.l)?btn('close',lesson?'Lesson results':s.done.length===15?'Decorate my house':'Journey map','red'):btn('close','Back to the sleigh','red')+btn('route','Journey map')):
 (order?'<div class=line>'+strip(w,'r')+q.end+'</div>':'')+strip(s.orders[i].filter(id=>!w.includes(id)),'o')+(order?'<br>'+btn('clear','Clear')+btn('check','Check','red'):'')+'<small role=status>'+feedback+'</small>')+'</div></div>')
 dlg.querySelectorAll('.line button').forEach(b=>{b.onpointerdown=e=>{drag=[+b.dataset.a.slice(1),e.clientX,e.clientY]}})
}
dlg.onpointercancel=()=>drag=null
dlg.onpointerup=e=>{
 if(!drag)return
 const [id,x,y]=drag;drag=null
 const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('.line button')
 if(b&&Math.hypot(e.clientX-x,e.clientY-y)>8){
 let w=words[target],at=w.indexOf(+b.dataset.a.slice(1));w.splice(w.indexOf(id),1);w.splice(at,0,id);quiz(target)
 }}
function answer(a){
 let i=target,q=question(i),w=words[i],id=+a.slice(1)
 if(q.type==='order'&&a!=='check'){
 if(a==='clear')w.length=0
 else if(a.startsWith('r'))w.splice(w.indexOf(id),1)
 else w.push(id)
 return quiz(i)
 }
 if(q.type==='order'?w.join()==q.correctTokens.join():id===q.correctOptionId){
 s.ready.push(i);save();tone(659,880);quiz(i)
 }else{lesson?.missed.add(i);quiz(i,'Not quite. Try again! '+q.hint)}
}
function deliver(i){
 if(s.done.includes(i))return
 s.pending=s.pending.filter(n=>n!==i)
 if(lesson){lesson.scores[s.done.length%2]++;lesson.sweets.add(i)}
 s.done.push(i);anim['h'+i]=t
 burst(X(i),Y(i));save();hud();tone(784,1047,1319,1568)
 if(complete(s.l)){finish=t+(s.done.length===15?4:1.6);keys={};toast('Merry Christmas!',4)}
}
function action(){
 if(!s.lives||gift||finish||dlg.open||complete(s.l))return
 if(s.pending.includes(target)){rustle();quiz(target);return}
 if(lowFlight()){toast('Fly up to drop a gift ↑');return}
 gift={i:target,...releasePoint(),u:0}
}
document.onclick=e=>{
 let a=e.target.closest('[data-a]')?.dataset.a;if(!a)return
 if(a==='readWish')return speak(wish(target).replace('<br>',' '))
 if(/^pick[0-5]$/.test(a))return chooseToy(+a.slice(4))
 if(mode==='fly'&&(finish||!s.lives)&&!dlg.open&&['new','route','pause'].includes(a))return
 if(holidayAction(a))return
 if(a==='sound'){s.sound=!s.sound;e.target.textContent='Sound '+(s.sound?'on':'off');if(saved)save();else try{localStorage.santaSound=String(s.sound)}catch{};tone(880);return}
 if(a==='new')return modal('<h2>'+(lesson?'Restart this lesson?':'Start again and reset all progress?')+'</h2>'+btn('reset','Restart','red')+btn('close','Cancel'))
 if(a==='help')return modal('<h2>How to play</h2><p>Use arrows, WASD or the flight buttons. Dodge the flying visitors. Dive below the rooftops to hide, then fly back up to deliver. Each bump drains a little energy. Rest to refill an empty bar. Aim the stars at a chimney. When you see Drop now!, press Space or tap Drop gift. Solve the puzzle, then choose the toy from the letter. Missed? Try again for free!</p><p>Collect stars for decorations. Tap Map to travel or the location name to pause.</p>'+btn('close','Got it','red'))
 if(a==='action'){e.target.blur();return action()}
 if(a==='pause'){e.target.blur();return pause()}
 if(dlg.open&&dlg.querySelector('.quiz')&&a!=='close')return answer(a)
 keys={};dlg.close();document.activeElement?.blur();window.speechSynthesis?.cancel()
 if(a==='close'&&finish&&dlg.querySelector('.quiz')&&s.done.length<15)return finishLocation()
 if(a==='refill'){
  s.lives=maxHealth;passing=[];impact=null;nextVisitor=t+2;slowUntil=0
  save();updateLives();tone(523,659,784);toast('Ready to fly!',1.5);return
 }
 if(a==='final')return menu(true)
 if(a==='reset'){bad=false;dir=1;anim={};selected=null;if(lesson)return restartLesson(s.l);s={...fresh(),sound:s.sound};words={};bad=false;play()}
 if(a==='play'){play();if(complete(s.l))route()}
 if(a==='menu'){if(saved)save();menu()}
 if(/^l\d/.test(a))travel(+a[1])

}
dlg.oncancel=e=>{keys={};if(dlg.querySelector('[data-a=refill]')){e.preventDefault();return}window.speechSynthesis?.cancel();if($('#board')&&returning==='finishGame'){e.preventDefault();dlg.close();menu(true)}else if(finish&&dlg.querySelector('.quiz')&&s.done.length<15){e.preventDefault();finishLocation()}};dlg.onclose=()=>{document.activeElement?.blur();if(mode==='fly'&&s.pending.includes(target))toast(s.ready.includes(target)?'Tap Choose gift or press Space':'Tap Finish puzzle or press Space')}
onkeydown=e=>{
 sound()
 if(dlg.open||mode!=='fly'||finish||!s.lives)return
 if(e.code==='Escape')return pause()
 if(e.code.startsWith('Arrow')||e.code.startsWith('Key'))document.activeElement?.blur()
 if(e.code==='Space'&&document.activeElement.tagName==='BUTTON'&&document.activeElement.matches(':focus-visible'))return
 if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault()
 keys[e.code]=1
 if(!e.repeat&&['KeyE','Space'].includes(e.code))action(e.code)
}
onkeyup=e=>delete keys[e.code]
ui.onpointerdown=e=>{let k=e.target.dataset.key;if(k){e.preventDefault();keys[k]=1;e.target.setPointerCapture(e.pointerId);e.target.onlostpointercapture=()=>delete keys[k]}}
onblur=()=>{keys={};if(mode==='fly'){save();if(!dlg.open&&!finish&&s.lives)pause()}}
onpagehide=()=>{if(saved)save()}
const houses=()=>lesson?.pool||ids.slice(s.l*5,s.l*5+5),starX=i=>340+i%5*600+(i%5===4?180:280),starY=i=>[140,222,278,165,235][(i+s.l)%5]
function burst(x,y){
 for(let j=0;j<24;j++)fx.push({x,y,v:Math.random()*155-77,u:-(110+Math.random()*140),a:t})
}
// The runner, preview and live parcel all use the same world coordinates.
// Turn around Santa, so changing direction does not jump the aiming point.
const teamX=()=>clamp(s.x+dir*66,144,2936)
function releasePoint(){
 return {x:teamX()-dir*66,y:s.y+51+(reduced?0:4*Math.sin(t*3)),v:vx*.38}
}
function advanceGift(d){
 const g=gift,i=g.i
 if(g.entered!=null){
  if(t-g.entered<.26)return
  gift=null
  target=i
  if(!s.pending.includes(i))s.pending.push(i)
  vx=vy=0;save();rustle();quiz(i)
  return
 }
 const prev=g.y
 g.x+=g.v*d;g.y+=g.u*d+380*d*d;g.u+=760*d
 const floor=i==null?420:Y(i)
 if(g.y<floor)return
 if(i==null){gift=null;toast("Try again!");return}
 const crossing=g.x-g.v*d*(g.y-Y(i))/(g.y-prev)
 if(Math.abs(crossing-X(i))>=50||s.done.includes(i)){
  gift=null;toast('Try again!');return
 }
 // Only after a successful swept collision can the parcel settle inside.
 g.entered=t;g.x=crossing;g.y=Y(i)
}
function twinkle(x,y,r,alpha){
 c.save();c.translate(x,y);c.globalAlpha=alpha
 c.scale(r*.74,r);c.fillStyle='#ffedab'
 c.beginPath();c.moveTo(0,-1)
 for(let k=0;k<4;k++){c.quadraticCurveTo(.1,-.1,1,0);c.rotate(Math.PI/2)}
 c.fill();c.restore()
}
function chimneyMagic(x,y,j){
 c.save();c.translate(x,y);c.scale(1,.34)
 c.globalAlpha=.6+.19*Math.sin(j*3);glow(0,0,39);c.restore()
 for(let k=0;k<9;k++){
  const p=(j*.56+k*.381)%1
  twinkle(x+Math.sin(k*17+j)*29,y-3-p*(17+k*3),2+k%4,Math.sin(p*Math.PI)*.86)
 }
}
function aligned(i){
 if(i==null||lowFlight())return false
 const {x,y,v}=releasePoint()
 return Math.abs(x+v*Math.sqrt((Y(i)-y)/380)-X(i))<50
}
function trail(i,j){
 const {x,y,v}=releasePoint(),duration=Math.sqrt(((i==null?420:Y(i))-y)/380),hit=aligned(i)
 c.save();c.shadowColor=hit?"#ffbb22":"#4d301a";c.shadowBlur=hit?9:4
 for(let k=0;k<19;k++){
  const p=(k/19+j*.55)%1,a=Math.sqrt(p)*duration
  const size=(hit?8:6)+1.65*Math.sin(j*5+p*36)
  twinkle(x+v*a+Math.sin(p*15+j*2)*3*p,y+380*a*a,size,.85+.14*Math.cos(p*28+j*4))
 }
 c.restore()
}
function drawGift(g){
 if(g.i==null)return pic("gift-01",g.x,g.y,42,42,g.u*.001)
 const x=X(g.i),y=Y(g.i),p=g.entered==null?0:clamp((t-g.entered)/.26,0,1)
 let dx=g.x-x,dy=g.y-y
 if(g.entered!=null){
  dx*=Math.exp(-6*p);dy=37*(1-(1-p)**2)
 }
 c.save();c.translate(x,y)
 // Mask the foreground snow lip as the parcel passes the opening.
 if(g.entered!=null||Math.abs(dx)<50){
  c.beginPath();c.moveTo(-90,-800);c.lineTo(90,-800)
  const {lip,u,v,w,h}=buildings[g.i]
  c.lineTo(90,0)
  for(let k=lip.length-2;k>=0;k-=2)c.lineTo((lip[k]-u)*w,(lip[k+1]-v)*h)
  c.lineTo(-90,0);c.closePath();c.clip()
 }
 const size=42-19*Math.max(p,clamp((dy+54)/54,0,1))
 pic('gift-0'+(g.i%5+1),dx,dy,size,size,g.u*.001*(1-p))
 c.restore()
}
// Independent world-space flights. Pick a lane once so the player can dodge.
// Flight paths are fixed at launch. A visitor never chases a change of altitude.
const visitors=[
 [{key:'cardinal',width:68,speed:156,amplitude:19,period:2.7},
  {key:'balloon',width:70,speed:116,amplitude:29,period:5}],
 [{key:'owl',width:84,speed:168,amplitude:14,period:3},
  {key:'squirrel',width:85,speed:184,amplitude:27,period:3.8}],
 [{key:'pilot',width:100,speed:210,amplitude:16,period:3.6},
  {key:'airship',width:112,speed:155,amplitude:20,period:4.3}]
]
let passing=[],nextVisitor=0,flightNumber=0,slowUntil=0
const lowFlight=()=>s.y>305
function launchPair(){
 const n=flightNumber++,types=visitors[s.l],heading=-dir
 const edge=dir>0?cam+W:cam
 const distance=Math.max(360,(edge-teamX())*dir+36)
 const speed=types[n%2].speed
 const lanes=[[156,278],[283,171],[185,290],[265,145]][n%4]
 // Keep the pair staggered even when the two sprites have different speeds.
 for(let i=0;i<2;i++){
  const type=types[(n+i)%2],lane=lanes[i]
  passing.push({...type,speed,width:Math.round(types[n%2].width*(i ? .62 : 1)),
   x:teamX()+dir*(distance+i*115),y:lane,lane,heading,start:t,hit:false})
 }
 nextVisitor=t+[8,7,6][s.l]
}
function moveTeam(d){
 s.y=clamp(s.y+d*vy,115,530)
 s.x=clamp(s.x+d*vx,140,2940)
 const origin=releasePoint().x
 const delivering=gift||houses().some(i=>!s.done.includes(i)&&(Math.abs(origin-X(i))<115||aligned(i)))
 if(delivering&&(gift||Math.abs(vx)<160))nextVisitor=Math.max(nextVisitor,t+2)
 if(!passing.length&&t>=nextVisitor)launchPair()
 for(let i=passing.length-1;i>=0;i--){
  const bird=passing[i]
  const age=t-bird.start
  bird.x+=bird.heading*bird.speed*d
  bird.y=bird.lane+bird.amplitude*Math.sin(age*2*Math.PI/bird.period)
  if(bird.hit)bird.y-=Math.min(104,(t-bird.hit)*220)
  else{
   // Test the sleigh and both reindeer, including contacts from behind.
   const dx=(bird.x-teamX())*dir,dy=bird.y-s.y
   const halfHeight=bird.width*art[bird.key].height/art[bird.key].width*.36
   const contact=[[-80,4,53,39],[24,7,29,32],[101,7,31,32]].some(([x,y,rx,ry])=>
    ((dx-x)/(rx+bird.width*.36))**2+((dy-y)/(ry+halfHeight))**2<=1)
   if(contact&&!delivering&&s.lives&&t>=slowUntil+.5)bump(bird)
  }
  const gone=bird.heading<0?bird.x<cam-100:bird.x>cam+W+100
  if(gone||age>12){
   passing.splice(i,1)
   if(!passing.length)nextVisitor=Math.max(nextVisitor,t+2)
  }
 }
}
function drawWarning(bird){
 const edge=bird.heading<0?cam+W:cam
 const distance=(edge-bird.x)*bird.heading
 if(distance<0||bird.hit)return
 const x=edge+bird.heading*44,y=bird.y
 c.save();c.translate(x,y)
 c.fillStyle='#132545dc';c.beginPath();c.roundRect(-39,-24,78,48,22);c.fill()
 c.scale(-bird.heading,1)
 const a=art[bird.key],scale=35/Math.max(a.width,a.height)
 pic(bird.key,9,0,a.width*scale,a.height*scale)
 c.strokeStyle='#ffe098';c.lineWidth=4;c.lineCap='round'
 c.beginPath();c.moveTo(-16,-8);c.lineTo(-25,0);c.lineTo(-16,8);c.stroke()
 c.restore()
}
function drawVisitors(j){
 for(const bird of passing){
  const {key,x,y,width,heading}=bird
  drawWarning(bird)
  const age=t-bird.start
  c.save()
  c.translate(x,y);c.scale(-heading,1)
  c.globalAlpha=Math.min(1,age*5)
  c.shadowColor='#10204c';c.shadowBlur=7
  const tilt=reduced?0:.1*Math.sin(age*2*Math.PI/bird.period-Math.PI/2)
  pic(key,0,0,width,width*art[key].height/art[key].width,tilt)
  if(key==='pilot'&&!reduced){
   c.shadowBlur=0
   for(let k=0;k<7;k++)twinkle(44+k*8,7+4*Math.sin(j*6+k),3-k*.3,.8-k*.1)
  }
  c.restore()
 }
}
function finishLocation(){
  finish=0;s.y=Math.max(115,s.y);save()
  if(lesson)lessonEnd()
  else if(s.done.length===15)decorate('finishGame')
  else route()
}
function tick(d){
 if(!s.lives){
  if(!impact||t-impact.time>=.85)rest()
  return
 }
 if(finish){
 $('article button').disabled=true
 s.y=Math.max(108,s.y-d*50)
 if(t>finish){
  finishLocation()
 }
 return
 }
 const held=(a,b)=>+(!!(keys['Arrow'+a]||keys['Key'+b])),dx=held('Right','D')-held('Left','A'),dy=held('Down','S')-held('Up','W')
 if(dx)dir=dx
 vx+=(dx*(t<slowUntil?85:360)-vx)*(1-Math.exp(-10*d));vy+=(dy*245-vy)*(1-Math.exp(-10*d))
 moveTeam(d)
 if(!s.lives)return
 cam+=(cameraGoal()-cam)*(1-Math.exp(-6*d))
 const origin=releasePoint().x
 target=houses().filter(i=>!s.done.includes(i)&&Math.abs(origin-X(i))<240)
  .sort((a,b)=>Math.abs(origin-X(a))-Math.abs(origin-X(b)))[0]
 for(let i of houses())if(!s.stars.includes(i)&&Math.hypot(s.x-starX(i),s.y-starY(i))<74){
 s.stars.push(i);if(!(s.stars.length%5))toast('New sleigh bells unlocked!')
 hud();save();tone(988,1318)
 }
 if(gift)advanceGift(d)
 if(dlg.open)return
 const pending=s.pending.includes(target)
 const hit=aligned(target)&&!pending&&!gift&&!finish
 $('article div').textContent=complete(s.l)?'All delivered!':gift?'Flying…':lowFlight()&&!pending?'Fly up ↑':hit?'Drop now!':target==null?'Find a chimney':'House '+num(target)
 $('article button').disabled=complete(s.l)||!!gift||!!finish||(lowFlight()&&!pending)
 $('article button').textContent=pending?(s.ready.includes(target)?'Choose gift':'Finish puzzle'):'Drop gift'
 $('article').classList.toggle('aimed',hit)
 if(t>msgEnd)$('output').textContent=''
 if(t>nextBeat){nextBeat=t+.58;if(beat%4===0&&s.done.length>=5)tone(262,392,...(s.done.length>=10?[523]:[]));tone([392,494,587,740,659,587,494,440,349,440,523,659,587,523,440,392][beat++%16]);if(dx&&beat%4===0)tone(...(s.stars.length===15?[1318,1568,1976]:s.stars.length>=10?[1175,1568]:s.stars.length>=5?[988,1318]:[1175]));save()}
}
function pic(key,x,y,w,h,angle=0){
 let a=art[key];c.save();c.translate(x,y);c.rotate(angle);c.drawImage(a,-w/2,-h/2,w,h);c.restore()
}
function oval(x,y,r,color,h=r,stroke=false){
 c.beginPath();c.ellipse(x,y,r,h,0,0,7);c.fillStyle=c.strokeStyle=color;stroke?c.stroke():c.fill()
}
function glow(x,y,r){
 let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#ffcb5399');g.addColorStop(1,'#ffb30000');oval(x,y,r,g)
}
// Alternate mirrored banks so the snow and tracks join at every seam.
function snow(front){
 const span=front?1130:1420,h=front?228:370
 const top=front?531:352,shift=(front?360:0)+s.l*248
 for(let k=-1;k<=4;k++){
  const left=k*span-shift
  if(left>cam+W||left+span<cam)continue
  c.save();c.translate(left+span/2,top)
  if(k%2)c.scale(-1,1)
  c.drawImage(art.snow,-span/2-1,0,span+2,h)
  c.restore()
 }
}
// Project each actual silhouette onto the snow rather than drawing a footprint.
const shadows={}
function contact(key,x,bottom,w,h){
 if(!shadows[key]){
  const mask=document.createElement('canvas')
  mask.width=360;mask.height=80
  const m=mask.getContext('2d')
  m.filter='blur(5px)'
  m.drawImage(art[key],14,11,332,58)
  m.filter='none';m.globalCompositeOperation='source-in'
  m.fillStyle='#192e68';m.fillRect(0,0,360,80)
  shadows[key]=mask
 }
 c.save();c.translate(x,bottom-5);c.transform(1,-.012,-.86,1,0,0)
 c.globalAlpha=.38;c.drawImage(shadows[key],-w*.54,-h*.13,w*1.08,h*.17)
 c.restore()
}
const gardens=[
 [[-232,151],[224,245],[286,135]], [[-216,189],[262,139]],
 [[-248,240],[-185,114],[237,176]], [[-212,114],[225,209]],
 [[-238,174],[196,265],[270,180]]
]
function garden(i,j){
 const mid=340+i%5*600, swing=Math.max(0,1-(t-(anim[i]??-5)))*Math.sin(j*17)
 for(const [offset,height] of gardens[(i*3+s.l)%5]){
  const h=height*(s.l===1?1.18:.93),x=mid+offset,y=604+i%3*9
  const key='fir'+((i+Math.abs(offset))%3)
  const w=h*art[key].width/art[key].height
  contact(key,x,y,w,h)
  pic(key,x,y-h/2,w,h,swing*.12)
 }
 const key=i%3?'lamp':'snowman',x=mid+(i%2?213:-222),h=key==='lamp'?152:104,w=key==='lamp'?58:78
 contact(key,x,640,w,h)
 if(key==='lamp'&&s.done.includes(i))glow(x,515,65)
 pic(key,x,640-h/2,w,h,swing*.27)
}
function scene(){
 const j=reduced?0:t
 let sky=art['sky'+s.l],trim=s.l===0?sky.width*.29:0
 c.drawImage(sky,trim,0,sky.width-trim,sky.height,-cam*.07,-2,W+190,605)
 if(j%13<1)for(let k=0;k<24;k++)oval(W*.75-j%13*460+k*4,50+j%13*190-k*1.65,2-k/13,'#fff6dc')
 c.fillStyle='#cee5ff';c.fillRect(0,529,W,191)
 for(let k=0;k<3;k++)pic('trees'+s.l,650+1300*k-cam*.52,465,1302,182)
 c.save();c.translate(-cam,0)
 snow(false)
 for(const i of houses())if(Math.abs(340+i%5*600-cam-W/2)<W/2+435)garden(i,j)
 for(let i of houses()){
 let x=X(i),y=Y(i),done=s.done.includes(i),active=i===target&&!lowFlight()
 if(x<cam-420||x>cam+W+420)continue
 const {left,top,w,h}=buildings[i]
 contact('house-'+num(i),left+w/2,top+h,w,h)
 if(selected===i)glow(left+w/2,520,212)
 c.save();c.filter='brightness('+(done?.79+.39*clamp((t-(anim['h'+i]??-2))*2,0,1):.79)+')'
 c.drawImage(art['house-'+num(i)],left,top,w,h)
 c.restore()
 if(active)chimneyMagic(x,y,j)
 if(done){
 happyWindow(i,j)
 c.save();c.globalAlpha=clamp((t-(anim['h'+i]??-2))*3,0,1)
 c.font='bold 34px sans-serif';c.fillStyle='#ffe475';c.fillText('✓',x-14,y-20);c.restore()
 }
 if(!s.stars.includes(i)){glow(starX(i),starY(i),42);pic('star',starX(i),starY(i)+5*Math.sin(j*3),49,49)}
 }
 snow(true)
 drawVisitors(j)
 if(finish){
  if(!reduced&&Math.random()<.065)burst(s.x+Math.random()*560-280,230)
  pic('santa',s.x,438,180,185,Math.sin(j*6)*.055)
 }
 if(!lowFlight()&&!complete(s.l)&&!s.pending.includes(target)&&!gift&&!finish)trail(target,j)
 if(gift)drawGift(gift)
 fx=fx.filter(p=>t-p.a<1.2)
 for(let p of fx){let a=t-p.a;twinkle(p.x+p.v*a,p.y+p.u*a+190*a*a,6-a*3,1-a/1.2)}
 c.save();c.translate(teamX(),s.y+Math.sin(j*3)*4);c.scale(dir,1)
 if(impact&&!reduced){
  const phase=clamp((t-impact.time)/.45,0,1)
  const kick=Math.sin(phase*Math.PI*3)*(1-phase)
  c.translate(-16*kick,-7*kick);c.rotate(-.09*kick)
 }
 c.shadowColor='#ffe3a2aa';c.shadowBlur=8
 c.drawImage(art.sleigh,-144,-55,288,110)
 glow(136,-10,8+3*Math.sin(j*3));c.shadowBlur=0
 c.restore();drawImpact();c.restore()
 {
 c.save();if(W<850){c.translate(W/2,678);c.scale(.73,.55);c.translate(-W/2,-679)}
 let left=W/2-145
 c.fillStyle='#152849dd';c.beginPath();c.roundRect(left,650,290,55,26);c.fill()
 for(let i of houses()){
 let x=left+X(i)*.094
 if((s.pending.includes(i)||s.ready.includes(i))&&!s.done.includes(i))pic('gift-01',x,680,27,27)
 else if(s.done.includes(i)){c.fillStyle='#ffdd72';c.font='bold 24px sans-serif';c.fillText('✓',x-10,688)}
 else oval(x,683,7,'#abc3db')
 }
 oval(left+s.x*.094,662,5,'#ff6572');c.restore()
 }
}
function resize(){
 let r=Math.min(devicePixelRatio,2);canvas.width=innerWidth*r;canvas.height=innerHeight*r
 W=clamp(720*innerWidth/innerHeight,540,1320);H=720;scale=innerWidth/W
 c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
}
onresize=()=>{keys={};resize()}
resize()
canvas.onclick=e=>{
 if(mode!=='fly')return
 let x=e.clientX/scale+cam
 for(let i of houses())if(Math.abs(x-(340+i%5*600))<300){if(Math.abs(x-(340+i%5*600))>165)anim[i]=t;else selected=i}
}
let last=0
document.addEventListener('visibilitychange',()=>{keys={};if(document.hidden&&saved)save()})
function frame(ms){
 let d=Math.min(.05,(ms-last)/1000);last=ms
 if(!dlg.open&&!document.hidden){
 t+=d
 if(mode==='fly')tick(d)
 if(mode==='fly'){
 c.save()
 if(W<800){
 c.fillStyle='#132952';c.fillRect(0,0,W,720)
 c.drawImage(art.snow,0,380,W,345)
 c.translate(0,109);c.scale(1,.73)
 }
 scene()
 c.restore()
 }
 else{
 if(W<800){
 c.fillStyle='#132952';c.fillRect(0,0,W,720)
 pic(mode==='menu'?'cover':'final',W*.16,179,W*1.72,358)
 let fade=c.createLinearGradient(0,235,0,358);fade.addColorStop(0,'#13295200');fade.addColorStop(1,'#132952');c.fillStyle=fade;c.fillRect(0,235,W,125)
 }else pic(mode==='menu'?'cover':'final',W/2,360,W,720)
 let g=c.createLinearGradient(0,0,W*.65,0);g.addColorStop(0,'#08153999');g.addColorStop(1,'#08153900');c.fillStyle=g;c.fillRect(0,0,W,720)
 }
 if(!reduced)for(let k=1;k<135;k++)oval((k*137+t*14)%W,(k*173+t*(21+k%43))%720,1+k%3*.65,'#ffffffaa')
 }
 requestAnimationFrame(frame)
}
async function load(key,path){
 let a=art[key]=new Image();a.src='assets/'+path;await a.decode()
}
if(!saved)try{s.sound=localStorage.santaSound!=='false'}catch{}
ui.textContent='Loading Christmas…'
await Promise.all([load('cookie','ui/biscuit.webp'),load('map','ui/map.webp'),...['girl','boy','santa',...ids.map(i=>'candy'+i),...ids.slice(0,6).map(i=>'toy'+i)].map(k=>load(k,'sprites/'+k+'.png')),load('snow','backgrounds/snow-path.webp'),load('cover','ui/cover.webp'),load('final','ui/finale.webp'),...['village','forest','pole'].flatMap((n,l)=>['sky','trees'].map(k=>load(k+l,'backgrounds/'+n+'-'+k+'.webp'))),...['door','pane','owl','cardinal','pilot','airship','balloon','squirrel','sleigh','tree','fir0','fir1','fir2','star','snowman','lamp',...ids.map(i=>'house-'+num(i)),...ids.slice(0,5).map(i=>'gift-'+num(i))].map(k=>load(k,'sprites/'+k+'.png'))])
menu();requestAnimationFrame(frame)
