/* =====================================================================
   ui_bill4.js : BL / ST bills — charge lines (rate-master presets + Other),
                 bill page, revisions, cancel with reason, issue / preview /
                 PDF / WhatsApp, and the Rate master
   ===================================================================== */
/* ---------------- charge lines editor (used in new bill and in revisions) ---------------- */
function chargesEditor(L, path, root, tplId, i){
  L = L || [];
  const presets = RATES().filter(r => (r.tplId === tplId || r.tplId === '*') && num(r.charge) > 0 && !L.some(c => c.work === r.work));
  return `<div class="chg"><div class="row ac"><h3 style="margin:0">Charges on the bill</h3><span class="muted" style="font-size:12.5px">Presets come from the Rate master — change any amount for this customer.</span><span class="sp"></span>
    <select onchange="if(this.value){addCharge('${root}','${path}','${tplId}',this.value);this.value=''}" style="width:auto"><option value="">+ Add a preset charge…</option>${presets.map(r => opt(r.work, `${workName(r.work)} · ${inr(r.charge)}/${r.unit}`)).join('')}</select>
    <button class="sm" onclick="addCharge('${root}','${path}','${tplId}','')">+ Other charge</button></div>
  <table class="ed" style="margin-top:6px"><thead><tr><th>Description</th><th>Bill column</th><th class="n" style="width:80px">Qty</th><th class="n" style="width:110px">Rate ₹</th><th class="n" style="width:110px">Amount</th><th style="width:40px"></th></tr></thead><tbody>
  ${L.map((c, k) => `<tr><td><input data-root="${root}" data-p="${path}.${k}.desc" value="${v(c.desc)}"></td><td><select data-root="${root}" data-p="${path}.${k}.head">${ST().heads.map(hd => opt(hd.id, hd.name, c.head)).join('')}</select></td>
    <td><input type="number" step="any" data-root="${root}" data-p="${path}.${k}.qty" value="${v(c.qty)}" style="text-align:right"></td><td><input type="number" step="any" data-root="${root}" data-p="${path}.${k}.rate" value="${v(c.rate)}" style="text-align:right">${c.work && can('rates') && num(c.rate) !== num((rateFor(tplId, c.work) || {}).charge) ? `<button class="linkbtn" onclick="saveChargeRate('${root}','${path}.${k}','${tplId}')" title="Use this rate for every ${h(tpl(tplId)?.name || '')}">save as preset</button>` : ''}</td>
    <td class="n" data-camt="${path}.${k}">${inr(num(c.qty) * num(c.rate))}</td><td><button class="sm ghost danger" onclick="rmCharge('${root}','${path}',${k})" aria-label="Remove charge">✕</button></td></tr>`).join('') || '<tr><td colspan="6" class="muted">No charges yet — add a preset or an Other charge.</td></tr>'}
  <tr><td colspan="4" style="text-align:right"><b>Total for this article</b></td><td class="n"><b data-ctot="${path}">${inr(sum(L, c => num(c.qty) * num(c.rate)))}</b></td><td></td></tr></tbody></table>
  ${L.some(c => !num(c.rate)) && !can('rates') ? '<div class="hint">A charge has no rate. Ask the owner to set it in the Rate master, or enter it here.</div>' : ''}</div>`;
}
function chargeRoot(root){ return rootOf(root); }
function addCharge(root, path, tplId, work){
  const RT = chargeRoot(root); if(!Array.isArray(getPath(RT, path))) setPath(RT, path, []);
  const L = getPath(RT, path), r = work ? rateFor(tplId, work) : null, w = WORKS.find(x => x[0] === work);
  const gq0 = num(getPath(chargeRoot(root), path.replace(/\.charges$/, '.qty'))) || 1;
  L.push({id: uid('ch'), work: work || '', head: w ? w[2] : 'other', desc: w ? w[1] : '', qty: r && r.unit === 'metre' ? 0 : gq0, rate: r ? num(r.charge) : 0});
  rerenderCharges(root);
}
function rmCharge(root, path, k){ getPath(chargeRoot(root), path).splice(k, 1); rerenderCharges(root); }
function rerenderCharges(root){ if(root === 'EDIT') softRender(); else if(root === 'CH') openChargesModal(UI.ch._gid); else render(); }
function saveChargeRate(root, cpath, tplId){
  const c = getPath(chargeRoot(root), cpath), r = RATES().find(x => x.tplId === tplId && x.work === c.work);
  if(r){ r.charge = num(c.rate); } else RATES().push({id: uid('rt'), tplId, work: c.work, unit: 'piece', charge: num(c.rate), wage: 0});
  actLog('Rate master updated from bill', `${tpl(tplId)?.name || tplId} · ${workName(c.work)} = ${inr(c.rate)}`); save(); toast('Saved in the Rate master', 'ok'); rerenderCharges(root);
}
/* revise one garment's charges after booking */
function openChargesModal(gid){
  const g = gar(gid); if(!UI.ch || UI.ch._gid !== gid) UI.ch = {_gid: gid, charges: clone(g.charges || [])};
  openModal(`<div class="mbar"><b>Charges · ${h(g.no)} ${h(g.title)}</b><span class="sp"></span><button onclick="UI.ch=null;closeModal()">Cancel</button><button class="pri" onclick="saveChargesModal()">Save changes</button></div>
  ${chargesEditor(UI.ch.charges, 'charges', 'CH', g.tplId)}<label style="margin-top:10px">Reason for the change</label><input id="chWhy" placeholder="e.g. Customer added piping; rate agreed at trial">`, true);
}
function saveChargesModal(){
  const g = gar(UI.ch._gid), why = document.getElementById('chWhy').value.trim(), o = ord(g.orderId), before = clone(g);
  if(lastBill(o) && !why) return toast('This bill was already issued — give a reason for the change', 'bad');
  g.charges = UI.ch.charges; UI.ch = null; gLog(g, 'Charges revised' + (why ? ': ' + why : ''), before); o.history.push({at: nowISO(), by: meName(), action: `Charges revised on ${g.no}${why ? ': ' + why : ''}`, changes: []});
  actLog('Charges revised', `${g.no} · ${why}`); closeModal(); save(); render(); toast('Saved. Issue an updated bill to send the customer the new amounts.', 'ok');
}
function cancelItem(gid){
  const g = gar(gid);
  prompt2(`Cancel ${g.no} · ${g.title}?`, [{k: 'reason', label: 'Reason (kept on the bill history)', required: true, full: true}], x => {
    if(!x.reason.trim()) return toast('Give a reason', 'bad');
    const before = clone(g), o = ord(g.orderId); g.status = 'cancelled'; g.cancel = {at: nowISO(), by: meName(), reason: x.reason};
    gLog(g, 'Item cancelled: ' + x.reason, before); o.history.push({at: nowISO(), by: meName(), action: `${g.no} cancelled: ${x.reason}`, changes: []}); actLog('Item cancelled', `${g.no} · ${x.reason}`);
    save(); render(); toast('Item cancelled. The bill total no longer includes it.', 'ok');
  }, 'Cancel item');
}

