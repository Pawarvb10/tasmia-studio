/* =====================================================================
   cr1job.js : New job card — one job card per article on the BL / ST
               series; the visit's job cards make one bill (PRD 04.1 C1–C4,
               04.2 C1–C8)
   ===================================================================== */
const JL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
function jcArticle(tplId, src){
  const a = src ? clone(src) : {tplId: tplId || 't_blouse', qty: 1, fabric: 'customer', belong: '', date: dateAdd(todayISO(), 14), urgent: false, overall: false, price: '', items: [], approved: false};
  a.files = a.files || [];
  if(!src) a.items = [{wi: (WITEMS().find(w => /stitch/i.test(w.name)) || WITEMS()[0]).id, rate: ''}];
  a.key = uid('a'); return a;
}
function jcInit(arg){
  const [mode, oid] = String(arg || '').split('.');
  if(UI.jc && (!arg || UI.jc._arg === arg)) return UI.jc;
  const o = mode === 'add' ? ord(oid) : null, book = o ? (o.book === 'ST' ? 'ST' : 'BL') : (mode === 'ST' ? 'ST' : 'BL');
  UI.jc = {_arg: arg || '', book, cid: o ? o.customerId : '', oid: o ? o.id : '', arts: [], note: o ? o.instructions || '' : ''};
  UI.jc.arts.push(jcArticle(book === 'ST' ? 't_suit_w' : 't_blouse'));
  return UI.jc;
}
function jcSetCustomer(cid){ const J = UI.jc || jcInit(''); J.cid = cid; const c = cust(cid);
  if(c && c.gender === 'M') J.arts.forEach(a => { if(tpl(a.tplId)?.category !== 'Men') a.tplId = J.book === 'BL' ? 't_kurta_m' : 't_kurta_m'; });
  if(route().v === 'jobcard') softRender(); else go('jobcard'); }
