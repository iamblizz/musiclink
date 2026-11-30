const BAD=new Set(['mailinator.com','guerrillamail.com','10minutemail.com','tempmail.com','yopmail.com','trashmail.com','sharklasers.com','throwawaymail.com','getnada.com','dispostable.com','maildrop.cc','fakeinbox.com']);
const ipHash=async(r,env)=>{const ip=r.headers.get('cf-connecting-ip');if(!ip||!env.HASH_SALT)return null;
  const d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(ip+env.HASH_SALT+new Date().toISOString().slice(0,10)));
  return [...new Uint8Array(d)].slice(0,12).map(b=>b.toString(16).padStart(2,'0')).join('')};
export async function onRequestPost({request,env}){
  const b=await request.json().catch(()=>null),e=String(b?.email||'').trim();
  if(!b?.slug||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)||e.length>200)return new Response(null,{status:400});
  if(b.hp||b.ms<2000)return new Response(null,{status:204}); // honeypot filled or submitted too fast: bot, fake success
  if(BAD.has(e.split('@')[1].toLowerCase()))return new Response(null,{status:422});
  const r=await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/add_subscriber`,{method:'POST',headers:{apikey:env.SUPABASE_ANON_KEY,'content-type':'application/json'},
    body:JSON.stringify({p_slug:String(b.slug).slice(0,40),p_email:e,p_ip:await ipHash(request,env)})});
  return new Response(null,{status:r.ok?204:r.status==400?429:500});
}
