/* =====================================================================
   v4logic.js : studio flow used by the v4 screens — bill books, rate
                master, allocation dates, material checklist, master
                allocation, submission → QC → packing, outside work,
                wages, payroll, customer accounts, cashbook
   ===================================================================== */
const BOOKS = {BL: 'Blouse bill', ST: 'Suit bill'};
const ORDER_KINDS = {order: 'Garment order', alteration: 'Alteration only', service: 'Service only'};
const PAY_MODES = ['Cash', 'UPI', 'Card', 'Bank transfer', 'Cheque'];
const needsTxn = m => m && m !== 'Cash';
const bookOf = o => o ? (o.book || (/^ST/i.test(o.no) ? 'ST' : 'BL')) : 'BL';
const gBook = g => bookOf(ord(g.orderId));
const dateAdd = (isoS, n) => isoS ? iso(addDays(parseD(isoS), n)) : '';
const weekStart = isoS => { const d = parseD(isoS || todayISO()), k = (d.getDay() + 6) % 7; return iso(addDays(d, -k)); };   // Monday
const isLive = g => !['cancelled', 'delivered'].includes(gStatus(g));
const liveG = () => coll('garments').filter(g => isLive(g) && ord(g.orderId)?.status !== 'cancelled');

/* ---------------- work types (rate master rows) ----------------
   Each row: article (tplId or '*'), work, stage it pays for, unit, customer charge (bill preset) and worker wage. */
const WORKS = [
  ['cut', 'Cutting', 'basic_stitching', 'piece'], ['paper', 'Paper cutting / khaka', 'patterning', 'piece'], ['stitch', 'Stitching', 'basic_stitching', 'piece'],
  ['emb', 'Embroidery (machine / aari)', 'work', 'piece'], ['hand', 'Handwork & hangings', 'hangings', 'piece'], ['finish', 'Finishing (hooks, piping)', 'basic_stitching', 'piece'],
  ['press', 'Ironing / steam press', 'steam_press', 'piece'], ['dye', 'Dyeing', 'dyeing', 'metre'], ['hem', 'Fall & picco', 'saree_fall', 'piece'],
  ['drywash', 'Dry wash', 'drywash', 'piece'], ['alter', 'Alteration', 'alterations', 'piece'], ['tassel', 'Tassels', 'tassels', 'piece']];
const workName = id => (WORKS.find(w => w[0] === id) || [id, stageNameSafe(id)])[1];
function defaultRates(){
  const R = [], add = (tplId, work, charge, wage, unit) => R.push({id: uid('rt'), tplId, work, unit: unit || (WORKS.find(w => w[0] === work) || [])[3] || 'piece', charge, wage});
  add('t_blouse', 'cut', 300, 120); add('t_blouse', 'stitch', 1350, 450); add('t_blouse', 'paper', 650, 0); add('t_blouse', 'finish', 0, 60); add('t_blouse', 'press', 0, 20);
  add('t_top', 'cut', 250, 100); add('t_top', 'stitch', 900, 350); add('t_top', 'press', 0, 20);
  add('t_bottom', 'cut', 150, 60); add('t_bottom', 'stitch', 600, 200);
  add('t_suit_w', 'cut', 450, 200); add('t_suit_w', 'stitch', 1800, 650); add('t_suit_w', 'press', 0, 30);
  add('t_lehenga', 'cut', 900, 400); add('t_lehenga', 'stitch', 6500, 2200); add('t_lehenga', 'hand', 0, 0);
  add('t_kurta_m', 'cut', 250, 100); add('t_kurta_m', 'stitch', 1100, 400); add('t_trouser', 'cut', 150, 60); add('t_trouser', 'stitch', 700, 250);
  add('t_suit_m', 'cut', 900, 400); add('t_suit_m', 'stitch', 5500, 1900);
  add('*', 'press', 100, 20); add('*', 'dye', 180, 0, 'metre'); add('*', 'hem', 150, 60); add('*', 'drywash', 250, 0); add('*', 'alter', 200, 80); add('*', 'tassel', 300, 0); add('*', 'emb', 1500, 400); add('*', 'hand', 1200, 300); add('*', 'finish', 0, 60); add('*', 'cut', 0, 100); add('*', 'stitch', 0, 350);
  return R;
}
const RATES = () => ST().rates || (ST().rates = defaultRates());
function rateFor(tplId, work){ const R = RATES(); return R.find(r => r.tplId === tplId && r.work === work) || R.find(r => r.tplId === '*' && r.work === work) || null; }
const workOfStage = s => s.stageId === 'trial' || s.stageId === 'qc' ? '' : s.stageId;

