// Outcapped log-my-day draft view for Claude's Visualizer.
// Loaded from https://cdn.jsdelivr.net/gh/Outcapped/claude-widgets@<tag>/log-my-day.js
// The page sets window.LMD_DATA (the day's draft); this file draws it. No data lives here.
(function () {
const CSS = ".tr-row{display:grid;grid-template-columns:22px 172px minmax(0,1fr) 46px;gap:8px 10px;align-items:center;padding:10px 0;border-top:0.5px solid var(--border)}\n.tr-row input[type=time]{width:80px;height:30px;font-size:13px;padding:0 4px}\n.tr-row input.tr-desc{height:30px;font-size:14px;width:100%}\n.tr-sub{grid-column:3/5;display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:-2px}\n.tr-sub select.tr-pick{height:28px;font-size:12px;max-width:260px}\n.tr-sub input.tr-proj{height:28px;font-size:12px;width:220px;max-width:100%}\n.tr-bad{border-color:var(--border-danger)!important}\n.tr-res{flex-basis:100%;display:flex;flex-direction:column;border:0.5px solid var(--border);border-radius:var(--radius);max-width:420px}\n.tr-res button{border:none;border-radius:0;text-align:left;font-size:12px;height:auto;padding:6px 10px;justify-content:flex-start}\n.tr-res span{font-size:12px;color:var(--text-muted);padding:6px 10px}\n.tr-ev{font-size:12px;color:var(--text-secondary)}\n.tr-b{font-size:11px;padding:2px 8px;border-radius:var(--radius);white-space:nowrap}\n.tr-High{background:var(--bg-success);color:var(--text-success)}.tr-Medium{background:var(--bg-neutral);color:var(--text-secondary)}\n.tr-Pattern,.tr-Check,.tr-Placeholder{background:var(--bg-warning);color:var(--text-warning)}\n.tr-Added{background:var(--bg-accent);color:var(--text-accent)}\n.tr-dur{font-size:13px;color:var(--text-secondary);text-align:right}\n.tr-off input.tr-desc{color:var(--text-muted)}\n.tr-locked{display:flex;justify-content:space-between;font-size:13px;color:var(--text-muted);padding:8px 0;border-top:0.5px solid var(--border)}";
const MARKUP = "<h2 class=\"sr-only\">Draft Toggl entries for one day, with a checkbox, times, description and project for each, and a button to log the ticked ones.</h2>\n<div style=\"display:flex;justify-content:space-between;align-items:baseline;gap:12px;padding:0.5rem 0 0.75rem;font-size:13px;color:var(--text-secondary)\">\n<span id=\"tr-head\"></span><span id=\"tr-tot\"></span>\n</div>\n<div id=\"tr-rows\"></div>\n<div style=\"padding:10px 0;border-top:0.5px solid var(--border)\"><button type=\"button\" id=\"tr-add\"><i class=\"ti ti-plus\" aria-hidden=\"true\" style=\"vertical-align:-2px\"></i> Add entry</button></div>\n<div style=\"display:flex;justify-content:space-between;align-items:center;gap:12px;padding:1rem 0;border-top:0.5px solid var(--border)\">\n<span id=\"tr-err\" style=\"font-size:13px;color:var(--text-danger)\"></span>\n<button type=\"button\" id=\"tr-go\">Log approved entries \u2197</button>\n</div>";
function render(DATA) {
if (window.LMD_RENDERED) return;
window.LMD_RENDERED = true;
if (!Array.isArray(DATA.projects)) DATA.projects = Object.entries(DATA.projects).flatMap(([c, ps]) => ps.map(([id, n]) => ({id, name: c + ' › ' + n})));
const root = document.getElementById('lmd') || document.body.appendChild(document.createElement('div'));
const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
root.innerHTML = MARKUP;
const TICKED = {High:true, Medium:true, Pattern:false, Placeholder:false, Check:false};
const m = t => { const [a,b] = t.split(':').map(Number); return a*60+b; };
const fmt = n => { const h = Math.floor(n/60), r = n%60; return (h ? h+'h' : '') + (r ? r+'m' : '') || '0m'; };
const pbyName = n => DATA.projects.find(p => p.name.toLowerCase() === String(n).trim().toLowerCase());
const pname = id => (DATA.projects.find(p => String(p.id) === String(id)) || {name:'No project'}).name;
const el = (tag, props, kids) => { const e = document.createElement(tag); Object.assign(e, props || {}); (kids || []).forEach(k => e.append(k)); return e; };

document.getElementById('tr-head').textContent = DATA.dateLabel + ' · ' + DATA.tzLabel + ' · tick what to log, edit anything';
const box = document.getElementById('tr-rows');
const rows = [];

(DATA.locked || []).forEach(l => {
  box.append(el('div', {className:'tr-locked'}, [el('span', {textContent: l.start + ' to ' + l.end + '  ' + l.desc}), el('span', {textContent:'Already in Toggl'})]));
});

function addRow(d) {
  const cb = el('input', {type:'checkbox', checked: d.label === 'Added' || !!TICKED[d.label]});
  cb.setAttribute('aria-label', 'Log this entry');
  const s = el('input', {type:'time', value:d.start, step: (DATA.step||1)*60});
  const e = el('input', {type:'time', value:d.end, step: (DATA.step||1)*60});
  const desc = el('input', {className:'tr-desc', value:d.desc, placeholder:'What did you work on?'});
  desc.setAttribute('aria-label', 'Description');
  const likely = [...new Set([d.projectId, ...(d.choices || []), ...(DATA.common || [])].filter(x => x != null && DATA.projects.some(p => String(p.id) === String(x))).map(String))].slice(0, 5);
  const pick = el('select', {className:'tr-pick'});
  pick.setAttribute('aria-label', 'Project');
  likely.forEach(id => pick.append(el('option', {value:id, textContent:pname(id), selected: id === String(d.projectId)})));
  pick.append(el('option', {value:'__search', textContent:'Search all projects…', selected: !likely.length}));
  const sel = el('input', {className:'tr-proj', placeholder:'Type a client or project'});
  sel.setAttribute('aria-label', 'Search all projects');
  const res = el('div', {className:'tr-res'});
  const hideSearch = () => { sel.style.display = 'none'; res.style.display = 'none'; };
  const choose = id => {
    let o = [...pick.options].find(x => x.value === String(id));
    if (!o) { o = el('option', {value:String(id), textContent:pname(id)}); pick.insertBefore(o, pick.lastChild); }
    pick.value = String(id); pick.dataset.last = pick.value; hideSearch(); upd();
  };
  const search = () => {
    const words = sel.value.toLowerCase().split(/\s+/).filter(Boolean);
    res.replaceChildren();
    if (!words.length) { res.append(el('span', {textContent:'Type part of a client or project name'})); return; }
    const hits = DATA.projects.filter(p => words.every(w => p.name.toLowerCase().includes(w))).slice(0, 8);
    if (!hits.length) { res.append(el('span', {textContent:'No project matches that'})); return; }
    hits.forEach(p => { const b = el('button', {type:'button', textContent:p.name}); b.addEventListener('click', () => choose(p.id)); res.append(b); });
  };
  sel.addEventListener('input', search);
  sel.addEventListener('keydown', ev => { if (ev.key === 'Enter') { const b = res.querySelector('button'); if (b) { ev.preventDefault(); b.click(); } } if (ev.key === 'Escape') { if (pick.dataset.last) pick.value = pick.dataset.last; hideSearch(); upd(); } });
  pick.dataset.last = likely.length ? pick.value : '';
  if (likely.length) hideSearch(); else search();
  pick.addEventListener('change', () => {
    if (pick.value === '__search') { sel.style.display = ''; res.style.display = ''; sel.value = ''; search(); sel.focus(); }
    else { pick.dataset.last = pick.value; hideSearch(); }
  });
  const dur = el('span', {className:'tr-dur'});
  const sub = el('div', {className:'tr-sub'}, [el('span', {className:'tr-b tr-'+d.label, textContent:d.label}), pick, el('span', {className:'tr-ev', textContent:d.evidence}), sel, res]);
  const row = el('div', {className:'tr-row'}, [cb, el('span', {}, [s, ' to ', e]), desc, dur, sub]);
  box.append(row);
  const r = {d, row, cb, s, e, desc, sel, dur, pid: () => pick.value === '__search' ? '' : pick.value};
  rows.push(r);
  [cb, s, e, desc, pick, sel].forEach(i => { i.addEventListener('input', upd); i.addEventListener('change', upd); });
  return r;
}
DATA.entries.forEach(addRow);

const hm = n => String(Math.floor(n/60)).padStart(2,'0') + ':' + String(n%60).padStart(2,'0');
let added = 0;
document.getElementById('tr-add').addEventListener('click', () => {
  const last = Math.max(0, ...rows.map(r => m(r.e.value || '0:0')), ...(DATA.locked || []).map(l => m(l.end)).filter(Number.isFinite));
  const start = Math.min(last, 23*60+30), end = Math.min(start + 30, 23*60+59);
  const pid = rows.length ? rows[rows.length-1].pid() : (DATA.projects[0] || {}).id;
  const r = addRow({id:'add'+(++added), start:hm(start), end:hm(end), desc:'', projectId:pid || null, label:'Added', evidence:'Added by you'});
  upd();
  r.desc.focus();
});

function upd() {
  let tot = 0, n = 0;
  rows.forEach(r => {
    const len = m(r.e.value) - m(r.s.value);
    r.dur.textContent = len > 0 ? fmt(len) : '-';
    r.row.classList.toggle('tr-off', !r.cb.checked);
    r.sel.classList.toggle('tr-bad', r.sel.style.display !== 'none' && r.cb.checked && !r.pid() && r.sel.value.trim() !== '');
    if (r.cb.checked && len > 0) { tot += len; n++; }
  });
  document.getElementById('tr-tot').textContent = n + ' ticked · ' + fmt(tot);
  document.getElementById('tr-err').textContent = '';
}

const line = (s, e, desc, pid) => s + ' to ' + e + ' | ' + desc + ' | project ' + pid + ' ' + pname(pid);

document.getElementById('tr-go').addEventListener('click', () => {
  const err = document.getElementById('tr-err');
  const on = rows.filter(r => r.cb.checked);
  if (!on.length) { err.textContent = 'Tick at least one entry first'; return; }
  for (const r of on) {
    const t = r.desc.value.trim();
    if (m(r.e.value) <= m(r.s.value)) { err.textContent = 'Each ticked entry needs an end after its start'; return; }
    if (!t || t.startsWith('[Placeholder]')) { err.textContent = 'Each ticked entry needs a description'; return; }
    if (!r.pid()) { err.textContent = 'Pick a project from the list for each ticked entry'; return; }
  }
  const spans = on.map(r => [m(r.s.value), m(r.e.value)]).concat((DATA.locked || []).map(l => [m(l.start), m(l.end)])).sort((a,b) => a[0]-b[0]);
  for (let i = 1; i < spans.length; i++) if (spans[i][0] < spans[i-1][1]) { err.textContent = 'Two entries overlap. Adjust the times first'; return; }

  const approved = on.map(r => '- ' + line(r.s.value, r.e.value, r.desc.value.trim(), r.pid()));
  const changes = [];
  rows.forEach(r => {
    const d = r.d, t = r.desc.value.trim();
    if (d.label === 'Added') { if (r.cb.checked) changes.push('- added: ' + line(r.s.value, r.e.value, t, r.pid())); return; }
    if (!r.cb.checked) { changes.push('- declined: ' + line(d.start, d.end, d.desc, d.projectId) + ' | ' + d.label); return; }
    const was = line(d.start, d.end, d.desc, d.projectId), now = line(r.s.value, r.e.value, t, r.pid());
    if (d.label === 'Placeholder') changes.push('- filled: placeholder ' + d.start + ' to ' + d.end + ' -> ' + now);
    else if (was !== now) changes.push('- edited: ' + d.label + ' | ' + was + ' -> ' + now);
    else if (!TICKED[d.label]) changes.push('- accepted: ' + d.label + ' | ' + now);
  });
  sendPrompt('Approved. Log these to Toggl for ' + DATA.date + ' (' + DATA.tz + '):\n' + approved.join('\n') +
    '\n\nChanges from the draft (for skill memory only, not for Toggl):\n' + (changes.length ? changes.join('\n') : '- none'));
});
upd();
}
window.LMD = { render };
if (window.LMD_DATA) render(window.LMD_DATA);
})();
