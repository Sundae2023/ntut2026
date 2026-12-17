const viewport=document.querySelector('.viewport')
const atlas=document.querySelector('.atlas')
viewport.scrollLeft=viewport.scrollWidth-viewport.clientWidth
// Survey sites in map coordinates, clear of the fixed labels and approach paths.
const sites=[
 [268,202,'西嶺'],[438,274,'山谷西口'],[784,84,'北坡'],[1146,108,'北岸高地'],
 [1554,239,'北堤'],[67,542,'西岸'],[299,650,'舊鐵道'],[568,795,'南環路'],
 [738,844,'南堤'],[1050,690,'港區東側'],[1210,598,'跨海橋'],[1596,560,'外島東側']
]

for(let n=1;n<=4;n++){
 const [x,y,area]=sites.splice(Math.floor(Math.random()*sites.length),1)[0]
 const id='obs'+n,code='OBS-0'+n
 const randomInt=max=>Math.floor(Math.random()*max)
 const rain=1+randomInt(4)
 const description=area+'　／　酸雨 0'+rain+' 級　／　風速 '+(5+randomInt(38))+' km/h　／　訊號 '+(55+randomInt(45))+'%'
 const marker=document.createElement('button')
 marker.type='button'
 marker.dataset.point=id
 marker.className='obs-pin'
 marker.style.cssText='--c:#65efff;left:'+x/17.29+'%;top:'+y/9.1+'%'
 marker.setAttribute('aria-label',code+' '+area+'觀測站')
 marker.setAttribute('aria-controls','sat-info')
 marker.textContent='◇ 0'+n
 Object.assign(marker.dataset,{name:'觀測站',code,desc:description})
 atlas.append(marker)
 const group=document.createElementNS('http://www.w3.org/2000/svg','g')
 group.setAttribute('class','survey-link')
 group.setAttribute('stroke','#65efff')
 group.innerHTML='<path class="region-connection" d="M846 540 Q'+((x+846)/2)+' '+((y+540)/2+50)+' '+x+' '+y+'"/><path stroke="#65efff" fill="#021329" d="M'+x+' '+(y-13)+'l13 13 -13 13 -13 -13Z"/>'
 atlas.querySelector('.routes').append(group)
}


document.querySelectorAll('#map button[data-point]').forEach(button=>{
 button.onclick=()=>{
  const id=button.dataset.point
  const marker=atlas.querySelector('[data-point="'+id+'"]')
  const {name,code,desc}=marker.dataset
  document.querySelectorAll('#map [data-point]').forEach(item=>item.classList.toggle('tuned',item.dataset.point===id))
  viewport.scrollLeft=marker.offsetLeft-viewport.clientWidth/2
  const info=document.getElementById('sat-info')
  info.textContent=name+'　//　'+code+'　｜　'+desc
 }
})
const pins=[...atlas.querySelectorAll('a,button')]
const choices=[...document.querySelector('.atlas-menu').children]
const lines=atlas.querySelectorAll('.routes g')
const byCode=new Map(choices.map(link=>[link.dataset.code,link]))
const mapPreview=document.getElementById('map-preview')
const previewPhoto=mapPreview.querySelector('.map-preview-photo')
const previewPhotos={
 'SW 001':'masayuki-koyama-shota11-sharp-00000.jpg',
 'SW 002':'t-v-neo-city-day.jpg',
 'SW 003':'September 02 2018 at 10_43PM.jpg'
}
let activePin=null

function highlight(pin){
 pins.forEach((marker,i)=>{
  const selected=marker===pin
  marker.classList.toggle('lit',selected)
  byCode.get(marker.dataset.code)?.classList.toggle('lit',selected)
  lines[i]?.classList.toggle('lit',selected)
 })
}

