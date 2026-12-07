'use strict';
const $ = s => document.querySelector(s);
let study, digest, current, pairIndex = 1, page = 0, valid = false;
const names = ['A to B','A to C','B to A','B to C','C to A','C to B'];
const edgePairs = [['A','B'],['A','C'],['B','A'],['B','C'],['C','A'],['C','B']];
function describe(routes) {
  const keys = Object.keys(routes);
  return keys.length === 2 ? 'Both signs' : keys.length === 0 ? 'No recorded route' : keys[0] === '1' ? 'Positive only' : 'Negative only';
}
function routeNodes(routes, target) {
  const host = $(target); host.replaceChildren();
  for (const [sign,path] of Object.entries(routes)) {
    const row = document.createElement('div'); row.className = 'route '+(sign === '1' ? 'positive' : 'negative');
    row.setAttribute('role','img'); row.setAttribute('aria-label',(sign === '1' ? 'Positive' : 'Negative')+' route: '+path.join(' to '));
    path.forEach((node,i) => {
      if (i) {
        const edge = document.createElement('span'); edge.className = 'edge';
        const index = edgePairs.findIndex(([a,b]) => a === path[i-1] && b === node);
        edge.textContent = current.values[index] === 1 ? '+ →' : '− →'; row.append(edge);
      }
      const part = document.createElement('span'); part.className = 'node'; part.textContent = node; row.append(part);
    }); host.append(row);
  }
}
function choose(id) {
  valid = Number.isInteger(id) && id >= 1 && id <= 729;
  $('#input-error').textContent = valid ? '' : 'Choose a whole graph number from 1 to 729. The previous graph remains visible; export is disabled.';
  $('#export-case').disabled = !valid;
  if (!valid) return;
  current = study.graphs[id-1]; $('#graph-id').value = id;
  current.values.forEach((v,i) => $('#edge-'+i).value = v);
  const pair = current.pairs[pairIndex];
  $('#graph-label').textContent = 'Saved graph '+id+' / 729';
  $('#pair-title').textContent = names[pairIndex];
  $('#baseline-sign').textContent = describe(pair.baseline);
  $('#walk-sign').textContent = describe(pair.walks);
  $('#simple-sign').textContent = describe(pair.simple)+'. Repeated nodes excluded.';
  routeNodes(pair.baseline,'#baseline-route'); routeNodes(pair.walks,'#walk-routes'); routeNodes(pair.simple,'#simple-routes');
  $('#consequence').textContent = pair.cycle_adds_sign ? 'A repeated-node walk adds a sign missing from every simple path. The one-route display and the simple-path control both suppress part of this graph’s formal result.' : Object.keys(pair.walks).length === 2 ? 'Competing routes carry opposite signs. The one-route display suppresses one; the simple-path control retains both in this case.' : Object.keys(pair.walks).length ? 'The recorded routes agree on one sign in this declared model. This does not establish a real-world effect or a safe policy.' : 'No route is recorded for this ordered pair. That is a gap in this graph, not evidence that no real influence exists.';
}
function exportJSON(name,payload) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)+'\n'],{type:'application/json'}));
  const a = document.createElement('a'); a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url),1000);
}
function evidence(payload) {
  return {scope:study.scope, study_file_sha256:digest, input_sha256:study.input_sha256,
    paper:'https://doi.org/10.1016/j.patter.2021.100398',
    assumptions:['Authored formal graph, not measured policy effects','Signs multiply along finite walks','Missing edge means unrecorded, not no influence'],...payload};
}
function showView(view, updateHash=true) {
  if (!['explore','census','sources'].includes(view)) view = 'explore';
  document.querySelectorAll('main>section').forEach(s => s.hidden = !study || s.id !== view);
  document.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed',String(b.dataset.view === view)));
  if (updateHash) history.replaceState(null,'',view === 'explore' ? location.pathname+location.search : '#'+view);
}
function census() {
  const filter = $('#census-filter').value;
  const rows = study.graphs.filter(g => filter === 'all' || (filter === 'both' ? g.pairs.some(p => Object.keys(p.walks).length === 2) : filter === 'cycle' ? g.pairs.some(p => p.cycle_adds_sign) : g.pairs.every(p => Object.keys(p.walks).length !== 2)));
  const pages = Math.ceil(rows.length/30); page = Math.max(0,Math.min(page,pages-1));
  $('#census-count').textContent = rows.length+' matching graphs · page '+(page+1)+' of '+pages;
  $('#census-rows').replaceChildren();
  for (const graph of rows.slice(page*30,page*30+30)) {
    const row = document.createElement('tr');
    [graph.id,graph.pairs.filter(p => Object.keys(p.walks).length === 2).length,graph.pairs.filter(p => p.cycle_adds_sign).length].forEach(value => {const td = document.createElement('td');td.textContent = value;row.append(td);});
    const td = document.createElement('td'), button = document.createElement('button'); button.textContent = 'Open '+graph.id;
    button.onclick = () => {choose(graph.id);showView('explore');$('#graph-id').focus();}; td.append(button);row.append(td);$('#census-rows').append(row);
  }
  $('#previous').disabled = page === 0; $('#next').disabled = page >= pages-1;
}
function validate(data) {
  if (data.schema !== 1 || !Array.isArray(data.graphs) || data.graphs.length !== 729 || data.summary.pairs !== 4374) throw Error('Saved evidence schema is invalid');
  data.graphs.forEach((g,i) => {if (g.id !== i+1 || g.values.length !== 6 || g.pairs.length !== 6) throw Error('Saved graph cohort is incomplete');});
}
async function load() {
  study = undefined; valid = false; showView('explore',false); $('#retry').hidden = true;
  $('#status').textContent = 'Loading saved graph evidence…';
  try {
    const response = await fetch('study.json',{cache:'no-cache'}); if (!response.ok) throw Error('HTTP '+response.status);
    const bytes = await response.arrayBuffer(); const parsed = JSON.parse(new TextDecoder().decode(bytes)); validate(parsed);
    const hash = await crypto.subtle.digest('SHA-256',bytes); digest = Array.from(new Uint8Array(hash),v => v.toString(16).padStart(2,'0')).join('');
    study = parsed; $('#digest').textContent = digest; $('#status').textContent = '729 saved graphs loaded. Change an edge to open its saved case.';
    choose(415); census(); showView(location.hash.slice(1),false);
  } catch (error) {
    $('#status').textContent = 'The saved evidence could not be loaded: '+error.message+'. Retry to recover.'; $('#retry').hidden = false;
  }
}
edgePairs.forEach(([a,b],i) => {
  const label = document.createElement('label'); label.htmlFor = 'edge-'+i; label.textContent = a+' to '+b;
  const select = document.createElement('select'); select.id = 'edge-'+i;
  [[0,'Absent'],[1,'Positive +'],[-1,'Negative −']].forEach(([v,t]) => {const o = document.createElement('option');o.value = v;o.textContent = t;select.append(o);});
  select.onchange = () => {if (!study) return;let n = 0;edgePairs.forEach((_,j) => {const value = Number($('#edge-'+j).value);n = n*3+(value === 0 ? 0 : value === 1 ? 1 : 2);});choose(n+1);};
  label.append(select);$('#matrix').append(label);
});
$('#graph-id').oninput = e => {if (study) choose(e.target.value === '' ? NaN : Number(e.target.value));};
$('#pair').onchange = e => {pairIndex = Number(e.target.value);if (study && valid) choose(current.id);};
[['direct-example',415],['cycle-example',307],['empty-example',1]].forEach(([id,number]) => $('#'+id).onclick = () => {if (study) {pairIndex = 1;$('#pair').value = '1';choose(number);}});
$('#export-case').onclick = () => {if (study && valid) exportJSON('tradeoff-graph-'+current.id+'.json',evidence({graph:current,selected_pair:current.pairs[pairIndex]}));};
$('#export-summary').onclick = () => {if (study) exportJSON('tradeoff-census.json',evidence({summary:study.summary}));};
$('#census-filter').onchange = () => {page = 0;if (study) census();};
$('#previous').onclick = () => {page--;census();}; $('#next').onclick = () => {page++;census();};
document.querySelectorAll('[data-view]').forEach(b => b.onclick = () => showView(b.dataset.view));
window.addEventListener('hashchange',() => showView(location.hash.slice(1),false)); $('#retry').onclick = load;
load();
