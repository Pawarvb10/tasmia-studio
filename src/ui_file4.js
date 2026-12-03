/* =====================================================================
   ui_file4.js : garment file — key details on top, fabric per part and
                 physical location, instructions in 10 categories (job
                 cards only), material prep checklist, measurement record
                 with before / after comparison, blank forms, bundle labels
   ===================================================================== */
GTABS.splice(1, 0, ['fabric', 'Fabric & location'], ['instr', 'Instructions'], ['prep', 'Material prep']);
const FAB_SRC = [['customer', "Customer's"], ['studio', "Tasmia's"], ['bought', 'Bought for this order']];
const _gOverviewV3 = gOverview, _gMeasV3 = gMeas;

gOverview = function(g, o, c, t, x, av){
  if(UI.gtab === 'fabric') return gFabric(g);
  if(UI.gtab === 'instr') return gInstr(g);
  if(UI.gtab === 'prep') return gPrep(g);
  return gKey(g, o, c) + `<details class="card"><summary><b>Milestones, progress & current step</b></summary><div style="margin-top:10px">${_gOverviewV3(g, o, c, t, x, av)}</div></details>`;
};

function gKey(g, o, c){
  const m = worker(masterOf(g)), ct = worker(cutterOf(g)), moves = g.dateMoves || [], crit = instrList(g).filter(x => x[2]), bel = belOpenFor(o.id), T = can('prices') ? orderTotals(o) : null, mp = matPending(g), op = outPendingFor(g.id);
  const kv = (l, val) => `<div><span class="muted" style="font-size:12px">${l}</span><div style="font-weight:600">${val}</div></div>`;
  return `<div class="card"><div class="row ac"><h3 style="margin:0">Key details</h3><span class="sp"></span>${phaseChip(g)}</div>
  <div class="kgrid">
    ${kv('Bill', `<a href="#order-${o.id}">${h(o.no)}</a> · ${BOOKS[bookOf(o)] || ''}`)}
    ${kv('Customer', `${h(c.name || '')} · ${h(c.phone || '')}`)}
    ${kv('For', memChip(g.customerId, g.memberId))}
    ${kv('Article · qty', `${h(tpl(g.tplId)?.name?.split(' (')[0] || '')} × ${g.qty}`)}
    ${kv('Delivery', `${fmtD(g.deliveryDate)}${promisedOf(g) !== g.deliveryDate ? ` <span class="chip c-warn">promised ${fmtD(promisedOf(g))}</span>` : ''}`)}
    ${kv('Allocation date', fmtD(allocDateOf(g)))}
    ${kv('Cutting master', h(ct?.name || '—'))}
    ${kv('Stitching master', h(m?.name || '—'))}
    ${kv('Where it is now', `<select style="width:auto;padding:4px 8px" onchange="setLoc('${g.id}',this.value)" ${gEditable() ? '' : 'disabled'}>${LOCS().map(l => opt(l, l, g.location)).join('')}</select>`)}
    ${kv('Fabric', (g.fabrics || []).map(f => `${h(f.part)}: <span class="chip ${f.source === 'customer' ? 'c-info' : f.source === 'bought' ? 'c-warn' : 'c-mut'}">${(FAB_SRC.find(s => s[0] === f.source) || [])[1] || ''}</span>`).join('<br>') || '—')}
    ${T ? kv('Bill balance', T.bal > 0.5 ? `<span style="color:var(--bad)">${inr(T.bal)}</span>` : 'Paid') : ''}
    ${kv('Package', g.packing ? `${h(g.packing.packageNo)} · ${h(g.packing.location)}` : '—')}
  </div>
  ${crit.length ? `<div class="flag" style="margin-top:10px"><b>Critical:</b> ${crit.map(([l, t]) => `${h(l)} — ${h(t)}`).join(' · ')}</div>` : ''}
  ${mp.length && gPhase(g) === 'allocate' ? `<div class="flag gold" style="margin-top:8px">${mp.length} material${mp.length > 1 ? 's' : ''} not in the bundle yet: ${mp.map(x => h(x.name)).join(', ')}. <a href="javascript:UI.gtab='prep';render()">Material prep →</a></div>` : ''}
  ${op.length ? `<div class="flag info" style="margin-top:8px">At ${h(vendor(op[0].sl.vendorId)?.name || 'vendor')} on slip ${h(op[0].sl.slipNo)} — ${op.reduce((a, x) => a + x.pending, 0)} pending.</div>` : ''}
  ${bel.length ? `<div class="flag info" style="margin-top:8px">${bel.length} customer item${bel.length > 1 ? 's' : ''} held with this bill: ${bel.map(b => h(b.item)).join(', ')} — return at delivery.</div>` : ''}
  ${moves.length ? `<div class="hint">Delivery date changes: ${moves.map(d => `${fmtDs(d.from)} → ${fmtDs(d.to)} (${h(d.reason)}, ${h(d.by)})`).join(' · ')}</div>` : ''}
  </div>`;
}
function setLoc(gid, loc, quiet){ const g = gar(gid); if(g.location === loc) return; (g.locLog = g.locLog || []).push({at: nowISO(), by: meName(), from: g.location || '', to: loc}); g.location = loc; gLog(g, 'Moved to ' + loc); save(); if(!quiet) toast('Location updated', 'ok'); }

