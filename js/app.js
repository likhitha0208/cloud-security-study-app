{
const PH = window.PHASES || [];
const TO = window.TOPICS || {};
const KEY = 'cssa-progress';
const HOME_SECTIONS = ['path', 'tools', 'projects', 'mega', 'corporate', 'interview'];
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Inline formatting allowed in content: `code` and **bold**
const fmt = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
const safeUrl = u => /^https?:\/\//.test(u) ? esc(u) : '#';

// Flat topic list in learning order
const ALL = PH.flatMap((p, pi) => p.topics.map(([id, title]) => ({id, title, pi})));
const byId = Object.fromEntries(ALL.map(t => [t.id, t]));

// Progress
let done = {};
try { done = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(done)); } catch (e) {} };
const setDone = (id, on) => { if (on) done[id] = 1; else delete done[id]; save(); refresh(); };
const phaseStat = pi => { const t = PH[pi].topics; const k = t.filter(([id]) => done[id]).length; return {k, n: t.length, w: Math.round(k / t.length * 100)}; };
const overall = () => { const k = ALL.filter(t => done[t.id]).length; return {k, n: ALL.length, w: ALL.length ? Math.round(k / ALL.length * 100) : 0}; };

// Sidebar
function renderNav(cur) {
  const curPhase = cur && byId[cur] ? byId[cur].pi : -1;
  const v = location.hash.slice(1);
  $('nav').innerHTML =
    `<a href="#home" class="${v === '' || v === 'home' || HOME_SECTIONS.includes(v) ? 'on' : ''}">Home and roadmap</a>` +
    `<a href="#glossary" class="${v === 'glossary' ? 'on' : ''}">Glossary of terms</a>` +
    `<a href="#library" class="${v === 'library' ? 'on' : ''}">Resources and labs</a>` +
    PH.map((p, pi) => { const s = phaseStat(pi); return `<details${pi === curPhase ? ' open' : ''}><summary>Phase ${pi} · ${esc(p.n)}<span>${s.k}/${s.n}</span></summary>${p.topics.map(([id, t]) => `<a href="#t-${id}" class="${done[id] ? 'dn' : ''}${id === cur ? ' on' : ''}">${esc(t)}</a>`).join('')}</details>`; }).join('');
}

function refresh() {
  const o = overall();
  $('barfill').style.width = o.w + '%';
  $('barpc').textContent = o.w + '%';
  const v = location.hash.slice(1);
  renderNav(v.startsWith('t-') ? v.slice(2) : null);
  if ($('pc')) { $('pc').textContent = o.w + '%'; $('pcs').textContent = `of all topics complete · ${o.k} of ${o.n}`; }
  if ($('bd')) $('bd').innerHTML = PH.map((p, pi) => { const s = phaseStat(pi); return `<div class="br"><a href="#path" data-p="${pi}">Phase ${pi} · ${esc(p.n)}</a><div class="bt"><i style="width:${s.w}%"></i></div><span class="pc">${s.w}%</span></div>`; }).join('');
  PH.forEach((p, pi) => { const s = phaseStat(pi); const b = $('pb' + pi), c = $('pcnt' + pi); if (b) b.style.width = s.w + '%'; if (c) c.textContent = `${s.k} of ${s.n} topics`; });
}

