import {json,isAuthed} from './_util.js';
const KEY='profile';
async function load(env){return JSON.parse(await env.PROJECTS.get(KEY)||'{}')}
export async function onRequest({request,env}){
 const m=request.method;if(m==='GET')return json(await load(env));
 if(!(await isAuthed(request,env)))return json({error:'auth'},401);
 if(m==='DELETE'){await env.PROJECTS.delete(KEY);return json({})}
 if(m!=='PUT'&&m!=='POST')return json({error:'Method not allowed'},405);
 let b;try{b=await request.json()}catch(e){return json({error:'Bad request'},400)}
 const p=b.photo;if(typeof p!=='string'||!/^data:image\/(jpeg|png|webp);base64,/.test(p)||p.length>600000)return json({error:'Photo invalid or too big'},400);
 const v={...(await load(env)),photo:p,updatedAt:Date.now()};await env.PROJECTS.put(KEY,JSON.stringify(v));return json(v)}
