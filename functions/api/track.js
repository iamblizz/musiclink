const BOT=/bot|crawl|spider|slurp|facebookexternalhit|headless|curl|wget|python|httpclient|monitor/i;
const ipHash=async(r,env)=>{const ip=r.headers.get('cf-connecting-ip');if(!ip||!env.HASH_SALT)return null;
  const d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(ip+env.HASH_SALT+new Date().toISOString().slice(0,10)));
  return [...new Uint8Array(d)].slice(0,12).map(b=>b.toString(16).padStart(2,'0')).join('')};
export async function onRequestPost({request,env}){
  const ua=request.headers.get('user-agent')||'';
  const b=await request.json().catch(()=>null);
  if(!b?.slug||BOT.test(ua))return new Response(null,{status:b?.slug?204:400});
  let ref=null;try{ref=new URL(request.headers.get('referer')).hostname}catch{}
  await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/track_event`,{method:'POST',headers:{apikey:env.SUPABASE_ANON_KEY,'content-type':'application/json'},
    body:JSON.stringify({p_slug:String(b.slug).slice(0,40),p_type:'click',p_platform:String(b.platform||'').slice(0,30),p_country:request.cf?.country||null,p_referrer:ref,
      p_device:/mobi|android|iphone/i.test(ua)?'mobile':'desktop',p_ip:await ipHash(request,env)})});
  return new Response(null,{status:204});
}