function presetCharges(tplId, qty, d){
  const q = num(qty) || 1, works = d ? [...new Set((d.steps || []).filter(x => x.status !== 'skipped').map(workOfStage).filter(Boolean))] : null;
  const R = RATES(), L = [];
  const rows = R.filter(r => r.tplId === tplId && num(r.charge) > 0);
  if(works) works.forEach(w => { if(!rows.some(r => r.work === w)){ const g = R.find(r => r.tplId === '*' && r.work === w && num(r.charge) > 0); if(g) rows.push(g); } });
  rows.forEach(r => { const w = WORKS.find(x => x[0] === r.work) || []; L.push({id: uid('ch'), work: r.work, head: w[2] || 'other', desc: w[1] || r.work, qty: r.unit === 'metre' ? 0 : q, rate: num(r.charge)}); });
  // materials the studio supplies (lining, cups, hooks, latkans…) at cost + the usual markup, as one editable line
  if(d && d.components){ const m = sum(d.components.filter(c => c.source !== 'customer'), c => num(c.qty) * num(c.rate)); if(m > 0) L.push({id: uid('ch'), work: 'mat', head: 'other', desc: 'Materials supplied by studio', qty: q, rate: Math.round(m * (1 + num(ST().markupPct ?? 40) / 100) / 10) * 10}); }
  return L;
}
/* labour cost of a step = the Rate master wage when one is set, so costing, margin and payroll all agree */
const _stepAmountV3 = stepAmount;
stepAmount = function(s, g){ if(s.status === 'skipped' || isOut(s)) return _stepAmountV3(s, g); const r = rateFor(g.tplId, workOfStage(s)); return r && num(r.wage) > 0 ? num(r.wage) * gq(g) : _stepAmountV3(s, g); };
/* ---------------- dates ---------------- */
const allocLead = () => num(ST().allocLead ?? 6);
function allocDefault(g){ let d = dateAdd(g.deliveryDate, -allocLead()); let k = 0; while(d && shopOff(parseD(d)) && k++ < 7) d = dateAdd(d, -1); return d; }
const allocDateOf = g => g.allocDate || allocDefault(g);
const promisedOf = g => g.promised || g.deliveryDate;

/* ---------------- masters & phases ---------------- */
const WKINDS = {cutting: 'Cutting master', stitching: 'Stitching master (karigar)', karigar: 'Handwork / embroidery karigar', finishing: 'Finishing & pressing', employee: 'Studio employee'};
const wKind = w => w ? (w.kind || 'stitching') : '';
const masterOf = g => g.masterId || (g.steps.find(s => s.stageId === 'stitch') || {}).workerId || '';
const cutterOf = g => g.cutterId || (g.steps.find(s => s.stageId === 'cut') || {}).workerId || '';
const lastOf = a => (a || []).length ? a[a.length - 1] : null;
/* where a garment is in the studio flow */
function gPhase(g){
  const st = gStatus(g);
  if(st === 'cancelled' || st === 'delivered') return st;
  if(g.packing) return 'packed';
  const q = lastOf(g.qc), sub = lastOf(g.submissions), rw = lastOf(g.rework);
  if(sub && (!q || q.at < sub.at)) return 'submitted';
  if(q && q.result === 'fail' && rw && !rw.done) return 'rework';
  if(q && q.result === 'pass') return 'topack';
  if(!masterOf(g)) return 'allocate';
  return 'production';
}
const PHASES = {allocate: ['To allocate', 'c-warn'], production: ['With master', 'c-info'], submitted: ['Submitted — QC due', 'c-warn'], rework: ['Rework', 'c-bad'], topack: ['QC passed — pack', 'c-warn'], packed: ['Ready', 'c-ok'], delivered: ['Delivered', 'c-mut'], cancelled: ['Cancelled', 'c-mut']};
const phaseChip = g => { const [l, c] = PHASES[gPhase(g)] || ['—', 'c-mut']; return `<span class="chip ${c}">${l}</span>`; };

/* ---------------- material checklist ---------------- */
const MAT_ST = [['required', 'Required'], ['in_stock', 'In stock'], ['to_buy', 'To buy'], ['swatch', 'Swatch given'], ['received', 'Received'], ['bundled', 'In bundle']];
const MAT_CATS = ['fabric', 'lining', 'padding', 'accessories', 'hangings', 'tassels'];
function matsFromComponents(g){ return (g.components || []).filter(c => MAT_CATS.includes(c.category)).map(c => ({id: uid('mt'), name: c.name, category: c.category, qty: c.qty, unit: c.unit, source: c.source === 'customer' ? 'customer' : 'studio', status: c.source === 'customer' ? 'received' : 'required', note: ''})); }
const matPending = g => (g.mats || []).filter(m => m.status !== 'bundled');
const PRE = ['paper', 'emb', 'hand', 'dye'];
const preSteps = g => liveSteps(g).filter(s => PRE.includes(s.stageId) && s.status !== 'done');

