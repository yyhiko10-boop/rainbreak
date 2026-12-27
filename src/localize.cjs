const dict=require('./en.json')
module.exports=source=>{
 const re=new RegExp(Object.keys(dict).sort((a,b)=>b.length-a.length).map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g')
 source=source.replace("btn('mute',","btn('language',EN?'中文':'English','util')+btn('mute',").replace("function action(id){","function action(id){if(id==='language'){location.hash=EN?'zh':'en';location.reload();return}")
 source=source.replace(/'[^'\n]*[\u4e00-\u9fff][^'\n]*'/g,s=>{
 let t=s.replace(re,m=>dict[m]).replace(/」/g,'').replace(/：/g,' ').replace(/、/g,', ').replace(/ 和 /g,' and ').replace('Q / R','Q / R')
 return t===s?s:'(EN?'+t+':'+s+')'
 })
 return "const EN=location.hash!=='#zh';document.documentElement.lang=EN?'en':'zh-CN';\n"+source
}
