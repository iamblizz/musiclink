import {card,esc,SL_JS} from '../../public/render.js';
const BOT=/bot|crawl|spider|slurp|facebookexternalhit|headless|curl|wget|python|httpclient|monitor/i;
const ipHash=async(r,env)=>{const ip=r.headers.get('cf-connecting-ip');if(!ip||!env.HASH_SALT)return null;
  const d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(ip+env.HASH_SALT+new Date().toISOString().slice(0,10)));
  return [...new Uint8Array(d)].slice(0,12).map(b=>b.toString(16).padStart(2,'0')).join('')};
const CSP="default-src 'self'; frame-src https://www.youtube-nocookie.com; script-src 'self' 'unsafe-inline' https://connect.facebook.net; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self' https://www.facebook.com https://connect.facebook.net; object-src 'none'; base-uri 'none'; frame-ancestors 'none'";
export async function onRequestGet({params,env,request,waitUntil}){
  const h={apikey:env.SUPABASE_ANON_KEY,'content-type':'application/json'};
  const r=await fetch(`${env.SUPABASE_URL}/rest/v1/smartlinks?slug=eq.${encodeURIComponent(params.slug)}&published=eq.true&select=*`,{headers:h});
  const [l]=r.ok?await r.json():[];
  if(!l)return new Response('<!doctype html><meta name=viewport content="width=device-width"><body style="background:#0E0B14;color:#F3EEE6;font:16px system-ui;display:grid;place-items:center;min-height:100vh;margin:0"><p>This smartlink does not exist. <a style="color:inherit" href="/">Spinlink</a></p>',{status:404,headers:{'content-type':'text/html;charset=utf-8'}});
  let ref=null;try{ref=new URL(request.headers.get('referer')).hostname}catch{}
  const ua=request.headers.get('user-agent')||'';
  if(!BOT.test(ua))waitUntil((async()=>{await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/track_event`,{method:'POST',headers:h,body:JSON.stringify({p_slug:l.slug,p_type:'view',p_platform:null,
    p_country:request.cf?.country||null,p_referrer:ref,p_device:/mobi|android|iphone/i.test(ua)?'mobile':'desktop',p_ip:await ipHash(request,env)})})})());
  const px=/^\d{6,20}$/.test(l.pixel_id||'')?l.pixel_id:null,pre=l.release_at&&new Date(l.release_at)>new Date();
  // Meta Pixel loads only after the fan taps Allow
  const pixel=px?`<script>window.__px=()=>{!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${px}');fbq('track','PageView')};try{if(localStorage.getItem('sl_c')==='1')__px()}catch(e){}</script>`:'';
  const banner=px?`<div id="cb" hidden><span>This page uses Meta Pixel to measure ads. Allow it?</span><button id="cy">Allow</button><button id="cn">No thanks</button></div><script>try{if(!localStorage.getItem('sl_c')){const b=document.getElementById('cb');b.hidden=false;document.getElementById('cy').onclick=()=>{localStorage.setItem('sl_c','1');b.remove();__px()};document.getElementById('cn').onclick=()=>{localStorage.setItem('sl_c','0');b.remove()}}}catch(e){}</script>`:'';
  const t=`${l.title} – ${l.artist}`,d=`Listen to ${l.title} by ${l.artist} on your favorite platform.`;
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(t)}</title><meta name="description" content="${esc(d)}"><meta property="og:title" content="${esc(t)}"><meta property="og:description" content="${esc(d)}">
${l.cover_url?`<meta property="og:image" content="${esc(l.cover_url)}">`:''}<meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#0E0B14">
<link rel="stylesheet" href="/smartlink.css">${pixel}</head><body>${card(l)}${banner}<script>${SL_JS}</script></body></html>`,
  {headers:{'content-type':'text/html;charset=utf-8','cache-control':pre?'no-cache':'public, max-age=30','x-content-type-options':'nosniff','referrer-policy':'strict-origin-when-cross-origin','content-security-policy':CSP}});
}
