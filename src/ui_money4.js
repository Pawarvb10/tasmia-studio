/* =====================================================================
   ui_money4.js : customer accounts (one instalment split across BL / ST
                  bills, credits, refunds), salaries & wages (weekly on
                  work done, monthly fixed), karigar weekly report,
                  cashbook with bank deposits and daily closing
   ===================================================================== */
const payModeSel = (id, val) => `<select id="${id}" onchange="document.getElementById('${id}Txn').closest('div').style.display=this.value==='Cash'?'none':''">${PAY_MODES.map(m => opt(m, m, val || 'Cash')).join('')}</select>`;
const txnBox = (id, val, show) => `<div ${show ? '' : 'style="display:none"'}><label>Transaction / UPI / cheque no. *</label><input id="${id}Txn" value="${v(val)}"></div>`;
function readMode(id){ const mode = document.getElementById(id).value, txn = (document.getElementById(id + 'Txn') || {}).value || ''; if(needsTxn(mode) && !txn.trim()) { toast('Enter the transaction number for ' + mode + ' payments', 'bad'); return null; } return {mode, txn: mode === 'Cash' ? '' : txn.trim()}; }

/* ---------------- receive a payment, split across bills ---------------- */
function receivePayment(cid, oid){
  if(!cid){ const C = coll('customers').filter(c => custAccount(c.id).due > 0.5).sort(by(c => c.name)); return prompt2('Record payment — choose customer', [{k: 'cid', label: 'Customer', type: 'select', options: C.map(c => [c.id, `${c.name} · ${c.phone} · due ${inr(custAccount(c.id).due)}`])}], x => receivePayment(x.cid), 'Next'); }
  const c = cust(cid), A = custAccount(cid), open = A.bills.filter(x => x.t.bal > 0.5);
  if(oid) open.sort((a, b) => (a.o.id === oid ? -1 : b.o.id === oid ? 1 : 0));
  openModal(`<div class="mbar"><b>Record payment · ${h(c.name)}</b><span class="sp"></span><button onclick="closeModal()">Cancel</button><button class="pri" onclick="savePayment('${cid}')">Save payment</button></div>
  <div class="fgrid"><div><label>Amount received ₹ *</label><input id="rpAmt" type="number" step="any" oninput="splitPayment()" value="${oid ? v(Math.max(0, orderTotals(ord(oid)).bal)) : ''}"></div><div><label>Date</label><input id="rpDate" type="date" value="${todayISO()}"></div><div><label>Mode</label>${payModeSel('rpMode')}</div>${txnBox('rpMode', '', false)}<div class="full"><label>Note</label><input id="rpNote" placeholder="e.g. 2nd instalment"></div></div>
  <h3 style="margin-top:12px">Adjust against bills</h3><div class="hint" style="margin-top:0">Filled oldest bill first — change any amount. Anything left over is kept as customer credit.</div>
  <table class="ed" style="margin-top:6px"><thead><tr><th>Bill</th><th>Date</th><th class="n">Bill total</th><th class="n">Balance</th><th class="n" style="width:140px">Apply ₹</th></tr></thead><tbody>
  ${open.map(x => `<tr><td><b>${h(x.o.no)}</b><div class="muted" style="font-size:11.5px">${h(billJob(activeG(x.o)))}</div></td><td>${fmtDs(x.o.created)}</td><td class="n">${inr(x.t.total)}</td><td class="n">${inr(x.t.bal)}</td><td><input class="rpAlloc" data-o="${x.o.id}" data-max="${x.t.bal}" type="number" step="any" style="text-align:right" oninput="rpTotals()"></td></tr>`).join('') || '<tr><td colspan="5" class="muted">No bill has a balance — the payment will be kept as credit.</td></tr>'}
  <tr><td colspan="4" style="text-align:right">Applied to bills</td><td class="n"><b id="rpApplied">₹0</b></td></tr><tr><td colspan="4" style="text-align:right">Kept as credit</td><td class="n"><b id="rpCredit">₹0</b></td></tr></tbody></table>
  ${A.credit > 0 ? `<div class="flag info" style="margin-top:10px">${h(c.name)} has ${inr(A.credit)} credit. <button class="sm" onclick="useCredit('${cid}')">Use credit against bills</button></div>` : ''}`, true);
  splitPayment();
}
function splitPayment(){ let left = num(document.getElementById('rpAmt')?.value); document.querySelectorAll('.rpAlloc').forEach(i => { const a = Math.min(left, num(i.dataset.max)); i.value = a > 0 ? r2(a) : ''; left -= Math.max(0, a); }); rpTotals(); }
function rpTotals(){ const amt = num(document.getElementById('rpAmt').value), ap = sum([...document.querySelectorAll('.rpAlloc')], i => num(i.value)); document.getElementById('rpApplied').textContent = inr(ap); document.getElementById('rpCredit').textContent = inr(Math.max(0, amt - ap)); document.getElementById('rpCredit').style.color = amt - ap < -0.5 ? 'var(--bad)' : ''; }
async function savePayment(cid){
  const amt = num(document.getElementById('rpAmt').value), date = document.getElementById('rpDate').value, note = document.getElementById('rpNote').value, md = readMode('rpMode'); if(!md) return;
  if(amt <= 0) return toast('Enter the amount received', 'bad');
  if(!canTouchDate(date)) return toast('That day is already closed — ask the owner', 'bad');
  const al = [...document.querySelectorAll('.rpAlloc')].map(i => ({o: ord(i.dataset.o), a: num(i.value), max: num(i.dataset.max)})).filter(x => x.a > 0);
  if(al.some(x => x.a > x.max + 0.5)) return toast('An amount is more than that bill\'s balance', 'bad');
  const ap = sum(al, x => x.a); if(ap > amt + 0.5) return toast('Applied amount is more than the payment', 'bad');
  const n = await nextNo('rcpt'), rno = ST().rcptPrefix + String(n).padStart(4, '0'), c = cust(cid);
  al.forEach(x => { x.o.payments = x.o.payments || []; x.o.payments.push({id: uid('p'), date, amount: r2(x.a), mode: md.mode, txn: md.txn, type: x.o.payments.length ? (x.a >= x.max - 0.5 && !billLive(x.o).length ? 'final' : 'instalment') : 'advance', note, receiptNo: rno, groupNo: al.length > 1 || amt - ap > 0.5 ? rno : '', groupTotal: amt, by: meName()}); x.o.history.push({at: nowISO(), by: meName(), action: `Payment ${inr(x.a)} (${md.mode}) — ${rno}`, changes: []}); });
  if(amt - ap > 0.5) (c.credits = c.credits || []).push({id: uid('cr'), date, amount: r2(amt - ap), note: 'Extra from ' + rno, ref: rno, mode: md.mode, txn: md.txn, by: meName(), cash: true});
  actLog('Payment received', `${c.name} · ${inr(amt)} · ${md.mode} · ${rno}`); closeModal(); save(); render();
  toast(`${rno}: ${inr(amt)} recorded${al.length > 1 ? ' across ' + al.length + ' bills' : ''}${amt - ap > 0.5 ? ' · ' + inr(amt - ap) + ' kept as credit' : ''}`, 'ok');
}
function useCredit(cid){
  closeModal(); const c = cust(cid), A = custAccount(cid), open = A.bills.filter(x => x.t.bal > 0.5);
  if(!open.length) return toast('No bill has a balance', 'bad');
  prompt2('Use customer credit', [{k: 'oid', label: 'Against bill', type: 'select', options: open.map(x => [x.o.id, `${x.o.no} · balance ${inr(x.t.bal)}`])}, {k: 'amount', label: `Amount (credit ${inr(A.credit)})`, type: 'number', value: Math.min(A.credit, open[0].t.bal)}], x => {
    const o = ord(x.oid), a = Math.min(num(x.amount), A.credit, orderTotals(o).bal); if(a <= 0) return toast('Enter an amount', 'bad');
    o.payments.push({id: uid('p'), date: todayISO(), amount: r2(a), mode: 'Credit', txn: '', type: 'instalment', note: 'Adjusted from customer credit', by: meName()});
    c.credits.push({id: uid('cr'), date: todayISO(), amount: -r2(a), note: 'Used against ' + o.no, ref: o.no, mode: 'Credit', by: meName()});
    actLog('Credit adjusted', `${c.name} · ${inr(a)} → ${o.no}`); save(); render(); toast('Credit adjusted', 'ok');
  }, 'Adjust');
}
function refundCustomer(cid){
  const c = cust(cid), A = custAccount(cid);
  openModal(`<div class="mbar"><b>Refund · ${h(c.name)}</b><span class="sp"></span><button onclick="closeModal()">Cancel</button><button class="pri" onclick="saveRefund('${cid}')">Save refund</button></div>
  <div class="fgrid"><div><label>From</label><select id="rfFrom">${A.credit > 0 ? opt('credit', `Customer credit (${inr(A.credit)})`) : ''}${A.bills.filter(x => x.t.paid > 0).map(x => opt(x.o.id, `${x.o.no} · paid ${inr(x.t.paid)}`)).join('')}</select></div><div><label>Amount ₹</label><input id="rfAmt" type="number" step="any"></div><div><label>Date</label><input id="rfDate" type="date" value="${todayISO()}"></div><div><label>Mode</label>${payModeSel('rfMode')}</div>${txnBox('rfMode', '', false)}<div class="full"><label>Reason *</label><input id="rfWhy"></div></div>`);
}
function saveRefund(cid){
  const c = cust(cid), from = document.getElementById('rfFrom').value, amt = num(document.getElementById('rfAmt').value), date = document.getElementById('rfDate').value, why = document.getElementById('rfWhy').value.trim(), md = readMode('rfMode'); if(!md) return;
  if(amt <= 0 || !why) return toast('Enter the amount and the reason', 'bad');
  if(from === 'credit'){ if(amt > custAccount(cid).credit + 0.5) return toast('More than the credit available', 'bad'); c.credits.push({id: uid('cr'), date, amount: -amt, note: 'Refunded: ' + why, mode: md.mode, txn: md.txn, by: meName(), refund: true}); coll('cashbook').push({id: uid('cb'), date, dir: 'out', kind: 'refund', cat: 'Refund to customer', party: c.name, note: why, amount: amt, mode: md.mode, txn: md.txn, by: meName()}); }
  else { const o = ord(from); if(amt > orderTotals(o).paid + 0.5) return toast('More than paid on that bill', 'bad'); o.payments.push({id: uid('p'), date, amount: -amt, mode: md.mode, txn: md.txn, type: 'refund', note: why, by: meName()}); o.history.push({at: nowISO(), by: meName(), action: `Refund ${inr(amt)}: ${why}`, changes: []}); }
  actLog('Refund', `${c.name} · ${inr(amt)} · ${why}`); closeModal(); save(); render(); toast('Refund recorded', 'ok');
}
function custStatement(cid){
  const A = custAccount(cid), rows = [];
  A.bills.forEach(({o, t}) => rows.push({date: o.created, bill: o.no, part: 'Bill' + (o.kind && o.kind !== 'order' ? ' · ' + ORDER_KINDS[o.kind] : ''), billAmt: t.total, paid: 0, adj: ''}));
  const groups = new Map();
  A.bills.forEach(({o}) => (o.payments || []).forEach(p => { const k = p.groupNo || p.receiptNo || p.id; if(!groups.has(k)) groups.set(k, {date: p.date, mode: p.mode, txn: p.txn, amt: 0, adj: [], refund: num(p.amount) < 0, credit: p.mode === 'Credit', total: p.groupTotal}); const g = groups.get(k); g.amt += num(p.amount); g.adj.push(`${o.no} – ${inr(Math.abs(p.amount))}`); }));
  [...groups.entries()].forEach(([k, g]) => rows.push({date: g.date, bill: '', part: g.refund ? 'Refund' : g.credit ? 'Credit adjusted' : `${payLabel({type: 'instalment'}).replace('Part payment', 'Payment')} – ${g.mode}${g.txn ? ' (' + g.txn + ')' : ''}`, billAmt: 0, paid: g.credit ? 0 : r2(g.total && g.total > g.amt ? g.total : g.amt), adj: g.adj.join('; ') + (g.total && g.total > g.amt + 0.5 ? `; credit – ${inr(g.total - g.amt)}` : ''), ref: k}));
  (cust(cid).credits || []).filter(c => c.refund).forEach(c => rows.push({date: c.date, bill: '', part: 'Refund of credit – ' + c.mode, billAmt: 0, paid: c.amount, adj: c.note}));
  return rows.sort(by(r => r.date + (r.bill ? '0' : '1')));
}
VIEWS.custpay = {perm: 'billing', title: 'Customer accounts', fn: (cid) => {
  if(cid){
    const c = cust(cid), A = custAccount(cid), S = custStatement(cid);
    return `<div class="row ac"><div><div class="muted"><a href="#custpay">← Customer accounts</a></div><h1>${h(c.name)}</h1><div class="sub">${h(c.phone)} · ${A.bills.length} bills (${A.bills.filter(x => bookOf(x.o) === 'BL').length} BL, ${A.bills.filter(x => bookOf(x.o) === 'ST').length} ST)</div></div><span class="sp"></span><button class="pri" onclick="receivePayment('${cid}')">₹ Record payment</button>${A.credit > 0 ? `<button onclick="useCredit('${cid}')">Use credit</button>` : ''}<button onclick="refundCustomer('${cid}')">Refund</button><button onclick="statementPDF('${cid}')">⬇ Statement PDF</button></div>
    <div class="kpis">${kpi('Total billing', inr(A.billed))}${kpi('Payments received', inr(A.paid), 'ok')}${kpi('Outstanding', inr(A.due), A.due > 0.5 ? 'bad' : 'ok')}${kpi('Credit', inr(A.credit))}</div>
    <div class="card"><h3>Account statement</h3><div class="scroll"><table class="stack"><thead><tr><th>Date</th><th>Bill no.</th><th>Particulars</th><th class="n">Bill amount</th><th class="n">Payment received</th><th>Adjusted against</th></tr></thead><tbody>
    ${S.map(r => `<tr><td>${fmtD(r.date)}</td><td>${r.bill ? `<a href="#order-${coll('orders').find(o => o.no === r.bill)?.id}">${h(r.bill)}</a>` : '—'}</td><td>${h(r.part)}</td><td class="n">${r.billAmt ? inr(r.billAmt) : '—'}</td><td class="n">${r.paid ? inr(r.paid) : '—'}</td><td style="font-size:12.5px">${h(r.adj || '')}</td></tr>`).join('')}
    <tr style="font-weight:700"><td colspan="3">Total</td><td class="n">${inr(A.billed)}</td><td class="n">${inr(A.paid + Math.max(0, A.credit))}</td><td>Outstanding ${inr(A.due)}${A.due > 0.5 ? ': ' + A.bills.filter(x => x.t.bal > 0.5).map(x => `${x.o.no} – ${inr(x.t.bal)}`).join('; ') : ''}</td></tr></tbody></table></div></div>`;
  }
  const q = (UI.cpq || '').toLowerCase(), L = coll('customers').map(c => ({c, A: custAccount(c.id)})).filter(x => x.A.bills.length && (!q || `${x.c.name} ${x.c.phone}`.toLowerCase().includes(q)) && (UI.cpall || x.A.due > 0.5 || x.A.credit > 0.5)).sort(by(x => -x.A.due));
  return `<div class="row ac"><div><h1>Customer accounts</h1><div class="sub">One account per customer across all blouse and suit bills. A payment can be split across several bills.</div></div><span class="sp"></span><button onclick="saveCSV('customer-accounts.csv',[['Customer','Mobile','Bills','Billed','Received','Outstanding','Credit'],...coll('customers').map(c=>[c,custAccount(c.id)]).filter(x=>x[1].bills.length).map(([c,A])=>[c.name,c.phone,A.bills.map(b=>b.o.no).join(' '),A.billed,A.paid,A.due,A.credit])])">⬇ CSV</button><button class="pri" onclick="receivePayment()">₹ Record payment</button></div>
  <div class="kpis">${kpi('Customers with balance', coll('customers').filter(c => custAccount(c.id).due > 0.5).length)}${kpi('Total outstanding', inr(sum(coll('customers'), c => custAccount(c.id).due)), 'bad')}${kpi('Customer credit', inr(sum(coll('customers'), c => Math.max(0, custAccount(c.id).credit))))}</div>
  <div class="card"><div class="row ac"><input placeholder="Name or mobile…" value="${v(UI.cpq)}" oninput="UI.cpq=this.value;clearTimeout(window._cpt);window._cpt=setTimeout(()=>{softRender();const i=document.querySelector('main input');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}},250)" style="max-width:280px"><label class="inline"><input type="checkbox" ${UI.cpall ? 'checked' : ''} onchange="UI.cpall=this.checked;render()"> Show settled accounts</label></div>
  <table class="stack" style="margin-top:8px"><thead><tr><th>Customer</th><th class="n">Bills</th><th class="n">Billed</th><th class="n">Received</th><th class="n">Outstanding</th><th class="n">Credit</th><th></th></tr></thead><tbody>
  ${L.map(({c, A}) => `<tr class="click" onclick="go('custpay-${c.id}')"><td><b>${h(c.name)}</b><div class="muted" style="font-size:12px">${h(c.phone)}</div></td><td class="n">${A.bills.length}</td><td class="n">${inr(A.billed)}</td><td class="n">${inr(A.paid)}</td><td class="n" style="color:${A.due > 0.5 ? 'var(--bad)' : ''}"><b>${inr(A.due)}</b></td><td class="n">${A.credit > 0.5 ? inr(A.credit) : '—'}</td><td><button class="sm" onclick="event.stopPropagation();receivePayment('${c.id}')">₹ Payment</button></td></tr>`).join('') || '<tr><td colspan="7" class="empty">No balances.</td></tr>'}</tbody></table></div>`;
}};
async function statementPDF(cid){
  const c = cust(cid), A = custAccount(cid), S = custStatement(cid), doc = new PDFDoc({landscape: true});
  await pdfHeader(doc, 'CUSTOMER ACCOUNT STATEMENT', [c.name, c.phone, `As on ${fmtD(todayISO())}`]);
  doc.table([{t: 'Date', w: 0.9}, {t: 'Bill no.', w: 0.9}, {t: 'Particulars', w: 2}, {t: 'Bill amount', w: 1, align: 'right'}, {t: 'Payment received', w: 1.1, align: 'right'}, {t: 'Adjusted against', w: 2.8}], [...S.map(r => [fmtD(r.date), r.bill || '-', r.part, r.billAmt ? inr2(r.billAmt) : '-', r.paid ? inr2(r.paid) : '-', r.adj || '']), Object.assign(['', '', 'Total', inr2(A.billed), inr2(A.paid), 'Outstanding ' + inr2(A.due)], {_bold: true})], {size: 9});
  await openPDF(doc, `statement-${slug(c.name)}.pdf`);
}

