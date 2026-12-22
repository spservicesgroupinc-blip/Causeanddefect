import http from 'node:http'
import {readFile,stat} from 'node:fs/promises'
import {extname,resolve,sep} from 'node:path'
const root=resolve('dist')
const types={'.css':'text/css','.js':'text/javascript','.webmanifest':'application/manifest+json','.woff2':'font/woff2','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.html':'text/html; charset=utf-8'}
const port=Number(process.env.PORT||3000)
http.createServer(async(req,res)=>{
  try{
    const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
    let file=resolve(root,'.'+path)
    if(file!==root&&!file.startsWith(root+sep)) throw Error()
    if((await stat(file)).isDirectory()) file=resolve(file,'index.html')
    const body=await readFile(file)
    res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-cache'})
    res.end(body)
  }catch{
    res.writeHead(404,{'Content-Type':types['.html']})
    res.end(await readFile(resolve(root,'404.html')).catch(()=> 'Run npm run build first'))
  }
}).listen(port,'0.0.0.0',()=>console.log('Cause & Defect · http://0.0.0.0:'+port))
