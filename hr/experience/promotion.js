(() => {
'use strict';
const campaign={enabled:true,endsAt:'2026-12-29T17:00:00+01:00'};
function mount(root=document,language='hr',inApp=false){
const slot=inApp?root.querySelector('[data-experience-promo]'):document.getElementById('mt-experience-promo');
if(!slot)return;
if(inApp||language!=='hr'||!campaign.enabled||Date.now()>=Date.parse(campaign.endsAt)){slot.hidden=true;slot.replaceChildren();return;}
const event='/hr/letter-to-yourself.html',overview='/hr/december.html';
slot.innerHTML='<section class="mt-exp-promo" aria-label="Aktualno MOVE&amp;TRY događanje"><div class="mt-exp-inner"><div class="mt-exp-copy"><p class="mt-exp-label">MOVE&amp;TRY · 29. PROSINCA</p><h2>Pismo sebi.</h2><p class="mt-exp-theme">MOVE&amp;TRY · DANAS I SUTRA</p><p class="mt-exp-description">Upoznaj MOVE&amp;TRY uživo! Jedno opušteno blagdansko druženje, razgovori o novim iskustvima i mali trenutak za pismo koje pišeš sebi. Bez obveze da ga dijeliš s drugima.</p><p class="mt-exp-meta">29. prosinca 2026. · Filteraj, Zagreb · 17:00–19:30 · Besplatno uz prijavu</p><div class="mt-exp-actions"><a class="mt-exp-primary" href="'+event+'">OTKRIJ DOGAĐANJE →</a><a class="mt-exp-secondary" href="'+overview+'">PROSINAC NA MOVE&amp;TRY-U →</a></div></div><div class="mt-exp-art" aria-hidden="true"><span>Pismo koje<br>ostaje tvoje.</span></div></div></section>';
slot.hidden=false;
// Track the homepage promotion CTA only when GA4 analytics is permitted.
const primaryLink=slot.querySelector('.mt-exp-primary');
if(primaryLink){
  primaryLink.addEventListener('click',()=>{
    if(
      window['ga-disable-G-PREYRXPPN8']===false &&
      typeof window.gtag==='function'
    ){
      window.gtag('event','mt_home_pismo_click',{
        source_path:'/hr/',
        target_path:event,
        language:'hr'
      });
    }
  });
}
}
window.MoveTryExperiencePromo={mount};
function refresh(){if(document.getElementById('mt-experience-promo'))mount();const view=document.getElementById('view');if(view)mount(view,document.documentElement.lang,true);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',refresh,{once:true});else refresh();
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
})();
