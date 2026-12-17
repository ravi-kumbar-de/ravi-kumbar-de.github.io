const filters = [...document.querySelectorAll('input[name="work"]')];
const cards = [...document.querySelectorAll('.projectgrid:not(.emerging-grid) [data-case]')];
const count = document.querySelector('[data-count]');
const filter = (value) => {
  cards.forEach(card => { card.hidden = value !== 'all' && card.dataset.case !== value; });
  const n = cards.filter(card => !card.hidden).length;
  if (count) count.textContent = n + (n === 1 ? ' case study' : ' case studies');
};
filters.forEach(radio => radio.addEventListener('change', () => filter(radio.value)));
const checked = filters.find(radio => radio.checked);
if (checked) filter(checked.value);

const desk = document.querySelector('[data-dashboard]');
if (desk) {
 const data = {
   exec: {metrics:[['Orders at risk','12'],['Overdue receivables','$98k'],['Open shifts','3']], title:'DISPATCH RISK BY SITE', chart:[['North',7],['West',4],['South',1]], action:'Confirm which at-risk orders can still dispatch today.'},
   fin: {metrics:[['Overdue receivables','$98k'],['Invoices to review','8'],['Due this week','$24k']], title:'INVOICES TO REVIEW BY AGE', chart:[['31–60d',4],['61–90d',3],['90+d',1]], action:'Review overdue invoices with the largest outstanding balances.'},
   ops: {metrics:[['Orders at risk','12'],['North site','7'],['Open shifts','3']], title:'DISPATCH RISK BY SITE', chart:[['North',7],['West',4],['South',1]], action:'Review North site’s seven at-risk orders before the cutoff.'}
 };
 function render(value) {
   const view = data[value];
   if (!view) return;
   const metrics = view.metrics.map(([name, amount]) => {
     const row = document.createElement('div');
     const label = document.createElement('span');
     label.textContent = name;
     const metric = document.createElement('strong');
     metric.textContent = amount;
     row.append(label, metric);
     return row;
   });
   const top = Math.max(...view.chart.map(([, count]) => count));
   const bars = view.chart.map(([name, count]) => {
     const row = document.createElement('div');
     const label = document.createElement('span');
     label.textContent = name;
     const bar = document.createElement('i');
     bar.setAttribute('aria-hidden', 'true');
     bar.style.setProperty('--size', (count / top * 100) + '%');
     const metric = document.createElement('strong');
     metric.textContent = count;
     row.append(label, bar, metric);
     return row;
   });
   desk.querySelector('[data-kpis]').replaceChildren(...metrics);
   desk.querySelector('[data-chart]').replaceChildren(...bars);
   desk.querySelector('[data-chart-label]').textContent = view.title;
   desk.querySelector('[data-action]').textContent = view.action;
 }
 desk.querySelectorAll('input[name="desk"]').forEach(el => el.addEventListener('change', () => render(el.value)));
 const current = desk.querySelector('input[name="desk"]:checked');
 if (current) render(current.value);
}

if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
 const observer = new IntersectionObserver(entries => {
   for (const entry of entries) if (entry.isIntersecting) {
     entry.target.classList.add('animate');
     observer.unobserve(entry.target);
   }
 }, {threshold:.38});
 document.querySelectorAll('.workflow').forEach(el => observer.observe(el));
}

/* Open the optional technical detail if it is the destination of a link. */
const openDetailFromHash = () => {
  const fragment = location.hash.slice(1);
  if (!fragment) return;
  const target = document.getElementById(fragment);
  const details = target?.closest('details');
  if (details && !details.open) details.open = true;
};
openDetailFromHash();
addEventListener('hashchange', openDetailFromHash);
