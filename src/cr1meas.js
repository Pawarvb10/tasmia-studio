/* =====================================================================
   cr1meas.js : customers by person with gender and relation links
                (PRD 03.1 C1–C3) and measurements per customer on four
                gender-wise charts (PRD 05.3 C1–C3)
   ===================================================================== */
const MCH = {wtop: {name: 'Women · Top', g: 'F', src: ['blouse', 'top']}, wbottom: {name: 'Women · Bottom', g: 'F', src: ['bottom']},
  mtop: {name: 'Men · Top', g: 'M', src: ['mens'], lo: 1, hi: 17}, mbottom: {name: 'Men · Bottom', g: 'M', src: ['mens'], lo: 18, hi: 25}};
const mNorm = l => String(l).toLowerCase().replace(/(\d)\/(\d)(th)?/g, '$1/$2').replace(/[^a-z0-9\/\[\]]/g, '').replace('[koti]', '').replace('/round', '');
const _mf = {};
function cr1Fields(k){   // Women Top = Blouse + Kurti charts merged; a measurement both charts share appears once (34 fields)
  if(_mf[k]) return _mf[k];
  const C = MCH[k], seen = new Map();
  C.src.forEach(ch => CHARTS[ch].items.forEach(it => { const [no, label, o] = it; if(C.lo && (no < C.lo || no > C.hi)) return; const key = mNorm(label); if(seen.has(key)){ seen.get(key).also.push([ch, no, o]); return; }
    seen.set(key, {key, label: label.replace(/’/g, "'"), chart: ch, no, item: it, dual: !!o.dual, also: []}); }));
  return (_mf[k] = [...seen.values()]);
}
const chartsFor = c => (c && c.gender === 'M') ? ['mtop', 'mbottom'] : ['wtop', 'wbottom'];
const tplChart = tplId => { const t = tpl(tplId) || {}, men = t.category === 'Men'; const ch = t.charts || []; return men ? (ch.includes('mens') && /trouser/i.test(t.name) ? 'mbottom' : 'mtop') : (ch.includes('blouse') || ch.includes('top') ? 'wtop' : 'wbottom'); };
const measVers = (c, k) => ((c.meas2 || {})[k] || []).slice().sort(by(x => x.at));
const measLast = (c, k) => measVers(c, k).slice(-1)[0];
/* existing article-wise sets (v4 profiles of the person) merged into the four charts by measurement name (PRD 05.3 C3) */
function cr1MergeProfiles(c){
  if(c.meas2Merged) return; c.meas2Merged = true; c.meas2 = c.meas2 || {};
  const self = (c.members || []).find(m => m.relation === 'Self' || m.primary) || (c.members || [])[0];
  coll('profiles').filter(p => p.customerId === c.id && (!p.memberId || !self || p.memberId === self.id)).forEach(p => (p.versions || []).forEach(ver => {
    const byChart = {};
    Object.entries(ver.values || {}).forEach(([mk, val]) => { if(String(val ?? '').trim() === '') return; const m = /^([a-z]+)_(\d+)(L|R)?$/.exec(mk); if(!m) return; const [, ch, no, side] = m;
      Object.keys(MCH).forEach(k => { if(!MCH[k].src.includes(ch)) return; const f = cr1Fields(k).find(f => (f.chart === ch && f.no === +no) || f.also.some(a => a[0] === ch && a[1] === +no)); if(!f) return;
        const tgt = (byChart[k] = byChart[k] || {}); if(side){ const cur = String(tgt[f.key] || ' / ').split(' / '); cur[side === 'L' ? 0 : 1] = String(val); tgt[f.key] = cur.join(' / ').trim(); } else if(!tgt[f.key]) tgt[f.key] = String(val); }); });
    Object.entries(byChart).forEach(([k, values]) => { if(chartsFor(c).includes(k)) (c.meas2[k] = c.meas2[k] || []).push({at: ver.at || p.updated || nowISO(), by: ver.by || '', values, note: 'From ' + (p.label || 'earlier set')}); });
  }));
}
VIEWS.meas2 = {perm: 'customers', title: 'Measurements', parent: 'customers', fn: (arg) => {
  const [cid, k0] = String(arg || '').split('.'), c = cust(cid); if(!c) return '<div class="card">Customer not found.</div>';
  cr1MergeProfiles(c);
  const mine = chartsFor(c), k = mine.includes(k0) ? k0 : (UI.mk && mine.includes(UI.mk) ? UI.mk : mine[0]); UI.mk = k;
  const F = cr1Fields(k), V = measVers(c, k), last = V.slice(-1)[0], prev = V.length > 1 ? V[V.length - 2] : null;
  if(!UI.md || UI.md._k !== cid + k) UI.md = {_k: cid + k, values: clone(last ? last.values : {})};
  const D = UI.md.values, changed = F.filter(f => last && String(D[f.key] ?? '') !== String(last.values[f.key] ?? '')).length;
  const back = UI.jcBack ? `<a href="#jobcard">← Back to the job card</a>` : `<a href="#customer-${c.id}">← ${h(c.name)}</a>`;
  const row = (f, i) => `<div class="m2r"><span class="muted">${i + 1}</span><span>${h(f.label)}${f.dual ? ' <small class="muted">(L / R)</small>' : ''}</span><span class="n muted">${last ? h(last.values[f.key] ?? '—') : '—'}</span>
    <input class="m2in" data-mi="${i}" enterkeyhint="next" aria-label="${h(f.label)}" value="${v(D[f.key])}" onkeydown="m2Key(event,this)" onbeforeinput="if(event.inputType==='deleteContentBackward'){event.preventDefault();m2Move(-1)}" class="${last && String(D[f.key] ?? '') !== String(last.values[f.key] ?? '') ? 'chg' : ''}" onfocus="UI.m2i=${i};m2Pic('${k}',${i});this.select()" oninput="UI.md.values['${f.key}']=this.value;this.classList.toggle('chg',${last ? `this.value!==${h(JSON.stringify(String(last?.values[f.key] ?? '')))}` : 'false'})"></div>`;
  const half = Math.ceil(F.length / 2), hdr = `<div class="m2r m2h"><span>#</span><span>Measurement</span><span class="n">${last ? fmtDs(last.at) : 'Last'}</span><span class="n">Now</span></div>`;
  return `<div class="row ac"><div style="flex:1 1 300px"><div class="muted">${back} / Measurements</div><h1>${h(c.name)} — measurements</h1>
    <div class="sub">Saved per customer, not per article${last ? ` · pre-filled from ${fmtD(last.at)}${last.by ? ' (taken by ' + h(last.by) + ')' : ''} · change only what's different` : ' · first measurement'}</div></div>
    <div class="pills" role="tablist">${Object.keys(MCH).map(x => mine.includes(x) ? `<button role="tab" aria-selected="${x === k}" class="${x === k ? 'on' : ''}" onclick="UI.mk='${x}';go('meas2-${c.id}.${x}')">${MCH[x].name}</button>` : `<button role="tab" disabled title="${c.gender === 'M' ? 'Women\'s' : 'Men\'s'} charts are not used for this customer" style="opacity:.45">${MCH[x].name}</button>`).join('')}</div></div>
  <div class="hint" style="margin:6px 0 10px">${k === 'wtop' ? `Women · Top = Blouse + Kurti charts merged: ${F.length} measurements, those both charts share appear once. ` : k.startsWith('m') ? 'The men\'s chart is split at Ready Waist into Top and Bottom. ' : ''}The full chart is always shown.</div>
  <div class="m2wrap"><section class="card m2pic"><div id="m2pic">${m2PicHTML(k, 0)}</div><div class="row ac" style="gap:6px;margin-top:8px"><button class="sm" onclick="m2Move(-1)">‹ Previous</button><button class="sm pri" onclick="m2Move(1)">Next ›</button></div><div class="muted" style="font-size:12px;margin-top:6px">Return / Enter = next · Delete (Mac) / Backspace = previous · type to replace a value, in the same order. Tap a measurement to see where it is taken.</div></section>
    <section class="card" style="min-width:0"><div class="m2cols"><div>${hdr}${F.slice(0, half).map(row).join('')}</div><div>${hdr}${F.slice(half).map((f, i) => row(f, i + half)).join('')}</div></div>
    <div class="row ac" style="margin-top:12px"><span class="muted" style="font-size:12.5px">${last ? `${changed} changed since ${fmtDs(last.at)} — saving keeps ${fmtDs(last.at)} for comparison` : 'Nothing saved yet'}${prev ? ` · ${V.length} versions` : ''}</span><span class="sp"></span>
    <button class="sm" onclick="m2Move(-1)" aria-label="Previous measurement">‹ Previous</button><button class="sm" onclick="m2Move(1)" aria-label="Next measurement">Next ›</button><select style="width:auto" onchange="UI.md.unitOf=this.value">${opt('in', 'inches')}${opt('cm', 'cm')}</select><button class="pri" onclick="saveMeas2('${c.id}','${k}')">Save measurements</button></div></section></div>`;
}};
function m2PicHTML(k, i){ const f = cr1Fields(k)[i]; if(!f) return ''; let svg = ''; try{ svg = measSVG(f.chart, f.item); }catch(e){ svg = ''; } return `<b style="font-size:13.5px">${i + 1}. ${h(f.label)}</b><div class="m2svg">${svg}</div>`; }
/* CR-2: on-screen Previous / Next move through the fields in the same order as Tab */
/* Return / Enter = next measurement; Delete (Mac) / Backspace = previous (one key, always). Typing replaces the value (it is selected on focus); the forward-delete key clears it. */
function m2Key(e, el){
  if(e.key === 'Enter'){ e.preventDefault(); m2Move(1); }
  else if(e.key === 'Backspace'){ e.preventDefault(); m2Move(-1); }
  else if(e.key === 'Delete'){ e.preventDefault(); el.value = ''; el.dispatchEvent(new Event('input', {bubbles: true})); }
}
function m2Move(d){ const L = [...document.querySelectorAll('.m2in')]; if(!L.length) return; const i = Math.max(0, Math.min(L.length - 1, (UI.m2i ?? -1) + d)); L[i].focus(); L[i].select?.(); L[i].scrollIntoView({block: 'nearest'}); }
function m2Pic(k, i){ const el = document.getElementById('m2pic'); if(el) el.innerHTML = m2PicHTML(k, i); }
function saveMeas2(cid, k){
  const c = cust(cid), last = measLast(c, k), vals = {}; Object.entries(UI.md.values).forEach(([x, y]) => { if(String(y ?? '').trim() !== '') vals[x] = String(y).trim(); });
  if(last && JSON.stringify(vals) === JSON.stringify(last.values)) return toast('No change to save', 'info');
  ((c.meas2 = c.meas2 || {})[k] = c.meas2[k] || []).push({at: nowISO(), by: meName(), values: vals, unit: UI.md.unitOf || 'in'});
  actLog('Measurements saved', `${c.name} · ${MCH[k].name}`); UI.md = null; save();
  if(UI.jcBack){ UI.jcBack = false; go('jobcard'); } else render(); toast('Measurements saved — the earlier set is kept for comparison', 'ok');
}

/* ---------------- customers: one per person, gender, relation link (PRD 03.1 C1–C3) ---------------- */
const SALUT = [['Mrs', 'F'], ['Ms', 'F'], ['Miss', 'F'], ['Mr', 'M'], ['Master', 'M'], ['Dr', '']];
const REL_G = {Wife: 'F', Husband: 'M', Daughter: 'F', Son: 'M', Mother: 'F', Father: 'M', Sister: 'F', Brother: 'M', 'Daughter-in-law': 'F', 'Son-in-law': 'M', 'Mother-in-law': 'F', 'Father-in-law': 'M', Granddaughter: 'F', Grandson: 'M', Niece: 'F', Nephew: 'M'};
const REL_BACK = {Wife: 'Husband', Husband: 'Wife', Daughter: 'Parent', Son: 'Parent', Mother: 'Child', Father: 'Child', Sister: 'Sibling', Brother: 'Sibling', Friend: 'Friend'};
function cr1NewCustomer(after){
  UI.nc = {after: after || ''};
  openModal(`<div class="mbar"><b>New customer</b><span class="sp"></span><button onclick="closeModal()">Cancel</button><button class="pri" onclick="saveNewCustomer()">Save customer</button></div>
  <div class="fgrid"><div><label>Salutation</label><select id="ncSal" onchange="ncGender()">${SALUT.map(([s]) => opt(s, s, 'Mrs')).join('')}</select></div>
  <div style="grid-column:span 2"><label>Full name *</label><input id="ncName" autocomplete="off"></div>
  <div><label>Mobile *</label><input id="ncMob" inputmode="tel" oninput="ncDup()"></div><div><label>Gender</label><select id="ncG">${opt('F', 'Female')}${opt('M', 'Male')}</select></div>
  <div><label>Related to (optional)</label><input id="ncRelQ" placeholder="Search name or mobile" oninput="ncRelSearch(this.value)" autocomplete="off"><input type="hidden" id="ncRelC"><div class="res" id="ncRelRes"></div></div>
  <div><label>Relation</label><select id="ncRel" onchange="ncGender()">${opt('', '—')}${RELATIONS.filter(r => r !== 'Self').map(r => opt(r, r)).join('')}</select></div>
  <div class="full"><label>Address</label><input id="ncAddr" value="Pune"></div></div>
  <div id="ncDupMsg"></div><div class="hint">Gender is filled in from the salutation or the relation (Wife / Husband: choose by hand). It decides which measurement charts are used.</div>`);
  setTimeout(() => document.getElementById('ncName')?.focus(), 30);
}
function ncGender(){ const s = document.getElementById('ncSal').value, r = document.getElementById('ncRel').value, g = REL_G[r] && !['Wife', 'Husband'].includes(r) ? REL_G[r] : (SALUT.find(x => x[0] === s) || [])[1]; if(g) document.getElementById('ncG').value = g; }
function ncDup(){ const m = normMob(document.getElementById('ncMob').value), el = document.getElementById('ncDupMsg'); if(m.length < 10){ el.innerHTML = ''; return; }
  const D = coll('customers').filter(c => normMob(c.phone) === m || normMob(c.phone2) === m);
  el.innerHTML = D.length ? `<div class="flag gold" style="margin-top:8px">Same mobile as <b>${D.map(c => h(c.name)).join(', ')}</b>. You can still save — family members often share a number. <button class="sm" onclick="document.getElementById('ncRelC').value='${D[0].id}';document.getElementById('ncRelQ').value=${h(JSON.stringify(D[0].name))}">Link to ${h(D[0].name)}</button></div>` : ''; }
function ncRelSearch(q){ q = q.trim().toLowerCase(); const box = document.getElementById('ncRelRes'); if(q.length < 2){ box.innerHTML = ''; return; }
  box.innerHTML = coll('customers').filter(c => `${c.name} ${c.phone}`.toLowerCase().includes(q)).slice(0, 6).map(c => `<button class="sm" type="button" onclick="document.getElementById('ncRelC').value='${c.id}';document.getElementById('ncRelQ').value=${h(JSON.stringify(c.name))};document.getElementById('ncRelRes').innerHTML=''">${h(c.name)} · ${h(c.phone)}</button>`).join(' ') || '<span class="muted">No match</span>'; }
function saveNewCustomer(){
  const name = document.getElementById('ncName').value.trim(), mob = document.getElementById('ncMob').value.trim(), gender = document.getElementById('ncG').value, rc = document.getElementById('ncRelC').value, rel = document.getElementById('ncRel').value;
  if(!name || normMob(mob).length < 10) return toast('Enter the name and a 10-digit mobile', 'bad');
  if(rc && !rel) return toast('Choose the relation', 'bad');
  if(coll('customers').some(c => normName(c.name) === normName(name) && normMob(c.phone) === normMob(mob))) return toast('This customer already exists — search for them instead', 'bad');
  const c = {id: uid('c'), name, salutation: document.getElementById('ncSal').value, gender, phone: (normMob(mob).length === 10 && !mob.startsWith('+') ? '+91 ' + normMob(mob).replace(/(\d{5})(\d{5})/, '$1 $2') : mob), phone2: '', email: '', address: document.getElementById('ncAddr').value, notes: '', fitPrefs: '', created: nowISO(), history: [], credits: [], comms: [],
    members: [{id: uid('m'), name, relation: 'Self', gender, dob: '', phone: '', notes: '', primary: true}], meas2: {}, meas2Merged: true};
  if(rc){ c.rel = {cid: rc, relation: rel}; const o = cust(rc); (o.rels = o.rels || []).push({cid: c.id, relation: REL_BACK[rel] || 'Relative'}); }
  coll('customers').push(c); actLog('Customer added', `${name} · ${mob}${rc ? ' · ' + rel + ' of ' + cust(rc).name : ''}`); save(); closeModal();
  toast('Customer saved', 'ok'); if(UI.nc && UI.nc.after === 'jobcard'){ jcSetCustomer(c.id); } else go('customer-' + c.id);
}
if(typeof newCustomer === 'function'){ const _ncV4 = newCustomer; newCustomer = function(){ return CR1() ? cr1NewCustomer() : _ncV4.apply(this, arguments); }; }
/* customer page: gender, relation links and the four-chart measurements on top of the v4 page */
const _custV4 = VIEWS.customer && VIEWS.customer.fn;
if(_custV4) VIEWS.customer.fn = (id) => { const html = _custV4(id); const c = cust(id); if(!CR1() || !c) return html;
  const links = [c.rel ? `${h(c.rel.relation)} of <a href="#customer-${c.rel.cid}">${h(cust(c.rel.cid)?.name || '')}</a>` : '', ...(c.rels || []).map(r => `${h(r.relation)} of <a href="#customer-${r.cid}">${h(cust(r.cid)?.name || '')}</a>`)].filter(Boolean);
  cr1MergeProfiles(c);
  const card = `<div class="card" style="display:flex;gap:16px;flex-wrap:wrap;align-items:center"><span><span class="muted">Gender</span> <b>${c.gender === 'M' ? 'Male' : 'Female'}</b></span>${links.length ? `<span><span class="muted">Family</span> ${links.join(' · ')}</span>` : ''}
    <span class="sp"></span>${chartsFor(c).map(k => `<button class="sm" onclick="go('meas2-${c.id}.${k}')">${MCH[k].name}${measLast(c, k) ? ' · ' + fmtDs(measLast(c, k).at) : ' · none yet'}</button>`).join('')}<button class="sm pri" onclick="UI.jc=null;go('jobcard');setTimeout(()=>jcSetCustomer('${c.id}'),0)">+ New job card</button></div>`;
  let x = html; const a = x.indexOf('<div class="card"><div class="row ac"><h3 style="margin:0">Measurements — per member'), b = x.indexOf('<div class="card"><h3>Alteration history');
  if(a > 0 && b > a) x = x.slice(0, a) + x.slice(b);   // article-wise sets are merged into the four charts above (PRD 05.3 C3)
  x = x.replace(`onclick="addMember('${c.id}')">+ Add family member`, `onclick="cr1NewRelative('${c.id}')">+ Add family member (own customer record)`);
  const k = x.indexOf('<div class="card'); return k < 0 ? x + card : x.slice(0, k) + card + x.slice(k); };
function cr1NewRelative(cid){ const o = cust(cid); cr1NewCustomer(); setTimeout(() => { document.getElementById('ncRelC').value = cid; document.getElementById('ncRelQ').value = o.name; document.getElementById('ncMob').value = normMob(o.phone); ncDup(); }, 40); }
