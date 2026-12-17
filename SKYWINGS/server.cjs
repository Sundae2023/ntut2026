const trip=require("./public/assets/js/trip.js")
const express=require('express'),{rateLimit}=require('express-rate-limit')
const app=express(), env=process.env
const port=Number(env.SMTP_PORT||587)
const mail=env.SMTP_HOST&&env.MAIL_FROM&&require('nodemailer').createTransport({
 host:env.SMTP_HOST,port,secure:port===465,requireTLS:true,
 auth:env.SMTP_USER?{user:env.SMTP_USER,pass:env.SMTP_PASS}:undefined,
 connectionTimeout:6000,greetingTimeout:6000,socketTimeout:10000
})
app.use(express.static(__dirname+'/public'))
const limits={windowMs:600000,message:{state:'limited'}}
const contactRecipient = 'diduwwt2@gmail.com'
const contactEmailPattern = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/
app.post('/api/contact',
 rateLimit({windowMs:600000,limit:5,message:{state:'limited'}}),
 express.json({limit:'24kb'}),
 async(req,res)=>{
  const fields = ['name','email','subject','message']
  const lengths = [100,254,150,3000]
  const values = fields.map(key=>typeof req.body?.[key]==='string'?req.body[key].trim():'')
  const [name,email,subject,message] = values
  if(values.some((value,i)=>!value||value.length>lengths[i])||
      !contactEmailPattern.test(email)||/[\r\n]/.test(subject)) {
   return res.status(400).json({state:'invalid'})
  }
  if(!mail)return res.status(503).json({state:'offline'})
  try{
   const result=await mail.sendMail({
    from:env.MAIL_FROM,to:contactRecipient,replyTo:email,
    subject:'[SKYWINGS] '+subject,
    text:'來信人：'+name+'\n回覆信箱：'+email+'\n\n'+message
   })
   if(result.accepted.length)return res.json({state:'sent'})
   return res.status(502).json({state:'failed'})
  }catch(error){
   console.error('Contact SMTP',error.code)
   return res.status(502).json({state:'failed'})
  }
 })

app.post('/api/pass',rateLimit({...limits,limit:10}),express.json({limit:'2kb'}),
 rateLimit({...limits,limit:3,keyGenerator:req=>String(req.body?.email).trim().toLowerCase()}),
 async(req,res)=>{
 const {email,date,count,route,id,seats,cabin='0',stay='0',plan='0'}=req.body||{}
 if(!Array.isArray(seats)||seats.length!==Number(count)||new Set(seats).size!==seats.length||seats.some(s=>typeof s!=="string"||!/^[1-8][A-F]$/.test(s))|| ![email,date,count,route,id].every(x=>typeof x==='string')||
 !/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email)||email.length>254||
 !/^[0-3]$/.test(route)||!/^([1-9]|10)$/.test(count)||!/^\d{2,10}$/.test(id)||
 !/^\d{4}-\d\d-\d\d$/.test(date)||!Number.isFinite(Date.parse(date))||
 new Date(date).toISOString().slice(0,10)!==date||Date.parse(date)<Date.now()-38*3600000)
 return res.status(400).json({state:'failed'})
 if(!['0','1','2'].includes(cabin)||!['0','1','2'].includes(plan)||!['0','1'].includes(stay)||(route==='3'&&stay==='1')||seats.some(s=>+s[0]<trip.rows[cabin][0]||+s[0]>trip.rows[cabin][1]))return res.status(400).json({state:'failed'})
 if(!mail)return res.status(503).json({state:'offline'})
 const city=['霓虹不夜城 // 新東京','酸雨電路區 // 九龍寨城','數據庇護所 // 地下雲端','賽博城 // 未知'][route]
 const pics=['masayuki-koyama-shota11-sharp-00000.jpg','t-v-neo-city-day.jpg','September 02 2018 at 10_43PM.jpg','01.jpg']
 const lines=['SKYWINGS // ACID RADIO　88.8','電子登機證　SW-'+id,city,'航班 SW 00'+(+route+1),'起飛日 '+date,'旅客 '+count+' 人','登機門 03',trip.describe({route,count,cabin,stay,plan}),'座位 '+seats.join(' / '),'主題體驗票券，無實際搭機效力。']
 try{
 const result=await mail.sendMail({attachments:[{filename:"destination.jpg",path:__dirname+"/public/assets/img/"+pics[route],cid:"destination@skywings"}],from:env.MAIL_FROM,to:email,subject:'SKYWINGS 電子登機證 ｜ '+city,text:lines.join('\n'),html:'<div style="background:#101010;color:#39ff14;padding:28px;font:16px monospace">'+lines.map((x,i)=>i===2?'<img src="cid:destination@skywings" alt="目的地" width="560" style="width:100%;max-width:560px;display:block"><h1 style="background:#0a0a0a;color:#e6ff00;border-left:5px solid #ff6ec7;padding:16px">'+x+'</h1>':'<p>'+x+'</p>').join('')+'</div>'})
 res.json({state:result.accepted.length?'sent':'failed'})
 }catch(error){console.error('SMTP',error.code);res.status(502).json({state:'failed'})}
})
app.listen(Number(env.PORT||3088),env.HOST||'127.0.0.1',()=>console.log('SKYWINGS http://localhost:'+(env.PORT||3088)))


