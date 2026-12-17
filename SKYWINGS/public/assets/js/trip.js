const trip={
 cabins:['GRID 經濟艙','NEON 商務艙','CHROME 頭等艙'],
 hotels:['霓虹膠囊旅館','電路旅棧','記憶套房'],
 rates:[1200,860,2400],
 plans:['基本保障','進階防護','黑盒保障'],
 rows:[[5,8],[3,4],[1,2]],
 describe({route,count,cabin='0',stay='0',plan='0'}){
  const fare=[8888,12400,7600][route]
  const price=fare?(Math.round(fare*[1,1.6,2.5][cabin])+(+stay?this.rates[route]:0)+[0,480,980][plan])*count:null
  return [this.cabins[cabin],this.plans[plan],+stay?this.hotels[route]+' × 1 晚':'不住宿',price?'合計 ¥'+price.toLocaleString('en-US'):'票價待定'].join(' ｜ ')
 }
}
if(typeof module!=='undefined')module.exports=trip