/* ---------------- salaries & wages ---------------- */
const payPeople = cyc => coll('workers').filter(w => w.active !== false && (w.payCycle || 'weekly') === cyc);
const monthStart = d => (d || todayISO()).slice(0, 8) + '01';
const monthEnd = d => iso(addDays(parseD(dateAdd(monthStart(d), 32).slice(0, 8) + '01'), -1));
const runFor = (wid, from) => coll('payruns').find(r => r.workerId === wid && r.from === from);
VIEWS.payroll = {perm: 'payroll', title: 'Salaries & wages', fn: () => {
  syncWorkLog();
  const tab = UI.prt || 'weekly', ws = UI.prw || weekStart(dateAdd(todayISO(), -7)), we = dateAdd(ws, 6), ms = UI.prm || monthStart(dateAdd(todayISO(), -15)), me = monthEnd(ms);
  const head = `<div class="row ac"><div><h1>Salaries & wages</h1><div class="sub">Masters and karigars are paid weekly for work completed × the Rate master wage. Manager and studio staff get a fixed monthly salary.</div></div><span class="sp"></span><button onclick="saveCSV('payroll.csv',[['Person','Cycle','From','To','Earned','Incentive','Deductions','Advance adjusted','Net','Paid','Due','Payments'],...coll('payruns').map(r=>[worker(r.workerId)?.name,r.cycle,r.from,r.to,r.earned,r.incentive,r.deductions,r.advAdjust,r.net,runPaid(r),runDue(r),r.payments.map(p=>p.date+' '+p.mode+' '+(p.txn||'')+' '+p.amount).join('; ')])])">⬇ CSV</button><button onclick="giveAdvance()">+ Salary advance</button><button onclick="editPayPerson()">+ Add person</button></div>
  <div class="tabs" style="margin-bottom:10px">${[['weekly', 'Weekly wages'], ['monthly', 'Monthly salaries'], ['people', 'Salary master'], ['advances', 'Advances']].map(([k, l]) => `<button class="${tab === k ? 'on' : ''}" onclick="UI.prt='${k}';render()">${l}</button>`).join('')}</div>`;
  if(tab === 'people'){ const W = coll('workers').filter(w => w.active !== false);
    return head + `<div class="card"><table class="stack"><thead><tr><th>Name</th><th>Type</th><th>Pay cycle</th><th>Basis</th><th class="n">Fixed salary</th><th class="n">Advance due</th><th></th></tr></thead><tbody>${W.map(w => `<tr><td><b>${h(w.name)}</b>${w.designation ? `<div class="muted" style="font-size:12px">${h(w.designation)}</div>` : ''}</td><td>${h(WKINDS[wKind(w)] || '')}</td><td>${w.payCycle === 'monthly' ? 'Monthly' : 'Weekly'}</td><td>${w.payBasis === 'fixed' ? 'Fixed salary' : 'Work done × rate'}</td><td class="n">${w.payBasis === 'fixed' ? inr(w.payCycle === 'monthly' ? w.monthlySalary : w.weeklySalary) : '—'}</td><td class="n">${advanceBalance(w.id) ? inr(advanceBalance(w.id)) : '—'}</td><td><button class="sm" onclick="editPayPerson('${w.id}')">✎</button></td></tr>`).join('')}</tbody></table></div>`; }
  if(tab === 'advances'){ const A = coll('ledger').filter(l => l.party === 'worker' && l.type === 'advance').sort(by(l => l.date, -1));
    return head + `<div class="card"><table class="stack"><thead><tr><th>Date</th><th>Person</th><th>Mode</th><th>Ref.</th><th class="n">Amount</th><th>Note</th></tr></thead><tbody>${A.map(l => `<tr><td>${fmtD(l.date)}</td><td>${h(worker(l.partyId)?.name || '')}</td><td>${h(l.mode || '')}</td><td>${h(l.txn || '')}</td><td class="n">${inr(l.amount)}</td><td>${h(l.note || '')}</td></tr>`).join('') || '<tr><td colspan="6" class="empty">No advances</td></tr>'}</tbody></table><div class="hint">An advance is paid out once (it shows in the cashbook on the day it is given) and later adjusted from wages — it is never counted twice.</div></div>`; }
  const weekly = tab === 'weekly', from = weekly ? ws : ms, to = weekly ? we : me, P = payPeople(weekly ? 'weekly' : 'monthly');
  const rows = P.map(w => { const W = workOf(w.id, from, to), r = runFor(w.id, from), earned = w.payBasis === 'fixed' ? num(weekly ? w.weeklySalary : w.monthlySalary) : r2(sum(W, x => x.amount)); return {w, W, r, earned}; });
  return head + `<div class="row ac" style="gap:8px;margin-bottom:10px"><button class="sm" onclick="${weekly ? `UI.prw=dateAdd('${ws}',-7)` : `UI.prm=monthStart(dateAdd('${ms}',-1))`};render()">‹ Prev</button><b>${weekly ? `Week ${fmtD(from)} – ${fmtD(to)}` : parseD(from).toLocaleDateString('en-IN', {month: 'long', year: 'numeric'})}</b><button class="sm" onclick="${weekly ? `UI.prw=dateAdd('${ws}',7)` : `UI.prm=monthStart(dateAdd('${me}',1))`};render()">Next ›</button><span class="sp"></span>${weekly ? `<button class="sm" onclick="go('wagerep')">Detailed weekly report →</button>` : ''}</div>
  <div class="card"><table class="stack"><thead><tr><th>Name</th><th>${weekly ? 'Work done' : 'Designation'}</th><th class="n">${weekly ? 'Wages earned' : 'Salary'}</th><th class="n">Advance due</th><th class="n">Net payable</th><th class="n">Paid</th><th>Status</th><th></th></tr></thead><tbody>
  ${rows.map(({w, W, r, earned}) => `<tr><td><b>${h(w.name)}</b><div class="muted" style="font-size:12px">${h(WKINDS[wKind(w)] || '')}</div></td><td>${weekly ? `${W.length} jobs · ${sum(W, x => num(x.qty))} pcs${W.some(x => x.missingRate) ? ' <span class="chip c-warn">rate missing</span>' : ''}` : h(w.designation || '')}</td><td class="n">${inr(r ? r.earned + num(r.incentive) : earned)}</td><td class="n">${advanceBalance(w.id) ? inr(advanceBalance(w.id)) : '—'}</td><td class="n"><b>${r ? inr(r.net) : '—'}</b></td><td class="n">${r ? inr(runPaid(r)) : '—'}</td>
    <td>${!r ? '<span class="chip c-mut">Not generated</span>' : runDue(r) > 0.5 ? `<span class="chip c-warn">${inr(runDue(r))} due</span>` : '<span class="chip c-ok">Paid</span>'}</td>
    <td style="white-space:nowrap">${!r ? `<button class="sm pri" onclick="genRun('${w.id}','${from}','${to}','${weekly ? 'weekly' : 'monthly'}')">Generate</button>` : `${runDue(r) > 0.5 ? `<button class="sm pri" onclick="payRun('${r.id}')">Pay</button>` : ''}<button class="sm" onclick="viewRun('${r.id}')">Details</button>`}</td></tr>`).join('') || '<tr><td colspan="8" class="empty">Nobody on this pay cycle.</td></tr>'}
  <tr style="font-weight:700"><td colspan="4">Total</td><td class="n">${inr(sum(rows, x => x.r ? num(x.r.net) : 0))}</td><td class="n">${inr(sum(rows, x => x.r ? runPaid(x.r) : 0))}</td><td colspan="2"></td></tr></tbody></table></div>`;
}};
function editPayPerson(id){
  const w = id ? worker(id) : null;
  prompt2(w ? 'Edit ' + w.name : 'Add person to payroll', [{k: 'name', label: 'Name', value: w?.name, required: true}, {k: 'phone', label: 'Mobile', value: w?.phone}, {k: 'kind', label: 'Type', type: 'select', options: Object.entries(WKINDS), value: wKind(w) || 'stitching'}, {k: 'designation', label: 'Designation', value: w?.designation}, {k: 'payCycle', label: 'Pay cycle', type: 'select', options: [['weekly', 'Weekly'], ['monthly', 'Monthly']], value: w?.payCycle || 'weekly'}, {k: 'payBasis', label: 'Paid on', type: 'select', options: [['work', 'Work completed × Rate master wage'], ['fixed', 'Fixed salary']], value: w?.payBasis || 'work'}, {k: 'weeklySalary', label: 'Fixed weekly salary ₹', type: 'number', value: w?.weeklySalary}, {k: 'monthlySalary', label: 'Fixed monthly salary ₹', type: 'number', value: w?.monthlySalary}], x => {
    if(!w && coll('workers').some(o => normName(o.name) === normName(x.name) && normMob(o.phone) === normMob(x.phone))) return toast('This person already exists', 'bad');
    if(w){ const before = clone(w); Object.assign(w, x, {weeklySalary: num(x.weeklySalary), monthlySalary: num(x.monthlySalary)}); logChange(w, 'Salary details changed', before, clone(w)); }
    else coll('workers').push(Object.assign({id: uid('w'), skills: x.kind === 'cutting' ? ['cut'] : x.kind === 'stitching' ? ['stitch', 'finish', 'alter'] : x.kind === 'karigar' ? ['emb', 'hand'] : x.kind === 'finishing' ? ['finish', 'press'] : [], hoursPerDay: 8, efficiency: 100, leaves: [], active: true, history: [], joined: todayISO()}, x, {weeklySalary: num(x.weeklySalary), monthlySalary: num(x.monthlySalary)}));
    actLog('Salary master updated', x.name); save(); render();
  }, 'Save');
}
function giveAdvance(wid){
  const W = coll('workers').filter(w => w.active !== false);
  openModal(`<div class="mbar"><b>Salary advance</b><span class="sp"></span><button onclick="closeModal()">Cancel</button><button class="pri" onclick="saveAdvance()">Save</button></div>
  <div class="fgrid"><div><label>Person</label><select id="avW">${W.map(w => opt(w.id, w.name, wid)).join('')}</select></div><div><label>Amount ₹</label><input id="avAmt" type="number" step="any"></div><div><label>Date</label><input id="avDate" type="date" value="${todayISO()}"></div><div><label>Mode</label>${payModeSel('avMode')}</div>${txnBox('avMode', '', false)}<div class="full"><label>Note</label><input id="avNote"></div></div>`);
}
function saveAdvance(){
  const wid = document.getElementById('avW').value, amt = num(document.getElementById('avAmt').value), date = document.getElementById('avDate').value, md = readMode('avMode'); if(!md) return;
  if(amt <= 0) return toast('Enter the amount', 'bad'); if(!canTouchDate(date)) return toast('That day is closed', 'bad');
  coll('ledger').push({id: uid('lg'), party: 'worker', partyId: wid, date, type: 'advance', amount: amt, mode: md.mode, txn: md.txn, note: document.getElementById('avNote').value, by: meName()});
  actLog('Salary advance', `${worker(wid)?.name} · ${inr(amt)}`); closeModal(); save(); render(); toast('Advance recorded — adjust it when wages are generated', 'ok');
}
function genRun(wid, from, to, cycle){
  const w = worker(wid), W = workOf(wid, from, to), earned = w.payBasis === 'fixed' ? num(cycle === 'weekly' ? w.weeklySalary : w.monthlySalary) : r2(sum(W, x => x.amount)), adv = advanceBalance(wid);
  openModal(`<div class="mbar"><b>${h(w.name)} · ${fmtD(from)} – ${fmtD(to)}</b><span class="sp"></span><button onclick="closeModal()">Cancel</button><button class="pri" onclick="saveRun('${wid}','${from}','${to}','${cycle}',${earned})">Generate</button></div>
  ${w.payBasis !== 'fixed' ? `<table class="stack"><thead><tr><th>Date</th><th>Garment</th><th>Work</th><th class="n">Qty</th><th class="n">Rate</th><th class="n">Amount</th></tr></thead><tbody>${W.map(x => `<tr><td>${fmtDs(x.date)}</td><td>${h(x.no)} ${h(x.title)}</td><td>${h(workName(x.work))}</td><td class="n">${x.qty} ${x.unit === 'metre' ? 'm' : 'pcs'}</td><td class="n">${x.missingRate ? '<span class="chip c-warn">not set</span>' : inr(x.rate)}</td><td class="n">${inr(x.amount)}</td></tr>`).join('') || '<tr><td colspan="6" class="empty">No completed work this period.</td></tr>'}</tbody></table>` : ''}
  <div class="fgrid" style="margin-top:10px"><div><label>${w.payBasis === 'fixed' ? 'Salary' : 'Wages earned'}</label><input value="${inr(earned)}" disabled></div><div><label>Incentive / extra ₹</label><input id="prInc" type="number" step="any" oninput="prNet(${earned})"></div><div><label>Deduction ₹</label><input id="prDed" type="number" step="any" oninput="prNet(${earned})"></div><div><label>Adjust advance ₹ (due ${inr(adv)})</label><input id="prAdv" type="number" step="any" value="${Math.min(adv, earned)}" oninput="prNet(${earned})"></div><div class="full"><label>Note</label><input id="prNote"></div></div>
  <div class="note" style="margin-top:10px">Net payable: <b id="prNetV">${inr(earned - Math.min(adv, earned))}</b></div>`, true);
}
function prNet(e){ document.getElementById('prNetV').textContent = inr(e + num(document.getElementById('prInc').value) - num(document.getElementById('prDed').value) - num(document.getElementById('prAdv').value)); }
function saveRun(wid, from, to, cycle, earned){
  const inc = num(document.getElementById('prInc').value), ded = num(document.getElementById('prDed').value), adv = num(document.getElementById('prAdv').value);
  if(adv > advanceBalance(wid) + 0.5) return toast('More than the advance due', 'bad');
  const r = {id: uid('pr'), workerId: wid, cycle, from, to, earned, incentive: inc, deductions: ded, advAdjust: adv, net: r2(earned + inc - ded - adv), payments: [], note: document.getElementById('prNote').value, by: meName(), at: nowISO(), workIds: workOf(wid, from, to).map(x => x.id)};
  coll('payruns').push(r); actLog('Wages generated', `${worker(wid)?.name} · ${fmtDs(from)}–${fmtDs(to)} · ${inr(r.net)}`); closeModal(); save(); render(); if(r.net > 0) payRun(r.id);
}
function payRun(rid){
  const r = coll('payruns').find(x => x.id === rid), w = worker(r.workerId);
  openModal(`<div class="mbar"><b>Pay ${h(w.name)} · ${inr(runDue(r))} due</b><span class="sp"></span><button onclick="closeModal()">Cancel</button><button class="pri" onclick="savePayRun('${rid}')">Save payment</button></div>
  <div class="fgrid"><div><label>Amount ₹</label><input id="ppAmt" type="number" step="any" value="${runDue(r)}"></div><div><label>Date</label><input id="ppDate" type="date" value="${todayISO()}"></div><div><label>Mode</label>${payModeSel('ppMode')}</div>${txnBox('ppMode', '', false)}</div><div class="hint">Paying part in cash and part by bank? Save the cash part first, then pay the rest.</div>`);
}
function savePayRun(rid){
  const r = coll('payruns').find(x => x.id === rid), amt = num(document.getElementById('ppAmt').value), date = document.getElementById('ppDate').value, md = readMode('ppMode'); if(!md) return;
  if(amt <= 0 || amt > runDue(r) + 0.5) return toast(`Enter up to ${inr(runDue(r))}`, 'bad'); if(!canTouchDate(date)) return toast('That day is closed', 'bad');
  r.payments.push({id: uid('pp'), date, amount: amt, mode: md.mode, txn: md.txn, by: meName()}); actLog('Wages paid', `${worker(r.workerId)?.name} · ${inr(amt)} · ${md.mode}`); closeModal(); save(); render(); toast(runDue(r) > 0.5 ? `${inr(runDue(r))} still due` : 'Paid in full', 'ok');
}
function viewRun(rid){
  const r = coll('payruns').find(x => x.id === rid), w = worker(r.workerId), W = coll('work').filter(x => (r.workIds || []).includes(x.id));
  openModal(`<div class="mbar"><b>${h(w.name)} · ${fmtD(r.from)} – ${fmtD(r.to)}</b><span class="sp"></span>${runDue(r) > 0.5 ? `<button class="pri" onclick="closeModal();payRun('${rid}')">Pay</button>` : ''}<button onclick="closeModal()">Close</button></div>
  ${W.length ? `<table class="stack"><thead><tr><th>Date</th><th>Garment</th><th>Work</th><th class="n">Qty</th><th class="n">Rate</th><th class="n">Amount</th></tr></thead><tbody>${W.map(x => `<tr><td>${fmtDs(x.date)}</td><td>${h(x.no)}</td><td>${h(workName(x.work))}</td><td class="n">${x.qty}</td><td class="n">${inr(x.rate)}</td><td class="n">${inr(x.amount)}</td></tr>`).join('')}</tbody></table>` : ''}
  <table class="ikv2" style="margin-top:10px"><tr><td>${r.cycle === 'monthly' ? 'Salary' : 'Wages earned'}</td><td class="n">${inr(r.earned)}</td></tr>${r.incentive ? `<tr><td>Incentive</td><td class="n">${inr(r.incentive)}</td></tr>` : ''}${r.deductions ? `<tr><td>Deductions</td><td class="n">− ${inr(r.deductions)}</td></tr>` : ''}${r.advAdjust ? `<tr><td>Advance adjusted</td><td class="n">− ${inr(r.advAdjust)}</td></tr>` : ''}<tr class="itot"><td>Net payable</td><td class="n">${inr(r.net)}</td></tr>
  ${r.payments.map(p => `<tr><td>Paid ${fmtD(p.date)} · ${h(p.mode)}${p.txn ? ' · ' + h(p.txn) : ''}</td><td class="n">${inr(p.amount)}</td></tr>`).join('')}<tr class="itot"><td>Outstanding</td><td class="n">${inr(runDue(r))}</td></tr></table>`, true);
}
/* weekly report of work completed by each karigar and the wages for it */
VIEWS.wagerep = {perm: 'payroll', title: 'Karigar weekly report', fn: () => {
  syncWorkLog();
  const ws = UI.wrw || weekStart(todayISO()), we = dateAdd(ws, 6), P = payPeople('weekly');
  const R = P.map(w => ({w, W: workOf(w.id, ws, we), r: runFor(w.id, ws)}));
  return `<div class="row ac"><div><h1>Karigar weekly report</h1><div class="sub">Work completed by each master and karigar in the week, at the Rate master wage, with what was paid.</div></div><span class="sp"></span><button onclick="wageRepPDF('${ws}')">⬇ PDF</button><button onclick="saveCSV('wages-${ws}.csv',[['Person','Date','Bill / garment','Article','Work','Qty','Rate','Amount'],...payPeople('weekly').flatMap(w=>workOf(w.id,'${ws}','${we}').map(x=>[w.name,x.date,x.no,tpl(x.tplId)?.name,workName(x.work),x.qty,x.rate,x.amount]))])">⬇ CSV</button></div>
  <div class="row ac" style="gap:8px;margin-bottom:10px"><button class="sm" onclick="UI.wrw=dateAdd('${ws}',-7);render()">‹ Prev week</button><b>${fmtD(ws)} – ${fmtD(we)}</b><button class="sm" onclick="UI.wrw=dateAdd('${ws}',7);render()">Next week ›</button></div>
  <div class="kpis">${kpi('Jobs completed', sum(R, x => x.W.length))}${kpi('Pieces', sum(R, x => sum(x.W, y => num(y.qty))))}${kpi('Wages earned', inr(sum(R, x => sum(x.W, y => y.amount))))}${kpi('Paid', inr(sum(R, x => x.r ? runPaid(x.r) : 0)), 'ok')}</div>
  ${R.map(({w, W, r}) => `<div class="card"><div class="row ac"><h3 style="margin:0">${h(w.name)} <span class="muted" style="font-weight:normal">· ${h(WKINDS[wKind(w)] || '')}</span></h3><span class="sp"></span><b>${inr(sum(W, x => x.amount))}</b>${r ? ` · ${runDue(r) > 0.5 ? `<span class="chip c-warn">${inr(runDue(r))} due</span>` : '<span class="chip c-ok">Paid</span>'}` : ' · <span class="chip c-mut">Wages not generated</span>'}</div>
    ${W.length ? `<table class="stack" style="margin-top:6px"><thead><tr><th>Date</th><th>Bill / garment</th><th>Article</th><th>Work</th><th class="n">Qty</th><th class="n">Rate</th><th class="n">Amount</th></tr></thead><tbody>${W.map(x => `<tr><td>${fmtDs(x.date)}</td><td><a href="#garment-${x.gid}">${h(x.no)}</a></td><td>${h(tpl(x.tplId)?.name?.split(' (')[0] || '')}</td><td>${h(workName(x.work))}</td><td class="n">${x.qty}</td><td class="n">${x.missingRate ? '<span class="chip c-warn">not set</span>' : inr(x.rate)}</td><td class="n">${inr(x.amount)}</td></tr>`).join('')}</tbody></table>` : '<div class="muted" style="margin-top:6px">No completed work this week.</div>'}
    ${r && r.payments.length ? `<div class="hint">Payments: ${r.payments.map(p => `${fmtD(p.date)} · ${h(p.mode)}${p.txn ? ' (' + h(p.txn) + ')' : ''} · ${inr(p.amount)}`).join(' | ')}</div>` : ''}</div>`).join('')}`;
}};
async function wageRepPDF(ws){
  const we = dateAdd(ws, 6), doc = new PDFDoc({landscape: true}), rows = [];
  await pdfHeader(doc, 'KARIGAR WEEKLY WORK & WAGES', [`${fmtD(ws)} – ${fmtD(we)}`, `Printed ${fmtDT(nowISO())}`]);
  payPeople('weekly').forEach(w => { const W = workOf(w.id, ws, we), r = runFor(w.id, ws); rows.push({_section: `${w.name} · ${WKINDS[wKind(w)] || ''} · earned ${inr2(sum(W, x => x.amount))}${r ? ' · paid ' + inr2(runPaid(r)) : ''}`}); W.forEach(x => rows.push([fmtDs(x.date), x.no, tpl(x.tplId)?.name?.split(' (')[0] || '', workName(x.work), String(x.qty), inr2(x.rate), inr2(x.amount)])); if(r) r.payments.forEach(p => rows.push(['', 'Paid ' + fmtDs(p.date), p.mode + (p.txn ? ' ' + p.txn : ''), '', '', '', inr2(p.amount)])); });
  doc.table([{t: 'Date', w: 0.7}, {t: 'Bill / garment', w: 1.1}, {t: 'Article', w: 1.4}, {t: 'Work', w: 1.4}, {t: 'Qty', w: 0.5, align: 'right'}, {t: 'Rate', w: 0.8, align: 'right'}, {t: 'Amount', w: 0.9, align: 'right'}], rows, {size: 9});
  await openPDF(doc, `karigar-wages-${ws}.pdf`);
}

