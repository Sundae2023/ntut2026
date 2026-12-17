const $=id=>document.getElementById(id)
const fleet=[
 ['SW-77','霓虹獵鷹','NEON FALCON',1280,80,'北岸防護罩開啟的時間很短。細長機身與後掠翼讓獵鷹能趕上這段窗口。','前艙玻璃自動濾除看板反光。','翼面微孔排出附著的酸雨。','尾部推進器負責高速巡航。'],
 ['SW-88','酸雨魔鬼魚','ACID MANTA',860,98,'雙層座艙沿著浮標繞開外島雨帶。落地後，地勤會逐片檢查黃色的抗蝕塗層。','雙層觀景窗隔離外側腐蝕霧。','寬翼下方設有回收雨水的集液槽。','雙渦輪進氣口裝有可替換濾網。'],
 ['SW-09','幽靈魟','GHOST RAY',620,72,'山腳停機坪沒有跑道。幽靈魟靠升力風扇垂直降落，再由升降梯把旅客送入地下。','低光導航窗辨識洞口標記。','靜音座艙降低進入山谷時的回音。','環形風扇讓機身能在窄谷中懸停。']
]
const stops=['霓虹不夜城','酸雨電路區','數據庇護所','賽博城','未知航線']
const clock=n=>String(n).padStart(2,'0')
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
$('rows').innerHTML=stops.map((n,i)=>'<details><summary>SW 00'+((i+1)%5)+'<span>'+n+'</span><span>'+['19:30','20:15','21:40','--:--','00:00'][i]+'</span><span>'+(i<3?'GATE 03':'—')+'</span><b></b></summary><p>'+(i<3?fleet[i][0]+'　/　'+destinations[i].desc+'　/　'+fleet[i][5]:i===3?'SECTOR-00 偶爾回傳來自 2026 年的報時，返程班表仍然空白。':'這班飛機沒有登機口。請留意 88.8 的下一次廣播。')+'</p>'+(i<4?'<button onclick="openBookingModal('+i+')">預約航班 →</button>':'')+'</details>').join('')
function board(){
 const now=new Date(),m=now.getHours()*60+now.getMinutes(),rain=+$('slider').value
 document.querySelector('#svc time').textContent=[now.getHours(),now.getMinutes(),now.getSeconds()].map(clock).join(':')
 document.querySelectorAll('#rows b').forEach((b,i)=>{
 const delay=rain===3?[20,35,15][i]:0,d=[1170,1215,1300][i]+delay-m
 const status=i===4?'禁止登機':i===3?'訊號異常':rain>=4?'暫停起飛':d<0?'已離港':d<=30?'開放登機':delay?'延誤 '+delay+' 分':'準時'
 if(status!==b.textContent){
 b.textContent=status;b.className=i>=3||rain>2?'alert':''
 if(!reduce.matches){void b.offsetWidth;b.classList.add('flip')}
 }
 })
}
board();setInterval(board,1000)
let model=0
const fleetPreview=$('fleet-preview')
const hangar=$('hangar')
const partNames=['前艙','機身','推進']
function showFleetPreview(anchor,heading,title,text){
 fleetPreview.querySelector('small').textContent=heading
 fleetPreview.querySelector('strong').textContent=title
 fleetPreview.querySelector('p').textContent=text
 fleetPreview.hidden=false
 const bounds=hangar.getBoundingClientRect(),area=anchor.getBoundingClientRect()
 const width=fleetPreview.offsetWidth,height=fleetPreview.offsetHeight
 const left=area.left-bounds.left+(area.width-width)/2
 const below=area.bottom-bounds.top+8
 fleetPreview.style.left=Math.max(8,Math.min(left,bounds.width-width-8))+'px'
 fleetPreview.style.top=(below+height<bounds.height-8?below:Math.max(8,area.top-bounds.top-height-8))+'px'
}
function hideFleetPreview(){fleetPreview.hidden=true}
function previewAircraft(){
 const item=fleet[model]
 showFleetPreview($('model'),item[0]+' / '+item[2],item[1],stops[model]+' 航線・巡航 '+item[3]+' km/h')
}
$('model').addEventListener('pointerenter',previewAircraft)
$('model').addEventListener('pointerleave',hideFleetPreview)
document.querySelectorAll('#engineering figure').forEach((figure,i)=>{
 figure.tabIndex=0
 const explain=()=>showFleetPreview(figure,fleet[model][0]+' / 三視圖',
  figure.querySelector('figcaption').textContent,
  ['查看機翼外形與機身配置。','比較機身長度、駕駛艙與尾部輪廓。','對照左右翼與推進裝置的配置。'][i])
 figure.addEventListener('pointerenter',explain)
 figure.addEventListener('focus',explain)
 figure.addEventListener('pointerleave',hideFleetPreview)
 figure.addEventListener('blur',hideFleetPreview)
})
hangar.addEventListener('keydown',event=>{if(event.key==='Escape')hideFleetPreview()})
function showModel(i){
 hideFleetPreview()
 model=(i+3)%3
 const x=fleet[model]
 $('model').style.backgroundPosition='center '+['0%','43%','100%'][model]
 $('plane').style.aspectRatio=['1280/375','1280/430','1280/466'][model]
 $('engineering').style.setProperty('--drawing-row',String(model*50)+'%')
 $('drawing-id').textContent=x[0]+'　'+x[2]
 $('modelname').textContent=x[0]+'　'+x[1]+' // '+x[2]
 $('spec').textContent=stops[model]+'　/　巡航 '+x[3]+' km/h　/　48 席　/　抗蝕指數 '+x[4]+'%'
 $('readout').textContent=x[5]
 $('pins').replaceChildren()
 ;[[19,53],[52,44],[82,52]].forEach(([xpos,y],k)=>{
 const b=document.createElement('button')
 b.style.left=xpos+'%';b.style.top=y+'%';b.textContent='0'+(k+1)
 b.setAttribute('aria-label',partNames[k]+'設備')
 b.setAttribute('aria-controls','readout')
 function previewPart(){showFleetPreview(b,x[0]+' / 0'+(k+1),partNames[k]+'設備',x[6+k])}
 b.addEventListener('pointerenter',previewPart)
 b.addEventListener('focus',previewPart)
 b.addEventListener('pointerleave',hideFleetPreview)
 b.addEventListener('blur',hideFleetPreview)
 function inspect(){
  $('pins').querySelectorAll('button').forEach(pin=>pin.setAttribute('aria-pressed',String(pin===b)))
  $('readout').textContent='0'+(k+1)+' // '+x[6+k]
 }
 b.setAttribute('aria-pressed','false')
 b.onclick=b.onmouseenter=b.onfocus=inspect
 $('pins').append(b)
 })
}
$('next').onclick=()=>showModel(model+1)
$('prev').onclick=()=>showModel(model-1)
$('mode').onclick=()=>{
 hideFleetPreview()
 const on=$('hangar').classList.toggle('tech')
 $('mode').setAttribute('aria-pressed',on)
 $('engineering').hidden=!on
 $('plane').hidden=on
 $('mode').textContent=on?'返回實體塗裝':'啟用工程視圖'
}
showModel(0)
const perks=['標準座椅、基本酸雨防護與五頻道娛樂。','加寬座位、霓虹餐飲、優先通關與進階神經娛樂。','液態金屬私人艙房，含商務艙服務、專屬餐飲與記憶備份。','新東京七號出口樓上，隔音睡眠艙附人工晨光。','九龍舊工廠改建的房間，床頭保留一台類比收音機。','地下雲端的模擬景觀房，可指定窗外的年代。']
const servicePhotos=['cabin-grid.jpg','cabin-neon.jpg','cabin-chrome.jpg','stay-capsule.jpg','stay-circuit.jpg','stay-memory.jpg']
const rules=['22:00 後入住請使用靜音通道。夢境匣須在退房前交還。','可借用酸雨衣，封街時請改走二樓連橋。提供義體檢測。','抵達時設定模擬時區，退房前請清除私人記憶快取。']
;[...trip.cabins,...trip.hotels].forEach((n,i)=>{
 const stay=i>=3,k=i%3,a=document.createElement('article')
 a.innerHTML='<img src="assets/img/'+servicePhotos[i]+'" alt="'+n+'情境示意"><small>'+(stay?stops[k]+'　¥'+trip.rates[k]+' / 人晚':'第 '+trip.rows[k].join('–')+' 排　票價 ×'+[1,1.6,2.5][k])+'</small><h3>'+n+'</h3><p>'+perks[i]+'</p>'+(stay?'<details><summary>住宿須知</summary><p>'+rules[k]+'</p></details>':'')+'<button class="action">'+(stay?'加入一晚住宿':'選擇此艙等')+' →</button>'
 a.querySelector('button').onclick=()=>stay?openBookingModal(k,{stay:1}):openBookingModal(undefined,{cabin:k})
 $(stay?'hotels':'classes').append(a)
})
$('plans').innerHTML=trip.plans.map((s,i)=>'<details><summary>'+s+'　/　'+['票價已含','+¥480 / 人','+¥980 / 人'][i]+'</summary><p>'+['航班取消與行李遺失，可向 3 號閘門申請備援。','包含基本保障，另含酸雨灼傷、義體損壞與延誤住宿。','含進階項目及記憶修復。若遇到另一個自己，請先確認誰持有登機證。'][i]+' 僅供虛構旅遊體驗。</p><button onclick="openBookingModal(undefined,{plan:'+i+'})">套用此方案</button></details>').join('')
const rain=$('rain').querySelector('canvas')
const rainContext=rain.getContext('2d')
const cityImage=new Image()
cityImage.src='assets/img/t-v-neo-city-day.jpg'
const drops=Array.from({length:365},()=>({
 x:Math.random(), y:Math.random(), depth:Math.random(), speed:.7+Math.random()*.6
}))
const glass=Array.from({length:55},()=>({
 x:Math.random(), y:Math.random(), radius:1.6+Math.random()*4, speed:Math.random()
}))
const wrap=(n,size)=>((n%size)+size)%size
function drawRain(ms){
 const level=+$('slider').value,t=ms/1000,w=rain.width,h=rain.height
 const ctx=rainContext
 ctx.clearRect(0,0,w,h)
 for(let layer=0;layer<3;layer++){
  const wind=44+level*24
  ctx.lineWidth=[.5,.8,1.1][layer]
  ctx.strokeStyle=['#a0c4dc21','#c5dded3a','#b7d7e359'][layer]
  ctx.beginPath()
  for(let i=0;i<38+level*62;i++){
   const p=drops[i]
   if(Math.floor(p.depth*3)!==layer)continue
   const fall=(190+layer*165)*p.speed
   const x=wrap(p.x*(w+100)-t*wind*p.speed,w+100)-30
   const y=wrap(p.y*(h+90)+t*fall,h+90)-55
   const length=fall*(.033+level*.004)
   ctx.moveTo(x,y)
   ctx.lineTo(x-length*wind/fall,y+length)
  }
  ctx.stroke()
 }
 if(!cityImage.naturalWidth)return
 const scale=Math.max(w/cityImage.width,h/cityImage.height)
 const scaledWidth=cityImage.width*scale,scaledHeight=cityImage.height*scale
 for(let i=0;i<level*11;i++){
  const p=glass[i],r=p.radius
  const y=wrap(p.y*h+t*(p.speed>.67?8+p.speed*6:0),h+36)-18,x=p.x*w
  if(p.speed>.67){
   const tail=ctx.createLinearGradient(x,y-23,x,y)
   tail.addColorStop(0,'#b4ddf500');tail.addColorStop(1,'#b4ddf551')
   ctx.strokeStyle=tail;ctx.lineWidth=1.1
   ctx.beginPath();ctx.moveTo(x+.7,y-23);ctx.quadraticCurveTo(x-.4,y-9,x,y);ctx.stroke()
  }
  ctx.beginPath();ctx.ellipse(x,y,r*.68,r,0,0,Math.PI*2)
  ctx.save();ctx.clip()
  ctx.filter='brightness(.77) contrast(1.23)'
  ctx.drawImage(cityImage,(w-scaledWidth)/2+x*.54-8,(h-scaledHeight)/2+y*.54,scaledWidth*.46,scaledHeight*.46)
  ctx.restore()
  ctx.strokeStyle='#082233a8';ctx.lineWidth=1;ctx.stroke()
  ctx.beginPath();ctx.ellipse(x,y,r*.65,r*.94,0,3.45,5.15)
  ctx.strokeStyle='#cde9fa8c';ctx.lineWidth=.85;ctx.stroke()
 }
}
cityImage.addEventListener('load',()=>drawRain(performance.now()))


