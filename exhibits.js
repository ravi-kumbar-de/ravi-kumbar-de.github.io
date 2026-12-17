const e=(v)=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=x=>new Intl.NumberFormat('en-US').format(x);
const money=x=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(x);
const status=s=>{const cls=/fail|late|overdue|blocked|hold|stale/i.test(s)?'danger':/risk|review|pending|quarantine/i.test(s)?'warn':'ok';return '<span class="ex-status '+cls+'">'+e(s)+'</span>';};
const table=(heading,headers,rows)=>'<div class="ex-table" tabindex="0" aria-label="'+e(heading)+'"><table><caption>'+e(heading)+'</caption><thead><tr>'+headers.map(x=>'<th scope="col">'+e(x)+'</th>').join('')+'</tr></thead><tbody>'+(rows.length?rows.map(row=>'<tr>'+row.map((x,i)=>i===0?'<th scope="row">'+x+'</th>':'<td>'+x+'</td>').join('')+'</tr>').join(''):'<tr><td colspan="'+headers.length+'">No records match this view.</td></tr>')+'</tbody></table></div>';
const stat=(values)=>'<dl class="ex-stat">'+values.map(([t,v,unit])=>'<div><dt>'+e(t)+'</dt><dd>'+e(v)+'</dd><p>'+e(unit)+'</p></div>').join('')+'</dl>';
const pairs=(values)=>'<dl class="ex-pairs">'+values.map(([t,v])=>'<div><dt>'+e(t)+'</dt><dd>'+e(v)+'</dd></div>').join('')+'</dl>';
const track=(steps)=>'<ol class="ex-stages">'+steps.map(([title,result],i)=>'<li><span class="ex-step-number">'+(i+1)+'</span><div><strong>'+e(title)+'</strong><p>'+e(result)+'</p></div></li>').join('')+'</ol>';
function riskBySite(rows){
  const vals=['North','East','South'].map(s=>[s,rows.filter(x=>x[1]===s&&x[7]!=='On track').length]);
  const max=Math.max(1,...vals.map(x=>x[1]));
  return '<div class="ex-chart"><p>Exceptions by site</p>'+vals.map(([s,n])=>'<div><span>'+e(s)+'</span><i aria-hidden="true" style="--v:'+(n/max*100)+'%"></i><strong>'+n+'</strong></div>').join('')+'</div>';
}
function ops(f,c){
 const view=c.view;const risk=c.risk==='Exceptions only';const site=c.site;
 const siteMatch=r=>site==='All sites'||r[1]===site;
 if(view==='Feed health'){
   const rows=f.feeds.filter(r=>!risk||r[2]>30);
   return ['Freshness thresholds: 30 min. Feed health is global; site selection does not apply.',stat([['Feeds',f.feeds.length,'source systems'],['Stale feeds',f.feeds.filter(r=>r[2]>30).length,'above 30 min'],['Last order snapshot','07:58','synthetic local time']])+table('Source health',['Feed','Loaded','Age','Owner','Health'],rows.map(r=>[e(r[0]),e(r[1]),e(r[2]+' min'),e(r[3]),status(r[2]>30?'Stale':'Fresh')]))];
 }
 if(view==='Receivables'){
   const universe=f.invoices.filter(siteMatch),late=universe.filter(r=>r[6]==='Overdue'),rows=universe.filter(r=>!risk||r[6]==='Overdue');
   return ['Receivables uses the AR ledger loaded at 07:54. Invoice totals use all records at the selected site, not just displayed rows.',stat([['Outstanding',money(universe.reduce((s,r)=>s+r[3],0)),'selected sites'],['Overdue',money(late.reduce((s,r)=>s+r[3],0)),'requires review'],['Overdue invoices',late.length,'open exceptions']])+table('Invoice worklist',['Invoice','Site','Due date','Value','Owner','Next check','State'],rows.map(r=>[...r.slice(0,3).map(e),e(money(r[3])),e(r[4]),e(r[5]),status(r[6])]))];
 }
 const universe=f.orders.filter(siteMatch), late=universe.filter(r=>r[7]==='Late'),risked=universe.filter(r=>r[7]!=='On track'),rows=universe.filter(r=>!risk||r[7]!=='On track');
 return ['Inventory is stale by 51 minutes. Confirm stock-related exceptions before committing to a new dispatch time.',stat([['Late loads',late.length,'already past promise'],['At risk',risked.length-late.length,'ETA later than promise'],['Value at risk',money(risked.reduce((s,r)=>s+r[4],0)),'late and at-risk loads']])+riskBySite(universe)+table('Dispatch worklist',['Order','Site','Promise','Latest ETA','Order value','Owner','Reason','State'],rows.map(r=>[...r.slice(0,4).map(e),e(money(r[4])),e(r[5]),e(r[6]),status(r[7])]))];
}
function ev(f,c){
 let a=f.filter(r=>(c.brand==='All brands'||r[1]===c.brand)&&(c.state==='All runs'||(c.state==='Needs review'?r[6]==='Quarantine review':r[6]===c.state)));
 const total=i=>a.reduce((s,r)=>s+r[i],0);
 return ['Choose a run status to isolate quality exceptions or the successful replay. Accepted + quarantined reconciles to received for each run.',stat([['Received',num(total(3)),'source records'],['Accepted',num(total(4)),'committed to Silver'],['Quarantined',num(total(5)),'held for review']])+table('Ingestion and quality runs',['Run','Brand','Started','Received','Accepted','Quarantined','State','Runtime'],a.map(r=>[...r.slice(0,3).map(e),...r.slice(3,6).map(v=>e(num(v))),status(r[6]),e(r[7]+' s')]))];
}
function scenario(slug,row){
 if(slug==='jira-terraform'){
   const [name,id,env,module,intent,a,b,c,d]=row;
   return [name,pairs([['Ticket',id],['Module',module],['Target environment',env],['Request',intent]])+track([['Read request',a],['Validate and plan',b],['Review handoff',c],['Apply',d]])];
 }
 if(slug==='policy-rag'){
   const [name,q,role,source,answer,why,decision]=row;
   return [name,pairs([['Question',q],['Caller role',role],['Retrieved evidence',source]])+'<div class="ex-result"><span>'+e(decision)+'</span><h3>'+e(answer)+'</h3><p>'+e(why)+'</p></div>'];
 }
 if(slug==='lakehouse-change-feeds'){
   const [name,versions,read,writes,reject,decision]=row;
   return [decision,stat([['Rows read',read,'source change feed'],['Applied',writes,'new changes committed'],['Rejected',reject,'held or not processed']])+pairs([['Scenario',name],['Source versions',versions],['Delivery decision',decision]])];
 }
 const [release,coverage,latency,cost,critical,decision]=row;
 return [decision,stat([['Supported citations',coverage,'same evaluation set'],['p95 latency',latency,'end to end'],['Cost per accepted answer',cost,'estimated model usage']])+pairs([['Release',release],['Critical checks',critical],['Decision',decision]])];
}
for(const node of document.querySelectorAll('[data-sample]')){
 const f=JSON.parse(node.querySelector('[data-fixture]').textContent);
 const controls=[...node.querySelectorAll('[data-control]')];
 const box=node.querySelector('[data-sample-body]');
 const notice=node.querySelector('[data-sample-alert]');
 const render=()=>{
   const c=Object.fromEntries(controls.map(r=>[r.dataset.control,r.value]));
   const slug=node.dataset.sample;
   const [message,html]=slug==='ops-copilot'?ops(f,c):slug==='ev-lakehouse'?ev(f,c):scenario(slug,f[Number(c.scenario||0)]);
   notice.textContent=message;
   box.innerHTML=html;
   const site=controls.find(r=>r.dataset.control==='site');
   if(site)site.disabled=c.view==='Feed health';
 };
 controls.forEach(r=>r.addEventListener('change',render));
 render();
}
