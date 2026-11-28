const enc=new TextEncoder();
function b64(buf){return btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
async function sign(secret,data){const k=await crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);return b64(await crypto.subtle.sign('HMAC',k,enc.encode(data)))}
export function json(o,s=200,h={}){return new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json','cache-control':'no-store',...h}})}
export async function makeToken(env){const exp=Date.now()+7*864e5;const p=String(exp);return p+'.'+await sign(env.ADMIN_PASSWORD,p)}
export async function isAuthed(req,env){
 if(!env.ADMIN_PASSWORD)return false;
 const m=(req.headers.get('authorization')||'').match(/^Bearer (.+)$/);if(!m)return false;
 const [p,s]=m[1].split('.');if(!p||!s||Number(p)<Date.now())return false;
 return eqs(s,await sign(env.ADMIN_PASSWORD,p))}
export function eqs(a,b){if(a.length!==b.length)return false;let r=0;for(let i=0;i<a.length;i++)r|=a.charCodeAt(i)^b.charCodeAt(i);return r===0}
export const URLOK=u=>{if(!u)return '';try{const x=new URL(u);return /^https?:$/.test(x.protocol)?x.href:null}catch(e){return null}};
