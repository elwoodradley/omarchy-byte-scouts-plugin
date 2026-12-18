const ranks=[[0,'New Recruit'],[5,'Camp Rookie'],[15,'Trail Scout'],[30,'Digital Explorer'],[45,'Camp Specialist'],[60,'Linux Ranger'],[75,'Computer Wizard'],[83,'Master Byte Scout']]
let progress,unit,stopDemo,room,historyText,wrongCount=0
function journeyKey(){return storageKey()+'.journey'}
function readJourney(){
 let data={}
 try{data=JSON.parse(localStorage.getItem(journeyKey()))||{}}catch{}
 progress=course.map((region,i)=>i?new Set(region.units.map((_,n)=>n).filter(n=>Array.isArray(data[i])&&data[i].includes(n))):lights)
}
function lessonCount(){return progress.reduce((sum,s)=>sum+s.size,0)}
function rank(){return ranks.filter(([n])=>lessonCount()>=n).at(-1)[1]}
function regionLength(i){return i?course[i].units.length:lessons.length}
function finished(i){return progress[i].size===regionLength(i)}
function nextRegion(){return missions.findIndex((_,i)=>!finished(i))}
function regionMap(){if(index===0)mouse();else region()}
function leaveStep(){
 if(stopDemo)stopDemo()
 stopDemo=null
 if('speechSynthesis' in window&&speechSynthesis.speaking)speechSynthesis.cancel()
}
function page(title,body,help=''){
 stage(title,body,help)
 $('label').textContent=missions[index][0]+' · '+progress[index].size+'/'+regionLength(index)+' · '+lessonCount()*10+' XP'
 $('trail').textContent='Trail map'
}
function region(){
 complete=false
 const c=course[index],cleared=finished(index)
 page(missions[index][0],cleared?c.ending:c.story)
 $('trail').hidden=true
 vista()
 const grid=element('div','')
 grid.id='lessons'
 const done=progress[index],next=c.units.findIndex((_,i)=>!done.has(i))
 c.units.forEach((u,i)=>{
  const last=i===c.units.length-1
  const locked=last&&done.size<i
  const b=button('',()=>locked?message('Complete the other lessons to unlock the rescue.'):explain(i),grid)
  b.className=done.has(i)?'lit':next===i?'gold':''
  element('small',done.has(i)?'✓ Done':locked?'Finish 1–'+i:last?'Rescue':(i+1)+' / '+c.units.length,b)
  element('strong',u.name,b)
 })
 if(index===8){
  const nav=element('nav','')
  button('Campfire recall',campfire,nav)
  button('Practice terminal',freeShell,nav)
  button('Make a file · touch',()=>{panel.close();ScoutOS.start('adventure',2)},nav).className='gold'
  button('ScoutOS terminal',()=>{panel.close();ScoutOS.start('terminal')},nav)
 }
 element('b',c.guide+' · '+(cleared?'Collected ':'Reward · ')+c.prize)
}
function explain(i){
 unit=i
 const c=course[index],u=c.units[i]
 page((i+1)+'. '+u.name,'Field guide · '+c.guide)
 briefing(u.why)
 if(index===8){
  const words=[...new Set(u.practice.filter(x=>x.kind==='shell').map(x=>x.answer.split(' ')[0]))]
  for(const word of words)element('code',word+'   '+memory[word])
 }
 const nav=element('nav','')
 button('Watch the demo →',demonstrate,nav).className='gold'
}
function answerOf(step){
 return Array.isArray(step.answer)?step.answer.join(step.kind==='order'?' → ':' + '):step.answer
}
function clue(step){
 if(step.kind==='shell')return shellTip(step.answer)
 if(step.kind==='crop')return 'Drag from above the top left to below the bottom right of the '+step.answer+'.'
 if(step.kind==='filter')return 'Type a short piece of “'+step.answer+'”, then choose that file.'
 if(step.kind==='keys')return 'Press '+step.answer+'. Hold modifier keys like Ctrl until you tap the last key.'
 return 'Try '+answerOf(step)+'.'
}
function demonstrate(){
 const u=course[index].units[unit]
 page('Watch · '+u.name,'Follow the example. You can replay it as often as you like.')
 const demo=element('div','')
 demo.id='example'
 const caption=element('p','',demo)
 const screen=element('div','',demo)
 const nav=element('nav','')
 button('Read again',()=>explain(unit),nav)
 button('Replay',demonstrate,nav)
 button('Practice →',()=>exercise(false),nav).className='gold'
 const steps=u.practice
 const sim=trainingRoom(steps[0].start)
 let n=0,log='',next,anim
 function play(){
  const step=steps[n]
  caption.textContent=step.goal
  screen.replaceChildren()
  const answer=answerOf(step)
  const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:Math.min(2600,600+answer.length*75)
  const row=element('div','',screen)
  row.className='demoRow'
  let update
  if(step.kind==='shell'||step.kind==='write'||step.kind==='filter'){
   const pre=element('pre','',row)
   const prefix=step.kind==='shell'?log+sim.path+' $ ':step.kind==='filter'?'Search · ':''
   const text=step.kind==='filter'?answer.split('.')[0].slice(0,4):answer
   update=f=>{
    pre.textContent=prefix+text.slice(0,Math.ceil(text.length*f))+(f<1?'▌':'')
    if(f===1){
     if(step.kind==='shell'){
      const result=sim.run(answer)
      log=prefix+answer+'\n'+(result?result+'\n':'')
      pre.textContent=log+sim.path+' $ ▌'
     }else if(step.kind==='filter')pre.textContent+=' → '+answer
    }
    pre.scrollTop=pre.scrollHeight
   }
  }else if(step.kind==='crop'){
   const picture=photoScene(row)
   const crop=element('div','',picture)
   crop.id='crop'
   Object.assign(crop.style,{left:'15%',top:'14%'})
   update=f=>{crop.style.width=34*f+'%';crop.style.height=64*f+'%'}
  }else{
   if(step.sample)element('p',step.sample,screen)
   const parts=step.kind==='keys'?answer.split('+'):Array.isArray(step.answer)?step.answer:[answer]
   const cells=parts.map(t=>element('kbd',t,row))
   update=f=>cells.forEach((cell,i)=>cell.classList.toggle('pressed',f>i/parts.length))
  }
  const start=performance.now()
  function frame(now){
   const f=duration?Math.max(0,Math.min(1,(now-start)/duration)):1
   update(f)
   if(f<1)anim=requestAnimationFrame(frame)
   else if(++n<steps.length)next=setTimeout(play,1900)
   else caption.textContent='✓ '+step.goal
  }
  frame(start)
 }
 stopDemo=()=>{clearTimeout(next);cancelAnimationFrame(anim)}
 play()
}
function shuffled(values){
 const a=values.slice()
 for(let n=a.length-1;n>0;n--){
  const i=Math.floor(Math.random()*(n+1))
  ;[a[n],a[i]]=[a[i],a[n]]
 }

 return a
}
function exercise(test){
 const data=course[index].units[unit]
 const steps=test?data.challenge:data.practice
 room=trainingRoom(steps[0].start)
 historyText=''
 practiceClip=''
 wrongCount=0
 function run(n){
  const step=steps[n]
  // Avoid repeating the command in the heading during recall.
  const title=test?(index===8?'Summit challenge':missions[index][0]+' challenge'):'Practice · '+data.name
  page(title,(steps.length>1?(n+1)+' / '+steps.length+' · ':'')+step.goal,clue(step))
  if(!test)element('p',clue(step)).className='coach'
  if(historyText||step.kind==='shell'){
   const log=element('pre',historyText)
   log.id='terminal'
   log.scrollTop=log.scrollHeight
  }
  const zone=element('div','')
  zone.className='exercise'
  let resolved=false
  function correct(){
   if(resolved||!zone.isConnected)return
   resolved=true
   handleKey=null
   if(step.kind==='shell'){
    runStep(room,$('terminal'),step.answer)
    historyText=$('terminal').textContent
   }
   if(step.kind==='shell'||step.kind==='keys'){
    zone.replaceChildren()
    message('')
    if(step.kind==='keys')element('code',keyResult(step),zone)
    element('strong','✓ '+(step.kind==='shell'?memory[step.answer.split(' ')[0]]:step.answer+' · '+step.goal),zone)
    button('Continue →',advance,zone).className='gold'
   }else advance()
  }
  function advance(){
   if(n+1<steps.length)return run(n+1)
   if(test)return awardUnit()
   page('Practice complete','Now solve a new task. You can ask for a hint or watch the example again.')
   button('Start challenge →',()=>exercise(true)).className='gold'
   button('Practice again',()=>exercise(false))
  }
  function wrong(msg){
   wrongCount++
   message(msg||(wrongCount>1?clue(step):'Look again at the goal. Try a different choice or use Hint.'))
  }
  renderAction(zone,step,correct,wrong)
  const nav=element('nav','')
  button('Watch again',demonstrate,nav)
  button('Restart task',()=>exercise(test),nav)
  button('Field guide',()=>explain(unit),nav)
 }
 run(0)
}
function renderAction(zone,s,correct,wrong){
 if(s.kind==='shell'||s.kind==='write'){
  if(s.kind==='shell')element('code',room.path+' $',zone)
  const field=input(s.label||'Type command here',value=>{
   const v=s.kind==='shell'?value.replace(/\s+/g,' '):value
   if(v===s.answer)return correct()
   wrong(s.kind==='shell'?shellError(v,s.answer):'Check the spelling, spaces and capital letters. '+(wrongCount?'Try '+s.answer+'.':''))
   field.select()
  })
  zone.append(field.form)
  field.maxLength=80
  field.spellcheck=false
  field.focus()
 }else if(s.kind==='keys'){
  element('p',s.sample,zone)
  const prompt=element('div','Press your keys here',zone)
  prompt.tabIndex=0
  prompt.className='keypad'
  prompt.focus()
  handleKey=e=>{
   if(['Shift','Control','Meta','Alt'].includes(e.key)||e.metaKey||e.altKey)return
   if(e.key==='Escape'&&s.answer!=='Escape')return
   if(e.key==='Tab'&&(!s.answer.endsWith('Tab')||e.target!==prompt))return
   if(e.key==='Enter'&&e.target.tagName==='BUTTON')return
   e.preventDefault()
   if(e.repeat)return
   const combo=(e.ctrlKey?'Ctrl+':'')+(e.shiftKey?'Shift+':'')+(e.key.length===1?e.key.toUpperCase():e.key)
   if(combo===s.answer)correct()
   else{prompt.textContent=combo;wrong('You pressed '+combo+'. Try again or ask for a hint.')}
  }
 }else if(s.kind==='crop'){
  photoExercise(zone,s.answer,correct,wrong)
 }else if(s.kind==='filter'){
  const field=element('input','',zone)
  field.placeholder='Search files'
  field.setAttribute('aria-label','Search files')
  if(unit===3)field.value='zzzz'
  const results=element('div','',zone)
  results.className='row'
  const values=shuffled(s.options)
  field.oninput=()=>{
   results.replaceChildren()
   const q=field.value.toLowerCase().trim()
   for(const name of values.filter(name=>name.toLowerCase().includes(q)))
    button(name,()=>!q?wrong('Enter a search first.'):name===s.answer?correct():wrong(),results)
   message(results.childElementCount?'':'No matches. Try a shorter search.')
  }
  field.oninput()
  field.focus();field.select()
 }else{
  const choices=element('div','',zone)
  choices.className='row'
  const chosen=new Set()
  const path=element('p','',zone)
  for(const option of shuffled(s.options)){
   const b=button(option,()=>{
    if(s.kind==='pick')return option===s.answer?correct():wrong()
    if(s.kind==='order'){
     if(option!==s.answer[chosen.size])return wrong('Which step should come next? You can use Hint.')
     b.disabled=true
     chosen.add(option)
     path.textContent=[...chosen].join(' → ')
     if(chosen.size===s.answer.length)correct()
    }else{
     if(chosen.has(option))chosen.delete(option)
     else chosen.add(option)
     b.setAttribute('aria-pressed',chosen.has(option))
    }
   },choices)
  }
  if(s.kind==='multi')button('Check selection',()=>chosen.size===s.answer.length&&s.answer.every(v=>chosen.has(v))?correct():wrong('Check what is highlighted. Click again to remove a choice.'),zone)
  else if(s.kind==='order')message('Choose the steps in order.')
 }
}
function awardUnit(){
 const set=progress[index],units=course[index].units
 const replay=set.has(unit)
 set.add(unit)
 try{localStorage.setItem(journeyKey(),JSON.stringify(progress.map((p,i)=>i?[...p]:[])))}
 catch{$('storage').textContent='Storage unavailable. Progress will last until you reload.'}
 refresh()
 if(finished(index)&&unit===units.length-1){
  win()
  $('task').textContent=course[index].ending+' Backpack reward · '+course[index].prize
  vista()
  celebration()
  return
 }
 page(replay?'Trail skill refreshed':'Trail skill earned · +10 XP',units[unit].name+' · '+rank())
 sound(440,.4,'triangle',980)
 vista()
 const next=units.findIndex((_,i)=>!set.has(i))
 if(next<0)button('Back to the trail',region)
 else button('Next · '+units[next].name,()=>explain(next)).className='gold'
}
// Each chapter has a landmark, a palette and a trail of repaired lights.
const landmarks=[
 [],
 ['#7ecab9','#ffe399','#20664e','folder'],
 ['#7ab7dd','#f7e3ad','#276289','radio'],
 ['#775582','#ffbc69','#49385c','glass'],
 ['#79c7d9','#edffdf','#157a72','camera'],
 ['#4c82aa','#ffd8ad','#245064','cloud'],
 ['#dd7752','#ffdf8b','#71412c','key'],
 ['#8a91c0','#f5e6eb','#3a5981','penguin'],
 ['#171638','#92528a','#213253','terminal']
]
const symbols={
 folder:['yyyy       ','ygggyyyyyyy','ygggggggggy','yyyyyyyyyyy','oyyyyyyyyyo','oyyyyyyyyyo','oyyyyyyyyyo','ooooooooooo'],
 radio:['         w','        w ','  gggggg  ','  gwwwgg  ','  gggggg  ','  gkkkkg  ','  gggggg  ','  gyyggg  ','  gggggg  '],
 glass:['  yyyy    ',' ybbbb y  ','ybwwbbby  ','ybwbbbby  ','ybbbbbby  ',' ybbbby   ','  yyyyoo  ','       oo ','        oo'],
 camera:['   gg    ','ggggggggg','gygkkkggg','ggkbwbkgg','ggkbbbkgg','gggkkkggg','ddddddddd'],
 cloud:['    www   ','   wwwww  ',' wwwwwwww ','wwwwwwwwww',' wwwwwwww ','   b  b   ','  b  b    '],
 key:['   yyyy  ','  yy  yy ','  yy  yy ','   yyyy  ','    yy   ','    yyyy ','    yy   ','    yyyy '],
 penguin:['   kkk   ','  kkkkk  ','  kwkwk  ','  kyyyk  ',' kwwwwwk ','kkwwwwwkk',' kwwwwwk ','  kkkkk  ',' yyy yyy '],
 terminal:['ggggggggggg','gkkkkkkkkkg','gkwkkkkkkkg','gkkwkkkkkkg','gkkkwkkkkkg','gkkwkkkkkkg','gkwkkwwwkkg','ggggggggggg']
}
function vista(){
 const view=element('canvas','')
 view.width=340;view.height=62;view.id='meadowView'
 const c=view.getContext('2d')
 const [top,bottom,ink,symbol]=landmarks[index]
 const sky=c.createLinearGradient(0,0,0,52)
 sky.addColorStop(0,top);sky.addColorStop(1,bottom)
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 rect(0,0,340,62,sky)
 for(let x=0;x<340;x++){
  const h=26+Math.round(10*Math.sin(x/31+index)+5*Math.sin(x/7))
  rect(x,h,1,45,ink+'88')
  rect(x,40+Math.round(5*Math.cos(x/16)),1,30,ink)
 }
 for(let i=0;i<24;i++){
  const x=(i*43+index*9)%340
  for(let y=0;y<13;y++)rect(x-(y>>2),29+y+(i%6),1+2*(y>>2),1,ink)
 }
 const palette={y:'#ffc74d',o:'#cb5a33',w:'#fff6d9',g:'#4aba88',k:'#192434',b:'#75d7f1',d:'#123829'}
 const art=symbols[symbol]
 art.forEach((line,y)=>[...line].forEach((v,x)=>{
  if(palette[v])rect(287+x*4,6+y*4,4,4,palette[v])
 }))
 for(let i=0;i<regionLength(index);i++){
  const x=12+Math.floor(i*264/regionLength(index))
  rect(x,43,3,13,'#482e27');rect(x-4,35,11,12,'#242f37')
  rect(x-2,37,7,8,progress[index].has(i)?'#ffe471':'#526375')
  rect(x-5,34,13,2,'#eb914a')
 }
}
function journal(){
 if(!panel.open)panel.showModal()
 task('Select a region to review its skills. A check means the scout completed the independent challenge.','')
 $('label').textContent='Scout journal · '+$('player').value
 $('name').textContent=rank()+' · '+lessonCount()+'/83 lessons'
 $('help').hidden=$('restart').hidden=true
 for(const [i,[title]] of missions.entries()){
  const section=element('details','')
  const units=i?course[i].units:lessons
  element('summary',title+' · '+progress[i].size+'/'+units.length+(finished(i)?' · '+(i?course[i].prize:'Beacon'):' '),section)
  for(const [j,u] of units.entries())element('p',(progress[i].has(j)?'✓ ':'○ ')+u.name,section)
 }
 element('b','Backpack · '+missions.filter((_,i)=>finished(i)).length+'/9 keepsakes')
 element('p',ranks.map(([n,title])=>n+' · '+title).join('   /   '))
}

