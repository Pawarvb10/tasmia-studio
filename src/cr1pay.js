/* =====================================================================
   cr1pay.js : salaries & wages with units / amount typed, leaves and the
               advance filled in from advances paid (PRD 09.2 C1–C6),
               vendor payments (PRD 09.4), KYC documents, salary slips
   ===================================================================== */
const runLeaves = r => num(r.leaves);
const vendorAdvBal = vid => r2(sum(coll('ledger').filter(l => l.party === 'vendor' && l.partyId === vid && l.type === 'advance'), l => num(l.amount)) - sum(coll('vendorruns').filter(r => r.vendorId === vid), r => num(r.advAdjust)));
const vrunPaid = r => r2(sum(r.payments || [], p => num(p.amount)));
function advList(wid){ return coll('ledger').filter(l => l.party === 'worker' && l.partyId === wid && l.type === 'advance').sort(by(l => l.date)); }
const _payrollV4 = VIEWS.payroll.fn;
VIEWS.payroll.fn = () => {
  if(!CR1()) return _payrollV4();
  const tab = UI.prt || 'weekly';
  if(tab === 'people' || tab === 'advances'){ let x = _payrollV4(); x = x.replace('Masters and karigars are paid weekly for work completed × the Rate master wage.', 'Masters and karigars: weekly, units and amount entered by hand.');
    x = x.replace(/Work done × rate/g, 'Units &amp; amount typed'); return x.replace(/(<div class="tabs" style="margin-bottom:10px">)([\s\S]*?)(<\/div>)/, (m, a, b, c) => a + b + `<button class="" onclick="UI.prt='vendors';render()">Vendor payments</button>` + c) + (tab === 'people' && ME.role === 'owner' ? kycCard() : ''); }
  const weekly = tab === 'weekly', ws = UI.prw || weekStart(dateAdd(todayISO(), -7)), we = dateAdd(ws, 6), ms = UI.prm || monthStart(dateAdd(todayISO(), -15)), me = monthEnd(ms);
  const head = `<div class="row ac"><div><h1>Salaries &amp; wages</h1><div class="sub">Masters and karigars: weekly, units and amount entered by hand. Manager and studio staff: fixed monthly salary. The advance to adjust is filled in from advances already paid.</div></div><span class="sp"></span><button onclick="saveCSV('payroll.csv',[['Person','Cycle','From','To','Units','Amount','Advance','Leaves','Other','Net','Paid','Due'],...coll('payruns').map(r=>[worker(r.workerId)?.name,r.cycle,r.from,r.to,r.units??'',r.earned,r.advAdjust,r.leaves||0,r.deductions,r.net,runPaid(r),runDue(r)])])">⬇ CSV</button><button onclick="giveAdvance()">+ Salary advance</button><button onclick="editPayPerson()">+ Add person</button></div>
  <div class="tabs" style="margin-bottom:10px">${[['weekly', 'Weekly wages'], ['monthly', 'Monthly salaries'], ['people', 'Salary master'], ['advances', 'Advances'], ['vendors', 'Vendor payments']].map(([k, l]) => `<button class="${tab === k ? 'on' : ''}" onclick="UI.prt='${k}';render()">${l}</button>`).join('')}</div>`;
  if(tab === 'vendors') return head + vendorTab();
  const wr = wageReminder();
  const from = weekly ? ws : ms, to = weekly ? we : me, P = payPeople(weekly ? 'weekly' : 'monthly'), rows = P.map(w => ({w, r: runFor(w.id, from)}));
  const cell = (r, f, neg) => r ? (num(f(r)) ? (neg ? '− ' : '') + inr(f(r)) : '—') : '—';
  return head + (weekly && wr ? `<div class="flag gold" role="status"><b>Sunday reminder</b> — wages not entered for ${fmtDs(wr.ws)}–${fmtDs(wr.we)}: ${wr.miss.map(w => h(w.name)).join(', ')}.${wr.ws !== ws ? ` <button class="sm" onclick="UI.prw='${wr.ws}';render()">Go to that week</button>` : ''}</div>` : '')
  + `<div class="row ac" style="gap:8px;margin-bottom:10px"><button class="sm" onclick="${weekly ? `UI.prw=dateAdd('${ws}',-7)` : `UI.prm=monthStart(dateAdd('${ms}',-1))`};render()">‹ Prev</button><b>${weekly ? `Week ${fmtD(from)} – ${fmtD(to)}` : parseD(from).toLocaleDateString('en-IN', {month: 'long', year: 'numeric'})}</b><button class="sm" onclick="${weekly ? `UI.prw=dateAdd('${ws}',7)` : `UI.prm=monthStart(dateAdd('${me}',1))`};render()">Next ›</button><span class="sp"></span>${weekly ? `<button class="sm" onclick="go('wagerep')">Detailed weekly report →</button>` : ''}</div>
  <div class="card"><table class="stack"><thead><tr><th>Name</th>${weekly ? '<th class="n">Units</th>' : ''}<th class="n">${weekly ? 'Amount' : 'Salary'}</th><th class="n">− Advance</th><th class="n">− Leaves</th><th class="n">− Other</th><th class="n">Net payable</th><th class="n">Paid</th><th>Status</th><th></th></tr></thead><tbody>
  ${rows.map(({w, r}) => `<tr><td><b>${h(w.name)}</b><div class="muted" style="font-size:12px">${h(w.designation || WKINDS[wKind(w)] || '')}</div></td>${weekly ? `<td class="n">${r ? h(r.units ?? '—') : '—'}</td>` : ''}<td class="n">${r ? inr(num(r.earned) + num(r.incentive)) : '—'}</td><td class="n">${cell(r, x => x.advAdjust)}</td><td class="n">${cell(r, runLeaves)}</td><td class="n">${cell(r, x => x.deductions)}</td><td class="n"><b>${r ? inr(r.net) : '—'}</b></td><td class="n">${r ? inr(runPaid(r)) : '—'}</td>
    <td>${!r ? `<span class="chip c-mut">Not entered</span>${advanceBalance(w.id) > 0 ? `<div class="muted" style="font-size:11.5px">Advance due ${inr(advanceBalance(w.id))}</div>` : ''}` : runDue(r) > 0.5 ? `<span class="chip c-warn">${inr(runDue(r))} due</span>` : '<span class="chip c-ok">Paid</span>'}</td>
    <td style="white-space:nowrap">${!r ? `<button class="sm pri" onclick="cr1Wages('${w.id}','${from}','${to}','${weekly ? 'weekly' : 'monthly'}')">Enter ${weekly ? 'wages' : 'salary'}</button>` : `${runDue(r) > 0.5 ? `<button class="sm pri" onclick="payRun('${r.id}')">Pay</button>` : ''}<button class="sm" onclick="viewRun('${r.id}')">Details</button>`}</td></tr>`).join('') || `<tr><td colspan="${weekly ? 10 : 9}" class="empty">Nobody on this pay cycle.</td></tr>`}
  <tr style="font-weight:700"><td>Total</td>${weekly ? `<td class="n">${sum(rows, x => x.r ? num(x.r.units) : 0)}</td>` : ''}<td class="n">${inr(sum(rows, x => x.r ? num(x.r.earned) + num(x.r.incentive) : 0))}</td><td class="n">${inr(sum(rows, x => x.r ? num(x.r.advAdjust) : 0))}</td><td class="n">${inr(sum(rows, x => x.r ? runLeaves(x.r) : 0))}</td><td class="n">${inr(sum(rows, x => x.r ? num(x.r.deductions) : 0))}</td><td class="n">${inr(sum(rows, x => x.r ? num(x.r.net) : 0))}</td><td class="n">${inr(sum(rows, x => x.r ? runPaid(x.r) : 0))}</td><td colspan="2"></td></tr></tbody></table></div>`;
};
function cr1Wages(wid, from, to, cycle){
  const w = worker(wid), adv = advanceBalance(wid), A = advList(wid), weekly = cycle === 'weekly', base = weekly ? '' : num(w.monthlySalary);
  // the advance still due, oldest first (advances minus what earlier pay already adjusted)
  let adj = sum(coll('payruns').filter(r => r.workerId === wid), r => num(r.advAdjust)); const open = []; A.forEach(l => { const left = num(l.amount) - Math.min(adj, num(l.amount)); adj = Math.max(0, adj - num(l.amount)); if(left > 0) open.push([l, left]); });
  openModal(`<div class="mbar"><b>${weekly ? 'Enter wages' : 'Monthly salary'} · ${h(w.name)} · ${fmtDs(from)}–${fmtDs(to)}</b><span class="sp"></span><button onclick="closeModal()">Cancel</button><button class="pri" onclick="saveCr1Wages('${wid}','${from}','${to}','${cycle}')">Save &amp; pay</button></div>
  <div class="fgrid">${weekly ? `<div><label>Units *</label><input id="wgU" type="number" step="any" min="0"></div>` : ''}<div><label>${weekly ? 'Amount ₹ *' : 'Fixed salary ₹'}</label><input id="wgA" type="number" step="any" value="${v(base)}" oninput="wgNet()"></div>
    <div><label>Advance to adjust ₹</label><input id="wgAdv" type="number" step="any" min="0" value="${adv > 0 ? adv : ''}" oninput="wgNet()" style="background:#f6f0f9"></div><div><label>Leaves ₹</label><input id="wgL" type="number" step="any" min="0" oninput="wgNet()"></div><div><label>Other deductions ₹</label><input id="wgO" type="number" step="any" min="0" oninput="wgNet()"></div><div class="full"><label>Note</label><input id="wgN"></div></div>
  <div class="note" style="margin-top:10px">${adv > 0 ? `<b>Advance filled in automatically</b> from Advances: ${open.map(([l, left]) => `${inr(left)} on ${fmtDs(l.date)} (${h(l.mode || 'Cash')}${l.txn ? ' ' + h(l.txn) : ''})`).join(' + ')} = ${inr(adv)} due. Lower it to adjust less this ${weekly ? 'week' : 'month'}; the rest stays due.` : 'No advance due.'}</div>
  <div style="margin-top:10px;font-size:15px">Net payable <b id="wgNet">${inr(num(base) - Math.min(adv, num(base) || adv))}</b></div>`);
  setTimeout(wgNet, 0);
}
function wgNet(){ const g = id => num(document.getElementById(id)?.value), n = g('wgA') - g('wgAdv') - g('wgL') - g('wgO'); const el = document.getElementById('wgNet'); if(el){ el.textContent = inr(n); el.style.color = n < 0 ? 'var(--bad)' : ''; } }
function saveCr1Wages(wid, from, to, cycle){
  const g = id => document.getElementById(id), weekly = cycle === 'weekly', units = weekly ? g('wgU').value : '', amt = num(g('wgA').value), adv = num(g('wgAdv').value), lv = num(g('wgL').value), oth = num(g('wgO').value);
  if(weekly && (units === '' || num(units) < 0)) return toast('Enter the units for the week', 'bad');
  if(!(amt > 0)) return toast('Enter the amount', 'bad');
  if(adv > advanceBalance(wid) + 0.5) return toast(`Only ${inr(advanceBalance(wid))} advance is due`, 'bad');
  const net = r2(amt - adv - lv - oth); if(net < 0) return toast('Deductions are more than the amount', 'bad');
  if(runFor(wid, from)) return toast('Already entered for this period', 'bad');
  const r = {id: uid('pr'), workerId: wid, cycle, from, to, units: weekly ? num(units) : undefined, earned: amt, incentive: 0, leaves: lv, deductions: oth, advAdjust: adv, net, manual: true, payments: [], note: g('wgN').value, by: meName(), at: nowISO(), workIds: []};
  coll('payruns').push(r); actLog(weekly ? 'Wages entered' : 'Salary entered', `${worker(wid)?.name} · ${fmtDs(from)}–${fmtDs(to)} · net ${inr(net)}`); closeModal(); save(); render(); if(net > 0) payRun(r.id);
}
const _viewRunV4 = viewRun;
viewRun = function(rid){
  const r = coll('payruns').find(x => x.id === rid); if(!CR1() || !r.manual) return _viewRunV4(rid);
  const w = worker(r.workerId);
  openModal(`<div class="mbar"><b>${h(w.name)} · ${fmtD(r.from)} – ${fmtD(r.to)}</b><span class="sp"></span><button onclick="salarySlipPDF('${rid}')">⬇ Salary slip</button>${runDue(r) > 0.5 ? `<button class="pri" onclick="closeModal();payRun('${rid}')">Pay</button>` : ''}<button onclick="closeModal()">Close</button></div>
  <table class="ikv2">${r.units !== undefined ? `<tr><td>Units</td><td class="n">${h(r.units)}</td></tr>` : ''}<tr><td>${r.cycle === 'monthly' ? 'Salary' : 'Amount'}</td><td class="n">${inr(r.earned)}</td></tr>${r.advAdjust ? `<tr><td>Advance adjusted</td><td class="n">− ${inr(r.advAdjust)}</td></tr>` : ''}${runLeaves(r) ? `<tr><td>Leaves</td><td class="n">− ${inr(runLeaves(r))}</td></tr>` : ''}${r.deductions ? `<tr><td>Other deductions</td><td class="n">− ${inr(r.deductions)}</td></tr>` : ''}<tr class="itot"><td>Net payable</td><td class="n">${inr(r.net)}</td></tr>
  ${r.payments.map(p => `<tr><td>Paid ${fmtD(p.date)} · ${h(p.mode)}${p.txn ? ' · ' + h(p.txn) : ''}</td><td class="n">${inr(p.amount)}</td></tr>`).join('')}<tr class="itot"><td>Outstanding</td><td class="n">${inr(runDue(r))}</td></tr></table>${r.note ? `<div class="hint">${h(r.note)}</div>` : ''}`, true);
};
async function salarySlipPDF(rid){   // PRD 09.2 C5 — the shop logo comes from Settings (pdfHeader)
  const r = coll('payruns').find(x => x.id === rid), w = worker(r.workerId), doc = new PDFDoc();
  await pdfHeader(doc, 'SALARY SLIP', [`${fmtD(r.from)} – ${fmtD(r.to)}`, `Issued ${fmtD(todayISO())}`]);
  doc.kv([['Name', w.name], ['Role', w.designation || WKINDS[wKind(w)] || ''], ['Pay cycle', r.cycle === 'monthly' ? 'Monthly' : 'Weekly'], ['Mobile', w.phone || '']], 2);
  const rows = [r.units !== undefined ? ['Units', String(r.units)] : null, [r.cycle === 'monthly' ? 'Salary' : 'Amount for the week', inr(r.earned)], r.advAdjust ? ['Less: advance adjusted', '− ' + inr(r.advAdjust)] : null, runLeaves(r) ? ['Less: leaves', '− ' + inr(runLeaves(r))] : null, r.deductions ? ['Less: other deductions', '− ' + inr(r.deductions)] : null, Object.assign(['Net payable', inr(r.net)], {_bold: true}), ...r.payments.map(p => [`Paid ${fmtD(p.date)} · ${p.mode}${p.txn ? ' · ' + p.txn : ''}`, inr(p.amount)]), Object.assign(['Balance', inr(runDue(r))], {_bold: true})].filter(Boolean);
  doc.table([{t: 'Particulars', w: 3}, {t: 'Amount', w: 1.2, align: 'right'}], rows, {size: 10});
  doc.y += 30; doc.text(doc.M, doc.y, 'Received by', 9, false, '#555555'); doc.text(doc.W - doc.M, doc.y, 'For ' + ST().shop, 9, true, '#222222', 'right');
  await openPDF(doc, `salary-slip-${slug(w.name)}-${r.from}.pdf`);
}
/* ---------------- KYC documents, owner only (PRD 09.2 C4) ---------------- */
function kycCard(){ const W = coll('workers').filter(w => w.active !== false);
  return `<div class="card"><div class="row ac"><h3 style="margin:0">KYC documents</h3><span class="chip c-mut">Owner only</span><span class="sp"></span><span class="muted" style="font-size:12.5px">PDF, JPG or PNG · up to 10 MB each</span></div>
  <table class="stack" style="margin-top:8px"><thead><tr><th>Person</th><th>Documents</th><th></th></tr></thead><tbody>${W.map(w => `<tr><td><b>${h(w.name)}</b></td><td>${(w.kyc || []).map((d, k) => `<a href="#" onclick="openKyc('${w.id}',${k});return false">${h(d.kind ? d.kind + ' — ' : '')}${h(d.name)}</a> <span class="muted" style="font-size:11.5px">${(d.size / 1048576).toFixed(1)} MB · ${fmtDs(d.at)}</span> <button class="sm ghost danger" onclick="rmKyc('${w.id}',${k})" aria-label="Remove ${h(d.name)}">✕</button>`).join('<br>') || '<span class="muted">None</span>'}</td>
    <td><label class="btn sm" style="cursor:pointer">+ Upload<input type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" multiple hidden onchange="addKyc('${w.id}',this.files)"></label></td></tr>`).join('')}</tbody></table></div>`; }
async function addKyc(wid, files){
  if(ME.role !== 'owner') return toast('Only the owner can add KYC documents', 'bad');
  const w = worker(wid); let n = 0;
  for(const f of files){ if(!/\.(pdf|jpe?g|png)$/i.test(f.name) && !/^(application\/pdf|image\/(jpeg|png))$/.test(f.type)) { toast(`${f.name}: only PDF, JPG or PNG`, 'bad'); continue; } if(f.size > 10 * 1048576){ toast(`${f.name} is over 10 MB`, 'bad'); continue; }
    const id = await mediaPut(f); (w.kyc = w.kyc || []).push({id, name: f.name, type: f.type, size: f.size, at: nowISO(), by: meName()}); n++; }
  if(n){ actLog('KYC uploaded', `${w.name} · ${n} file${n > 1 ? 's' : ''}`); save(); render(); toast(`${n} document${n > 1 ? 's' : ''} saved`, 'ok'); }
}
async function openKyc(wid, k){ if(ME.role !== 'owner') return; const d = worker(wid).kyc[k], u = await mediaUrl(d.id); if(!u) return toast('File not found on this device', 'bad'); const a = document.createElement('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener'; a.download = d.name; document.body.appendChild(a); a.click(); a.remove(); }
function rmKyc(wid, k){ const w = worker(wid); ask(`Remove ${w.kyc[k].name}?`, () => { const d = w.kyc.splice(k, 1)[0]; mediaDel(d.id); actLog('KYC removed', `${w.name} · ${d.name}`); save(); render(); }, 'Remove'); }
/* ---------------- vendor payments (PRD 09.4 C1–C3) ---------------- */
function vendorTab(){
  const R = coll('vendorruns').slice().sort(by(r => r.at, -1)), V = coll('vendors').filter(x => x.active !== false);
  return `<div class="row ac" style="margin-bottom:10px"><span class="muted">Net payable = total − advance paid − adjustments. Advances to a vendor are filled in automatically.</span><span class="sp"></span><button class="sm" onclick="vendorAdvance()">+ Vendor advance</button><button class="sm pri" onclick="vendorPayEntry()">+ Vendor payment</button></div>
  <div class="card"><table class="stack"><thead><tr><th>Vendor</th><th>Period</th><th class="n">Total</th><th class="n">− Advance</th><th class="n">− Adjustments</th><th class="n">Net payable</th><th class="n">Paid</th><th>Status</th><th></th></tr></thead><tbody>
  ${R.map(r => `<tr><td><b>${h(vendor(r.vendorId)?.name || '')}</b>${r.note ? `<div class="muted" style="font-size:12px">${h(r.note)}</div>` : ''}</td><td>${fmtDs(r.from)} – ${fmtDs(r.to)}</td><td class="n">${inr(r.total)}</td><td class="n">${num(r.advAdjust) ? inr(r.advAdjust) : '—'}</td><td class="n">${num(r.adjust) ? inr(r.adjust) : '—'}</td><td class="n"><b>${inr(r.net)}</b></td><td class="n">${inr(vrunPaid(r))}</td>
    <td>${r.net - vrunPaid(r) > 0.5 ? `<span class="chip c-warn">${inr(r.net - vrunPaid(r))} due</span>` : '<span class="chip c-ok">Paid</span>'}</td><td>${r.net - vrunPaid(r) > 0.5 ? `<button class="sm pri" onclick="vendorPay('${r.id}')">Pay</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="9" class="empty">No vendor payments yet.</td></tr>'}</tbody></table></div>
  <div class="card"><h3>Advances due from vendors</h3>${V.filter(x => vendorAdvBal(x.id) > 0).map(x => `<div>${h(x.name)}: <b>${inr(vendorAdvBal(x.id))}</b></div>`).join('') || '<div class="muted">None.</div>'}</div>`;
}
function vendorPayEntry(){
  const V = coll('vendors').filter(x => x.active !== false), m = monthStart(todayISO());
  openModal(`<div class="mbar"><b>Vendor payment</b><span class="sp"></span><button onclick="closeModal()">Cancel</button><button class="pri" onclick="saveVendorEntry()">Save &amp; pay</button></div>
  <div class="fgrid"><div><label>Vendor</label><select id="vpV" onchange="document.getElementById('vpAdv').value=(vendorAdvBal(this.value)||'');vpNet()">${V.map(x => opt(x.id, x.name)).join('')}</select></div><div><label>From</label><input id="vpF" type="date" value="${m}"></div><div><label>To</label><input id="vpT" type="date" value="${todayISO()}"></div>
    <div><label>Total for the period ₹ *</label><input id="vpTot" type="number" step="any" oninput="vpNet()"></div><div><label>Advance paid ₹ (filled in)</label><input id="vpAdv" type="number" step="any" value="${V[0] && vendorAdvBal(V[0].id) > 0 ? vendorAdvBal(V[0].id) : ''}" oninput="vpNet()" style="background:#f6f0f9"></div><div><label>Adjustments ₹</label><input id="vpAdj" type="number" step="any" oninput="vpNet()"></div><div class="full"><label>Note</label><input id="vpN" placeholder="e.g. 14 pcs dyeing, 6 fall & picco"></div></div>
  <div style="margin-top:10px;font-size:15px">Net payable <b id="vpNet">₹0</b></div>`);
}
function vpNet(){ const g = id => num(document.getElementById(id).value); document.getElementById('vpNet').textContent = inr(g('vpTot') - g('vpAdv') - g('vpAdj')); }
function saveVendorEntry(){
  const g = id => document.getElementById(id), vid = g('vpV').value, tot = num(g('vpTot').value), adv = num(g('vpAdv').value), adj = num(g('vpAdj').value);
  if(!(tot > 0)) return toast('Enter the total', 'bad'); if(adv > vendorAdvBal(vid) + 0.5) return toast(`Only ${inr(vendorAdvBal(vid))} advance is with this vendor`, 'bad');
  const net = r2(tot - adv - adj); if(net < 0) return toast('Advance and adjustments are more than the total', 'bad');
  const r = {id: uid('vr'), vendorId: vid, from: g('vpF').value, to: g('vpT').value, total: tot, advAdjust: adv, adjust: adj, net, note: g('vpN').value, by: meName(), at: nowISO(), payments: []};
  coll('vendorruns').push(r); actLog('Vendor payment entered', `${vendor(vid)?.name} · net ${inr(net)}`); closeModal(); save(); render(); if(net > 0) vendorPay(r.id);
}
function vendorPay(rid){ const r = coll('vendorruns').find(x => x.id === rid), due = r2(r.net - vrunPaid(r));
  openModal(`<div class="mbar"><b>Pay ${h(vendor(r.vendorId)?.name || '')} · ${inr(due)} due</b><span class="sp"></span><button onclick="closeModal()">Cancel</button><button class="pri" onclick="saveVendorPay('${rid}')">Save payment</button></div>
  <div class="fgrid"><div><label>Amount ₹ *</label><input id="vqA" type="number" step="any" value="${due}"></div><div><label>Date *</label><input id="vqD" type="date" value="${todayISO()}"></div><div><label>Mode</label>${payModeSel('vqM')}</div>${txnBox('vqM', '', false)}</div>`); }
function saveVendorPay(rid){
  const r = coll('vendorruns').find(x => x.id === rid), amt = num(document.getElementById('vqA').value), date = document.getElementById('vqD').value, md = readMode('vqM'); if(!md) return;
  if(!(amt > 0) || amt > r.net - vrunPaid(r) + 0.5) return toast(`Enter up to ${inr(r.net - vrunPaid(r))}`, 'bad'); if(!date) return toast('Enter the date', 'bad'); if(!canTouchDate(date)) return toast('That day is closed', 'bad');
  const lg = {id: uid('lg'), party: 'vendor', partyId: r.vendorId, date, type: 'payment', amount: amt, mode: md.mode, txn: md.txn, note: 'Vendor payment ' + fmtDs(r.from) + '–' + fmtDs(r.to), by: meName(), runId: r.id};
  coll('ledger').push(lg); r.payments.push({id: lg.id, date, amount: amt, mode: md.mode, txn: md.txn}); actLog('Vendor paid', `${vendor(r.vendorId)?.name} · ${inr(amt)} · ${md.mode}`); closeModal(); save(); render(); toast('Payment saved', 'ok');
}
function vendorAdvance(){ const V = coll('vendors').filter(x => x.active !== false);
  openModal(`<div class="mbar"><b>Vendor advance</b><span class="sp"></span><button onclick="closeModal()">Cancel</button><button class="pri" onclick="saveVendorAdv()">Save</button></div>
  <div class="fgrid"><div><label>Vendor</label><select id="vaV">${V.map(x => opt(x.id, x.name)).join('')}</select></div><div><label>Amount ₹ *</label><input id="vaA" type="number" step="any"></div><div><label>Date *</label><input id="vaD" type="date" value="${todayISO()}"></div><div><label>Mode</label>${payModeSel('vaM')}</div>${txnBox('vaM', '', false)}<div class="full"><label>Note</label><input id="vaN"></div></div>`); }
function saveVendorAdv(){ const vid = document.getElementById('vaV').value, amt = num(document.getElementById('vaA').value), date = document.getElementById('vaD').value, md = readMode('vaM'); if(!md) return;
  if(!(amt > 0) || !date) return toast('Enter the amount and date', 'bad'); if(!canTouchDate(date)) return toast('That day is closed', 'bad');
  coll('ledger').push({id: uid('lg'), party: 'vendor', partyId: vid, date, type: 'advance', amount: amt, mode: md.mode, txn: md.txn, note: document.getElementById('vaN').value || 'Advance', by: meName()}); actLog('Vendor advance', `${vendor(vid)?.name} · ${inr(amt)}`); closeModal(); save(); render(); toast('Advance saved — it is filled in on the next payment', 'ok'); }
/* ---------------- add / edit a person, with KYC documents in the same form (PRD 09.2 C4) ---------------- */
const KYC_KINDS = ['Aadhaar card', 'PAN card', 'Bank passbook / cheque', 'Photo', 'Address proof', 'Other'];
const _editPayPersonV4 = editPayPerson;
editPayPerson = function(id){
  if(!CR1()) return _editPayPersonV4(id);
  const w = id ? worker(id) : null, owner = ME.role === 'owner'; UI.kycNew = [];
  openModal(`<div class="mbar"><b>${w ? 'Edit ' + h(w.name) : 'Add person to payroll'}</b><span class="sp"></span><button onclick="closeModal()">Cancel</button><button class="pri" onclick="savePayPerson2('${id || ''}')">Save</button></div>
  <div class="fgrid"><div><label>Name *</label><input id="ppName" value="${v(w?.name)}"></div><div><label>Mobile</label><input id="ppPhone" inputmode="tel" value="${v(w?.phone)}"></div>
    <div><label>Type</label><select id="ppKind">${Object.entries(WKINDS).map(([k, l]) => opt(k, l, wKind(w) || 'stitching')).join('')}</select></div><div><label>Designation</label><input id="ppDes" value="${v(w?.designation)}"></div>
    <div><label>Pay cycle</label><select id="ppCycle" onchange="document.getElementById('ppSalBox').style.display=this.value==='monthly'?'':'none'">${opt('weekly', 'Weekly — units & amount typed', w?.payCycle || 'weekly')}${opt('monthly', 'Monthly — fixed salary', w?.payCycle || 'weekly')}</select></div>
    <div id="ppSalBox" style="${(w?.payCycle || 'weekly') === 'monthly' ? '' : 'display:none'}"><label>Monthly salary ₹</label><input id="ppSal" type="number" step="any" value="${v(w?.monthlySalary || '')}"></div></div>
  ${owner ? `<div style="margin-top:14px;border-top:1px solid var(--line);padding-top:12px"><div class="row ac"><b>KYC documents</b><span class="chip c-mut">Owner only</span><span class="sp"></span><span class="muted" style="font-size:12.5px">PDF, JPG or PNG · up to 10 MB each</span></div>
    <div id="ppKycList" style="margin-top:8px">${kycFormList(w)}</div>
    <div class="row ac" style="gap:8px;margin-top:8px"><select id="ppKycKind" style="width:auto">${KYC_KINDS.map(k => opt(k, k)).join('')}</select><label class="btn sm" style="cursor:pointer">+ Choose file<input type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" multiple hidden onchange="kycPick(this.files,'${id || ''}');this.value=''"></label></div>
    <div class="hint">Files are kept on this device with the studio's data. Only the owner can see or open them.</div></div>` : ''}`);
};
function kycFormList(w){
  const old = (w?.kyc || []).map((d, k) => `<div>📄 <a href="#" onclick="openKyc('${w.id}',${k});return false">${h(d.kind ? d.kind + ' — ' : '')}${h(d.name)}</a> <span class="muted" style="font-size:11.5px">${(d.size / 1048576).toFixed(1)} MB · ${fmtDs(d.at)}</span></div>`);
  const neu = (UI.kycNew || []).map((x, k) => `<div>📄 ${h(x.kind)} — ${h(x.file.name)} <span class="muted" style="font-size:11.5px">${(x.file.size / 1048576).toFixed(1)} MB · saves with the person</span> <button class="sm ghost danger" onclick="UI.kycNew.splice(${k},1);document.getElementById('ppKycList').innerHTML=kycFormList(${w ? `worker('${w.id}')` : 'null'})" aria-label="Remove">✕</button></div>`);
  return [...old, ...neu].join('') || '<div class="muted">No documents yet.</div>';
}
function kycPick(files, id){
  const kind = document.getElementById('ppKycKind').value;
  for(const f of files){ if(!/\.(pdf|jpe?g|png)$/i.test(f.name) && !/^(application\/pdf|image\/(jpeg|png))$/.test(f.type)){ toast(`${f.name}: only PDF, JPG or PNG`, 'bad'); continue; } if(f.size > 10 * 1048576){ toast(`${f.name} is over 10 MB`, 'bad'); continue; } UI.kycNew.push({file: f, kind}); }
  document.getElementById('ppKycList').innerHTML = kycFormList(id ? worker(id) : null);
}
async function savePayPerson2(id){
  const g = k => document.getElementById(k), name = g('ppName').value.trim(), phone = g('ppPhone').value.trim(), cyc = g('ppCycle').value, kind = g('ppKind').value;
  if(!name) return toast('Enter the name', 'bad');
  if(cyc === 'monthly' && !(num(g('ppSal').value) > 0)) return toast('Enter the monthly salary', 'bad');
  if(!id && coll('workers').some(o => normName(o.name) === normName(name) && normMob(o.phone) === normMob(phone))) return toast('This person already exists', 'bad');
  const x = {name, phone, kind, designation: g('ppDes').value.trim(), payCycle: cyc, payBasis: cyc === 'monthly' ? 'fixed' : 'manual', monthlySalary: cyc === 'monthly' ? num(g('ppSal').value) : 0};
  let w = id ? worker(id) : null;
  if(w){ const before = clone(w); Object.assign(w, x); logChange(w, 'Salary details changed', before, clone(w)); }
  else { w = Object.assign({id: uid('w'), skills: [], hoursPerDay: 8, efficiency: 100, leaves: [], active: true, history: [], joined: todayISO(), weeklySalary: 0, kyc: []}, x); coll('workers').push(w); }
  const add = UI.kycNew || [];
  if(add.length && ME.role === 'owner') for(const k of add){ const mid = await mediaPut(k.file); (w.kyc = w.kyc || []).push({id: mid, kind: k.kind, name: k.file.name, type: k.file.type, size: k.file.size, at: nowISO(), by: meName()}); }
  UI.kycNew = []; actLog(id ? 'Salary master updated' : 'Person added', `${name}${add.length ? ` · ${add.length} KYC document${add.length > 1 ? 's' : ''}` : ''}`); save(); closeModal(); render();
  toast(add.length ? `Saved with ${add.length} KYC document${add.length > 1 ? 's' : ''}` : 'Saved', 'ok');
}
