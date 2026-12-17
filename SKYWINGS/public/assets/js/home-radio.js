(() => {
 const deck=document.querySelector('.home-radio')
 const audio=document.getElementById('home-audio')
 const play=document.getElementById('home-play')
 const channel=document.getElementById('home-channel')
 const source=document.getElementById('home-track')
 const status=document.getElementById('home-radio-status')

 async function startPlayback(){
  try{
   await audio.play()
   status.hidden=true
  }catch(error){
   if(error.name==='AbortError')return
   status.textContent='播放失敗，請再試一次或開啟完整播放器。'
   status.hidden=false
  }
 }
 function tune(){
  const index=channel.selectedIndex
  const wasPlaying=!audio.paused
  const [title,code]=tracks[index]
  audio.src='assets/audio/radio-'+index+'.mp3'
  source.textContent=title+' — Kevin MacLeod'
  source.href='https://incompetech.com/music/royalty-free/index.html?isrc='+code
  source.title=source.textContent+' · CC BY 4.0'
  status.hidden=true
  if(wasPlaying)void startPlayback()
 }
 function showPlayback(){
  const active=!audio.paused&&!audio.ended
  deck.classList.toggle('is-playing',active)
  play.firstElementChild.textContent=active?'Ⅱ':'▶'
  play.setAttribute('aria-label',active?'暫停廣播':'播放廣播')
 }

 audio.volume=.3
 channel.addEventListener('change',tune)
 play.addEventListener('click',()=>audio.paused?startPlayback():audio.pause())
 for(const event of ['play','pause','ended','emptied'])audio.addEventListener(event,showPlayback)
 tune()
})()
