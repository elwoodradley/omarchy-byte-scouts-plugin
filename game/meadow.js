// Mouse Meadow has its own saved lanterns so older nine-badge cards stay valid.
const lessons=[
 {
  name:'Point & hover',item:'Firefly',test:'Butterfly',
  why:'The little arrow on the screen is your pointer. Move your mouse or slide one finger on the touchpad to steer it. Resting over something is called hovering. It can reveal a clue without opening anything.',
  help:'Move the arrow onto the name and let it rest. Keep your fingers off the buttons.',
  goal:'Hover over the @ until it glows.',reward:'You found a spark in the grass!'
 },
 {
  name:'Single click',item:'Bell',test:'Lantern',
  why:'A click tells the computer which thing you want. Point first. Press the left button once and let go. On a touchpad, try one light tap.',
  help:'Put the arrow on the name, then press and release just once.',
  goal:'Click the @ once.',reward:'The camp bell woke up the fireflies!'
 },
 {
  name:'Double-click',item:'Backpack',test:'Toolbox',
  why:'Many file managers use one click to select and two quick clicks to open. Keep the arrow still and tap the left button twice, like a quick knock on a door.',
  help:'Try two quick clicks on the same spot. On a touchpad, tap twice with one finger.',
  goal:'Open the @ with a double-click.',reward:'A spare set of tools! Now we can repair the trail lights.'
 },
 {
  name:'Right-click',item:'Map',test:'Compass',
  why:'The right button asks what you can do with an object. It opens a menu of choices just for that object. On many touchpads, a two-finger tap does the same thing.',
  help:'Right-click the name, then left-click Inspect in the little menu.',
  goal:'Inspect the @ using its right-click menu.',reward:'The compass points toward the power station.'
 },
 {
  name:'Drag & drop',item:'Battery',test:'Fuse',
  why:'Dragging lets you move things. Imagine carrying a stone across a stream. Press and keep holding the left button, move the pointer, then let go at the other end. That last part is the drop.',
  help:'Hold the item down, move it over the dashed box and release when the box turns green.',
  goal:'Drag the @ into the power box.',reward:'Power is flowing down the trail again!'
 },
 {
  name:'Scroll',item:'Pine',test:'Willow',
  why:'Sometimes a list is taller than its window. Scrolling lets you look farther down. Point at the list and roll the little wheel between the buttons, or slide two fingers on a touchpad.',
  help:'Keep the arrow inside the green list. Scroll until you see the tree name, then click it.',
  goal:'Scroll the ranger log and choose @.',reward:'You found the missing repair notes.'
 },
 {
  name:'Select text',item:'GLOW',test:'BEAM',
  why:'Selecting text tells the computer exactly which letters you want. Start just before a word and drag across it. The colored stripe is the selection. You can copy that part later.',
  help:'Drag over the middle word, or double-click it. Then click Check selection.',
  goal:'Select only @ in the message.',reward:'You found the secret word for the signal tower!'
 },
 {
  name:'Beacon rescue',
  why:'The meadow has one last dark spot. The hilltop beacon helps scouts find the way home. Use the skills you learned to open the supply crate, inspect the lamp and fit its battery.',
  help:'Open with two clicks, inspect with the right button, then hold and drag the battery to the box.',
  reward:'The beacon is shining! Everyone can find the way back to camp.'
 }
]
let lights=new Set(),demoFrame,hoverTimer
function loadLights(){
 lights=new Set()
 try{
  const saved=JSON.parse(localStorage.getItem(storageKey()+'.meadow')||'[]')
  if(Array.isArray(saved))lights=new Set(saved.filter(n=>Number.isInteger(n)&&n>=0&&n<8))
 }catch{}
}
function stopMotion(){
 cancelAnimationFrame(demoFrame)
 clearTimeout(hoverTimer)
}
function stage(heading,text,hint=''){
 stopMotion()
 task(text,hint)
 panel.classList.add('meadow')
 $('name').textContent=heading
 $('label').textContent='Mouse Meadow · '+lights.size+'/8 lanterns · '+lights.size*10+' XP'
 $('help').hidden=!hint
 $('restart').hidden=true
 $('trail').hidden=false
 $('trail').textContent='Meadow map'
 panel.scrollTop=0
}
function briefing(text){
 const row=element('div','')
 row.className='row brief'
 const pip=element('canvas','',row)
 pip.width=20;pip.height=22;pip.id='mascotCopy'
 pip.getContext('2d').drawImage($('mascot'),0,0)
 element('p',text,row)
}
function scene(){
 const canvas=element('canvas','')
 canvas.width=340;canvas.height=68;canvas.id='meadowView'
 const c=canvas.getContext('2d')
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 const sky=c.createLinearGradient(0,0,0,50)
 sky.addColorStop(0,'#202f58');sky.addColorStop(1,'#ed9967')
 rect(0,0,340,68,sky)
 for(let i=1;i<45;i++)rect(i*71%339,i*i%27,1,1,'#ffefac')
 rect(258,10,11,15,'#fff7bb');rect(256,12,15,11,'#fff7bb')
 for(let x=0;x<340;x++){
  const y=Math.round(25+7*Math.sin(x/17)+4*Math.cos(x/7))
  rect(x,y,1,45,'#335061')
 }
 for(let x=1;x<340;x+=7){
  const h=10+(x*7)%16
  for(let y=0;y<h;y++)rect(x-(y>>2),44-h+y,1+2*(y>>2),1,'#133f3d')
 }
 rect(0,43,340,25,'#26604a')
 for(let x=0;x<340;x++){
  const y=54+Math.round(4*Math.sin(x*.06))
  rect(x,y,1,6,'#b08256')
  if(x%5===0)rect(x,y+2,3,1,'#deaa60')
 }
 // The tower lights up when all eight lamps are repaired.
 rect(302,17,18,31,'#c16a40');rect(305,17,7,31,'#ebaa65')
 rect(307,38,7,10,'#402f39');rect(299,16,24,3,'#583532')
 rect(302,9,18,7,lights.size===8?'#ffe374':'#202f45')
 for(let i=0;i<7;i++)rect(311-2*i,3+i,1+4*i,1,'#e25935')
 if(lights.size===8){
  c.fillStyle='#fff4a860';c.beginPath();c.moveTo(302,12);c.lineTo(164,0);c.lineTo(164,32);c.fill()
 }
 for(let i=0;i<8;i++){
  const x=16+36*i,y=52+Math.round(4*Math.sin(x*.06))
  if(lights.has(i)){
   const glow=c.createRadialGradient(x,y-18,1,x,y-18,20)
   glow.addColorStop(0,'#ffca54de');glow.addColorStop(1,'#ffc04000')
   rect(x-20,y-38,40,40,glow)
  }
  rect(x-1,y-15,3,16,'#482d29')
  rect(x-5,y-24,11,12,'#202537')
  rect(x-3,y-22,7,8,lights.has(i)?'#fff39a':'#506076')
  rect(x-6,y-24,13,2,'#cf6845')
  rect(x-2,y-26,5,2,'#ffc873')
 }
}
function mouse(){
 complete=false
 stage('Mouse Meadow',lights.size===8?'The trail is bright again. Replay a lesson whenever you like.':'The Great Camp Blackout')
 $('trail').hidden=true
 scene()
 briefing(lights.size===8?'You lit every lantern and brought the beacon back to life. Great work, Mouse Master!':'A storm knocked out our lights! I’m Ranger Pip. Each skill you learn lights one lantern. Help me guide the scouts home before dark.')
 const grid=element('div','')
 grid.id='lessons'
 const next=lessons.findIndex((_,i)=>!lights.has(i))
 lessons.forEach(({name},i)=>{
  const b=button('',()=>learn(i),grid)
  const locked=i===7&&lights.size<7
  if(lights.has(i))b.className='lit'
  else if(next===i)b.className='gold'
  element('small',lights.has(i)?'✓ Lit':locked?'Finish 1–7':(i+1)+' / 8',b)
  element('strong',name,b)
  if(locked)b.onclick=()=>message('Light the first seven lanterns to unlock the beacon.')
 })
 element('b',lights.size===8?'Mouse Master · 80 XP':rank()+' · +10 XP per lantern')
}
function learn(i){
 const data=lessons[i]
 stage((i+1)+'. '+data.name,'Learn with Ranger Pip')
 briefing(data.why)
 button('Watch Pip →',()=>watch(i),work).className='gold'
}
function watch(i){
 const data=lessons[i]
 stage('Watch Pip · '+data.name,data.help)
 const show=element('div','')
 show.id='show'
 const demo=element('div','',show)
 demo.id='demo'
 const prop=element('div','',demo),other=element('div','',demo)
 const pulse=element('div','',demo),arrow=element('div','',demo)
 arrow.id='pointer';pulse.id='pulse'
 const caption=element('div','',show)
 caption.id='caption'
 const first=performance.now()
 function render(now){
  const elapsed=Math.max(0,(now-first)/1000)
  const k=i===7?[2,3,4][Math.min(2,Math.floor(elapsed/4))]:i
  const t=i===7?Math.min(12,elapsed)-4*Math.min(2,Math.floor(elapsed/4)):Math.min(4,elapsed)
  const clamp=n=>Math.max(0,Math.min(n,1))
  const slide=clamp((t-1.45)/1.45)
  const start=k===4?25:50
  let x=8+(start-8)*clamp(t),y=78-35*clamp(t)
  prop.className='prop'
  prop.textContent=lessons[k].item
  prop.style.left=start+'%';prop.style.top='42%'
  other.hidden=true
  let action='Move the arrow onto the target'
  let pressed=false
  if(t>=1){
   pressed=t<1.27&&k!==0&&k!==5
   if(k===0){action='Rest here without clicking';prop.classList.add('active')}
   if(k===1){action=t<1.27?'Press left':'Release · one click';prop.classList.add('active')}
   if(k===2){
    pressed=pressed||(t>1.38&&t<1.65)
    action=t<1.38?'First click':t<1.75?'Second click':'Opened!'
    if(t>=1.75)prop.textContent='Open ✓'
   }
   if(k===3){
    action=t<1.45?'Right-click':'Choose Inspect with a left click'
    if(t>1.3){
     other.hidden=false;other.className='prop target';other.textContent='Inspect'
     other.style.left='68%';other.style.top='72%'
     x+=18*slide;y+=29*slide;pressed=t>2.9&&t<3.2
     if(t>3.2)other.classList.add('active')
    }
   }
   if(k===4){
    x+=48*slide
    prop.style.left=x+'%'
    pressed=t<3
    action=t<1.45?'Press and hold':pressed?'Move while holding':'Release over the box'
   }
   if(k===5){
    action=t<2.9?'Scroll down · the list moves up':'Click Pine'
    prop.style.top=(42-120*slide)+'%'
    other.hidden=false;other.className='prop';other.textContent='Pine'
    other.style.left='50%';other.style.top=(162-120*slide)+'%'
    prop.textContent='Oak'
    pressed=t>3&&t<3.3
    if(t>3)other.classList.add('active')
   }
   if(k===6){
    action=t<3?'Hold and drag across the letters':'Release to finish selecting'
    pressed=t<3
    const chars=Math.floor(slide*4)
    prop.replaceChildren()
    element('mark','GLOW'.slice(0,chars),prop)
    prop.append('GLOW'.slice(chars))
    x=50+(slide-.5)*prop.offsetWidth*.62/demo.offsetWidth*100
   }
  }else if(k===5)prop.textContent='Oak'
  if(k===4){
   other.hidden=false;other.textContent='Box';other.className='prop target'
   other.style.left='73%';other.style.top='42%';other.style.zIndex='0'
   prop.style.zIndex='1'
  }else prop.style.zIndex='0'
  for(const el of [arrow,pulse]){
   el.style.left=x+'%';el.style.top=y+'%';el.style.zIndex='2'
  }
  pulse.hidden=!pressed
  caption.textContent=action
  if(elapsed<(i===7?12:4))demoFrame=requestAnimationFrame(render)
 }
 render(first)
 const controls=element('div','')
 controls.className='row controls'
 button('Replay demo',()=>watch(i),controls)
 button('Practice →',()=>practice(i,false),controls).className='gold'
}
function practice(i,test,step=0){
 const k=i===7?[2,3,4][step]:i
 const data=lessons[k]
 const item=test?data.test:data.item
 const goal=data.goal.replace('@',item)
 stage((test?'Challenge':'Practice')+' · '+lessons[i].name,
  (i===7?'Step '+(step+1)+' of 3 · ':'')+(test&&i===7?['Open the toolbox.','Inspect the compass.','Fit the fuse in the power box.'][step]:goal),data.help)
 if(!test)briefing(data.help)
 const zone=element('div','')
 zone.className='zone'
 let passed=false
 function success(){
  if(passed||!zone.isConnected)return
  passed=true
  if(i===7&&step<2)return practice(i,test,step+1)
  if(test)return reward(i)
  stage('You’ve got it!','Now try a different target on your own. You can still ask for a hint.')
  button('Start challenge →',()=>practice(i,true)).className='gold'
  button('Practice again',()=>practice(i,false))
 }
 function target(text,action,parent=zone){
  const b=button(text,action,parent)
  b.dataset.goal='true'
  if(!test)b.classList.add('guide')
  return b
 }
 if(k<4){
  if(test)button('Pebble',()=>message('Find the '+item+' instead.'),zone)
  const b=target(item,k===1?success:()=>message(data.help))
  if(k===0){
   b.onpointerenter=()=>{hoverTimer=setTimeout(success,650)}
   b.onpointerleave=()=>clearTimeout(hoverTimer)
   b.onclick=()=>{clearTimeout(hoverTimer);message('Move away and come back. Just rest on the name this time.')}
  }
  if(k===2)b.ondblclick=success
  if(k===3)b.oncontextmenu=e=>{
   e.preventDefault()
   if(zone.querySelector('.choices'))return
   const menu=element('div','',zone)
   menu.className='choices row'
   button('Rename',()=>message('Inspect lets you take a closer look.'),menu)
   target('Inspect',success,menu)
  }
  if(test)button('Leaf',()=>message('Look for the '+item+'.'),zone)
 }else if(k===4){
  const obj=target(item,()=>{})
  obj.classList.add('object')
  const box=element('div','Power box',zone)
  box.className='drop'
  let origin
  obj.onpointerdown=e=>{
   if(e.button!==0)return
   origin=[e.clientX,e.clientY]
   obj.setPointerCapture(e.pointerId)
  }
  function over(e){
   const r=box.getBoundingClientRect()
   return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom
  }
  obj.onpointermove=e=>{
   if(!origin)return
   obj.style.transform='translate('+(e.clientX-origin[0])+'px,'+(e.clientY-origin[1])+'px)'
   box.classList.toggle('over',over(e))
  }
  obj.onpointercancel=obj.onpointerup=e=>{
   if(!origin)return
   origin=null
   obj.style.transform=''
   box.classList.remove('over')
   if(e.type==='pointerup'&&over(e))success()
   else message('Almost! Release when the power box turns green.')
  }
 }else if(k===5){
  const list=element('div','',zone)
  list.className='list'
  for(const tree of ['Oak','Cedar','Fir','Birch','Ash',item,'Elm']){
   if(tree===item)target(tree,success,list)
   else button(tree,()=>message('Keep looking for '+item+'.'),list)
  }
 }else{
  const phrase=element('div','Signal '+item+' now',zone)
  phrase.className='phrase'
  let selection=''
  function read(){
   const sel=window.getSelection()
   if(phrase.contains(sel.anchorNode)&&phrase.contains(sel.focusNode))selection=sel.toString().trim()
  }
  phrase.onpointerup=phrase.ondblclick=read
  const check=button('Check selection',()=>selection===item?success():message('Highlight just '+item+' in the message and try again.'),zone)
  check.onmousedown=e=>{read();e.preventDefault()}
 }
 const nav=element('div','')
 nav.className='row'
 button('Watch again',()=>watch(i),nav)
 button('Reset step',()=>practice(i,test,step),nav)
}
function reward(i){
 const replay=lights.has(i)
 lights.add(i)
 try{localStorage.setItem(storageKey()+'.meadow',JSON.stringify([...lights]))}
 catch{$('storage').textContent='Your lanterns will last until you reload.'}
 refresh()
 if(lights.size===8&&i===7){
  win()
  $('task').textContent='All eight lanterns are lit. The beacon is guiding everyone home! You earned 80 XP and the Mouse Master badge.'
  scene()
  button('Visit Mouse Meadow',mouse)
  celebration()
  return
 }
 stage(replay?'Lantern still shining!':'Lantern lit! +10 XP',lessons[i].reward)
 sound(390,.5,'triangle',1020)
 scene()
 const next=lessons.findIndex((_,n)=>!lights.has(n))
 if(next<0)button('Back to the meadow',mouse).className='gold'
 else button('Next · '+lessons[next].name,()=>learn(next)).className='gold'
}
