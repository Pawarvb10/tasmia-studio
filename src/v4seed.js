/* =====================================================================
   v4seed.js : v4 masters + demo data and the one-time conversion of
               earlier data (bill books, charges, masters, checklist …)
   ===================================================================== */
function v4Masters(s){
  s.allocLead = s.allocLead ?? 6;
  s.rates = s.rates || defaultRates();
  s.banks = s.banks || [{id: 'b_hdfc_c', bank: 'HDFC Bank', acct: 'XXXX4521', label: 'HDFC current a/c'}, {id: 'b_hdfc_s', bank: 'HDFC Bank', acct: 'XXXX8890', label: 'HDFC savings a/c'}];
  s.expenseCats = s.expenseCats || ['Tea & sundries', 'Porter / transport', 'Electricity', 'Rent', 'Repairs', 'Stationery & packing', 'Owner drawings', 'Other'];
  s.liningTypes = s.liningTypes || [{id: 'lt_a', name: 'Cotton lining (Type A)', rate: 80}, {id: 'lt_b', name: 'Satin lining (Type B)', rate: 120}, {id: 'lt_c', name: 'Crepe lining (Type C)', rate: 150}];
  s.invTerms = s.invTerms || s.terms;
  s.openingCash = s.openingCash ?? 4200; s.openingDate = s.openingDate || dateAdd(todayISO(), -3);
  LOCS();
}
/* one-time conversion of any earlier data into the v4 shapes (safe to run every start) */
function v4Convert(){
  const s = DB.settings; v4Masters(s);
  DB.counters = Object.assign({BL: 2026, ST: 1201}, DB.counters || {});
  if(!stage('paper')) DB.stages.splice(1, 0, {id: 'paper', name: 'Paper cutting / khaka', kind: 'work', group: 'prep', head: 'patterning', rate: 0, color: '#a5774b'});
  coll('workers').forEach(w => { if(!w.kind){ const sk = w.skills || []; w.kind = sk.includes('cut') ? 'cutting' : sk.includes('stitch') ? 'stitching' : sk.includes('emb') || sk.includes('hand') ? 'karigar' : 'finishing'; } if(!w.payCycle) w.payCycle = w.kind === 'employee' ? 'monthly' : 'weekly'; if(!w.payBasis) w.payBasis = w.kind === 'employee' ? 'fixed' : 'work'; });
  coll('orders').forEach(o => { if(!o.book) o.book = bookOf(o); if(!o.kind) o.kind = 'order'; });
  coll('garments').forEach(g => {
    if(!g.promised) g.promised = g.deliveryDate;
    if(!Array.isArray(g.charges)){ const sa = stepAmount; stepAmount = _stepAmountV3; let b; try{ b = garmentBill(g, ord(g.orderId)); } finally { stepAmount = sa; } const q = gq(g); g.charges = b.lines.map(l => ({id: uid('ch'), head: l.head, desc: l.name, qty: q, rate: r2(l.price / q)})); }
    if(!g.masterId){ const m = (g.steps.find(x => x.stageId === 'stitch') || {}).workerId; if(m) g.masterId = m; }
    if(!g.cutterId){ const c = (g.steps.find(x => x.stageId === 'cut') || {}).workerId; if(c) g.cutterId = c; }
    if(!Array.isArray(g.mats)){ g.mats = matsFromComponents(g); const started = g.steps.some(x => ['cut', 'stitch'].includes(x.stageId) && x.status !== 'pending'); g.mats.forEach(m => { if(started || g.components.some(c => c.name === m.name && num(c.issued))) m.status = 'bundled'; }); }
    if(!g.fabrics) g.fabrics = [{id: uid('fb'), part: (tpl(g.tplId)?.name || 'Main').split(' (')[0] + ' fabric', source: g.fabricSource === 'customer' ? 'customer' : 'studio', colour: '', qty: '', condition: ''}];
    if(!g.location){ const ph = gPhase(g); g.location = ph === 'delivered' ? 'Delivered' : ph === 'production' ? 'With master' : ph === 'allocate' ? 'Front desk' : 'QC table'; }
    if(!g.instr){ g.instr = {}; if(g.instructions) g.instr.stitching = g.instructions; if(g.fit) g.instr.customer = g.fit; }
    if(!g.packing && gStatus(g) === 'ready'){ g.packing = {at: (lastOf(g.qc) || {}).at || nowISO(), packageNo: 'P-' + g.no.replace(/\D+/g, '').slice(-5), location: 'Ready shelf A', by: 'Owner', checks: {}}; g.location = 'Ready shelf A'; }
    if(gStatus(g) === 'delivered' && !g.packing) g.packing = {at: (g.delivery?.packed?.at) || nowISO(), packageNo: '', location: 'Delivered', by: 'Owner', checks: {}};
    g.submissions = g.submissions || []; g.rework = g.rework || [];
  });
  coll('customers').forEach(c => { c.credits = c.credits || []; c.whatsapp = c.whatsapp ?? c.phone; c.comms = c.comms || []; });
  // demo data only: no bill shows more paid than billed once charges are frozen
  if(ST().demoFix === 1){ coll('orders').forEach(o => { const t = orderTotals(o); if(t.bal < -0.5 && o.payments.length){ const p = o.payments[o.payments.length - 1]; p.amount = Math.max(0, r2(num(p.amount) + t.bal)); } }); let pk = 101; coll('garments').filter(g => g.packing && g.packing.location !== 'Delivered').sort(by(g => g.packing.at)).forEach(g => g.packing.packageNo = 'P-' + String(pk++).padStart(4, '0')); DB.counters.pkg = pk; ST().demoFix = 2; }
  syncWorkLog();
}