function placePreview(){
 if(!activePin)return
 const rect=activePin.getBoundingClientRect(),bounds=viewport.getBoundingClientRect()
 const leftBound=Math.max(bounds.left+6,8)
 const rightBound=Math.min(bounds.right-6,innerWidth-8)
 if(rect.right<leftBound||rect.left>rightBound||rect.bottom<Math.max(0,bounds.top)||rect.top>Math.min(innerHeight,bounds.bottom)){
  mapPreview.hidden=true
  return
 }
 mapPreview.hidden=false
 const width=mapPreview.offsetWidth,height=mapPreview.offsetHeight,gap=8
 const left=Math.max(leftBound,Math.min(rect.left+(rect.width-width)/2,rightBound-width))
 const below=rect.bottom+gap
 const top=below+height<=Math.min(bounds.bottom,innerHeight)-4?below:Math.max(8,rect.top-height-gap)
 mapPreview.style.left=left+'px'
 mapPreview.style.top=top+'px'
}

function previewPin(pin,reveal){
 if(!pin)return
 activePin=pin
 highlight(pin)
 const {name,code,desc,preview}=pin.dataset
 const file=preview||previewPhotos[code]
 const number=byCode.get(code)?.querySelector('i')?.textContent
 previewPhoto.style.backgroundImage='url("assets/img/'+(file||'bay-blue.png')+'")'
 previewPhoto.classList.toggle('map-crop',!file)
 const point=lines[pins.indexOf(pin)]?.querySelector('circle')
 const x=point?Number(point.getAttribute('cx'))/17.29:parseFloat(pin.style.left)
 const y=point?Number(point.getAttribute('cy'))/9.1:parseFloat(pin.style.top)
 previewPhoto.style.backgroundPosition=file?'center':x+'% '+y+'%'
 mapPreview.querySelector('small').textContent=[number,code].filter(Boolean).join(' / ')
 mapPreview.querySelector('strong').textContent=name
 mapPreview.querySelector('p').textContent=desc
 mapPreview.style.setProperty('--preview-color',pin.style.getPropertyValue('--c')||'#65efff')
 if(reveal){
  const offset=pin.offsetLeft-viewport.scrollLeft,half=pin.offsetWidth/2
  if(offset<half+8||offset>viewport.clientWidth-half-8)
   viewport.scrollLeft=pin.offsetLeft-viewport.clientWidth/2
 }
 placePreview()
}

function closePreview(){
 activePin=null
 mapPreview.hidden=true
 highlight(null)
}

for(const [items,isMenu] of [[pins,false],[choices,true]]){
 for(const item of items){
  const pin=isMenu?pins.find(marker=>marker.dataset.code===item.dataset.code):item
  item.addEventListener('pointerenter',event=>{if(event.pointerType!=='touch')previewPin(pin,isMenu)})
  item.addEventListener('focus',()=>previewPin(pin,true))
  item.addEventListener('pointerleave',closePreview)
  item.addEventListener('blur',closePreview)
 }
}
viewport.addEventListener('scroll',placePreview,{passive:true})
window.addEventListener('scroll',placePreview,{passive:true})
window.addEventListener('resize',placePreview)
document.getElementById('map').addEventListener('keydown',event=>{
 if(event.key==='Escape')closePreview()
})


