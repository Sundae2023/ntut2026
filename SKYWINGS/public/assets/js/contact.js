const contactForm=document.getElementById('contact-form')
const contactStatus=document.getElementById('contact-status')
const contactButton=contactForm.querySelector('[type=submit]')

function showContactStatus(text){
 contactStatus.hidden=false
 contactStatus.textContent=text
}

function offerMailDraft({name,email,subject,message}){
 const params='?subject='+encodeURIComponent('[SKYWINGS] '+subject)+
  '&body='+encodeURIComponent('來信人：'+name+'\r\n回覆信箱：'+email+'\r\n\r\n'+message)
 const draft=document.createElement('a')
 draft.href='mailto:diduwwt2@gmail.com'+params
 draft.className='underline'
 draft.textContent='開啟郵件草稿 →'
 showContactStatus('此預覽無法直接寄信。請在郵件程式中確認草稿後寄出。 ')
 contactStatus.append(draft)
}

contactForm.addEventListener('submit',async event=>{
 event.preventDefault()
 const data=Object.fromEntries(new FormData(contactForm))
 if(location.protocol==='file:'||document.documentElement.dataset.hosting==='static'){
  offerMailDraft(data)
  return
 }
 contactButton.disabled=true
 showContactStatus('正在傳送訊號…')
 try{
  const response=await fetch('/api/contact',{
   method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),
   signal:AbortSignal.timeout(26000)
  })
  if(response.status===404||response.status===405){
   offerMailDraft(data)
   return
  }
  const {state}=await response.json()
  if(state==='offline'){offerMailDraft(data);return}
  if(state==='sent'){
   contactForm.reset()
   showContactStatus('寄件伺服器已接收您的訊息。')
   return
  }
  showContactStatus({
   limited:'傳送次數過多，請稍後再試。',
   invalid:'請檢查表單資料。'
  }[state]||'寄送失敗，內容已保留，請稍後再試。')
 }catch{
  showContactStatus('無法確認寄送結果，表單內容已保留。')
 }finally{
  contactButton.disabled=false
 }
})