function weather(){
 const i=$('slider').value-1
 $('rain').style.setProperty('--fog',i*.9+'px')
 $('level').textContent='0'+(i+1)+' // '+['霓虹細雨','酸性降雨','腐蝕暴雨','黑色風暴','白噪天候'][i]
 $('metrics').textContent='能見度 '+[95,72,35,12,0][i]+'%　訊號 '+[98,88,62,21,0][i]+'%'
 $('warning').textContent=['航道正常，基本保障已啟用。','戶外請穿防護衣。','部分航班延誤，建議進階防護。','防護罩鎖定，請留在轉運站。','00.0 //「塔台，這裡是明天的你。」'][i]
 drawRain(0);board()
}
$('slider').oninput=weather;weather()
new IntersectionObserver(([entry])=>{
 clearInterval(rain.timer)
 if(entry.isIntersecting&&!reduce.matches)rain.timer=setInterval(()=>drawRain(performance.now()),40)
}).observe(rain)
$('credits').innerHTML='<a href="https://unsplash.com/photos/48xm3NIBdZ0">霓虹膠囊旅館 / Buddy AN · Unsplash ↗</a>'
const player=$('radio-player'), status=$('radio-status')
function showTrack(){
 const i=$('channel').selectedIndex
 const [title,code]=tracks[i]
 const source=$('track-source')
 $('dial').textContent=$('channel').value.slice(0,4)
 source.textContent=title+' — Kevin MacLeod'
 source.href='https://incompetech.com/music/royalty-free/index.html?isrc='+code
}
async function playTrack(){
 try{
  await player.play()
  status.textContent=''
 }catch(error){
  if(error.name!=='AbortError')status.textContent='無法播放這首曲目，請重新選擇頻道或點曲名開啟來源。'
 }
}
function tune(continueListening=false){
 const i=$('channel').selectedIndex
 player.src='assets/audio/radio-'+i+'.mp3'
 status.textContent=''
 showTrack()
 if(continueListening)void playTrack()
}
$('channel').onchange=()=>tune(!player.paused)
$('play').onclick=()=>player.paused?playTrack():player.pause()
$('volume').oninput=()=>{player.volume=$('volume').value/100}
player.addEventListener('play',()=>$('play').textContent='Ⅱ 暫停')
player.addEventListener('pause',()=>$('play').textContent='▶ 播放')
player.addEventListener('ended',()=>$('play').textContent='▶ 重播')
player.volume=$('volume').value/100

