import {json,isAuthed,URLOK} from './_util.js';
const KEY='projects';
async function load(env){return JSON.parse(await env.PROJECTS.get(KEY)||'[]')}
function clean(b){
 const title=String(b.title||'').trim().slice(0,120);if(!title)return {error:'Title is required'};
 const live=URLOK(String(b.liveUrl||'').trim()),li=URLOK(String(b.linkedinUrl||'').trim()),gh=URLOK(String(b.githubUrl||'').trim());
 if(live===null)return {error:'Live link must start with http(s)://'};if(li===null)return {error:'LinkedIn link must start with http(s)://'};if(gh===null)return {error:'GitHub link must start with http(s)://'};
 let th=b.thumbnail||null;if(th&&(typeof th!=='string'||!/^data:image\/(jpeg|png|webp);base64,/.test(th)||th.length>400000))return {error:'Thumbnail invalid or too big'};
 return {v:{title,description:String(b.description||'').trim().slice(0,600),tags:(Array.isArray(b.tags)?b.tags:[]).map(t=>String(t).trim().slice(0,30)).filter(Boolean).slice(0,8),liveUrl:live,linkedinUrl:li,githubUrl:gh,thumbnail:th}}}
export async function onRequestGet({request,env}){
 const u=new URL(request.url);
 if(u.searchParams.get('auth')){return (await isAuthed(request,env))?json({ok:true}):json({error:'auth'},401)}
 return json(await load(env))}
export async function onRequest(ctx){
 const {request,env}=ctx,m=request.method;if(m==='GET')return onRequestGet(ctx);
 if(!(await isAuthed(request,env)))return json({error:'auth'},401);
 const u=new URL(request.url),id=u.searchParams.get('id');let list=await load(env);
 if(m==='POST'&&u.searchParams.get('reorder')){const b=await request.json();const map=new Map(list.map(p=>[p.id,p]));list=b.ids.map(i=>map.get(i)).filter(Boolean);await env.PROJECTS.put(KEY,JSON.stringify(list));return json(list)}
 if(m==='POST'||m==='PUT'){let b;try{b=await request.json()}catch(e){return json({error:'Bad request'},400)}
  const c=clean(b);if(c.error)return json({error:c.error},400);
  if(m==='POST'){list.push({id:crypto.randomUUID(),...c.v,createdAt:Date.now()})}
  else{const i=list.findIndex(p=>p.id===id);if(i<0)return json({error:'Not found'},404);list[i]={...list[i],...c.v}}
  await env.PROJECTS.put(KEY,JSON.stringify(list));return json(list)}
 if(m==='DELETE'){list=list.filter(p=>p.id!==id);await env.PROJECTS.put(KEY,JSON.stringify(list));return json(list)}
 return json({error:'Method not allowed'},405)}