/* ---------------- cashbook & daily closing ---------------- */
VIEWS.cashbook = {perm: 'accounts', title: 'Cashbook', fn: () => {
  if(UI.cbd && UI.cbd > todayISO()) UI.cbd = todayISO();   // CR-3: any past day, never a future one
  const d = UI.cbd || todayISO(), D = dayCash(d), closed = D.closing, banks = ST().banks || [];
  const r = (x, sign) => `<tr><td>${h(x.cat)}</td><td>${h(x.party || '')}</td><td style="font-size:12.5px">${h(x.ref || '')}${x.txn ? ' · ' + h(x.txn) : ''}</td><td>${h(x.mode)}</td><td class="n">${sign || ''}${inr(x.amount)}</td><td class="muted" style="font-size:12px">${h(x.by || '')}</td></tr>`;
  const sec = (t, L, sign, empty) => `<h3 style="margin:16px 0 6px">${t}</h3><table class="stack"><thead><tr><th>Type</th><th>Customer / party</th><th>Reference</th><th>Mode</th><th class="n">Amount</th><th>By</th></tr></thead><tbody>${L.map(x => r(x, sign)).join('') || `<tr><td colspan="6" class="muted">${empty}</td></tr>`}${L.length ? `<tr style="font-weight:700"><td colspan="4">Total</td><td class="n">${sign || ''}${inr(sum(L, x => x.amount))}</td><td></td></tr>` : ''}</tbody></table>`;
  const outsBy = D.outC.filter(x => x.partyKind === 'worker');
  return `<div class="row ac"><div><h1>Cashbook</h1><div class="sub">Every receipt and payment from bills, wages, vendors and expenses, by day. Closing cash carries forward to the next day.</div></div><span class="sp"></span><button onclick="cashPDF('${d}')">⬇ PDF</button><button onclick="saveCSV('cashbook-${d}.csv',[['Section','Type','Party','Reference','Mode','Txn','Amount','By'],...(D=>[...D.inC.map(x=>['Cash in',x.cat,x.party,x.ref,x.mode,x.txn,x.amount,x.by]),...D.wd.map(x=>['Cash from bank',x.cat,x.party,x.ref,x.mode,x.txn,x.amount,x.by]),...D.dep.map(x=>['Deposited',x.cat,x.party,x.ref,x.mode,x.txn,x.amount,x.by]),...D.rd.map(x=>['Recurring deposit',x.cat,x.party,x.ref,x.mode,x.txn,x.amount,x.by]),...D.outC.map(x=>['Cash out',x.cat,x.party,x.ref,x.mode,x.txn,x.amount,x.by]),...D.nonCashIn.map(x=>['Non-cash in',x.cat,x.party,x.ref,x.mode,x.txn,x.amount,x.by]),...D.nonCashOut.map(x=>['Non-cash out',x.cat,x.party,x.ref,x.mode,x.txn,x.amount,x.by])])(dayCash('${d}'))])">⬇ CSV</button></div>
  <div class="row ac" style="gap:8px;margin-bottom:10px">${!closed ? `<button onclick="cashEntry('withdraw')">+ Cash from bank</button><button onclick="cashEntry('receipt')">+ Other receipt</button><button onclick="cashEntry('expense')">+ Expense</button><button onclick="cashEntry('deposit')">+ Bank deposit</button><button onclick="cashEntry('rd')">+ Recurring deposit</button>` : `<button disabled title="This day is closed. Expenses can be added only to open days.">+ Expense</button><span class="muted" style="font-size:12.5px">Day closed — expenses can be added only to open days</span>`}</div>
  <div class="row ac" style="gap:8px;margin-bottom:10px"><button class="sm" onclick="UI.cbd=dateAdd('${d}',-1);render()">‹ Prev day</button><input type="date" value="${d}" max="${todayISO()}" onchange="if(this.value>todayISO()){toast('The cashbook cannot be opened for a future date','bad');this.value='${d}';return}UI.cbd=this.value;render()" style="width:auto"><button class="sm" ${d >= todayISO() ? 'disabled title="Today is the latest day"' : ''} onclick="UI.cbd=dateAdd('${d}',1);render()">Next day ›</button>${closed ? `<span class="chip c-ok">Closed by ${h(closed.by)}</span>` : '<span class="chip c-warn">Open</span>'}</div>
  <div class="kpis">${kpi('e. Carried forward', inr(D.opening))}${kpi('a. Cash in', inr(sum(D.inC, x => x.amount) + sum(D.wd, x => x.amount)), 'ok')}${kpi('b. Deposited (bank & RD)', inr(sum(D.dep, x => x.amount) + sum(D.rd, x => x.amount)))}${kpi('c. Cash out', inr(sum(D.outC, x => x.amount)), 'bad')}${kpi('d. Closing cash', inr(closed ? (closed.counted ?? closed.expected) : D.expected))}</div>
  <div class="card">
    <div class="note"><b>e. Carried forward from ${D.prevDate ? fmtD(D.prevDate) : 'opening balance'}:</b> ${inr(D.opening)}</div>
    ${sec('a. Cash in — payments received in cash', [...D.inC, ...D.wd], '', 'No cash received.')}
    ${D.nonCashIn.length ? sec('Received by UPI / card / bank (not in cash in hand)', D.nonCashIn, '', '') : ''}
    <h3 style="margin:16px 0 6px">b. Deposited to bank & recurring deposit</h3><table class="stack"><thead><tr><th>Date</th><th>Bank / RD</th><th>Account no. / reference</th><th class="n">Amount</th><th>By</th></tr></thead><tbody>${D.dep.map(x => { const b = banks.find(k => k.id === x.bankId) || {}; return `<tr><td>${fmtD(x.date)}</td><td>${h(b.bank || x.party)}</td><td>${h(b.acct || '')}</td><td class="n">${inr(x.amount)}</td><td>${h(x.by)}</td></tr>`; }).join('')}${D.rd.map(x => `<tr><td>${fmtD(x.date)}</td><td>Recurring deposit${x.party ? ' · ' + h(x.party) : ''}</td><td>${h([x.txn, x.ref].filter(Boolean).join(' · '))}</td><td class="n">${inr(x.amount)}</td><td>${h(x.by)}</td></tr>`).join('')}${D.dep.length + D.rd.length ? '' : '<tr><td colspan="5" class="muted">No deposit.</td></tr>'}</tbody></table>
    ${sec('c. Cash out — expenses, advances, salaries & vendor payments', D.outC, '− ', 'No cash paid out.')}
    ${outsBy.length ? `<div class="hint">Salaries & advances by person: ${[...new Set(outsBy.map(x => x.party))].map(p => `${h(p)} ${inr(sum(outsBy.filter(x => x.party === p), x => x.amount))}`).join(' · ')}</div>` : ''}
    ${D.nonCashOut.length ? sec('Paid by UPI / card / bank', D.nonCashOut, '− ', '') : ''}
    <h3 style="margin:16px 0 6px">d. Closing</h3>
    <table class="ikv2" style="max-width:520px"><tr><td>Carried forward</td><td class="n">${inr(D.opening)}</td></tr><tr><td>+ Cash in</td><td class="n">${inr(sum(D.inC, x => x.amount) + sum(D.wd, x => x.amount))}</td></tr><tr><td>− Cash out</td><td class="n">${inr(sum(D.outC, x => x.amount))}</td></tr><tr><td>− Deposited to bank</td><td class="n">${inr(sum(D.dep, x => x.amount))}</td></tr><tr><td>− Recurring deposit</td><td class="n">${inr(sum(D.rd, x => x.amount))}</td></tr><tr class="itot"><td>Cash in hand</td><td class="n">${inr(D.expected)}</td></tr>
    ${closed ? `<tr><td>Counted</td><td class="n">${inr(closed.counted)}</td></tr><tr class="${Math.abs(closed.diff) > 0.5 ? 'idue' : ''}"><td>Difference</td><td class="n">${inr(closed.diff)}</td></tr>` : ''}</table>
    ${!closed && can('cashclose') ? `<div class="row ac" style="margin-top:10px"><label class="inline">Cash counted ₹ <input id="cbCount" type="number" step="any" style="width:140px;margin-left:6px" value="${D.expected}"></label><button class="pri" onclick="closeDay('${d}')">Close the day</button></div>` : closed && can('txedit') ? `<button class="sm ghost" style="margin-top:8px" onclick="reopenDay('${d}')">Reopen this day</button>` : ''}
  </div>`;
}};
function cashEntry(kind){
  const banks = ST().banks || [], d = UI.cbd || todayISO();
  const F = kind === 'expense' ? [{k: 'cat', label: 'Expense head', type: 'select', options: ST().expenseCats || ['Other']}, {k: 'party', label: 'Paid to'}, {k: 'amount', label: 'Amount ₹', type: 'number'}, {k: 'mode', label: 'Mode', type: 'select', options: PAY_MODES}, {k: 'txn', label: 'Transaction no. (not for cash)'}, {k: 'note', label: 'Note', full: true}]
    : kind === 'receipt' ? [{k: 'cat', label: 'Type', type: 'select', options: ['Owner funds introduced', 'Other business receipt', 'Other authorised receipt']}, {k: 'party', label: 'From'}, {k: 'amount', label: 'Amount ₹', type: 'number'}, {k: 'mode', label: 'Mode', type: 'select', options: PAY_MODES}, {k: 'txn', label: 'Transaction no. (not for cash)'}, {k: 'note', label: 'Note', full: true}]
    : kind === 'rd' ? [{k: 'party', label: 'RD account / agent', value: ST().rd?.name || ''}, {k: 'amount', label: 'Amount ₹', type: 'number', value: ST().rd?.amount || ''}, {k: 'txn', label: 'Receipt / passbook no.'}, {k: 'note', label: 'Note', full: true}]
    : [{k: 'bankId', label: 'Bank account', type: 'select', options: banks.map(b => [b.id, `${b.bank} · ${b.acct} (${b.label})`])}, {k: 'amount', label: 'Amount ₹', type: 'number'}, {k: 'txn', label: 'Deposit slip / reference'}, {k: 'note', label: 'Note', full: true}];
  prompt2({expense: 'Add expense', receipt: 'Other receipt', deposit: 'Cash deposited to bank', rd: 'Recurring deposit paid from cash', withdraw: 'Cash withdrawn from bank'}[kind], [{k: 'date', label: 'Date', type: 'date', value: d}, ...F], x => {
    if(num(x.amount) <= 0) return toast('Enter the amount', 'bad'); if(!canTouchDate(x.date) || (kind === 'expense' && dayClosed(x.date))) return toast('That day is closed — expenses can be added only to open days', 'bad');
    if(x.mode && needsTxn(x.mode) && !String(x.txn || '').trim()) return toast('Enter the transaction number', 'bad');
    const b = banks.find(k => k.id === x.bankId);
    coll('cashbook').push({id: uid('cb'), date: x.date, dir: kind === 'expense' || kind === 'deposit' || kind === 'rd' ? 'out' : 'in', kind, cat: kind === 'deposit' ? 'Deposited to bank' : kind === 'rd' ? 'Recurring deposit' : kind === 'withdraw' ? 'Cash from bank' : x.cat, party: b ? `${b.bank} ${b.acct}` : x.party || '', bankId: x.bankId || '', note: x.note || '', amount: num(x.amount), mode: kind === 'deposit' || kind === 'withdraw' || kind === 'rd' ? 'Cash' : x.mode, txn: x.txn || '', by: meName()});
    actLog('Cashbook entry', `${kind} · ${inr(x.amount)}`); save(); render();
  }, 'Save');
}
function closeDay(d){
  const D = dayCash(d), counted = num(document.getElementById('cbCount').value), diff = r2(counted - D.expected);
  const go2 = () => { coll('closings').push({id: uid('cl'), date: d, opening: D.opening, expected: D.expected, counted, diff, by: meName(), at: nowISO()}); actLog('Day closed', `${fmtD(d)} · counted ${inr(counted)}${diff ? ' · difference ' + inr(diff) : ''}`); save(); render(); toast('Day closed — changes now need owner permission', 'ok'); };
  if(Math.abs(diff) > 0.5) ask(`Counted cash differs from expected by ${inr(diff)}. Close the day anyway?`, go2, 'Close day'); else go2();
}
function reopenDay(d){ prompt2('Reopen ' + fmtD(d), [{k: 'why', label: 'Reason', required: true, full: true}], x => { DB.closings = coll('closings').filter(c => c.date !== d); actLog('Day reopened', `${fmtD(d)} · ${x.why}`); save(); render(); }); }
async function cashPDF(d){
  const D = dayCash(d), doc = new PDFDoc(), rows = [];
  await pdfHeader(doc, 'DAILY CASHBOOK', [fmtD(d), D.closing ? 'Closed by ' + D.closing.by : 'Not closed']);
  rows.push({_section: 'Carried forward'}, ['', 'From ' + (D.prevDate ? fmtD(D.prevDate) : 'opening'), '', inr2(D.opening)]);
  rows.push({_section: 'Cash in'}); [...D.inC, ...D.wd].forEach(x => rows.push([x.cat, x.party, x.ref, inr2(x.amount)]));
  if(D.nonCashIn.length){ rows.push({_section: 'Received by UPI / card / bank'}); D.nonCashIn.forEach(x => rows.push([x.cat + ' · ' + x.mode, x.party, x.ref + (x.txn ? ' ' + x.txn : ''), inr2(x.amount)])); }
  rows.push({_section: 'Deposited to bank & recurring deposit'}); D.dep.forEach(x => rows.push(['Deposit', x.party, x.txn || '', inr2(x.amount)])); D.rd.forEach(x => rows.push(['Recurring deposit', x.party, x.txn || '', inr2(x.amount)]));
  rows.push({_section: 'Cash out'}); D.outC.forEach(x => rows.push([x.cat, x.party, x.ref, inr2(x.amount)]));
  rows.push(Object.assign(['Cash in hand', '', '', inr2(D.expected)], {_bold: true})); if(D.closing) rows.push(Object.assign(['Counted', '', 'Difference ' + inr2(D.closing.diff), inr2(D.closing.counted)], {_bold: true}));
  doc.table([{t: 'Particulars', w: 1.6}, {t: 'Party', w: 1.5}, {t: 'Reference', w: 1.6}, {t: 'Amount', w: 1, align: 'right'}], rows, {size: 9});
  await openPDF(doc, `cashbook-${d}.pdf`);
}
/* older entry points now go through the customer account (txn no. required, split across bills) */
function recordPayment(oid){ const o = ord(oid); return receivePayment(o.customerId, oid); }
function quickPayment(){ return receivePayment(); }