/* ---------------- bill versions ---------------- */
const billVersions = o => coll('invoices').filter(i => i.orderId === o.id).sort(by(i => i.version || 1));
const lastBill = o => billVersions(o).slice(-1)[0];
function billSnapshot(o){
  const ids = activeG(o).map(g => g.id), prevDB = DB.invoices;
  const x = makeInvoice(o, ids, todayISO(), o.no, {id: '__preview', no: o.no, history: []});
  DB.invoices = prevDB; x._preview = true; return x;
}
function billChanged(o){ const b = lastBill(o); if(!b) return true; const s = billSnapshot(o); return b.total !== s.total || b.blocks.length !== s.blocks.length || JSON.stringify(b.blocks.map(x => x.lines.map(l => l.amount))) !== JSON.stringify(s.blocks.map(x => x.lines.map(l => l.amount))); }
async function issueBill(oid){
  const o = ord(oid), V = billVersions(o), n = V.length + 1, ids = activeG(o).map(g => g.id);
  if(!ids.length) return toast('No items on this bill', 'bad');
  const i = makeInvoice(o, ids, todayISO(), o.no + (n > 1 ? '-R' + (n - 1) : '')); i.version = n; i.billNo = o.no;
  ids.forEach(id => gar(id).invoiceId = i.id);
  actLog(n > 1 ? 'Updated bill issued' : 'Bill issued', `${i.no} · ${inr(i.total)}`); save(); closeModal(); render(); viewInvoice(i.id);
  toast(n > 1 ? `Updated bill ${i.no} issued — earlier version kept` : `Bill ${i.no} issued`, 'ok');
}
function previewBill(oid){ viewInvoice(billSnapshot(ord(oid))); }
async function waBill(iid){
  const i = inv(iid), o = ord(i.orderId), c = cust(o.customerId), T = orderTotals(o), s = ST();
  const text = `Namaste ${c.name.split(' ')[0]}! ${i.version > 1 ? 'Your updated bill' : 'Your bill'} ${i.no} from ${s.shop}.\n${i.blocks.map(b => `• ${b.title} × ${b.qty} — ${inr(b.total)}`).join('\n')}\nTotal ${inr(i.total)} · Paid ${inr(T.paid)} · Balance ${inr(Math.max(0, T.bal))}\nDelivery: ${invNotes(i).find(n => n[0] === 'Delivery date')?.[1] || ''}\nThe PDF bill is attached. Thank you!`;
  await invoicePDF(iid);
  coll('msgLog').push({id: uid('ml'), at: nowISO(), orderId: o.id, customerId: c.id, to: c.whatsapp || c.phone, channel: 'WhatsApp', tplName: 'E-bill ' + i.no, text, by: meName()});
  (i.sent = i.sent || []).push({at: nowISO(), by: meName(), to: c.whatsapp || c.phone}); actLog('Bill sent on WhatsApp', i.no); save();
  const a = document.createElement('a'); a.href = waLink(c.whatsapp || c.phone, text); a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove();
  toast('PDF downloaded — attach it in the WhatsApp chat that opened', 'info');
}

