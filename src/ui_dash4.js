/* =====================================================================
   ui_dash4.js : v4 dashboard (Today / Work areas / Needs attention)
                 and the three planners (delivery, blouse & suit allocation)
                 Every number is counted from the same lists it opens.
   ===================================================================== */
const billJob = gs => jobSummary(gs);
const billLive = o => activeG(o).filter(isLive);
const billDue = o => { const L = billLive(o); return (L.length ? L : activeG(o)).map(g => g.deliveryDate || o.deliveryDate).filter(Boolean).sort()[0] || o.deliveryDate; };
function billState(o){
  const L = billLive(o); if(!L.length) return ['Delivered', 'c-mut', 'delivered'];
  const P = L.map(gPhase);
  if(P.every(p => p === 'packed')) return ['Ready', 'c-ok', 'ready'];
  if(P.some(p => p === 'packed')) return ['Partly ready', 'c-ok', 'part'];
  const order = ['allocate', 'production', 'rework', 'submitted', 'topack'], first = order.find(p => P.includes(p)) || P[0];
  return [PHASES[first][0], PHASES[first][1], first];
}
const billLate = o => billLive(o).length && billDue(o) < todayISO() && billState(o)[2] !== 'ready';
const openBills = () => coll('orders').filter(o => o.status !== 'cancelled' && billLive(o).length);
const gRow = (g, what, det) => ({g, o: ord(g.orderId), what, det});

/* the ten work areas: rows() feeds both the tile number and its list */
const AREAS4 = {
  mat: {name: 'Material prep', unit: 'items pending', go: 'materials', cols: ['Material', 'Status'], rows: () => liveG().flatMap(g => matPending(g).map(m => gRow(g, m.name, (MAT_ST.find(x => x[0] === m.status) || [, m.status])[1])))},
  pre: {name: 'Pre-production', unit: 'before allocation', go: 'planners', cols: ['Task', 'Do by'], rows: () => liveG().filter(g => !masterOf(g)).flatMap(g => preSteps(g).map(s => gRow(g, stageNameSafe(s.stageId) + (isOut(s) ? ' (outside)' : ''), fmtD(allocDateOf(g)))))},
  alloc: {name: 'Work allocation', unit: 'to allocate', go: 'planners', cols: ['Bill book', 'Allocate by'], rows: () => liveG().filter(g => gPhase(g) === 'allocate').map(g => gRow(g, BOOKS[gBook(g)], fmtD(allocDateOf(g)) + (allocDateOf(g) < todayISO() ? ' (late)' : allocDateOf(g) === todayISO() ? ' (today)' : '')))},
  prod: {name: 'Production', unit: 'with masters', go: 'masters', cols: ['Master', 'Now'], rows: () => liveG().filter(g => gPhase(g) === 'production').map(g => gRow(g, worker(masterOf(g))?.name || '—', gStageLabel(g)))},
  out: {name: 'Outside work', unit: 'jobs', go: 'outside', cols: ['Service · vendor', 'Status'], rows: () => [...outToSend().map(({g, s}) => gRow(g, stageNameSafe(s.stageId) + ' · ' + (vendor(s.vendorId)?.name || 'vendor not set'), 'To send')), ...outLines().filter(x => x.pending > 0 && gar(x.it.gid)).map(x => gRow(gar(x.it.gid), stageNameSafe(x.it.service) + ' · ' + (vendor(x.sl.vendorId)?.name || ''), (x.sl.expected < todayISO() ? 'Overdue' : x.sl.expected === todayISO() ? 'Back today' : 'At vendor') + ` (${x.pending} of ${x.it.qty})`))]},
  comp: {name: 'Completion', unit: 'to check / pack', go: 'qc', cols: ['Step', 'Master'], rows: () => liveG().filter(g => ['submitted', 'rework', 'topack'].includes(gPhase(g))).map(g => gRow(g, PHASES[gPhase(g)][0], worker(masterOf(g))?.name || '—'))},
  del: {name: 'Deliveries', unit: 'bills due today', go: 'tracker', bills: true, cols: ['Job', 'Status'], rows: () => openBills().filter(o => billDue(o) === todayISO()).map(o => ({o, what: billJob(activeG(o)), det: billState(o)[0]}))},
  cust: {name: 'Customer service', unit: 'to contact', go: 'trials', cols: ['Task', 'Details'], rows: () => [...liveG().filter(g => gPhase(g) === 'packed' && !g.delivery?.notified).map(g => gRow(g, 'Inform ready', 'WhatsApp / call')), ...liveG().flatMap(g => (g.trials || []).filter(t => t.status === 'scheduled' && t.date === todayISO()).map(t => gRow(g, 'Trial today', t.time || ''))), ...liveG().filter(g => gPhase(g) === 'rework').map(g => gRow(g, 'Alteration / rework', (lastOf(g.rework) || {}).reason || ''))]},
  pay: {name: 'Payments', unit: 'bills with balance', money: 1, go: 'custpay', bills: true, cols: ['Balance', 'Note'], rows: () => coll('orders').filter(o => o.status !== 'cancelled' && orderTotals(o).bal > 0.5).map(o => ({o, what: inr(orderTotals(o).bal), det: billLive(o).length ? billState(o)[0] : 'Delivered — collect'}))},
  stock: {name: 'Materials stock', unit: 'below minimum', go: 'inventory', stock: 1, cols: ['Item', 'Stock'], rows: () => coll('inventory').filter(i => i.active !== false && num(i.reorder) > 0 && stockOf(i.id) < num(i.reorder)).map(i => ({i, what: i.name, det: `${r2(stockOf(i.id))} ${i.unit} (min ${i.reorder})`}))}};