;(()=>{
 const canvas=atlas.querySelector('.dust'),ctx=canvas.getContext('2d')
 canvas.width=1729;canvas.height=910
 const flights=Array.from(lines).slice(0,3).map((group,i)=>{
  const path=group.querySelector('path'),length=path.getTotalLength()
  return {group,path,length,period:[13,18.25,11][i],offset:[.34,.68,.17][i]}
 })
 const grain=document.createElement('canvas')
 grain.width=256;grain.height=128
 const gc=grain.getContext('2d')
 for(let i=0;i<16500;i++){
  gc.fillStyle=Math.random()<.5?'#d8e8ff':'#000'
  gc.fillRect(Math.floor(Math.random()*256),Math.floor(Math.random()*128),1.7,1.7)
 }
 const texture=ctx.createPattern(grain,'repeat')
 const sprites=['#38afff','#54ecff','#9bffde'].map(color=>{
  const c=document.createElement('canvas')
  c.width=c.height=32
  const g=c.getContext('2d'),light=g.createRadialGradient(16,16,0,16,16,16)
  light.addColorStop(0,'#ffffff')
  light.addColorStop(.16,color)
  light.addColorStop(.38,color+'60')
  light.addColorStop(1,color+'00')
  g.fillStyle=light;g.fillRect(0,0,32,32)
  return c
 })
 const motes=Array.from({length:1650},(_,i)=>{
  const layer=i<1120?0:i<1550?1:2
  return {x:Math.random()*1780,y:Math.random()*960,layer,
   speed:[12,26,43][layer]*(.65+Math.random()*.7),
   size:[1.875,3.75,6.375][layer]*(.75+Math.random()*.55)}
 })
 const scan=ctx.createLinearGradient(0,-50,0,1)
 scan.addColorStop(0,'#38cfff00');scan.addColorStop(.97,'#38cfff15');scan.addColorStop(1,'#68dfff52')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let frame,last=-100
 function render(ms){
  if(!reduced.matches)frame=requestAnimationFrame(render)
  if(ms-last<40)return
  last=ms
  const t=ms/1000
  ctx.clearRect(0,0,1729,910)
  ctx.save()
  const grainFrame=Math.floor(t*12)
  ctx.translate(-grainFrame*37%256,-grainFrame*59%128)
  ctx.fillStyle=texture;ctx.globalAlpha=.105
  ctx.fillRect(0,0,1985,1038)
  ctx.restore()
  ctx.save()
  ctx.globalCompositeOperation='lighter'
  for(const p of motes){
   const x=(p.x+t*p.speed)%1780-25
   const y=(p.y+960-(t*p.speed*.32)%960+16*Math.sin(x*.012+p.y*.003+t*.48))%960-25
   ctx.globalAlpha=.58+.31*Math.sin(t*1.6+p.y+x*.004)
   ctx.drawImage(sprites[p.layer],x,y,p.size,p.size)
  }
  ctx.restore()
  ctx.save()
  ctx.fillStyle='#02051e'
  ctx.globalAlpha=.13
  for(let y=0;y<910;y+=5)ctx.fillRect(0,y,1729,1)
  if(!reduced.matches){
   ctx.globalAlpha=1
   ctx.translate(0,(t*103)%960)
   ctx.fillStyle=scan;ctx.fillRect(0,-50,1729,51)
  }
  ctx.restore()
  for(const {group,path,length,period,offset} of flights){
   const pos=((t/period+offset)%1)*length
   if(pos<23||pos>length-18)continue
   const lit=group.classList.contains('lit')
   for(let j=3;j>=0;j--){
    const p=path.getPointAtLength(pos-6*j)
    ctx.globalAlpha=j?.48-j*.1:1
    const size=j?3:lit?10:7
    ctx.fillStyle=j?'#39ff14':'#bcff98'
    if(!j){
     ctx.fillStyle='#03152a'
     ctx.fillRect(p.x-size/2-2,p.y-size/2-2,size+4,size+4)
     ctx.fillStyle='#99ff79'
    }
    ctx.fillRect(p.x-size/2,p.y-size/2,size,size)
   }
  }
  const pulse=t%5
  if(pulse<1.6&&!reduced.matches){
   ctx.globalAlpha=.65*(1-pulse/1.6)
   ctx.strokeStyle='#ff91cc';ctx.lineWidth=1.6
   ctx.beginPath();ctx.arc(846,540,17+pulse*23,0,Math.PI*2);ctx.stroke()
  }
  ctx.globalAlpha=1
 }
 function sync(){
  cancelAnimationFrame(frame)
  last=-100
  const rect=canvas.getBoundingClientRect()
  if(rect.bottom>=0&&rect.top<=innerHeight&&!document.hidden)render(reduced.matches?0:performance.now())
 }
 new IntersectionObserver(sync).observe(canvas)
 reduced.addEventListener('change',sync)
 document.addEventListener('visibilitychange',sync)
})()








