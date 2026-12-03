/* =====================================================================
   ui_cust4.js : customer duplicate checks, one search for everything,
                 customer belongings register
   ===================================================================== */
/* same name + same mobile is never allowed; same mobile under another name only warns (families share phones) */
function custDup(x, exceptId){
  const C = coll('customers').filter(c => c.id !== exceptId);
  const block = C.find(c => sameNameMob({name: x.name, phone: x.phone}, c) || (x.dob && normName(x.name) === normName(c.name) && primaryMember(c)?.dob === x.dob));
  const warn = C.filter(c => c !== block && normMob(x.phone) && [c.phone, c.phone2, c.whatsapp].some(p => normMob(p) === normMob(x.phone)));
  return {block, warn};
}
const dupMsg = c => `${c.name} (${c.phone}) is already a customer — open that profile instead of creating a new one.`;
function newCustomer(){
  prompt2('New customer (primary member)', [{k: 'name', label: 'Name', required: true}, {k: 'phone', label: 'Mobile', required: true}, {k: 'whatsapp', label: 'WhatsApp number (if different)'}, {k: 'gender', label: 'Gender', type: 'select', options: [['', '—'], ...GENDERS]}, {k: 'dob', label: 'Date of birth', type: 'date'}, {k: 'phone2', label: 'Alternate phone'}, {k: 'email', label: 'Email'}, {k: 'address', label: 'Address', full: true}, {k: 'fitPrefs', label: 'Fitting preferences', type: 'textarea', full: true}], x => {
    if(normMob(x.phone).length !== 10) return toast('Enter a 10-digit mobile number', 'bad');
    const d = custDup(x); if(d.block){ toast(dupMsg(d.block), 'bad'); return go('customer-' + d.block.id); }
    const {gender, dob, ...rest} = x;
    const c = Object.assign({id: uid('c'), notes: '', created: nowISO(), credits: [], comms: [], history: [{at: nowISO(), by: meName(), action: 'Customer created', changes: []}]}, rest);
    c.whatsapp = c.whatsapp || c.phone;
    c.members = [{id: uid('m'), name: c.name, relation: 'Self', gender, dob, phone: c.phone, notes: '', primary: true}];
    coll('customers').push(c); actLog('Customer created', c.name); save(); go('customer-' + c.id);
    if(d.warn.length) toast(`Note: ${d.warn.map(w => w.name).join(', ')} also use${d.warn.length > 1 ? '' : 's'} this mobile number. Add family members to one profile where possible.`, 'info');
  }, 'Create');
}
function editCustomer(cid){
  const c = cust(cid);
  prompt2('Edit customer', [{k: 'name', label: 'Name', value: c.name, required: true}, {k: 'phone', label: 'Mobile', value: c.phone, required: true}, {k: 'whatsapp', label: 'WhatsApp number', value: c.whatsapp || c.phone}, {k: 'phone2', label: 'Alternate phone', value: c.phone2}, {k: 'email', label: 'Email', value: c.email}, {k: 'address', label: 'Address', value: c.address, full: true}, {k: 'fitPrefs', label: 'Fitting preferences', type: 'textarea', value: c.fitPrefs, full: true}, {k: 'notes', label: 'Important notes (permanent)', type: 'textarea', value: c.notes, full: true}], x => {
    if(normMob(x.phone).length !== 10) return toast('Enter a 10-digit mobile number', 'bad');
    const d = custDup({name: x.name, phone: x.phone}, cid); if(d.block) return toast(dupMsg(d.block), 'bad');
    const before = clone(c); if(normMob(x.phone) !== normMob(c.phone)) (c.phoneHistory = c.phoneHistory || []).push({phone: c.phone, until: todayISO()});
    Object.assign(c, x); const pm = primaryMember(c); pm.name = c.name; pm.phone = c.phone; logChange(c, 'Customer details changed', before, clone(c)); actLog('Customer updated', c.name); save(); render();
  });
}