const tally4 = (R, f) => { const m = new Map(); R.forEach(r => m.set(f(r), (m.get(f(r)) || 0) + 1)); return [...m].map(([k, n]) => `${k} ${n}`).join(' · '); };
function areaTile4(k){
  const A = AREAS4[k], R = A.rows(), n = R.length; let sub = '', badge = '', bc = 'c-mut';
  if(k === 'mat'){ sub = tally4(R, r => r.det); const t = R.filter(r => r.det === 'Required' || r.det === 'To buy').length; badge = t ? t + ' to arrange' : 'On track'; bc = t ? 'c-warn' : 'c-ok'; }
  if(k === 'pre'){ sub = tally4(R, r => r.what.replace(' (outside)', '')); const l = R.filter(r => allocDateOf(r.g) <= todayISO()).length; badge = l ? l + ' due' : 'On track'; bc = l ? 'c-warn' : 'c-ok'; }
  if(k === 'alloc'){ sub = tally4(R, r => r.what); const t = R.filter(r => allocDateOf(r.g) <= todayISO()).length; badge = t + ' due today'; bc = t ? 'c-warn' : 'c-ok'; }
  if(k === 'prod'){ sub = tally4(R, r => r.what); const l = R.filter(r => r.g.deliveryDate < todayISO()).length; badge = l ? l + ' late' : 'On track'; bc = l ? 'c-bad' : 'c-ok'; }
  if(k === 'out'){ sub = tally4(R, r => r.det.split(' (')[0]); const l = R.filter(r => r.det.startsWith('Overdue')).length; badge = l ? l + ' overdue' : 'On track'; bc = l ? 'c-bad' : 'c-ok'; }
  if(k === 'comp'){ sub = tally4(R, r => r.what); badge = n ? 'Today' : 'Clear'; bc = n ? 'c-warn' : 'c-ok'; }
  if(k === 'del'){ const rd = R.filter(r => billState(r.o)[2] === 'ready').length, t1 = openBills().filter(o => billDue(o) === dateAdd(todayISO(), 1)).length, w = openBills().filter(o => billDue(o) >= todayISO() && billDue(o) <= dateAdd(todayISO(), 6)).length; sub = `${rd} of ${n} ready · Tomorrow ${t1} · Next 7 days ${w}`; badge = rd + ' ready'; bc = 'c-ok'; }
  if(k === 'cust'){ sub = tally4(R, r => r.what); const c = R.filter(r => r.what === 'Inform ready').length; badge = c + ' to inform'; bc = c ? 'c-warn' : 'c-ok'; }
  if(k === 'pay'){ sub = inr(sum(R, r => orderTotals(r.o).bal)) + ' to collect · ' + R.filter(r => !billLive(r.o).length).length + ' delivered'; badge = R.filter(r => billState(r.o)[2] === 'ready').length + ' ready'; bc = 'c-warn'; }
  if(k === 'stock'){ sub = R.map(r => r.what).slice(0, 4).join(' · ') || 'All above minimum'; badge = n ? 'Buy' : 'OK'; bc = n ? 'c-warn' : 'c-ok'; }
  return {k, name: A.name, n, unit: A.unit, sub, badge, bc, money: A.money};
}
const GROUPS4 = [['Prepare', ['mat', 'pre']], ['Make', ['alloc', 'prod', 'out']], ['Finish', ['comp', 'del']], ['Customer & money', ['cust', 'pay', 'stock']]];

