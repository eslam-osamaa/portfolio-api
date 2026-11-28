import {json,isAuthed,URLOK} from './_util.js';
const KEY='contact';
const EMAIL=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
async function load(env){const v=await env.PROJECTS.get(KEY);return v?JSON.parse(v):{}}
export async function onRequest({request,env}){
 const m=request.method;if(m==='GET')return json(await load(env));
 if(!(await isAuthed(request,env)))return json({error:'auth'},401);
 if(m==='DELETE'){await env.PROJECTS.delete(KEY);return json({})}
 if(m!=='PUT'&&m!=='POST')return json({error:'Method not allowed'},405);
 let b;try{b=await request.json()}catch(e){return json({error:'Bad request'},400)}
 const clean={};
 for(const k of ['whatsapp','linkedin','github']){
  const v=String(b[k]||'').trim();if(!v)continue;
  const u=URLOK(v);if(!u)return json({error:k+' link is not a valid URL (use https://...)'},400);
  clean[k]=u}
 const e=String(b.email||'').trim();
 if(e){if(!EMAIL.test(e)||e.length>120)return json({error:'Email address is not valid'},400);clean.email=e}
 clean.updatedAt=Date.now();
 await env.PROJECTS.put(KEY,JSON.stringify(clean));
 return json(clean)}
