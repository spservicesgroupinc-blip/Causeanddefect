import {readFileSync as read,writeFileSync as write,copyFileSync as copy,mkdirSync as mkdir,existsSync,rmSync,readdirSync} from 'node:fs'
import {dirname} from 'node:path'
import {createHash} from 'node:crypto'
import {GlobalFonts,createCanvas,loadImage} from '@napi-rs/canvas'
import {pages} from './pages.mjs'
const json=name=>JSON.parse(read('content/'+name+'.json','utf8').replace(/^\uFEFF/,''))
const stories=json('stories'),settings=json('settings')
const host=process.env.VERCEL_ENV==='production'
 ? process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL
 : process.env.VERCEL_URL
if(host) settings.siteUrl=new URL('https://'+host).origin
const ids=new Set()
for(const s of stories){
 if(!/^[a-z0-9-]+$/.test(s.slug)||ids.has(s.slug)||!existsSync('assets/'+s.image)||!s.headline||!s.cause||!s.defect)throw Error('Check story '+s.slug)
 ids.add(s.slug)
 if(!s.preview&&(!s.paragraphs.some(p=>p.trim())||!s.sources.length))throw Error('Published stories need text and sources')
 if(s.draft&&!s.preview)throw Error("Remove draft status and supply links before publishing")
 for(const src of s.sources){
  const links=[...(src.links||[])]
  if(src.update)links.push(src.update)
  if(!s.draft||src.url||!src.title)links.push(src)
  for(const link of links){
   if(!link.title||!/^https?:$/.test(new URL(link.url).protocol))throw Error('Invalid source')
  }
 }
}
const rendered=pages(stories,settings)
const out='dist/'
if(existsSync(out)&&!existsSync(out+'sw.js')&&readdirSync(out).length)throw Error('Unknown dist directory')
rmSync(out,{recursive:true,force:true})
mkdir(out+'assets',{recursive:true})
mkdir(out+'share')
const names={}
for(const file of ['style.css','client.js']){
 const hash=createHash('sha256').update(read('src/'+file)).digest('hex').slice(0,10)
 names[file]=file.replace('.', '-'+hash+'.')
 copy('src/'+file,out+names[file])
}
const usedImages=new Set(['wordmark.svg','monogram.svg','contract.webp',...stories.filter(s=>rendered.some(p=>p.path==='/article/'+s.slug+'/')).map(s=>s.image)])
for(const name of usedImages)copy('assets/'+name,out+'assets/'+name)
for(const lib of ['@fontsource-variable/inter','@fontsource-variable/newsreader','@fontsource/jetbrains-mono','lucide-static']){
 const folder='node_modules/'+lib+'/'
 const license=readdirSync(folder).find(n=>n.startsWith('LICENSE'))
 copy(folder+license,out+lib.split('/').pop()+'-license.txt')
}
const fonts={
 serif:'-variable/newsreader/files/newsreader-latin-standard-normal',
 italic:'-variable/newsreader/files/newsreader-latin-wght-italic',
 sans:'-variable/inter/files/inter-latin-wght-normal',
 mono:'/jetbrains-mono/files/jetbrains-mono-latin-500-normal'
}
for(const [key,value] of Object.entries(fonts))copy('node_modules/@fontsource'+value+'.woff2',out+key+'.woff2')
for(const {path,html} of rendered){
 const dest='dist'+path+(path.endsWith('/')?'index.html':'')
 mkdir(dirname(dest),{recursive:true})
 write(dest,html.replace('/style.css','/'+names['style.css']).replace('/client.js','/'+names['client.js']))
}
GlobalFonts.registerFromPath('node_modules/@fontsource/newsreader/files/newsreader-latin-800-normal.woff','News')
GlobalFonts.registerFromPath('node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff','Jet')
const ink='#111111',paper='#f7f5f0',red='#d61f26'
function frame(c,pad,weight){
 c.fillStyle=paper;c.fillRect(0,0,c.canvas.width,c.canvas.height)
 c.lineWidth=weight;c.strokeStyle=ink
 c.strokeRect(pad,pad,c.canvas.width-2*pad,c.canvas.height-2*pad)
}
const canvas=await loadImage('assets/monogram.png')
const brand=await loadImage('assets/wordmark.png')
for(const size of [64,180,192,512]){
 const icon=createCanvas(size,size)
 icon.getContext('2d').drawImage(canvas,0,0,size,size)
 write(out+'cd-'+size+'.png',icon.toBuffer('image/png'))
}
for(const story of [null,...stories.filter(s=>rendered.some(p=>p.path==='/article/'+s.slug+'/'))]){
 const canvas=createCanvas(1200,630),c=canvas.getContext('2d')
 frame(c,10,20)
 c.drawImage(brand,65,54,420,420*brand.height/brand.width)
 const title=story?.headline||'Tracing today’s madness back to yesterday’s bad idea.'
 let lines=[],size=108
 do{
  size-=2
  c.font=size+'px News'
  lines=['']
  for(const word of title.split(' ')){
    const line=(lines.at(-1)+' '+word).trim()
    if(c.measureText(line).width>1060)lines.push(word)
    else lines[lines.length-1]=line
  }
 }while(size*lines.length>390&&size>20)
 c.fillStyle=ink
 lines.forEach((l,i)=>c.fillText(l,64,325+(i-(lines.length-1)/2)*size+size*.32,1060))
 c.font='24px Jet';c.fillStyle=red
 const hostLabel=new URL(settings.siteUrl).hostname.toUpperCase()
 c.fillText(story?.draft?'DRAFT  /  SOURCE REVIEW PENDING':story?.preview?'LAYOUT PREVIEW  /  UNVERIFIED EXAMPLE':story?.commentary?'COMMENTARY  /  '+hostLabel:'NOT SATIRE. RECEIPTS AT '+hostLabel+'.',65,565,1060)
 write(out+'share/'+(story?.slug||'front')+'.png',canvas.toBuffer('image/png'))
}
write(out+'app.webmanifest',JSON.stringify({
 name:'Cause & Defect',short_name:'C&D',id:'/',start_url:'/',scope:'/',display:'standalone',
 background_color:paper,theme_color:paper,icons:[192,512].map(n=>({src:'/cd-'+n+'.png',sizes:n+'x'+n,type:'image/png'}))
}))
const paths=readdirSync(out,{recursive:true,withFileTypes:true}).filter(f=>f.isFile()).map(f=>(f.parentPath+'/'+f.name).replaceAll('\\','/').replace(/^dist\/+/,'/'))
const hash=createHash('sha256')
for(const f of paths)hash.update(f).update(read('dist'+f))
const assets=paths.filter(p=>!p.startsWith('/share/')).map(p=>p.replace(/index.html$/,''))
const worker=read('src/worker.js','utf8')
write(out+'sw.js',`const version="cd-${hash.update(worker).digest('hex').slice(0,14)}",assets=${JSON.stringify(assets)};\n`+worker)
console.log('Generated',rendered.length,'pages and',assets.length,'offline resources.')
