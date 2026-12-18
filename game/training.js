// All activities run against the current scout's practice desktop.
function createTraining({state,node,div,row,btn,field,sheet,closeLayer,speak,save,coach,begin,exit,signal,changeMode}){
 let active,proof
 const s=()=>state().data
 const ranks=['New','Rookie','Scout','Explorer','Ranger','Trail Master']
 const replace=(line,name)=>line.replaceAll('$',name)
 const names=['Acorn','Pebble','Birch','Cedar','Robin','Hazel','Willow','Finch','Maple','Poppy','Spruce','Ivy']
 const pick=list=>list[crypto.getRandomValues(new Uint32Array(1))[0]%list.length]
 function shuffled(list){
  const rest=[...list],result=[]
  while(rest.length)result.push(...rest.splice(rest.indexOf(pick(rest)),1))
  return result
 }
 function reset(){active=null;proof=null}
 function badge(i){
  const d=s()
  return d.badges[i]??={quiz:[],trials:[]}
 }
 function rangerFor(i){return rangerMail.findIndex(m=>m[2].includes(i))}
 function level(i){
  const b=badge(i)
  const stages=[s().finished.includes(i),b.quiz.length===3,b.trials.includes(0),s().patrols.includes(rangerFor(i)),b.trials.length===2]
  const first=stages.indexOf(false)
  return first<0?5:first
 }
 function checklist(parent,i,current){
  const list=div(parent,'route')
  skillCards[i][2].split('|').forEach((label,k)=>{
   const step=node(list,'span',(k<current?'✓ ':k===current?'▶ ':k+1+'. ')+label,k===current?'now':k<current?'past':'')
   if(k===current)step.setAttribute('aria-current','step')
  })
 }
 function demo(i,k,back){
  const box=sheet('Watch Pip · '+skillCards[i][0])
  const steps=skillCards[i][3].split('|')
  const [action,...after]=steps[k].split(' → ')
  node(box,'b','Step '+(k+1)+' of '+steps.length+' · '+skillCards[i][2].split('|')[k])
  const scene=div(box,'previewStep')
  const command=/^(touch|ls|cat|cd|pwd|mkdir|mv|echo|find|head|tail)\b/.test(action)
  const header=row(scene)
  header.append(ScoutArt.icon(command?'Terminal':demoTools[i][k]))
  node(header,'small',command?'Pip’s terminal':demoTools[i][k]+' · Watch Pip')
  const line=row(scene)
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  let delay=0
  if(command){
   node(line,'small','$')
   const typed=node(line,'strong','','demoCommand')
   for(const ch of action.replace('∣','|')){
    const letter=node(typed,'span',ch)
    if(!reduced)letter.animate([{opacity:0},{opacity:1}],{duration:60,delay,fill:'backwards'})
    delay+=45
   }
   const enter=node(line,'span','Enter','demoKey')
   if(!reduced)press(enter,delay)
   delay+=350
  }else{
   for(const label of action.split(' + ')){
    const target=node(line,'strong',label,'demoKey')
    if(!reduced)press(target,delay)
    delay+=420
   }
  }
  const result=node(scene,'p',after.join(' → '),'effect')
  result.style.animationDelay=delay+'ms'
  function press(target,wait){
   const pointer=node(target,'span','➤','pipPointer')
   pointer.setAttribute('aria-hidden','true')
   pointer.animate([{opacity:0,transform:'translate(12px,12px) rotate(-135deg)'},{opacity:1,transform:'rotate(-135deg)'},{opacity:0,transform:'rotate(-135deg)'}],{delay:wait,duration:600,fill:'both'})
   target.animate([{transform:'translateY(0)'},{transform:'translateY(4px)',background:'#ffce63',color:'#082221'}],
    {delay:wait,duration:260,fill:'forwards'})
  }
  const hint=rescues[i].steps[k].hint
  node(box,'p',hint)
  const buttons=row(box)
  if(k)btn(buttons,'← Back',()=>demo(i,k-1,back))
  if(k+1<steps.length)btn(buttons,'Watch next →',()=>demo(i,k+1,back),'primary')
  btn(buttons,'Try it myself',()=>{closeLayer();coach();signal({})},k+1===steps.length?'primary':'')
  btn(buttons,'Explain again',back)
  speak(buttons,hint)
 }
 function board(kind){
  const ranger=kind==='ranger'
  const box=sheet(ranger?'Ranger Missions':'Scout Challenges')
  const tabs=row(box)
  for(const [label,key] of [['Scout Challenges','scout'],['Ranger Missions','ranger'],['Mastery','mastery']])
   btn(tabs,label,()=>board(key),kind===key?'on':'')
  if(kind==='mastery'){
   box.querySelector('h2').textContent=playerName()+' · Skill mastery'
   node(box,'p','Earn each rank in order. Work ahead whenever you like. We remember your wins until you fill in earlier ranks.')
   node(box,'p','Rookie · Finish the rescue. Scout · Answer all three questions. Explorer · Solve the first task. Ranger · Finish the linked mission. Trail Master · Solve both task versions.','notice')
  }else node(box,'p',ranger?'Camp mail · Pick a letter. Solve the whole job your way on your own ScoutOS desktop. Pip has three hints if you need them.':'Pick a skill. Answer questions or solve a job on your desktop. You can try as often as you like.')
  const list=div(box,'book trainingList')
  if(ranger)rangerMail.forEach(([title,from,skills],i)=>{
   const b=btn(list,'',()=>brief(i))
   node(b,'strong',(s().patrols.includes(i)?'✓ ':s().runs['r'+i]?'Resume · ':'')+title)
   node(b,'small','From '+from+' · '+skills.map(j=>skillCards[j][0]).join(' · '))
  })
  else skillCards.forEach(([name],i)=>{
   const b=btn(list,'',()=>details(i))
   const r=level(i)
   node(b,'strong',name+' · '+ranks[r])
   const a=badge(i)
   node(b,'small',(s().finished.includes(i)?'✓ Rescue':'Rescue open')+' · '+a.quiz.length+'/3 questions · '+a.trials.length+'/2 tasks'+(s().patrols.includes(rangerFor(i))?' · ✓ Ranger':''))
   const marks=div(b,'marks')
   for(let j=0;j<5;j++)div(marks,j<r?'earned':'')
  })
  btn(box,'Camp map',exit)
 }
 function playerName(){return state().player}
 function details(i){
  const b=badge(i)
  const box=sheet(skillCards[i][0]+' · '+ranks[level(i)])
  const r=rangerFor(i)
  const line=(rank,title,done,go)=>btn(box,(done?'✓ ':'')+rank+' · '+title,go,rank===ranks[level(i)+1]?'primary':'')
  line('Rookie',rescues[i].title,s().finished.includes(i),()=>begin(i))
  line('Scout','Questions '+b.quiz.length+'/3',b.quiz.length===3,()=>quiz(i))
  line('Explorer','First desktop task',b.trials.includes(0),()=>startJob(i,false,0))
  line('Ranger',rangerMail[r][0],s().patrols.includes(r),()=>brief(r))
  line('Trail Master','Second desktop task',b.trials.includes(1),()=>startJob(i,false,1))
  btn(box,'All skills',()=>board('scout'))
 }
 function quiz(i,queue,fromRescue=false){
  const b=badge(i)
  if(!queue)queue=shuffled([0,1,2].filter(j=>b.quiz.length===3||!b.quiz.includes(j)))
  const [j,...rest]=queue
  const [prompt,answer,why]=skillCards[i][4+j]
  const name=fromRescue?'notes':pick(names)
  const box=sheet('Prove it · '+skillCards[i][0])
  node(box,'b',fromRescue?'Pip’s question':(rest.length+1)+' to go · '+(typeof answer==='string'?'Type your answer':'Choose one answer'))
  node(box,'p',replace(prompt,name),'lead')
  const choices=div(box,'answers')
  const feedback=node(box,'p','Take your time. You can try again.','notice')
  feedback.setAttribute('role','status')
  const actions=row(box)
  function check(value){
   const correct=Array.isArray(answer)?value===answer[0]:value.trim().toLowerCase()===answer.toLowerCase()
   if(!correct){
    feedback.textContent='Try again. '+why
    return
   }
   const before=level(i)
   if(!b.quiz.includes(j))b.quiz.push(j)
   if(fromRescue)proof=null
   save();coach()
   choices.replaceChildren()
   node(choices,'strong','✓ '+replace(value,name))
   feedback.textContent='You got it! '+why
   if(level(i)>before)node(choices,'b',skillCards[i][0]+' · '+ranks[level(i)]+' earned!')
   actions.replaceChildren()
   if(rest.length)btn(actions,'Next question →',()=>quiz(i,rest),'primary').focus()
   else if(fromRescue){
    btn(actions,'Back to Adventure',closeLayer,'primary').focus()
    btn(actions,'Try a desktop task',()=>startJob(i,false,0))
   }else{
    btn(actions,'Try a desktop task',()=>startJob(i,false,0),'primary').focus()
    btn(actions,'My skill',()=>details(i))
   }
  }
  if(Array.isArray(answer))for(const a of shuffled(answer))btn(choices,replace(a,name),()=>check(a))
  else{
   const form=node(choices,'form','','row')
   const input=field(form,'Your answer')
   input.className='grow';input.required=true
   node(form,'button','Check')
   form.onsubmit=e=>{e.preventDefault();check(input.value)}
   input.focus()
  }
  btn(actions,fromRescue?'Back to Adventure':'My skill',fromRescue?closeLayer:()=>details(i))
  speak(actions,replace(prompt,name))
 }
 function freshName(){
  const {disk}=state()
  const used=Object.values(s().runs).map(r=>r.name)
  const base=pick(names)
  let name=base,n=1
  while(used.includes(name)||disk.exists(homePath(name))||disk.exists(homePath(name+'.txt')))name=base+(++n)
  return name
 }
 function brief(i){
  const [title,from,,letter]=rangerMail[i]
  const box=sheet(title)
  const run=s().runs['r'+i]
  const name=run?.name||freshName()
  node(box,'b','Camp mail · From '+from)
  node(box,'p',replace(letter,name),'lead')
  node(box,'p','Use your own camp files. Choose any tools. You can ask for a hint or return to this letter later.')
  btn(box,run?'Resume mission':'Accept mission',()=>startJob(i,true,0,name),'primary')
  btn(box,'Other letters',()=>board('ranger'))
  speak(box,replace(letter,name))
 }
 function startJob(i,ranger,version,name){
  const key=ranger?'r'+i:'t'+i+'-'+version
  const v=s().runs[key]??={i,ranger,key,version,hints:0,name:name||practicals[i][0]?.[version]||freshName()}
  active=v;proof=null;changeMode()
  closeLayer();save();coach()
 }
 function instructions(v){
  if(v.ranger)return [rangerMail[v.i][3],...rangerMail[v.i][4]]
  if(v.i===11)return v.version?['Run the camp bell script in Radio.','Save echo Ding and echo Dong on separate lines in bell.txt in Home.']:['Lock the practice desktop and unlock it again.','Use the menu or the practice keyboard.']
  return practicals[v.i].slice(1,3)
 }
 function render(info,tools){
  const v=active
  if(!v)return false
  const {i,ranger}=v
  const title=ranger?rangerMail[i][0]:skillCards[i][0]
  node(info,'b',v.done?'✓ '+(ranger?'Ranger mission':'Challenge')+' complete!':(ranger?'Ranger · ':'Your turn · ')+title)
  const show=()=>ranger?board('ranger'):details(i)
  if(v.done){
   node(info,'p',ranger?'Thanks, '+playerName()+'! '+rangerMail[i][1]+' received your work.':title+' · '+badge(i).trials.length+' of 2 tasks solved. Keep going!')
   const subjects=ranger?rangerMail[i][2]:[i]
   const earned=subjects.filter(j=>level(j)>0).map(j=>skillCards[j][0]+' · '+ranks[level(j)])
   if(earned.length)node(info,'small',earned.join('   /   '))
   btn(tools,ranger?'More missions':'My skill',show,'primary')
   btn(tools,'Mastery',()=>board('mastery'))
  }else{
   const lines=instructions(v)
   node(info,'p',replace(lines[0],v.name))
   if(v.hints)node(info,'small',replace(lines[v.hints],v.name))
   if(ranger){
    const checks=rangerChecks(i,v,state())
    node(info,'small',checks.map(([label,ok])=>(ok?'✓ ':'○ ')+label).join(' · '),'jobChecks')
   }
   btn(tools,v.hints===lines.length-1?'Hide hint':v.hints?'Stronger hint':'Hint',()=>{v.hints=(v.hints+1)%lines.length;save();coach()})
   btn(tools,ranger?'Letters':'My skill',show)
   btn(tools,'Start over',()=>{
    const box=sheet('Try again?')
    node(box,'p','Start this job again with fresh hints. Your files and earned ranks stay with you.')
    btn(box,'Keep going',closeLayer)
    btn(box,'Restart job',()=>{delete s().runs[v.key];startJob(i,ranger,v.version,ranger?freshName():undefined)},'primary')
   })
  }
  btn(tools,'Camp map',exit)
  return true
 }
 function observe(e){
  const v=active
  if(!v||v.done)return
  const {i,key,ranger,version,name}=v
  if(ranger){
   if(e.shortcut==='Files')v.shortcut=true
   if(e.action==='move3'&&e.app==='Files')v.moved=true
   if(e.kind==='download')v.download=true
   if(e.letter===forecastText&&v.download)v.report=true
   if(e.letter==='08:30 Signal restored')v.log=true
   if(e.action==='tower'||e.action==='bell')v[e.action]=true
   if(!rangerChecks(i,v,state()).every(([,ok])=>ok)){save();coach();return}
   if(!s().patrols.includes(i))s().patrols.push(i)
  }else{
   if(!practicals[i][3](e,name,state()))return
   if(!badge(i).trials.includes(version))badge(i).trials.push(version)
  }
  delete s().runs[key]
  v.done=true
  sound(510,.22,'triangle',1020,s().volume/800)
  save();coach()
 }
 function finish(i){proof=i}
 function offer(info,tools){
  if(proof===null)return
  const i=proof
  node(info,'p','Prove it · '+skillCards[i][4][0].replaceAll('$','notes'),'proof')
  btn(tools,'Prove it',()=>quiz(i,[0],true),'primary')
 }
 return {quiz,board,reset,checklist,demo,finish,offer,render,observe}
}