function agenda4(){
  const A = [], T = todayISO();
  liveG().forEach(g => (g.trials || []).filter(t => t.status === 'scheduled' && t.date === T).forEach(t => A.push([t.time || '', 'Trial · ' + g.title, `${cust(g.customerId)?.name || ''} · ${g.no}`, 'Trial', 'c-info', `garment-${g.id}`])));
  openBills().filter(o => billDue(o) === T).forEach(o => { const [l, c] = billState(o); A.push([o.deliveryTime || '', 'Delivery · ' + billJob(activeG(o)), `${cust(o.customerId)?.name || ''} · ${o.no}`, l, c, `order-${o.id}`]); });
  const al = AREAS4.alloc.rows().filter(r => allocDateOf(r.g) <= T); if(al.length) A.push(['', `Allocate ${al.length} garment${al.length > 1 ? 's' : ''} (${sum(al, r => gq(r.g))} pcs)`, 'Allocation date today or earlier', 'Work', 'c-mut', '@alloc']);
  const sw = coll('lining').filter(l => l.status === 'swatch'); if(sw.length) A.push(['', `Lining — ${sw.length} swatch${sw.length > 1 ? 'es' : ''} with supplier`, vendor(sw[0].vendorId)?.name || 'Lining supplier', 'Work', 'c-mut', 'lining']);
  const back = outLines().filter(x => x.pending > 0 && x.sl.expected === T); if(back.length) A.push(['', `Receive ${sum(back, x => x.pending)} pcs from outside`, [...new Set(back.map(x => vendor(x.sl.vendorId)?.name))].join(', '), 'Work', 'c-mut', 'outside']);
  coll('orders').forEach(o => (o.promises || []).filter(p => p.date === T && !p.done).forEach(p => A.push([p.time || '', 'Payment promised ' + inr(p.amount), `${cust(o.customerId)?.name || ''} · ${o.no}`, 'Pay', 'c-warn', `order-${o.id}`])));
  return A.sort((a, b) => (a[0] || '99').localeCompare(b[0] || '99'));
}
function attention4(){
  const X = [], late = openBills().filter(billLate), od = AREAS4.out.rows().filter(r => r.det.startsWith('Overdue'));
  if(late.length) X.push([`${late.length} bill${late.length > 1 ? 's' : ''} running late`, late.slice(0, 3).map(o => o.no + ' ' + (cust(o.customerId)?.name || '')).join(' · '), '@late']);
  if(od.length) X.push([`${od.length} outside job${od.length > 1 ? 's' : ''} overdue`, od.slice(0, 3).map(r => r.what).join(' · '), '@outod']);
  const bel = BEL().filter(b => belPending(b) > 0 && ord(b.orderId) && !billLive(ord(b.orderId)).length); if(bel.length) X.push([`${bel.length} belonging${bel.length > 1 ? 's' : ''} not returned`, 'On bills already delivered', 'belongings']);
  const st = AREAS4.stock.rows(); if(st.length) X.push([`${st.length} material${st.length > 1 ? 's' : ''} below minimum`, st.slice(0, 4).map(r => r.what).join(' · '), '@stock']);
  const rm = coll('work').filter(w => w.missingRate && w.date >= dateAdd(todayISO(), -14)); if(rm.length && can('rates')) X.push([`${rm.length} completed job${rm.length > 1 ? 's' : ''} without a wage rate`, 'Set the rate in Rate master', 'rates']);
  if(can('cashclose') && !dayClosed(dateAdd(todayISO(), -1))) X.push(['Yesterday\'s cash closing not done', 'Count the cash and close the day', 'cashbook']);
  return X;
}
VIEWS.dashboard = {perm: 'dash', title: 'Dashboard', fn: () => {
  syncWorkLog();
  const d = new Date().toLocaleDateString('en-IN', {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'}), hr = new Date().getHours();
  const greet = (hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening') + ', ' + ME.name.split(/[ (]/)[0];
  const ag = agenda4(), money = can('prices') && can('accounts'), tday = dayCash(todayISO()), pay = AREAS4.pay.rows();
  return `<div class="row ac"><div style="flex:1 1 240px"><div class="muted" style="font-size:13px">${h(d)}</div><h1 style="margin-top:2px">${h(greet)}</h1></div></div>
  <div class="qa">${can('orders.edit') ? `<button class="pri" onclick="newOrder(null,'','BL')">+ Blouse bill</button><button class="pri" onclick="newOrder(null,'','ST')">+ Suit bill</button>` : ''}${can('billing') ? '<button onclick="go(\'custpay\')">Record payment</button>' : ''}${can('allocate') ? '<button onclick="go(\'planners\');UI.ptab=\'blouse\'">Allocate work</button>' : ''}${can('vendors') ? '<button onclick="go(\'outside\')">Outside work</button>' : ''}<button onclick="document.getElementById(\'gsearch\').focus()">Find customer</button></div>
  <div class="dcols">
    <section class="card"><h3 style="margin:0">Today</h3><div class="hint" style="margin:2px 0 6px">${ag.length ? 'In time order · tap for details' : 'Nothing booked for today.'}</div>
      ${ag.map(a => `<button class="agi" onclick="${a[5].startsWith('@') ? `areaList('${a[5].slice(1)}')` : `go('${a[5]}')`}"><span class="t">${h(a[0] || '—')}</span><span style="flex:1;min-width:0"><b>${h(a[1])}</b><span>${h(a[2])}</span></span><span class="chip ${a[4]}">${h(a[3])}</span></button>`).join('')}</section>
    <section class="card mid"><div class="row ac"><h3 style="margin:0">Work areas</h3><span class="sp"></span><span class="muted" style="font-size:12.5px">Tap a tile to open its list</span></div>
      ${GROUPS4.map(([gname, ks]) => { const T = ks.map(areaTile4).filter(t => !t.money || can('prices')); return T.length ? `<div class="dgrp">${gname}</div><div class="dtiles">${T.map(t => `<button class="dtile" onclick="areaList('${t.k}')"><span class="a">${h(t.name)}<span class="chip ${t.bc}">${h(t.badge)}</span></span><span class="n">${t.n}<small>${h(t.unit)}</small></span><span class="d">${h(t.sub)}</span></button>`).join('')}</div>` : ''; }).join('')}</section>
    <div class="dright">
      <section class="card attn"><h3 style="margin:0 0 4px">Needs attention</h3>${attention4().map(x => `<button class="ali" onclick="${x[2].startsWith('@') ? `areaList('${x[2].slice(1)}')` : `go('${x[2]}')`}"><b>${h(x[0])}</b><span>${h(x[1])}</span></button>`).join('') || '<div class="muted" style="padding:8px 0">All clear.</div>'}</section>
      ${money ? `<section class="card"><div class="row ac"><h3 style="margin:0">Money today</h3><span class="sp"></span><span class="chip c-mut">${h(roleName(ME.role))}</span></div><div class="mny">
        <button onclick="go('cashbook')"><span>Received (${tday.rows.filter(r => r.dir === 'in').length})</span><b>${inr(sum(tday.rows.filter(r => r.dir === 'in'), r => r.amount))}</b></button>
        <button onclick="go('cashbook')"><span>Paid out (${tday.rows.filter(r => r.dir === 'out' && r.kind !== 'deposit').length})</span><b>${inr(sum(tday.rows.filter(r => r.dir === 'out' && r.kind !== 'deposit'), r => r.amount))}</b></button>
        <button onclick="areaList('pay')"><span>To collect (${pay.length})</span><b style="color:var(--bad)">${inr(sum(pay, r => orderTotals(r.o).bal))}</b></button>
        <button onclick="go('cashbook')"><span>Cash in hand</span><b>${inr(tday.expected)}</b></button></div></section>` : ''}
    </div></div>`;
}};
function areaList(k){
  let title, R, cols;
  if(k === 'late'){ title = 'Bills running late'; R = openBills().filter(billLate).map(o => ({o, what: 'Due ' + fmtD(billDue(o)), det: billState(o)[0]})); cols = ['Promised', 'Status']; }
  else if(k === 'outod'){ title = 'Outside work overdue'; R = AREAS4.out.rows().filter(r => r.det.startsWith('Overdue')); cols = AREAS4.out.cols; }
  else { const A = AREAS4[k]; title = A.name; R = A.rows(); cols = A.cols; }
  const A = AREAS4[k] || {};
  R = R.slice().sort(by(r => r.g ? r.g.deliveryDate : r.o ? billDue(r.o) : ''));
  openModal(`<div class="mbar"><b>${h(title)}</b><span class="muted">${R.length} ${R.length === 1 ? 'entry' : 'entries'}${A.stock ? '' : ' · earliest delivery first'}</span><span class="sp"></span>${A.go && VIEWS[A.go] ? `<button onclick="closeModal();go('${A.go}')">Open full page</button>` : ''}<button onclick="closeModal()">Close</button></div>
  <table class="stack"><thead><tr>${A.stock ? '' : `<th>${A.bills ? 'Bill' : 'Garment'}</th><th>Customer</th>`}${cols.map(c => `<th>${h(c)}</th>`).join('')}${A.stock ? '' : '<th>Delivery</th>'}</tr></thead><tbody>
  ${R.map(r => r.i ? `<tr><td><b>${h(r.what)}</b></td><td>${h(r.det)}</td></tr>` : `<tr class="click" onclick="closeModal();go('${r.g ? 'garment-' + r.g.id : 'order-' + r.o.id}')"><td><b>${h(r.g ? r.g.no : r.o.no)}</b>${r.g ? `<div class="muted" style="font-size:12px">${h(r.g.title)}</div>` : ''}</td><td>${h(cust((r.g || r.o).customerId)?.name || '')}</td><td>${h(r.what)}</td><td>${h(r.det)}</td><td>${fmtDs(r.g ? r.g.deliveryDate : billDue(r.o))}${(r.g ? r.g.deliveryDate : billDue(r.o)) < todayISO() ? ' <span class="chip c-bad">Late</span>' : ''}</td></tr>`).join('') || '<tr><td colspan="5" class="empty">Nothing here right now.</td></tr>'}</tbody></table>`, true);
}

/* ---------------- planners ---------------- */
VIEWS.planners = {perm: 'planner', title: 'Planners', fn: () => {
  const tab = UI.ptab || 'delivery', wk = UI.pwk || 0, start = dateAdd(todayISO(), wk * 7), days = [...Array(7)].map((_, i) => dateAdd(start, i)), end = days[6];
  const fM = UI.pm || '', fS = UI.ps || '', alloc = tab !== 'delivery', book = tab === 'blouse' ? 'BL' : tab === 'suit' ? 'ST' : (UI.pb || '');
  const masters = coll('workers').filter(w => w.active !== false && ['stitching', 'cutting'].includes(wKind(w)));
  let items, carried;
  if(!alloc){
    const B = openBills().filter(o => (!book || bookOf(o) === book) && (!fM || billLive(o).some(g => masterOf(g) === fM)) && (!fS || (fS === 'ready' ? billState(o)[2] === 'ready' : fS === 'late' ? billLate(o) : billState(o)[2] !== 'ready')));
    items = B.map(o => ({date: billDue(o), o})); carried = items.filter(x => x.date < start && billState(x.o)[2] !== 'ready');
  } else {
    const G = liveG().filter(g => gBook(g) === book && !['packed'].includes(gPhase(g)) && (!fM || masterOf(g) === fM) && (!fS || (fS === 'open' ? !masterOf(g) : fS === 'done' ? !!masterOf(g) : fS === 'late' ? !masterOf(g) && allocDateOf(g) < todayISO() : true)));
    items = G.map(g => ({date: allocDateOf(g), g})); carried = items.filter(x => x.date < start && !masterOf(x.g));
  }
  const card = x => x.o ? billCard(x.o) : allocCard(x.g);
  const sel = UI.psel || (UI.psel = new Set());
  return `<div class="row ac"><div style="flex:1 1 240px"><div class="muted" style="font-size:13px">Planners</div><h1 style="margin-top:2px">${{delivery: 'Delivery planner', blouse: 'Blouse work allocation', suit: 'Suit work allocation'}[tab]}</h1></div>
    <div class="pills">${[['delivery', 'Delivery'], ['blouse', 'Blouse allocation'], ['suit', 'Suit allocation']].map(([k, l]) => `<button class="${tab === k ? 'on' : ''}" onclick="UI.ptab='${k}';UI.psel=new Set();render()">${l}</button>`).join('')}</div></div>
  <div class="row ac" style="gap:8px;margin:10px 0">
    <button class="sm" onclick="UI.pwk=(UI.pwk||0)-1;render()" aria-label="Previous week">‹ Prev</button><button class="sm" onclick="UI.pwk=0;render()">This week</button><button class="sm" onclick="UI.pwk=(UI.pwk||0)+1;render()" aria-label="Next week">Next ›</button>
    <b style="margin-left:4px">${fmtD(start)} – ${fmtD(end)}</b><span class="sp"></span>
    ${!alloc ? `<select style="width:auto" onchange="UI.pb=this.value;render()">${opt('', 'BL + ST', book)}${opt('BL', 'Blouse bills', book)}${opt('ST', 'Suit bills', book)}</select>` : ''}
    <select style="width:auto" onchange="UI.pm=this.value;render()"><option value="">All masters</option>${masters.map(w => opt(w.id, w.name, fM)).join('')}</select>
    <select style="width:auto" onchange="UI.ps=this.value;render()">${alloc ? opt('', 'All', fS) + opt('open', 'Not allocated', fS) + opt('done', 'Allocated', fS) + opt('late', 'Late', fS) : opt('', 'All status', fS) + opt('open', 'Not ready', fS) + opt('ready', 'Ready', fS) + opt('late', 'Late', fS)}</select>
    <button class="sm" onclick="plannerPDF()">⬇ Print week</button></div>
  <div class="legend"><span><i style="background:#e6f5bd"></i>Ready to deliver</span><span><i style="background:var(--bad)"></i>Late</span><span>${alloc ? `Allocation date = delivery − ${allocLead()} days (change it per garment). Tick cards to allocate several at once.` : 'Earliest delivery first · tap a card for the bill'}</span></div>
  ${alloc && sel.size ? `<div class="card" style="padding:10px 14px;display:flex;gap:8px;align-items:center;flex-wrap:wrap"><b>${sel.size} selected</b><select id="bulkM" style="width:auto">${masters.filter(w => wKind(w) === 'stitching').map(w => opt(w.id, w.name)).join('')}</select><button class="pri sm" onclick="bulkAllocate()">Allocate to master</button><button class="sm ghost" onclick="UI.psel=new Set();render()">Clear</button></div>` : ''}
  ${carried.length ? `<div class="card attn" style="padding:10px 14px"><b class="danger">${alloc ? 'Allocation overdue' : 'Carried over — overdue'} (${carried.length})</b><div class="pcarry">${carried.map(card).join('')}</div></div>` : ''}
  <div class="scroll"><div class="pweek">${days.map(d => { const its = items.filter(x => x.date === d), t = d === todayISO(), off = shopOff(parseD(d));
    return `<div class="pday ${t ? 'today' : ''}"><h4>${t ? 'Today · ' : ''}${parseD(d).toLocaleDateString('en-IN', {weekday: 'short'})} ${fmtDs(d)}</h4><div class="c">${its.length ? `${its.length} ${alloc ? 'garment' : 'bill'}${its.length > 1 ? 's' : ''} · ${sum(its, x => x.o ? sum(activeG(x.o), gq) : gq(x.g))} pcs` : off ? 'Studio closed' : 'Nothing due'}</div>${its.map(card).join('')}</div>`; }).join('')}</div></div>`;
}};
function billCard(o){
  const [l, c, k] = billState(o), gs = activeG(o), late = billLate(o), moved = billLive(o).some(g => promisedOf(g) !== g.deliveryDate);
  return `<button class="pcard ${k === 'ready' ? 'rdy' : ''} ${late ? 'late' : ''}" onclick="go('order-${o.id}')"><b>${h(o.no)}</b> · ${sum(gs, gq)} pcs<span class="nm">${h(cust(o.customerId)?.name || '')}</span><span class="jb">${h(billJob(gs))}</span><span class="ms"><span class="chip ${c}">${h(l)}</span>${moved ? ' <span class="chip c-warn">Date moved</span>' : ''}</span></button>`;
}
function allocCard(g){
  const m = worker(masterOf(g)), sel = (UI.psel || new Set()).has(g.id), late = !m && allocDateOf(g) < todayISO();
  return `<div class="pcard ${late ? 'late' : ''} ${sel ? 'sel' : ''}">${!m ? `<label class="pchk"><input type="checkbox" ${sel ? 'checked' : ''} onchange="UI.psel[this.checked?'add':'delete']('${g.id}');render()" aria-label="Select ${h(g.no)}"></label>` : ''}<button class="plink" onclick="allocModal('${g.id}')"><b>${h(g.no)}</b> · ${gq(g)} pcs<span class="nm">${h(cust(g.customerId)?.name || '')}</span><span class="jb">${h(g.title)}</span>
    <span class="ms">${m ? 'Master: ' + h(m.name) : '<span class="chip c-warn">Not allocated</span>'} · delivers ${fmtDs(g.deliveryDate)}${matPending(g).length ? ` · <span class="danger">${matPending(g).length} material${matPending(g).length > 1 ? 's' : ''} pending</span>` : ''}</span></button></div>`;
}
function allocModal(gid){
  const g = gar(gid), W = coll('workers').filter(w => w.active !== false);
  prompt2(`Allocate ${g.no} · ${g.title}`, [
    {k: 'masterId', label: 'Stitching master', type: 'select', options: [['', '— not allocated —'], ...W.filter(w => wKind(w) === 'stitching').map(w => [w.id, w.name])], value: masterOf(g)},
    {k: 'cutterId', label: 'Cutting master', type: 'select', options: [['', '—'], ...W.filter(w => wKind(w) === 'cutting').map(w => [w.id, w.name])], value: cutterOf(g)},
    {k: 'allocDate', label: `Allocation date (default ${fmtD(allocDefault(g))})`, type: 'date', value: allocDateOf(g)},
    {k: 'deliveryDate', label: `Delivery date (promised ${fmtD(promisedOf(g))})`, type: 'date', value: g.deliveryDate},
    {k: 'reason', label: 'Reason if a date changes', full: true}], x => {
    if(x.deliveryDate !== g.deliveryDate && !x.reason.trim()) return toast('Give a reason for moving the delivery date', 'bad');
    const before = clone(g); setMaster(g, x.masterId, x.cutterId);
    g.allocDate = x.allocDate && x.allocDate !== allocDefault(g) ? x.allocDate : '';
    if(x.deliveryDate !== g.deliveryDate){ g.dateMoves = g.dateMoves || []; g.dateMoves.push({at: nowISO(), by: meName(), from: g.deliveryDate, to: x.deliveryDate, reason: x.reason}); g.deliveryDate = x.deliveryDate; }
    gLog(g, 'Allocation / dates updated' + (x.reason ? ': ' + x.reason : ''), before); actLog('Allocation', `${g.no} → ${worker(x.masterId)?.name || 'not allocated'}`); save(); render(); toast('Saved', 'ok');
  }, 'Save');
}
function setMaster(g, mid, cid){
  g.masterId = mid || ''; if(cid !== undefined) g.cutterId = cid || '';
  g.steps.forEach(s => { if(s.status === 'done') return; if(s.stageId === 'stitch' || s.stageId === 'finish') s.workerId = mid || ''; if(s.stageId === 'cut' && cid !== undefined) s.workerId = cid || ''; });
  if(mid && g.location === 'Front desk') g.location = 'With master';
}
function bulkAllocate(){
  const mid = document.getElementById('bulkM').value, ids = [...UI.psel];
  ids.forEach(id => { const g = gar(id), before = clone(g); setMaster(g, mid); gLog(g, 'Allocated to ' + (worker(mid)?.name || ''), before); });
  actLog('Bulk allocation', `${ids.length} garments → ${worker(mid)?.name}`); UI.psel = new Set(); save(); render(); toast(`${ids.length} garment${ids.length > 1 ? 's' : ''} allocated to ${worker(mid)?.name}`, 'ok');
}
async function plannerPDF(){
  const tab = UI.ptab || 'delivery', start = dateAdd(todayISO(), (UI.pwk || 0) * 7), end = dateAdd(start, 6), doc = new PDFDoc({landscape: true});
  await pdfHeader(doc, {delivery: 'DELIVERY PLANNER', blouse: 'BLOUSE WORK ALLOCATION', suit: 'SUIT WORK ALLOCATION'}[tab], [`${fmtD(start)} – ${fmtD(end)}`, `Printed ${fmtDT(nowISO())}`]);
  const rows = [];
  for(let i = 0; i < 7; i++){ const d = dateAdd(start, i);
    const its = tab === 'delivery' ? openBills().filter(o => billDue(o) === d).map(o => [o.no, cust(o.customerId)?.name || '', cust(o.customerId)?.phone || '', billJob(activeG(o)), String(sum(activeG(o), gq)), [...new Set(billLive(o).map(g => worker(masterOf(g))?.name).filter(Boolean))].join(', '), billState(o)[0]])
      : liveG().filter(g => gBook(g) === (tab === 'blouse' ? 'BL' : 'ST') && allocDateOf(g) === d && gPhase(g) !== 'packed').map(g => [g.no, cust(g.customerId)?.name || '', cust(g.customerId)?.phone || '', g.title, String(gq(g)), worker(masterOf(g))?.name || '—', 'Delivers ' + fmtDs(g.deliveryDate) + (matPending(g).length ? ' · materials pending' : '')]);
    if(its.length){ rows.push({_section: `${fmtD(d)} · ${parseD(d).toLocaleDateString('en-IN', {weekday: 'long'})}`}); its.forEach(r => rows.push(r)); } }
  doc.table([{t: 'Bill / garment', w: 1.1}, {t: 'Customer', w: 1.6}, {t: 'Mobile', w: 1.2}, {t: 'Job', w: 2.2}, {t: 'Qty', w: 0.5, align: 'right'}, {t: 'Master', w: 1.2}, {t: 'Status', w: 1.6}], rows, {size: 9});
  await openPDF(doc, `${tab}-planner-${start}.pdf`);
}
