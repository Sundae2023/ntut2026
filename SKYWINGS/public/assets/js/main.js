const destinations = [
  { name: '霓虹不夜城 // 新東京', desc: '本週 3 人飛往此處 // 平均 4h 20m' },
  { name: '酸雨電路區 // 九龍寨城', desc: '本週 7 人飛往此處 // 平均 6h 05m' },
  { name: '數據庇護所 // 地下雲端', desc: '本週 2 人飛往此處 // 平均 3h 40m' },
  { name: '賽博城 // 未知', desc: '本週 12 人飛往此處 // 平均 3h 15m' },
  { name: '亂流區 // 訊號遺失', desc: '塔台不建議，但你可以試試。' }
];

function toggleMobileMenu() {
  document.getElementById('mobile-menu')?.classList.toggle('hidden');
}

function handleNewsletter(e) {
  e.preventDefault();
  e.target.reset();
  showToast('塔台廣播已訂閱 // 不錯過任何起飛');
}

async function spinDestination(){
 const get=id=>document.getElementById(id)
 const button=get('tune'),panel=get('destination-result'),title=get('destination-name')
 const label=get('band'),info=get('destination-desc'),book=get('take-route')
 if(!button||button.disabled)return
 button.disabled=true; title.setAttribute("aria-hidden","true")
 button.textContent='塔台調頻中…'
 panel.classList.remove('hidden')
 book.hidden=true
 label.textContent='88.8 MHz // 搜尋航線'
 info.textContent='請保持連線，塔台正在掃描網格。'
 const index=Math.floor(Math.random()*destinations.length)
 const lost=index===4
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 if(!reduced){
  for(let n=15;n>0;n--){
   const delay=64+Math.round(245*Math.pow(1-n/15,3))
   title.textContent=destinations[(index+15-n)%5].name
   title.animate([{transform:'translateY(-8px)',opacity:.45},{transform:'none',opacity:1},{transform:'translateY(8px)',opacity:.45}],delay)
   await new Promise(resolve=>setTimeout(resolve,delay))
  }
 }
 const pick=destinations[index]
 label.textContent=lost?'88.8 MHz // 訊號中斷':'88.8 MHz // 航線鎖定'
 title.textContent=pick.name
 title.removeAttribute('aria-hidden')
 info.textContent=lost?'這段空域暫停通航，請重新調頻。':pick.desc
 button.disabled=false
 button.textContent='重新調頻'
 if(!lost){
  book.textContent='領取這班登機證 →'
  book.hidden=false
  book.onclick=()=>openBookingModal(index)
 }
 showToast(lost?'白噪干擾 // 請重新調頻':'塔台廣播 // 下一站，'+pick.name.split(' // ')[0])
}
function showToast(message) {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = 'bg-acid-black border-2 border-acid-green text-acid-green px-4 py-2 text-[10px] tracking-wider hard-shadow-pink';
  toast.innerHTML = '<span class="text-acid-pink mr-1">//</span> ' + message;
  container.appendChild(toast);

  setTimeout(function () {
    toast.remove();
  }, 3500);
}

function updateClock() {
  const el = document.getElementById('tower-clock');
  if (!el) return;
  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  const s = String(now.getSeconds()).padStart(2, '0');
  el.textContent = h + ':' + m + ':' + s;
}
if (document.getElementById('tower-clock')) {
  updateClock();
  setInterval(updateClock, 1000);
}
const modal=document.querySelector('#booking-modal')
modal.innerHTML=`
<button aria-label="關閉" id="dismiss" type="button">×</button>
<small>// 88.8　BOARDING PASS</small>
<h2 id="booking-title">領取登機證</h2>
<form>
<label>目的地<select name="route">${destinations.slice(0,4).map((d,i)=>'<option value="'+i+'">'+d.name+'</option>').join('')}</select></label>
<label>起飛日<input name="date" type="date" required></label>
<label>旅客人數<select name="count">${Array.from({length:10},(_,i)=>'<option value="'+(i+1)+'">'+(i+1)+' 人</option>').join('')}</select></label>
<label>艙等<select name="cabin"><option value="0">GRID 經濟艙 ×1</option><option value="1">NEON 商務艙 ×1.6</option><option value="2">CHROME 頭等艙 ×2.5</option></select></label>
<details id="extras"><summary style="cursor:pointer;padding:8px 0">住宿與防護選項</summary>
<label>抵達日住宿<select name="stay"><option value="0">不住宿</option><option value="1">入住一晚</option></select></label>
<label>旅行保障<select name="plan"><option value="0">基本保障（已含）</option><option value="1">進階防護 +¥480 / 人</option><option value="2">黑盒保障 +¥980 / 人</option></select></label></details>
<label>Email 電子信箱<input name="email" type="email" autocomplete="email" placeholder="traveler@example.com" maxlength="254" pattern=".+@.+[.].+" required></label>
<p id="quote" aria-live="polite"></p><p>每組旅客共用一張主題登機證，副本將寄至此信箱。</p>
<button type="submit">下一步：選擇座位　↗</button>
</form>`
const booking=modal.querySelector('form')
modal.querySelector('#dismiss').onclick=()=>modal.close()
function quoteTrip(){
 const r=booking.elements.route.value
 const stay=booking.elements.stay
 stay.disabled=r==='3'
 if(stay.disabled)stay.value='0'
 stay.options[1].textContent=stay.disabled?'無住宿資料':trip.hotels[r]+' +¥'+trip.rates[r]+' / 人'
 document.querySelector('#quote').textContent=trip.describe(Object.fromEntries(new FormData(booking)))+'（模擬）'
}
booking.addEventListener('change',quoteTrip)
function openBookingModal(i,opts={}){
 if(i!==undefined) booking.elements.route.value=i
 const now=new Date()
 booking.elements.date.min=new Date(now-now.getTimezoneOffset()*60000).toISOString().slice(0,10)
 for(const k of ['cabin','stay','plan'])if(opts[k]!=null)booking.elements[k].value=opts[k]
 document.querySelector('#extras').open=!!(+booking.elements.stay.value||+booking.elements.plan.value)
 quoteTrip()
 modal.showModal()
 modal.scrollTop=0
}
booking.elements.date.addEventListener('click',function(){
 try{this.showPicker?.()}catch{}
})
booking.onsubmit=e=>{
 e.preventDefault()
 const data=Object.fromEntries(new FormData(booking))
 if(location.protocol!=='file:'){
  try{sessionStorage.setItem('sw-email',data.email)}
  catch{showToast('請允許分頁儲存後再試');return}
 }
 delete data.email
 location.href='seats.html#'+new URLSearchParams(data)
}

