const $=s=>document.querySelector(s);
const editions={
 'India – English':{hl:'en-IN',gl:'IN',ceid:'IN:en'},
 'India – हिन्दी':{hl:'hi',gl:'IN',ceid:'IN:hi'},
 'India – தமிழ்':{hl:'ta',gl:'IN',ceid:'IN:ta'},
 'India – తెలుగు':{hl:'te',gl:'IN',ceid:'IN:te'},
 'India – മലയാളം':{hl:'ml',gl:'IN',ceid:'IN:ml'},
 'India – বাংলা':{hl:'bn',gl:'IN',ceid:'IN:bn'},
 'United States':{hl:'en-US',gl:'US',ceid:'US:en'},
 'United Kingdom':{hl:'en-GB',gl:'GB',ceid:'GB:en'},
 'Australia':{hl:'en-AU',gl:'AU',ceid:'AU:en'},
 'Canada':{hl:'en-CA',gl:'CA',ceid:'CA:en'},
 'España – Español':{hl:'es',gl:'ES',ceid:'ES:es'},
 'France – Français':{hl:'fr',gl:'FR',ceid:'FR:fr'},
 'Deutschland – Deutsch':{hl:'de',gl:'DE',ceid:'DE:de'},
 'Brasil – Português':{hl:'pt-BR',gl:'BR',ceid:'BR:pt-419'},
 'Japan – 日本語':{hl:'ja',gl:'JP',ceid:'JP:ja'},
 'Korea – 한국어':{hl:'ko',gl:'KR',ceid:'KR:ko'},
 'Arabic – العربية':{hl:'ar',gl:'AE',ceid:'AE:ar'}
};
const topics=[['Top Stories','',['#ff0080','#ff8c00']],['World','WORLD',['#00b0ff','#7c4dff']],['Nation','NATION',['#00e676','#00b0ff']],['Business','BUSINESS',['#ffe600','#ff8c00']],['Technology','TECHNOLOGY',['#7c4dff','#ff0080']],['Sports','SPORTS',['#00e676','#ffe600']],['Entertainment','ENTERTAINMENT',['#ff0080','#7c4dff']],['Science','SCIENCE',['#00b0ff','#00e676']],['Health','HEALTH',['#ff8c00','#ff0080']],['⭐ Saved','SAVED',['#ffe600','#ff0080']]];
const grads=topics.map(t=>t[2]);
let saved=JSON.parse(localStorage.getItem('rn_saved')||'[]'),items=[],cur=topics[0],mode='topic',term='';

$('#edition').innerHTML=Object.keys(editions).map(k=>`<option>${k}</option>`).join('');
$('#chips').innerHTML=topics.map((t,i)=>`<button class="chip ${i?'':'on'}" data-i="${i}" style="background:linear-gradient(90deg,${t[2][0]},${t[2][1]})">${t[0]}</button>`).join('');
$('#chips').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;
  document.querySelectorAll('.chip').forEach(c=>c.classList.remove('on'));b.classList.add('on');
  cur=topics[b.dataset.i];mode='topic';$('#q').value='';load()};
$('#edition').onchange=load;
$('#go').onclick=()=>{const v=$('#q').value.trim();if(v){mode='search';term=v;load()}};
$('#q').onkeydown=e=>{if(e.key==='Enter')$('#go').click()};

function feedUrl(){
  const ed=editions[$('#edition').value],p=`hl=${ed.hl}&gl=${ed.gl}&ceid=${ed.ceid}`;
  if(mode==='search')return `https://news.google.com/rss/search?q=${encodeURIComponent(term)}&${p}`;
  return cur[1]?`https://news.google.com/rss/headlines/section/topic/${cur[1]}?${p}`:`https://news.google.com/rss?${p}`;
}
async function load(){
  if(mode==='topic'&&cur[1]==='SAVED'){$('#title').textContent='⭐ Saved Stories';items=saved.slice();return render()}
  $('#title').textContent=mode==='search'?`Results for "${term}"`:cur[0];
  $('#grid').innerHTML='<div class="skel"></div>'.repeat(8);
  try{
    const r=await fetch('https://api.rss2json.com/v1/api.json?rss_url='+encodeURIComponent(feedUrl()));
    const d=await r.json();
    if(d.status!=='ok')throw new Error(d.message);
    items=d.items.map(x=>{const k=x.title.lastIndexOf(' - ');
      return {t:k>0?x.title.slice(0,k):x.title,s:k>0?x.title.slice(k+3):(x.author||'News'),l:x.link,d:x.pubDate}});
    render();ticker();
  }catch(e){$('#grid').innerHTML='<div class="msg">Could not load news. Check your internet and try again in a minute.</div>'}
}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function ago(d){const m=Math.floor((Date.now()-new Date(d.replace(' ','T')+'Z'))/6e4);
  if(isNaN(m))return'';if(m<60)return Math.max(m,1)+' min ago';if(m<1440)return Math.floor(m/60)+' hr ago';return Math.floor(m/1440)+' d ago'}
function render(){
  if(!items.length){$('#grid').innerHTML='<div class="msg">No stories here yet.</div>';return}
  $('#grid').innerHTML=items.map((n,i)=>{const g=grads[i%grads.length];
    return `<a class="card" href="${esc(n.l)}" target="_blank" rel="noopener" style="--c1:${g[0]};--c2:${g[1]};animation-delay:${Math.min(i,15)*40}ms">
    <span class="src">${esc(n.s)}</span><h3>${esc(n.t)}</h3>
    <div class="meta"><span>${ago(n.d||'')}</span><button class="save ${saved.some(s=>s.l===n.l)?'on':''}" data-i="${i}">★</button></div></a>`}).join('');
}
$('#grid').onclick=e=>{const b=e.target.closest('.save');if(!b)return;e.preventDefault();
  const n=items[b.dataset.i],k=saved.findIndex(s=>s.l===n.l);
  k>-1?saved.splice(k,1):saved.push(n);localStorage.setItem('rn_saved',JSON.stringify(saved));
  if(mode==='topic'&&cur[1]==='SAVED')items=saved.slice();render()};
function ticker(){$('#ticker').innerHTML=items.slice(0,10).map(n=>`<span>🔥 ${esc(n.t)}</span>`).join('')}
load();
