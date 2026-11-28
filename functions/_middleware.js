// CORS: only the public site and the dashboard may call this API from a browser.
const ALLOWED=['https://eslam-osama.pages.dev','https://eslam-osama-admin.pages.dev','http://localhost:5173','http://localhost:5174'];
export async function onRequest({request,next}){
 const o=request.headers.get('origin');
 const h={'access-control-allow-origin':ALLOWED.includes(o)?o:ALLOWED[0],'access-control-allow-methods':'GET,POST,PUT,DELETE,OPTIONS','access-control-allow-headers':'content-type,authorization','access-control-max-age':'86400',vary:'Origin'};
 if(request.method==='OPTIONS')return new Response(null,{status:204,headers:h});
 const r=await next();const n=new Response(r.body,r);for(const k in h)n.headers.set(k,h[k]);return n}
