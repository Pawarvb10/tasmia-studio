/* =====================================================================
   cr3.js : change request 3 (client feedback round 3, 23-12-2026).
            Changes stay inside the existing screens.
            PRDs 04.2 D4–D7, 04.3 D4–D5, 09.3 D3–D5, 11.3 D3
   ===================================================================== */

/* ---------------- job card sections: no Fabric tab; owner sets the order and drops sections (Settings → Work items & bill no.) ---------------- */
let GT_ALL = null;   // every section the job card page can show, in the default order
function cr3GarmentTabs(){
  if(!CR1()) return;
  for(let i = GTABS.length - 1; i >= 0; i--) if(GTABS[i][0] === 'fabric') GTABS.splice(i, 1);   // CR-3 #1: Fabric removed from the job card
  GT_ALL = GTABS.map(t => t.slice());
}
const _migrateCr3 = migrate;
migrate = function(){ _migrateCr3(); cr3GarmentTabs(); cr3MoveExtras(); };
function jcTabs(){   // [[key, label, shown]] in the owner's order
  const all = GT_ALL || GTABS, set = ST().jcTabs || [], seen = new Set(), out = [];
  set.forEach(x => { const t = all.find(a => a[0] === x.k); if(t && !seen.has(x.k)){ seen.add(x.k); out.push([t[0], t[1], x.on !== false]); } });
  all.forEach(t => { if(!seen.has(t[0])) out.push([t[0], t[1], true]); });
  return out;
}
const _garmentFnCr3 = VIEWS.garment.fn;
VIEWS.garment.fn = function(id){
  if(!CR1() || !GT_ALL) return _garmentFnCr3.apply(this, arguments);
  const shown = jcTabs().filter(t => t[2]).map(t => [t[0], t[1]]);
  GTABS.splice(0, GTABS.length, ...(shown.length ? shown : [GT_ALL[0]]));
  const keys = GTABS.map(t => t[0]);
  if(UI.gid !== id){ UI.gid = id; UI.gtab = keys[0]; UI.gd = null; }
  if(UI.gtabNext && !keys.includes(UI.gtabNext)) UI.gtabNext = null;
  if(!keys.includes(UI.gtab) && !(UI.gtabNext)) UI.gtab = keys.find(k => k !== 'bill' || can('prices')) || keys[0];
  return _garmentFnCr3.apply(this, arguments);
};
function jcTabMove(k, d){ const L = jcTabs(), i = L.findIndex(t => t[0] === k), j = i + d; if(j < 0 || j >= L.length) return; [L[i], L[j]] = [L[j], L[i]]; ST().jcTabs = L.map(t => ({k: t[0], on: t[2]})); actLog('Job card sections reordered', L.map(t => t[1]).join(' · ')); save(); render(); }
function jcTabShow(k, on){ const L = jcTabs(); if(!on && L.filter(t => t[2]).length <= 1) return toast('Keep at least one section on the job card', 'bad'), render(); L.find(t => t[0] === k)[2] = on; ST().jcTabs = L.map(t => ({k: t[0], on: t[2]})); actLog('Job card section ' + (on ? 'shown' : 'dropped'), L.find(t => t[0] === k)[1]); save(); render(); }
function jcTabReset(){ delete ST().jcTabs; save(); render(); toast('Default order restored', 'ok'); }
function jcTabsCard(){
  const L = jcTabs(), owner = ME.role === 'owner';
  return `<div class="card"><div class="row ac"><h3 style="margin:0">Job card sections</h3><span class="sp"></span>${owner ? '<button class="sm ghost" onclick="jcTabReset()">Default order</button>' : ''}</div>
    <div class="hint" style="margin-top:2px">The buttons along the top of a job card page, in this order. Untick a section the studio does not need.</div>
    <table class="ed" style="margin-top:8px;max-width:520px"><thead><tr><th style="width:40px">#</th><th>Section</th><th style="width:70px">Show</th><th style="width:90px">Order</th></tr></thead><tbody>
    ${L.map(([k, l, on], i) => `<tr class="${on ? '' : 'dim'}"><td>${i + 1}</td><td>${h(l)}</td><td><input type="checkbox" ${on ? 'checked' : ''} ${owner ? '' : 'disabled'} onchange="jcTabShow('${k}',this.checked)" aria-label="Show ${h(l)}" style="width:auto;min-height:0"></td><td class="nowrap">${owner ? `<button class="sm" ${i ? '' : 'disabled'} onclick="jcTabMove('${k}',-1)" aria-label="Move ${h(l)} up">↑</button> <button class="sm" ${i < L.length - 1 ? '' : 'disabled'} onclick="jcTabMove('${k}',1)" aria-label="Move ${h(l)} down">↓</button>` : ''}</td></tr>`).join('')}</tbody></table>
    ${owner ? '' : '<div class="hint">Only the owner can change the sections.</div>'}</div>`;
}
/* recurring deposit default (pre-fills + Recurring deposit in the cashbook) */
function rdCard(){
  return `<div class="card"><h3>Cashbook — recurring deposit</h3><div class="fgrid"><div><label>RD account / agent</label><input data-root="ST" data-p="rd.name" value="${v(ST().rd?.name)}" placeholder="e.g. Post office RD · agent Sunita"></div><div><label>Usual daily amount ₹</label><input type="number" step="any" data-root="ST" data-p="rd.amount" value="${v(ST().rd?.amount)}"></div></div>
    <div class="hint">Money handed over for the recurring deposit is not an expense. It lowers cash in hand and shows in section b of the cashbook.</div></div>`;
}
const _cr1setupFnCr3 = VIEWS.cr1setup.fn;
VIEWS.cr1setup.fn = function(){ const x = _cr1setupFnCr3.apply(this, arguments); if(!CR1()) return x; const i = x.indexOf('<div class="card"><h3>Bill number</h3>'); return i < 0 ? x + jcTabsCard() + rdCard() : x.slice(0, i) + jcTabsCard() + rdCard() + x.slice(i); };

