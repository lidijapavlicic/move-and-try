(() => {
'use strict';
const host=document.getElementById('experience-content');
const eventName='one-different-kind-of-day';
const event=new URLSearchParams(location.search).get('event')===eventName;
const source='/hr/experience/'+(event?eventName+'.html':'index.html');
const eventUrl='/app/experience/?event='+eventName;
async function load(){
 try{
  const response=await fetch(source,{cache:'no-cache'});
  if(!response.ok)throw Error('HTTP '+response.status);
  const doc=new DOMParser().parseFromString(await response.text(),'text/html');
  const main=doc.querySelector('main');
  const styles=doc.querySelector('head style');
  if(!main||!styles)throw Error('Missing Experience content');
  const style=document.createElement('style');style.textContent=styles.textContent;document.head.append(style);
  const link=document.createElement('link');link.rel='stylesheet';link.href='/hr/experience/responsive.css?v=1';document.head.append(link);
  const fragment=document.createDocumentFragment();
  for(const node of doc.body.children){
   if(!['HEADER','MAIN','FOOTER'].includes(node.tagName))continue;
   const copy=document.importNode(node,true);
   copy.querySelectorAll('script,iframe,object,embed').forEach(n=>n.remove());
   copy.querySelectorAll('a[href]').forEach(a=>{
    const href=a.getAttribute('href');
    if(href.startsWith('#')||href.startsWith('mailto:'))return;
    const url=new URL(href,new URL(source,location.origin));
    if(url.origin===location.origin && url.pathname==='/hr/experience/'+eventName+'.html')a.href=eventUrl+url.hash;
    else if(url.origin===location.origin && ['/hr/experience/','/hr/experience/index.html'].includes(url.pathname))a.href='/app/experience/';
    else a.href=url.href;
   });
   fragment.append(copy);
  }
  host.replaceChildren(fragment);
  document.title=doc.title+' · App';
  if(location.hash){let id;try{id=decodeURIComponent(location.hash.slice(1))}catch{};if(id)requestAnimationFrame(()=>document.getElementById(id)?.scrollIntoView());}
 }catch(error){
  console.warn('Experience load',error);
  const p=document.createElement('div');p.className='experience-loading';p.setAttribute('role','status');
  p.textContent='Sadržaj trenutno nije dostupan. Provjeri internetsku vezu. ';
  const retry=document.createElement('button');retry.type='button';retry.textContent='Pokušaj ponovno';retry.addEventListener('click',()=>location.reload());
  p.append(retry);host.replaceChildren(p);
 }
}
load();
})();