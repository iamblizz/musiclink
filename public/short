import {sb,st,$,app,toast,esc} from '/state.js';
const since=new Date(Date.now()-30*864e5).toISOString(),OK=/^https:\/\/[^/@\s]+\.[^/@\s]+([/?#]\S*)?$/i;
const rnd=()=>[...crypto.getRandomValues(new Uint8Array(6))].map(x=>'abcdefghijkmnpqrstuvwxyz23456789'[x%32]).join('');
export async function shortLinks(){
 app('<div class="wrap"><p class="hint">Loading…</p></div>');
 const[a,b]=await Promise.all([sb.from('short_links').select('*').eq('user_id',st.user.id).order('created_at',{ascending:false}),
  sb.from('short_clicks').select('short_id').gte('created_at',since).limit(20000)]);
 if(a.error)return app(`<div class="wrap"><div class="empty2"><h2>Could not load short links</h2><p>${esc(a.error.message)}</p><a class="pri" href="#/">Back</a></div></div>`);
 const rows=a.data,n={};(b.data||[]).forEach(x=>n[x.short_id]=(n[x.short_id]||0)+1);
 const url=c=>`${location.origin}/s/${c}`;
 app(`<div class="wrap"><div class="hd"><div><a class="hint" href="#/">← All smartlinks</a><h1 class="t">Short links</h1><p class="hint">Turn any long link into a short one and see how many people tap it.</p></div></div>
 <section class="sec"><h2>New short link</h2>
 <label>Destination link<input id="sd" inputmode="url" placeholder="https://"></label>
 ${st.links.length?`<label>Or pick one of your smartlinks<select id="sp"><option value="">Choose…</option>${st.links.map(l=>`<option value="${esc(l.slug)}">${esc(l.title)} – ${esc(l.artist)}</option>`).join('')}</select></label>`:''}
 <div class="f"><label>Custom name (optional)<input id="sc" placeholder="my-song"></label><label>Label (optional)<input id="sl" maxlength="80" placeholder="Instagram bio"></label></div>
 <p class="hint">${location.host}/s/<span id="pv">xxxxxx</span></p><button class="pri" id="mk">Create short link</button></section>
 <section class="sec"><h2>Your short links</h2>${rows.length?rows.map(r=>`<div class="sl-row"><b>${esc(url(r.code))}</b><small>${esc(r.label||'')}${r.label?' · ':''}${esc(r.target)}</small>
 <small>${n[r.id]||0} clicks, 30 days${r.enabled?'':' · disabled'}</small><div class="acts" style="margin-top:8px"><button class="ghost" data-cp="${esc(r.code)}">Copy</button><button class="ghost" data-tg="${r.id}" data-on="${r.enabled}">${r.enabled?'Disable':'Enable'}</button><button class="ghost" data-rm="${r.id}">Delete</button></div></div>`).join(''):'<p class="hint">No short links yet.</p>'}</section></div>`);
 $('#sp')&&($('#sp').onchange=e=>{if(e.target.value)$('#sd').value=`${location.origin}/l/${e.target.value}`});
 $('#sc').oninput=e=>{e.target.value=e.target.value.toLowerCase().replace(/[^a-z0-9-]/g,'');$('#pv').textContent=e.target.value||'xxxxxx'};
 $('#mk').onclick=async()=>{const t=$('#sd').value.trim(),custom=$('#sc').value,label=$('#sl').value.trim()||null;
  if(!OK.test(t)||t.length>2000)return toast('Enter a full link starting with https://');
  if(custom&&custom.length<3)return toast('Custom name needs 3+ characters');
  $('#mk').disabled=true;
  for(let i=0;i<4;i++){const code=custom||rnd(),{error}=await sb.from('short_links').insert({code,target:t,label});
   if(!error){toast('Short link created');await navigator.clipboard?.writeText(url(code)).catch(()=>{});return shortLinks()}
   if(error.code!='23505'||custom){$('#mk').disabled=false;return toast(error.code=='23505'?'That name is taken. Try another.':error.message)}}
  $('#mk').disabled=false;toast('Try again')};
 document.querySelectorAll('[data-cp]').forEach(b=>b.onclick=()=>navigator.clipboard.writeText(url(b.dataset.cp)).then(()=>toast('Link copied')));
 document.querySelectorAll('[data-tg]').forEach(b=>b.onclick=async()=>{await sb.from('short_links').update({enabled:b.dataset.on!='true'}).eq('id',b.dataset.tg);shortLinks()});
 document.querySelectorAll('[data-rm]').forEach(b=>b.onclick=async()=>{if(confirm('Delete this short link? Anyone using it will get an error.')){await sb.from('short_links').delete().eq('id',b.dataset.rm);shortLinks()}});
}
