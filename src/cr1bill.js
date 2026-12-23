/* =====================================================================
   cr1bill.js : the bill for a visit — generate / update with a new TD
                number, advance with transaction details, committed date,
                urgent articles, delivered tap (PRD 04.3 C1–C7). The bill
                PDF keeps the v4 format (pdfdocs.js invoicePDF).
   ===================================================================== */
const _makeInvoiceV4 = makeInvoice;
makeInvoice = function(o, gids, date, no, existing){
  const x = _makeInvoiceV4.apply(this, arguments);
  if(CR1()) x.blocks.forEach(b => { const g = gar(b.gid); if(g && !String(b.title).startsWith(g.no)) b.title = `${g.no} · ${b.title}${g.urgent ? ' (U)' : ''}`; });   // PRD 04.3 C3, C6
  return x;
};
const _invNotesV4 = invNotes;
invNotes = function(i){
  if(!CR1()) return _invNotesV4(i);
  const o = ord(i.orderId), gs = (i.garmentIds || []).map(gar).filter(Boolean), U = gs.filter(g => g.urgent), R = [];
  R.push(['Delivery date', fmtD(o.commitDate || billDue(o)) + (o.deliveryTime ? ' · ' + o.deliveryTime : '')]);
  if(gs.length && U.length === gs.length) R.push(['Priority', 'Urgent order']);
  else U.forEach(g => R.push(['U ' + g.no, `${tplShort(g.tplId)} — delivery ${fmtD(g.deliveryDate)}`]));
  const bel = gs.filter(g => g.belongText).map(g => `${g.belongText} (${g.no})`); if(bel.length) R.push(['Received from you', bel.join('; ')]);
  if(o.billNote) R.push(['Instructions', o.billNote]);
  if(ST().invoiceNote) R.push(['Note', ST().invoiceNote]);
  return R;
};
/* generate / update (PRD 04.3 C2, C4) */
const _issueBillV4 = issueBill;
issueBill = async function(oid){
  if(!CR1()) return _issueBillV4(oid);
  const o = ord(oid), V = billVersions(o), last = V.slice(-1)[0], ids = activeG(o).map(g => g.id);
  if(!ids.length) return toast('No job cards on this bill', 'bad');
  let no = o.no;
  if(last){ no = await nextTD(); last.cancelled = {at: nowISO(), by: meName(), replacedBy: no}; (o.prevNos = o.prevNos || []).push(o.no); o.no = no;
    o.history.push({at: nowISO(), by: meName(), action: `Bill ${last.no} cancelled — replaced by ${no}`, changes: []}); }
  const i = makeInvoice(o, ids, todayISO(), no); i.version = V.length + 1; i.billNo = no; if(last) i.replaces = last.no;
  ids.forEach(id => gar(id).invoiceId = i.id); UI.genOpen = false; UI.gbAdv = null;
  actLog(last ? 'Bill updated' : 'Bill generated', `${no}${last ? ' replaces ' + last.no : ''} · ${inr(i.total)}`); save(); closeModal(); render(); viewInvoice(i.id);
  toast(last ? `${no} issued — ${last.no} is cancelled and kept on record` : `Bill ${no} generated`, 'ok');
};
async function cr1Generate(oid){
  const o = ord(oid), g = id => document.getElementById(id), disc = num(g('gbDisc').value), cd = g('gbDate').value, adv = UI.gbAdv || 'none';
  if(disc < 0) return toast('Discount cannot be negative', 'bad');
  if(!cd) return toast('Enter the committed delivery date', 'bad');
  let pay = null;
  if(adv !== 'none'){ const amt = num(g('gbAmt').value), date = g('gbPDate').value, md = readMode('gbMode'); if(!md) return;   // PRD 09.1: txn no., date, amount mandatory for non-cash
    if(!(amt > 0)) return toast('Enter the advance amount', 'bad'); if(!date) return toast('Enter the payment date', 'bad'); if(!canTouchDate(date)) return toast('That day is already closed — ask the owner', 'bad');
    pay = {amt, date, md}; }
  const before = clone(o); o.discount = disc; o.referral = 0; o.commitDate = cd; o.billNote = g('gbNote').value.trim();
  const T = orderTotals(o); if(pay && pay.amt > T.bal + 0.5){ Object.assign(o, before); return toast(`The advance is more than the balance (${inr(T.bal)})`, 'bad'); }
  if(pay){ const n = await nextNo('rcpt'); o.payments.push({id: uid('p'), date: pay.date, amount: r2(pay.amt), mode: pay.md.mode, txn: pay.md.txn, type: o.payments.length ? 'instalment' : 'advance', note: 'At billing', receiptNo: ST().rcptPrefix + String(n).padStart(4, '0'), by: meName()}); }
  await issueBill(oid);
}
function gbAdvSet(k, oid){ UI.gbAdv = k; const T = orderTotals(ord(oid)), d = num(document.getElementById('gbDisc').value), bal = r2(T.sub - d - T.paid);
  document.querySelectorAll('.gbadv button').forEach(b => b.classList.toggle('on', b.dataset.k === k)); document.getElementById('gbPay').style.display = k === 'none' ? 'none' : '';
  if(k === 'full') document.getElementById('gbAmt').value = Math.max(0, bal); gbBal(oid); }
