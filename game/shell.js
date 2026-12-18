// Parse only the small teaching language below. Tokens never go to a host shell.
class ScoutShell {
 constructor(disk,player){
  this.disk=disk
  this.cwd=disk.home
  this.player=player
  this.history=[]
  this.lines=[]
  this.cursor=0
 }
 get prompt(){return this.cwd.replace(/^\/home\/scout(?=\/|$)/,'~')+' $'}
 tokens(line){
  const words=[]
  let token='',quote='',mode=false
  const flush=()=>{if(mode)words.push({word:token});mode=false;token=''}
  for(let i=0;i<line.length;i++){
   const ch=line[i]
   if(quote){if(ch===quote)quote='';else token+=ch}
   else if(ch==='"'||ch==="'"){quote=ch;mode=true}
   else if(ch==='|'||ch==='>'){
    flush()
    if(ch==='>'&&line[i+1]==='>'){words.push({op:'>>'});i++}
    else words.push({op:ch})
   }else if(/\s/.test(ch))flush()
   else if(';\u0060&$<'.includes(ch))throw Error('Only camp commands work here. Start with help.')
   else{token+=ch;mode=true}
  }
  if(quote)throw Error('Close the quotation marks around the name.')
  flush()
  return words
 }
 run(line){
  line=line.trim()
  if(!line)return ''
  if(line.length>300)throw Error('Try a shorter command.')
  const d=this.disk
  if(!d.dir(this.cwd))this.cwd=d.home
  const parts=this.tokens(line)
  const commands=[[]]
  let redirect=null
  for(let i=0;i<parts.length;i++){
   const t=parts[i]
   if(!t.op)commands.at(-1).push(t.word)
   else if(t.op==='|')commands.push([])
   else{
    if(i!==parts.length-2||!parts[i+1]?.word)throw Error('Put one file name after '+t.op+'.')
    redirect={append:t.op==='>>',path:d.path(parts[++i].word,this.cwd)}
   }
  }
  if(commands.some(c=>!c.length))throw Error('A pipe needs a command on both sides.')
  if((commands.length>1||redirect)&&commands.some(([v])=>!['ls','pwd','cat','echo','head','tail','grep','find','whoami','history'].includes(v)))
   throw Error('Use a command that prints words before a pipe or arrow.')
  if(commands.slice(1).some(([v])=>!['grep','head','tail','cat'].includes(v)))throw Error('Try grep, head or tail after the pipe.')
  this.history.push(line)
  this.history=this.history.slice(-60)
  this.cursor=this.history.length
  let out
  for(const [verb,...args] of commands){
   out=this.step(verb,args,out)
   if(out.length>60000)throw Error('Too many words at once. Try one file.')
  }
  if(redirect){
   const {path,append}=redirect
   const old=d.exists(path)?d.read(path):''
   if(!append&&old)throw Error('In a real shell > replaces the old words. We kept yours safe. Try >> to add a line or use a fresh name.')
   d.write(path,old+(old&&!old.endsWith('\n')?'\n':'')+out,true,append?'append':'redirect')
   out=''
  }
  return out
 }
 step(verb,args,incoming){
  const d=this.disk,resolve=s=>d.path(s,this.cwd)
  const [a,b,c]=args
  const check=(ok,usage)=>{if(!ok)throw Error('Try '+usage)}
  const lines=text=>text.split('\n')
  switch(verb){
   case 'help':return Object.entries(commandBook).map(([v,entry])=>v+'  '+entry.example).join('\n')+'\nUse the handbook for examples. Arrow keys recall commands. Tab completes names.'
   case 'clear':this.lines=[];return ''
   case 'history':return this.history.map((v,i)=>(i+1)+'  '+v).join('\n')
   case 'whoami':return this.player.toLowerCase()
   case 'pwd':check(!a,'pwd');return this.cwd
   case 'ls':{
    const all=args.includes('-a'),names=args.filter(n=>n!=='-a')
    check(names.length<=1,'ls -a')
    const folder=resolve(names[0]||'.')
    const files=d.list(folder,all).map(p=>d.name(p)+(d.dir(p)?'/':''))
    return (all?['.','..',...files]:files).join('   ')||'(empty)'
   }
   case 'cd':{
    check(!b,'cd Camp')
    const next=resolve(a||'~')
    if(!d.dir(next))throw Error('No folder with that name. Check capitals with ls.')
    this.cwd=next;return ''
   }
   case 'touch':case 'mkdir':
    check(a&&!b,verb+' '+(verb==='touch'?'file.txt':'Maps'))
    d[verb](resolve(a));return ''
   case 'cat':
    if(!args.length&&incoming!==undefined)return incoming
    check(a,'cat file.txt')
    return args.map(s=>d.read(resolve(s))).join('\n')
   case 'mv':case 'cp':{
    check(a&&b&&!c,verb+' file.txt spare.txt')
    const old=resolve(a),target=resolve(b)
    d.transfer(old,d.dir(target)?d.child(target,d.name(old)):target,verb==='cp')
    return ''
   }
   case 'rm':case 'rmdir':{
    check(a&&!b,verb+' name')
    const p=resolve(a)
    if(verb==='rm'&&d.dir(p))throw Error('Use rmdir only on an empty folder.')
    if(verb==='rmdir'&&(!d.dir(p)||d.list(p).length))throw Error('Choose an empty folder.')
    d.trash(p)
    return 'Sent to ScoutOS Trash. On real Linux this command usually skips Trash!'
   }
   case 'echo':return args.join(' ')
   case 'head':case 'tail':{
    const option=a==='-n',n=option?Number(b):10
    const file=option?c:a
    check(Number.isInteger(n)&&n>0&&n<=100&&(file||incoming!==undefined),verb+' -n 2 Camp/radio.log')
    const all=lines(file?d.read(resolve(file)):incoming)
    return (verb==='head'?all.slice(0,n):all.slice(-n)).join('\n')
   }
   case 'grep':{
    check(a&&(b||incoming!==undefined),'grep Signal Camp/radio.log')
    return lines(b?d.read(resolve(b)):incoming).filter(l=>l.includes(a)).join('\n')
   }
   case 'find':{
    check(!a||(b==='-name'&&c)||!b,'find . -name flag.txt')
    const root=resolve(a||'.')
    if(!d.exists(root))throw Error('There is no such starting place.')
    return d.find(root,name=>!c||name===c||(c.startsWith('*')&&name.endsWith(c.slice(1)))).join('\n')
   }
   default:throw Error(verb==='1s'||verb==='Is'?'Use a lowercase L in ls. Think LiSt.':'I don’t know that camp command. Type help to see the list.')
  }
 }
 execute(line){
  const prompt=this.prompt
  let output,ok=true
  try{output=this.run(line)}catch(e){ok=false;output=e.message}
  if(!ok||line.trim()!=='clear'){
   this.lines.push(prompt+' '+line)
   if(output)this.lines.push(output.slice(0,5000))
  }
  this.lines=this.lines.slice(-100)
  return {ok,output}
 }
 complete(line){
  const word=line.split(/\s+/).at(-1)
  const folder=word.slice(0,word.lastIndexOf('/')+1)
  const prefix=word.slice(folder.length)
  const dir=this.disk.path(folder,this.cwd)
  if(!this.disk.dir(dir))return line
  const matches=this.disk.list(dir,prefix.startsWith('.')).filter(p=>this.disk.name(p).startsWith(prefix))
  if(matches.length!==1)return line
  const value=folder+this.disk.name(matches[0])+(this.disk.dir(matches[0])?'/':'')
  return line.slice(0,line.length-word.length)+(value.includes(' ')?'"'+value+'"':value)
 }
}
