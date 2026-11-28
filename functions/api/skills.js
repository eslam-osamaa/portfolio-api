import {json,isAuthed} from './_util.js';
const KEY='skills';
const DEFAULTS=['Vue.js','React','TypeScript','JavaScript','HTML & CSS','Tailwind','ASP.NET Core','C#','SQL Server'];
async function load(env){const v=await env.PROJECTS.get(KEY);if(v)return JSON.parse(v);return DEFAULTS.map((name,i)=>({id:'d'+i,name}))}
const save=(env,l)=>env.PROJECTS.put(KEY,JSON.stringify(l));
export async function onRequest({request,env}){
 const m=request.method;if(m==='GET')return json(await load(env));
 if(!(await isAuthed(request,env)))return json({error:'auth'},401);
 const id=new URL(request.url).searchParams.get('id');let list=await load(env);
 if(m==='DELETE'){list=list.filter(s=>s.id!==id);await save(env,list);return json(list)}
 if(m!=='POST'&&m!=='PUT')return json({error:'Method not allowed'},405);
 let b;try{b=await request.json()}catch(e){return json({error:'Bad request'},400)}
 const name=String(b.name||'').trim().slice(0,40);if(!name)return json({error:'Skill name is required'},400);
 if(m==='POST'){if(list.length>=60)return json({error:'Too many skills'},400);list.push({id:crypto.randomUUID(),name})}
 else{const i=list.findIndex(s=>s.id===id);if(i<0)return json({error:'Not found'},404);list[i]={...list[i],name}}
 await save(env,list);return json(list)}
