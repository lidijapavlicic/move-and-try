/* Experience screens within the existing MOVE&TRY app shell. */
(() => {
  'use strict';
  const base='/hr/experience/';
  const eventName='one-different-kind-of-day';
  const appBase='/app/?tab=experience';
  const styles=`
    :host{display:block;color:#29352a;font-family:Manrope,system-ui,sans-serif}
    .wrap{width:100%;max-width:none;margin:0;min-width:0}
    .wrap *{min-width:0}
    .wrap img,.wrap svg{max-width:100%}
    h1,h2,h3{font-family:"DM Serif Display",Georgia,serif;font-weight:400}
    .hero{padding:10px 0 25px}
    .hero h1{font-size:clamp(34px,7vw,52px);line-height:1.12;letter-spacing:-.025em;margin:10px 0 16px}
    .hero p:last-child,.hero .lead{font-size:14px;line-height:1.7}
    .section{padding:26px 0}
    .section h2{font-size:clamp(27px,5vw,36px);line-height:1.15;margin:8px 0 18px}
    .hero-grid,.event,.chapter,.intro-grid,.schedule,.registration,.audience,.host{grid-template-columns:minmax(0,1fr);gap:18px}
    .event,.chapter{gap:0;overflow:hidden;border-radius:12px}
    .hero-art,.art{min-height:210px;aspect-ratio:16/10;padding:22px;border-radius:12px;gap:20px}
    .event .art{border-radius:0}
    .art-bottom,.art .big{font-size:clamp(30px,7vw,42px)}
    .copy,.chapter-copy{padding:20px}
    .copy h3,.host h3{font-size:30px}
    .chapter-title{min-height:0;padding:20px;gap:8px}
    .chapter-num{font-size:26px}
    .facts{grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;padding:18px 0}
    .fact strong{font-size:19px;overflow-wrap:anywhere}
    .time-row{grid-template-columns:minmax(0,1fr);gap:5px;padding:14px 0}
    .included{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
    .included article{padding:15px}
    .button{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:12px 18px;max-width:100%;text-align:center;white-space:normal}
    .event-actions,.hero-actions{display:flex;flex-wrap:wrap;gap:10px}
    .event-actions .button.secondary{margin:0}
    .jump{gap:8px 15px}
    .jump a{display:inline-flex;align-items:center;min-height:36px}
    .closing{padding:28px 0}
    .closing h2{font-size:30px}
    .terms a{overflow-wrap:anywhere}
    .wrap .experience-back{display:none}
    .host figure{max-width:260px!important}
    @media(min-width:620px){.host{grid-template-columns:minmax(0,210px) minmax(0,1fr)}}
    @media(max-width:420px){.included{grid-template-columns:minmax(0,1fr)}}
  `;
  function render(){return '<section class="app-experience-screen" aria-label="MOVE&amp;TRY Experience"><button type="button" class="app-experience-up" data-experience-up>← Istraži</button><div class="app-experience-body" aria-live="polite"><p class="app-experience-message">Učitavanje iskustva…</p></div></section>';}
  async function mount(view,event,hash,open,back){
    const host=view.querySelector('.app-experience-body');
    if(!host)return;
    const detail=event===eventName;
    const up=view.querySelector('[data-experience-up]');
    up.textContent=detail?'← Experience':'← Istraži';
    up.onclick=()=>detail?open('', ''):back();
    const source=base+(detail?eventName+'.html':'index.html');
    try{
      const response=await fetch(source,{cache:'no-cache'});
      if(!response.ok)throw Error('HTTP '+response.status);
      const doc=new DOMParser().parseFromString(await response.text(),'text/html');
      const main=doc.querySelector('main');
      const css=doc.querySelector('head style')?.textContent;
      if(!main||!css)throw Error('Missing Experience content');
      if(!host.isConnected)return;
      // Shadow root isolates the public page CSS from the app chrome and other tabs.
      const surface=document.createElement('div');
      const root=surface.attachShadow({mode:'open'});
      const style=document.createElement('style');
      style.textContent=css.replace(/:root\s*\{/g,':host{')+'\n'+styles;
      const content=document.createElement('div');
      content.className=main.className;
      for(const node of main.childNodes)content.append(document.importNode(node,true));
      content.querySelectorAll('script,iframe,object,embed').forEach(n=>n.remove());
      function scrollToHash(value){
        if(!value)return;
        try{root.getElementById(decodeURIComponent(value.slice(1)))?.scrollIntoView({block:'start'});}catch{}
      }
      content.querySelectorAll('a[href]').forEach(a=>{
        const raw=a.getAttribute('href');
        if(raw.startsWith('#')){a.addEventListener('click',e=>{e.preventDefault();scrollToHash(raw);});return;}
        if(raw.startsWith('mailto:')||raw.startsWith('tel:'))return;
        const url=new URL(raw,new URL(source,location.origin));
        if(url.origin===location.origin && (url.pathname===base+eventName+'.html'||url.pathname===base||url.pathname===base+'index.html')){
          const next=url.pathname.endsWith(eventName+'.html')?eventName:'';
          a.href=appBase+(next?'&event='+next:'')+url.hash;
          a.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();open(next,url.hash);});
        }else a.href=url.href;
      });
      content.querySelectorAll('img[src]').forEach(img=>img.src=new URL(img.getAttribute('src'),new URL(source,location.origin)).href);
      root.append(style,content);
      host.replaceChildren(surface);
      host.removeAttribute('aria-live');
      window.MoveTrySaved?.mountExperience(root, content, detail);
      if(hash)requestAnimationFrame(()=>scrollToHash(hash));
    }catch(error){
      if(!host.isConnected)return;
      console.warn('MOVE&TRY Experience',error);
      const message=document.createElement('p');message.className='app-experience-message';message.textContent='Sadržaj trenutno nije dostupan.';
      const retry=document.createElement('button');retry.type='button';retry.className='app-experience-up';retry.textContent='Pokušaj ponovno';retry.onclick=()=>mount(view,event,hash,open,back);
      host.replaceChildren(message,retry);
    }
  }
  window.MoveTryExperience={render,mount};
})();