/* ---------------- demo ---------------- */
function seedV4(d){
  const at = (dd, hh) => { const x = addDays(sod(new Date()), dd); x.setHours(hh ?? 11); return x.toISOString(); };
  v4Masters(d.settings);
  // bill books: blouse & saree work → BL, suits / tops / men's → ST. Demo numbers end just before BL-2026 / ST-1201.
  const isBL = o => d.garments.some(g => g.orderId === o.id && ['t_blouse', 't_saree', 't_lehenga'].includes(g.tplId));
  const os = d.orders.slice().sort(by(o => o.created));
  const bl = os.filter(isBL), st = os.filter(o => !isBL(o));
  const ren = (list, book, last) => list.forEach((o, i) => { const old = o.no; o.book = book; o.kind = 'order'; o.no = book + '-' + (last - list.length + 1 + i); d.garments.filter(g => g.orderId === o.id).forEach(g => g.no = o.no + '/' + g.idx); d.invoices.filter(x => x.orderId === o.id).forEach(x => x.blocks.forEach(b => b.no = b.no.replace(old, o.no))); d.msgLog.forEach(m => { m.text = m.text.replace(old, o.no); }); });
  ren(bl, 'BL', 2025); ren(st, 'ST', 1200);
  d.counters.BL = 2026; d.counters.ST = 1201; d.counters.out = 2;
  // payroll people: masters & karigars weekly on work done; office staff monthly
  const K = {w_ramesh: 'cutting', w_suresh: 'stitching', w_anita: 'stitching', w_farid: 'karigar', w_salma: 'karigar', w_meena: 'finishing'};
  d.workers.forEach(w => { w.kind = K[w.id] || 'stitching'; w.payCycle = 'weekly'; w.payBasis = 'work'; });
  d.workers.push(
    {id: 'w_reshma', name: 'Reshma Shaikh', phone: '+91 98220 12345', kind: 'employee', designation: 'Manager', payCycle: 'monthly', payBasis: 'fixed', monthlySalary: 22000, skills: [], hoursPerDay: 9, efficiency: 100, leaves: [], active: true, joined: '2024-06-01', history: []},
    {id: 'w_pooja', name: 'Pooja Kale', phone: '+91 98900 11223', kind: 'employee', designation: 'Front desk', payCycle: 'monthly', payBasis: 'fixed', monthlySalary: 14000, skills: [], hoursPerDay: 9, efficiency: 100, leaves: [], active: true, joined: '2025-02-10', history: []},
    {id: 'w_kavita', name: 'Kavita Joshi', phone: '+91 97655 43210', kind: 'employee', designation: 'Accounts', payCycle: 'monthly', payBasis: 'fixed', monthlySalary: 16000, skills: [], hoursPerDay: 8, efficiency: 100, leaves: [], active: true, joined: '2025-08-01', history: []});
  d.settings.users.forEach(u => { u.workerId = {u_reshma: 'w_reshma', u_pooja: 'w_pooja', u_kavita: 'w_kavita'}[u.id] || ''; });
  d.vendors.push({id: 'v_lining', name: 'Imran Lining House', phone: '+91 98670 22009', services: ['lining'], address: 'Laxmi Road, Pune', notes: 'Collects swatches, brings matching lining. Paid monthly.', active: true, history: []});
  d.vendors.forEach(v => { v.rates = v.rates || {}; if(v.services.includes('dye')) v.rates.dye = 150; if(v.services.includes('hem')) v.rates.hem = 60; if(v.services.includes('emb')) v.rates.emb = 0; });
  d.settings.serviceVendors = {dye: 'v_shree', hem: 'v_galaxy', drywash: '', press: ''};
  // conversion of the demo garments into v4 shapes
  const prevDB = DB; DB = d; v4Convert();
  // more diary-style bills across the coming days (simple blouse & suit orders at different stages)
  const QO = [
    ['Aarti Vinchure', '94234 97332', 'BL', [['t_blouse', 3, 'Blouses'], ['t_saree', 3, 'Saree fall & picco']], 0, 'packed', 'w_suresh'],
    ['Deepti Bendkhale', '98232 38911', 'BL', [['t_blouse', 1, 'Blouse']], 1, 'production', 'w_anita'],
    ['Kalyani Adhye', '98226 71526', 'BL', [['t_blouse', 5, 'Blouses'], ['t_saree', 5, 'Saree fall & picco']], 2, 'production', 'w_suresh'],
    ['Bharati Adhye', '98226 71526', 'BL', [['t_blouse', 2, 'Blouses']], 2, 'packed', 'w_anita'],
    ['Vijaya Kalaskar', '91585 69311', 'BL', [['t_blouse', 2, 'Blouses']], 3, 'submitted', 'w_suresh'],
    ['Swati Shedke', '98228 53333', 'BL', [['t_blouse', 2, 'Blouses']], -1, 'production', 'w_anita'],
    ['Sweta Bandhekar', '93706 49773', 'BL', [['t_blouse', 1, 'Blouse'], ['t_saree', 1, 'Saree fall & picco']], 4, 'production', 'w_anita'],
    ['Savita Joglekar', '77989 76798', 'ST', [['t_suit_w', 2, 'Suits']], 5, 'production', 'w_suresh'],
    ['Manjiri Kulkarni', '90284 18323', 'BL', [['t_blouse', 1, 'Blouse'], ['t_saree', 1, 'Saree fall & picco']], 6, 'allocate', ''],
    ['Rohini Wabale', '99700 11845', 'BL', [['t_blouse', 2, 'Blouses'], ['t_bottom', 1, 'Petticoat']], 6, 'allocate', ''],
    ['Leena Chaudhary', '98220 41126', 'ST', [['t_top', 3, 'Tops']], 7, 'allocate', ''],
    ['Sweta Patil', '98190 22871', 'ST', [['t_top', 3, 'Tops']], 9, 'prep', ''],
    ['Nidhi Gupte', '98231 54365', 'BL', [['t_blouse', 2, 'Blouses'], ['t_bottom', 1, 'Bottom']], 10, 'prep', ''],
    ['Sandhya Paramar', '88881 16454', 'ST', [['t_suit_w', 1, 'Suit']], 12, 'prep', '']];
  let nBL = 2026, nST = 1201;
  const qo = [];
  QO.forEach(([name, phone, book, items, off, phase, master], k) => {
    let c = d.customers.find(x => normMob(x.phone) === normMob(phone) && x.name === name);
    if(!c){ c = {id: 'c_q' + k, name, phone: '+91 ' + phone, phone2: '', email: '', address: 'Pune', notes: '', fitPrefs: '', created: at(-30), history: [], members: [{id: 'm_q' + k, name, relation: 'Self', gender: 'F', dob: '', phone: '', notes: '', primary: true}], credits: [], comms: []}; d.customers.push(c); }
    const no = book === 'BL' ? nBL++ : nST++, del = dateAdd(todayISO(), off);
    const o = {id: 'o_q' + k, no: book + '-' + no, book, kind: 'order', customerId: c.id, created: dateAdd(todayISO(), off - 12), deliveryDate: del, urgent: off <= 0, notes: '', instructions: '', discount: 0, gstPct: 0, markup: d.settings.markupPct, payments: [], status: 'open', history: [{at: at(off - 12), by: 'Pooja Kale', action: 'Bill created', changes: []}], createdBy: 'Pooja Kale'};
    d.orders.push(o); qo.push(o);
    items.forEach(([tplId, qty, title], i) => {
      const t = tpl(tplId), g = {id: uid('g'), orderId: o.id, customerId: c.id, idx: i + 1, no: o.no + '/' + (i + 1), tplId, title: (t.name.split(' (')[0]) + (qty > 1 ? ' × ' + qty : ''), qty, profileId: '', memberId: c.members[0].id, unit: 'in', meas: {}, specs: {}, style: title, fit: '', urgent: false, instructions: '', fabricSource: 'customer', deliveryDate: del, promised: del, targets: {}, components: (t.components || []).map(x => ({...x, id: uid('c')})), steps: t.workflow.map(x => ({...clone(x), id: uid('s'), status: 'pending', workerId: '', vendorId: '', round: 1, target: '', startedAt: null, doneAt: null})), design: {versions: [], approvedV: 0}, trials: [], qc: [], history: [], created: o.created, status: 'active'};
      g.charges = presetCharges(tplId, qty, g); if(!g.charges.length) g.charges = [{id: uid('ch'), head: 'saree_fall', desc: 'Saree fall & picco', qty, rate: 150, work: 'hem'}];
      g.mats = matsFromComponents(g); g.submissions = []; g.rework = [];
      const stepsOf = id => g.steps.filter(s => s.stageId === id), doneS = s => { s.status = 'done'; s.startedAt = at(-3, 10); s.doneAt = at(-2, 16); };
      if(phase !== 'prep') g.mats.forEach(m => m.status = 'bundled'); else g.mats.forEach((m, j) => m.status = j % 2 ? 'swatch' : 'required');
      if(['production', 'submitted', 'packed'].includes(phase) && master){ g.masterId = master; g.cutterId = 'w_ramesh'; stepsOf('cut').forEach(s => { s.workerId = 'w_ramesh'; doneS(s); }); stepsOf('stitch').forEach(s => { s.workerId = master; if(phase === 'production') { s.status = 'in_progress'; s.startedAt = at(-1, 10); } else doneS(s); }); }
      if(['submitted', 'packed'].includes(phase)){ g.steps.filter(s => s.status === 'pending').forEach(s => { if(!['qc', 'trial'].includes(s.stageId)) { s.status = s.optional ? 'skipped' : 'done'; if(s.status === 'done'){ s.workerId = s.workerId || (isOut(s) ? '' : master); s.startedAt = at(-2, 10); s.doneAt = at(-1, 16); } } }); g.submissions.push({id: uid('sb'), at: at(-1, 17), masterId: master, qty, by: 'Pooja Kale', condition: 'Good', note: ''}); }
      if(phase === 'packed'){ g.steps.forEach(s => { if(s.status === 'pending' || s.status === 'in_progress') { s.status = s.stageId === 'trial' ? 'skipped' : 'done'; s.doneAt = s.doneAt || at(-1, 18); } }); g.qc.push({id: uid('q'), at: at(0, 10), by: 'Reshma Shaikh', result: 'pass', checks: {}, notes: '', stepId: (g.steps.find(s => s.stageId === 'qc') || {}).id}); g.packing = {at: at(0, 11), packageNo: 'P-' + no + '-' + (i + 1), location: 'Ready shelf A', by: 'Pooja Kale', checks: {}}; }
      g.steps.forEach(s => { if(isOut(s) && s.status !== 'done' && s.status !== 'skipped'){ s.vendorId = s.stageId === 'dye' ? 'v_shree' : s.stageId === 'hem' ? 'v_galaxy' : 'v_rehman'; s.out = true; } });
      g.location = phase === 'packed' ? 'Ready shelf A' : phase === 'production' ? 'With master' : phase === 'submitted' ? 'QC table' : 'Front desk';
      g.fabrics = [{id: uid('fb'), part: t.name.split(' (')[0] + ' fabric', source: 'customer', colour: '', qty: '', condition: 'Good'}];
      g.instr = {}; d.garments.push(g);
    });
    const tot = sum(d.garments.filter(g => g.orderId === o.id), g => sum(g.charges, x => num(x.qty) * num(x.rate)));
    const adv = Math.round(tot * 0.4 / 100) * 100;
    if(adv) o.payments.push({id: uid('p'), date: o.created, amount: adv, mode: k % 2 ? 'Cash' : 'UPI', txn: k % 2 ? '' : 'UPI ' + (420000 + k * 137), type: 'advance', note: 'Advance at booking', receiptNo: d.settings.rcptPrefix + String(d.counters.rcpt++).padStart(4, '0'), by: 'Pooja Kale'});
  });
  // demo bills all sit below the real next numbers, so a new bill starts at BL-2026 / ST-1201
  const all = d.orders.slice().sort(by(o => o.created));
  ren(all.filter(o => o.book === 'BL'), 'BL', 2025); ren(all.filter(o => o.book === 'ST'), 'ST', 1200);
  d.counters.BL = 2026; d.counters.ST = 1201; d.counters.out = 2;
  // outside work: one dyeing slip and a fall & picco slip with partial return
  const fp = d.garments.filter(g => g.tplId === 't_saree' && g.orderId.startsWith('o_q')).slice(0, 2);
  if(fp.length){ const it = fp.map(g => { const s = g.steps.find(x => x.stageId === 'hem') || {}; return {gid: g.id, stepId: s.id, service: 'hem', qty: gq(g), recv: 0, rate: 60}; }); it[0].recv = Math.max(0, it[0].qty - 2);
    d.outward.push({id: uid('ow'), slipNo: 'OUT-0001', vendorId: 'v_galaxy', service: 'hem', date: dateAdd(todayISO(), -3), expected: todayISO(), items: it, by: 'Pooja Kale', note: 'Fall & picco', receipts: it[0].recv ? [{id: uid('in'), date: dateAdd(todayISO(), -1), items: [{gid: it[0].gid, qty: it[0].recv, condition: 'Good', charge: it[0].recv * 60}], by: 'Pooja Kale'}] : []}); }
  // payday history: last week's wages paid
  // a couple of real-life touches: one garment submitted & waiting for QC, one sent back for rework
  const live = d.garments.filter(g => gPhase(g) === 'production');
  if(live[0]){ live[0].submissions.push({id: uid('sb'), at: nowISO().slice(0, 11) + '10:30:00Z', masterId: masterOf(live[0]), qty: gq(live[0]), by: 'Pooja Kale', condition: 'Good', note: ''}); live[0].location = 'QC table'; }
  // belongings
  const o1 = d.orders.find(o => o.customerId === 'c_ayesha'), o2 = d.orders.find(o => o.customerId === 'c_priya' && o.status !== 'closed');
  d.belongings.push(
    {id: uid('bl'), customerId: 'c_ayesha', orderId: o1.id, gid: '', item: 'Reference blouse (for fitting)', qty: 1, purpose: 'Measurement reference', condition: 'Good', received: dateAdd(todayISO(), -20), location: 'Front desk drawer', holder: 'Pooja Kale', returns: [], photo: ''},
    {id: uid('bl'), customerId: 'c_priya', orderId: o2.id, gid: '', item: 'Sarees for fall & picco', qty: 2, purpose: 'Service', condition: 'New', received: dateAdd(todayISO(), -6), location: 'Outside (vendor)', holder: 'Galaxy Fall & Pico', returns: [{date: dateAdd(todayISO(), -1), qty: 1, by: 'Pooja Kale'}], photo: ''});
  // cash: expenses, a bank deposit and yesterday's closing
  const y = dateAdd(todayISO(), -1);
  d.cashbook.push(
    {id: uid('cb'), date: todayISO(), dir: 'out', kind: 'expense', cat: 'Tea & sundries', party: '', note: 'Tea & biscuits', amount: 150, mode: 'Cash', by: 'Pooja Kale'},
    {id: uid('cb'), date: todayISO(), dir: 'out', kind: 'expense', cat: 'Porter / transport', party: 'Porter', note: 'Home delivery', amount: 350, mode: 'UPI', txn: 'UPI 4417 2291', by: 'Pooja Kale'},
    {id: uid('cb'), date: y, dir: 'out', kind: 'deposit', cat: 'Deposited to bank', bankId: 'b_hdfc_c', party: 'HDFC current a/c', note: 'Cash deposit', amount: 3500, mode: 'Cash', by: 'Reshma Shaikh'});
  // last week's wages: generated for everyone with work, paid in full except one part payment cleared yesterday
  syncWorkLog();
  const lw = weekStart(dateAdd(todayISO(), -7)), lwe = dateAdd(lw, 6);
  let i = -1; d.workers.filter(w => (w.payCycle || 'weekly') === 'weekly' && w.active !== false).forEach(w => {
    const W = d.work.filter(x => x.workerId === w.id && x.date >= lw && x.date <= lwe); if(!W.length) return; i++;
    const earned = r2(sum(W, x => x.amount)), adv = Math.min(earned, sum(d.ledger.filter(l => l.party === 'worker' && l.partyId === w.id && l.type === 'advance'), l => num(l.amount)));
    const net = r2(earned - adv), paid = i === 2 ? Math.round(net / 2 / 100) * 100 : net;
    const pays = []; if(paid > 0) pays.push({id: uid('pp'), date: dateAdd(lwe, 1), amount: paid, mode: i % 2 ? 'UPI' : 'Cash', txn: i % 2 ? 'UPI ' + (551200 + i * 77) : '', by: 'Tasmia (Owner)'});
    if(i === 2 && net - paid > 0) pays.push({id: uid('pp'), date: dateAdd(todayISO(), -1), amount: r2(net - paid), mode: 'Cash', txn: '', by: 'Tasmia (Owner)'});
    d.payruns.push({id: uid('pr'), workerId: w.id, cycle: 'weekly', from: lw, to: lwe, earned, incentive: 0, deductions: 0, advAdjust: adv, net, payments: pays, note: '', by: 'Tasmia (Owner)', at: dateAdd(lwe, 1) + 'T12:00:00Z', workIds: W.map(x => x.id)});
  });
  // every earlier day closed with the counted cash equal to the book, so the demo carries a clean balance into today
  [-3, -2, -1].forEach(dd => { const dt = dateAdd(todayISO(), dd), D = dayCash(dt); d.closings.push({id: uid('cl'), date: dt, opening: D.opening, expected: D.expected, counted: D.expected, diff: 0, by: 'Reshma Shaikh', at: dt + 'T13:30:00Z'}); });
  // measurement history: an older set for regular customers, so before / after comparison has something to show
  d.profiles.filter(p => (p.versions || []).length === 1).slice(0, 6).forEach((p, i) => { const old = clone(p.versions[0]), ks = Object.keys(old.values || {}).filter(k => num(old.values[k]) > 0);
    ks.slice(0, 4).forEach((k, j) => old.values[k] = r2(num(old.values[k]) - [1, 0.5, 0.5, 0.25][j]));
    old.at = dateAdd(todayISO(), -170 - i * 9) + 'T11:00:00Z'; old.by = i % 2 ? 'Reshma Shaikh' : 'Tasmia (Owner)'; old.note = 'Earlier order';
    p.versions[0].by = p.versions[0].by && p.versions[0].by !== 'Owner' ? p.versions[0].by : 'Reshma Shaikh'; if(/first/i.test(p.versions[0].note || '')) p.versions[0].note = 'Re-measured'; p.versions.unshift(old); });
  // instructions by category on a few live garments
  const ig = d.garments.filter(g => g.status !== 'cancelled' && gStatus(g) !== 'delivered');
  if(ig[0]){ Object.assign(ig[0].instr = ig[0].instr || {}, {cutting: 'Cut the border pieces first — only 1.2 m of border, no spare.', stitching: 'Princess cut, keep 1" margin at side seams.', packing: 'Pack flat with tissue; latkans in a separate pouch.'}); ig[0].instrCrit = {cutting: true}; }
  if(ig[1]){ Object.assign(ig[1].instr = ig[1].instr || {}, {embroidery: 'Zari only on the front yoke, not on the sleeves.', delivery: 'Customer will collect after 6 pm.'}); }
  ig.slice(0, 6).forEach(g => { if(g.location && g.location !== 'Front desk') g.locLog = [{at: dateAdd(todayISO(), -2) + 'T12:00:00Z', by: 'Pooja Kale', from: 'Front desk', to: g.location}]; });
  // lining book
  const lin = d.vendors.find(v => v.id === 'v_lining');
  [[-12, 'lt_a', 'Red', 2.5], [-11, 'lt_b', 'Green', 1.5], [-10, 'lt_c', 'Black', 2], [-4, 'lt_a', 'Peach', 1]].forEach(([dd, t, col, m]) => { const lt = d.settings.liningTypes.find(x => x.id === t); d.lining.push({id: uid('ln'), date: dateAdd(todayISO(), dd), vendorId: lin.id, typeId: t, colour: col, metres: m, rate: lt.rate, amount: r2(m * lt.rate), gid: '', status: 'received', swatchDate: dateAdd(todayISO(), dd - 1)}); });
  d.lining.push({id: uid('ln'), date: '', vendorId: lin.id, typeId: 'lt_b', colour: 'Mustard', metres: 0, rate: 120, amount: 0, gid: '', status: 'swatch', swatchDate: dateAdd(todayISO(), -1), estMetres: 1.5});
  d.settings.demoFix = 1;   // tidy-ups applied once on first start (v4Convert)
  DB = prevDB;
}
