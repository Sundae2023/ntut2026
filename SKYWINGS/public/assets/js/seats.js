const {date,count,route,cabin='0',stay='0',plan='0'}=Object.fromEntries(new URLSearchParams(location.hash.slice(1)))
const el=id=>document.getElementById(id)
const offline=location.protocol==='file:'
const email=offline?'':sessionStorage.getItem('sw-email')
if(/^[012]$/.test(cabin)&&/^[01]$/.test(stay)&&/^[012]$/.test(plan)&&(offline||email)&&/^[0-3]$/.test(route)&&/^([1-9]|10)$/.test(count)&&/^\d{4}-\d\d-\d\d$/.test(date)){
 document.querySelector('article').hidden=false
 el('notice').textContent='每位旅客選一席。A、F 靠窗，C、D 靠走道。再次點選可取消。'
 el('flight').textContent='FLIGHT // SW 00'+(+route+1)+'　↑ 機頭'
 el('city').textContent=['霓虹不夜城','酸雨電路區','數據庇護所','賽博城'][route]
 el('info').textContent=date+'　/　'+count+' 人'
 const [first,last]=trip.rows[cabin]
 el('info').textContent+=' ｜ '+trip.describe({count,route,cabin,stay,plan})
 el('notice').textContent+=' 本艙開放第 '+first+' 至 '+last+' 排。'
 if(history.length>1)el('back').onclick=e=>{e.preventDefault();history.back()}
 const picked=new Set(),btn=el('issue')
 function update(){
  el('total').textContent='已選座位　'+picked.size+' / '+count
  el('summary').textContent=[...picked].join(' · ')
  btn.disabled=picked.size!==+count
  for(const seat of el('map').querySelectorAll('[data-seat]')){
   const on=picked.has(seat.dataset.seat)
   seat.setAttribute('aria-pressed',on)
   seat.disabled=!on&&picked.size===+count
  }
 }
 function draw(){
  picked.clear()
  const busy=new Set()
  const capacity=(last-first+1)*6
  while(busy.size<Math.min(capacity-count,capacity/3))busy.add((first-1)*6+Math.floor(Math.random()*capacity))
  const map=el('map')
  map.replaceChildren()
  for(const c of 'ABC DEF')map.append(Object.assign(document.createElement('span'),{textContent:c}))
  for(let i=(first-1)*6;i<last*6;i++){
   const row=1+Math.floor(i/6),name=row+'ABCDEF'[i%6]
   if(i%6===3)map.append(Object.assign(document.createElement('small'),{textContent:row}))
   const seat=document.createElement('button')
   if(busy.has(i)){
    seat.textContent='×'
    seat.setAttribute('aria-label',name+' 已佔用')
    seat.disabled=true
   }else{
    seat.dataset.seat=seat.textContent=name
    seat.onclick=()=>{if(!picked.delete(name))picked.add(name);update()}
   }
   map.append(seat)
  }
  update()
 }
 draw()
 window.addEventListener('pageshow',e=>{if(e.persisted)draw()})
 btn.onclick=async()=>{
  if(btn.disabled)return
  const data={cabin,stay,plan,route,date,count,email,seats:[...picked],id:crypto.getRandomValues(new Uint32Array(2)).join('').slice(0,10)}
  btn.disabled=true
  btn.textContent='塔台處理中…'
  document.querySelector('article').inert=true
  let state='offline'
  if(!offline&&document.documentElement.dataset.hosting!=='static'){
   try{
    const res=await fetch('/api/pass',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(20000)})
    state=(await res.json()).state
   }catch{state='unknown'}
   sessionStorage.removeItem('sw-email')
  }
  delete data.email
  location.replace('pass.html#'+new URLSearchParams({...data,state}))
 }
}