/* ---------------- job card Billing tab: the job card's own item list; additional charges are added to it ---------------- */
function cr3MoveExtras(){ if(!CR1()) return; coll('garments').forEach(g => { if(Array.isArray(g.charges) && (g.extras || []).length){ g.extras.forEach(x => g.charges.push({id: x.id, work: '', head: x.head || 'other', desc: x.desc, qty: 1, rate: num(x.amount), extra: true, at: x.at, by: x.by})); g.extras = []; } }); }
const _gBillCr3 = gBill;
gBill = function(g, o){
  if(!CR1() || !Array.isArray(g.charges)) return _gBillCr3.apply(this, arguments);
  const L = g.charges.filter(c => num(c.qty) * num(c.rate) || c.extra), ed = can('billing') && g.status !== 'cancelled', tot = sum(L, c => num(c.qty) * num(c.rate));
  return `<div class="card"><div class="row ac"><div><h3 style="margin:0">Billing</h3><div class="hint">The work items and charges on this job card. Each line prints on the bill.</div></div><span class="sp"></span>${ed && can('prices') ? `<button onclick="UI.ch=null;openChargesModal('${g.id}')">✎ Edit charges</button>` : ''}${ed ? `<button onclick="addExtra('${g.id}')">+ Additional charge</button>` : ''}</div>
    <table class="stack" style="margin-top:10px"><thead><tr><th>Work item / charge</th><th>Bill column</th><th class="n">Units</th><th class="n">Rate</th><th class="n">Amount</th>${ed ? '<th></th>' : ''}</tr></thead><tbody>
    ${L.map(c => `<tr ${c.extra ? 'style="background:var(--gold-soft)"' : ''}><td>${h(c.desc || headName(c.head))}${c.extra ? ' <span class="chip c-info">additional</span>' : ''}</td><td>${h(headName(c.head))}</td><td class="n">${num(c.qty)}</td><td class="n">${inr(c.rate)}</td><td class="n"><b>${inr(num(c.qty) * num(c.rate))}</b></td>${ed ? `<td>${c.extra ? `<button class="sm ghost danger" onclick="rmExtra('${g.id}','${c.id}')">Remove</button>` : ''}</td>` : ''}</tr>`).join('') || `<tr><td colspan="${ed ? 6 : 5}" class="muted">No work items yet.</td></tr>`}
    <tr><td colspan="4"><b>Total for this article</b></td><td class="n"><b class="acc" style="font-size:16px">${inr(tot)}</b></td>${ed ? '<td></td>' : ''}</tr></tbody></table>
    ${lastBill(o) ? `<div class="flag ok" style="margin-top:10px">On bill <a href="#order-${o.id}">${h(lastBill(o).no)}</a>. After a change here, update the bill from the bill page.</div>` : ''}</div>`;
};
const _addExtraCr3 = addExtra;
addExtra = function(gid){
  const g = gar(gid); if(!CR1() || !Array.isArray(g.charges)) return _addExtraCr3(gid);
  prompt2('Additional charge · ' + g.no, [{k: 'head', label: 'Bill column', type: 'select', value: 'other', options: ST().heads.map(x => [x.id, x.name])}, {k: 'desc', label: 'Description (prints on the bill)', required: true, full: true, placeholder: 'e.g. Extra latkan on dupatta'}, {k: 'amount', label: 'Amount ₹', type: 'number', required: true}], x => {
    if(!String(x.desc || '').trim()) return toast('Enter the description', 'bad'); if(num(x.amount) <= 0) return toast('Enter the amount', 'bad');
    const before = clone(g); g.charges.push({id: uid('ch'), work: '', head: x.head, desc: x.desc.trim(), qty: 1, rate: num(x.amount), extra: true, at: nowISO(), by: meName()});
    gLog(g, `Additional charge added: ${x.desc.trim()} ${inr(x.amount)}`, before); actLog('Additional charge', `${g.no} · ${x.desc.trim()} · ${inr(x.amount)}`); save(); render(); toast('Added to the item list', 'ok');
  }, 'Add charge');
};
const _rmExtraCr3 = rmExtra;
rmExtra = function(gid, xid){
  const g = gar(gid); if(!CR1() || !Array.isArray(g.charges)) return _rmExtraCr3(gid, xid);
  const c = g.charges.find(z => z.id === xid); if(!c) return;
  ask(`Remove the charge "${c.desc}" (${inr(num(c.qty) * num(c.rate))})?`, () => { const before = clone(g); g.charges = g.charges.filter(z => z.id !== xid); gLog(g, `Additional charge removed: ${c.desc} ${inr(num(c.qty) * num(c.rate))}`, before); save(); render(); });
};

