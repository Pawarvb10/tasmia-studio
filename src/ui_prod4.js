/* =====================================================================
   ui_prod4.js : master register (cutting / stitching / karigars),
                 submission → QC → rework → packing, outside work with
                 outward / inward slips and partial receiving, vendor
                 registers, lining book
   ===================================================================== */
const PROD_STEPS = s => !isOut(s) && !['trial', 'qc'].includes(s.stageId) && s.status !== 'skipped';
const openRework = g => { const r = lastOf(g.rework || []); return r && !r.done ? r : null; };

/* ---------------- master register ---------------- */
VIEWS.masters = {perm: 'workers', title: 'Master register', fn: () => {
  syncWorkLog();
  const tab = UI.mtab || 'stitching', ws = weekStart(todayISO()), W = coll('workers').filter(w => w.active !== false && wKind(w) === tab);
  const L = liveG();
  const forW = w => tab === 'cutting' ? L.filter(g => cutterOf(g) === w.id && g.steps.some(s => s.stageId === 'cut' && s.status !== 'done' && s.status !== 'skipped')) : tab === 'stitching' ? L.filter(g => masterOf(g) === w.id && ['production', 'rework', 'submitted'].includes(gPhase(g))) : L.filter(g => g.steps.some(s => s.workerId === w.id && s.status !== 'done' && s.status !== 'skipped' && !isOut(s)));
  return `<div class="row ac"><div><h1>Master register</h1><div class="sub">Who has which garment, what came back, and the work done this week. Cutting masters are kept separate from stitching masters and karigars.</div></div><span class="sp"></span>${can('allocate') ? `<button class="pri" onclick="UI.ptab='blouse';go('planners')">Allocate work →</button>` : ''}</div>
  <div class="tabs" style="margin-bottom:10px">${[['cutting', 'Cutting masters'], ['stitching', 'Stitching masters'], ['karigar', 'Karigars (embroidery / handwork)'], ['finishing', 'Finishing & pressing']].map(([k, l]) => `<button class="${tab === k ? 'on' : ''}" onclick="UI.mtab='${k}';render()">${l}</button>`).join('')}</div>
  ${W.map(w => { const G = forW(w), wk = workOf(w.id, ws, dateAdd(ws, 6)), open = UI.mopen === w.id || (UI.mopen === undefined && W[0] === w);
    return `<div class="card acc ${open ? 'open' : ''}"><div class="row ac click" onclick="UI.mopen=${open ? 'null' : `'${w.id}'`};render()"><b style="font-size:16px">${open ? '▾' : '▸'} ${h(w.name)}</b><span class="muted">${h(w.phone || '')}</span><span class="sp"></span>
      <span class="chip c-info">${G.length} with ${tab === 'stitching' ? 'master' : 'them'}</span>${tab === 'stitching' ? `<span class="chip c-warn">${G.filter(g => gPhase(g) === 'submitted').length} submitted</span><span class="chip ${G.some(g => gPhase(g) === 'rework') ? 'c-bad' : 'c-mut'}">${G.filter(g => gPhase(g) === 'rework').length} rework</span>` : ''}<span class="chip c-ok">${wk.length} done this week · ${sum(wk, x => num(x.qty))} pcs</span></div>
    ${open ? `<table class="stack" style="margin-top:10px"><thead><tr><th>Garment</th><th>Customer</th><th>Allocated</th><th>Due back</th><th>Delivery</th><th>Now</th><th></th></tr></thead><tbody>
      ${G.sort(by(g => allocDateOf(g))).map(g => { const rw = openRework(g), due = rw ? rw.due : dateAdd(g.deliveryDate, -2);
        return `<tr><td><a href="#garment-${g.id}"><b>${h(g.no)}</b></a> ${h(g.title)}<div class="muted" style="font-size:12px">qty ${g.qty}${rw ? ' · <b style="color:var(--bad)">rework: ' + h(rw.reason) + '</b>' : ''}</div></td><td>${h(cust(g.customerId)?.name || '')}</td><td>${fmtDs(allocDateOf(g))}</td><td class="${due < todayISO() ? 'bad' : ''}">${fmtDs(due)}</td><td>${fmtDs(g.deliveryDate)}</td><td>${phaseChip(g)}</td>
        <td style="white-space:nowrap">${tab === 'cutting' ? `<button class="sm pri" onclick="cutDone('${g.id}')">Cutting done</button>` : tab === 'stitching' ? (['production', 'rework'].includes(gPhase(g)) ? `<button class="sm pri" onclick="submitWork('${g.id}')">Received back</button>` : '<span class="muted" style="font-size:12px">waiting for QC</span>') : `<button class="sm pri" onclick="karigarDone('${g.id}','${w.id}')">Work done</button>`}</td></tr>`; }).join('') || '<tr><td colspan="7" class="empty">Nothing with this person right now.</td></tr>'}</tbody></table>
      ${wk.length ? `<div class="hint">This week: ${wk.map(x => `${h(x.no)} ${h(workName(x.work))} ×${x.qty}`).join(' · ')} — wages ${inr(sum(wk, x => x.amount))}. <a href="#wagerep">Weekly report →</a></div>` : ''}` : ''}</div>`; }).join('') || '<div class="card empty">No active people of this type. Add them in Salaries & wages → Salary master.</div>'}`;
}};
function cutDone(gid){ const g = gar(gid); g.steps.filter(s => s.stageId === 'cut' && s.status !== 'done' && s.status !== 'skipped').forEach(s => { s.status = 'done'; s.doneAt = nowISO(); s.workerId = s.workerId || cutterOf(g); }); gLog(g, 'Cutting done'); syncWorkLog(); save(); render(); toast(`${g.no}: cutting done`, 'ok'); }
function karigarDone(gid, wid){ const g = gar(gid); g.steps.filter(s => s.workerId === wid && s.status !== 'done' && s.status !== 'skipped' && !isOut(s)).forEach(s => { s.status = 'done'; s.doneAt = nowISO(); }); gLog(g, `${worker(wid)?.name} finished their work`); syncWorkLog(); save(); render(); toast('Marked done — wages added to this week', 'ok'); }
function submitWork(gid){
  const g = gar(gid), rw = openRework(g);
  prompt2(`${g.no} received back from ${worker(masterOf(g))?.name || 'master'}`, [{k: 'qty', label: 'Pieces received', type: 'number', value: gq(g)}, {k: 'condition', label: 'Condition', type: 'select', options: ['Good', 'Needs checking', 'Damaged']}, {k: 'note', label: 'Note', full: true, value: rw ? 'Rework: ' + rw.reason : ''}], x => {
    (g.submissions = g.submissions || []).push({id: uid('sb'), at: nowISO(), masterId: masterOf(g), qty: num(x.qty), condition: x.condition, note: x.note, by: meName(), rework: !!rw});
    setLoc(gid, 'QC table', 1); gLog(g, `Received back from master (${x.qty} pcs)`); save(); render(); toast(`${g.no} is on the QC table`, 'ok');
  }, 'Received');
}

