function testTraining({w,d,$,assert,click,go,launch,shortcut,set,command,saves}){
 const key='bytescouts.os.1.Fox'
 const saved=()=>JSON.parse(saves.get(key))
 const coach=()=>$('#coach').textContent
 const map=()=>click('Map','#topbar')
 function item(i){$('.trainingList button:nth-child('+(i+1)+')').click()}
 function skill(i){$('#scout').click();item(i)}
 function option(index){$('.sheet > button:nth-of-type('+index+')').click()}
 function send(text){
  launch('Mail');go('Mail','Write Pip')
  if(text)set('[data-app=Mail] textarea',text)
  else go('Mail','Paste')
  go('Mail','Send')
 }
 function terminal(...lines){launch('Terminal');for(const text of lines)command(text)}
 // Existing Adventure saves earn Rookie immediately. Answers can come in any order.
 for(let i=0;i<12;i++){
  skill(i)
  assert($('.sheet h2').textContent.endsWith('Rookie'),'legacy rescue '+i)
  option(2)
  for(let k=0;k<3;k++){
   const prompt=$('.sheet .lead').textContent
   const card=skillCards[i].slice(4).find(([p])=>prompt.startsWith(p.split('$')[0])&&prompt.endsWith(p.split('$').at(-1)))
   assert(card,'unknown question '+prompt)
   const [template,a]=card
   if(Array.isArray(a)){
    const buttons=[...d.querySelectorAll('.answers button')]
    const name=prompt.slice(template.indexOf('$'),prompt.length-template.split('$').at(-1).length)
    const right=buttons.find(b=>b.textContent===a[0].replaceAll('$',name))
    buttons.find(b=>b!==right).click()
    assert($('.notice').textContent.includes('Try again'),'choice retry')
    right.click()
   }else{
    set('.answers input','wrong').form.requestSubmit()
    assert($('.notice').textContent.includes('Try again'),'typed retry')
    set('.answers input',a).form.requestSubmit()
   }
   assert(saved().badges[i].quiz.length===k+1,'saved answer '+i)
   if(k!==2)click('Next question →','.sheet')
  }
  click('Close','.sheet');map()
 }
 for(let i=0;i<12;i++)for(const version of [0,1]){
  skill(i);option(version?5:3)
  const run='t'+i+'-'+version
  const n=saved().runs[run].name
  if(i===0){
   launch(n);assert(saved().runs[run],'dock is not a shortcut')
   shortcut('Shift',n[0])
  }
  if(i===1){launch('Editor');shortcut('Shift',n)}
  if(i===2){
   map();skill(i);option(version?5:3)
   assert(coach().includes(n),'resume task')
   terminal('touch '+n+'.txt')
  }
  if(i===3)terminal('cp Camp/flag.txt '+n+'.txt')
  if(i===4){launch('Browser');go('Browser',n)}
  if(i===5){
   launch('Editor');set('[data-app=Editor] textarea',n)
   go('Editor','Copy text');send()
  }
  if(i===6)terminal('cat '+n)
  if(i===7)terminal('mkdir '+n)
  if(i===8){launch('Settings');go('Settings',n)}
  if(i===9)terminal('echo Sun > '+n+'.txt','echo Moon >> '+n+'.txt')
  if(i===10)terminal('grep '+n+' Camp/radio.log')
  if(i===11){
   if(version){launch('Radio');go('Radio','Ring bell')}
   else{shortcut('Ctrl','L');click('Unlock','.sheet')}
  }
  assert(!saved().runs[run]&&saved().badges[i].trials.includes(version),'task '+run+' '+coach())
  map()
 }
 function ranger(i){
  $('#ranger').click();item(i);click('Accept mission','.sheet')
  click('Hint','#coach');click('Stronger hint','#coach');click('Stronger hint','#coach')
  assert(saved().runs['r'+i].hints===3,'tiered hints')
 }
 ranger(0);shortcut('Shift','F');shortcut('Shift','3')
 launch('Settings');go('Settings','Stars')
 assert(saved().patrols.includes(0),'night desk');map()
 ranger(1)
 const name=saved().runs.r1.name
 terminal('mkdir '+name)
 shortcut('Print');click('Close','.sheet')
 terminal('mv Pictures/camp.png '+name+'/','echo Owl > '+name+'/log.txt','echo Fox >> '+name+'/log.txt')
 assert(saved().patrols.includes(1),'album');map()
 ranger(2)
 send(forecastText)
 assert(!saved().patrols.includes(2),'no credit for a guessed report')
 launch('Browser');go('Browser','Weather station');go('Browser','Download forecast.txt')
 map();$('#ranger').click();item(2);click('Resume mission','.sheet')
 send(forecastText)
 assert(saved().patrols.includes(2),'forecast');map()
 ranger(3)
 send('08:30 Signal restored')
 launch('Radio')
 set('[data-app=Radio] input','pine glow').form.requestSubmit()
 go('Radio','Ring bell')
 assert(saved().patrols.length===4,'all patrols');map()
 $('#scout').click();click('Mastery','.sheet')
 assert([...d.querySelectorAll('.trainingList strong')].filter(b=>b.textContent.includes('Trail Master')).length===12,'mastery')
 click('Camp map','.sheet')
 $('#player').value='Cat';w.load();$('#scout').click()
 assert(!$('.trainingList').textContent.includes('Trail Master'),'mastery by profile')
}
