import {relay} from './server.mjs'
import assert from 'node:assert/strict'
const calls=[]
const server=relay('dummy',async(url,options)=>{
 calls.push({url,options});return Response.json(options.method==='POST'?{number:42}:[])
})
server.listen(0,'127.0.0.1')
await new Promise(ok=>server.once('listening',ok))
try{
 const post=data=>fetch('http://127.0.0.1:'+server.address().port+'/report',{method:'POST',body:JSON.stringify(data)})
 const valid={code:'STALL',version:'0.5.0'}
 assert.equal((await post({...valid,host:'private'})).status,400)
 assert.equal((await post({...valid,code:'free text'})).status,400)
 assert.equal(calls.length,0)
 for(let i=0;i<2;i++)assert.equal((await (await post(valid)).json()).issue,42)
 assert.equal(calls.length,2)
 assert.equal(JSON.parse(calls[1].options.body).title,'[Flimmer 0.5.0] STALL')
 console.log('PASS mock GitHub, validation, deduplication')
}finally{server.close()}
