/* MOVE&TRY — local bookmarks, shared by the app shell and PWA detail pages. */
(() => {
  'use strict';
  const KEY='moveandtry_saved_v1';
  const types=['activity','journal','experience','talks','place'];
  const labels={
    hr:{all:'Sve',activity:'Aktivnosti',journal:'Journal',experience:'Experience',talks:'Talks',place:'Mjesta',title:'Spremljeno.',intro:'Sve čemu se želiš vratiti, na jednom mjestu.',empty:'Ovdje će se pojaviti sadržaji koje spremiš. Potraži ikonu knjižne oznake uz aktivnosti, članke i događanja.',noMatch:'Još nema spremljenog sadržaja u ovoj kategoriji.',save:'Spremi',remove:'Ukloni iz spremljenog',saved:'Spremljeno',error:'Spremanje nije uspjelo. Provjeri postavke pohrane uređaja.'},
    en:{all:'All',activity:'Activities',journal:'Journal',experience:'Experience',talks:'Talks',place:'Places',title:'Saved.',intro:'Everything you want to return to, in one place.',empty:'Your saved content will appear here. Look for the bookmark icon alongside activities, articles and events.',noMatch:'No saved content in this category yet.',save:'Save',remove:'Remove from saved',saved:'Saved',error:'Saving failed. Check your device storage settings.'}
  };
  const css=`
.mt-save-wrap{position:relative;min-width:0}
.mt-save-button{display:inline-flex;align-items:center;justify-content:center;min-height:44px;min-width:44px;padding:8px;gap:6px;border:1px solid #d5d5d0;border-radius:50%;background:#f7f6f2;color:#263524;font:700 11px/1.3 Manrope,Arial,sans-serif;cursor:pointer}
.mt-save-button svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linejoin:round;flex-shrink:0}
.mt-save-button[aria-pressed=true] svg{fill:#536041;stroke:#536041}
.mt-save-button:focus-visible{outline:2px solid #536041;outline-offset:3px}
.mt-save-wrap:has(.app-where-card) .mt-save-overlay{right:auto;left:8px;top:24px}
.mt-save-overlay{position:absolute;top:10px;right:10px;z-index:2;box-shadow:0 2px 6px #0001}
.mt-save-row{display:flex;justify-content:flex-end;align-items:center;max-width:720px;margin:0 auto 12px;padding:6px 0}
.mt-save-row .mt-save-button{border-radius:8px;padding:9px 13px}
body.moveandtry-app-active .mt-save-row{padding:10px 20px}
.mt-saved-filters{display:flex;gap:8px;overflow-x:auto;padding:2px 0 16px}
.mt-saved-filter{white-space:nowrap;flex:none;border:1px solid #d5d5d0;background:transparent;color:#263524;font:700 11px Manrope,Arial,sans-serif;border-radius:20px;padding:10px 13px;cursor:pointer}
.mt-saved-filter[aria-pressed=true]{background:#1f2a18;color:#fff;border-color:#1f2a18}
.mt-saved-item{display:flex;gap:12px;align-items:center;border-bottom:1px solid #d5d5d0;padding:15px 0}
.mt-saved-link{display:flex;gap:12px;align-items:center;flex:1;min-width:0;text-decoration:none;color:#111}
.mt-saved-thumb{width:62px;height:62px;background:#e4e8db;flex-shrink:0;object-fit:cover;display:grid;place-items:center}
.mt-saved-thumb svg{width:24px;height:24px;stroke:#536041;fill:none;stroke-width:1.5}
.mt-saved-info{min-width:0;overflow-wrap:anywhere}
.mt-saved-info small{display:block;color:#697067;font-size:10px;font-weight:800;letter-spacing:.07em;margin-bottom:5px;text-transform:uppercase}
.mt-saved-info strong{display:block;font:400 20px/1.2 "DM Serif Display",Georgia,serif}
.mt-saved-empty{padding:18px 0;color:#697067;font-size:13px;line-height:1.7}
`;
  const icon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z"/></svg>';
  const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  const lang=l=>l==='en'?'en':'hr';
  let filter='all';
  function safeUrl(raw){
    try{
      const u=new URL(String(raw||''),location.origin);
      if(u.origin!==location.origin||!['https:','http:'].includes(u.protocol))return '';
      if(u.pathname==='/app/'&&u.searchParams.get('tab')==='experience'&&u.searchParams.get('event')==='one-different-kind-of-day')return '/app/?tab=experience&event=one-different-kind-of-day';
      if(!/^\/(?:hr\/)?(?:[a-z0-9-]+\/)*[a-z0-9-]+\.html$/i.test(u.pathname)||/^\/(?:hr\/)?(?:editor|app|next)\//i.test(u.pathname))return '';
      if(/^(?:\/hr)?\/journal\/article\.html$/.test(u.pathname)){
        const id=u.searchParams.get('id');
        if(!id||!/^[a-z0-9-]{1,150}$/i.test(id))return '';
        return u.pathname+'?id='+encodeURIComponent(id);
      }
      return u.pathname;
    }catch{return '';}
  }
  function safeImage(raw){
    if(!raw)return '';
    try{const u=new URL(raw,location.origin);return u.origin===location.origin&&/^\/(images|hr\/experience)\//.test(u.pathname)?u.pathname:'';}catch{return '';}
  }
  function normalize(item){
    if(!item||!types.includes(item.type))return null;
    const url=safeUrl(item.url),title=String(item.title||'').trim().slice(0,250);
    if(!url||!title)return null;
    return {key:item.type+':'+url,type:item.type,url,title,image:safeImage(item.image),language:lang(item.language),time:Number(item.time)||Date.now()};
  }
  function list(){
    try{const raw=JSON.parse(localStorage.getItem(KEY)||'[]');if(!Array.isArray(raw))return [];return [...new Map(raw.map(normalize).filter(Boolean).map(i=>[i.key,i])).values()].sort((a,b)=>b.time-a.time);}catch{return [];}
  }
  function has(item){const n=normalize(item);return !!n&&list().some(i=>i.key===n.key);}
  function toggle(item,language){
    const n=normalize(item);if(!n)return false;
    try{const all=list(),exists=all.some(i=>i.key===n.key);const next=exists?all.filter(i=>i.key!==n.key):[{...n,time:Date.now()},...all];localStorage.setItem(KEY,JSON.stringify(next));return true;}catch{alert(labels[lang(language)].error);return false;}
  }
  function installStyle(root=document){
    const host=root===document?document.head:root;
    if(host.querySelector('style[data-mt-saved-style]'))return;
    const s=document.createElement('style');s.dataset.mtSavedStyle='';s.textContent=css;host.append(s);
  }
  function button(item,language,{withText=false,onChange}={}){
    const n=normalize(item);if(!n)return null;
    const t=labels[lang(language)],b=document.createElement('button');b.type='button';b.className='mt-save-button';
    function update(){const saved=has(n);b.setAttribute('aria-pressed',String(saved));b.setAttribute('aria-label',(saved?t.remove:t.save)+': '+n.title);b.title=saved?t.remove:t.save;b.innerHTML=icon+(withText?'<span>'+escape(saved?t.saved:t.save)+'</span>':'');}
    update();
    b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(toggle(n,language)){update();onChange?.();}});
    return b;
  }
  function addInline(host,item,language,prepend=false){
    if(!host||host.querySelector(':scope > .mt-save-row'))return;
    const b=button(item,language,{withText:true});if(!b)return;
    const row=document.createElement('div');row.className='mt-save-row';row.append(b);
    if(prepend)host.prepend(row);else host.append(row);
  }
  function attachCard(a,item,language){
    if(!a||a.parentElement?.classList.contains('mt-save-wrap'))return;
    const b=button(item,language);if(!b)return;
    const wrap=document.createElement('div');wrap.className='mt-save-wrap';
    a.before(wrap);wrap.append(a,b);b.classList.add('mt-save-overlay');
  }
  function render(language){
    const t=labels[lang(language)],all=list(),items=filter==='all'?all:all.filter(i=>i.type===filter);
    return '<section class="placeholder mt-saved"><div class="eyebrow">MOVE&amp;TRY</div><h1>'+t.title+'</h1><p>'+t.intro+'</p><div class="mt-saved-filters">'+['all',...types].map(k=>'<button type="button" class="mt-saved-filter" data-mt-saved-filter="'+k+'" aria-pressed="'+(k===filter)+'">'+t[k]+'</button>').join('')+'</div><div class="mt-saved-list">'+(items.length?items.map(i=>'<article class="mt-saved-item" data-mt-saved-key="'+escape(i.key)+'"><a class="mt-saved-link" href="'+escape(i.type==='experience'&&lang(language)==='en'?'/hr/experience/one-different-kind-of-day.html':i.url)+'">'+(i.image?'<img class="mt-saved-thumb" src="'+escape(i.image)+'" alt="" loading="lazy">':'<span class="mt-saved-thumb">'+icon+'</span>')+'<span class="mt-saved-info"><small>'+t[i.type]+'</small><strong>'+escape(i.title)+'</strong></span></a></article>').join(''):'<p class="mt-saved-empty">'+(all.length?t.noMatch:t.empty)+'</p>')+'</div></section>';
  }
  function mount(view,language,onChange){
    installStyle();
    for(const a of view.querySelectorAll('a.app-journal-post[href],a.app-where-card[href]')){
      const place=a.classList.contains('app-where-card');
      const title=place?[a.querySelector('.app-where-provider')?.textContent.trim(),a.querySelector('h2')?.textContent.trim()].filter(Boolean).join(' · '):a.querySelector('h2')?.textContent.trim();
      attachCard(a,{url:a.href,title,image:a.querySelector('img')?.src,type:place?'place':'journal',language},language);
    }
    const saved=view.querySelector('.mt-saved');
    if(saved){
      saved.querySelectorAll('[data-mt-saved-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.mtSavedFilter;onChange();});
      const items=list();
      for(const row of saved.querySelectorAll('[data-mt-saved-key]')){
        const item=items.find(i=>i.key===row.dataset.mtSavedKey);
        const b=item&&button(item,language,{onChange});if(b)row.append(b);
      }
    }
  }
  function mountExperience(root,content,detail){
    installStyle(root);
    const title=(detail?content.querySelector('h1'):content.querySelector('.event h3'))?.textContent.trim();
    if(title)addInline(detail?content.querySelector('.hero')||content:content.querySelector('.event .copy')||content,{type:'experience',title,url:'/app/?tab=experience&event=one-different-kind-of-day',language:'hr'},'hr',true);
  }
  function mountPublic(){
    installStyle();
    const main=document.querySelector('main');
    if(!main)return;
    const p=location.pathname,language=p.startsWith('/hr/')?'hr':'en';
    const journal=document.body.classList.contains('journal-article-page')||/^(\/hr)?\/journal\/article\.html$/.test(p);
    const place=main.classList.contains('where-page')&&/-where-to-try\.html$/.test(p);
    const activity=main.classList.contains('activity-page')||main.classList.contains('try-page')||main.classList.contains('expert-page')||main.classList.contains('experience-page');
    if(!journal&&!place&&!activity)return;
    const heading=main.querySelector('h1');
    if(!heading)return;
    const tryMount=()=>{
      const title=heading.textContent.replace(/\s+/g,' ').trim();
      if(!title)return false;
      addInline(main,{type:journal?'journal':place?'place':'activity',title,url:location.href,image:document.querySelector('meta[property="og:image"]')?.content,language},language,true);
      return true;
    };
    if(!tryMount()){const observer=new MutationObserver(()=>{if(tryMount())observer.disconnect();});observer.observe(heading,{childList:true,subtree:true,characterData:true});}
  }
  window.MoveTrySaved={render,mount,mountPublic,mountExperience,addInline,installStyle};
})();