/* design section on the job card itself, as in v4: sketch, cloth photos, references, khaka, uploads, approval (PRD 04.2 C7) */
function jcDesignHTML(a, i){
  return `<details class="jcdes" ${a.files.length || UI.jcDes === i ? 'open' : ''} style="margin-top:10px;border:1px solid var(--line);border-radius:10px;padding:10px 12px"><summary style="font-weight:600;cursor:pointer">Design${a.files.length ? ` · ${a.files.length} file${a.files.length > 1 ? 's' : ''}` : ''}${a.approved ? ' · <span class="chip c-ok">Customer approved</span>' : ''}</summary>
    <div class="thumbs" style="margin-top:8px">${a.files.map((f, k) => `<div class="thumb" data-media="${h(f.id)}"><span class="cap">${h(kindName(f.kind))}</span><button class="sm ghost danger" style="position:absolute;top:2px;right:2px;min-height:0;padding:0 6px" onclick="event.stopPropagation();UI.jc.arts[${i}].files.splice(${k},1);UI.jcDes=${i};softRender()" aria-label="Remove">✕</button></div>`).join('')}</div>
    <div class="row ac" style="gap:8px;margin-top:8px;flex-wrap:wrap"><select id="jcFk${i}" style="width:auto">${FILE_KINDS.filter(([k]) => k !== 'photo').map(([k, l]) => opt(k, l)).join('')}</select>
      <label class="btn sm" style="cursor:pointer">⬆ Upload from computer<input type="file" accept="image/*" multiple hidden onchange="jcDesUpload(${i},this)"></label><button class="sm" onclick="jcSketch(${i})">✏ Draw design sketch</button><span class="sp"></span>
      <label class="chk"><input type="checkbox" ${a.approved ? 'checked' : ''} onchange="UI.jc.arts[${i}].approved=this.checked;UI.jcDes=${i};softRender()"> Customer approved the design</label></div>
    <div class="hint">Sketch, cloth photos &amp; references, embroidery and placement references, khaka tracing, other references. Article specifications are on the design paper — photograph or upload it here.</div></details>`;
}
async function jcDesUpload(i, inp){ const kind = document.getElementById('jcFk' + i)?.value || 'reference', ids = await uploadImages(inp.files, 1600); inp.value = ''; if(!ids.length) return; ids.forEach(id => UI.jc.arts[i].files.push({id, kind, caption: ''})); UI.jcDes = i; softRender(); toast(`${ids.length} file${ids.length > 1 ? 's' : ''} added`, 'ok'); }
function jcSketch(i){ const a = UI.jc.arts[i]; openSketchPad({title: `Sketch · Article ${JL[i] || i + 1} · ${tplShort(a.tplId)}`, stencil: stencilFor(a.tplId), onSave: (id, cap) => { a.files.push({id, kind: 'sketch', caption: cap || ''}); UI.jcDes = i; softRender(); }}); }
const jcTotal = a => a.overall ? num(a.price) * (num(a.qty) || 1) : sum(a.items, x => num(x.rate)) * (num(a.qty) || 1);
const jcTpls = c => coll('templates').filter(t => t.active !== false).sort(by(t => (c && ((c.gender === 'M') !== (t.category === 'Men')) ? '1' : '0') + t.name));
VIEWS.jobcard = {perm: 'orders.edit', title: 'New job card', parent: 'orders', fn: (arg) => {
  const J = jcInit(arg), c = cust(J.cid), o = J.oid ? ord(J.oid) : null, tot = sum(J.arts, jcTotal), pcs = sum(J.arts, a => num(a.qty) || 1);
  const sameMob = c ? coll('customers').filter(x => x.id !== c.id && normMob(x.phone) === normMob(c.phone)) : [];
  const head = `<div class="row ac"><div style="flex:1 1 320px"><div class="muted"><a href="#orders">Orders &amp; Billing</a>${o ? ` / <a href="#order-${o.id}">${h(o.no)}</a>` : ''}</div><h1>${o ? 'Add job cards to ' + h(o.no) : 'New job card — ' + (J.book === 'ST' ? 'Suit' : 'Blouse')}</h1>
    <div class="sub">One job card per article (own BL / ST number). The bill for the visit is generated from its job cards.</div></div>
    ${o ? '' : `<div class="pills">${[['BL', 'Blouse'], ['ST', 'Suit']].map(([b, l]) => `<button class="${J.book === b ? 'on' : ''}" onclick="UI.jc.book='${b}';softRender()">${l}</button>`).join('')}</div>`}</div>`;
  const custCard = `<section class="card"><h3 style="margin:0 0 8px">Customer</h3>${c ? `<div class="row ac" style="gap:10px"><b style="font-size:16px">${h(c.name)}</b><span class="muted">${h(c.phone || '')}</span>
      <span class="chip c-mut">${c.gender === 'M' ? 'Male · men\'s charts' : 'Female · women\'s charts'}</span>${c.rel ? `<span class="chip c-info">${h(c.rel.relation)} of ${h(cust(c.rel.cid)?.name || '')}</span>` : ''}${sameMob.length ? `<span class="chip c-warn">Same mobile as ${h(sameMob[0].name)} — allowed</span>` : ''}
      <span class="sp"></span>${o ? '' : `<button class="sm" onclick="UI.jc.cid='';softRender()">Change</button>`}</div>`
    : `<div class="row ac" style="gap:8px"><input id="jcCq" placeholder="Type name or mobile…" oninput="jcCustSearch(this.value)" autocomplete="off" style="max-width:360px"><button class="sm" onclick="cr1NewCustomer('jobcard')">+ New customer</button></div><div id="jcCres" class="jcres"></div>`}</section>`;
  const art = (a, i) => { const t = tpl(a.tplId) || {}, mk = c ? tplChart(a.tplId) : '', ml = c && mk ? measLast(c, mk) : null, idt = (() => { let d = dateAdd(a.date, -allocLead()), k = 0; while(d && shopOff(parseD(d)) && k++ < 7) d = dateAdd(d, -1); return d; })();
    const sel = a.items.map(x => x.wi);
    return `<section class="card jcart"><div class="row ac"><div><h3 style="margin:0">Article ${JL[i] || i + 1} · ${h(tplShort(a.tplId))} × ${num(a.qty) || 1}${a.urgent ? ' <span class="chip c-bad">Urgent</span>' : ''}</h3><div class="muted" style="font-size:12.5px">Job card number on save · ${tplBook(a.tplId)} series</div></div><span class="sp"></span>
      <button class="sm" onclick="jcDup(${i})">⧉ Duplicate article</button>${J.arts.length > 1 ? `<button class="sm ghost danger" onclick="UI.jc.arts.splice(${i},1);softRender()">Remove</button>` : ''}</div>
    <div class="fgrid" style="margin-top:10px"><div style="grid-column:span 2;position:relative"><label>Article (type to search)</label><input value="${v(t.name || '')}" onfocus="this.select()" oninput="jcTplSearch(${i},this.value)" autocomplete="off"><div class="jcres" id="jcT${i}"></div></div>
      <div><label>Pieces</label><input type="number" min="1" value="${v(a.qty)}" onchange="UI.jc.arts[${i}].qty=Math.max(1,num(this.value));softRender()"></div>
      <div><label>Fabric</label><div class="useg">${[['customer', 'Customer'], ['studio', 'Studio'], ['mixed', 'Mixed']].map(([k, l]) => `<button type="button" class="${a.fabric === k ? 'on' : ''}" onclick="UI.jc.arts[${i}].fabric='${k}';softRender()">${l}</button>`).join('')}</div></div>
      <div><label>Belongings taken</label><input value="${v(a.belong)}" placeholder="e.g. Reference blouse (1)" onchange="UI.jc.arts[${i}].belong=this.value"></div>
      <div><label>Delivery date</label><input type="date" value="${v(a.date)}" onchange="UI.jc.arts[${i}].date=this.value;softRender()"><div class="muted" style="font-size:12px">Internal date ${fmtD(idt)}</div></div>
      <div><label>Priority</label><label class="chk" style="margin-top:8px"><input type="checkbox" ${a.urgent ? 'checked' : ''} onchange="UI.jc.arts[${i}].urgent=this.checked;softRender()"> Urgent</label></div></div>
    ${a.fabric !== 'customer' && !a.overall && !a.items.some(x => /fabric/i.test((WITEMS().find(w => w.id === x.wi) || {}).name)) ? '<div class="hint">Studio fabric is charged as a "Fabric" work item — add it below.</div>' : ''}
    <div style="margin-top:12px"><div class="row ac"><b style="font-size:14px">Work items</b><span class="muted" style="font-size:12.5px">click to add · type the cost per unit</span><span class="sp"></span><label class="chk"><input type="checkbox" ${a.overall ? 'checked' : ''} onchange="UI.jc.arts[${i}].overall=this.checked;softRender()"> One overall price instead</label></div>
    ${a.overall ? `<div class="fgrid" style="margin-top:8px"><div><label>Overall price per piece ₹</label><input type="number" step="any" value="${v(a.price)}" onchange="UI.jc.arts[${i}].price=this.value;softRender()"></div></div>` : `
      <div class="wichips">${WITEMS().map(w => `<button type="button" class="wichip ${sel.includes(w.id) ? 'on' : ''}" onclick="jcToggleItem(${i},'${w.id}')">${sel.includes(w.id) ? '✓' : '+'} ${h(w.name)}</button>`).join('')}</div>
      <table class="ed" style="margin-top:8px"><thead><tr><th>Work item</th><th>Bill column</th><th class="n" style="width:150px">Cost per unit ₹</th><th style="width:40px"></th></tr></thead><tbody>
      ${a.items.map((x, j) => { const w = WITEMS().find(y => y.id === x.wi) || {name: x.name || 'Item', head: 'other'}; return `<tr><td>${h(w.name)}</td><td class="muted">${h(headLabel(w.head))}</td><td><input type="number" step="any" value="${v(x.rate)}" style="text-align:right" onchange="UI.jc.arts[${i}].items[${j}].rate=this.value;softRender()" aria-label="Cost of ${h(w.name)}"></td><td><button class="sm ghost danger" onclick="UI.jc.arts[${i}].items.splice(${j},1);softRender()" aria-label="Remove ${h(w.name)}">✕</button></td></tr>`; }).join('') || '<tr><td colspan="4" class="muted">Click a work item above.</td></tr>'}</tbody></table>`}
      <div class="row ac" style="margin-top:6px"><span class="muted" style="font-size:12.5px">${(num(a.qty) || 1) > 1 ? `Per piece ${inr(jcTotal(a) / (num(a.qty) || 1))} × ${num(a.qty)} pieces` : ''}</span><span class="sp"></span><b>Cost of article ${inr(jcTotal(a))}</b></div></div>
    <div class="row ac" style="margin-top:10px;gap:10px;flex-wrap:wrap;border-top:1px solid var(--line);padding-top:10px">
      <span>${c ? `Measurements: <b>${h(MCH[mk]?.name || '')}</b>${ml ? `, pre-filled from ${fmtD(ml.at)}` : ', none yet'} · <a href="#" onclick="UI.jcBack=true;go('meas2-${c.id}.${mk}');return false">${ml ? 'Review' : 'Take measurements'} →</a>` : '<span class="muted">Choose the customer to see measurements</span>'}</span></div>
    ${jcDesignHTML(a, i)}</section>`; };
  return head + custCard + J.arts.map(art).join('') + `<button class="ghost" style="width:100%;border:1px dashed var(--line)" onclick="UI.jc.arts.push(jcArticle(UI.jc.book==='ST'?'t_suit_w':'t_blouse'));softRender()">+ Add another article</button>
  <div class="card" style="margin-top:14px"><label>Notes / special instructions (job cards only)</label><textarea rows="2" onchange="UI.jc.note=this.value">${h(J.note)}</textarea></div>
  <div class="jcbar"><span>Articles <b>${J.arts.length} · ${pcs} pcs</b></span><span>Subtotal <b>${inr(tot)}</b></span><span>Payable <b>${inr(tot)}</b></span><span class="sp"></span>
    <button onclick="jcSave(false)">Save job cards</button><button class="pri" onclick="jcSave(true)">Save &amp; generate bill →</button></div>`;
}};
function jcCustSearch(q){ q = q.trim().toLowerCase(); const box = document.getElementById('jcCres'); if(!box) return; if(q.length < 2){ box.innerHTML = ''; return; }
  box.innerHTML = coll('customers').filter(c => `${c.name} ${c.phone} ${c.phone2 || ''}`.toLowerCase().includes(q) || (normMob(q).length >= 4 && normMob(c.phone).includes(normMob(q)))).slice(0, 8)
    .map(c => `<button type="button" onclick="jcSetCustomer('${c.id}')"><b>${h(c.name)}</b> <span class="muted">${h(c.phone)}${c.rel ? ' · ' + h(c.rel.relation) + ' of ' + h(cust(c.rel.cid)?.name || '') : ''}</span></button>`).join('') || `<div class="muted" style="padding:6px">No match. <a href="#" onclick="cr1NewCustomer('jobcard');return false">Add a new customer</a></div>`; }