/* ---------------- bill page ---------------- */
VIEWS.order = {perm: 'orders', title: 'Bill', parent: 'orders', fn: (id) => {
  const o = ord(id); if(!o) return '<div class="card">Bill not found.</div>';
  const c = cust(o.customerId) || {}, gs = garmentsOf(o.id), T = orderTotals(o), prices = can('prices'), V = billVersions(o), last = V.slice(-1)[0], changed = last && billChanged(o);
  const [bs, bc] = billLive(o).length ? billState(o) : ['Delivered', 'c-mut'];
  const bel = BEL().filter(b => b.orderId === o.id), edit = can('orders.edit') && o.status !== 'cancelled', rev = can('bill.revise') && o.status !== 'cancelled';
  return `<div class="row ac"><div><div class="muted"><a href="#orders">← Bills & orders</a></div><h1>${h(o.no)} <span class="chip c-mut" style="font-size:12px;vertical-align:middle">${h(BOOKS[bookOf(o)])}${o.kind && o.kind !== 'order' ? ' · ' + h(ORDER_KINDS[o.kind]) : ''}</span> <span class="chip ${o.status === 'cancelled' ? 'c-bad' : bc}" style="vertical-align:middle">${o.status === 'cancelled' ? 'Cancelled' : bs}</span></h1>
    <div class="sub"><a href="#customer-${c.id}">${h(c.name || '')}</a> · ${h(c.phone || '')} · booked ${fmtD(o.created)} · delivery ${fmtD(billDue(o))}${o.deliveryTime ? ' ' + h(o.deliveryTime) : ''}${o.urgent ? ' · <b class="danger">URGENT</b>' : ''}</div></div><span class="sp"></span>
    <button onclick="previewBill('${o.id}')">👁 Preview bill</button>${can('billing') && o.status !== 'cancelled' ? `<button class="${!last || changed ? 'pri' : ''}" onclick="issueBill('${o.id}')">${last ? 'Issue updated bill' : 'Issue bill'}</button>` : ''}${prices && can('billing') ? `<button onclick="receivePayment('${c.id}','${o.id}')">₹ Record payment</button>` : ''}${edit ? `<button onclick="newOrder('','${o.id}')">+ Add garments</button>` : ''}</div>
  ${changed ? `<div class="flag gold">The bill has changed since ${h(last.no)} was issued (${fmtD(last.date)}). Issue an updated bill to send the customer the new amounts — the earlier one stays on record.</div>` : ''}
  ${prices ? `<div class="kpis">${kpi('Items', gs.filter(g => g.status !== 'cancelled').length + ' · ' + sum(activeG(o), gq) + ' pcs')}${kpi('Bill total', inr(T.total))}${kpi('Paid', inr(T.paid), 'ok')}${kpi('Balance', inr(Math.max(0, T.bal)), T.bal > 0.5 ? 'bad' : 'ok')}</div>` : ''}
  <div class="card"><div class="row ac"><h3 style="margin:0">Items</h3><span class="sp"></span>${edit ? `<button class="sm" onclick="editOrderHeader('${o.id}')">✎ Bill details</button>` : ''}</div>
    <table class="stack" style="margin-top:8px"><thead><tr><th>Item</th><th>For</th><th class="n">Qty</th><th>Delivery</th><th>Now</th>${prices ? '<th class="n">Amount</th>' : ''}<th></th></tr></thead><tbody>
    ${gs.map(g => `<tr class="${g.status === 'cancelled' ? 'dim' : ''}"><td><a href="#garment-${g.id}"><b>${h(g.no)}</b> ${h(g.title)}</a>${g.cancel ? `<div class="danger" style="font-size:12px">Cancelled: ${h(g.cancel.reason)}</div>` : ''}</td><td>${h(memLabel(g.customerId, g.memberId, true) || '—')}</td><td class="n">${gq(g)}</td>
      <td>${fmtDs(g.deliveryDate)}${promisedOf(g) !== g.deliveryDate ? `<div class="muted" style="font-size:11.5px">promised ${fmtDs(promisedOf(g))}</div>` : ''}</td><td>${g.status === 'cancelled' ? '<span class="chip c-mut">Cancelled</span>' : phaseChip(g)}<div class="muted" style="font-size:11.5px">${h(g.location || '')}</div></td>
      ${prices ? `<td class="n">${g.status === 'cancelled' ? '—' : inr(garmentBill(g, o).total)}</td>` : ''}<td style="white-space:nowrap">${prices && rev && g.status !== 'cancelled' && gStatus(g) !== 'delivered' ? `<button class="sm" onclick="UI.ch=null;openChargesModal('${g.id}')">Charges</button>` : ''}${rev && g.status !== 'cancelled' && gStatus(g) !== 'delivered' ? `<button class="sm ghost danger" onclick="cancelItem('${g.id}')">Cancel item</button>` : ''}</td></tr>`).join('')}</tbody></table></div>
  <div class="grid2">
    <div class="card"><h3>Payments</h3>${(o.payments || []).length ? `<table class="stack"><thead><tr><th>Date</th><th>Type</th><th>Mode</th><th>Ref.</th><th class="n">Amount</th></tr></thead><tbody>${o.payments.slice().sort(by(p => p.date)).map(p => `<tr><td>${fmtD(p.date)}</td><td>${h(payLabel(p))}${p.groupNo ? `<div class="muted" style="font-size:11.5px">Part of ${h(p.groupNo)}</div>` : ''}</td><td>${h(p.mode || '')}</td><td>${h(p.txn || p.receiptNo || '')}</td><td class="n">${prices ? inr(p.amount) : '•••'}</td></tr>`).join('')}</tbody></table>` : '<div class="muted">No payment yet.</div>'}</div>
    <div class="card"><h3>Bills issued</h3>${V.length ? `<table class="stack"><thead><tr><th>Bill</th><th>Date</th><th class="n">Total</th><th>Sent</th><th></th></tr></thead><tbody>${V.slice().reverse().map(i => `<tr><td><b>${h(i.no)}</b>${i === last ? ' <span class="chip c-ok">Latest</span>' : ' <span class="chip c-mut">Earlier</span>'}</td><td>${fmtD(i.date)}</td><td class="n">${prices ? inr(i.total) : '•••'}</td><td>${(i.sent || []).length ? 'WhatsApp ' + fmtDs(i.sent.slice(-1)[0].at) : '—'}</td><td><button class="sm" onclick="viewInvoice('${i.id}')">View</button></td></tr>`).join('')}</tbody></table>` : '<div class="muted">Not issued yet. Use Preview bill, then Issue bill.</div>'}</div></div>
  <div class="card"><div class="row ac"><h3 style="margin:0">Customer belongings received with this bill</h3><span class="sp"></span>${can('belongings') ? `<button class="sm" onclick="addBelonging('${c.id}','${o.id}')">+ Add item</button>` : ''}</div>
    ${bel.length ? belTable(bel) : '<div class="muted" style="margin-top:6px">None. Record any reference blouse, saree or sample the customer leaves with us — it prints on the bill and is checked at delivery.</div>'}</div>
  <div class="grid2"><div class="card"><h3>Notes</h3><div><span class="muted">On the bill:</span> ${h(o.billNote || '—')}</div><div style="margin-top:6px"><span class="muted">Internal (job cards only):</span> ${h(o.instructions || '—')}</div></div>
  <div class="card"><h3>Bill history</h3>${histHTML(o.history)}${edit ? `<div class="row" style="margin-top:10px"><span class="sp"></span><button class="sm ghost danger" onclick="cancelOrder('${o.id}')">Cancel bill</button></div>` : o.status === 'cancelled' && can('orders.edit') ? `<button class="sm" onclick="reopenOrder('${o.id}')">Reopen</button>` : ''}</div></div>`;
}};

