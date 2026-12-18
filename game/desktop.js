'use strict'
const ScoutOS=(()=>{
 const root=document.getElementById('scoutOS')
 const by=id=>document.getElementById(id)
 const home=ScoutDisk.home
 const baseApps=['Mail','Files','Editor','Terminal','Browser','Radio','Settings','Store','Trash','Clipboard','Keys','Handbook']
 let player,data,disk,term,key,mode,windows,desk,front,keyboard,timer,toastTimer,editor,folder,selected,managing,hidden,carry,web,webIndex,webHistory
 let misses=0,detour=false
 let hint=false,layer,launcherFocus,access=0
 const memorySaves=new Map()
 let lostSave=false,saveConflict=false
 function node(parent,tag,text='',cls=''){
  const e=document.createElement(tag)
  if(text)e.textContent=text
  if(cls)e.className=cls
  parent.append(e)
  return e
 }
 const div=(parent,cls)=>node(parent,'div','',cls)
 const row=parent=>div(parent,'row')
 const training=createTraining({
  node,div,row,btn,field,sheet,closeLayer,speak,save,coach,begin,exit,
  state:()=>({player,data,disk,windows,text:readText,recipeReady}),
  signal,changeMode:()=>{mode='job'}
 })
 function part(parent,id){const e=div(parent,'');e.id=id;return e}
 function btn(parent,text,on,cls=''){
  const b=node(parent,'button',text,cls)
  b.type='button'
  b.onclick=e=>attempt(()=>on(e))
  return b
 }
 function field(parent,placeholder,value=''){
  const f=node(parent,'input')
  f.value=value;f.placeholder=placeholder;f.setAttribute('aria-label',placeholder)
  f.spellcheck=false;f.autocomplete='off'
  return f
 }
 function tile(parent,name,icon,on,cls='tile'){
  const b=btn(parent,'',on,cls)
  b.title=name;b.setAttribute('aria-label',name)
  b.append(ScoutArt.icon(icon));node(b,'span',name)
  return b
 }
 function attempt(fn){
  try{return fn()}catch(error){
   if(layer){
    let warning=layer.querySelector('.warning')
    if(!warning)warning=node(layer.querySelector('.sheet'),'p','','warning')
    warning.textContent=error.message
   }else toast(error.message)
  }
 }
 function toast(text){
  const t=by('toast')
  if(!t)return
  clearTimeout(toastTimer)
  t.textContent=text;t.hidden=false
  toastTimer=setTimeout(()=>t.hidden=true,3300)
 }
 function save(){
  if(!data||saveConflict)return
  data.files=[...disk.files]
  memorySaves.set(key,data)
  try{
   if(lostSave)throw Error()
   localStorage.setItem(key,JSON.stringify(data))
  }catch{
   lostSave=true
   if(by('saveWarning'))by('saveWarning').hidden=false
  }
 }
 function read(player){
  key='bytescouts.os.1.'+player
  lostSave=false;saveConflict=false
  let previous=memorySaves.get(key)||{}
  try{
   if(!memorySaves.has(key))previous=JSON.parse(localStorage.getItem(key)||'null')||{}
   disk=new ScoutDisk(previous.files,diskChanged)
  }catch{
   lostSave=true
   disk=new ScoutDisk(undefined,diskChanged)
   previous={}
  }
  data={badges:{},patrols:[],runs:{},theme:'Forest',sky:'Dawn',wifi:false,volume:60,clock:false,game:false,words:[],finished:[],steps:{},clips:[],sent:[],notifications:[],...previous}
  term=new ScoutShell(disk,player)
  folder=home;selected='';managing=false;hidden=false;carry=null
  editor=data.draft||{path:'',name:'',text:'',dirty:false}
  windows=[];desk=1;front=null;keyboard=[]
  web='camp.test';webHistory=[web];webIndex=0
  hint=false
 }
 window.addEventListener('storage',e=>{
  if(!e.key?.startsWith('bytescouts.os.1.'))return
  memorySaves.delete(e.key)
  if(e.key!==key||root.hidden)return
  saveConflict=true
  const s=sheet('This scout is playing in another window',true)
  node(s,'p','The other window just saved new progress. Close that window before playing here to keep your work together.')
  btn(s,'Back to camp',exit).focus()
 })
 function start(which='adventure',mission){
  if(!root.hidden)exit()
  player=by('player').value
  read(player)
  training.reset()
  mode=which
  window.scrollTo(0,0)
  root.hidden=false;document.body.classList.add('playing')
  root.dataset.theme=data.theme
  root.replaceChildren()
  node(root,'canvas').id='sky'
  part(root,'topbar')
  const screen=part(root,'screen')
  part(screen,'tiles')
  part(root,'dock')
  part(root,'coach')
  const toastEl=part(root,'toast')
  toastEl.setAttribute('role','status');toastEl.hidden=true
  const warning=part(root,'saveWarning')
  warning.textContent='Save unavailable. This session is temporary.'
  warning.hidden=!lostSave
  timer=setInterval(updateClock,15000)
  paint()
  if(which==='adventure'){
   if(mission!==undefined)begin(mission)
   else if(current())begin(data.active)
   else if(!data.finished.length)begin(0)
   else openMail()
  }else if(which==='terminal')launch('Terminal')
  else if(which==='book')book()
  else if(which==='scout'||which==='ranger'){
   mode='free';coach();training.board(which)
  }
 }
 function exit(){
  clearInterval(timer);clearTimeout(toastTimer)
  closeLayer()
  save()
  root.hidden=true;document.body.classList.remove('playing')
  root.replaceChildren()
  by('adventure').focus()
  updateSummary()
 }
 function updateSummary(){
  const k='bytescouts.os.1.'+by('player').value
  try{
   const d=memorySaves.get(k)||JSON.parse(localStorage.getItem(k))||{}
   by('rescues').textContent=(d.finished||[]).length+'/'+rescues.length+' rescues'
  }catch{by('rescues').textContent='ScoutOS'}
 }
 function syncMail(){
  update('Mail')
  if(by('alertCount'))by('alertCount').textContent='Alerts '+data.notifications.length
 }
 function notify(text){
  data.notifications.unshift(text)
  data.notifications=data.notifications.slice(0,15)
  save();toast(text)
  if(by('alertCount'))by('alertCount').textContent='Alerts '+data.notifications.length
 }
 function closeLayer(){
  if(!layer)return
  layer.remove();layer=null
  for(const child of root.children)child.inert=false
  if(launcherFocus?.isConnected)launcherFocus.focus()
  if('speechSynthesis'in window&&speechSynthesis.speaking)speechSynthesis.cancel()
 }
 function sheet(title,locked=false){
  closeLayer()
  launcherFocus=document.activeElement
  for(const child of root.children)child.inert=true
  layer=div(root,'shade')
  const box=div(layer,'sheet')
  box.setAttribute('role','dialog');box.setAttribute('aria-label',title);box.setAttribute('aria-modal','true')
  const head=row(box)
  node(head,'h2',title);div(head,'spacer')
  if(!locked){
   btn(head,'Close',closeLayer).focus()
   layer.onpointerdown=e=>{if(e.target===layer)closeLayer()}
  }else{layer.dataset.locked='yes';box.tabIndex=-1;box.focus()}
  return box
 }
 function ask(title,label,initial,submit){
  const s=sheet(title)
  const form=node(s,'form','','row')
  const f=field(form,label,initial)
  f.maxLength=64;f.required=true;f.focus();f.select()
  node(form,'button','OK','primary')
  form.onsubmit=e=>{
   e.preventDefault()
   const old=layer
   attempt(()=>{submit(f.value);if(old===layer)closeLayer()})
  }
 }
 function speak(parent,text){
  if(!('speechSynthesis'in window))return
  const voice=speechSynthesis.getVoices().find(v=>v.localService&&/^en/i.test(v.lang))
  if(!voice)return
  btn(parent,'Listen',()=>{
   speechSynthesis.cancel()
   const msg=new SpeechSynthesisUtterance(text)
   msg.voice=voice;msg.rate=.86;msg.volume=data.volume/100
   speechSynthesis.speak(msg)
  })
 }
 function word(parent,name){
  btn(parent,name,()=>{
   if(!data.words.includes(name)){data.words.push(name);save()}
   const sheet=parent.closest('.sheet')
   let def=sheet.querySelector('.definition')
   if(!def){
    def=div(sheet,'definition notice')
    parent.after(def)
   }
   def.replaceChildren()
   node(def,'b',name)
   node(def,'p',scoutWords[name])
   speak(def,scoutWords[name])
  },'word')
 }
 function explain(parent,text,terms){
  const p=node(parent,'p',text,'lead')
  const words=row(parent)
  node(words,'small','Tap a word')
  for(const w of terms)word(words,w)
  speak(words,text)
  return p
 }
 function book(initial=''){
  const returnTo=current()
  const s=sheet('Scout Handbook')
  if(returnTo)btn(s,'← Back to mission',closeLayer,'return')
  const search=field(s,'Search the handbook',initial)
  const tabs=row(s)
  const list=div(s,'book')
  function draw(){
   const q=search.value.trim().toLowerCase()
   list.replaceChildren()
   for(const [name,definition] of Object.entries(scoutWords)){
    if(q&&!name.toLowerCase().includes(q))continue
    const known=data.words.includes(name)
    const entry=node(list,'details')
    node(entry,'summary',(known?'✓ ':'')+name)
    node(entry,'p',definition)
    speak(entry,definition)
    entry.ontoggle=()=>{if(entry.open&&!data.words.includes(name)){data.words.push(name);save()}}
    if(q===name.toLowerCase())entry.open=true
   }
   for(const [v,r] of Object.entries(commandBook)){
    if(q&&!v.includes(q)&&!r.title.toLowerCase().includes(q))continue
    const entry=node(list,'details')
    node(entry,'summary',v+' · '+r.title)
    node(entry,'p',r.meaning)
    node(entry,'pre',r.example,'code')
    speak(entry,r.meaning)
    if(q===v)entry.open=true
   }
   if(!list.children.length)node(list,'p','Try a shorter word like file or cat.')
  }
  search.oninput=draw
  btn(tabs,'All words',()=>{search.value='';draw()})
  btn(tabs,'Campfire quiz',()=>{
   const pool=data.words.length>=3?data.words:Object.keys(scoutWords)
   const question=shuffled(pool)[0]
   list.replaceChildren()
   node(list,'p',wordRiddles[question],'guideText')
   const reply=node(list,'p')
   for(const option of shuffled([question,...shuffled(pool.filter(w=>w!==question)).slice(0,2)])){
    btn(list,option,()=>{reply.textContent=option===question?'✓ Yes! '+question:'Try another word.'})
   }
  })
  btn(tabs,'Practice keys',()=>keyGame())
  node(tabs,'small',data.words.length+' words discovered')
  draw()
  search.focus();search.select()
 }
 function readText(name){const p=homePath(name);return disk.exists(p)&&!disk.dir(p)?disk.read(p):''}
 function recipeReady(){return readText('Weather/weather.cfg')===ScoutDisk.seeds['Archives/weather.cfg']&&readText('Archives/weather.cfg')===ScoutDisk.seeds['Archives/weather.cfg']}
 function together(...names){return names.every(name=>windows.some(w=>w.app===name&&w.desk===desk))}
 function completed(i){return data.finished.includes(i)}
 function stepNo(){return data.active===data.review?(data.reviewStep||0):(data.steps[data.active]||0)}
 function current(){return mode==='adventure'&&Number.isInteger(data.active)&&(!completed(data.active)||data.active===data.review)?rescues[data.active]:null}
 function begin(i){
  training.reset()
  misses=0;detour=false
  mode='adventure';data.active=i;hint=false
  if(data.review!==i)delete data.review
  if(completed(i)&&data.review!==i){
   coach()
   const s=sheet(rescues[i].title+' · Completed')
   node(s,'p','Replay the steps on your current desktop. Your rescued light and files stay safe. If you already made the file, touch keeps its words.')
   btn(s,'Replay steps',()=>{data.review=i;data.reviewStep=0;begin(i)},'primary')
   return
  }
  const r=rescues[i]
  data.words=[...new Set([...data.words,...r.words])]
  save()
  coach()
  const s=sheet(r.title)
  node(s,'b','Discover · Mission '+(i+1)+' of '+rescues.length+' · From '+r.from)
  node(s,'strong',skillCards[i][1],'lead')
  explain(s,r.story,r.words)
  training.checklist(s,i,stepNo())
  node(s,'p','Try it · '+r.steps[stepNo()].text,'notice')
  btn(s,'Watch Pip',()=>training.demo(i,stepNo(),()=>begin(i)))
  btn(s,'Let’s go →',()=>{closeLayer();signal({})},'primary')
  if(stepNo()>0)btn(s,'Start this rescue over',()=>{
   if(data.review===i)data.reviewStep=0
   else data.steps[i]=0
   begin(i)
  })
 }
 function openMail(){
  const s=sheet('Camp mail')
  node(s,'p','Choose any rescue. Your work and the next step are saved for each one.')
  mailList(div(s,'book'))
 }
 function mailList(list){
  rescues.forEach((r,i)=>{
   const b=btn(list,(completed(i)?'✓ ':i+1+'. ')+r.title,()=>{
    if(!completed(i))return begin(i)
    const review=sheet(r.title)
    explain(review,r.story,r.words)
    for(const step of r.steps)node(review,'p','✓ '+step.text)
    btn(review,'Prove it',()=>training.quiz(i),'primary')
    btn(review,'Replay mission',()=>begin(i))
    btn(review,'Back to mail',openMail)
   },'item')
   div(b,'spacer')
   node(b,'small',r.from+' · '+(data.steps[i]||0)+'/'+r.steps.length)
  })
 }
 const dockTool=name=>'#dock [title="'+name+'"]'
 const beginnerTargets=[
  ['#superKey','#topbar [data-apps]',dockTool('Mail')],
  [dockTool('Files'),dockTool('Editor')],
  [dockTool('Terminal'),'.command','.command',dockTool('Files'),'[data-app=Editor] textarea',dockTool('Terminal')]
 ]
 function coach(){
  const el=by('coach')
  el.replaceChildren()
  const pip=node(el,'canvas','','pip')
  pip.width=20;pip.height=22
  pip.getContext('2d').drawImage(by('mascot'),0,0)
  const info=div(el,'advice'),tools=div(el,'tools')
  el.scrollTop=0
  root.querySelectorAll('.guideTarget').forEach(b=>b.classList.remove('guideTarget'))
  if(training.render(info,tools))return
  const r=current()
  if(r){
   const n=stepNo(),step=r.steps[n]
   node(info,'b','Mission '+(data.active+1)+' / '+rescues.length+' · '+r.title)
   node(info,'strong',skillCards[data.active][1],'objective')
   training.checklist(info,data.active,n)
   const cue=misses>=3?'Want a hand? ':detour?'You found Mail another way! Let’s practice opening it from the menu too. ':''
   const copy=node(info,'p',cue+(hint?step.hint:step.text))
   const target=beginnerTargets[data.active]?.[n]
   if(target)root.querySelector(target)?.classList.add('guideTarget')
   copy.setAttribute('role','status')
   btn(tools,hint?'Show goal':'I’m stuck',()=>{hint=!hint;misses=0;coach()})
   btn(tools,'Show me',()=>training.demo(data.active,n,()=>begin(data.active)))
   btn(tools,'Explain again',()=>begin(data.active))
   btn(tools,'Missions',openMail,'primary')
   speak(tools,hint?step.hint:step.text)
  }else{
   const all=data.finished.length===rescues.length
   node(info,'b',mode==='adventure'?(all?'Camp restored!':'Mission complete!'):'Free play · '+player)
   node(info,'p',mode==='adventure'?(all?'Lights, weather, radio and camp bell are back. You saved Camp Byte!':'A new light is on. Check camp mail for the next rescue.'):'Explore your own camp computer. It only changes the game. Use the on-screen Super button to try Omarchy shortcuts.')
   if(mode==='adventure')training.offer(info,tools)
   const next=Number.isInteger(data.active)&&!completed(data.active)?data.active:rescues.findIndex((_,i)=>!completed(i))
   if(next>=0)btn(tools,mode==='adventure'?'Next rescue →':'Adventure →',()=>begin(next),'primary')
   btn(tools,'Camp mail',openMail)
  }
  if(!r)btn(tools,'Challenges',()=>training.board('scout'))
  btn(tools,'Handbook',()=>book())
  btn(tools,'Camp map',exit)
 }
 function signal(event){
  if(mode==='job')return training.observe(event)
  const r=current()
  if(!r)return
  const n=stepNo()
  if(!r.steps[n].check(event,{data,disk,together,recipeReady,text:readText})){
   if(data.active===0&&event.open==='Mail'&&n<2){
    detour=true;coach()
   }else if((event.open||event.cmd||event.failed)&&++misses===3){
    hint=true;coach()
   }
   return
  }
  misses=0;detour=false
  if(data.review===data.active)data.reviewStep=n+1
  else data.steps[data.active]=n+1
  hint=false
  const done=n+1===r.steps.length
  if(done){
   if(!completed(data.active))data.finished.push(data.active)
   training.finish(data.active)
   delete data.review
   notify('✓ '+r.title+' · '+data.finished.length+'/'+rescues.length+' rescues')
   drawSky()
  }
  syncMail()
  sound(done?610:450,.22,'triangle',done?1150:650,data.volume/800)
  save();coach()
  // Some tasks concern an existing file or setting. Don't require undoing it first.
  if(!done)signal({})
 }
 function diskChanged(event){
  if(event.from){
   const shift=p=>p===event.from||p.startsWith(event.from+'/')?event.path+p.slice(event.from.length):p
   if(event.kind!=='copy'){
    term.cwd=shift(term.cwd);folder=shift(folder)
    if(editor.path){
     const old=editor.path
     editor.path=shift(old)
     if(old!==editor.path)editor.name=disk.name(editor.path)
    }
   }
  }
  if(event.path===editor.path&&!editor.dirty)editor.text=disk.read(editor.path)
  data.draft={...editor}
  save()
  if(!term.busy)signal(event)
  const prompt=by('shellPath');if(prompt)prompt.textContent=term.prompt
 }
 function drawSky(){ScoutArt.landscape(by('sky'),data.sky,data.finished.length)}
 function paint(){
  drawSky()
  bar();layout();dock();coach()
 }
 function updateClock(){
  const c=by('clock-label')
  if(c)c.textContent=new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})
 }
 function windowPicker(){
  const list=sheet('Open windows')
  if(!windows.length)node(list,'p','No windows yet. Open an app from the bottom row.')
  for(const w of windows)btn(list,w.app+' · Desk '+w.desk,()=>launch(w.app))
  node(list,'p','Your most recent windows fit side by side. Pick another one to bring it back.')
 }
 function bar(){
  const top=by('topbar');top.replaceChildren()
  btn(top,'Super',()=>practiceKey('Super'),'primary').id='superKey'
  btn(top,'ScoutOS',menu,'brand')
  for(let n=1;n<=3;n++){
   const b=btn(top,n+'',()=>changeDesk(n),n===desk?'desk on':'desk')
   b.title='Workspace '+n+' · Super + '+n
   if(windows.some(w=>w.desk===n))b.classList.add('busy')
  }
  btn(top,'Apps',apps).dataset.apps='yes'
  if(windows.length)btn(top,'Windows '+windows.length,windowPicker)
  div(top,'spacer')
  if(data.clock){node(top,'b').id='clock-label';updateClock()}
  btn(top,data.wifi?'Camp Net':'Offline',()=>launch('Settings'))
  btn(top,'Alerts '+data.notifications.length,()=>{
   const s=sheet('Notifications')
   for(const note of data.notifications)node(s,'p',note,'notice')
   if(!data.notifications.length)node(s,'p','New camp messages will appear here.')
  }).id='alertCount'
  btn(top,'Keys',()=>launch('Keys'))
  btn(top,'Map',exit)
  const pad=part(top,'keyboard')
  pad.hidden=true
 }
 function dock(){
  const d=by('dock');d.replaceChildren()
  for(const name of ['Mail','Files','Terminal','Editor','Browser','Radio','Settings','Store']){
   tile(d,name,name,()=>launch(name),together(name)?'on':'')
  }
 }
 // Repeat the current goal inside the launcher, where the desktop is dimmed.
 function guideMenu(box,first){
  const r=current()
  if(!r)return
  const line=node(box,'p',r.steps[stepNo()].text,'notice')
  first.before(line)
  if(data.active===0){
   const target=stepNo()===1?'Apps':stepNo()===2?'Mail':''
   box.querySelector('[title="'+target+'"]')?.classList.add('primary')
  }
 }
 function menu(){
  keyboard=[];by('keyboard').hidden=true
  const s=sheet('Omarchy menu · ScoutOS')
  const grid=div(s,'apps')
  for(const [name,app,handler] of [
   ['Apps','Store',apps],['Files','Files'],['Terminal','Terminal'],['Settings','Settings'],['Store','Store'],
   ['Clipboard','Clipboard'],['Trash','Trash'],['Screenshot','Camera',shot],['Keys','Keys'],['Lock','Keys',lock],['System','Settings',power]
  ])tile(grid,name,app,()=>{closeLayer();handler?handler():launch(app)})
  node(s,'p','Real Omarchy uses Super + Space for its menu. These buttons practice inside the game.')
  signal({action:'menu'})
  guideMenu(s,grid)
 }
 function apps(){
  const s=sheet('Apps · Find a tool')
  const query=field(s,'Search apps')
  const list=div(s,'apps')
  function filterApps(){
   list.replaceChildren()
   const names=data.game?[...baseApps,'Fireflies']:baseApps
   for(const name of names.filter(v=>v.toLowerCase().includes(query.value.toLowerCase())))tile(list,name,name,()=>{closeLayer();launch(name)})
  }
  query.oninput=filterApps
  query.onkeydown=e=>{if(e.key==='Enter')list.querySelector('button')?.click()}
  filterApps();query.focus();signal({action:'apps'})
  guideMenu(s,query)
 }
 function practiceKey(key){
  const pad=by('keyboard')
  if(key==='Super'){
   if(!pad.hidden){pad.hidden=true;keyboard=[];return}
   keyboard=['Super']
  }else if(['Ctrl','Shift','Alt'].includes(key)){
   if(keyboard.includes(key))keyboard=keyboard.filter(k=>k!==key)
   else keyboard.push(key)
  }else{
   const chord=key==='Print'?['Print']:[...keyboard,key]
   const found=keyGuide.find(([keys])=>{
    const parts=keys.split(' + ')
    return parts.length===chord.length&&parts.every(k=>chord.includes(k))
   })
   if(!found){toast('Try another combination. See Keys for ideas.');keyboard=['Super']}
   else{pad.hidden=true;keyboard=[];shortcut(found[2]);signal({shortcut:found[2]});return}
  }
  pad.hidden=false;pad.replaceChildren()
  node(pad,'p',keyboard.join(' + ')+' · Practice here. The real Super key controls your real computer.')
  for(const k of ['Ctrl','Shift','Alt','Space','Return','1','2','3','Left','Right','F','B','N','W','K','T','V','L','Escape','Print']){
   btn(pad,k,()=>practiceKey(k),keyboard.includes(k)?'on':current()===rescues[0]&&stepNo()===0&&k==='Space'?'primary':'')
  }
  btn(pad,'Cancel',()=>practiceKey('Super'))
 }
 function shortcut(action){
  if(action==='left'||action==='right'){
   const tiles=windows.filter(w=>w.el?.isConnected&&!w.float)
   const w=action==='left'?tiles[0]:tiles.at(-1)
   if(w){focus(w);w.el.querySelector('textarea,input,button')?.focus()}
   else toast('Open a tiled window first.')
   return
  }
  if(['1','2','3'].includes(action))return changeDesk(Number(action))
  if(action.startsWith('move'))return move(front,Number(action.at(-1)))
  const actions={menu,apps,lock,power,shot,theme:()=>launch('Settings'),background:()=>launch('Settings'),
   full:()=>toggle(front,'full'),float:()=>toggle(front,'float'),close:()=>closeWindow(front)}
  if(actions[action])actions[action]()
  else launch(action)
 }
 function lock(){
  const s=sheet('ScoutOS locked',true)
  node(s,'p','Only this pretend desktop is paused. Real Omarchy uses Super + Ctrl + L to lock the computer.')
  btn(s,'Unlock',()=>{closeLayer();signal({action:'unlock'})},'primary').focus()
 }
 function power(){
  const s=sheet('ScoutOS power')
  node(s,'p','These controls affect only the camp computer. Saved files stay on your scout card.')
  btn(s,'Lock',lock)
  btn(s,'Shut down ScoutOS',exit)
 }
 function focus(w){
  front=w
  if(w)w.seen=++access
  for(const win of windows)win.el?.classList.toggle('focus',win===w)
  if(w?.float&&w.el)w.el.style.zIndex=2
  for(const win of windows)if(win!==w&&win.float&&win.el)win.el.style.zIndex=1
 }
 function changeDesk(n){
  desk=n;front=windows.filter(w=>w.desk===desk).sort((a,b)=>b.seen-a.seen)[0]
  layout();bar();dock()
  signal({action:'desk'+n})
 }
 function move(w,to){
  if(!w)return toast('First open a window.')
  for(const other of windows)if(other.desk===to)other.full=false
  w.desk=to;w.full=false;w.float=false;w.seen=++access
  changeDesk(to);focus(w)
  signal({action:'move'+to,app:w.app})
 }
 function closeWindow(w){
  if(!w)return
  windows=windows.filter(win=>win!==w)
  if(w.app==='Editor'&&editor.dirty)toast('Your draft is still in Editor. Press Save to update the file.')
  changeDesk(desk)
 }
 function toggle(w,kind){
  if(!w)return toast('First open a window.')
  w[kind]=!w[kind]
  if(kind==='full')w.float=false
  else w.full=false
  focus(w);layout()
  if(w.float)signal({action:'floated'})
 }
 function launch(app){
  if(app==='Handbook')return book()
  if(layer)closeLayer()
  let w=windows.find(v=>v.app===app)
  if(!w){
   w={app,desk,float:false,full:false,x:8,y:8}
   windows.push(w)
  }
  desk=w.desk
  for(const other of windows)if(other!==w&&other.desk===desk)other.full=false
  front=w;w.seen=++access
  layout();bar();dock()
  signal({open:app})
  const target=w.el.querySelector('input.command,textarea')
  if(target)target.focus()
  if(w.el)w.el.scrollIntoView({block:'nearest'})
 }
 function layout(){
  const tiles=by('tiles')
  tiles.replaceChildren()
  const thisDesk=windows.filter(w=>w.desk===desk)
  const full=thisDesk.find(w=>w.full)
  const limit=window.innerWidth<741?1:2
  const recent=thisDesk.slice().sort((a,b)=>b.seen-a.seen).slice(0,limit)
  const visible=full?[full]:thisDesk.filter(w=>recent.includes(w))
  const count=visible.filter(w=>!w.float).length
  tiles.style.setProperty('--cols',count<2?1:2)
  tiles.className=(count===3?'three':count>4?'many':'')
  if(!visible.length){
   const welcome=div(tiles,'desktopWelcome')
   node(welcome,'b',player+' · Workspace '+desk)
   node(welcome,'h2','ScoutOS')
   node(welcome,'p','Omarchy Computer Club')
   const actions=row(welcome)
   btn(actions,'Open camp mail',openMail,'primary')
   btn(actions,'Find an app',apps)
   return
  }
  for(const w of visible){
   const box=w.el=div(tiles,'app'+(w.float?' float':''))
   box.dataset.app=w.app
   box.onpointerdown=()=>focus(w)
   box.onfocusin=()=>focus(w)
   const header=div(box,'titlebar')
   node(header,'strong',w.app)
   btn(header,w.float?'Tile':'Float',()=>toggle(w,'float'))
   btn(header,'Move',()=>{
    const dest=sheet('Move '+w.app+' to another desk')
    for(let n=1;n<=3;n++)btn(dest,'Workspace '+n,()=>{closeLayer();move(w,n)})
   })
   const max=btn(header,w.full?'▣':'□',()=>toggle(w,'full'))
   max.title=w.full?'Restore window':'Full screen'
   max.setAttribute('aria-label',max.title)
   btn(header,'×',()=>closeWindow(w)).setAttribute('aria-label','Close '+w.app)
   if(w.float){
    const pos=()=>{
     box.style.left=Math.max(0,Math.min(by('screen').clientWidth-box.offsetWidth,w.x))+'px'
     box.style.top=Math.max(0,Math.min(by('screen').clientHeight-box.offsetHeight,w.y))+'px'
    }
    pos()
    let offset
    header.onpointerdown=e=>{
     if(e.target.closest('button'))return
     offset=[e.clientX-box.offsetLeft,e.clientY-box.offsetTop]
     header.setPointerCapture(e.pointerId)
    }
    header.onpointermove=e=>{if(offset){w.x=e.clientX-offset[0];w.y=e.clientY-offset[1];pos()}}
    header.onpointerup=header.onpointercancel=()=>offset=null
   }
   w.body=div(box,'inside')
   drawWindow(w)
  }
  focus(visible.includes(front)?front:visible.at(-1))
 }
 function drawWindow(w){
  w.body.replaceChildren()
  const views={Files:files,Editor:edit,Terminal:terminal,Mail:mail,Settings:settings,Store:store,
   Trash:trash,Browser:browser,Radio:radio,Clipboard:clipboard,Keys:keysWindow,Fireflies:puzzle}
  views[w.app](w.body,w)
 }
 function update(...apps){
  for(const w of windows)if(apps.includes(w.app)&&w.body?.isConnected)drawWindow(w)
 }
 function updateFiles(){
  update('Files','Trash','Editor','Browser','Radio')
 }
 function keyGame(round=0){
  const s=sheet('Omarchy · Shortcut trail')
  const [question,answer,why]=keyDrills[round]
  node(s,'b','Round '+(round+1)+' / '+keyDrills.length+' · '+(data.keys||[]).length+' mastered')
  node(s,'p',question,'lead')
  node(s,'p','Click the pictured keys one at a time. On your real keyboard you would hold them together. Use only these practice keys here.')
  const pressed=node(s,'div','Start with Super','code')
  const pad=div(s,'practicePad')
  const explain=node(s,'div',why,'notice')
  const actions=row(s)
  const combo=answer.split(' + ')
  const selection=[]
  function tryKey(k,b){
   if(selection.length>=combo.length)return
   if(combo[selection.length]!==k){
    explain.textContent='Good try. Next, choose '+combo[selection.length]+'. '+why
    return
   }
   b.classList.add('on')
   selection.push(k)
   pressed.textContent=selection.join(' + ')
   explain.textContent=why
   sound(260+100*selection.length,.14,'sine',440,data.volume/800)
   if(selection.length===combo.length){
    if(!data.keys)data.keys=[]
    if(!data.keys.includes(round))data.keys.push(round)
    save()
    pressed.textContent='✓ '+answer
    actions.replaceChildren()
    btn(actions,round===keyDrills.length-1?'Finish trail':'Next shortcut →',()=>{
     if(round+1<keyDrills.length)return keyGame(round+1)
     const end=sheet('Shortcut Scout')
     node(end,'p','You practiced all '+keyDrills.length+' shortcuts. Try them in ScoutOS with the Super button at the top left.','lead')
     btn(end,'Back to my desktop',closeLayer,'primary')
    },'primary').focus()
   }
  }
  for(const line of ['1 2 3','Q W T','A F K L Return','Shift Z V B N','Ctrl Super Alt Space']){
   const r=row(pad)
   for(const k of line.split(' ')){
    const b=btn(r,k,()=>tryKey(k,b))
    if(k==='Space')b.classList.add('grow')
   }
  }
  btn(actions,'Show me',()=>{
   for(const b of pad.querySelectorAll('button'))if(combo.includes(b.textContent))b.classList.add('hintkey')
   explain.textContent=answer+' · '+why
  })
  btn(actions,'Try again',()=>keyGame(round))
 }
 function keysWindow(body){
  btn(body,'Practice 15 shortcuts',()=>keyGame(),'primary')
  node(body,'p','A shortcut lets you do a job with a few keys. Click a row to try it inside ScoutOS. Your real Super key runs commands on your real desktop.')
  for(const [combo,name,key] of keyGuide){
   const b=btn(body,'',()=>shortcut(key),'row')
   node(b,'strong',combo);div(b,'spacer');node(b,'span',name)
  }
 }
 function saveDraft(){
  data.draft={...editor}
  save()
 }
 function replaceDraft(action){
  if(!editor.dirty)return action()
  const s=sheet('You have a note in progress')
  node(s,'p','Save the draft first or choose to leave it behind.')
  btn(s,'Back to my draft',()=>{closeLayer();launch('Editor')},'primary')
  btn(s,'Discard the draft and continue',()=>{closeLayer();action()})
 }
 function openFile(p){
  if(disk.dir(p)){
   folder=p;selected='';managing=false;update('Files')
   return
  }
  if(disk.read(p).startsWith('SCOUT SNAP ')&&p.includes('.png')){
   const s=sheet(disk.name(p))
   const pic=node(s,'canvas','','shot')
   const snapshot=JSON.parse(disk.read(p).slice(11))
   drawShot(pic,snapshot)
   return
  }
  replaceDraft(()=>{
   editor={path:p,name:disk.name(p),text:disk.read(p),dirty:false}
   saveDraft();launch('Editor')
   const label={'file.txt':'openJournal','Archives/weather.cfg':'recipe','Downloads/forecast.txt':'report'}
   signal({action:label[p.slice(home.length+1)]})
  })
 }
 function files(body,w){
  const tools=row(body)
  const go=p=>{folder=p;selected='';managing=false;update('Files')}
  btn(tools,'Home',()=>go(home))
  btn(tools,'↑ Up',()=>go(folder===home?home:disk.parent(folder)))
  btn(tools,hidden?'Hide dots':'Show hidden',()=>{hidden=!hidden;update('Files')})
  btn(tools,managing?'Done':'Manage',()=>{managing=!managing;selected='';update('Files')},managing?'on':'')
  const crumbs=row(body)
  node(crumbs,'b','Folder')
  node(crumbs,'span',folder,'mini')
  const actions=row(body)
  btn(actions,'New folder',()=>ask('Make a folder','Folder name','',name=>{
   disk.mkdir(disk.child(folder,name));updateFiles()
  }))
  btn(actions,'New file',()=>ask('Make a file','File name','',name=>{
   disk.write(disk.child(folder,name),'');updateFiles()
  }))
  if(carry)btn(actions,'Paste '+disk.name(carry.path),()=>{
   const to=disk.child(folder,disk.name(carry.path))
   disk.transfer(carry.path,to,carry.copy)
   carry=null;selected='';managing=false;updateFiles()
  },'primary')
  if(managing){
   node(body,'p',selected?'Selected · '+disk.name(selected):'Select a file or folder, then choose what to do with it.','mini')
   if(selected&&disk.exists(selected)){
    const p=selected,toolbar=row(body)
    for(const choice of ['Copy','Cut'])btn(toolbar,choice,()=>{
     carry={path:p,copy:choice==='Copy'};selected='';managing=false
     update('Files');toast('Open the destination folder and choose Paste.')
    })
    btn(toolbar,'Rename',()=>ask('Rename','New name',disk.name(p),name=>{
     disk.transfer(p,disk.child(folder,name));selected='';updateFiles()
    }))
    btn(toolbar,'Trash',()=>{
     disk.trash(p);selected='';updateFiles();toast('Moved to Trash. You can restore it.')
    })
    const info=disk.files.get(p)
    if(info.time)node(body,'p','Last changed · '+new Date(info.time).toLocaleString(),'mini')
   }
  }
  const grid=div(body,'files')
  for(const path of disk.list(folder,hidden)){
   const name=disk.name(path)
   const b=tile(grid,name,disk.dir(path)?name==='Trash'?'Trash':'Files':name.endsWith('.png')?'Camera':'Editor',()=>{
    if(managing){selected=path;update('Files')}
    else if(path===home+'/Trash')launch('Trash')
    else openFile(path)
   },'tile'+(path===selected?' on':''))
   b.dataset.file=path
   b.oncontextmenu=e=>{
    e.preventDefault()
    selected=path;managing=true;update('Files')
   }
  }
  if(!grid.children.length)node(body,'p','This folder is empty.')
 }
 function trash(body){
  node(body,'p','Restore puts a file back where it came from. If that folder is gone, it returns to Home.')
  const paths=disk.list(home+'/Trash')
  for(const p of paths){
   const r=row(body)
   node(r,'span',disk.name(p));div(r,'spacer')
   btn(r,'Restore',()=>{disk.restore(p);updateFiles();toast('Restored '+disk.name(p))})
  }
  if(!paths.length)node(body,'p','Trash is empty.','notice')
 }
 function edit(body){
  const tools=row(body)
  btn(tools,'New',()=>replaceDraft(()=>{
   editor={path:'',name:'',text:'',dirty:false}
   saveDraft();update('Editor')
  }))
  btn(tools,'Open',()=>launch('Files'))
  const name=field(tools,'Name in Home',editor.name)
  name.maxLength=64
  const status=node(body,'div',editor.path||'New notes go in Home.','mini')
  const page=node(body,'textarea','','stretch')
  page.maxLength=12000;page.value=editor.text;page.spellcheck=false
  page.placeholder='Write here. Only use pretend camp details.'
  page.setAttribute('aria-label','Note contents')
  function changed(){
   editor.name=name.value
   editor.text=page.value
   editor.dirty=true
   status.textContent='Draft · Save to update the file.'
   saveDraft()
  }
  name.oninput=page.oninput=changed
  function saveNote(){
   const path=disk.child(editor.path?disk.parent(editor.path):home,name.value)
   const contents=page.value
   disk.write(path,contents,path===editor.path)
   editor={name:disk.name(path),path,text:contents,dirty:false}
   saveDraft();updateFiles();notify('Saved '+editor.name)
   if(path===home+'/file.txt')signal({action:'saveJournal',content:contents})
  }
  btn(tools,'Save',saveNote,'primary')
  page.onkeydown=e=>{
   if(e.ctrlKey&&e.key.toLowerCase()==='s'){e.preventDefault();attempt(saveNote)}
  }
  const bottom=row(body)
  btn(bottom,'Copy text',()=>{
   const text=page.value.slice(page.selectionStart,page.selectionEnd)||page.value
   if(!text)return toast('Write something first.')
   data.clips=[text,...data.clips.filter(v=>v!==text)].slice(0,6)
   save();update('Clipboard');signal({action:'clip',path:editor.path})
   toast('Copied into your camp clipboard.')
  })
  btn(bottom,'Paste',()=>{
   page.setRangeText(data.clips[0]||'',page.selectionStart,page.selectionEnd,'end')
   changed();page.focus()
  })
  btn(bottom,'History',()=>launch('Clipboard'))
 }
 function clipboard(body){
  node(body,'p','This pocket holds your last six copies inside ScoutOS. Click one to use it next.')
  for(const text of data.clips)btn(body,text.slice(0,90),()=>{
   data.clips=[text,...data.clips.filter(v=>v!==text)];save();update('Clipboard')
  })
  if(!data.clips.length)node(body,'p','Use Copy text in Editor to add a note.')
 }
 function terminal(body,w){
  body.classList.add('terminal')
  const top=row(body)
  node(top,'b','Scout shell · practice only')
  btn(top,'Commands',()=>book(''))
  btn(top,'Home',()=>{w.buffer='cd ~';submit()})
  const log=node(body,'pre',term.lines.join('\n')||(mode==='job'?'Type help to see available commands.':'Type help for ideas. Try touch file.txt to make a blank note.'),'stretch')
  const form=node(body,'form')
  node(form,'span',term.prompt).id='shellPath'
  const f=field(form,'Type a command',w.buffer||'')
  f.className='command';f.maxLength=300
  f.oninput=()=>w.buffer=f.value
  node(form,'button','Enter')
  function submit(){
   const value=(w.buffer||'').trim()
   if(!value)return
   term.busy=true
   const {ok,output}=term.execute(value)
   term.busy=false
   if(ok){
    const tokens=term.tokens(value)
    const [cmd,...args]=tokens.filter(t=>t.word).map(t=>t.word)
    const path=args[0]?disk.path(args[0],term.cwd):''
    const arrow=tokens.findIndex(t=>t.op==='>>')
    const appendTo=arrow<0?'':disk.path(tokens[arrow+1].word,term.cwd)
    const filtered=cmd==='grep'||tokens.some((t,i)=>t.op==='|'&&tokens[i+1]?.word==='grep')
    signal({cmd,args,output,appendTo,filtered,cwd:term.cwd,pipe:tokens.some(t=>t.op==='|'),path,resolved:path})
   }
   if(!ok)signal({failed:true})
   w.buffer=''
   updateFiles();update('Terminal')
   w.body.querySelector('input').focus()
  }
  form.onsubmit=e=>{e.preventDefault();attempt(submit)}
  f.onkeydown=e=>{
   if(e.key==='Tab'&&!e.shiftKey&&f.value){
    const text=term.complete(f.value)
    if(text!==f.value){e.preventDefault();w.buffer=f.value=text}
   }else if(['ArrowUp','ArrowDown'].includes(e.key)){
    e.preventDefault()
    term.cursor=Math.max(0,Math.min(term.history.length,term.cursor+(e.key==='ArrowUp'?-1:1)))
    w.buffer=f.value=term.history[term.cursor]||''
   }
  }
  log.scrollTop=log.scrollHeight
 }
 function mail(body,w){
  const actions=row(body)
  btn(actions,'Inbox',()=>{w.compose=false;update('Mail')})
  btn(actions,'Ranger Missions',()=>training.board('ranger'))
  btn(actions,'Write Pip',()=>{w.compose=true;update('Mail')},'primary')
  if(!w.compose){
   node(body,'p','Camp mail · These messages are part of the game.')
   mailList(div(body,'book'))
   if(data.sent.length)node(body,'p','Last message to Pip · '+data.sent[0],'notice')
   return
  }
  node(body,'p','To Ranger Pip · Practice only')
  const field=node(body,'textarea','','stretch')
  field.setAttribute('aria-label','Letter to Pip')
  field.value=w.letter||''
  field.oninput=()=>w.letter=field.value
  const controls=row(body)
  btn(controls,'Paste',()=>{w.pasted=w.letter=field.value=data.clips[0]||''})
  btn(controls,'Send',()=>{
   if(!field.value.trim())return toast('Paste or write a note first.')
   data.sent.unshift(field.value.slice(0,2000))
   data.sent=data.sent.slice(0,3)
   if(field.value.trim()==='Campfire at sunset!')signal({action:'sendInvite'})
   signal({letter:field.value.trim(),pasted:w.pasted?.trim()})
   w.pasted='';w.letter='';w.compose=false;notify('Pip received your practice letter.');update('Mail')
  },'primary')
 }
 function visit(site){
  const url=site.replace(/^https?:\/\//,'').replace(/\/$/,'')
  if(!['camp.test','camp.test/weather','camp.test/trails','camp.test/library'].includes(url)){
   toast('That page is outside camp. Try camp.test.');return
  }
  webHistory=webHistory.slice(0,webIndex+1)
  webHistory.push(url);webIndex++;web=url
  update('Browser')
  if(data.wifi)signal({page:web})
  if(web==='camp.test/weather'&&data.wifi&&recipeReady())signal({action:'forecast'})
 }
 function browser(body){
  const nav=row(body)
  for(const [label,dir] of [['Back',-1],['Forward',1]])btn(nav,label,()=>{
   if(webHistory[webIndex+dir]){
    webIndex+=dir;web=webHistory[webIndex];update('Browser')
    if(data.wifi)signal({page:web})
    if(web==='camp.test/weather'&&data.wifi&&recipeReady())signal({action:'forecast'})
   }
  }).disabled=!webHistory[webIndex+dir]
  btn(nav,'Home',()=>visit('camp.test'))
  const form=node(body,'form','','row')
  const url=field(form,'Camp address',web)
  node(form,'button','Go')
  form.onsubmit=e=>{e.preventDefault();visit(url.value)}
  btn(form,'★ Save',()=>{data.bookmark=web;save();update('Browser')})
  if(data.bookmark)btn(body,'★ '+data.bookmark,()=>visit(data.bookmark))
  node(body,'b','Camp browser · Fictional pages only')
  if(!data.wifi){
   node(body,'p','No connection. Join Camp Net in Settings to visit pages.','notice')
   btn(body,'Settings',()=>launch('Settings'))
   return
  }
  if(web==='camp.test'){
   node(body,'h2','Camp Byte Gazette')
   btn(body,'Weather station',()=>visit('camp.test/weather'))
   btn(body,'Trail news',()=>visit('camp.test/trails'))
   btn(body,'Library',()=>visit('camp.test/library'))
  }else if(web==='camp.test/weather'){
   node(body,'h2','Weather station')
   if(!recipeReady()){
    node(body,'p','Our instructions are missing. Look for the spare copy of weather.cfg in Archives. Copy it into Weather.','notice')
    btn(body,'Learn how · Weather recipe',()=>begin(3))
    return
   }
   node(body,'p','Clouds clearing · Wind from the west · 18 °C','notice')
   btn(body,'Download forecast.txt',()=>{
    const path=home+'/Downloads/forecast.txt'
    const text=forecastText
    if(disk.exists(path)&&disk.read(path)!==text)throw Error('Rename the old forecast before downloading.')
    disk.write(path,text,true,'download')
    notify('Saved in Downloads.');updateFiles()
   },'primary')
  }else if(web==='camp.test/trails'){
   node(body,'h2','Trail news')
   node(body,'p',data.finished.length+' lanterns lit. '+(data.finished.length===rescues.length?'The bell is ringing!':'Visit Mail for the next rescue.'))
  }else{
   node(body,'h2','Camp library')
   node(body,'p','A small penguin set out with a blank notebook. By sunset it held a map, a recipe and a secret message. What will you write?')
   btn(body,'Start writing',()=>launch('Editor'))
  }
 }
 function radio(body){
  node(body,'h2','Summit radio')
  node(body,'p',data.tower?'Tower online · Signal steady':'The tower needs two words from the hidden signal.')
  const form=node(body,'form','','row')
  const f=field(form,'Tower code')
  node(form,'button','Send')
  form.onsubmit=e=>{
   e.preventDefault()
   if(f.value.trim().toUpperCase()!=='PINE GLOW')return toast('Read Camp/.signal and send both words.')
   data.tower=true
   notify('The summit tower is online!')
   signal({action:'tower'});update('Radio')
  }
  const text=readText('bell.txt')
  node(body,'b','Camp bell · bell.txt')
  node(body,'pre',text||'No bell instructions yet.','code')
  btn(body,'Ring bell',()=>{
   if(text.trim()!=='echo Ding\necho Dong')return toast('The bell needs two lines in Home/bell.txt. See the last rescue.')
   _unlockSound()
   sound(880,.6,'sine',870,data.volume/500)
   setTimeout(()=>sound(660,.8,'sine',650,data.volume/500),380)
   notify('Ding! Dong!');signal({action:'bell'})
  })
 }
 function settings(body){
  node(body,'b','Practice Wi-Fi · no real connection')
  btn(body,data.wifi?'Disconnect Camp Net':'Join Camp Net',()=>{
   data.wifi=!data.wifi
   notify(data.wifi?'Connected to Camp Net.':'Offline in camp.')
   signal({action:'network'});bar();update('Settings','Browser')
  })
  node(body,'b','Theme')
  const themes=row(body)
  for(const theme of ['Forest','Ocean','Plum'])btn(themes,theme,()=>{
   root.dataset.theme=data.theme=theme;save();signal({action:'themeSet'});update('Settings')
  },theme===data.theme?'on':'')
  node(body,'b','Wallpaper')
  const walls=row(body)
  for(const name of ['Dawn','Lake','Stars'])btn(walls,name,()=>{
   data.sky=name;save();signal({action:'wallSet'});drawSky();update('Settings')
  },name===data.sky?'on':'')
  const volume=node(body,'label','Camp sounds · ')
  const slider=node(volume,'input')
  slider.type='range';slider.value=data.volume
  slider.oninput=()=>{data.volume=Number(slider.value);save()}
  slider.onchange=()=>{_unlockSound();sound(600,.3,'sine',500,data.volume/500)}
  btn(body,'Restore camp supplies',repairKit)
 }
 function repairKit(){
  const s=sheet('Restore camp supplies')
  node(s,'p','Bring back the original clues and folders if you accidentally changed them. Your own notes stay safe. Changed clues are put aside under a new name. You keep your badges and rescues.')
  btn(s,'Bring back supplies',()=>{
   const ensure=p=>{
    if(disk.dir(p))return
    if(disk.exists(p))disk.transfer(p,disk.unique(p+'-saved'))
    disk.mkdir(p)
   }
   ensure(home+'/Camp/Maps')
   for(const [name,text] of Object.entries(ScoutDisk.seeds)){
    const p=homePath(name)
    if(disk.exists(p)&&(disk.dir(p)||disk.read(p)!==text))disk.transfer(p,disk.unique(p+'-saved'))
    if(!disk.exists(p))disk.write(p,text)
   }
   const invitation='Campfire at sunset!'
   const original=home+'/Documents/invite.txt'
   if(readText('Documents/invite.txt')!==invitation&&readText('Trash/invite.txt')!==invitation){
    if(disk.exists(original))disk.transfer(original,disk.unique(original+'-saved'))
    const p=home+'/Trash/invite.txt'
    if(disk.exists(p))disk.transfer(p,disk.unique(p+'-saved'))
    disk.write(p,invitation)
    disk.files.get(p).origin=home+'/Documents/invite.txt'
   }
   for(const [name,text] of [['Weather/weather.cfg',ScoutDisk.seeds['Archives/weather.cfg']],['Album',null],['file.txt',''],['day.txt','Dawn'],['bell.txt','echo Ding\necho Dong']]){
    const p=homePath(name)
    if(!disk.exists(p))continue
    if(text===null?disk.dir(p):!disk.dir(p)&&(name==='file.txt'||disk.read(p).trim()===text))continue
    disk.transfer(p,disk.unique(p+'-saved'))
   }
   save();closeLayer();updateFiles();notify('Original camp supplies restored.')
  })
 }
 function store(body){
  node(body,'h2','Camp store')
  node(body,'p','No payments or downloads. Try installing these tools inside your pretend computer.')
  for(const [id,title,desc] of [['clock','Trail Clock','Bar plugin · Adds the time to the top bar.'],['game','Fireflies','App · Light up every firefly.']]){
   const box=div(body,'notice')
   node(box,'strong',title);node(box,'p',desc)
   const tools=row(box)
   btn(tools,(data[id]?'Remove ':'Install ')+title,()=>{
    data[id]=!data[id]
    if(id==='game'&&!data.game)windows=windows.filter(w=>w.app!=='Fireflies')
    notify(title+(data[id]?' installed.':' removed.'))
    signal({action:'install'})
    bar();layout()
   })
   if(id==='game'&&data.game)btn(tools,'Open Fireflies',()=>launch('Fireflies'),'primary')
  }
 }
 function puzzle(body,w){
  node(body,'h2','Fireflies')
  node(body,'p','Light all nine squares. Tap a dark square to turn it on.')
  const grid=div(body,'puzzle')
  w.lit??=new Set()
  for(let n=0;n<9;n++){
   const lit=w.lit.has(n)
   const b=btn(grid,lit?'✦':'·',()=>{
    w.lit.add(n);sound(300+n*50,.18,'sine',500+n*20,data.volume/600)
    if(w.lit.size===9)signal({action:'puzzle'})
    update('Fireflies')
   },lit?'on':'')
   b.setAttribute('aria-label','Light '+(n+1));b.disabled=lit
  }
  if(w.lit.size===9)btn(body,'Play again',()=>{w.lit.clear();update('Fireflies')})
 }
 function drawShot(view,snap){
  ScoutArt.landscape(view,snap.sky,snap.repairs)
  const ctx=view.getContext('2d')
  ctx.fillStyle='#122f37';ctx.fillRect(0,0,480,19)
  ctx.fillStyle='#fff3d0';ctx.font='bold 10px monospace'
  ctx.fillText('ScoutOS     1  2  3      '+snap.scout+'     Desk '+snap.desk,10,13)
  const names=snap.apps.slice(0,4)
  names.forEach((name,i)=>{
   const width=names.length===1?452:219
   const h=names.length<3?194:93,x=13+i%2*232,y=30+Math.floor(i/2)*102
   ctx.fillStyle='#123136ee';ctx.fillRect(x,y,width,h)
   ctx.fillStyle='#ffcf61';ctx.fillText(name,x+10,y+16)
   ctx.drawImage(ScoutArt.icon(name),x+width/2-16,y+h/2-8,33,30)
  })
 }
 function shot(){
  const snap={sky:data.sky,repairs:data.finished.length,desk,scout:player,apps:windows.filter(w=>w.desk===desk).map(w=>w.app)}
  const p=home+'/Pictures/camp.png'
  if(disk.exists(p))disk.transfer(p,disk.unique(p+'-previous'))
  disk.write(p,'SCOUT SNAP '+JSON.stringify(snap))
  updateFiles();signal({action:'shot'})
  const s=sheet('ScoutOS snapshot')
  drawShot(node(s,'canvas','','shot'),snap)
  const previous=home+'/Album/camp.png'
  if(current()===rescues[7]&&disk.exists(previous)){
   node(s,'p','There’s already a camp.png in Album. Give the old one a new name so there’s room for both.')
   btn(s,'Keep both · Rename the old one',()=>{
    disk.transfer(previous,disk.unique(previous+'-previous'))
    updateFiles();closeLayer();toast('Now move your new picture into Album.')
   },'primary')
  }
  node(s,'p','Saved a drawing of your game windows in Pictures/camp.png. The real screen and text are never captured.')
 }
 document.addEventListener('keydown',e=>{
  if(root.hidden||e.key!=='Escape')return
  e.preventDefault()
  if(layer){
   if(!layer.dataset.locked)closeLayer()
  }else if(!by('keyboard').hidden)practiceKey('Super')
  else if(front?.full)toggle(front,'full')
  else menu()
 })
 function achievements(){
  const k='bytescouts.os.1.'+by('player').value
  let d=memorySaves.get(k)
  if(!d)try{d=JSON.parse(localStorage.getItem(k))}catch{}
  return {rescues:d?.finished?.length||0,rangers:d?.patrols?.length||0,
   mastered:skillCards.filter((_,i)=>d?.finished?.includes(i)&&d.badges?.[i]?.quiz.length===3&&d.badges[i].trials.length===2&&d.patrols?.includes(rangerMail.findIndex(m=>m[2].includes(i)))).length}
 }
 return {start,updateSummary,achievements}
})()
