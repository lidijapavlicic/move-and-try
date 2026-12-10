(() => {
'use strict';
const campaign={enabled:true,endsAt:'2026-12-20T14:00:00+01:00'};
function mount(root=document,language='hr',inApp=false){
const slot=inApp?root.querySelector('[data-experience-promo]'):document.getElementById('mt-experience-promo');
if(!slot)return;
if(language!=='hr'||!campaign.enabled||Date.now()>=Date.parse(campaign.endsAt)){slot.hidden=true;slot.replaceChildren();return;}
const event=inApp?'/app/experience/?event=one-different-kind-of-day':'/hr/experience/one-different-kind-of-day.html',overview=inApp?'/app/experience/':'/hr/experience/';
slot.innerHTML='<section class="mt-exp-promo" aria-label="Aktualno MOVE&amp;TRY Experience događanje"><div class="mt-exp-inner"><div class="mt-exp-copy"><p class="mt-exp-label">NOVO NA MOVE&amp;TRY-U · EXPERIENCE</p><h2>Jedan drugačiji đir.</h2><p class="mt-exp-theme">CONNECT · FEEL · CREATE</p><p class="mt-exp-description">Jedno prosinačko poslijepodne. Šetnja gradom, nova poznanstva, pokret, ples i kreativnost uz autorsku radionicu Lucije Medved.</p><p class="mt-exp-meta">20. prosinca 2026. · Zagreb · 14–19 h · 80 €</p><div class="mt-exp-actions"><a class="mt-exp-primary" href="'+event+'">OTKRIJ I PRIJAVI SE →</a><a class="mt-exp-secondary" href="'+overview+'">O EXPERIENCEU →</a></div></div><div class="mt-exp-art" aria-hidden="true"><span>Poveži se.<br>Osjeti.<br>Stvaraj.</span></div></div></section>';
slot.hidden=false;
}
window.MoveTryExperiencePromo={mount};
function refresh(){if(location.pathname==='/hr/'||location.pathname==='/hr/index.html')mount();const view=document.getElementById('view');if(view)mount(view,document.documentElement.lang,true);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',refresh,{once:true});else refresh();
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
})();