/* ---------------- one search for everything ---------------- */
function searchAll(q){
  q = String(q || '').trim().toLowerCase(); if(q.length < 2) return [];
  const dig = q.replace(/\D/g, ''), R = [], has = s => String(s || '').toLowerCase().includes(q), phoneHit = (...ps) => dig.length >= 4 && ps.some(p => String(p || '').replace(/\D/g, '').includes(dig));
  coll('customers').forEach(c => { const mem = members(c).filter(m => !m.primary && has(m.name)); if(has(c.name) || phoneHit(c.phone, c.phone2, c.whatsapp, ...(c.phoneHistory || []).map(x => x.phone)) || mem.length) R.push({k: 'Customer', href: '#customer-' + c.id, t: c.name + ' · ' + c.phone, d: mem.length ? 'Family: ' + mem.map(m => m.name + ' (' + m.relation + ')').join(', ') : `${billsOf(c.id).length} bills`}); });
  coll('orders').forEach(o => { const c = cust(o.customerId); if(has(o.no) || has(o.no.replace('-', ''))) R.push({k: 'Bill', href: '#order-' + o.id, t: `${o.no} · ${c?.name || ''}`, d: `${billJob(activeG(o))} · delivery ${fmtDs(billDue(o))}`}); });
  coll('garments').forEach(g => { const c = cust(g.customerId), txt = [g.no, g.title, g.style, ...(g.fabrics || []).map(f => f.colour + ' ' + f.part), ...Object.values(g.specs || {})].join(' '); if(has(txt)) R.push({k: 'Garment', href: '#garment-' + g.id, t: `${g.no} · ${g.title}`, d: `${c?.name || ''} · ${PHASES[gPhase(g)]?.[0] || ''}`}); });
  coll('workers').forEach(w => { if(has(w.name)){ const G = coll('garments').filter(g => isLive(g) && (masterOf(g) === w.id || g.steps.some(s => s.workerId === w.id && s.status !== 'done'))); R.push({k: wKind(w) === 'employee' ? 'Employee' : 'Master / karigar', href: '#worker-' + w.id, t: w.name, d: `${WKINDS[wKind(w)] || ''} · ${G.length} garments in hand`}); } });
  coll('vendors').forEach(v => { if(has(v.name)) R.push({k: 'Artisan / vendor', href: '#vendor-' + v.id, t: v.name, d: `${outLines().filter(x => x.sl.vendorId === v.id && x.pending > 0).length} jobs pending`}); });
  coll('orders').forEach(o => (o.payments || []).forEach(p => { if(has(p.txn) || has(p.receiptNo) || (dig && String(Math.round(num(p.amount))) === dig) || p.date === q) R.push({k: 'Payment', href: '#order-' + o.id, t: `${inr(p.amount)} · ${p.mode} · ${fmtD(p.date)}`, d: `${o.no} · ${cust(o.customerId)?.name || ''}${p.txn ? ' · ' + p.txn : ''}`}); }));
  return R;
}
function gSearch(inp){
  const box = document.getElementById('gres'), R = searchAll(inp.value);
  if(inp.value.trim().length < 2){ box.hidden = true; return; }
  box.innerHTML = R.slice(0, 12).map(r => `<a href="${r.href}" onclick="document.getElementById('gres').hidden=true;document.getElementById('gsearch').value=''"><span class="chip c-mut">${h(r.k)}</span> ${h(r.t)}</a>`).join('') + (R.length ? `<a href="#search-${encodeURIComponent(inp.value)}" onclick="document.getElementById('gres').hidden=true"><b>See all ${R.length} results →</b></a>` : '<div class="muted" style="padding:10px">No matches</div>');
  box.hidden = false;
}
VIEWS.search = {perm: '', title: 'Search', fn: (id) => {
  const q = decodeURIComponent(id || ''), R = searchAll(q).filter(r => (r.k !== 'Payment' || can('prices')) && (!['Master / karigar', 'Employee'].includes(r.k) || can('workers')) && (r.k !== 'Artisan / vendor' || can('vendors')));
  const kinds = [...new Set(R.map(r => r.k))];
  return `<h1>Search</h1><div class="card"><input id="sq" value="${v(q)}" placeholder="Name, mobile, family member, BL / ST no., garment, colour, master, artisan, payment ref…" onkeydown="if(event.key==='Enter')go('search-'+encodeURIComponent(this.value))" style="max-width:520px"><div class="hint">Searches current and old records — delivered bills, past measurements and payments stay findable.</div></div>
  ${q.length < 2 ? '' : !R.length ? '<div class="card empty">Nothing found.</div>' : kinds.map(k => `<div class="card"><h3>${h(k)} <span class="muted" style="font-weight:normal">${R.filter(r => r.k === k).length}</span></h3>${R.filter(r => r.k === k).slice(0, 50).map(r => `<a class="sres" href="${r.href}"><b>${h(r.t)}</b><span>${h(r.d)}</span></a>`).join('')}</div>`).join('')}`;
}};

