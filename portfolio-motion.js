(() => {
'use strict';
const media = window.matchMedia('(prefers-reduced-motion: reduce)');
const root = document.documentElement;
const toggle = document.querySelector('[data-motion-toggle]');
let userPauses=false;
try { userPauses=localStorage.getItem('portfolio-motion')==='off'; } catch (_) {}
const off = () => userPauses || media.matches;
function updateMotion(){
 root.classList.toggle('motion-off',off());
 if(toggle){
   toggle.textContent=media.matches?'Motion off (device setting)':userPauses?'Resume motion':'Pause motion';
   toggle.setAttribute('aria-pressed',String(off()));
   toggle.disabled=media.matches;
 }
 if(off())document.querySelectorAll('[data-parallax]').forEach(el=>el.style.setProperty('--scroll-y','0px'));
}
updateMotion();
if(toggle)toggle.addEventListener('click',()=>{
 userPauses=!userPauses;
 try{localStorage.setItem('portfolio-motion',userPauses?'off':'on');}catch(_){}
 updateMotion();schedule();
});
media.addEventListener?.('change',()=>{updateMotion();schedule();});

const figures=[...document.querySelectorAll('[data-stat-number]')];
function count(el){
 const target=el.dataset.statNumber;
 const m=target.match(/^([\d,.]+)(.*)$/);
 if(!m||off())return;
 const end=Number(m[1].replaceAll(',',''));
 if(!Number.isFinite(end))return;
 const precision=(m[1].split('.')[1]||'').length;
 const nfmt=new Intl.NumberFormat('en-US',{maximumFractionDigits:precision,minimumFractionDigits:precision});
 let start;
 function frame(t){
  start??=t;
  const p=Math.min(1,(t-start)/920);
  if(off()||p===1){el.textContent=target;return;}
  const n=end*(1-(1-p)**3);
  el.textContent=nfmt.format(precision?n:Math.floor(n))+m[2];
  requestAnimationFrame(frame);
 }
 requestAnimationFrame(frame);
}
if('IntersectionObserver' in window){
 const watch=new IntersectionObserver(entries=>{
   for(const ent of entries)if(ent.isIntersecting){watch.unobserve(ent.target);count(ent.target);}
 },{threshold:.55});
 figures.forEach(el=>watch.observe(el));
}
const pan=[...document.querySelectorAll('[data-parallax]')];
let scheduled=false;
function schedule(){
 if (scheduled || off() || !pan.length)return;
 scheduled=true;
 requestAnimationFrame(()=>{
   scheduled=false;
   if(off())return;
   const h=window.innerHeight||1;
   for(const el of pan){
     const scene=el.parentElement.getBoundingClientRect();
     if(scene.bottom<0||scene.top>h)continue;
     const progress=(scene.top+scene.height*.5-h*.5)/h;
     const max=window.innerWidth>720?25:10;
     el.style.setProperty('--scroll-y',Math.min(max,Math.max(-max,-progress*max*1.7)).toFixed(2)+'px');
   }
 });
}
if(pan.length){addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});schedule();}

})();
