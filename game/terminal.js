// In-memory training rooms. No filesystem, shell, network or dynamic code.
function trainingRoom(start=''){
 const home='/home/scout'
 const rooms=new Map([
  [home, new Map([['Camp',null],['Pictures',null],['.guide','Follow the lanterns.']])],
  [home+'/Pictures',new Map([['tent.png','[Picture of a tent]']])],
  [home+'/Camp',new Map([['Maps',null],['flag.txt','The flag is gold.'],['note.txt','Amber'],['.signal','PINE GLOW']])],
  [home+'/Camp/Maps',new Map([['first.txt','NORTH'],['last.txt','LIGHT']])]
 ])
 let path=start?home+'/'+start:home
 function run(command){
  const [verb,...args]=command.trim().split(/\s+/)
  const [a,b]=args,files=rooms.get(path)
  if(verb==='pwd'&&!a)return path
  if(verb==='ls'&&(!a||a==='-a')&&!b){
   const names=[...files.keys()].sort()
   return (a?['.','..',...names]:names.filter(n=>!n.startsWith('.'))).join('   ')||'(empty)'
  }
  if(verb==='cd'&&a&&!b){
   const next=a==='..'?path.slice(0,path.lastIndexOf('/')):path+'/'+a
   if(!rooms.has(next))return 'That directory is outside this exercise.'
   path=next
   return ''
  }
  if(verb==='touch'&&a&&!b&&a!=='.'&&a!=='..'&&files.get(a)!==null){
   if(!files.has(a))files.set(a,'')
   return ''
  }
  if(verb==='cat'&&a&&args.every(n=>typeof files.get(n)==='string'))return args.map(n=>files.get(n)).join('\n')
  if(verb==='mkdir'&&a&&!b&&!files.has(a)){
   files.set(a,null)
   rooms.set(path+'/'+a,new Map())
   return ''
  }
  if(['cp','mv'].includes(verb)&&args.length===2&&typeof files.get(a)==='string'&&!files.has(b)){
   files.set(b,files.get(a))
   if(verb==='mv')files.delete(a)
   return ''
  }
  return 'That step is outside this exercise.'
 }
 return {run,get path(){return path}}
}
const memory={
 touch:'Create an empty file, or refresh its time label without erasing it.',
 pwd:'P · W · D — Print Working Directory. Show where you are.',
 ls:'LiSt — show names in this directory. Add -a for all names.',
 cd:'Change Directory — walk into a folder. Two dots climb up.',
 cat:'conCATenate — show the contents of one or more files in order.',
 mkdir:'MaKe DIRectory — create an empty folder here.',
 cp:'CoPy — keep the original and make another file.',
 mv:'MoVe — change the name or place of a file.'
}
function shellTip(command){
 const verb=command.split(' ')[0]
 return memory[verb]+' Try “'+command+'”.'
}
function runStep(room,log,command){
 const prompt=room.path+' $ '+command
 const result=room.run(command)
 log.textContent+=(log.textContent?'\n':'')+prompt+(result?'\n'+result:'')
 log.scrollTop=log.scrollHeight
}
function shellError(value,expected){
 if(value.startsWith('$'))return 'The terminal already prints the $ prompt. Start with the command.'
 if(value==='1s'||value==='Is')return 'List starts with a lowercase L. Try ls.'
 if(value.toLowerCase()===expected.toLowerCase())return 'Check capital letters. Commands here are lowercase, and folder names must match exactly.'
 if(value.replaceAll(' ','')===expected.replaceAll(' ',''))return 'Separate the action and each name with a space.'
 if(value.split(' ')[0]===expected.split(' ')[0])return 'Right action! Check the name, option or order of the words. Use the output above.'
 if(memory[value.split(' ')[0]])return 'That command has a different job. '+memory[value.split(' ')[0]]
 return 'That is outside this practice terminal. Use Hint to remember the command.'
}

// A short retrieval game uses fresh prompts in both directions.
const recallCards=[
 ['pwd','Print Working Directory','Show the folder I’m standing in.'],
 ['ls','List','Show the names in this folder.'],
 ['cd','Change Directory','Walk into another folder.'],
 ['cat','Concatenate','Read two files one after the other.'],
 ['mkdir','Make Directory','Build an empty folder.'],
 ['cp','Copy','Make a spare and keep the original.'],
 ['mv','Move','Rename a file without making a second one.']
]
function campfire(){
 const queue=shuffled(recallCards)
 let answers=0
 function ask(){
  const card=queue[0]
  const names=answers%2===0
  const column=names?1:0
  page('Campfire recall · '+(answers+1)+' / 7',names?'What does “'+card[0]+'” mean?':card[2],memory[card[0]])
  const choices=shuffled([card,...shuffled(recallCards.filter(q=>q!==card)).slice(0,2)])
  const zone=element('div','')
  zone.className='exercise'
  choices.forEach(q=>button(q[column],()=>{
   if(q!==card){
    message('That one means '+q[1]+'. '+q[2]+' Try another.')
    return
   }
   zone.replaceChildren()
   message('')
   element('code',memory[card[0]],zone)
   queue.shift()
   answers++
   button(answers===7?'Finish recall':'Next card',()=>{
    if(queue.length)return ask()
    page('All seven recalled!','Try using the commands without the guide in the practice terminal.')
    button('Explore the terminal',freeShell).className='gold'
   },zone)
  },zone))
 }
 ask()
}
function freeShell(){
 page('Practice terminal','Explore a fresh copy of camp. Nothing here changes your computer. Type help for a list of commands.','Try ls, then cd Camp, then cat flag.txt. Use cd .. to go up one level.')
 const sim=trainingRoom()
 const log=element('pre','Find the secret word in Camp. Try ls first.')
 log.id='terminal'
 const prompt=element('code',sim.path+' $')
 const field=input('Type a command',value=>{
  if(value==='help')log.textContent=Object.entries(memory).map(([cmd,hint])=>cmd+' · '+hint).join('\n')
  else if(value==='clear')log.textContent=''
  else if(!/^(pwd|ls|cd|cat|mkdir|cp|mv|touch)( (\.\.|-a|\.?[A-Za-z][A-Za-z0-9_.-]{0,22})){0,2}$/.test(value))message('Try help. Use only camp commands and simple file names.')
  else{
   message('')
   runStep(sim,log,value)
   log.textContent=log.textContent.split('\n').slice(-32).join('\n')
   prompt.textContent=sim.path+' $'
  }
  field.value=''
  field.focus()
 })
 field.maxLength=60
 field.spellcheck=false
 button('Reset practice terminal',freeShell)
}