/* ---------------- belongings register ---------------- */
function belTable(L){
  return `<table class="stack" style="margin-top:8px"><thead><tr><th>Item</th><th class="n">Qty</th><th>Purpose</th><th>Condition</th><th>Received</th><th>Where now</th><th>Returned</th><th></th></tr></thead><tbody>
  ${L.map(b => { const p = belPending(b); return `<tr><td>${b.photo ? `<span class="thumb sm" data-media="${h(b.photo)}"></span>` : ''}<b>${h(b.item)}</b>${b.orderId && ord(b.orderId) ? `<div class="muted" style="font-size:11.5px"><a href="#order-${b.orderId}">${h(ord(b.orderId).no)}</a> · ${h(cust(b.customerId)?.name || '')}</div>` : ''}</td><td class="n">${b.qty}</td><td>${h(b.purpose || '')}</td><td>${h(b.condition || '')}</td><td>${fmtD(b.received)}</td><td>${h(b.location || '')}${b.holder ? `<div class="muted" style="font-size:11.5px">with ${h(b.holder)}</div>` : ''}</td>
    <td>${p <= 0 ? '<span class="chip c-ok">All returned</span>' : belReturned(b) ? `<span class="chip c-warn">${belReturned(b)} of ${b.qty}</span>` : '<span class="chip c-mut">Not yet</span>'}${(b.returns || []).map(r => `<div class="muted" style="font-size:11.5px">${r.qty} on ${fmtDs(r.date)} · ${h(r.by)}</div>`).join('')}</td>
    <td style="white-space:nowrap">${can('belongings') && p > 0 ? `<button class="sm" onclick="returnBelonging('${b.id}')">Return</button><button class="sm ghost" onclick="moveBelonging('${b.id}')">Move</button>` : ''}</td></tr>`; }).join('')}</tbody></table>`;
}
VIEWS.belongings = {perm: 'belongings', title: 'Belongings register', fn: () => {
  const f = UI.bf || 'open', L = BEL().filter(b => f === 'all' || (f === 'open' ? belPending(b) > 0 : belPending(b) <= 0)).sort(by(b => b.received, -1));
  const due = BEL().filter(b => belPending(b) > 0 && ord(b.orderId) && !billLive(ord(b.orderId)).length);
  return `<div class="row ac"><div><h1>Customer belongings</h1><div class="sub">Reference blouses, sarees, samples and other items customers leave with us — kept apart from chargeable garments, printed on the bill and checked at delivery.</div></div><span class="sp"></span><button class="pri" onclick="addBelonging()">+ Receive item</button></div>
  ${due.length ? `<div class="flag bad"><b>${due.length} item${due.length > 1 ? 's' : ''} still with us although the bill is delivered.</b> Return them or call the customer.</div>` : ''}
  <div class="card"><div class="tabs">${[['open', 'With us'], ['done', 'Returned'], ['all', 'All']].map(([k, l]) => `<button class="${f === k ? 'on' : ''}" onclick="UI.bf='${k}';render()">${l}</button>`).join('')}<span class="sp"></span><button class="sm" onclick="saveCSV('belongings.csv',[['Customer','Bill','Item','Qty','Purpose','Condition','Received','Location','With','Returned'],...BEL().map(b=>[cust(b.customerId)?.name,ord(b.orderId)?.no,b.item,b.qty,b.purpose,b.condition,b.received,b.location,b.holder,belReturned(b)])])">⬇ CSV</button></div>
  ${L.length ? belTable(L) : '<div class="empty">Nothing here.</div>'}</div>`;
}};
function addBelonging(cid, oid){
  const C = coll('customers').slice().sort(by(c => c.name));
  prompt2('Receive a customer item', [
    ...(cid ? [] : [{k: 'customerId', label: 'Customer', type: 'select', options: C.map(c => [c.id, c.name + ' · ' + c.phone])}]),
    {k: 'orderId', label: 'Bill', type: 'select', options: [['', '— not linked to a bill —'], ...coll('orders').filter(o => !cid || o.customerId === cid).filter(o => o.status !== 'cancelled').map(o => [o.id, o.no + (cid ? '' : ' · ' + (cust(o.customerId)?.name || ''))])], value: oid || ''},
    {k: 'item', label: 'Item', required: true, placeholder: 'e.g. Reference blouse, saree, sample suit'}, {k: 'qty', label: 'Quantity', type: 'number', value: 1}, {k: 'purpose', label: 'Purpose', type: 'select', options: ['Measurement reference', 'Design reference', 'Service (fall, picco…)', 'Fabric for order', 'Other']},
    {k: 'condition', label: 'Condition / damage', placeholder: 'Good, small stain on pallu…'}, {k: 'location', label: 'Kept at', type: 'select', options: LOCS()}, {k: 'holder', label: 'Person holding it', value: meName()}], x => {
    const cId = cid || x.customerId, o = ord(x.orderId);
    if(o && o.customerId !== cId) return toast('That bill belongs to another customer', 'bad');
    BEL().push({id: uid('bl'), customerId: cId, orderId: x.orderId, gid: '', item: x.item, qty: num(x.qty) || 1, purpose: x.purpose, condition: x.condition, received: todayISO(), location: x.location, holder: x.holder, returns: [], photo: '', by: meName()});
    actLog('Belonging received', `${x.item} · ${cust(cId)?.name || ''}`); save(); render(); toast('Recorded — it will print on the bill and be checked at delivery', 'ok');
  }, 'Save');
}
function returnBelonging(id){
  const b = BEL().find(x => x.id === id), p = belPending(b);
  prompt2(`Return ${b.item}`, [{k: 'qty', label: `Quantity returned (${p} with us)`, type: 'number', value: p}, {k: 'date', label: 'Date', type: 'date', value: todayISO()}, {k: 'note', label: 'Note'}], x => {
    const q = num(x.qty); if(q <= 0 || q > p) return toast(`Enter 1 to ${p}`, 'bad');
    (b.returns = b.returns || []).push({date: x.date, qty: q, by: meName(), note: x.note}); if(belPending(b) <= 0) b.location = 'Returned to customer';
    actLog('Belonging returned', `${b.item} × ${q}`); save(); render(); toast(belPending(b) > 0 ? `${belPending(b)} still with us` : 'All returned', 'ok');
  }, 'Save');
}
function moveBelonging(id){ const b = BEL().find(x => x.id === id); prompt2('Where is it now?', [{k: 'location', label: 'Location', type: 'select', options: LOCS(), value: b.location}, {k: 'holder', label: 'Person holding it', value: b.holder}], x => { Object.assign(b, x); save(); render(); }); }
/* at hand-over: warn when items are still with us */
function belongingsCheck(oid, proceed){
  const L = belOpenFor(oid); if(!L.length) return proceed(); window._belProceed = proceed;
  openModal(`<div class="mbar"><b>Customer items still with us</b><span class="sp"></span><button onclick="closeModal()">Back</button></div>
  <p>Return these with the order. Tick what you are handing back now.</p>${L.map(b => `<label class="inline" style="display:flex;padding:6px 0"><input type="checkbox" class="belret" value="${b.id}" checked> ${h(b.item)} × ${belPending(b)} <span class="muted">· ${h(b.location || '')}</span></label>`).join('')}
  <div class="row" style="margin-top:10px"><span class="sp"></span><button onclick="closeModal();_belProceed()">Deliver without returning</button><button class="pri" onclick="document.querySelectorAll('.belret:checked').forEach(c=>{const b=BEL().find(x=>x.id===c.value);(b.returns=b.returns||[]).push({date:todayISO(),qty:belPending(b),by:meName(),note:'Returned at delivery'});b.location='Returned to customer'});closeModal();_belProceed()">Return ticked & deliver</button></div>`);
}