/* ---------------- history: what happened, who, when — plain values only, no technical data ---------------- */
const HIST_LABEL = {meas: 'Measurements', deliveryDate: 'Delivery date', promised: 'Promised date', fabricSource: 'Fabric', qty: 'Pieces', urgent: 'Urgent', belongText: 'Belongings', status: 'Status', title: 'Title', rate: 'Rate', desc: 'Item', location: 'Location', phone: 'Mobile', whatsapp: 'WhatsApp', name: 'Name', email: 'Email', address: 'Address', commitDate: 'Committed delivery', instructions: 'Instructions', discount: 'Discount', gstPct: 'GST %', unit: 'Unit', note: 'Note', amount: 'Amount', mode: 'Mode', date: 'Date'};
function histLabel(f){ const segs = String(f || '').split('.').filter(s => s && !/^\d+$/.test(s)); const k = segs.pop() || ''; return HIST_LABEL[k] || (k.charAt(0).toUpperCase() + k.slice(1).replace(/([a-z])([A-Z])/g, '$1 $2').replace(/_/g, ' ').toLowerCase()); }
const histPlain = x => { const s = String(x ?? ''); return s.length <= 40 && !/^[\[{]/.test(s.trim()) && !/^(true|false)$/.test(s) && !/^idb:|^asset:|^data:/.test(s) && !/\d{4}-\d\d-\d\dT\d\d:/.test(s); };
histHTML = function(list){
  const L = (list || []).slice().reverse();
  if(!L.length) return '<div class="muted">No changes recorded yet.</div>';
  return `<div class="hist">${L.map(x => { const C = (x.changes || []).filter(c => histPlain(c.from) && histPlain(c.to) && histLabel(c.f) && !/(^|\.)(id|at|by|v|approvedV|files|fields|history|versions|charges|steps|trials|qc|rework|work|kind)$/.test(c.f) && !/\.(at|by|id)$/.test(c.f)).slice(0, 6);
    return `<div class="hrow"><div class="muted hwhen">${fmtDT(x.at)}<br>${h(x.by)}</div><div><b>${h(x.action)}</b>${C.length ? `<ul>${C.map(c => `<li><span class="muted">${h(histLabel(c.f))}:</span> ${String(c.from ?? '') !== '' ? `${h(c.from)} → ` : ''}${h(c.to)}</li>`).join('')}</ul>` : ''}</div></div>`; }).join('')}</div>`;
};
/* clearer wording for image changes */
const _rmVersionFileCr3 = rmVersionFile;
rmVersionFile = function(gid, vno, k){ const g = gar(gid), f = g.design.versions.find(y => y.v === vno)?.files[k]; UI._rmName = f ? (f.caption || kindName(f.kind)) : ''; return _rmVersionFileCr3(gid, vno, k); };
const _gLogCr3 = gLog;
gLog = function(g, action, before){ if(/^File removed from design version/.test(action) && UI._rmName){ action = `File removed from design version ${action.split(' ').pop()}: ${UI._rmName}`; UI._rmName = ''; } return _gLogCr3(g, action, before); };

/* ---------------- WhatsApp: bill and receipt PDFs (share menu on phones / installed app; WhatsApp + download on a computer) ---------------- */
async function pdfFileOf(make){
  const keep = openPDF; let blob = null, name = 'document.pdf';
  openPDF = async (doc, filename) => { doc.footer(`${ST().shop} - generated ${new Date().toLocaleString('en-IN')} by ${meName()}`); blob = doc.build(); name = filename; };
  try{ await make(); } finally { openPDF = keep; }
  return blob ? new File([blob], name, {type: 'application/pdf'}) : null;
}
function waSendPDF(c, label, text, make, logIt){
  const to = c.whatsapp || c.phone;
  if(!mob10(to)) return toast(`${c.name}'s mobile number is not a valid 10-digit number — correct it on the customer page`, 'bad');
  if(canShareFiles() && touchFirst()){
    openModal(`<div class="mbar"><b>Send ${h(label)} on WhatsApp</b><span class="sp"></span><button onclick="closeModal()">Close</button></div><div id="waBox" class="muted">Preparing the PDF…</div>`);
    pdfFileOf(make).then(f => { UI.waSend = {f, label, text, to, logIt}; const box = document.getElementById('waBox'); if(!box) return;
      box.innerHTML = `<p style="color:var(--ink)">The PDF is ready. Tap <b>Share</b>, choose <b>WhatsApp</b>, then pick <b>${h(c.name)}</b> (${h(to)}).</p><button class="pri" style="width:100%;font-size:16px" onclick="waShareSend()">📤 Share ${h(label)} PDF</button>`; });
    return;
  }
  const w = window.open(waLink(to, text), '_blank', 'noopener');   // straight from the tap, so the browser does not block it
  pdfFileOf(make).then(f => { if(f) saveFile(f.name, f, 'application/pdf'); logIt(); render(); toast(w ? `WhatsApp opened — attach the downloaded ${label} PDF in the chat` : `Allow pop-ups for this site to open WhatsApp; the ${label} PDF was downloaded`, w ? 'ok' : 'bad'); });
}
async function waShareSend(){
  const S = UI.waSend; if(!S) return;
  try{ await navigator.share({files: [S.f], title: S.label, text: S.text}); S.logIt(); closeModal(); render(); toast('Shared', 'ok'); }
  catch(e){ if(e && e.name === 'AbortError') return; toast('Sharing did not work on this device — the PDF will download instead', 'bad'); saveFile(S.f.name, S.f, 'application/pdf'); window.open(waLink(S.to, S.text), '_blank', 'noopener'); }
}
const _waBillCr3 = waBill;
waBill = function(iid){
  if(!CR1()) return _waBillCr3(iid);
  const i = inv(iid), o = ord(i.orderId), c = cust(o.customerId);
  waSendPDF(c, 'bill ' + i.no, waText(i), () => invoicePDF(iid), () => waLog(i));
};
function waRcptText(o, p){ const c = cust(o.customerId), T = orderTotals(o);
  return `Namaste ${c.name.split(' ')[0]}! Receipt ${p.receiptNo || ''} from ${ST().shop}.\nReceived ${inr(p.amount)} on ${fmtD(p.date)} (${p.mode}) against bill ${o.no}.\nBalance ${inr(Math.max(0, T.bal))}\nThank you!`; }
function waReceipt(oid, pid){
  const o = ord(oid), p = (o.payments || []).find(x => x.id === pid), c = cust(o.customerId); if(!p) return;
  waSendPDF(c, 'receipt ' + (p.receiptNo || ''), waRcptText(o, p), () => receiptPDF(oid, pid), () => {
    coll('msgLog').push({id: uid('ml'), at: nowISO(), orderId: o.id, customerId: c.id, to: c.whatsapp || c.phone, channel: 'WhatsApp', tplName: 'Receipt ' + (p.receiptNo || ''), text: waRcptText(o, p), by: meName()});
    (p.sent = p.sent || []).push({at: nowISO(), by: meName()}); actLog('Receipt sent on WhatsApp', `${p.receiptNo || ''} · ${o.no}`); save(); });
}