/* ---------------- QC → rework → packing → ready ---------------- */
VIEWS.qc = {perm: 'qc', title: 'QC & packing', fn: () => {
  const L = liveG(), by4 = ph => L.filter(g => gPhase(g) === ph), sub = by4('submitted'), rw = by4('rework'), tp = by4('topack'), pk = by4('packed').sort(by(g => g.deliveryDate));
  const row = (g, act) => `<tr><td><a href="#garment-${g.id}"><b>${h(g.no)}</b></a> ${h(g.title)}<div class="muted" style="font-size:12px">${h(cust(g.customerId)?.name || '')} · qty ${g.qty}</div></td><td>${h(worker(masterOf(g))?.name || '—')}</td><td>${fmtDs(g.deliveryDate)}${g.deliveryDate < todayISO() ? ' <span class="chip c-bad">late</span>' : ''}</td><td>${act}</td></tr>`;
  const tbl = (t, L2, extra, act, empty) => `<div class="card"><div class="row ac"><h3 style="margin:0">${t}</h3><span class="chip c-mut">${L2.length}</span></div>${extra || ''}<table class="stack" style="margin-top:8px"><thead><tr><th>Garment</th><th>Master</th><th>Delivery</th><th></th></tr></thead><tbody>${L2.map(g => row(g, act(g))).join('') || `<tr><td colspan="4" class="empty">${empty}</td></tr>`}</tbody></table></div>`;
  return `<div class="row ac"><div><h1>QC & packing</h1><div class="sub">Received from master → QC → passed: pack with a package number and shelf, or failed: back to the master with a new deadline → QC again.</div></div></div>
  <div class="kpis">${kpi('QC due', sub.length, sub.length ? 'warn' : 'ok')}${kpi('In rework', rw.length, rw.length ? 'bad' : 'ok')}${kpi('To pack', tp.length)}${kpi('Ready for delivery', pk.length, 'ok')}</div>
  ${tbl('1. QC due — received from master', sub, '', g => `<button class="sm pri" onclick="qcPass('${g.id}')">✓ Pass</button> <button class="sm" onclick="qcFail('${g.id}')">✗ Fail</button>`, 'Nothing waiting for QC.')}
  ${tbl('2. Rework — back with the master', rw, '', g => { const r = openRework(g); return `<span class="${r.due < todayISO() ? 'bad' : ''}">due ${fmtDs(r.due)}</span> · ${h(r.reason)} <button class="sm" onclick="submitWork('${g.id}')">Received back</button>`; }, 'No rework.')}
  ${tbl('3. QC passed — pack', tp, '', g => `<button class="sm pri" onclick="packG('${g.id}')">📦 Pack</button>`, 'Nothing to pack.')}
  ${tbl('4. Ready — packed', pk, '', g => `${h(g.packing.packageNo)} · ${h(g.packing.location)} ${can('qc') ? `<button class="sm" onclick="deliveryStep('${g.id}','delivered')">Hand over</button>` : ''}`, 'Nothing packed.')}`;
}};
function qcPass(gid){
  const g = gar(gid);
  prompt2(`QC passed · ${g.no}`, [{k: 'notes', label: 'Notes', full: true}], x => {
    const before = clone(g); (g.qc = g.qc || []).push({id: uid('q'), at: nowISO(), by: meName(), result: 'pass', checks: {}, notes: x.notes});
    g.steps.filter(s => PROD_STEPS(s) && s.status !== 'done').forEach(s => { s.status = 'done'; s.doneAt = nowISO(); s.workerId = s.workerId || masterOf(g); });
    g.steps.filter(s => s.stageId === 'qc' && s.status !== 'done').forEach(s => { s.status = 'done'; s.doneAt = nowISO(); });
    const rw = openRework(g); if(rw){ rw.done = true; rw.doneAt = nowISO(); }
    gLog(g, 'QC passed', before); syncWorkLog(); save(); render(); toast(`${g.no} passed — pack it next`, 'ok');
  }, 'Pass');
}
function qcFail(gid){
  const g = gar(gid), W = coll('workers').filter(w => w.active !== false && ['stitching', 'karigar', 'finishing'].includes(wKind(w)));
  prompt2(`QC failed · ${g.no}`, [{k: 'reason', label: 'What needs correcting', required: true, full: true}, {k: 'masterId', label: 'Send back to', type: 'select', options: W.map(w => [w.id, w.name]), value: masterOf(g)}, {k: 'due', label: 'New deadline', type: 'date', value: dateAdd(todayISO(), 2)}], x => {
    if(!x.reason.trim()) return toast('Say what needs correcting', 'bad');
    const before = clone(g); (g.qc = g.qc || []).push({id: uid('q'), at: nowISO(), by: meName(), result: 'fail', checks: {}, notes: x.reason});
    (g.rework = g.rework || []).push({id: uid('rw'), at: nowISO(), by: meName(), masterId: x.masterId, reason: x.reason, due: x.due, done: false});
    if(x.masterId !== masterOf(g)) setMaster(g, x.masterId);
    setLoc(gid, 'With master', 1); gLog(g, `QC failed — back to ${worker(x.masterId)?.name} by ${fmtDs(x.due)}: ${x.reason}`, before); save(); render(); toast('Sent back for rework', 'ok');
  }, 'Send back');
}
function packG(gid){
  const g = gar(gid), n = 'P-' + String(num(DB.counters.pkg) || 101).padStart(4, '0');
  prompt2(`Pack ${g.no}`, [{k: 'packageNo', label: 'Package number', value: n, required: true}, {k: 'location', label: 'Kept at', type: 'select', options: LOCS().filter(l => !['Delivered', 'Outside (vendor)', 'With master'].includes(l)), value: 'Ready shelf A'}, {k: 'pressed', label: 'Steam pressed', type: 'select', options: [['yes', 'Yes'], ['no', 'No']]}, {k: 'tagged', label: 'Bill no. tag attached', type: 'select', options: [['yes', 'Yes'], ['no', 'No']]}, {k: 'note', label: 'Note', full: true}], x => {
    if(x.packageNo === n) DB.counters.pkg = (num(DB.counters.pkg) || 101) + 1; const before = clone(g); g.packing = {at: nowISO(), by: meName(), packageNo: x.packageNo, location: x.location, checks: {pressed: x.pressed === 'yes', tagged: x.tagged === 'yes'}, note: x.note};
    g.delivery = g.delivery || {}; if(x.pressed === 'yes') g.delivery.pressed = g.delivery.pressed || {at: nowISO(), by: meName()}; g.delivery.packed = {at: nowISO(), by: meName()};
    setLoc(gid, x.location, 1); gLog(g, `Packed as ${x.packageNo} · ${x.location}`, before); save(); render(); toast(`${g.no} is ready — ${x.packageNo} on ${x.location}`, 'ok');
  }, 'Pack');
}