// Home
function home() {
  const sub = {Beginner: 'prove one skill at a time', Intermediate: 'connect services into working systems', Advanced: 'production-grade parts of Bastion'};
  return `
<section class="hero">
  <div>
    <h1>Cloud security engineer roadmap</h1>
    <p>Cloud engineering, cloud security and application security, from foundations to how security work runs inside a company. AWS first, then multi-cloud. Each topic has background, a plain-English explanation, key terms, a lab, resources and self-check questions.</p>
    <div class="ov"><b id="pc">0%</b><span id="pcs"></span></div>
    <div class="tb"><button id="exp" type="button">Export progress</button><button id="impb" type="button">Import progress</button><input id="imp" type="file" accept=".json,application/json"><span class="msg" id="msg" role="status"></span></div>
  </div>
  <div class="board"><h3>Progress by phase</h3><div id="bd"></div></div>
</section>

<section class="sec" id="path">
  <h2>Learning path</h2>
  <p class="sub">${PH.length} phases, ${ALL.length} topics. Open a topic to study it; tick it when you can explain it and have done the lab.</p>
  <div class="phs">${PH.map((p, pi) => `
    <article class="phc" id="phase-${pi}">
      <header><h3>Phase ${pi} · ${esc(p.n)}</h3><span id="pcnt${pi}"></span></header>
      <div class="bt"><i id="pb${pi}"></i></div>
      <p class="sub" style="margin:0 0 8px">${esc(p.intro)}</p>
      <div class="tl">${p.topics.map(([id, t]) => `<div class="trow"><input type="checkbox" data-t="${id}" id="h-${id}" aria-label="Mark ${esc(t)} complete"${done[id] ? ' checked' : ''}><a href="#t-${id}">${esc(t)}</a></div>`).join('')}</div>
      <div class="meta"><div><b>Phase project</b>${esc(p.project)}</div><div><b>Certification</b>${esc(p.cert)}</div><div><b>Done when</b>${esc(p.done)}</div></div>
    </article>`).join('')}
  </div>
</section>

<section class="sec" id="tools">
  <h2>Tools matrix</h2>
  <p class="sub">Learn each concept once, then map it across the traditional tools enterprises still run, the current tools teams use today, and the AI tools now arriving.</p>
  <div class="scroll"><table class="stack"><thead><tr><th>Area</th><th>Traditional</th><th>Current, learn hands-on</th><th>AI-era</th></tr></thead>
  <tbody>${(window.TT || []).map(r => `<tr>${r.map((c, i) => `<td data-l="${['Area','Traditional','Current','AI-era'][i]}">${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
</section>

<section class="sec" id="projects">
  <h2>Projects</h2>
  <p class="sub">Each level reuses the one before it. The advanced builds become parts of the mega project.</p>
  ${(window.PJ || []).map(([h, l]) => { const k = h.split(':')[0]; return `<div class="lv"><h3>${esc(k)} <small>${esc(sub[k] || '')}</small></h3><div class="grid">${l.map(([a, b, c]) => `<div class="pj"><b>${esc(a)}</b><p>${esc(b)}</p><span>${esc(c)}</span></div>`).join('')}</div></div>`; }).join('')}
</section>

<section class="sec" id="mega">
  <h2>Mega project: Bastion</h2>
  <p>A secure multi-account platform for a sample payments app, where every tool from the roadmap has a job. You build the landing zone, the pipeline, the detections and the response playbooks, then attack it yourself and write the incident report. <a href="#t-x-bastion">See the step-by-step build plan.</a></p>
  <div class="stk">${(window.MG || []).map(([a, b, h], i) => `<div class="ly${h ? ' hot' : ''}"><span class="n">${i + 1}</span><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join('')}</div>
  <div class="note"><strong>Cost:</strong> most of this fits the AWS free tier and the Azure and GCP free credits, but EKS, NAT gateways and OpenSearch are billed while running. Use a separate sandbox account with a $10 AWS Budget alarm, run expensive parts for a few hours, record the demo, then destroy them with Terraform. Never use an employer's account.</div>
</section>

<section class="sec" id="corporate">
  <h2>Corporate workflow</h2>
  <p class="sub">How a security change moves through a company. <a href="#t-x-workflow">Read the full topic.</a></p>
  <ol class="flow">${(window.FL || []).map(([a, b]) => `<li><b>${esc(a)}</b>${esc(b)}</li>`).join('')}</ol>
</section>

<section class="sec" id="interview">
  <h2>Interview prep</h2>
  <p class="sub">Seven interview rounds. Every topic page also ends with interview-style self-check questions and model answers. <a href="#t-x-interview">Interview strategy.</a></p>
  <div class="iv">${(window.IV || []).map(([h, q]) => { const m = h.match(/^(.*) \((\d+)\)$/); return `<div><h3>${esc(m ? m[1] : h)}</h3><ul>${q.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`; }).join('')}</div>
</section>`;
}

// Topic page
function topic(id) {
  const t = byId[id];
  if (!t) return `<h1>Topic not found</h1><p><a href="#home">Back to the roadmap</a></p>`;
  const c = TO[id];
  const p = PH[t.pi];
  const i = ALL.indexOf(t), prev = ALL[i - 1], next = ALL[i + 1];
  const head = `
<div class="thead">
  <div class="crumb"><a href="#home">Roadmap</a> › Phase ${t.pi} · ${esc(p.n)}</div>
  <h1>${esc(t.title)}</h1>
  <div class="tact"><label class="${done[id] ? 'dn' : ''}" id="tdl"><input type="checkbox" id="tdone" data-t="${id}"${done[id] ? ' checked' : ''}> ${done[id] ? 'Completed' : 'Mark as complete'}</label></div>
  ${c ? `<div class="toc"><a href="#s-bg" data-s="s-bg">Background</a><a href="#s-ex" data-s="s-ex">Explanation</a><a href="#s-terms" data-s="s-terms">Key terms</a><a href="#s-lab" data-s="s-lab">Lab</a><a href="#s-res" data-s="s-res">Resources</a><a href="#s-chk" data-s="s-chk">Check yourself</a></div>` : ''}
</div>`;
  const pn = `<div class="pn">${prev ? `<a class="btn" href="#t-${prev.id}">← ${esc(prev.title)}</a>` : '<span></span>'}${next ? `<a class="btn pri" href="#t-${next.id}">${esc(next.title)} →</a>` : ''}</div>`;
  if (!c) return head + `<div class="soon">The explanation for this topic hasn't been written yet.</div>` + pn;
  const block = b => typeof b === 'string' ? `<p>${fmt(b)}</p>`
    : b.h ? `<h3>${esc(b.h)}</h3>`
    : b.ul ? `<ul>${b.ul.map(x => `<li>${fmt(x)}</li>`).join('')}</ul>`
    : b.code ? `<pre><code>${esc(b.code)}</code></pre>` : '';
  return head + `
<section class="tsec" id="s-bg"><h2>Background</h2><p class="bg">${fmt(c.bg)}</p></section>
<section class="tsec ex" id="s-ex"><h2>Explanation</h2>${(c.explain || []).map(block).join('')}</section>
<section class="tsec" id="s-terms"><h2>Key terms <small>${(c.terms || []).length} terms</small></h2><dl class="terms">${(c.terms || []).map(([a, b]) => `<dt>${esc(a)}</dt><dd>${fmt(b)}</dd>`).join('')}</dl></section>
<section class="tsec" id="s-lab"><h2>Hands-on lab</h2>${c.lab ? `<div class="lab"><h3>${esc(c.lab.title)}</h3><span class="cost">Cost: ${esc(c.lab.cost)}</span><ol>${(c.lab.steps || []).map(s => `<li>${fmt(s)}</li>`).join('')}</ol><p class="ver"><strong>How you know it worked:</strong> ${fmt(c.lab.verify)}</p></div>` : ''}</section>
<section class="tsec" id="s-res"><h2>Resources <small>open in a new tab</small></h2><div class="res">${(c.resources || []).map(resCard).join('')}</div></section>
<section class="tsec chk" id="s-chk"><h2>Check yourself <small>try to answer before opening</small></h2>${(c.check || []).map(q => `<details><summary>${fmt(q.q)}</summary><p>${fmt(q.a)}</p></details>`).join('')}</section>` + pn;
}
const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
const resCard = r => `<a href="${safeUrl(r.u)}" target="_blank" rel="noopener noreferrer"><span class="tag">${esc(r.k)}</span>${r.free === false ? '<span class="tag paid">Paid</span>' : '<span class="tag">Free</span>'}<b>${esc(r.t)}</b><small>${esc(host(r.u))}</small></a>`;

// Glossary
function glossary() {
  const terms = [];
  ALL.forEach(t => (TO[t.id]?.terms || []).forEach(([a, b]) => terms.push({a, b, t})));
  terms.sort((x, y) => x.a.localeCompare(y.a, 'en', {sensitivity: 'base'}));
  const groups = {};
  terms.forEach(x => { const L = /[a-z]/i.test(x.a[0]) ? x.a[0].toUpperCase() : '#'; (groups[L] = groups[L] || []).push(x); });
  const rows = Object.keys(groups).sort().map(L => `<div class="letter">${esc(L)}</div><div class="gl">${groups[L].map(x => `<div><b>${esc(x.a)}</b><span>${fmt(x.b)}<small><a href="#t-${x.t.id}">${esc(x.t.title)}</a></small></span></div>`).join('')}</div>`).join('');
  return `<h1>Glossary of terms</h1><p class="sub">${terms.length} terms from every topic, A to Z. Use the search box to find one quickly.</p>${rows}`;
}

// Resource library
let libKind = 'All';
function library() {
  const kinds = ['All', ...new Set(ALL.flatMap(t => (TO[t.id]?.resources || []).map(r => r.k)))];
  return `<h1>Resources and labs</h1><p class="sub">Every resource and lab link from every topic, grouped by phase.</p>
<div class="filt" id="filt">${kinds.map(k => `<button type="button" data-k="${esc(k)}" aria-pressed="${k === libKind}">${esc(k)}</button>`).join('')}</div>
${PH.map((p, pi) => { const rs = p.topics.flatMap(([id]) => (TO[id]?.resources || []).filter(r => libKind === 'All' || r.k === libKind).map(r => ({...r, id}))); const seen = new Set(); const u = rs.filter(r => !seen.has(r.u) && seen.add(r.u)); return u.length ? `<h2 style="margin-top:28px">Phase ${pi} · ${esc(p.n)}</h2><div class="res">${u.map(resCard).join('')}</div>` : ''; }).join('')}`;
}

// Search
function search(q) {
  q = q.trim().toLowerCase();
  if (q.length < 2) { $('qr').innerHTML = ''; return; }
  const hits = [];
  ALL.forEach(t => { if (t.title.toLowerCase().includes(q)) hits.push(`<a href="#t-${t.id}">${esc(t.title)}<small>Topic · Phase ${t.pi}</small></a>`); });
  ALL.forEach(t => (TO[t.id]?.terms || []).forEach(([a]) => { if (a.toLowerCase().includes(q)) hits.push(`<a href="#t-${t.id}">${esc(a)}<small>Term in ${esc(t.title)}</small></a>`); }));
  $('qr').innerHTML = hits.slice(0, 12).join('') || '<small class="sub">No matches</small>';
}

// Router
function route() {
  const v = location.hash.slice(1) || 'home';
  const m = $('main');
  if (v.startsWith('t-')) { m.innerHTML = topic(v.slice(2)); window.scrollTo(0, 0); }
  else if (v === 'glossary') { m.innerHTML = glossary(); window.scrollTo(0, 0); }
  else if (v === 'library') { m.innerHTML = library(); window.scrollTo(0, 0); }
  else {
    if (!$('path')) m.innerHTML = home();
    const el = HOME_SECTIONS.includes(v) ? $(v) : null;
    if (el) el.scrollIntoView(); else window.scrollTo(0, 0);
  }
  closeMenu();
  refresh();
}

// Events
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset && t.dataset.t) {
    setDone(t.dataset.t, t.checked);
    if (t.id === 'tdone') { const l = $('tdl'); l.className = t.checked ? 'dn' : ''; l.lastChild.textContent = t.checked ? ' Completed' : ' Mark as complete'; }
  }
  if (t.id === 'imp') importFile(t);
});
document.addEventListener('click', e => {
  const t = e.target;
  if (t.id === 'exp') exportFile();
  if (t.id === 'impb') $('imp').click();
  if (t.dataset && t.dataset.k) { libKind = t.dataset.k; $('main').innerHTML = library(); }
  const sa = t.closest && t.closest('a[data-s]');
  if (sa) { e.preventDefault(); const el = $(sa.dataset.s); if (el) el.scrollIntoView(); return; }
  const pa = t.closest && t.closest('a[data-p]');
  if (pa) { e.preventDefault(); const el = $('phase-' + pa.dataset.p); if (el) el.scrollIntoView(); }
});
$('q').addEventListener('input', e => search(e.target.value));
$('qr').addEventListener('click', () => { $('q').value = ''; $('qr').innerHTML = ''; });
const closeMenu = () => { $('side').classList.remove('open'); $('menub').setAttribute('aria-expanded', 'false'); };
$('menub').addEventListener('click', () => { const o = $('side').classList.toggle('open'); $('menub').setAttribute('aria-expanded', String(o)); });

const msg = t => { const m = $('msg'); if (!m) return; m.textContent = t; setTimeout(() => { m.textContent = ''; }, 4000); };
function exportFile() {
  const b = new Blob([JSON.stringify({app: 'cloud-security-study-app', saved: new Date().toString(), done}, null, 2)], {type: 'application/json'});
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'study-progress.json'; a.click(); URL.revokeObjectURL(a.href);
  msg('Progress exported');
}
async function importFile(inp) {
  const f = inp.files[0]; if (!f) return;
  try {
    const j = JSON.parse(await f.text());
    if (!j || typeof j.done !== 'object') throw 0;
    done = {}; Object.keys(j.done).forEach(k => { if (byId[k]) done[k] = 1; });
    save(); $('main').innerHTML = home(); refresh(); msg('Progress imported');
  } catch (err) { msg('That file is not a progress export'); }
  inp.value = '';
}

window.addEventListener('hashchange', route);
route();
}
