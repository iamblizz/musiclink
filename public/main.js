import {sb,st,$,app,toast,doc,blank,cnt,status,load,reset,esc,PLATFORMS,SOCIALS} from '/state.js';
import {edit,leave} from '/editor.js';
import {stats} from '/stats.js';
import {shortLinks} from '/short.js';
let mode='in';
const sample={title:'Midnight Static',artist:'Nova Reyes',accent:'#FF3D81',links:[{platform:'spotify',url:'#'},{platform:'apple',url:'#'},{platform:'audiomack',url:'#'}],socials:{instagram:'#',tiktok:'#'}};
sb.auth.onAuthStateChange((ev_,s)=>{if(ev_=='PASSWORD_RECOVERY'){st.user=s?.user;return recovery()}const u=s?.user;if(u?.id===st.user?.id&&u)return;reset();st.user=u;go()});
addEventListener('hashchange',()=>st.user&&go());
async function go(){
 if(!st.user){$('#nav').innerHTML='';return landing()}
 $('#nav').innerHTML='<button class="ghost" id="out">Sign out</button>';$('#out').onclick=()=>sb.auth.signOut();
 if(!st.loaded)await load();if(st.err)return loadFail();
 const[v,id]=(location.hash.slice(2)||'').split('/'),l=st.links.find(x=>x.id==id);
 if(v=='new')return edit(blank());if(v=='edit'&&l)return edit(structuredClone(l));leave();if(v=='short')return shortLinks();if(v=='stats'&&l)return stats(l);home();
}
function landing(){
 app(`<section class="hero"><div><h1>One link for every place your music lives.</h1>
 <p class="lead">Build a smartlink for your next release in a minute. Add a countdown, collect fan emails, track every click and retarget with Meta Pixel.</p>
 <form class="auth" id="af"><input name="email" type="email" placeholder="Email" required autocomplete="email">${mode=='rs'?'':'<input name="pw" type="password" placeholder="Password (6+ characters)" minlength="6" required>'}
 <button class="pri">${mode=='in'?'Sign in':mode=='up'?'Create your account':'Send reset link'}</button><button type="button" class="link" id="sw">${mode=='in'?'New here? Create an account':'Have an account? Sign in'}</button>${mode=='in'?'<button type="button" class="link" id="fp">Forgot password?</button>':''}</form></div>
 <div class="phone"><iframe title="Example smartlink" srcdoc="${esc(doc(sample))}"></iframe></div></section>`);
 $('#sw').onclick=()=>{mode=mode=='in'?'up':'in';landing()};
 if($('#fp'))$('#fp').onclick=()=>{mode='rs';landing()};
 $('#af').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target),c={email:f.get('email'),password:f.get('pw')};
  if(mode=='rs'){const{error}=await sb.auth.resetPasswordForEmail(c.email,{redirectTo:location.origin});mode='in';if(error)return toast(error.message);toast('Check your email for the reset link');return landing()}
  const {error,data}=mode=='in'?await sb.auth.signInWithPassword(c):await sb.auth.signUp(c);
  if(error)toast(error.message);else if(mode=='up'&&!data.session)toast('Check your email to confirm your account')};
}
function home(){
 app(`<div class="wrap"><div class="hd"><div><h1 class="t">Your smartlinks</h1><p class="hint">Stats cover the last 30 days.</p></div><div class="acts"><a class="ghost" href="#/short">Short links</a><a class="pri" href="#/new">New smartlink</a></div></div>
 ${st.links.length?`<div class="grid">${st.links.map(l=>{const[s,c]=status(l);return `<article class="lc"><div class="th" style="${l.cover_url?`background-image:url('${esc(l.cover_url)}')`:''}"></div><div class="ib">
 <span class="cp ${c}">${s}</span><h3>${esc(l.title)}</h3><p>${esc(l.artist)}</p>
 <div class="mini"><span><b>${cnt(l.id,'view')}</b>views</span><span><b>${cnt(l.id,'click')}</b>clicks</span></div>
 <div class="acts"><a class="ghost" href="#/edit/${l.id}">Edit</a><a class="ghost" href="#/stats/${l.id}">Stats</a><button class="ghost" data-copy="${esc(l.slug)}">Copy link</button></div></div></article>`}).join('')}</div>`
 :`<div class="empty2"><h2>Release something.</h2><p>Create a smartlink for your next song and share one link everywhere.</p><a class="pri" href="#/new">Create your first smartlink</a></div>`}${account()}</div>`);
 bindAccount();
 document.querySelectorAll('[data-copy]').forEach(b=>b.onclick=()=>navigator.clipboard.writeText(`${location.origin}/l/${b.dataset.copy}`).then(()=>toast('Link copied')));
}

function recovery(){
 $('#nav').innerHTML='';
 app(`<section class="hero"><div><h1>Choose a new password.</h1><p class="lead">Pick something you have not used before.</p>
 <form class="auth" id="rf"><input name="pw" type="password" placeholder="New password (6+ characters)" minlength="6" required autocomplete="new-password"><button class="pri">Save password</button></form></div>
 <div class="phone"><iframe title="Example smartlink" srcdoc="${esc(doc(sample))}"></iframe></div></section>`);
 $('#rf').onsubmit=async e=>{e.preventDefault();const{error}=await sb.auth.updateUser({password:new FormData(e.target).get('pw')});
  if(error)return toast(error.message);toast('Password updated');history.replaceState(null,'',location.pathname+'#/');go()};
}

function loadFail(){app(`<div class="wrap"><div class="empty2"><h2>Could not load your smartlinks</h2><p>${esc(st.err)}</p><button class="pri" id="rt">Try again</button></div></div>`);$('#rt').onclick=()=>{st.loaded=false;go()}}
const account=()=>`<section class="sec" style="margin-top:34px"><h2>Your account</h2><p class="hint">${esc(st.user.email)}</p><div class="acts"><button class="ghost" id="exp">Download my data</button><button class="ghost" id="dela">Delete account</button></div></section>`;
function bindAccount(){
 $('#exp').onclick=async()=>{const{data:s}=await sb.from('subscribers').select('email,created_at,link_id'),{data:sh}=await sb.from('short_links').select('code,target,label,created_at');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({account:st.user.email,smartlinks:st.links,subscribers:s||[],short_links:sh||[]},null,2)],{type:'application/json'}));a.download='spinlink-data.json';a.click()};
 $('#dela').onclick=async()=>{if(prompt('This permanently deletes your account, smartlinks, stats and fan emails. Type DELETE to confirm.')!=='DELETE')return;
  const{data:f}=await sb.storage.from('covers').list(st.user.id);if(f?.length)await sb.storage.from('covers').remove(f.map(x=>`${st.user.id}/${x.name}`));
  const{error}=await sb.rpc('delete_my_account');if(error)return toast(error.message);await sb.auth.signOut();toast('Account deleted')};
}
