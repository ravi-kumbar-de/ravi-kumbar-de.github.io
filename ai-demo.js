'use strict';
document.querySelectorAll('[data-ai-demo]').forEach(root=>{
  const values=Array.from(root.querySelectorAll('[data-demo-value]'));
  const choice=root.querySelector('[data-demo-choice]');
  let rows;
  try { rows=JSON.parse(root.querySelector('[data-demo-fixture]').textContent); } catch { return; }
  const render=()=>{
    const selected=rows[choice.value];
    if(!selected) return;
    values.forEach((el,i)=>{el.textContent=selected[i+1];});
    root.querySelector('[data-demo-note]').textContent=selected[4];
  };
  choice.addEventListener('change',render);
  render();
});

document.querySelectorAll('[data-estate]').forEach(root=>{
  const choice=root.querySelector('[data-estate-site]');
  const fixtures={
    river:[['92%','0,26 14,18 32,23 46,11 59,16 75,8 94,12 110,4'],['18.2 MWh','0,14 14,7 32,20 46,14 59,20 75,25 94,16 110,20'],['7','0,15 14,11 32,22 46,12 59,15 75,9 94,19 110,15']],
    north:[['84%','0,8 14,17 32,13 46,19 59,20 75,12 94,17 110,23'],['21.4 MWh','0,23 14,14 32,19 46,13 59,14 75,21 94,9 110,7'],['11','0,26 14,23 32,21 46,24 59,10 75,13 94,12 110,6']],
    cedar:[['96%','0,20 14,17 32,11 46,11 59,8 75,12 94,5 110,8'],['15.5 MWh','0,12 14,20 32,9 46,14 59,22 75,19 94,19 110,24'],['4','0,6 14,16 32,13 46,15 59,22 75,16 94,22 110,25']]
  };
  choice.addEventListener('change',()=>{
    const d=fixtures[choice.value];if(!d)return;
    ['occ','energy','ops'].forEach((k,i)=>{
      root.querySelector('[data-estate-value="'+k+'"]').textContent=d[i][0];
      root.querySelector('[data-estate-line="'+k+'"]').setAttribute('points',d[i][1]);
    });
    root.querySelectorAll('[data-site-pin]').forEach(pin=>pin.setAttribute('r',pin.dataset.sitePin===choice.value?'8':'5'));
  });
});
