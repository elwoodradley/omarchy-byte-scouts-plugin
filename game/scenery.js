const ScoutArt=(()=>{
 const icons={
  Files:['           ',' yyyy      ',' yyyyo     ',' ooooooooo ',' oyyyyyyyo ',' oyyyyyyyo ',' oyyyyyyyo ',' oyyyyyyyo ',' ooooooooo '],
  Trash:['    ww     ',' wwwwwwwww ','  bbbbbbb  ','  wbwbwbw  ','  wbwbwbw  ','  wbwbwbw  ','  wbwbwbw  ','  bbbbbbb  '],
  Terminal:['           ',' ggggggggg ',' gkkkkkkkg ',' gkwkkkkkg ',' gkkwkkkkg ',' gkwkkkkkg ',' gkkkwwwkg ',' ggggggggg '],
  Editor:['   wwww    ','  wwwwwb   ','  wbbbbww  ','  wwwwwwwy ','  wbbbwyo  ','  wwwwyo   ','  wwwkoow  ','  wwwwwww  ','  bbbbbbb  '],
  Mail:['           ','           ',' yyyyyyyyy ',' owwwwwwwo ',' oowwwwwoo ',' owoowwoow ',' owwwooowo ',' owwwwwwwo ',' ooooooooo '],
  Browser:['    bbb    ','  bbwwbbb  ',' bgwwbbbbg ',' bgwbbbggb ',' bgggggggb ','  bggbbbg  ','   bgwwwb  ','   ggbbb   ','    bbb    '],
  Settings:['    ww     ','  bwwwwb   ','   wwww    ',' wwbbbbww  ',' wwbyybww  ','   bbbb    ','  bwwwwb   ','    ww     '],
  Handbook:['           ',' gggg yyyy ',' gwwwkyooy ',' ggggkyyyy ',' gwwwkyooy ',' ggggkyyyy ',' gwwwkyyyy ',' ggggkyyyy ','     k     '],
  Radio:['         w ','       ww  ',' yyyyyyyyy ',' obbbbbbbg ',' owwwwwwwg ',' oooooooog ',' okkkkoyyg ',' oooooooog '],
  Store:['  b b b b  ',' wywywywyw ',' wywywywyw ',' ooooooooo ','  wwwyyww  ','  wbbkkbw  ','  wbbkkbw  ','  ooooooo  '],
  Clipboard:['    yy     ',' ooyyyyoo  ',' owwwwwwo  ',' owggggwo  ',' owwwwwwo  ',' owggggwo  ',' owwwwwwo  ',' oooooooo  '],
  Fireflies:['     y     ',' wb  y  bw ',' bwwogo wwb','   oyyyo   ','  wwyyyww  ',' wb ooo bw ','     y     '],
  Camera:['   bbb     ',' ggggggggg ',' gwykkkygg ',' ggkbbbkgg ',' ggkbwbkgg ',' ggkbbbkgg ',' gggkkkggg ',' bbbbbbbbb '],
  Keys:['           ','           ',' wwwwwwwww ',' bkbkbkbkb ',' wwwwwwwww ',' bkbkbkbkb ',' wwkwwwwww ',' bbbbbbbbb ']
 }
 function icon(name){
  const el=document.createElement('canvas')
  el.className='icon';el.width=11;el.height=10
  const c=el.getContext('2d')
  const palette={g:'#68dda5',w:'#fff6d9',y:'#ffd358',o:'#e27736',b:'#69a8df',k:'#122a42'}
  ;(icons[name]||icons.Editor).forEach((line,y)=>[...line].forEach((ch,x)=>{
   if(palette[ch]){c.fillStyle=palette[ch];c.fillRect(x,y,1,1)}
  }))
  return el
 }
 // Fixed coordinates give each desktop the same landmarks as the camp map.
 function landscape(view,style,repairs){
  view.width=480;view.height=260
  const c=view.getContext('2d')
  function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
  const palettes={
   Dawn:['#4a6493','#ffba89','#ffdf8d','#916379','#55395d','#203953','#426472'],
   Lake:['#1f789c','#70d2c6','#ffe6b4','#579e91','#40757c','#144856','#168c94'],
   Stars:['#131738','#393568','#ed917b','#554e80','#2d3159','#131c3b','#2e4577']
  }
  const [top,middle,base,far,near,forest,water]=palettes[style]||palettes.Dawn
  const grad=c.createLinearGradient(0,0,0,166)
  grad.addColorStop(0,top);grad.addColorStop(.78,middle);grad.addColorStop(1,base)
  rect(0,0,480,166,grad)
  for(let i=0;i<92;i++)rect(i*83%480,(i*7+i*i)%110,1,1,'#fff6cfaa')
  for(let i=-23;i<=23;i++){
   const w=Math.round(Math.sqrt(537-i*i))
   rect(352-w,81+i,w*2,1,'#fff2b4')
  }
  for(let i=0;i<23;i++)rect((i*51)%480,60+(i*i)%67,14+i*7%65,2,'#fff2d530')
  for(let x=0;x<480;x++){
   const ridge=85+Math.abs((x+23)%128-64)*.87+6*Math.sin(x/11)+4*Math.sin(x/3)
   rect(x,ridge,1,166-ridge,far)
   if(ridge<103)rect(x,ridge,1,106-ridge,'#ffe6c3aa')
   const hill=132+Math.sin(x/34)*19+Math.cos(x/10)*4
   rect(x,hill,1,166-hill,near)
  }
  function tree(x,y,h,col){
   rect(x-1,y-h,2,h,col)
   for(let i=0;i<h*.91;i++){
    const w=Math.floor(i*.18*(1+(i%Math.max(3,Math.floor(h/4)))/h*2))
    rect(x-w,y-h+i,w*2+1,1,col)
   }
  }
  for(let i=0;i<135;i++)tree(i*4,166,6+i*31%13+Math.abs(230-i*4)*.06,forest)
  rect(0,166,480,94,water)
  for(let i=0;i<240;i++){
   const x=i*73%480,y=166+i*13%89
   rect(x,y,3+i%13,1,Math.abs(x-352)<(y-132)*.46?'#ffdf8cbb':'#93d2e044')
  }
  for(let x=0;x<480;x++){
   const y=245-48*Math.cos(x/92)+5*Math.sin(x/26)
   rect(x,y,1,110,forest)
  }
  for(const [x,h] of [[5,127],[32,95],[69,76],[137,40],[439,69],[468,98]])tree(x,226,h,forest)
  rect(78,185,45,30,'#6a3733')
  for(let i=0;i<19;i++)rect(90-i,169+i,22+2*i,1,i%3?'#c44f38':'#f78d47')
  rect(95,195,10,20,'#382941')
  for(const x of [82,109])rect(x,193,9,10,repairs?'#ffdc68':'#97adb9')
  for(let i=0;i<12;i++){
   const x=128+i*18,y=220+Math.round(13*Math.sin(i/4))
   rect(x,y,2,14,forest)
   rect(x-2,y-2,6,6,i<repairs?'#ffe36b':'#343858')
   if(i<repairs)rect(x-4,y-4,10,10,'#ffdf7855')
  }
  if(repairs>=4){
   rect(406,135,3,49,forest)
   for(let n=0;n<4;n++)rect(398-n*2,143+n*9,18+n*4,2,forest)
   rect(405,131,5,5,'#fff298')
  }
 }
 return {icon,landscape}
})()