const scope=$('scope'), drawing=scope.getContext('2d')
const progress=$('track-position')
let visuals, scopeFrame
function drawSpectrum(){
 const playing=!player.paused&&!player.ended
 const {bands,fps,data}=visuals
 const position=Math.min(player.currentTime*fps,data.length/bands-1)
 const previous=Math.floor(position), mix=position-previous
 drawing.clearRect(0,0,800,132)
 for(let band=0;band<bands;band++){
  const first=data[previous*bands+band]
  const next=data[(previous+1)*bands+band]??first
  const amplitude=playing&&!reduce.matches?(first+(next-first)*mix)/255:0
  const height=3+amplitude*125
  drawing.fillStyle=band%6===0?'#ff6ec7':'#39ff14'
  drawing.fillRect(band*(800/bands),132-height,800/bands-3,height)
 }
 if(playing&&!reduce.matches)scopeFrame=requestAnimationFrame(drawSpectrum)
}
function refreshSpectrum(){
 cancelAnimationFrame(scopeFrame)
 const track=radioSpectra[$('channel').selectedIndex]
 if(visuals?.track!==track){
  visuals={track,fps:track.fps,bands:track.bands,data:Uint8Array.from(atob(track.data),c=>c.charCodeAt(0))}
 }
 drawSpectrum()
}
$('channel').addEventListener('change',()=>{
 progress.value=0
 progress.disabled=true
 refreshSpectrum()
})
for(const event of ['play','pause','ended','seeked'])player.addEventListener(event,refreshSpectrum)
player.addEventListener('loadedmetadata',()=>{
 progress.max=player.duration
 progress.disabled=false
})
player.addEventListener('timeupdate',()=>{ progress.value=player.currentTime })
progress.addEventListener('input',()=>{ player.currentTime=Number(progress.value) })
player.addEventListener('volumechange',()=>{ $('volume').value=Math.round(player.volume*100) })
reduce.addEventListener('change',refreshSpectrum)
tune()
refreshSpectrum()