function gbBal(oid){ const T = orderTotals(ord(oid)), d = num(document.getElementById('gbDisc').value), a = UI.gbAdv && UI.gbAdv !== 'none' ? num(document.getElementById('gbAmt').value) : 0, el = document.getElementById('gbBal');
  if(el) el.innerHTML = `Payable <b>${inr(T.sub - d)}</b> · Paid <b>${inr(T.paid + a)}</b> · Balance <b style="color:var(--bad)">${inr(Math.max(0, T.sub - d - T.paid - a))}</b>`; }
function cr1Deliver(oid){
  const o = ord(oid), L = billLive(o), R = L.filter(g => gPhase(g) === 'packed');
  if(!R.length) return toast('No article on this bill has passed QC yet', 'bad');
  ask(`Mark ${R.length} article${R.length > 1 ? 's' : ''} delivered (${R.map(g => g.no).join(', ')})?${R.length < L.length ? ` ${L.length - R.length} not yet QC-passed stay open.` : ''}${orderTotals(o).bal > 0.5 ? ` Balance ${inr(orderTotals(o).bal)} still to collect.` : ''}`, () => {
    R.forEach(g => { const before = clone(g); g.delivery = Object.assign(g.delivery || {}, {delivered: {at: nowISO(), by: meName(), receivedBy: cust(o.customerId)?.name || '', relation: 'Self', notes: '', collected: 0}}); g.location = 'Delivered'; gLog(g, 'Delivered', before); });
    o.history.push({at: nowISO(), by: meName(), action: `Delivered: ${R.map(g => g.no).join(', ')}`, changes: []}); actLog('Delivered', `${o.no} · ${R.map(g => g.no).join(', ')}`); save(); render(); toast('Marked delivered — they leave the planner and QC lists', 'ok');
  }, 'Mark delivered');
}
/* ---------------- bill page (v4 layout; CR-1: job cards, generate panel, cancelled bills) ---------------- */
const _orderViewV4 = VIEWS.order.fn;
VIEWS.order.fn = (id) => {
  if(!CR1()) return _orderViewV4(id);
  const o = ord(id); if(!o) return '<div class="card">Bill not found.</div>';
  const c = cust(o.customerId) || {}, gs = garmentsOf(o.id), T = orderTotals(o), prices = can('prices'), V = billVersions(o), last = V.slice(-1)[0], changed = last && billChanged(o), live = o.status !== 'cancelled';
  const [bs, bc] = billLive(o).length ? billState(o) : ['Delivered', 'c-mut'], edit = can('orders.edit') && live, rev = can('bill.revise') && live, rdy = billLive(o).filter(g => gPhase(g) === 'packed').length;
  const showGen = live && can('billing') && (!last || UI.genOpen || changed);
  const pend = live && !last ? 'Not generated yet' : '';
  return `<div class="row ac"><div><div class="muted"><a href="#orders">← Bills &amp; job cards</a></div><h1>${h(o.no)} <span class="chip c-mut" style="font-size:12px;vertical-align:middle">${h(BOOKS[bookOf(o)] || 'Bill')}</span> <span class="chip ${o.status === 'cancelled' ? 'c-bad' : bc}" style="vertical-align:middle">${o.status === 'cancelled' ? 'Cancelled' : bs}</span>${pend ? ` <span class="chip c-warn" style="vertical-align:middle">${pend}</span>` : ''}</h1>
    <div class="sub"><a href="#customer-${c.id}">${h(c.name || '')}</a> · ${h(c.phone || '')} · booked ${fmtD(o.created)} · committed delivery ${fmtD(o.commitDate || billDue(o))}${o.urgent ? ' · <b class="danger">URGENT ORDER</b>' : ''}${(o.prevNos || []).length ? ` · replaces ${h(o.prevNos.slice(-1)[0])}` : ''}</div></div><span class="sp"></span>
    <button onclick="previewBill('${o.id}')">👁 Preview bill</button>${last ? `<button onclick="invoicePDF('${last.id}')">⬇ PDF</button>${can('billing') ? `<button onclick="waBill('${last.id}')">Send on WhatsApp</button>` : ''}` : ''}${prices && can('billing') && live ? `<button onclick="receivePayment('${c.id}','${o.id}')">₹ Record payment</button>` : ''}${rdy && can('orders.edit') ? `<button class="pri" onclick="cr1Deliver('${o.id}')">✓ Mark delivered (${rdy})</button>` : ''}${edit ? `<button onclick="newOrder('','${o.id}')">+ Add job card</button>` : ''}</div>
  ${changed && !UI.genOpen ? `<div class="flag gold">The job cards changed since ${h(last.no)} was generated (${fmtD(last.date)}). Update the bill: ${h(last.no)} is cancelled and the next number is issued with everything carried over, payments included.</div>` : ''}
  ${prices ? `<div class="kpis">${kpi('Job cards', gs.filter(g => g.status !== 'cancelled').length + ' · ' + sum(activeG(o), gq) + ' pcs')}${kpi('Bill total', inr(T.total))}${kpi('Paid', inr(T.paid), 'ok')}${kpi('Balance', inr(Math.max(0, T.bal)), T.bal > 0.5 ? 'bad' : 'ok')}</div>` : ''}
  <div class="card"><div class="row ac"><h3 style="margin:0">Job cards on this bill</h3><span class="sp"></span><span class="muted" style="font-size:12.5px">Costs: tap Work items to change them on the job card</span></div>
    <table class="stack" style="margin-top:8px"><thead><tr><th>Job card</th><th class="n">Qty</th><th>Delivery</th><th>Internal</th><th>Now</th>${prices ? '<th class="n">Amount</th>' : ''}<th></th></tr></thead><tbody>
    ${gs.map(g => `<tr class="${g.status === 'cancelled' ? 'dim' : ''}"><td><a href="#garment-${g.id}"><b>${h(g.no)}</b> ${h(g.title)}</a>${uChip(g)}${g.cancel ? `<div class="danger" style="font-size:12px">Cancelled: ${h(g.cancel.reason)}</div>` : ''}${g.belongText ? `<div class="muted" style="font-size:12px">Belongings: ${h(g.belongText)}</div>` : ''}</td><td class="n">${gq(g)}</td>
      <td>${fmtDs(g.deliveryDate)}</td><td>${fmtDs(intDate(g))}</td><td>${g.status === 'cancelled' ? '<span class="chip c-mut">Cancelled</span>' : phaseChip(g)}</td>
      ${prices ? `<td class="n">${g.status === 'cancelled' ? '—' : inr(garmentBill(g, o).total)}</td>` : ''}<td style="white-space:nowrap">${prices && rev && g.status !== 'cancelled' && gStatus(g) !== 'delivered' ? `<button class="sm" onclick="UI.ch=null;openChargesModal('${g.id}')">Work items</button>` : ''}${rev && g.status !== 'cancelled' && gStatus(g) !== 'delivered' ? `<button class="sm ghost danger" onclick="cancelItem('${g.id}')">Cancel</button>` : ''}</td></tr>`).join('')}</tbody></table></div>
  ${showGen ? genPanel(o, last) : ''}
  <div class="grid2">
    <div class="card"><h3>Payments</h3>${(o.payments || []).length ? `<table class="stack"><thead><tr><th>Date</th><th>Type</th><th>Mode</th><th>Ref.</th><th class="n">Amount</th>${can('billing') ? '<th></th>' : ''}</tr></thead><tbody>${o.payments.slice().sort(by(p => p.date)).map(p => `<tr><td>${fmtD(p.date)}</td><td>${h(payLabel(p))}${p.groupNo ? `<div class="muted" style="font-size:11.5px">Part of ${h(p.groupNo)}</div>` : ''}</td><td>${h(p.mode || '')}</td><td>${h(p.txn || p.receiptNo || '')}</td><td class="n">${prices ? inr(p.amount) : '•••'}</td>${can('billing') ? `<td class="nowrap">${num(p.amount) > 0 ? `<button class="sm" onclick="receiptPDF('${o.id}','${p.id}')" title="Receipt PDF">⬇ Receipt</button>${can('comms') ? ` <button class="sm" onclick="waReceipt('${o.id}','${p.id}')" title="Send the receipt on WhatsApp" aria-label="Send receipt on WhatsApp">💬</button>` : ''}` : ''}</td>` : ''}</tr>`).join('')}</tbody></table>` : '<div class="muted">No payment yet.</div>'}</div>
    <div class="card"><div class="row ac"><h3 style="margin:0">Bills</h3><span class="sp"></span>${last && live && can('billing') && !UI.genOpen && !changed ? `<button class="sm" onclick="UI.genOpen=true;softRender()">Update bill…</button>` : ''}</div>${V.length ? `<table class="stack" style="margin-top:6px"><thead><tr><th>Bill</th><th>Date</th><th class="n">Total</th><th>Sent</th><th></th></tr></thead><tbody>${V.slice().reverse().map(i => `<tr class="${i.cancelled ? 'dim' : ''}"><td><b>${h(i.no)}</b> ${i.cancelled ? `<span class="chip c-bad">Cancelled — replaced by ${h(i.cancelled.replacedBy)}</span>` : '<span class="chip c-ok">Current</span>'}${i.replaces ? `<div class="muted" style="font-size:11.5px">Replaces ${h(i.replaces)}</div>` : ''}</td><td>${fmtD(i.date)}</td><td class="n">${prices ? inr(i.total) : '•••'}</td><td>${(i.sent || []).length ? 'WhatsApp ' + fmtDs(i.sent.slice(-1)[0].at) : '—'}</td><td class="nowrap"><button class="sm" onclick="viewInvoice('${i.id}')">View</button>${!i.cancelled && can('comms') ? ` <button class="sm" onclick="waBill('${i.id}')" title="Send the bill on WhatsApp" aria-label="Send bill on WhatsApp">💬</button>` : ''}</td></tr>`).join('')}</tbody></table>` : '<div class="muted" style="margin-top:6px">Not generated yet.</div>'}</div></div>
  <div class="card"><div class="row ac"><h3 style="margin:0">Customer belongings received with this bill</h3><span class="sp"></span>${can('belongings') ? `<button class="sm" onclick="addBelonging('${c.id}','${o.id}')">+ Add item</button>` : ''}</div>
    ${BEL().filter(b => b.orderId === o.id).length ? belTable(BEL().filter(b => b.orderId === o.id)) : '<div class="muted" style="margin-top:6px">Belongings typed on the job cards print in the bill notes. Use this register for items that must be checked back at delivery.</div>'}</div>
  <div class="grid2"><div class="card"><h3>Notes</h3><div><span class="muted">On the bill:</span> ${h(o.billNote || '—')}</div><div style="margin-top:6px"><span class="muted">Internal (job cards only):</span> ${h(o.instructions || '—')}</div></div>
  <div class="card"><h3>Bill history</h3>${histHTML(o.history)}${edit ? `<div class="row" style="margin-top:10px"><span class="sp"></span><button class="sm ghost danger" onclick="cancelOrder('${o.id}')">Cancel bill</button></div>` : o.status === 'cancelled' && can('orders.edit') ? `<button class="sm" onclick="reopenOrder('${o.id}')">Reopen</button>` : ''}</div></div>`;
};
function genPanel(o, last){
  if(UI.gbFor !== o.id){ UI.gbFor = o.id; UI.gbAdv = null; }
  const T = orderTotals(o), adv = UI.gbAdv || (UI.gbAdv = 'none'), next = last ? 'next number' : o.no;
  return `<section class="card genbill"><div class="row ac"><h3 style="margin:0">${last ? `Update bill — ${h(last.no)} will be cancelled and the ${next} issued` : `Generate bill ${h(o.no)}`}</h3><span class="sp"></span>${last ? `<button class="sm ghost" onclick="UI.genOpen=false;softRender()">Not now</button>` : ''}</div>
  <div class="fgrid" style="margin-top:10px"><div><label>Discount ₹</label><input id="gbDisc" type="number" step="any" min="0" value="${v(o.discount || '')}" oninput="gbBal('${o.id}')"></div><div><label>Committed delivery date *</label><input id="gbDate" type="date" value="${v(o.commitDate || billDue(o))}"></div>
    <div class="full"><label>Advance received${T.paid ? ` (already paid ${inr(T.paid)})` : ''}</label><div class="useg gbadv">${[['none', T.paid ? 'Nothing more' : 'No advance'], ['part', 'Part advance'], ['full', 'Full payment']].map(([k, l]) => `<button type="button" data-k="${k}" class="${adv === k ? 'on' : ''}" onclick="gbAdvSet('${k}','${o.id}')">${l}</button>`).join('')}</div></div></div>
  <div class="fgrid" id="gbPay" style="margin-top:8px;${adv === 'none' ? 'display:none' : ''}"><div><label>Amount ₹ *</label><input id="gbAmt" type="number" step="any" oninput="gbBal('${o.id}')"></div><div><label>Mode</label>${payModeSel('gbMode', 'UPI')}</div>${txnBox('gbMode', '', true)}<div><label>Date *</label><input id="gbPDate" type="date" value="${todayISO()}"></div></div>
  <div class="fgrid" style="margin-top:8px"><div class="full"><label>Notes printed on the bill</label><input id="gbNote" value="${v(o.billNote)}" placeholder="Urgent articles, belongings and the delivery date are added automatically"></div></div>
  <div class="row ac" style="margin-top:10px"><span id="gbBal">Payable <b>${inr(T.sub - num(o.discount))}</b> · Paid <b>${inr(T.paid)}</b> · Balance <b style="color:var(--bad)">${inr(Math.max(0, T.bal))}</b></span><span class="sp"></span><button onclick="previewBill('${o.id}')">Preview</button><button class="pri" onclick="cr1Generate('${o.id}')">${last ? 'Update bill' : 'Generate bill ' + h(o.no)}</button></div>
  <div class="hint">Referral name and referral discount are no longer on the bill.</div></section>`;
}
/* bills list: the v4 page with the job-card buttons (PRD 04.1 C1) */
const _ordersViewV4 = VIEWS.orders.fn;
VIEWS.orders.fn = () => { let x = _ordersViewV4(); if(!CR1()) return x;
  return x.replace('<h1>Bills & orders</h1>', '<h1>Bills &amp; job cards</h1>').replace('Blouse bills (BL) and suit bills (ST), earliest committed delivery first.', 'One bill (TD number) per customer visit; each article has its own job card on the BL / ST series. Earliest delivery first.')
    .replace('>+ Blouse bill<', '>+ New job card — Blouse<').replace('>+ Suit bill<', '>+ New job card — Suit<').replace(/<button onclick="newOrder\('','','BL','alteration'\)">\+ Alteration<\/button><button onclick="newOrder\('','','BL','service'\)">\+ Service<\/button>/, '')
    .replace('<th>Bill</th><th>Customer</th><th>Job</th>', '<th>Bill</th><th>Customer</th><th>Job cards</th>'); };