/* ---------------- outside work ---------------- */
const SVC = id => stage(id).name;
function svcVendor(svc){ return (ST().serviceVendors || {})[svc] || ''; }
function svcRate(vid, svc){ return num((vendor(vid)?.rates || {})[svc]); }
VIEWS.outside = {perm: 'vendors', title: 'Outside work', fn: () => {
  const tab = UI.otab || 'send', toSend = outToSend(), lines = outLines(), pend = lines.filter(x => x.pending > 0), V = coll('vendors').filter(v => v.active !== false);
  UI.osel = UI.osel || new Set();
  const head = `<div class="row ac"><div><h1>Outside work</h1><div class="sub">Dyeing, fall & picco, outside embroidery and other services — outward slip when it goes, inward when it comes back (part returns allowed).</div></div><span class="sp"></span><button onclick="svcDefaults()">Default vendors & rates</button></div>
  <div class="kpis">${kpi('Ready to send', toSend.length)}${kpi('Pieces at vendors', sum(pend, x => x.pending), pend.length ? 'warn' : 'ok')}${kpi('Overdue', pend.filter(x => x.sl.expected < todayISO()).length, pend.some(x => x.sl.expected < todayISO()) ? 'bad' : 'ok')}${kpi('Open slips', OUTS().filter(sl => sl.items.some(i => num(i.qty) > num(i.recv))).length)}</div>
  <div class="tabs" style="margin-bottom:10px">${[['send', 'To send'], ['at', 'At vendors'], ['slips', 'All slips'], ['reg', 'Vendor registers']].map(([k, l]) => `<button class="${tab === k ? 'on' : ''}" onclick="UI.otab='${k}';render()">${l}</button>`).join('')}</div>`;
  if(tab === 'send'){ const groups = [...new Set(toSend.map(x => x.s.stageId))];
    return head + (groups.map(svc => { const L = toSend.filter(x => x.s.stageId === svc), dv = svcVendor(svc);
      return `<div class="card"><div class="row ac"><h3 style="margin:0">${h(SVC(svc))}</h3><span class="muted">default vendor: <b>${h(vendor(dv)?.name || 'not set')}</b>${dv && svcRate(dv, svc) ? ` · ${inr(svcRate(dv, svc))} per piece` : ''}</span><span class="sp"></span><button class="sm pri" onclick="newSlip('${svc}')">Make outward slip (${L.filter(x => UI.osel.has(x.s.id)).length || 'select'})</button></div>
      <table class="stack" style="margin-top:8px"><thead><tr><th style="width:30px"><input type="checkbox" onchange="${L.map(x => `UI.osel[this.checked?'add':'delete']('${x.s.id}')`).join(';')};render()"></th><th>Garment</th><th>Customer</th><th class="n">Qty</th><th>Delivery</th></tr></thead><tbody>
      ${L.map(({g, s}) => `<tr><td><input type="checkbox" ${UI.osel.has(s.id) ? 'checked' : ''} onchange="UI.osel[this.checked?'add':'delete']('${s.id}');render()"></td><td><a href="#garment-${g.id}"><b>${h(g.no)}</b></a> ${h(g.title)}${s.label ? `<div class="muted" style="font-size:12px">${h(s.label)}</div>` : ''}</td><td>${h(cust(g.customerId)?.name || '')}</td><td class="n">${gq(g)}</td><td>${fmtDs(g.deliveryDate)}</td></tr>`).join('')}</tbody></table></div>`; }).join('') || '<div class="card empty">Nothing waiting to go out.</div>'); }
  if(tab === 'at') return head + `<div class="card"><table class="stack"><thead><tr><th>Slip</th><th>Vendor</th><th>Garment</th><th class="n">Sent</th><th class="n">Received</th><th class="n">Pending</th><th>Expected</th><th></th></tr></thead><tbody>
    ${pend.sort(by(x => x.sl.expected)).map(({sl, it, pending}) => { const g = gar(it.gid); return `<tr><td><b>${h(sl.slipNo)}</b><div class="muted" style="font-size:12px">${fmtDs(sl.date)}</div></td><td>${h(vendor(sl.vendorId)?.name || '')}<div class="muted" style="font-size:12px">${h(SVC(sl.service))}</div></td><td><a href="#garment-${g?.id}">${h(g?.no || '')}</a> ${h(g?.title || '')}</td><td class="n">${it.qty}</td><td class="n">${it.recv}</td><td class="n"><b>${pending}</b></td><td class="${sl.expected < todayISO() ? 'bad' : ''}">${fmtDs(sl.expected)}</td><td><button class="sm pri" onclick="receiveSlip('${sl.id}')">Receive</button></td></tr>`; }).join('') || '<tr><td colspan="8" class="empty">Nothing at vendors.</td></tr>'}</tbody></table></div>`;
  if(tab === 'slips') return head + `<div class="card"><table class="stack"><thead><tr><th>Slip</th><th>Date</th><th>Vendor</th><th>Service</th><th class="n">Pieces</th><th class="n">Received</th><th>Status</th><th></th></tr></thead><tbody>
    ${OUTS().slice().sort(by(s => s.date, -1)).map(sl => { const q = sum(sl.items, i => num(i.qty)), r = sum(sl.items, i => num(i.recv)); return `<tr><td><b>${h(sl.slipNo)}</b></td><td>${fmtD(sl.date)}</td><td>${h(vendor(sl.vendorId)?.name || '')}</td><td>${h(SVC(sl.service))}</td><td class="n">${q}</td><td class="n">${r}</td><td>${r >= q ? '<span class="chip c-ok">Closed</span>' : r ? '<span class="chip c-warn">Part received</span>' : '<span class="chip c-info">Out</span>'}</td><td style="white-space:nowrap"><button class="sm" onclick="slipPDF('${sl.id}')">⬇ Slip</button>${r < q ? ` <button class="sm pri" onclick="receiveSlip('${sl.id}')">Receive</button>` : ''}</td></tr>`; }).join('') || '<tr><td colspan="8" class="empty">No slips yet.</td></tr>'}</tbody></table></div>`;
  return head + V.map(v => { const S = OUTS().filter(sl => sl.vendorId === v.id), it = S.flatMap(sl => sl.items), ch = sum(S.flatMap(sl => sl.receipts || []).flatMap(r => r.items), i => num(i.charge)), paid = sum(coll('ledger').filter(l => l.party === 'vendor' && l.partyId === v.id && l.type === 'payment'), l => num(l.amount));
    return S.length || (v.services || []).length ? `<div class="card"><div class="row ac"><h3 style="margin:0">${h(v.name)}</h3><span class="muted">${h((v.services || []).map(SVC).join(', '))}</span><span class="sp"></span><span class="chip c-info">sent ${sum(it, i => num(i.qty))}</span><span class="chip c-ok">received ${sum(it, i => num(i.recv))}</span><span class="chip ${sum(it, i => num(i.qty) - num(i.recv)) ? 'c-warn' : 'c-mut'}">pending ${sum(it, i => num(i.qty) - num(i.recv))}</span>${can('vendors.pay') ? `<span class="chip c-mut">charges ${inr(ch)} · paid ${inr(paid)}</span>` : ''}<button class="sm" onclick="saveCSV('register-${slug(v.name)}.csv',vendorRegister('${v.id}'))">⬇ CSV</button></div>
    ${S.length ? `<table class="stack" style="margin-top:8px"><thead><tr><th>Date</th><th>Slip</th><th>Garment</th><th class="n">Sent</th><th class="n">Received</th><th>Received on</th>${can('vendors.pay') ? '<th class="n">Charge</th>' : ''}</tr></thead><tbody>${vendorRegister(v.id).slice(1).map(r => `<tr><td>${fmtDs(r[0])}</td><td>${h(r[1])}</td><td>${h(r[2])}</td><td class="n">${r[4]}</td><td class="n">${r[5]}</td><td>${h(r[6])}</td>${can('vendors.pay') ? `<td class="n">${r[7] ? inr(r[7]) : '—'}</td>` : ''}</tr>`).join('')}</tbody></table>` : '<div class="muted" style="margin-top:6px">No slips yet.</div>'}</div>` : ''; }).join('');
}};
function vendorRegister(vid){ return [['Date', 'Slip', 'Garment', 'Service', 'Sent', 'Received', 'Received on', 'Charge'], ...OUTS().filter(sl => sl.vendorId === vid).sort(by(s => s.date)).flatMap(sl => sl.items.map(it => { const R = (sl.receipts || []).flatMap(r => r.items.filter(i => i.gid === it.gid).map(i => ({...i, date: r.date}))); return [sl.date, sl.slipNo, (gar(it.gid)?.no || '') + ' ' + (gar(it.gid)?.title || ''), SVC(sl.service), it.qty, it.recv, R.map(r => `${fmtDs(r.date)} (${r.qty})`).join(', '), sum(R, r => num(r.charge))]; }))]; }
async function newSlip(svc){
  const L = outToSend().filter(x => x.s.stageId === svc && UI.osel.has(x.s.id)); if(!L.length) return toast('Tick the garments that are going out', 'bad');
  const V = coll('vendors').filter(v => v.active !== false), dv = svcVendor(svc) || V.find(v => (v.services || []).includes(svc))?.id;
  prompt2(`Outward slip · ${SVC(svc)} · ${L.length} garment${L.length > 1 ? 's' : ''}`, [{k: 'vendorId', label: 'Vendor', type: 'select', options: V.map(v => [v.id, v.name]), value: dv}, {k: 'date', label: 'Sent on', type: 'date', value: todayISO()}, {k: 'expected', label: 'Expected back', type: 'date', value: dateAdd(todayISO(), 3)}, {k: 'note', label: 'Note', full: true}], async x => {
    const n = await nextNo('out'), sl = {id: uid('ow'), slipNo: 'OUT-' + String(n).padStart(4, '0'), vendorId: x.vendorId, service: svc, date: x.date, expected: x.expected, note: x.note, by: meName(), receipts: [], items: L.map(({g, s}) => ({gid: g.id, stepId: s.id, service: svc, qty: gq(g), recv: 0, rate: svcRate(x.vendorId, svc)}))};
    OUTS().push(sl); L.forEach(({g, s}) => { s.vendorId = x.vendorId; s.status = 'in_progress'; s.startedAt = nowISO(); s.out = true; setLoc(g.id, 'Outside (vendor)', 1); UI.osel.delete(s.id); });
    actLog('Outward slip', `${sl.slipNo} · ${vendor(x.vendorId)?.name} · ${L.length} garments`); save(); render(); toast(`${sl.slipNo} made`, 'ok'); slipPDF(sl.id);
  }, 'Make slip');
}
function receiveSlip(sid){
  const sl = OUTS().find(s => s.id === sid), open = sl.items.filter(i => num(i.qty) > num(i.recv));
  openModal(`<div class="mbar"><b>Inward · ${h(sl.slipNo)} · ${h(vendor(sl.vendorId)?.name || '')}</b><span class="sp"></span><button onclick="closeModal()">Cancel</button><button class="pri" onclick="saveReceive('${sid}')">Save inward</button></div>
  <div class="fgrid"><div><label>Received on</label><input id="inDate" type="date" value="${todayISO()}"></div></div>
  <table class="ed" style="margin-top:10px"><thead><tr><th>Garment</th><th class="n">Pending</th><th class="n" style="width:110px">Received now</th><th>Condition</th>${can('vendors.pay') ? '<th class="n" style="width:120px">Charge ₹</th>' : ''}</tr></thead><tbody>
  ${open.map((it, i) => `<tr><td>${h(gar(it.gid)?.no || '')} ${h(gar(it.gid)?.title || '')}</td><td class="n">${num(it.qty) - num(it.recv)}</td><td><input class="inQ" data-g="${it.gid}" type="number" value="${num(it.qty) - num(it.recv)}" max="${num(it.qty) - num(it.recv)}" style="text-align:right"></td><td><select class="inC">${['Good', 'Needs redo', 'Damaged'].map(c => opt(c, c)).join('')}</select></td>${can('vendors.pay') ? `<td><input class="inR" type="number" value="${r2((num(it.qty) - num(it.recv)) * num(it.rate))}" style="text-align:right"></td>` : ''}</tr>`).join('')}</tbody></table><div class="hint">Received fewer than sent? Enter what came — the rest stays pending on the slip.</div>`, true);
}
function saveReceive(sid){
  const sl = OUTS().find(s => s.id === sid), date = document.getElementById('inDate').value, Q = [...document.querySelectorAll('.inQ')], C = [...document.querySelectorAll('.inC')], R = [...document.querySelectorAll('.inR')];
  const items = Q.map((q, i) => ({gid: q.dataset.g, qty: num(q.value), condition: C[i].value, charge: R[i] ? num(R[i].value) : 0})).filter(x => x.qty > 0);
  if(!items.length) return toast('Enter what was received', 'bad');
  for(const x of items){ const it = sl.items.find(i => i.gid === x.gid); if(x.qty > num(it.qty) - num(it.recv)) return toast('More than pending', 'bad'); }
  (sl.receipts = sl.receipts || []).push({id: uid('in'), date, items, by: meName()});
  items.forEach(x => { const it = sl.items.find(i => i.gid === x.gid), g = gar(x.gid), s = g.steps.find(z => z.id === it.stepId); it.recv = num(it.recv) + x.qty; if(s){ s.charge = num(s.charge) + x.charge; if(it.recv >= num(it.qty)){ s.status = 'done'; s.doneAt = nowISO(); setLoc(g.id, masterOf(g) ? 'With master' : 'Front desk', 1); } } gLog(g, `${x.qty} back from ${vendor(sl.vendorId)?.name} (${x.condition})`); });
  actLog('Inward', `${sl.slipNo} · ${sum(items, x => x.qty)} pcs`); closeModal(); save(); render(); toast('Inward saved', 'ok');
}
async function slipPDF(sid){
  const sl = OUTS().find(s => s.id === sid), v = vendor(sl.vendorId) || {}, doc = new PDFDoc();
  await pdfHeader(doc, 'OUTWARD SLIP', [sl.slipNo, fmtD(sl.date)]);
  doc.kv([['Vendor', v.name], ['Phone', v.phone || ''], ['Service', SVC(sl.service)], ['Expected back', fmtD(sl.expected)], ['Sent by', sl.by], ['Note', sl.note || '']], 3);
  doc.table([{t: '#', w: 0.4}, {t: 'Garment', w: 2.4}, {t: 'Customer', w: 1.6}, {t: 'Qty', w: 0.6, align: 'right'}, {t: 'Received', w: 0.8, align: 'right'}], sl.items.map((it, i) => { const g = gar(it.gid); return [String(i + 1), `${g?.no || ''} ${g?.title || ''}`, cust(g?.customerId)?.name || '', String(it.qty), String(it.recv || '')]; }), {size: 10});
  doc.h2('Sign'); doc.table([{t: 'Handed over by', w: 1}, {t: 'Received by vendor', w: 1}], [['\n\n', '\n\n']]);
  await openPDF(doc, `${sl.slipNo}.pdf`);
}
function svcDefaults(){
  const V = coll('vendors').filter(v => v.active !== false), S = ['dye', 'hem', 'emb', 'drywash', 'press', 'tassel'].filter(s => find('stages', s));
  openModal(`<div class="mbar"><b>Default vendor & agreed rate per service</b><span class="sp"></span><button onclick="closeModal()">Cancel</button><button class="pri" onclick="saveSvcDefaults()">Save</button></div>
  <table class="ed"><thead><tr><th>Service</th><th>Default vendor</th><th class="n">Agreed rate ₹ / piece</th></tr></thead><tbody>${S.map(s => `<tr><td>${h(SVC(s))}</td><td><select class="sdV" data-s="${s}">${opt('', '—')}${V.map(v => opt(v.id, v.name, svcVendor(s))).join('')}</select></td><td><input class="sdR" data-s="${s}" type="number" value="${svcVendor(s) ? svcRate(svcVendor(s), s) : ''}" style="text-align:right"></td></tr>`).join('')}</tbody></table>`);
}
function saveSvcDefaults(){ const sv = ST().serviceVendors = ST().serviceVendors || {}; document.querySelectorAll('.sdV').forEach(sel => { const s = sel.dataset.s; sv[s] = sel.value; const r = document.querySelector(`.sdR[data-s="${s}"]`).value; if(sel.value && r !== ''){ const v = vendor(sel.value); v.rates = v.rates || {}; v.rates[s] = num(r); } }); actLog('Service vendors updated', ''); closeModal(); save(); render(); }

