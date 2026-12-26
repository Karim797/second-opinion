// Cloudflare Workers (static assets) entry: adds the read-only /mcp policy endpoint of server.py.
const tool={name:'queue_policy',description:'Return the service assumptions and time units',inputSchema:{type:'object',properties:{},additionalProperties:false}};
export default {async fetch(req,env){
 if(new URL(req.url).pathname!=='/mcp')return env.ASSETS.fetch(req);
 if(req.method!=='POST')return new Response(null,{status:405});
 if((req.headers.get('content-type')||'').split(';')[0].trim()!=='application/json')return new Response(null,{status:415});
 let b;try{const t=await req.text();if(!t||t.length>8192)return new Response(null,{status:413});b=JSON.parse(t);if(!b||typeof b.method!=='string')throw 0;}catch{return new Response(null,{status:400});}
 if(b.method==='notifications/initialized')return new Response(null,{status:202});
 const ok=result=>Response.json({jsonrpc:'2.0',id:b.id,result});
 if(b.method==='initialize')return ok({protocolVersion:'2025-06-18',capabilities:{tools:{}},serverInfo:{name:'queue-rules',version:'1.0'}});
 if(b.method==='tools/list')return ok({tools:[tool]});
 if(b.method==='tools/call'&&b.params?.name==='queue_policy'&&!Object.keys(b.params.arguments||{}).length)return ok({content:[{type:'text',text:'FIFO. One operator per desk. Completion in minutes = (calls ahead + 1) × minutes per call + applicable delay.'}]});
 return Response.json({jsonrpc:'2.0',id:b.id,error:{code:-32601,message:'Unsupported operation'}});
}};
