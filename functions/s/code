const BOT=/bot|crawl|spider|slurp|facebookexternalhit|headless|curl|wget|python|httpclient|monitor/i;
const ipHash=async(r,env)=>{const ip=r.headers.get('cf-connecting-ip');if(!ip||!env.HASH_SALT)return null;
  const d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(ip+env.HASH_SALT+new Date().toISOString().slice(0,10)));
  return [...new Uint8Array(d)].slice(0,12).map(b=>b.toString(16).padStart(2,'0')).join('')};
const gone=()=>new Response('<!doctype html><meta name=viewport content="width=device-width"><body style="background:#0E0B14;color:#F3EEE6;font:16px system-ui;display:grid;place-items:center;min-height:100vh;margin:0"><p>This short link does not exist or was disabled. <a style="color:inherit" href="/">Spinlink</a></p>',{status:404,headers:{'content-type':'text/html;charset=utf-8'}});
export async function onRequestGet({params,env,request}){
  const ua=request.headers.get('user-agent')||'';let ref=null;try{ref=new URL(request.headers.get('referer')).hostname}catch{}
  const code=String(params.code||'').toLowerCase().slice(0,30);
  const r=await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/short_resolve`,{method:'POST',headers:{apikey:env.SUPABASE_ANON_KEY,'content-type':'application/json'},
    body:JSON.stringify({p_code:code,p_country:request.cf?.country||null,p_referrer:ref,p_device:/mobi|android|iphone/i.test(ua)?'mobile':'desktop',p_ip:await ipHash(request,env),p_log:!BOT.test(ua)})});
  const t=r.ok?await r.json():null;if(!t)return gone();
  let u;try{u=new URL(t)}catch{return gone()}
  if(u.protocol!=='https:'||(u.host===new URL(request.url).host&&u.pathname.startsWith('/s/')))return gone(); // no http, no redirect loops
  return new Response(null,{status:302,headers:{location:u.href,'cache-control':'no-store','referrer-policy':'no-referrer','x-content-type-options':'nosniff'}});
}