/* ---------------- bills list (book filter, earliest delivery first) ---------------- */
VIEWS.orders = {perm: 'orders', title: 'Bills & orders', fn: () => {
  const f = UI.of || 'open', b = UI.ob || '', q = (UI.oq || '').toLowerCase();
  const L = coll('orders').filter(o => (!b || bookOf(o) === b) && (f === 'all' || (f === 'open' ? o.status !== 'cancelled' && billLive(o).length : f === 'ready' ? billLive(o).length && billState(o)[2] === 'ready' : f === 'late' ? billLate(o) : f === 'due' ? orderTotals(o).bal > 0.5 && o.status !== 'cancelled' : f === 'cancelled' ? o.status === 'cancelled' : !billLive(o).length && o.status !== 'cancelled')) && (!q || `${o.no} ${cust(o.customerId)?.name} ${cust(o.customerId)?.phone}`.toLowerCase().includes(q))).sort(by(o => (billLive(o).length ? '0' : '1') + billDue(o)));
  const tabs = [['open', 'Open'], ['ready', 'Ready'], ['late', 'Late'], ['due', 'Balance due'], ['done', 'Delivered'], ['cancelled', 'Cancelled'], ['all', 'All']];
  return `<div class="row ac"><div><h1>Bills & orders</h1><div class="sub">Blouse bills (BL) and suit bills (ST), earliest committed delivery first.</div></div><span class="sp"></span>${can('orders.edit') ? `<button class="pri" onclick="newOrder('','','BL')">+ Blouse bill</button><button class="pri" onclick="newOrder('','','ST')">+ Suit bill</button><button onclick="newOrder('','','BL','alteration')">+ Alteration</button><button onclick="newOrder('','','BL','service')">+ Service</button>` : ''}</div>
  <div class="card"><div class="row ac" style="gap:8px"><input placeholder="Bill no., name or mobile…" value="${v(UI.oq)}" oninput="UI.oq=this.value;clearTimeout(window._oqt);window._oqt=setTimeout(()=>{softRender();const i=document.querySelector('main input');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}},250)" style="max-width:280px"><select style="width:auto" onchange="UI.ob=this.value;render()">${opt('', 'BL + ST', b)}${opt('BL', 'Blouse bills', b)}${opt('ST', 'Suit bills', b)}</select><span class="sp"></span><button class="sm" onclick="saveCSV('bills.csv',[['Bill','Book','Customer','Mobile','Job','Units','Delivery','Status','Total','Paid','Balance'],...coll('orders').map(o=>{const T=orderTotals(o);return [o.no,bookOf(o),cust(o.customerId)?.name,cust(o.customerId)?.phone,billJob(activeG(o)),sum(activeG(o),gq),billDue(o),billLive(o).length?billState(o)[0]:'Delivered',T.total,T.paid,T.bal]})])">⬇ CSV</button></div>
  <div class="tabs" style="margin:10px 0">${tabs.map(([k, l]) => `<button class="${f === k ? 'on' : ''}" onclick="UI.of='${k}';render()">${l}</button>`).join('')}</div>
  <table class="stack"><thead><tr><th>Bill</th><th>Customer</th><th>Job</th><th class="n">Units</th><th>Delivery</th><th>Status</th>${can('prices') ? '<th class="n">Balance</th>' : ''}</tr></thead><tbody>
  ${L.map(o => { const [l, c] = o.status === 'cancelled' ? ['Cancelled', 'c-bad'] : billLive(o).length ? billState(o) : ['Delivered', 'c-mut'], T = orderTotals(o);
    return `<tr class="click" onclick="go('order-${o.id}')"><td><b>${h(o.no)}</b>${o.kind && o.kind !== 'order' ? `<div class="muted" style="font-size:11.5px">${h(ORDER_KINDS[o.kind])}</div>` : ''}</td><td>${h(cust(o.customerId)?.name || '')}<div class="muted" style="font-size:12px">${h(cust(o.customerId)?.phone || '')}</div></td><td>${h(billJob(activeG(o)))}</td><td class="n">${sum(activeG(o), gq)}</td><td>${dateChip(billDue(o), !billLive(o).length)}</td><td><span class="chip ${c}">${h(l)}</span></td>${can('prices') ? `<td class="n">${T.bal > 0.5 ? inr(T.bal) : '—'}</td>` : ''}</tr>`; }).join('') || '<tr><td colspan="7" class="empty">No bills</td></tr>'}</tbody></table></div>`;
}};