function jcTplSearch(i, q){ q = q.trim().toLowerCase(); const box = document.getElementById('jcT' + i), c = cust(UI.jc.cid);
  box.innerHTML = jcTpls(c).filter(t => !q || `${t.name} ${t.code}`.toLowerCase().includes(q)).slice(0, 8).map(t => `<button type="button" onclick="UI.jc.arts[${i}].tplId='${t.id}';softRender()">${h(t.name)} <span class="muted">${tplBook(t.id)} · ${h(t.category || '')}</span></button>`).join('') || '<div class="muted" style="padding:6px">No match</div>'; }
function jcToggleItem(i, wid){ const a = UI.jc.arts[i], k = a.items.findIndex(x => x.wi === wid); if(k >= 0) a.items.splice(k, 1); else a.items.push({wi: wid, rate: ''}); softRender(); }
function jcDup(i){ const a = jcArticle(null, UI.jc.arts[i]); UI.jc.arts.splice(i + 1, 0, a); softRender(); toast('Article duplicated — change what is different', 'ok'); }
async function jcSave(gen){
  const J = UI.jc, c = cust(J.cid);
  if(!c) return toast('Choose the customer first', 'bad');
  for(const [i, a] of J.arts.entries()){
    if(!tpl(a.tplId)) return toast(`Article ${JL[i]}: choose the article`, 'bad');
    if(!a.date) return toast(`Article ${JL[i]}: enter the delivery date`, 'bad');
    if(a.overall ? !(num(a.price) > 0) : !a.items.some(x => num(x.rate) > 0)) return toast(`Article ${JL[i]}: type at least one cost`, 'bad');
  }
  let o = J.oid ? ord(J.oid) : null; const self = (c.members || [])[0] || {id: ''};
  if(!o){ o = {id: uid('o'), no: await nextTD(), book: 'BL', kind: 'order', customerId: c.id, created: todayISO(), deliveryDate: '', urgent: false, notes: '', instructions: J.note || '', billNote: '', discount: 0, referral: 0, gstPct: 0, markup: ST().markupPct, payments: [], status: 'open', history: [{at: nowISO(), by: meName(), action: 'Job cards saved', changes: []}], createdBy: meName()}; coll('orders').push(o); }
  else { o.instructions = J.note || o.instructions; }
  let idx = garmentsOf(o.id).length; const made = [];
  for(const a of J.arts){
    const b = tplBook(a.tplId), n = await nextNo(b), q = num(a.qty) || 1, W = a.items.map(x => ({x, w: WITEMS().find(y => y.id === x.wi) || {name: 'Item', head: 'other'}})).filter(({x}) => num(x.rate) > 0);
    const charges = a.overall ? [{id: uid('ch'), work: '', head: 'basic_stitching', desc: 'Overall price', qty: q, rate: num(a.price)}] : W.map(({x, w}) => ({id: uid('ch'), work: 'wi:' + w.id, head: w.head, desc: w.name, qty: q, rate: num(x.rate)}));
    const work = W.map(({w}) => w.name.split(' (')[0]).filter(nm => !/^(stitching|fabric)$/i.test(nm));
    const g = {id: uid('g'), orderId: o.id, customerId: c.id, idx: ++idx, no: b + '-' + n, book: b, tplId: a.tplId, title: tplShort(a.tplId) + (q > 1 ? ' × ' + q : ''), qty: q, profileId: '', memberId: self.id, unit: 'in', meas: {}, specs: {}, style: '', fit: '', urgent: !!a.urgent, instructions: '',
      fabricSource: a.fabric, fabrics: [{id: uid('fb'), part: tplShort(a.tplId) + ' fabric', source: a.fabric, colour: '', qty: '', condition: ''}], deliveryDate: a.date, promised: a.date, targets: {}, components: [], steps: [], design: (a.files || []).length || a.approved ? {versions: [{v: 1, at: nowISO(), by: meName(), note: 'At booking', files: clone(a.files || []), fields: {pattern: '', placement: '', lining: '', trims: '', colours: '', notes: ''}, approved: !!a.approved, approvedAt: a.approved ? nowISO() : '', approvedBy: a.approved ? (c.name + ' (customer)') : '', approvalNote: a.approved ? 'At the counter' : ''}], approvedV: a.approved ? 1 : 0} : {versions: [], approvedV: 0}, designOk: !!a.approved,
      belongText: (a.belong || '').trim(), invDetail: [work.length ? 'Work: ' + work.map((x, k) => k ? x.toLowerCase() : x).join(', ') : '', {customer: 'Customer fabric', studio: 'Studio fabric', mixed: 'Customer + studio fabric'}[a.fabric]].filter(Boolean).join('. '),
      trials: [], qc: [], rework: [], submissions: [], mats: [], history: [{at: nowISO(), by: meName(), action: 'Job card created', changes: []}], created: todayISO(), status: 'active', charges, location: 'Front desk', instr: {}};
    coll('garments').push(g); made.push(g);
  }
  const bks = [...new Set(activeG(o).map(g => tplBook(g.tplId)))]; o.book = bks.length > 1 ? 'MIX' : bks[0];
  const A = activeG(o), nonU = A.filter(g => !g.urgent).map(g => g.deliveryDate).sort();
  o.deliveryDate = A.map(g => g.deliveryDate).sort().slice(-1)[0]; o.urgent = A.every(g => g.urgent); if(!lastBill(o) || !o.commitDate) o.commitDate = (nonU.length ? nonU : A.map(g => g.deliveryDate).sort()).slice(-1)[0];
  if(J.oid) o.history.push({at: nowISO(), by: meName(), action: `Job cards added: ${made.map(g => g.no).join(', ')}`, changes: []});
  actLog('Job cards saved', `${c.name} · ${made.map(g => g.no).join(', ')} · ${o.no}`); UI.jc = null; save();
  UI.genOpen = !!gen; go('order-' + o.id); toast(`${made.length} job card${made.length > 1 ? 's' : ''} saved: ${made.map(g => g.no).join(', ')}`, 'ok');
}
/* the v4 "+ Blouse bill / + Suit bill" buttons open the job card (PRD 04.1 C1) */
const _newOrderV4 = newOrder;
newOrder = function(cid, oid, book){ if(!CR1()) return _newOrderV4.apply(this, arguments); UI.jc = null; go('jobcard-' + (oid ? 'add.' + oid : (book === 'ST' ? 'ST' : 'BL'))); if(cid) setTimeout(() => jcSetCustomer(cid), 0); };
/* charge lines on an issued job card: work items from the master instead of the Rate master (PRD 04.2 C1) */
const _chargesEditorV4 = chargesEditor;
chargesEditor = function(L, path, root, tplId, i){
  if(!CR1()) return _chargesEditorV4.apply(this, arguments);
  L = L || []; const used = L.map(c => c.work);
  return `<div class="chg"><div class="row ac"><h3 style="margin:0">Work items on this job card</h3><span class="sp"></span>
    <select onchange="if(this.value){cr1AddItem('${root}','${path}',this.value);this.value=''}" style="width:auto"><option value="">+ Add a work item…</option>${WITEMS().filter(w => !used.includes('wi:' + w.id)).map(w => opt(w.id, w.name)).join('')}</select></div>
  <table class="ed" style="margin-top:6px"><thead><tr><th>Work item</th><th>Bill column</th><th class="n" style="width:80px">Units</th><th class="n" style="width:120px">Cost per unit ₹</th><th class="n" style="width:110px">Amount</th><th style="width:40px"></th></tr></thead><tbody>
  ${L.map((c, k) => `<tr><td><input data-root="${root}" data-p="${path}.${k}.desc" value="${v(c.desc)}"></td><td><select data-root="${root}" data-p="${path}.${k}.head">${ST().heads.map(hd => opt(hd.id, hd.name, c.head)).join('')}</select></td>
    <td><input type="number" step="any" data-root="${root}" data-p="${path}.${k}.qty" value="${v(c.qty)}" style="text-align:right"></td><td><input type="number" step="any" data-root="${root}" data-p="${path}.${k}.rate" value="${v(c.rate)}" style="text-align:right"></td>
    <td class="n" data-camt="${path}.${k}">${inr(num(c.qty) * num(c.rate))}</td><td><button class="sm ghost danger" onclick="rmCharge('${root}','${path}',${k})" aria-label="Remove">✕</button></td></tr>`).join('') || '<tr><td colspan="6" class="muted">No work items yet.</td></tr>'}
  <tr><td colspan="4" style="text-align:right"><b>Total for this article</b></td><td class="n"><b data-ctot="${path}">${inr(sum(L, c => num(c.qty) * num(c.rate)))}</b></td><td></td></tr></tbody></table></div>`;
};
function cr1AddItem(root, path, wid){ const RT = chargeRoot(root); if(!Array.isArray(getPath(RT, path))) setPath(RT, path, []); const w = WITEMS().find(x => x.id === wid), g = UI.ch && gar(UI.ch._gid);
  getPath(RT, path).push({id: uid('ch'), work: 'wi:' + w.id, head: w.head, desc: w.name, qty: g ? gq(g) : 1, rate: 0}); rerenderCharges(root); }
