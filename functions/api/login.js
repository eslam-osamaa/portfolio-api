import {json,makeToken,eqs} from './_util.js';
export async function onRequestPost({request,env}){
 if(!env.ADMIN_PASSWORD)return json({error:'Not configured'},500);
 const ip=request.headers.get('cf-connecting-ip')||'x',key='rl:'+ip;
 const n=Number(await env.PROJECTS.get(key)||0);if(n>=8)return json({error:'Too many tries'},429);
 let b;try{b=await request.json()}catch(e){return json({error:'Bad request'},400)}
 if(typeof b.password!=='string'||!eqs(b.password,env.ADMIN_PASSWORD)){await env.PROJECTS.put(key,String(n+1),{expirationTtl:600});return json({error:'Wrong password'},401)}
 const t=await makeToken(env);
 return json({ok:true,token:t})}

