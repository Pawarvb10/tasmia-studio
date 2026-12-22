/* =====================================================================
   cr1fix.js : CR-1 review fixes (22-12-2026). The job card page, its
               printed job card and the alerts follow CR-1: no material
               prep, production plan, masters, packing or location moves;
               measurements come from the customer's four charts.
               PRDs 04.2 C6–C8, 05.3 C3, 07.2 C3, 11.3 C1
   ===================================================================== */
function cr1GarmentTabs(){
  if(!CR1()) return;
  for(let i = GTABS.length - 1; i >= 0; i--) if(['prep', 'plan', 'materials'].includes(GTABS[i][0])) GTABS.splice(i, 1);
  GTABS.forEach(t => { if(t[0] === 'fabric') t[1] = 'Fabric'; if(t[0] === 'qc') t[1] = 'QC & delivery'; if(t[0] === 'design') t[1] = 'Design'; });
}
const _migrateCr1 = migrate;
migrate = function(){ _migrateCr1(); cr1GarmentTabs(); };

/* status trail without production steps: job card → in work → QC → delivered */
const _trailV4 = trail;
trail = function(g, compact){
  if(!CR1()) return _trailV4(g, compact);
  const ph = gPhase(g), steps = [['Job card', true], ['In work', true], ['QC passed', ['packed', 'delivered'].includes(ph)], ['Delivered', ph === 'delivered']];
  return `<div class="row ac" style="gap:6px;flex-wrap:wrap">${steps.map(([l, done], i) => `${i ? '<span class="muted">→</span>' : ''}<span class="chip ${done ? 'c-ok' : ph === 'rework' && l === 'QC passed' ? 'c-bad' : 'c-mut'}">${ph === 'rework' && l === 'QC passed' ? 'Rework' : l}</span>`).join('')}</div>`;
};
/* overview: the job card's own details, editable (PRD 04.2 C3–C5) */
const _gOverviewV4 = gOverview;
gOverview = function(g, o, c, t, x, av){
  if(!CR1()) return _gOverviewV4.apply(this, arguments);
  if(UI.gtab === 'fabric') return gFabric(g);   // the Fabric and Instructions tabs are drawn through gOverview (ui_file4)
  if(UI.gtab === 'instr') return gInstr(g);
  const T = orderTotals(o), ed = gEditable() && isLive(g), kv = (k, val) => `<div><div class="muted" style="font-size:12.5px">${k}</div><div style="font-weight:600">${val}</div></div>`, rw = openRw(g);
  const items = (g.charges || []).map(ch => ch.desc).filter(Boolean);
  return `<div class="card"><div class="row ac"><h3 style="margin:0">Job card</h3><span class="sp"></span>${phaseChip(g)}${ed ? `<button class="sm" onclick="editJobCard('${g.id}')">✎ Edit job card</button>` : ''}${ed && can('prices') ? `<button class="sm" onclick="UI.ch=null;openChargesModal('${g.id}')">Work items</button>` : ''}</div>
  <div class="fgrid" style="margin-top:10px;row-gap:14px">${kv('Bill', `<a href="#order-${o.id}">${h(o.no)}</a>`)}${kv('Customer', h(c.name || '') + ' · ' + h(c.phone || ''))}${kv('Article · pieces', `${h(tplShort(g.tplId))} × ${gq(g)}`)}${kv('Priority', g.urgent ? '<span class="chip c-bad">Urgent</span>' : 'Normal')}
    ${kv('Client delivery', fmtD(g.deliveryDate))}${kv('Internal date', fmtD(intDate(g)))}${kv('Fabric', {customer: 'Customer supplied', studio: 'Studio provides', mixed: 'Mixed'}[g.fabricSource] || '—')}${kv('Belongings taken', h(g.belongText || '—'))}
    ${kv('Work items', h(items.join(', ') || '—'))}${kv('Design', g.design?.approvedV ? '<span class="chip c-ok">Customer approved</span>' : (g.design?.versions || []).length ? '<span class="chip c-warn">Not approved yet</span>' : 'No design files')}
    ${rw ? kv('Rework', `<span class="danger">${h(rw.reason)} · closes ${fmtD(rw.due)}</span>`) : ''}${can('prices') ? kv('Bill balance', `<span style="color:${T.bal > 0.5 ? 'var(--bad)' : 'inherit'}">${inr(Math.max(0, T.bal))}</span>`) : ''}</div></div>`;
};
function editJobCard(gid){
  const g = gar(gid);
  openModal(`<div class="mbar"><b>Edit job card ${h(g.no)}</b><span class="sp"></span><button onclick="closeModal()">Cancel</button><button class="pri" onclick="saveJobCardEdit('${gid}')">Save</button></div>
  <div class="fgrid"><div><label>Pieces</label><input id="ejQ" type="number" min="1" value="${v(gq(g))}"></div><div><label>Client delivery date</label><input id="ejD" type="date" value="${v(g.deliveryDate)}"></div>
    <div><label>Fabric</label><select id="ejF">${opt('customer', 'Customer supplied', g.fabricSource)}${opt('studio', 'Studio provides', g.fabricSource)}${opt('mixed', 'Mixed', g.fabricSource)}</select></div><div><label class="chk" style="margin-top:26px"><input id="ejU" type="checkbox" ${g.urgent ? 'checked' : ''}> Urgent</label></div>
    <div class="full"><label>Belongings taken</label><input id="ejB" value="${v(g.belongText)}"></div><div class="full"><label>Instructions for this article</label><input id="ejI" value="${v(g.instructions)}"></div></div>
  <div class="hint">Changing pieces updates the units on its work items. If the bill is already generated, the bill page then asks to update it (the old TD number is cancelled and the next one issued).</div>`);
}
function saveJobCardEdit(gid){
  const g = gar(gid), o = ord(g.orderId), before = clone(g), q = Math.max(1, num(document.getElementById('ejQ').value)), d = document.getElementById('ejD').value;
  if(!d) return toast('Enter the delivery date', 'bad');
  g.qty = q; (g.charges || []).forEach(ch => ch.qty = q); g.title = tplShort(g.tplId) + (q > 1 ? ' × ' + q : ''); g.deliveryDate = d; g.promised = d; g.urgent = document.getElementById('ejU').checked;
  g.fabricSource = document.getElementById('ejF').value; (g.fabrics || []).forEach(f => f.source = g.fabricSource); g.belongText = document.getElementById('ejB').value.trim(); g.instructions = document.getElementById('ejI').value.trim();
  const A = activeG(o); o.deliveryDate = A.map(x => x.deliveryDate).sort().slice(-1)[0]; o.urgent = A.every(x => x.urgent);
  gLog(g, 'Job card edited', before); actLog('Job card edited', g.no); save(); closeModal(); render(); toast('Job card saved', 'ok');
}
/* measurements tab: the customer's chart for this article (PRD 05.3 C3) */
const _gMeasV4 = gMeas;
gMeas = function(g, o, c, t){
  if(!CR1()) return _gMeasV4.apply(this, arguments);
  const k = tplChart(g.tplId); cr1MergeProfiles(c); const L = measLast(c, k), F = cr1Fields(k), filled = L ? F.filter(f => L.values[f.key]) : [];
  return `<div class="card"><div class="row ac"><h3 style="margin:0">${h(MCH[k].name)} — ${h(c.name || '')}</h3><span class="sp"></span><span class="muted" style="font-size:12.5px">${L ? 'Taken ' + fmtD(L.at) + (L.by ? ' by ' + h(L.by) : '') : 'Not taken yet'}</span><button class="sm pri" onclick="go('meas2-${c.id}.${k}')">${L ? 'Update' : 'Take'} measurements</button></div>
  ${filled.length ? `<table class="stack" style="margin-top:8px"><thead><tr><th>#</th><th>Measurement</th><th class="n">${h(L.unit === 'cm' ? 'cm' : 'inches')}</th></tr></thead><tbody>${filled.map(f => `<tr><td>${F.indexOf(f) + 1}</td><td>${h(f.label)}</td><td class="n"><b>${h(L.values[f.key])}</b></td></tr>`).join('')}</tbody></table>` : '<div class="empty" style="margin-top:8px">No measurements on this chart yet.</div>'}
  <div class="hint">Measurements belong to the customer, not to one article; every job card for ${h(c.name || 'this customer')} uses the latest set.</div></div>`;
};
/* QC tab: pass / reject per article (PRD 07.2 C1) */
const _gQCV4 = gQC;
gQC = function(g){
  if(!CR1()) return _gQCV4.apply(this, arguments);
  const ph = gPhase(g), rw = openRw(g), live = isLive(g);
  return `<div class="card"><div class="row ac"><h3 style="margin:0">QC</h3><span class="sp"></span>${phaseChip(g)}${live && can('qc') && ph !== 'packed' ? `<button class="sm pri" onclick="cr1QcPass('${g.id}')">✓ Pass</button><button class="sm" onclick="cr1QcReject('${g.id}')">✗ Reject</button>` : ''}${live && ph === 'packed' ? `<a class="btn sm pri" href="#order-${g.orderId}">Mark delivered on the bill</a>` : ''}</div>
  <div class="muted" style="margin-top:6px">Internal date ${fmtD(intDate(g))} · client date ${fmtD(g.deliveryDate)}${rw ? ` · <b class="danger">rework: ${h(rw.reason)}, closes ${fmtD(rw.due)}</b>` : ''}${g.delivery?.delivered ? ` · delivered ${fmtD(g.delivery.delivered.at)}` : ''}</div>
  <table class="stack" style="margin-top:8px"><thead><tr><th>When</th><th>Result</th><th>By</th><th>Notes</th></tr></thead><tbody>${(g.qc || []).slice().reverse().map(q => `<tr><td>${fmtDT(q.at)}</td><td>${q.result === 'pass' ? '<span class="chip c-ok">Passed</span>' : '<span class="chip c-bad">Rejected</span>'}</td><td>${h(q.by || '')}</td><td>${h(q.notes || '')}</td></tr>`).join('') || '<tr><td colspan="4" class="empty">Not checked yet.</td></tr>'}</tbody></table></div>`;
};
/* printed job card for the workroom: no prices, measurements from the customer's chart */
const _jobCardPDFV4 = jobCardPDF, _measSheetPDFV4 = typeof measSheetPDF === 'function' ? measSheetPDF : null;
jobCardPDF = async function(gid){
  if(!CR1()) return _jobCardPDFV4(gid);
  const g = gar(gid), o = ord(g.orderId), c = cust(g.customerId) || {}, doc = new PDFDoc(), k = tplChart(g.tplId); cr1MergeProfiles(c); const L = measLast(c, k);
  await pdfHeader(doc, 'JOB CARD', [g.no, tplShort(g.tplId), `Internal date ${fmtD(intDate(g))}`, `Client delivery ${fmtD(g.deliveryDate)}`]);
  doc.kv([['Customer', c.name || ''], ['Bill', o.no], ['Article', `${tplShort(g.tplId)} x ${gq(g)}`], ['Priority', g.urgent ? 'URGENT' : 'Normal'], ['Fabric', {customer: 'Customer supplied', studio: 'Studio provides', mixed: 'Mixed'}[g.fabricSource] || '-'], ['Belongings', g.belongText || '-']], 2);
  doc.h2('Work items'); doc.table([{t: '#', w: 0.4}, {t: 'Work item', w: 3}, {t: 'Units', w: 0.8, align: 'right'}], (g.charges || []).map((ch, i) => [String(i + 1), ch.desc, String(ch.qty)]), {size: 10});
  const ins = [o.instructions, g.instructions].filter(Boolean).join(' · '); if(ins){ doc.h2('Instructions'); doc.para(ins, 10); }
  doc.para('Design: ' + (g.design?.approvedV ? `version ${g.design.approvedV} approved by the customer` : (g.design?.versions || []).length ? 'NOT yet approved' : 'no design files'), 10, g.design?.approvedV ? '#222222' : '#b3261e', !g.design?.approvedV);
  doc.h2(`Measurements · ${MCH[k].name}${L ? ' · taken ' + fmtD(L.at) : ''}`);
  const F = cr1Fields(k), half = Math.ceil(F.length / 2), R = [];
  for(let i = 0; i < half; i++){ const a = F[i], b = F[i + half]; R.push([String(i + 1), a.label, L?.values[a.key] || '____', b ? String(i + half + 1) : '', b ? b.label : '', b ? (L?.values[b.key] || '____') : '']); }
  doc.table([{t: 'No', w: 0.4}, {t: 'Measurement', w: 2.3}, {t: L?.unit === 'cm' ? 'cm' : 'inches', w: 0.8}, {t: 'No', w: 0.4}, {t: 'Measurement', w: 2.3}, {t: L?.unit === 'cm' ? 'cm' : 'inches', w: 0.8}], R, {size: 9});
  doc.y += 16; doc.text(doc.M, doc.y, 'QC:  Pass / Reject  ·  Checked by ______________  ·  Date ________', 9.5, false, '#444444');
  await openPDF(doc, `jobcard-${g.no}.pdf`);
};
if(_measSheetPDFV4) measSheetPDF = function(gid){ return CR1() ? jobCardPDF(gid) : _measSheetPDFV4(gid); };
const _pdfMenuV4 = pdfMenu;
pdfMenu = function(g){ if(!CR1()) return _pdfMenuV4(g);
  return `<select style="width:auto" onchange="const v=this.value;this.value='';if(v)window[v]('${g.id}')"><option value="">⬇ Print / PDF…</option><option value="jobCardPDF">Job card with measurements</option><option value="artisanPDF">Artisan sheet (approved design)</option></select>`; };
/* alerts: only those that still apply without allocation, masters, material prep and packing (PRD 11.3 C1) */
const CR1_ALERT_OFF = ['due:', 'leave:', 'noappr:', 'noworker:', 'overdue:', 'overload:', 'overrun:', 'risk:', 'stitchlate:', 'unassigned:', 'short:'];
const _allAlertsV4 = allAlerts;
allAlerts = function(){
  const A = _allAlertsV4(); if(!CR1()) return A;
  return A.filter(a => !CR1_ALERT_OFF.some(p => a.key.startsWith(p)) || (a.key.startsWith('due:') && a.cat === 'payment')).map(a => {
    if((a.key.startsWith('late:') || a.key.startsWith('soon:')) && a.gid){ const g = gar(a.gid), c = cust(g.customerId) || {}; a.detail = `${g.no} ${tplShort(g.tplId)} (${c.name || '—'}) ${a.key.startsWith('late:') ? 'was due' : 'is due'} ${fmtD(g.deliveryDate)} · now: ${PHASES[gPhase(g)][0]}.`; }
    return a; });
};
/* one payment across relatives' bills too (PRD 09.1 / CR1.24): linked family members' open bills are listed after the payer's own */
const famOf = c => [c.rel?.cid, ...(c.rels || []).map(r => r.cid)].filter((x, i, A) => x && A.indexOf(x) === i && cust(x));
const famRel = (c, rid) => c.rel?.cid === rid ? (REL_BACK[c.rel.relation] || 'Relative') : ((c.rels || []).find(r => r.cid === rid)?.relation || 'Relative');
const _receivePaymentV4 = receivePayment;
receivePayment = function(cid, oid){
  const r = _receivePaymentV4.apply(this, arguments); if(!CR1() || !cid) return r;
  const c = cust(cid), rows = famOf(c).flatMap(rid => custAccount(rid).bills.filter(x => x.t.bal > 0.5).map(x => ({x, rc: cust(rid)})));
  const anchor = [...document.querySelectorAll('#modal tr')].find(tr => /Applied to bills/.test(tr.textContent));
  if(rows.length && anchor){ anchor.insertAdjacentHTML('beforebegin', `<tr><td colspan="5" class="muted" style="font-size:12.5px;padding-top:10px"><b>Family bills</b> — paid by ${h(c.name)} for</td></tr>` + rows.map(({x, rc}) => `<tr><td><b>${h(x.o.no)}</b><div class="muted" style="font-size:11.5px">${h(rc.name)} (${h(famRel(c, rc.id))}) · ${h(billJob(activeG(x.o)))}</div></td><td>${fmtDs(x.o.created)}</td><td class="n">${inr(x.t.total)}</td><td class="n">${inr(x.t.bal)}</td><td><input class="rpAlloc" data-o="${x.o.id}" data-max="${x.t.bal}" type="number" step="any" style="text-align:right" oninput="rpTotals()" aria-label="Apply to ${h(x.o.no)}"></td></tr>`).join('')); splitPayment(); }
  return r;
};
const _savePaymentV4 = savePayment;
savePayment = async function(cid){
  const c = cust(cid), before = new Set(coll('orders').flatMap(o => (o.payments || []).map(p => p.id)));
  await _savePaymentV4(cid);
  if(!CR1()) return; let n = 0;
  coll('orders').forEach(o => { if(o.customerId === cid) return; (o.payments || []).forEach(p => { if(!before.has(p.id)){ p.paidBy = c.name; p.note = [p.note, 'Paid by ' + c.name].filter(Boolean).join(' · '); n++; } }); });
  if(n){ save(); render(); }
};
/* Today: urgent articles due today stand out (CR1.27) */
const _agenda4Cr1 = agenda4;
agenda4 = function(){ const A = _agenda4Cr1(); if(!CR1()) return A;
  const U = cr1Live().filter(g => g.urgent && gPhase(g) !== 'packed' && (intDate(g) <= todayISO() || g.deliveryDate <= dateAdd(todayISO(), 1)));
  if(U.length) A.unshift(['URGENT', `${U.length} urgent article${U.length > 1 ? 's' : ''} need work today`, U.slice(0, 4).map(g => g.no).join(' · '), 'Urgent', 'c-bad', 'planners']);
  return A; };
(function(){ const s = document.createElement('style'); s.textContent = '.thumb{position:relative}'; document.head.appendChild(s); })();
