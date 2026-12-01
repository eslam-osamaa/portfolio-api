import {json,isAuthed,URLOK} from './_util.js';
// Generic ordered list stored in KV. spec: {key, fields:{name:{max,req,url}}}
export function collection(spec){
 const load=async env=>JSON.parse(await env.PROJECTS.get(spec.key)||'[]');
 const save=(env,l)=>env.PROJECTS.put(spec.key,JSON.stringify(l));
 function clean(b){const v={};
  for(const [k,f] of Object.entries(spec.fields)){
   let s=String(b[k]||'').trim().slice(0,f.max);
   if(f.req&&!s)return {error:f.label+' is required'};
   if(f.url&&s){const u=URLOK(s);if(u===null)return {error:f.label+' must start with http(s)://'};s=u}
   v[k]=s}
  return {v}}
 return async function onRequest({request,env}){
  const m=request.method;if(m==='GET')return json(await load(env));
  if(!(await isAuthed(request,env)))return json({error:'auth'},401);
  const u=new URL(request.url),id=u.searchParams.get('id');let list=await load(env);
  if(m==='POST'&&u.searchParams.get('reorder')){let b;try{b=await request.json()}catch(e){return json({error:'Bad request'},400)}
   if(!Array.isArray(b.ids))return json({error:'Bad request'},400);
   const map=new Map(list.map(p=>[p.id,p]));const out=b.ids.map(i=>map.get(i)).filter(Boolean);
   for(const p of list)if(!out.includes(p))out.push(p);
   await save(env,out);return json(out)}
  if(m==='DELETE'){list=list.filter(p=>p.id!==id);await save(env,list);return json(list)}
  if(m!=='POST'&&m!=='PUT')return json({error:'Method not allowed'},405);
  let b;try{b=await request.json()}catch(e){return json({error:'Bad request'},400)}
  const c=clean(b);if(c.error)return json({error:c.error},400);
  if(m==='POST'){if(list.length>=50)return json({error:'Too many entries'},400);list.push({id:crypto.randomUUID(),...c.v,createdAt:Date.now()})}
  else{const i=list.findIndex(p=>p.id===id);if(i<0)return json({error:'Not found'},404);list[i]={...list[i],...c.v}}
  await save(env,list);return json(list)}}
