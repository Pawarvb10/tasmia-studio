/* =====================================================================
   cr1work.js : work planner by internal date (PRD 06.1 C1–C3), QC pass /
                reject with rework date (PRD 07.2 C1–C3), dashboard and
                Needs attention (PRD 01.1 C1–C5)
   ===================================================================== */
/* articles still to finish: not delivered or cancelled */
const cr1Live = () => liveG().filter(g => ord(g.orderId)?.status !== 'cancelled');
/* "next 2 days", with the Monday holiday: on Saturday and Sunday the window reaches Tuesday (PRD 01.1 C3) */
function attnEnd(){ const t = parseD(todayISO()), wd = t.getDay(); return wd === 6 ? dateAdd(todayISO(), 3) : wd === 0 ? dateAdd(todayISO(), 2) : dateAdd(todayISO(), 2); }
const openRw = g => { const r = lastOf(g.rework || []); return r && !r.done && gPhase(g) === 'rework' ? r : null; };
function cr1AttnRows(){
  const end = attnEnd(), R = [];
  cr1Live().forEach(g => { const rw = openRw(g);
    if(rw && (rw.due || '9999') <= end) R.push({g, kind: 'rw', date: rw.due, what: 'Rework closes ' + fmtDs(rw.due), why: rw.reason || ''});
    else if(!rw && gPhase(g) === 'production' && intDate(g) <= end) R.push({g, kind: 'qc', date: intDate(g), what: 'QC not done · internal ' + fmtDs(intDate(g)), why: 'client ' + fmtDs(g.deliveryDate)}); });
  return R.sort((a, b) => (b.g.urgent ? 1 : 0) - (a.g.urgent ? 1 : 0) || a.date.localeCompare(b.date));
}
const _attention4V4 = attention4;
attention4 = function(){ if(!CR1()) return _attention4V4(); return cr1AttnRows().map(r => [`${r.g.no} ${tplShort(r.g.tplId)}`, r.what, 'garment-' + r.g.id]); };
/* Sunday 3 pm reminder: weekly wages not entered for the week that ended (PRD 09.2 C6) */
function wageReminder(){
  if(!CR1() || ME?.role !== 'owner') return null;
  const now = new Date(), T = todayISO(), sun = now.getDay() === 0, ws = sun ? weekStart(T) : weekStart(dateAdd(T, -7)), we = dateAdd(ws, 6);
  if(sun && now.getHours() < 15) return null;
  const miss = payPeople('weekly').filter(w => !runFor(w.id, ws));
  return miss.length ? {ws, we, miss} : null;
}
/* the v4 work areas, CR-1: allocation, material and production tiles off; QC and internal-date tiles added */
AREAS4.due = {name: 'Due by internal date', unit: 'articles', go: 'planners', cols: ['Internal date', 'Status'], rows: () => cr1Live().filter(g => gPhase(g) !== 'packed' && intDate(g) <= attnEnd()).map(g => gRow(g, fmtD(intDate(g)) + (intDate(g) < todayISO() ? ' (late)' : ''), PHASES[gPhase(g)][0] + (g.urgent ? ' · Urgent' : '')))};
AREAS4.qc4 = {name: 'QC', unit: 'to check', go: 'qc', cols: ['Check', 'Internal date'], rows: () => cr1Live().filter(g => gPhase(g) === 'rework' || (gPhase(g) === 'production' && intDate(g) <= todayISO())).map(g => gRow(g, gPhase(g) === 'rework' ? 'Rework — closes ' + fmtDs(openRw(g)?.due) : 'QC due', fmtD(intDate(g))))};
const GROUPS_CR1 = [['Make & check', ['due', 'out', 'qc4', 'del']], ['Customer & money', ['cust', 'pay', 'stock']]];
const _areaTile4V4 = areaTile4;
areaTile4 = function(k){
  if(k === 'due'){ const R = AREAS4.due.rows(), u = R.filter(r => r.g.urgent).length; return {k, name: AREAS4.due.name, n: R.length, unit: 'articles', sub: `Delivery − ${allocLead()} days${u ? ` · ${u} urgent` : ''}`, badge: R.some(r => intDate(r.g) < todayISO()) ? R.filter(r => intDate(r.g) < todayISO()).length + ' late' : 'Next 2 days', bc: R.some(r => intDate(r.g) < todayISO()) ? 'c-bad' : 'c-warn'}; }
  if(k === 'qc4'){ const R = AREAS4.qc4.rows(), rw = R.filter(r => gPhase(r.g) === 'rework').length; return {k, name: 'QC', n: R.length, unit: 'to check', sub: 'Pass, or reject with a rework date', badge: rw ? rw + ' rework' : R.length ? 'Due' : 'Clear', bc: rw ? 'c-bad' : R.length ? 'c-warn' : 'c-ok'}; }
  if(k === 'cust' && CR1()){ const t = _areaTile4V4(k); return t; }
  return _areaTile4V4(k);
};
AREAS4.cust.rows = (f => () => CR1() ? [...cr1Live().filter(g => gPhase(g) === 'packed' && !g.delivery?.notified).map(g => gRow(g, 'Inform ready', 'WhatsApp / call')), ...cr1Live().flatMap(g => (g.trials || []).filter(t => t.status === 'scheduled' && t.date === todayISO()).map(t => gRow(g, 'Trial today', t.time || '')))] : f())(AREAS4.cust.rows);
const _agenda4V4 = agenda4;
agenda4 = function(){ const A = _agenda4V4(); if(!CR1()) return A;
  const B = A.filter(a => a[5] !== '@alloc'), q = AREAS4.qc4.rows().filter(r => gPhase(r.g) === 'production' && intDate(r.g) === todayISO());
  if(q.length) B.push(['', `QC due · ${q.length} article${q.length > 1 ? 's' : ''} (internal date today)`, q.slice(0, 3).map(r => r.g.no).join(' · '), 'QC', 'c-warn', 'qc']);
  return B; };
