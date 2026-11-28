import {json,isAuthed} from './_util.js';
const KEY='cv';
const FALLBACK='https://eslam-osama.pages.dev/Eslam-Osama-CV.pdf';
async function load(env){return JSON.parse(await env.PROJECTS.get(KEY)||'null')}
export async function onRequest({request,env}){
 const m=request.method,u=new URL(request.url);
 if(m==='GET'){
  const v=await load(env);
  if(u.searchParams.has('meta'))return json(v?{custom:true,name:v.name,size:v.size,updatedAt:v.updatedAt}:{custom:false});
  if(!v)return new Response(null,{status:302,headers:{location:FALLBACK,'cache-control':'no-store'}});
  const bin=Uint8Array.from(atob(v.data),c=>c.charCodeAt(0));
  return new Response(bin,{headers:{'content-type':'application/pdf','content-disposition':'attachment; filename="Eslam-Osama-CV.pdf"','cache-control':'no-store'}})}
 if(!(await isAuthed(request,env)))return json({error:'auth'},401);
 if(m==='DELETE'){await env.PROJECTS.delete(KEY);return json({custom:false})}
 if(m!=='PUT'&&m!=='POST')return json({error:'Method not allowed'},405);
 let b;try{b=await request.json()}catch(e){return json({error:'Bad request'},400)}
 const p=b.file;if(typeof p!=='string'||!p.startsWith('data:application/pdf;base64,'))return json({error:'Please choose a PDF file'},400);
 const data=p.slice(28);if(data.length>7000000)return json({error:'File too big (max 5 MB)'},400);
 let head;try{head=atob(data.slice(0,8))}catch(e){return json({error:'Invalid file'},400)}
 if(!head.startsWith('%PDF'))return json({error:'This is not a PDF'},400);
 const v={data,name:String(b.name||'CV.pdf').slice(0,120),size:Math.floor(data.length*3/4),updatedAt:Date.now()};
 await env.PROJECTS.put(KEY,JSON.stringify(v));return json({custom:true,name:v.name,size:v.size,updatedAt:v.updatedAt})}