/* ---------------- rate master ---------------- */
VIEWS.rates = {perm: 'rates', title: 'Rate master', fn: () => {
  syncWorkLog();
  const fa = UI.ra ?? '', R = RATES().filter(r => !fa || r.tplId === fa).sort(by(r => (r.tplId === '*' ? 'zz' : tpl(r.tplId)?.name || '') + workName(r.work)));
  const miss = coll('work').filter(w => w.missingRate);
  return `<div class="row ac"><div><h1>Rate master</h1><div class="sub">For each article and work: the <b>customer charge</b> (preset on bills, editable per bill) and the <b>worker wage</b> (used for weekly wages when the work is marked done).</div></div><span class="sp"></span><button class="pri" onclick="addRate()">+ Add rate</button></div>
  ${miss.length ? `<div class="flag gold"><b>${miss.length} completed job${miss.length > 1 ? 's have' : ' has'} no wage rate:</b> ${[...new Set(miss.map(w => `${tpl(w.tplId)?.name?.split(' (')[0] || w.tplId} · ${workName(w.work)}`))].join(', ')}. Set the wage below, then <button class="sm" onclick="applyRatesToWork()">apply to these jobs</button></div>` : ''}
  <div class="card"><div class="row ac"><select style="width:auto" onchange="UI.ra=this.value;render()">${opt('', 'All articles', fa)}${opt('*', 'Any article (general services)', fa)}${coll('templates').map(t => opt(t.id, t.name, fa)).join('')}</select><span class="sp"></span><button class="sm" onclick="saveCSV('rate-master.csv',[['Article','Work','Unit','Customer charge','Worker wage'],...RATES().map(r=>[r.tplId==='*'?'Any':tpl(r.tplId)?.name,workName(r.work),r.unit,r.charge,r.wage])])">⬇ CSV</button></div>
  <table class="ed stack" style="margin-top:8px"><thead><tr><th>Article</th><th>Work</th><th style="width:110px">Unit</th><th class="n" style="width:140px">Customer charge ₹</th><th class="n" style="width:140px">Worker wage ₹</th><th style="width:40px"></th></tr></thead><tbody>
  ${R.map(r => { const k = RATES().indexOf(r); return `<tr><td>${r.tplId === '*' ? '<i>Any article</i>' : h(tpl(r.tplId)?.name || r.tplId)}</td><td>${h(workName(r.work))}</td>
    <td><select data-root="ST" data-p="rates.${k}.unit">${opt('piece', 'per piece', r.unit)}${opt('metre', 'per metre', r.unit)}${opt('hour', 'per hour', r.unit)}</select></td>
    <td><input type="number" step="any" data-root="ST" data-p="rates.${k}.charge" value="${v(r.charge)}" style="text-align:right"></td><td><input type="number" step="any" data-root="ST" data-p="rates.${k}.wage" value="${v(r.wage)}" style="text-align:right"></td>
    <td><button class="sm ghost danger" onclick="ask('Remove this rate?',()=>{ST().rates.splice(${k},1);save();render()})" aria-label="Remove">✕</button></td></tr>`; }).join('') || '<tr><td colspan="6" class="empty">No rates</td></tr>'}</tbody></table>
  <div class="hint">Changing a rate affects new bills and work done from now on. Bills already made and wages already worked out keep their old rates.</div></div>`;
}};
function addRate(){
  prompt2('Add a rate', [{k: 'tplId', label: 'Article', type: 'select', options: [['*', 'Any article (general service)'], ...coll('templates').map(t => [t.id, t.name])], value: UI.ra || ''}, {k: 'work', label: 'Work', type: 'select', options: WORKS.map(w => [w[0], w[1]])}, {k: 'unit', label: 'Unit', type: 'select', options: [['piece', 'per piece'], ['metre', 'per metre'], ['hour', 'per hour']]}, {k: 'charge', label: 'Customer charge ₹', type: 'number'}, {k: 'wage', label: 'Worker wage ₹', type: 'number'}], x => {
    if(RATES().some(r => r.tplId === x.tplId && r.work === x.work)) return toast('This article already has a rate for that work — change it in the table', 'bad');
    RATES().push({id: uid('rt'), tplId: x.tplId, work: x.work, unit: x.unit, charge: num(x.charge), wage: num(x.wage)}); actLog('Rate added', `${x.tplId === '*' ? 'Any' : tpl(x.tplId)?.name} · ${workName(x.work)}`); save(); render();
  }, 'Add');
}
function applyRatesToWork(){
  let n = 0; coll('work').filter(w => w.missingRate).forEach(w => { const r = rateFor(w.tplId, w.work); if(r && num(r.wage)){ w.rate = num(r.wage); w.unit = r.unit; w.amount = r2(w.rate * num(w.qty)); w.missingRate = false; n++; } });
  actLog('Wage rates applied to completed work', n + ' jobs'); save(); render(); toast(n ? `${n} job${n > 1 ? 's' : ''} updated` : 'Set a wage above zero first', n ? 'ok' : 'bad');
}
