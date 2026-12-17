const logStrip=document.getElementById('log-strip')
const logControls=document.querySelector('.log-controls')
const [previousLog,nextLog]=logControls.querySelectorAll('button')
const reducedLogMotion=matchMedia('(prefers-reduced-motion: reduce)')

function syncLogControls(){
 const maxScroll=logStrip.scrollWidth-logStrip.clientWidth
 logControls.hidden=maxScroll<=2
 previousLog.disabled=logStrip.scrollLeft<=2
 nextLog.disabled=logStrip.scrollLeft>=maxScroll-2
}

function moveLog(direction){
 const [first,second]=logStrip.children
 const stride=second.offsetLeft-first.offsetLeft
 logStrip.scrollBy({left:direction*stride,behavior:reducedLogMotion.matches?'instant':'smooth'})
}
previousLog.addEventListener('click',()=>moveLog(-1))
nextLog.addEventListener('click',()=>moveLog(1))
logStrip.addEventListener('scroll',syncLogControls,{passive:true})
logStrip.addEventListener('keydown',event=>{
 if(event.target!==logStrip||!['ArrowLeft','ArrowRight'].includes(event.key))return
 event.preventDefault()
 moveLog(event.key==='ArrowLeft'?-1:1)
})
new ResizeObserver(syncLogControls).observe(logStrip)
syncLogControls()