/* ---------------- fabric per part & location ---------------- */
function gFabric(g){
  const ed = gEditable(), L = g.fabrics || (g.fabrics = []);
  return `<div class="card"><div class="row ac"><h3 style="margin:0">Fabric for each part</h3><span class="sp"></span>${ed ? `<button class="sm" onclick="addFabric('${g.id}')">+ Add part</button>` : ''}</div>
  <div class="hint" style="margin-top:2px">Record whose fabric each part uses — the customer's, Tasmia's stock, or bought for this order.</div>
  <table class="ed" style="margin-top:8px"><thead><tr><th>Part</th><th>Fabric from</th><th>Colour / description</th><th>Qty</th><th>Condition on receipt</th><th></th></tr></thead><tbody>
  ${L.map((f, i) => `<tr><td><input value="${v(f.part)}" onchange="setFab('${g.id}',${i},'part',this.value)" ${ed ? '' : 'disabled'}></td><td><select onchange="setFab('${g.id}',${i},'source',this.value)" ${ed ? '' : 'disabled'}>${FAB_SRC.map(([k, l]) => opt(k, l, f.source)).join('')}</select></td><td><input value="${v(f.colour)}" onchange="setFab('${g.id}',${i},'colour',this.value)" ${ed ? '' : 'disabled'}></td><td><input value="${v(f.qty)}" placeholder="e.g. 1.2 m" onchange="setFab('${g.id}',${i},'qty',this.value)" style="width:90px" ${ed ? '' : 'disabled'}></td><td><input value="${v(f.condition)}" onchange="setFab('${g.id}',${i},'condition',this.value)" ${ed ? '' : 'disabled'}></td><td>${ed ? `<button class="sm ghost" onclick="rmFab('${g.id}',${i})">✕</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="6" class="muted">No fabric recorded.</td></tr>'}</tbody></table></div>
  <div class="card"><div class="row ac"><h3 style="margin:0">Current location</h3><span class="sp"></span><select style="width:auto" onchange="setLoc('${g.id}',this.value);render()" ${ed ? '' : 'disabled'}>${LOCS().map(l => opt(l, l, g.location)).join('')}</select></div>
  <table class="stack" style="margin-top:8px"><thead><tr><th>When</th><th>From</th><th>To</th><th>By</th></tr></thead><tbody>${(g.locLog || []).slice().reverse().map(x => `<tr><td>${fmtDT(x.at)}</td><td>${h(x.from)}</td><td><b>${h(x.to)}</b></td><td>${h(x.by)}</td></tr>`).join('') || `<tr><td colspan="4" class="muted">At ${h(g.location || '—')} since booking.</td></tr>`}</tbody></table></div>`;
}
function addFabric(gid){ const g = gar(gid); (g.fabrics = g.fabrics || []).push({id: uid('fb'), part: '', source: 'customer', colour: '', qty: '', condition: ''}); save(); render(); }
function setFab(gid, i, k, val){ const g = gar(gid), before = clone(g); g.fabrics[i][k] = val; gLog(g, 'Fabric details changed', before); save(); }
function rmFab(gid, i){ const g = gar(gid); g.fabrics.splice(i, 1); save(); render(); }

/* ---------------- instructions ---------------- */
function gInstr(g){
  const ed = gEditable(), I = g.instr || (g.instr = {}), C = g.instrCrit || (g.instrCrit = {}), o = ord(g.orderId);
  return `<div class="card"><div class="row ac"><h3 style="margin:0">Instructions</h3><span class="sp"></span><button class="sm" onclick="jobCardPDF('${g.id}')">⬇ Job card</button></div>
  <div class="hint" style="margin-top:2px">These print on job cards and measurement sheets for the team — never on the customer's bill. Tick <b>Critical</b> to show it in red on top of the garment file and job card.</div>
  ${o.billNote ? `<div class="note" style="margin-top:8px">On the customer's bill: ${h(o.billNote)}</div>` : ''}
  <div class="igrid">${INSTR.map(([k, l]) => `<div><div class="row ac"><label style="margin:0">${l}</label><span class="sp"></span><label class="inline" style="font-size:12px"><input type="checkbox" ${C[k] ? 'checked' : ''} ${ed ? '' : 'disabled'} onchange="setInstr('${g.id}','${k}',null,this.checked)"> Critical</label></div><textarea rows="2" ${ed ? '' : 'disabled'} onchange="setInstr('${g.id}','${k}',this.value)">${h(I[k] || '')}</textarea></div>`).join('')}</div></div>`;
}
function setInstr(gid, k, val, crit){ const g = gar(gid), before = clone(g); g.instr = g.instr || {}; g.instrCrit = g.instrCrit || {}; if(val !== null) g.instr[k] = val; if(crit !== undefined) g.instrCrit[k] = crit; gLog(g, 'Instructions updated', before); save(); if(crit !== undefined) render(); }

/* ---------------- material prep ---------------- */
function gPrep(g){
  const ed = can('production') || can('inventory'), M = g.mats || (g.mats = []), pend = matPending(g), soon = allocDateOf(g) <= dateAdd(todayISO(), 2);
  return `<div class="card"><div class="row ac"><h3 style="margin:0">Material prep checklist</h3><span class="sp"></span>${ed ? `<button class="sm" onclick="addMat('${g.id}')">+ Material</button>` : ''}<button class="sm" onclick="bundleLabelsPDF(['${g.id}'])">⬇ Bundle label</button></div>
  <div class="hint" style="margin-top:2px">Required → swatch given / to buy → received → added to the bundle. The bundle goes to the master on the allocation date (${fmtD(allocDateOf(g))}).</div>
  ${pend.length && soon && gPhase(g) === 'allocate' ? `<div class="flag" style="margin-top:8px"><b>Allocation ${allocDateOf(g) < todayISO() ? 'overdue' : 'in 2 days'}:</b> ${pend.length} item${pend.length > 1 ? 's' : ''} still missing from the bundle.</div>` : ''}
  <table class="ed" style="margin-top:8px"><thead><tr><th>Material</th><th>Supplied by</th><th class="n">Qty</th><th>Status</th><th>Note</th></tr></thead><tbody>
  ${M.map((m, i) => `<tr class="${m.status === 'bundled' ? 'dim' : ''}"><td><b>${h(m.name)}</b><div class="muted" style="font-size:11.5px">${h(m.category || '')}</div></td><td>${m.source === 'customer' ? 'Customer' : 'Studio'}</td><td class="n">${h(m.qty || '')} ${h(m.unit || '')}</td><td><select ${ed ? '' : 'disabled'} onchange="setMat('${g.id}',${i},'status',this.value)">${MAT_ST.map(([k, l]) => opt(k, l, m.status)).join('')}</select></td><td><input value="${v(m.note)}" ${ed ? '' : 'disabled'} onchange="setMat('${g.id}',${i},'note',this.value)"></td></tr>`).join('') || '<tr><td colspan="5" class="muted">No materials listed for this article.</td></tr>'}</tbody></table>
  ${ed && pend.length ? `<button class="sm" style="margin-top:8px" onclick="bundleAll('${g.id}')">✓ Mark everything as in the bundle</button>` : ''}</div>`;
}
function setMat(gid, i, k, val){ const g = gar(gid); g.mats[i][k] = val; if(k === 'status') g.mats[i].at = nowISO(); gLog(g, k === 'status' ? `${g.mats[i].name}: ${(MAT_ST.find(x => x[0] === val) || [])[1]}` : 'Material note'); save(); if(k === 'status') render(); }
function bundleAll(gid){ const g = gar(gid); g.mats.forEach(m => { m.status = 'bundled'; m.at = nowISO(); }); gLog(g, 'All materials added to the bundle'); save(); render(); }
function addMat(gid){ prompt2('Add material', [{k: 'name', label: 'Material', required: true}, {k: 'category', label: 'Type', type: 'select', options: MAT_CATS}, {k: 'qty', label: 'Qty'}, {k: 'unit', label: 'Unit', value: 'pc'}, {k: 'source', label: 'Supplied by', type: 'select', options: [['studio', 'Studio'], ['customer', 'Customer']]}], x => { const g = gar(gid); (g.mats = g.mats || []).push({id: uid('mt'), ...x, status: x.source === 'customer' ? 'received' : 'required'}); save(); render(); }, 'Add'); }
async function bundleLabelsPDF(gids){
  const doc = new PDFDoc(); await pdfHeader(doc, 'BUNDLE LABELS', [`${gids.length} bundle${gids.length > 1 ? 's' : ''}`, fmtDT(nowISO())]);
  gids.map(gar).filter(Boolean).forEach(g => { const o = ord(g.orderId), c = cust(g.customerId), crit = instrList(g).filter(x => x[2]);
    doc.need(150); doc.rect(doc.M, doc.y, doc.W - 2 * doc.M, 3, '#7a1f3d'); doc.y += 8;
    doc.para(`${g.no}  ·  ${g.title}  x${g.qty}`, 14, '#000000', true);
    doc.kv([['Customer', `${c?.name || ''} (${memLabel(g.customerId, g.memberId) || 'Self'})`], ['Bill', o.no], ['Cutting master', worker(cutterOf(g))?.name || '-'], ['Stitching master', worker(masterOf(g))?.name || '-'], ['Allocation', fmtD(allocDateOf(g))], ['Delivery', fmtD(g.deliveryDate)]], 3);
    doc.para('In bundle: ' + ((g.mats || []).map(m => `${m.status === 'bundled' ? '[x]' : '[ ]'} ${m.name}`).join('   ') || '-'), 9.5);
    (g.fabrics || []).length && doc.para('Fabric: ' + g.fabrics.map(f => `${f.part} - ${(FAB_SRC.find(s => s[0] === f.source) || [])[1]}${f.colour ? ' ' + f.colour : ''}`).join('; '), 9.5);
    crit.forEach(([l, t]) => doc.para(`CRITICAL ${l.toUpperCase()}: ${t}`, 10, '#b3261e', true)); doc.y += 10; });
  await openPDF(doc, `bundle-labels-${todayISO()}.pdf`);
}

/* ---------------- measurement record & comparison ---------------- */
gMeas = function(g, o, c, t, x, av){
  const P = prof(g.profileId), V = P ? P.versions : [], cur = V[V.length - 1], tmpl = tpl(g.tplId);
  const cmpI = UI.mcmp ?? Math.max(0, V.length - 2), base = V[cmpI];
  const lab = measLabels(tmpl || {}), keys = base && cur && base !== cur ? [...new Set([...Object.keys(base.values || {}), ...Object.keys(cur.values || {})])] : [];
  const diffs = keys.map(k => [lab[k] || k, (base.values || {})[k], (cur.values || {})[k]]).filter(([, a, b]) => String(a ?? '') !== String(b ?? ''));
  return `<div class="card"><div class="row ac"><h3 style="margin:0">Measurement record</h3><span class="sp"></span><button class="sm" onclick="blankFormPDF('${g.tplId}')">⬇ Blank form</button>${P ? `<button class="sm" onclick="profilePDF('${P.id}')">⬇ This set</button>` : ''}</div>
  ${cur ? `<div class="kgrid" style="margin-top:8px"><div><span class="muted" style="font-size:12px">Taken on</span><div><b>${fmtDT(cur.at)}</b></div></div><div><span class="muted" style="font-size:12px">Taken by</span><div><b>${h(cur.by || '—')}</b></div></div><div><span class="muted" style="font-size:12px">Set</span><div><b>${h(P.label)} · version ${V.length}</b></div></div><div><span class="muted" style="font-size:12px">Note</span><div>${h(cur.note || '')}</div></div></div>` : '<div class="muted" style="margin-top:6px">No saved measurement set linked to this garment.</div>'}
  ${V.length > 1 ? `<div class="row ac" style="margin-top:12px;gap:8px"><b>Compare with</b><select style="width:auto" onchange="UI.mcmp=+this.value;render()">${V.slice(0, -1).map((z, i) => opt(i, `v${i + 1} · ${fmtD(z.at)} · ${z.by || ''}`, cmpI)).join('')}</select></div>
    ${diffs.length ? `<table class="stack" style="margin-top:8px;max-width:620px"><thead><tr><th>Measurement</th><th class="n">Before (v${cmpI + 1})</th><th class="n">Now (v${V.length})</th><th class="n">Change</th></tr></thead><tbody>${diffs.map(([n, a, b]) => { const d = num(b) - num(a); return `<tr><td>${h(n)}</td><td class="n">${h(a ?? '—')}</td><td class="n"><b>${h(b ?? '—')}</b></td><td class="n" style="color:${d > 0 ? 'var(--ok)' : d < 0 ? 'var(--bad)' : ''}">${a !== undefined && a !== '' && b !== undefined && b !== '' ? (d > 0 ? '+' : '') + r2(d) : ''}</td></tr>`; }).join('')}</tbody></table>` : '<div class="muted" style="margin-top:6px">No differences between these versions.</div>'}` : V.length ? '<div class="hint">Only one version so far — a comparison appears after the next change.</div>' : ''}
  </div>` + _gMeasV3(g, o, c, t, x, av);
};
function measLabels(t){ const L = {};
  (t.charts || []).forEach(ch => (CHARTS[ch]?.items || []).forEach(([no, label, o]) => { if(o && o.dual){ const n = dualNames(label); L[mKey(ch, no, 'L')] = `${no}. ${label} — ${n[0]}`; L[mKey(ch, no, 'R')] = `${no}. ${label} — ${n[1]}`; } else L[mKey(ch, no)] = `${no}. ${label}`; }));
  (t.fields || []).forEach(f => L[f.k] = f.label); return L; }
async function blankFormPDF(tplId){
  const t = tpl(tplId), doc = new PDFDoc();
  await pdfHeader(doc, 'MEASUREMENT FORM', [t.name, 'Blank form']);
  doc.kv([['Customer', ''], ['Mobile', ''], ['Bill no.', ''], ['For (member)', ''], ['Date', ''], ['Taken by', '']], 3);
  measTables(doc, t, {}, {}, 'in');
  doc.h2('Customer liking / style'); doc.table([{t: ' ', w: 1}], [['\n\n\n']]);
  await openPDF(doc, `blank-form-${slug(t.name.split(' (')[0])}.pdf`);
}
function blankFormsMenu(){ return `<select style="width:auto" onchange="if(this.value)blankFormPDF(this.value);this.value=''"><option value="">⬇ Blank measurement form…</option>${coll('templates').filter(t => (t.meas || []).length).map(t => opt(t.id, t.name.split(' (')[0])).join('')}</select>`; }

/* ---------------- job card with instructions by category ---------------- */
async function jobCardPDF(gid){
  const g = gar(gid), o = ord(g.orderId), c = cust(g.customerId) || {}, t = tpl(g.tplId), doc = new PDFDoc();
  await pdfHeader(doc, 'JOB CARD', [g.no, t.name, `Delivery ${fmtD(g.deliveryDate)}`, `Allocation ${fmtD(allocDateOf(g))}`]);
  doc.kv([['Customer', c.name], ['For', memLabel(g.customerId, g.memberId) || '-'], ['Garment', `${g.title}  x${g.qty}`], ['Urgent', (g.urgent || o.urgent) ? 'YES - URGENT' : 'No'], ['Cutting master', worker(cutterOf(g))?.name || '-'], ['Stitching master', worker(masterOf(g))?.name || '-'], ['Location', g.location || '-'], ['Package', g.packing?.packageNo || '-'], ['Bill', o.no]], 3);
  const crit = instrList(g).filter(x => x[2]); if(crit.length){ doc.need(30); doc.rect(doc.M, doc.y, doc.W - 2 * doc.M, 4, '#b3261e'); doc.y += 6; crit.forEach(([l, tx]) => doc.para(`CRITICAL - ${l.toUpperCase()}: ${tx}`, 10.5, '#b3261e', true)); }
  doc.para('Customer liking: ' + (g.style || '-'), 10);
  const I = instrList(g).filter(x => !x[2]); if(I.length || o.instructions){ doc.h2('Instructions'); doc.table([{t: 'Category', w: 1.2}, {t: 'Instruction', w: 4}], [...I.map(([l, tx]) => [l, tx]), ...(o.instructions ? [['Order (internal)', o.instructions]] : [])], {size: 9.5}); }
  if((g.fabrics || []).length){ doc.h2('Fabric'); doc.table([{t: 'Part', w: 1.5}, {t: 'From', w: 1.2}, {t: 'Colour / description', w: 2}, {t: 'Qty', w: 0.8}], g.fabrics.map(f => [f.part, (FAB_SRC.find(s => s[0] === f.source) || [])[1] || '', f.colour || '', f.qty || '']), {size: 9.5}); }
  doc.h2('Work steps');
  doc.table([{t: '#', w: 0.4}, {t: 'Work', w: 1.8}, {t: 'Piece / section', w: 2.2}, {t: 'Done by', w: 1.6}, {t: 'Status', w: 1}, {t: 'Sign', w: 1}],
    orderedSteps(g).filter(s => s.status !== 'skipped').map((s, i) => [String(i + 1), stg(s).name + (s.round > 1 ? ` (round ${s.round})` : ''), s.label + (s.rework ? ' - ' + s.rework : ''), isOut(s) ? (vendor(s.vendorId)?.name || 'outside') : (worker(s.workerId)?.name || ''), s.status === 'done' ? 'Done' : '', '']), {size: 9.5});
  if((g.mats || []).length){ doc.h2('Bundle'); doc.table([{t: 'Material', w: 3}, {t: 'Supplied by', w: 1.2}, {t: 'Qty', w: 1}, {t: 'Status', w: 1.2}], g.mats.map(m => [m.name, m.source === 'customer' ? 'Customer' : 'Studio', `${m.qty || ''} ${m.unit || ''}`, (MAT_ST.find(x => x[0] === m.status) || [])[1] || '']), {size: 9.5}); }
  doc.h2('Measurements'); measTables(doc, t, g.meas, g.specs, g.unit);
  await openPDF(doc, `jobcard-${g.no.replace(/\//g, '-')}.pdf`);
}
