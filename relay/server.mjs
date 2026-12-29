import {createServer} from 'node:http'
import {pathToFileURL} from 'node:url'
const allowed=new Set(['NO_VIDEO','STALL','SERVER_FAILED','SERVER_RECOVERED','HTTP_STATUS','LIST_FAILED','NET_FAILED','DISCONNECTED'])
const endpoint='https://api.github.com/repos/pottiberlin/flimmer-updates/issues'
export function relay(token,call=fetch,versions=['0.5.0']){
 if(!token)throw Error('Missing issue token')
 const done=new Map(),busy=new Set()
 let windowStart=Date.now(),requests=0
 return createServer(async(req,res)=>{
  res.setHeader('Access-Control-Allow-Origin','*')
  res.setHeader('Cache-Control','no-store')
  res.setHeader('Content-Type','application/json')
  const reply=(status,data={})=>{res.writeHead(status);res.end(JSON.stringify(data))}
  if(req.url!=='/report'||req.method!=='POST')return reply(404)
  if(Date.now()-windowStart>60000){windowStart=Date.now();requests=0}
  if(++requests>30)return reply(429)
  let data
  try{
   let raw=''
   for await (const chunk of req){raw+=chunk;if(raw.length>160)return reply(413)}
   data=JSON.parse(raw)
   if(!data||Object.keys(data).sort().join()!=='code,version'||!allowed.has(data.code)||!versions.includes(data.version))return reply(400)
  }catch{return reply(400)}
  const title='[Flimmer '+data.version+'] '+data.code
  if(done.has(title))return reply(200,{issue:done.get(title)})
  if(busy.has(title))return reply(429)
  busy.add(title)
  try{
   const github=async(path,init={})=>{
    const response=await call(endpoint+path,{...init,headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','Content-Type':'application/json','User-Agent':'flimmer-report'},redirect:'error',signal:AbortSignal.timeout(6000)})
    if(!response.ok)throw Error()
    return response.json()
   }
   let issue
   for(let page=1;page<=10;page++){
    const rows=await github('?state=all&per_page=100&page='+page)
    issue=rows.find(x=>!x.pull_request&&x.title===title)
    if(issue||rows.length<100)break
    if(page===10)throw Error()
   }
   if(!issue)issue=await github('',{method:'POST',body:JSON.stringify({title,body:'Automatische Flimmer-Meldung nach Bestätigung am TV. Bitte reproduzieren und vor dem nächsten Update prüfen.'})})
   if(!Number.isSafeInteger(issue.number))throw Error()
   done.set(title,issue.number);reply(200,{issue:issue.number})
  }catch{reply(502)}finally{busy.delete(title)}
 })
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)relay(process.env.FLIMMER_ISSUES_TOKEN).listen(8787,'127.0.0.1')