const _dashV4 = VIEWS.dashboard.fn;
VIEWS.dashboard.fn = () => {
  if(!CR1()) return _dashV4();
  const d = new Date().toLocaleDateString('en-IN', {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'}), hr = new Date().getHours();
  const greet = (hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening') + ', ' + ME.name.split(/[ (]/)[0];
  const ag = agenda4(), money = can('prices') && can('accounts'), tday = dayCash(todayISO()), pay = AREAS4.pay.rows(), AT = cr1AttnRows(), wr = wageReminder();
  return `<div class="row ac"><div style="flex:1 1 240px"><div class="muted" style="font-size:13px">${h(d)}</div><h1 style="margin-top:2px">${h(greet)}</h1></div></div>
  <div class="qa">${can('orders.edit') ? `<button class="pri" onclick="newOrder(null,'','BL')">+ New job card — Blouse</button><button class="pri" onclick="newOrder(null,'','ST')">+ New job card — Suit</button>` : ''}${can('billing') ? '<button onclick="go(\'custpay\')">Record payment</button>' : ''}${can('vendors') ? '<button onclick="go(\'outside\')">Outside work</button>' : ''}<button onclick="document.getElementById(\'gsearch\').focus()">Find customer</button></div>
  ${wr ? `<div class="flag gold" role="status"><b>Weekly wages not entered</b> for ${fmtDs(wr.ws)}–${fmtDs(wr.we)}: ${wr.miss.map(w => h(w.name)).join(', ')}. <a href="#payroll" onclick="UI.prt='weekly';UI.prw='${wr.ws}'">Enter wages →</a></div>` : ''}
  <div class="dcols">
    <section class="card"><h3 style="margin:0">Today</h3><div class="hint" style="margin:2px 0 6px">${ag.length ? 'In time order · tap for details' : 'Nothing booked for today.'}</div>
      ${ag.map(a => `<button class="agi" onclick="${a[5].startsWith('@') ? `areaList('${a[5].slice(1)}')` : `go('${a[5]}')`}"><span class="t">${h(a[0] || '—')}</span><span style="flex:1;min-width:0"><b>${h(a[1])}</b><span>${h(a[2])}</span></span><span class="chip ${a[4]}">${h(a[3])}</span></button>`).join('')}</section>
    <section class="card mid"><div class="row ac"><h3 style="margin:0">Work areas</h3><span class="sp"></span><span class="muted" style="font-size:12.5px">Tap a tile to open its list</span></div>
      ${GROUPS_CR1.map(([gname, ks]) => { const T = ks.map(areaTile4).filter(t => !t.money || can('prices')); return T.length ? `<div class="dgrp">${gname}</div><div class="dtiles">${T.map(t => `<button class="dtile" onclick="areaList('${t.k}')"><span class="a">${h(t.name)}<span class="chip ${t.bc}">${h(t.badge)}</span></span><span class="n">${t.n}<small>${h(t.unit)}</small></span><span class="d">${h(t.sub)}</span></button>`).join('')}</div>` : ''; }).join('')}</section>
    <div class="dright">
      <section class="card attn"><h3 style="margin:0 0 2px">Needs attention</h3><div class="hint" style="margin:0 0 6px">QC not done or rework due in the next 2 days${[0, 6].includes(parseD(todayISO()).getDay()) ? ' (up to Tuesday — Monday holiday)' : ''}</div>
        ${AT.map(r => `<button class="ali" onclick="go('garment-${r.g.id}')"><b>${h(r.g.no)} ${h(tplShort(r.g.tplId))}${r.g.urgent ? ' <span class="chip c-bad">Urgent</span>' : ''}${r.kind === 'rw' ? ' <span class="chip c-bad">Rework</span>' : ' <span class="chip c-warn">QC due</span>'}</b><span>${h(cust(r.g.customerId)?.name || '')} · ${h(r.kind === 'rw' ? r.what : 'internal ' + fmtDs(intDate(r.g)) + ' · client ' + fmtDs(r.g.deliveryDate))}</span></button>`).join('') || '<div class="muted" style="padding:8px 0">All clear.</div>'}</section>
      ${money ? `<section class="card"><div class="row ac"><h3 style="margin:0">Money today</h3><span class="sp"></span><span class="chip c-mut">${h(roleName(ME.role))}</span></div><div class="mny">
        <button onclick="go('cashbook')"><span>Received (${tday.rows.filter(r => r.dir === 'in').length})</span><b>${inr(sum(tday.rows.filter(r => r.dir === 'in'), r => r.amount))}</b></button>
        <button onclick="go('cashbook')"><span>Paid out (${tday.rows.filter(r => r.dir === 'out' && r.kind !== 'deposit').length})</span><b>${inr(sum(tday.rows.filter(r => r.dir === 'out' && r.kind !== 'deposit'), r => r.amount))}</b></button>
        <button onclick="areaList('pay')"><span>To collect (${pay.length})</span><b style="color:var(--bad)">${inr(sum(pay, r => orderTotals(r.o).bal))}</b></button>
        <button onclick="go('cashbook')"><span>Cash in hand</span><b>${inr(tday.expected)}</b></button></div></section>` : ''}
    </div></div>`;
};
/* ---------------- work planner (PRD 06.1 C1–C3) ---------------- */
const _plannersV4 = VIEWS.planners.fn;
VIEWS.planners.fn = () => {
  if(!CR1()) return _plannersV4();
  const tab = UI.p2 || 'date', wk = UI.pwk || 0, start = dateAdd(todayISO(), wk * 7), days = [...Array(7)].map((_, i) => dateAdd(start, i)), end = days[6], book = UI.pb || '', fs = UI.ps2 || '';
  const G = cr1Live().filter(g => (!book || tplBook(g.tplId) === book) && (!fs || (fs === 'qc' ? gPhase(g) === 'production' : fs === 'rework' ? gPhase(g) === 'rework' : fs === 'passed' ? gPhase(g) === 'packed' : fs === 'urgent' ? g.urgent : true)));
  const carried = G.filter(g => intDate(g) < start && gPhase(g) !== 'packed');
  const card = g => `<button class="pcard ${gPhase(g) === 'packed' ? 'rdy' : ''} ${intDate(g) < todayISO() && gPhase(g) !== 'packed' ? 'late' : ''}" onclick="go('garment-${g.id}')"><b>${h(g.no)}</b> · ${gq(g)} pc${gq(g) > 1 ? 's' : ''}<span class="nm">${h(cust(g.customerId)?.name || '')}</span><span class="jb">${h(tplShort(g.tplId))} · client ${fmtDs(g.deliveryDate)}</span><span class="ms">${g.urgent ? '<span class="chip c-bad">Urgent</span> ' : ''}${phaseChip(g)}</span></button>`;
  const top = `<div class="row ac"><div style="flex:1 1 240px"><div class="muted" style="font-size:13px">Planners</div><h1 style="margin-top:2px">Work planner</h1></div>
    <div class="pills">${[['date', 'By date'], ['article', 'By article'], ['bill', 'By bill']].map(([k, l]) => `<button class="${tab === k ? 'on' : ''}" onclick="UI.p2='${k}';render()">${l}</button>`).join('')}</div></div>
  <div class="row ac" style="gap:8px;margin:10px 0">${tab === 'date' ? `<button class="sm" onclick="UI.pwk=(UI.pwk||0)-1;render()" aria-label="Previous week">‹ Prev</button><button class="sm" onclick="UI.pwk=0;render()">This week</button><button class="sm" onclick="UI.pwk=(UI.pwk||0)+1;render()" aria-label="Next week">Next ›</button><b style="margin-left:4px">${fmtD(start)} – ${fmtD(end)}</b>` : `<b>${G.length} article${G.length === 1 ? '' : 's'} to finish</b>`}<span class="sp"></span>
    <select style="width:auto" onchange="UI.pb=this.value;render()">${opt('', 'BL + ST', book)}${opt('BL', 'Blouse (BL)', book)}${opt('ST', 'Suit (ST)', book)}</select>
    <select style="width:auto" onchange="UI.ps2=this.value;render()">${opt('', 'All status', fs)}${opt('qc', 'In work — QC due', fs)}${opt('rework', 'Rework', fs)}${opt('passed', 'QC passed', fs)}${opt('urgent', 'Urgent', fs)}</select>${tab === 'date' ? '<button class="sm" onclick="planner2PDF()">⬇ Print week</button>' : ''}</div>
  <div class="legend"><span>Cards sit on the <b>internal date</b> (client delivery − ${allocLead()} days, earlier past holidays). Delivered articles drop off.</span><span><i style="background:#e6f5bd"></i>QC passed</span><span><i style="background:var(--bad)"></i>Internal date passed</span></div>`;
  if(tab === 'date') return top + (carried.length ? `<div class="card attn" style="padding:10px 14px"><b class="danger">Carried over — internal date passed (${carried.length})</b><div class="pcarry">${carried.sort(by(intDate)).map(card).join('')}</div></div>` : '')
    + `<div class="scroll"><div class="pweek">${days.map(d => { const its = G.filter(g => intDate(g) === d), t = d === todayISO(), off = shopOff(parseD(d));
      return `<div class="pday ${t ? 'today' : ''}"><h4>${t ? 'Today · ' : ''}${parseD(d).toLocaleDateString('en-IN', {weekday: 'short'})} ${fmtDs(d)}</h4><div class="c">${its.length ? `${its.length} article${its.length > 1 ? 's' : ''} · ${sum(its, gq)} pcs` : off ? 'Studio closed' : 'Nothing due'}</div>${its.map(card).join('')}</div>`; }).join('')}</div></div>`;
  const rowsOf = L => L.sort(by(intDate)).map(g => `<tr class="click" onclick="go('garment-${g.id}')"><td><b>${h(g.no)}</b> ${h(tplShort(g.tplId))}${uChip(g)}</td><td>${h(cust(g.customerId)?.name || '')}</td><td>${h(ord(g.orderId)?.no || '')}</td><td class="n">${gq(g)}</td><td class="${intDate(g) < todayISO() && gPhase(g) !== 'packed' ? 'bad' : ''}">${fmtDs(intDate(g))}</td><td>${fmtDs(g.deliveryDate)}</td><td>${phaseChip(g)}</td></tr>`).join('');
  const head = '<thead><tr><th>Job card</th><th>Customer</th><th>Bill</th><th class="n">Pcs</th><th>Internal date</th><th>Client date</th><th>Now</th></tr></thead>';
  const groups = tab === 'article' ? [...new Set(G.map(g => g.tplId))].map(t => [tplShort(t), G.filter(g => g.tplId === t)]).sort(by(x => x[0])) : [...new Set(G.map(g => g.orderId))].map(o => [ord(o).no + ' · ' + (cust(ord(o).customerId)?.name || ''), G.filter(g => g.orderId === o)]).sort(by(x => x[1].map(intDate).sort()[0]));
  return top + groups.map(([t, L]) => `<div class="card"><div class="row ac"><h3 style="margin:0">${h(t)}</h3><span class="sp"></span><span class="muted">${L.length} article${L.length > 1 ? 's' : ''} · ${sum(L, gq)} pcs</span></div><table class="stack" style="margin-top:6px">${head}<tbody>${rowsOf(L)}</tbody></table></div>`).join('') || '<div class="card empty">Nothing to finish.</div>';
};
async function planner2PDF(){
  const start = dateAdd(todayISO(), (UI.pwk || 0) * 7), end = dateAdd(start, 6), doc = new PDFDoc({landscape: true}), rows = [];
  await pdfHeader(doc, 'WORK PLANNER (INTERNAL DATES)', [`${fmtD(start)} – ${fmtD(end)}`, `Printed ${fmtDT(nowISO())}`]);
  for(let i = 0; i < 7; i++){ const d = dateAdd(start, i), its = cr1Live().filter(g => intDate(g) === d);
    if(its.length){ rows.push({_section: `${fmtD(d)} · ${parseD(d).toLocaleDateString('en-IN', {weekday: 'long'})}`}); its.forEach(g => rows.push([g.no, cust(g.customerId)?.name || '', tplShort(g.tplId) + (g.urgent ? ' (U)' : ''), String(gq(g)), fmtDs(g.deliveryDate), PHASES[gPhase(g)][0]])); } }
  doc.table([{t: 'Job card', w: 1.1}, {t: 'Customer', w: 1.8}, {t: 'Article', w: 1.8}, {t: 'Pcs', w: 0.5, align: 'right'}, {t: 'Client date', w: 1.1}, {t: 'Status', w: 1.4}], rows, {size: 9});
  await openPDF(doc, `work-planner-${start}.pdf`);
}
/* ---------------- QC (PRD 07.2 C1–C3) ---------------- */
const _qcV4 = VIEWS.qc.fn;
VIEWS.qc.fn = () => {
  if(!CR1()) return _qcV4();
  const L = cr1Live(), due = L.filter(g => ['production', 'rework'].includes(gPhase(g))).sort(by(g => (g.urgent ? '0' : '1') + intDate(g))), ok = L.filter(g => gPhase(g) === 'packed').sort(by(g => g.deliveryDate));
  const show = UI.qcAll ? due : due.filter(g => gPhase(g) === 'rework' || intDate(g) <= attnEnd());
  const row = g => { const rw = openRw(g); return `<tr><td><a href="#garment-${g.id}"><b>${h(g.no)}</b></a> ${h(tplShort(g.tplId))}${uChip(g)}${rw ? `<div class="danger" style="font-size:12px">Rework: ${h(rw.reason || '')} · closes ${fmtDs(rw.due)}</div>` : ''}</td><td>${h(cust(g.customerId)?.name || '')}</td><td class="${intDate(g) < todayISO() ? 'bad' : ''}">${fmtDs(intDate(g))}</td><td>${fmtDs(g.deliveryDate)}</td>
    <td style="white-space:nowrap">${can('qc') ? `<button class="sm pri" onclick="cr1QcPass('${g.id}')">✓ Pass</button><button class="sm" onclick="cr1QcReject('${g.id}')">✗ Reject</button>` : phaseChip(g)}</td></tr>`; };
  return `<div class="row ac"><div><h1>QC</h1><div class="sub">Check each article: pass, or reject with the reason and the date the rework must close. Packing and hand-over steps are not used.</div></div></div>
  <div class="kpis">${kpi('QC due (next 2 days)', due.filter(g => gPhase(g) === 'production' && intDate(g) <= attnEnd()).length)}${kpi('Rework open', due.filter(g => gPhase(g) === 'rework').length, due.some(g => gPhase(g) === 'rework') ? 'bad' : '')}${kpi('QC passed — to deliver', ok.length, 'ok')}${kpi('Still in work', due.filter(g => gPhase(g) === 'production' && intDate(g) > attnEnd()).length)}</div>
  <div class="card"><div class="row ac"><h3 style="margin:0">To check</h3><span class="sp"></span><label class="chk"><input type="checkbox" ${UI.qcAll ? 'checked' : ''} onchange="UI.qcAll=this.checked;render()"> Show all articles in work</label></div>
    <table class="stack" style="margin-top:8px"><thead><tr><th>Article</th><th>Customer</th><th>Internal date</th><th>Client date</th><th></th></tr></thead><tbody>${show.map(row).join('') || '<tr><td colspan="5" class="empty">Nothing due for QC in the next 2 days.</td></tr>'}</tbody></table></div>
  <div class="card"><h3>QC passed — ready to deliver</h3><table class="stack"><thead><tr><th>Article</th><th>Customer</th><th>Bill</th><th>Client date</th><th></th></tr></thead><tbody>
    ${ok.map(g => `<tr><td><a href="#garment-${g.id}"><b>${h(g.no)}</b></a> ${h(tplShort(g.tplId))}${uChip(g)}</td><td>${h(cust(g.customerId)?.name || '')}</td><td><a href="#order-${g.orderId}">${h(ord(g.orderId)?.no || '')}</a></td><td>${fmtDs(g.deliveryDate)}</td><td><a class="btn sm" href="#order-${g.orderId}">Mark delivered on the bill</a></td></tr>`).join('') || '<tr><td colspan="5" class="empty">None yet.</td></tr>'}</tbody></table></div>`;
};
function cr1QcPass(gid){ const g = gar(gid), before = clone(g), rw = openRw(g);
  (g.qc = g.qc || []).push({id: uid('q'), at: nowISO(), by: meName(), result: 'pass', notes: ''}); if(rw){ rw.done = true; rw.doneAt = nowISO(); }
  g.location = 'Ready shelf A'; gLog(g, 'QC passed', before); actLog('QC passed', g.no); save(); render(); toast(`${g.no} passed QC — ready to deliver`, 'ok'); }
function cr1QcReject(gid){ const g = gar(gid);
  prompt2(`Reject ${g.no} · ${tplShort(g.tplId)}`, [{k: 'reason', label: 'What needs rework', required: true, full: true}, {k: 'due', label: `Rework closure date (client date ${fmtD(g.deliveryDate)})`, type: 'date', value: dateAdd(todayISO(), 2)}], x => {
    if(!x.reason.trim() || !x.due) return toast('Give the reason and the closure date', 'bad');
    const before = clone(g); (g.qc = g.qc || []).push({id: uid('q'), at: nowISO(), by: meName(), result: 'fail', notes: x.reason}); (g.rework = g.rework || []).push({id: uid('rw'), at: nowISO(), reason: x.reason, due: x.due, done: false, by: meName()});
    gLog(g, 'QC rejected: ' + x.reason, before); actLog('QC rejected', `${g.no} · ${x.reason} · closes ${fmtDs(x.due)}`); save(); render(); toast('Sent for rework', 'ok'); }, 'Reject');
}
