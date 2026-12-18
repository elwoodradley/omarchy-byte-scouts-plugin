// ScoutOS paths are keys in this Map. No OS calls, URLs or real files.
class ScoutDisk {
 static home='/home/scout'
 static seeds={
  'Documents/welcome.txt':'Hello, Scout! The camp computer is yours to explore. Try writing a journal.',
  'Archives/weather.cfg':'wind=on\nrain=on\nstation=ready',
  'Camp/flag.txt':'The flag is gold.',
  'Camp/note.txt':'Amber',
  'Camp/.signal':'PINE GLOW',
  'Camp/Maps/first.txt':'NORTH',
  'Camp/Maps/last.txt':'LIGHT',
  'Camp/relay.txt':'Ready to send',
  'Camp/radio.log':'06:00 Dawn\n06:10 Signal lost\n07:15 Rain\n08:30 Signal restored\n09:20 Clear',
  '.guide':'The hidden signal is in Camp.',
  'Pictures/fox.txt':'   /\\   /\\\n  ( o . o )\n    > ^ <'
 }
 constructor(data,notify=()=>{}){
  this.files=new Map()
  this.notify=notify
  this.home=ScoutDisk.home
  this.fixed=new Set(['/', '/home',this.home,...['Camp','Documents','Archives','Pictures','Downloads','Weather','Trash'].map(dir=>this.home+'/'+dir)])
  for(const p of this.fixed)this.files.set(p,{dir:true})
  if(Array.isArray(data)){
   for(const [path,row] of data){
    if(this.fixed.has(path))continue
    this.checkName(this.name(path))
    if(this.path(path)!==path||!path.startsWith(this.home+'/'))throw Error('Bad saved path')
    this.files.set(path,row.dir?{dir:true,origin:row.origin}:{text:String(row.text),time:row.time,origin:row.origin})
   }
   for(const path of this.files.keys())if(!this.dir(this.parent(path)))throw Error('Missing parent')
  }else{
   this.files.set(this.home+'/Camp/Maps',{dir:true})
   for(const [path,text] of Object.entries(ScoutDisk.seeds))this.files.set(this.home+'/'+path,{text,time:Date.now()})
   this.files.set(this.home+'/Trash/invite.txt',{text:'Campfire at sunset!',origin:this.home+'/Documents/invite.txt',time:Date.now()})
  }
 }
 name(p){return p.split('/').at(-1)||'/'}
 parent(p){return p.slice(0,p.lastIndexOf('/'))||'/'}
 path(input,base=this.home){
  let p=input
  if(p==='~'||p.startsWith('~/'))p=this.home+p.slice(1)
  const parts=p.startsWith('/')?[]:base.split('/').filter(Boolean)
  for(const item of p.split('/')){
   if(!item||item==='.')continue
   if(item==='..')parts.pop()
   else parts.push(item)
  }
  return '/'+parts.join('/')
 }
 checkName(name){
  if(!name||name!==name.trim()||name==='.'||name==='..'||name.length>64||/[\\/\x00-\x1f]/.test(name))throw Error('Use a short name without slashes. Try pine.txt.')
 }
 child(folder,name){this.checkName(name);return this.path('./'+name,folder)}
 dir(p){return this.files.get(p)?.dir===true}
 exists(p){return this.files.has(p)}
 list(p,hidden=true){
  if(!this.dir(p))throw Error('No folder here. Try ls to see the names.')
  return [...this.files.keys()].filter(k=>k!==p&&this.parent(k)===p&&(hidden||!this.name(k).startsWith('.')))
   .sort((a,b)=>Number(this.dir(b))-Number(this.dir(a))||a.localeCompare(b))
 }
 read(p){
  if(this.dir(p))throw Error('That is a folder. Look inside with ls.')
  if(!this.exists(p))throw Error('File not found. Check the spelling and your folder.')
  return this.files.get(p).text
 }
 destination(p,replace=false){
  if(!p.startsWith(this.home+'/')||this.fixed.has(p))throw Error('Work inside your scout home. The main folders stay in place.')
  this.checkName(this.name(p))
  if(p.length>360)throw Error('That path is too long.')
  if(!this.dir(this.parent(p)))throw Error('Make the parent folder first.')
  if(!replace&&this.exists(p))throw Error('That name is taken. Pick another name to keep both.')
  if(!this.exists(p)&&this.files.size>=320)throw Error('The scout drive is full. Try editing an existing note.')
 }
 mkdir(p){
  this.destination(p)
  this.files.set(p,{dir:true})
  this.notify({kind:'mkdir',path:p})
 }
 write(p,text,replace=false,kind='write'){
  this.destination(p,replace)
  if(this.dir(p))throw Error('Choose a file name, not a folder.')
  if(text.length>12000)throw Error('Keep this note under 12,000 characters.')
  const old=this.files.get(p)
  this.files.set(p,{text,time:Date.now(),origin:old?.origin})
  this.notify({kind,path:p})
 }
 touch(p){this.write(p,this.exists(p)?this.read(p):'',true,'touch')}
 unique(p){
  if(!this.exists(p))return p
  let n=2
  while(this.exists(p+'-'+n))n++
  return p+'-'+n
 }
 transfer(from,to,copy=false,kind=copy?'copy':'move'){
  if(!this.exists(from))throw Error('Find the original first.')
  if(this.fixed.has(from))throw Error('The main camp folders stay in place.')
  this.destination(to)
  if(to.startsWith(from+'/'))throw Error('A folder cannot go inside itself.')
  const entries=[...this.files].filter(([p])=>p===from||p.startsWith(from+'/'))
  if((copy&&this.files.size+entries.length>320)||entries.some(([p])=>p.length+to.length-from.length>360))throw Error('That folder is too large to move here.')
  for(const [p,row] of entries){
   const dest=to+p.slice(from.length)
   this.files.set(dest,{...row,origin:kind==='trash'&&p===from?from:undefined})
   if(!copy)this.files.delete(p)
  }
  this.notify({kind,path:to,from})
 }
 trash(p){
  if(p.startsWith(this.home+'/Trash/'))throw Error('This is already in Trash. Try Restore.')
  this.transfer(p,this.unique(this.home+'/Trash/'+this.name(p)),false,'trash')
 }
 restore(p){
  const origin=this.files.get(p)?.origin
  const target=origin&&this.dir(this.parent(origin))?origin:this.home+'/'+this.name(p)
  this.transfer(p,this.unique(target),false,'restore')
 }
 find(folder,filter){
  return [...this.files.keys()].filter(p=>(p===folder||p.startsWith(folder==='/'?'/':folder+'/'))&&filter(this.name(p)))
 }
}
