import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { sample, buildPrompt } from './demo-data.mjs';
const port=Number(process.env.PORT || 3000);
const publicFiles={'/':'index.html','/app':'app.html','/style.css':'style.css','/app.js':'app.js','/manifest.webmanifest':'manifest.webmanifest','/sw.js':'sw.js','/icon.svg':'icon.svg','/robots.txt':'robots.txt'};
const types={html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8',svg:'image/svg+xml',webmanifest:'application/manifest+json',txt:'text/plain; charset=utf-8'};
const json=(res,status,data)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data));};
let lastRequest=0, inFlight=false;
const server=http.createServer(async(req,res)=>{
 res.setHeader('X-Content-Type-Options','nosniff');
 res.setHeader('Referrer-Policy','no-referrer');
 res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; manifest-src 'self'; worker-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
 const path=new URL(req.url,'http://localhost').pathname;
 if(path==='/api/summary'){
  if(req.method!=='POST')return json(res,405,{error:'Method not allowed'});
  if(req.headers['sec-fetch-site'] && !['same-origin','none'].includes(req.headers['sec-fetch-site']))return json(res,403,{error:'Origin not allowed'});
  if(req.headers['content-type']!=='application/json')return json(res,415,{error:'Expected JSON'});
  if(req.headers['content-length']!=='2')return json(res,400,{error:'Only the fixed demo scenario is supported'});
  let body='';for await(const chunk of req){body+=chunk;if(body.length>2)return json(res,400,{error:'Invalid request'});}
  if(body!=='{}')return json(res,400,{error:'Only fictional demo data is supported'});
  if(!process.env.DEEPSEEK_API_KEY)return json(res,200,{mode:'offline demo',summary:sample.summary});
  if(inFlight || Date.now()-lastRequest<15000)return json(res,429,{error:'Please try again shortly'});
  inFlight=true;lastRequest=Date.now();
  try{
   const response=await fetch('https://api.deepseek.com/chat/completions',{method:'POST',headers:{Authorization:'Bearer '+process.env.DEEPSEEK_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({model:process.env.DEEPSEEK_MODEL||'deepseek-chat',messages:buildPrompt(),max_tokens:180,temperature:0.2}),signal:AbortSignal.timeout(20000)});
   if(!response.ok)throw Error('Provider unavailable');
   const result=await response.json();const summary=result.choices?.[0]?.message?.content;
   if(typeof summary!=='string'||!summary.trim())throw Error('Empty response');
   return json(res,200,{mode:'AI-generated demo',summary:summary.slice(0,1800)});
  }catch{return json(res,502,{error:'AI unavailable; the dashboard remains usable.'});}finally{inFlight=false;}
 }
 if(!['GET','HEAD'].includes(req.method))return json(res,405,{error:'Method not allowed'});
 const file=publicFiles[path];if(!file)return json(res,404,{error:'Not found'});
 if(path==='/app')res.setHeader('X-Robots-Tag','noindex, nofollow');
 try{const data=await readFile(resolve('public',file));res.writeHead(200,{'Content-Type':types[file.split('.').pop()],'Cache-Control':'no-cache'});res.end(req.method==='HEAD'?undefined:data);}
 catch{return json(res,500,{error:'File unavailable'});}
});
server.listen(port,()=>console.log('MedTrack demo listening on '+port));