/* ---------------- outside work ---------------- */
const OUTS = () => coll('outward');
function outLines(){ return OUTS().flatMap(sl => sl.items.map(it => ({sl, it, pending: num(it.qty) - num(it.recv)}))); }
const outPendingFor = gid => outLines().filter(x => x.it.gid === gid && x.pending > 0);
// outside steps that still need to go out (no slip yet)
const outToSend = () => liveG().flatMap(g => g.steps.filter(s => s.status !== 'done' && s.status !== 'skipped' && isOut(s) && !outLines().some(x => x.it.stepId === s.id)).map(s => ({g, s})));

/* ---------------- wages from completed work ---------------- */
function syncWorkLog(){
  const L = coll('work'), have = new Set(L.map(w => w.key));
  coll('garments').forEach(g => g.steps.forEach(s => {
    if(s.status !== 'done' || !s.workerId || isOut(s)) return;
    const work = workOfStage(s); if(!work) return;
    const key = s.id + ':' + (s.round || 1); if(have.has(key)) return;
    const r = rateFor(g.tplId, work), unit = r ? r.unit : 'piece', qty = unit === 'metre' ? num(s.metres) || 0 : gq(g);
    const date = (s.doneAt || nowISO()).slice(0, 10);
    L.push({id: uid('wk'), key, date, workerId: s.workerId, gid: g.id, no: g.no, title: g.title, tplId: g.tplId, work, qty, unit, rate: r ? num(r.wage) : 0, amount: r ? r2(num(r.wage) * qty) : 0, missingRate: !r || !num(r.wage)});
    have.add(key);
  }));
  // rework done by the same master is unpaid unless the owner marks it paid
  (DB.work = L);
}
const workOf = (wid, from, to) => coll('work').filter(w => w.workerId === wid && w.date >= from && w.date <= to);
function advanceBalance(wid){ const adv = sum(coll('ledger').filter(l => l.party === 'worker' && l.partyId === wid && l.type === 'advance'), l => num(l.amount)); const adj = sum(coll('payruns').filter(p => p.workerId === wid), p => num(p.advAdjust)); return r2(adv - adj); }
const runPaid = r => r2(sum(r.payments || [], p => num(p.amount)));
const runDue = r => r2(num(r.net) - runPaid(r));

/* ---------------- customer account ---------------- */
const billsOf = cid => coll('orders').filter(o => o.customerId === cid && o.status !== 'cancelled').sort(by(o => o.created));
function custAccount(cid){
  const B = billsOf(cid), T = B.map(o => ({o, t: orderTotals(o)}));
  const credit = r2(sum((cust(cid)?.credits || []), x => num(x.amount)));
  return {bills: T, billed: r2(sum(T, x => x.t.total)), paid: r2(sum(T, x => x.t.paid)), due: r2(sum(T, x => Math.max(0, x.t.bal))), credit};
}