function keyResult(step){
 const text=step.sample
 const effects={
  'Ctrl+C':'Original · '+text+'     Clipboard · '+text,
  'Ctrl+X':'Original · empty     Clipboard · '+text,
  'Ctrl+V':text.startsWith('Clipboard')?'Radio · SKY':text.replace('empty',practiceClip),
  'Ctrl+S':'Saved ✓  '+text,
  'Ctrl+A':'Selected · '+text,
  'Ctrl+Z':text.split(' → ')[0],
  'Ctrl+Shift+Z':text==='PINE'?'PINEE':'empty',
  ArrowLeft:text.replace(/(.)│/,'│$1'),
  ArrowRight:text.replace(/│(.)/,'$1│'),
  Backspace:text.replace(/.│/,'│'),
  Delete:text.replace(/│./,'│'),
  Tab:'Name   '+(text.startsWith('[Name]')?'[Scout]   Send':'Scout   [Send]'),
  'Shift+Tab':'Name   [Scout]   Send',
  Enter:'Choice confirmed ✓',Escape:'Menu closed ✓'
 }
 if(step.answer==='Ctrl+C'||step.answer==='Ctrl+X')practiceClip=text
 return effects[step.answer]
}
let practiceClip=''
function celebration(){
 if(lessonCount()!==83)return
 $('name').textContent='Master Byte Scout · Camp restored!'
 const sky=element('canvas','')
 sky.width=340;sky.height=68;sky.id='fireworks'
 const c=sky.getContext('2d')
 const start=performance.now()
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches
 let frame
 function paint(now){
  const t=still?1.45:(now-start)/1000
  c.fillStyle='#15284b';c.fillRect(0,0,340,68)
  for(let i=0;i<56;i++){c.fillStyle='#ffe4a5';c.fillRect(i*71%339,i*i%64,1,1)}
  for(let i=0;i<7;i++){
   const a=still?.62:(t+2-i*.26)%2
   c.fillStyle=['#ffbb41','#75eace','#ff9676'][i%3]
   for(let j=0;j<18;j++){
    const angle=j*Math.PI/9,r=26*Math.min(a,1)
    const x=24+i*48+Math.cos(angle)*r
    const y=26+(i%2)*9+Math.sin(angle)*r+9*a*a
    if(a<1.5)c.fillRect(Math.round(x),Math.round(y),2,2)
   }
  }
  if(!still&&t<5)frame=requestAnimationFrame(paint)
 }
 paint(start)
 stopDemo=()=>cancelAnimationFrame(frame)
}
