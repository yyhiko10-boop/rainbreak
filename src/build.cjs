const fs=require('fs')
const read=f=>fs.readFileSync(f,'utf8')
const asset=f=>fs.readFileSync(f).toString('base64')
const files=['core','mesh','world','models','fx','audio','combat','director','overlay','menu','main']
const script=files.map(x=>read(x+'.js')).join('\n;\n')
const bundled=require('esbuild').buildSync({stdin:{contents:require('./localize.cjs')(script),resolveDir:__dirname},bundle:true,minify:true,write:false,format:'iife',target:'chrome110'}).outputFiles[0].text
let html=read('index.html').replace('/*STYLE*/',()=>read('style.css')).replace('COVER_JPG',()=>asset('title.jpg')).replace('MUSIC_MP3',()=>asset('rain.mp3')).replace('/*CODE*/',()=>bundled.replace(/<\/script/gi,'<\\/script')).replace('/*LICENSE*/',()=>read('LICENSE-THREE.txt'))
 fs.writeFileSync('Rainbreak.html',html)
 console.log('built '+(html.length/1048576).toFixed(2)+' MiB')