/* ---------------- cashbook (every money movement, from its own module) ---------------- */
function moneyRows(from, to){
  const R = [], inR = d => d >= from && d <= to;
  coll('orders').forEach(o => (o.payments || []).forEach(p => { if(!inR(p.date)) return; const c = cust(o.customerId); R.push({date: p.date, dir: num(p.amount) < 0 ? 'out' : 'in', cat: num(p.amount) < 0 ? 'Refund to customer' : payLabel(p), party: c?.name || '', ref: o.no + (p.receiptNo ? ' · ' + p.receiptNo : ''), amount: Math.abs(num(p.amount)), mode: p.mode || 'Cash', txn: p.txn || '', by: p.by || '', src: 'bill'}); }));
  coll('ledger').forEach(l => { if(!inR(l.date) || !['advance', 'payment'].includes(l.type)) return; const w = l.party === 'worker' ? worker(l.partyId) : vendor(l.partyId); R.push({date: l.date, dir: 'out', cat: (l.party === 'worker' ? (l.type === 'advance' ? 'Salary advance' : 'Wages') : (l.type === 'advance' ? 'Vendor advance' : 'Vendor payment')), party: w?.name || '', ref: l.note || '', amount: num(l.amount), mode: l.mode || 'Cash', txn: l.txn || '', by: l.by || '', src: 'ledger', partyKind: l.party, partyId: l.partyId}); });
  coll('payruns').forEach(r => (r.payments || []).forEach(p => { if(!inR(p.date)) return; const w = worker(r.workerId); R.push({date: p.date, dir: 'out', cat: r.cycle === 'monthly' ? 'Monthly salary' : 'Weekly wages', party: w?.name || '', ref: `${fmtDs(r.from)}–${fmtDs(r.to)}`, amount: num(p.amount), mode: p.mode, txn: p.txn || '', by: p.by || '', src: 'payrun', partyKind: 'worker', partyId: r.workerId}); }));
  coll('cashbook').forEach(e => { if(!inR(e.date)) return; R.push({date: e.date, dir: e.dir, cat: e.cat, party: e.party || '', ref: e.note || '', amount: num(e.amount), mode: e.mode || 'Cash', txn: e.txn || '', by: e.by || '', src: 'manual', id: e.id, bankId: e.bankId, kind: e.kind}); });
  return R.sort(by(r => r.date));
}
const isCash = r => (r.mode || 'Cash') === 'Cash';
const isDep = r => r.kind === 'deposit' || r.kind === 'rd';   // CR-3: bank deposit or recurring deposit — cash leaves the drawer but is not an expense
function dayCash(dateISO){
  const rows = moneyRows(dateISO, dateISO), prev = closingBefore(dateISO);
  const inC = rows.filter(r => r.dir === 'in' && isCash(r) && r.kind !== 'deposit' && r.kind !== 'withdraw');
  const outC = rows.filter(r => r.dir === 'out' && isCash(r) && !isDep(r));
  const dep = rows.filter(r => r.kind === 'deposit'), wd = rows.filter(r => r.kind === 'withdraw'), rd = rows.filter(r => r.kind === 'rd');
  let opening = prev ? num(prev.counted ?? prev.expected) : num(ST().openingCash || 0);
  const gap = moneyRows(prev ? dateAdd(prev.date, 1) : (ST().openingDate || '0000-01-01'), dateAdd(dateISO, -1));   // days in between that were never closed
  gap.forEach(r => { if(r.kind === 'deposit') opening -= num(r.amount); else if(r.kind === 'withdraw') opening += num(r.amount); else if(isCash(r)) opening += r.dir === 'in' ? num(r.amount) : -num(r.amount); });
  opening = r2(opening);
  const expected = r2(opening + sum(inC, r => r.amount) + sum(wd, r => r.amount) - sum(outC, r => r.amount) - sum(dep, r => r.amount) - sum(rd, r => r.amount));
  return {rows, inC, outC, dep, wd, rd, opening, prevDate: prev?.date || '', expected, nonCashIn: rows.filter(r => r.dir === 'in' && !isCash(r)), nonCashOut: rows.filter(r => r.dir === 'out' && !isCash(r) && !isDep(r)), closing: coll('closings').find(c => c.date === dateISO)};
}
function closingBefore(dateISO){ return coll('closings').filter(c => c.date < dateISO).sort(by(c => c.date)).pop(); }
const dayClosed = dateISO => coll('closings').some(c => c.date === dateISO);
// CR-2: money and bill dates can never be in the future (the message is shown here; the caller's own message is muted)
const canTouchDate = dateISO => { if(dateISO && dateISO > todayISO()){ toast('The date cannot be in the future', 'bad'); UI._muteBad = Date.now(); return false; } return !dayClosed(dateISO) || can('txedit'); };

/* ---------------- belongings ---------------- */
const BEL = () => coll('belongings');
const belReturned = b => sum(b.returns || [], r => num(r.qty));
const belPending = b => num(b.qty) - belReturned(b);
const belOpenFor = oid => BEL().filter(b => b.orderId === oid && belPending(b) > 0);

/* ---------------- instructions (10 categories) ---------------- */
const INSTR = [['customer', 'Customer preferences'], ['measurements', 'Measurements'], ['design', 'Design'], ['cutting', 'Cutting'], ['embroidery', 'Embroidery'], ['stitching', 'Stitching'], ['alterations', 'Alterations'], ['packing', 'Packing'], ['delivery', 'Delivery'], ['payment', 'Payment']];
const instrList = g => INSTR.filter(([k]) => (g.instr || {})[k]).map(([k, l]) => [l, g.instr[k], (g.instrCrit || {})[k]]);

/* ---------------- locations ---------------- */
const LOCS = () => ST().locations || (ST().locations = ['Front desk', 'Cutting table', 'With master', 'Embroidery section', 'Outside (vendor)', 'QC table', 'Packing rack', 'Ready shelf A', 'Ready shelf B', 'Delivered']);

/* ---------------- bill numbers ---------------- */
async function nextBillNo(book){ const n = await nextNo(book); return book + '-' + n; }