/* ---------------- lining book ---------------- */
VIEWS.lining = {perm: 'inventory', title: 'Lining book', fn: () => {
  const L = coll('lining'), T = ST().liningTypes || [], m = UI.lm || todayISO().slice(0, 7), M = L.filter(x => (x.date || x.swatchDate || '').slice(0, 7) === m);
  const pend = L.filter(x => x.status === 'swatch');
  return `<div class="row ac"><div><h1>Lining book</h1><div class="sub">Swatches handed to the lining supplier and lining received, by type and colour — with the monthly statement for payment.</div></div><span class="sp"></span><button onclick="addLining()">+ Entry</button><button onclick="liningPDF('${m}')">⬇ Monthly statement</button></div>
  <div class="kpis">${kpi('Swatches pending', pend.length, pend.length ? 'warn' : 'ok')}${T.map(t => kpi(`Type ${t.name} · ₹${t.rate}/m`, r2(sum(M.filter(x => x.typeId === t.id && x.status === 'received'), x => num(x.metres))) + ' m')).join('')}${kpi('Month total', inr(sum(M.filter(x => x.status === 'received'), x => num(x.amount))))}</div>
  <div class="card"><div class="row ac" style="gap:8px"><input type="month" value="${m}" onchange="UI.lm=this.value;render()" style="width:auto"><span class="sp"></span><button class="sm" onclick="saveCSV('lining-${m}.csv',[['Date','Supplier','Type','Colour','Metres','Rate','Amount','Garment','Status'],...coll('lining').filter(x=>(x.date||x.swatchDate||'').slice(0,7)==='${m}').map(x=>[x.date||x.swatchDate,vendor(x.vendorId)?.name,(ST().liningTypes.find(t=>t.id===x.typeId)||{}).name,x.colour,x.metres,x.rate,x.amount,gar(x.gid)?.no||'',x.status])])">⬇ CSV</button></div>
  <table class="stack" style="margin-top:8px"><thead><tr><th>Swatch given</th><th>Received</th><th>Supplier</th><th>Type</th><th>Colour</th><th class="n">Metres</th><th class="n">Amount</th><th>Garment</th><th></th></tr></thead><tbody>
  ${[...pend.filter(x => !M.includes(x)), ...M].sort(by(x => x.date || x.swatchDate, -1)).map(x => `<tr><td>${fmtDs(x.swatchDate)}</td><td>${x.date ? fmtDs(x.date) : '<span class="chip c-warn">pending</span>'}</td><td>${h(vendor(x.vendorId)?.name || '')}</td><td>${h((T.find(t => t.id === x.typeId) || {}).name || '')}</td><td>${h(x.colour)}</td><td class="n">${x.status === 'received' ? x.metres : (x.estMetres ? '~' + x.estMetres : '')}</td><td class="n">${x.status === 'received' ? inr(x.amount) : '—'}</td><td>${x.gid ? `<a href="#garment-${x.gid}">${h(gar(x.gid)?.no || '')}</a>` : ''}</td><td>${x.status === 'swatch' ? `<button class="sm pri" onclick="liningReceived('${x.id}')">Received</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="9" class="empty">No entries this month.</td></tr>'}</tbody></table></div>`;
}};
function addLining(){
  const T = ST().liningTypes || [], V = coll('vendors').filter(v => (v.services || []).includes('lining'));
  prompt2('Lining entry', [{k: 'vendorId', label: 'Supplier', type: 'select', options: V.map(v => [v.id, v.name])}, {k: 'typeId', label: 'Type', type: 'select', options: T.map(t => [t.id, `${t.name} · ₹${t.rate}/m`])}, {k: 'colour', label: 'Colour', required: true}, {k: 'swatchDate', label: 'Swatch given on', type: 'date', value: todayISO()}, {k: 'metres', label: 'Metres received (leave blank if only the swatch went)', type: 'number'}, {k: 'gid', label: 'For garment (optional)', type: 'select', options: [['', '—'], ...liveG().map(g => [g.id, `${g.no} ${g.title}`])]}], x => {
    const t = T.find(z => z.id === x.typeId), m = num(x.metres);
    coll('lining').push({id: uid('ln'), vendorId: x.vendorId, typeId: x.typeId, colour: x.colour, swatchDate: x.swatchDate, date: m ? todayISO() : '', metres: m, rate: t.rate, amount: r2(m * t.rate), gid: x.gid, status: m ? 'received' : 'swatch'}); save(); render();
  }, 'Save');
}
function liningReceived(id){ const x = coll('lining').find(z => z.id === id); prompt2('Lining received', [{k: 'metres', label: 'Metres', type: 'number', value: x.estMetres || ''}, {k: 'date', label: 'Date', type: 'date', value: todayISO()}], y => { x.metres = num(y.metres); x.date = y.date; x.amount = r2(x.metres * num(x.rate)); x.status = 'received'; save(); render(); }, 'Save'); }
async function liningPDF(m){
  const L = coll('lining').filter(x => x.status === 'received' && (x.date || '').slice(0, 7) === m).sort(by(x => x.date)), T = ST().liningTypes || [], doc = new PDFDoc();
  await pdfHeader(doc, 'LINING STATEMENT', [parseD(m + '-01').toLocaleDateString('en-IN', {month: 'long', year: 'numeric'})]);
  doc.table([{t: 'Date', w: 0.9}, {t: 'Supplier', w: 1.6}, {t: 'Type', w: 0.6}, {t: 'Colour', w: 1.2}, {t: 'Metres', w: 0.7, align: 'right'}, {t: 'Rate', w: 0.7, align: 'right'}, {t: 'Amount', w: 0.9, align: 'right'}], [...L.map(x => [fmtD(x.date), vendor(x.vendorId)?.name || '', (T.find(t => t.id === x.typeId) || {}).name || '', x.colour, String(x.metres), inr2(x.rate), inr2(x.amount)]), Object.assign(['', 'Total', '', '', String(r2(sum(L, x => num(x.metres)))), '', inr2(sum(L, x => num(x.amount)))], {_bold: true})], {size: 9.5});
  await openPDF(doc, `lining-${m}.pdf`);
}
