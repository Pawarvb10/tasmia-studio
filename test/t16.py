# CR-1 flow: job card (UI) → generate TD bill with advance → update (cancel + new number) → QC reject / pass → delivered; wages with auto advance
import asyncio, sys, base64
sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
def ok(c, m):
  print(('PASS ' if c else 'FAIL ') + m)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg,errs=await start(b)
    for v in ['dashboard','planners','qc','orders','payroll','reports','cr1setup']:
      await pg.goto(F+'#'+v); await pg.wait_for_timeout(250); await pg.screenshot(path=S+'cr1-'+v+'.png',full_page=True)
    # tile numbers equal their lists
    for k in ['due','qc4','del','pay','out','cust']:
      n=await pg.evaluate(f"areaTile4('{k}').n"); l=await pg.evaluate(f"AREAS4['{k}'].rows().length"); ok(n==l, f'tile {k} {n}=={l}')
    ok(await pg.evaluate("NAV.every(m=>m[2].every(x=>!['masters','board','mytasks','embroidery'].includes(x[0])))"), 'removed modules hidden')
    # --- job card via the screen
    await pg.goto(F+'#dashboard'); await pg.wait_for_timeout(200)
    await pg.click('text=+ New job card — Blouse'); await pg.wait_for_timeout(300)
    await pg.fill('#jcCq','Zoya'); await pg.wait_for_timeout(150); await pg.click('.jcres button >> nth=0'); await pg.wait_for_timeout(250)
    t=await pg.evaluate("document.querySelector('main').innerText")
    ok('Daughter of Ayesha Khan' in t and 'Same mobile as' in t, 'customer chips: relation + same mobile')
    await pg.click('.wichip:has-text("Embroidery")'); await pg.wait_for_timeout(150)
    rates=pg.locator('.jcart >> nth=0').locator('table.ed input')
    await rates.nth(0).fill('1200'); await rates.nth(0).dispatch_event('change'); await pg.wait_for_timeout(150)
    rates=pg.locator('.jcart >> nth=0').locator('table.ed input'); await rates.nth(1).fill('2800'); await rates.nth(1).dispatch_event('change'); await pg.wait_for_timeout(150)
    await pg.click('text=⧉ Duplicate article'); await pg.wait_for_timeout(200)
    await pg.locator('.jcart >> nth=1').locator('input[type=checkbox] >> nth=0').check(); await pg.wait_for_timeout(200)
    t=await pg.evaluate("document.querySelector('.jcbar').innerText"); print('footer:', t.replace('\n',' '))
    ok('₹8,000' in t and 'margin' not in t.lower(), 'footer subtotal 8,000, no costs/margins')
    await pg.screenshot(path=S+'cr1-jobcard.png',full_page=True)
    nxt=await pg.evaluate("[DB.counters.BL, DB.counters.td]")
    await pg.click('text=Save & generate bill →'); await pg.wait_for_timeout(500)
    o=await pg.evaluate("(()=>{const o=coll('orders').slice(-1)[0];return {no:o.no,gs:activeG(o).map(g=>g.no+(g.urgent?'U':'')),commit:o.commitDate,book:o.book}})()")
    print('bill', o); ok(o['no']=='TD-%04d'%nxt[1] and o['gs']==['BL-%d'%nxt[0],'BL-%dU'%(nxt[0]+1)], 'TD number and own BL numbers per article')
    await pg.screenshot(path=S+'cr1-generate.png',full_page=True)
    await pg.fill('#gbDisc','270'); await pg.click('.gbadv button[data-k=part]'); await pg.fill('#gbAmt','3000'); await pg.select_option('#gbMode','UPI'); await pg.fill('#gbModeTxn','')
    await pg.click('button:has-text("Generate bill TD-")'); await pg.wait_for_timeout(300)
    ok(await pg.evaluate("!lastBill(coll('orders').slice(-1)[0])"), 'non-cash advance without txn refused')
    await pg.fill('#gbModeTxn','UPI 4418 2290'); await pg.click('button:has-text("Generate bill TD-")'); await pg.wait_for_timeout(600)
    r=await pg.evaluate("(()=>{const o=coll('orders').slice(-1)[0],i=lastBill(o),T=orderTotals(o);return {no:i.no,total:i.total,paid:T.paid,bal:T.bal,titles:i.blocks.map(b=>b.title),notes:invNotes(i),ref:i.referral}})()")
    print(r); ok(r['total']==7730 and r['paid']==3000 and r['bal']==4730 and r['titles'][1].endswith('(U)') and any(n[0].startswith('U BL-') for n in r['notes']), 'bill totals, U line and note')
    await pg.evaluate("closeModal()"); await pg.evaluate(f"invoicePDF(lastBill(coll('orders').slice(-1)[0]).id)"); await pg.wait_for_timeout(500)
    pdf=await pg.evaluate("window.__pdfs.slice(-1)[0]"); open(S+'cr1-bill.pdf','wb').write(base64.b64decode(pdf[1])); print('pdf', pdf[0])
    # update: cancels and issues the next number, payments carried over
    oid=await pg.evaluate("coll('orders').slice(-1)[0].id"); g0=await pg.evaluate(f"activeG(ord('{oid}'))[0].id")
    await pg.evaluate(f"(()=>{{const g=gar('{g0}');g.charges[0].rate=1300;save();render()}})()"); await pg.wait_for_timeout(300)
    await pg.click('.genbill button.pri'); await pg.wait_for_timeout(600); await pg.evaluate("closeModal()")
    r=await pg.evaluate(f"(()=>{{const o=ord('{oid}'),V=billVersions(o);return {{nos:V.map(i=>i.no+(i.cancelled?'(x→'+i.cancelled.replacedBy+')':'')+(i.replaces?'(r '+i.replaces+')':'')),no:o.no,paid:orderTotals(o).paid,bal:orderTotals(o).bal}}}})()")
    print(r); ok(len(r['nos'])==2 and '(x→' in r['nos'][0] and r['nos'][1].endswith('(r '+r['nos'][0].split('(')[0]+')') and r['paid']==3000, 'update cancels old bill, new number, payment carried')
    await pg.screenshot(path=S+'cr1-bill-page.png',full_page=True)
    # QC reject then pass, then delivered
    await pg.evaluate(f"cr1QcReject('{g0}')"); await pg.wait_for_timeout(200); await pg.fill('#ask input >> nth=0','Neck depth'); await pg.click('#ask button.pri'); await pg.wait_for_timeout(200)
    ok(await pg.evaluate(f"gPhase(gar('{g0}'))")=='rework', 'reject → rework')
    await pg.evaluate(f"cr1QcPass('{g0}')"); ok(await pg.evaluate(f"gPhase(gar('{g0}'))")=='packed', 'pass → QC passed')
    await pg.goto(F+'#order-'+oid); await pg.wait_for_timeout(300); await pg.click('text=✓ Mark delivered'); await pg.wait_for_timeout(200); await pg.click('#ask button.pri'); await pg.wait_for_timeout(300)
    ok(await pg.evaluate(f"gStatus(gar('{g0}'))")=='delivered' and await pg.evaluate(f"!cr1Live().some(g=>g.id==='{g0}')"), 'delivered leaves the planner')
    # wages: auto advance
    w=await pg.evaluate("(()=>{const w=payPeople('weekly').find(w=>!runFor(w.id,weekStart(dateAdd(todayISO(),-7))));coll('ledger').push({id:uid('lg'),party:'worker',partyId:w.id,date:dateAdd(todayISO(),-5),type:'advance',amount:1500,mode:'Cash',txn:'',note:'',by:'x'});save();return w.id})()")
    await pg.goto(F+'#payroll'); await pg.wait_for_timeout(300); await pg.screenshot(path=S+'cr1-payroll.png',full_page=True)
    await pg.evaluate(f"cr1Wages('{w}',weekStart(dateAdd(todayISO(),-7)),dateAdd(weekStart(dateAdd(todayISO(),-7)),6),'weekly')"); await pg.wait_for_timeout(200)
    adv=await pg.evaluate("document.getElementById('wgAdv').value"); ok(float(adv)>=1500, f'advance filled in automatically ({adv})')
    await pg.fill('#wgU','30'); await pg.fill('#wgA','3000'); await pg.fill('#wgL','200'); await pg.screenshot(path=S+'cr1-wages-modal.png'); await pg.click('#modal button.pri'); await pg.wait_for_timeout(300)
    r=await pg.evaluate(f"(()=>{{const r=runFor('{w}',weekStart(dateAdd(todayISO(),-7)));return [r.units,r.earned,r.advAdjust,r.leaves,r.net]}})()"); print('run',r); ok(r[4]==r[1]-r[2]-r[3], 'net = amount − advance − leaves')
    await pg.evaluate("closeModal()")
    for h_ in ['meas2-c_zoya','customer-c_zoya']:
      await pg.goto(F+'#'+h_); await pg.wait_for_timeout(300); await pg.screenshot(path=S+'cr1-'+h_.split('-')[0]+'.png',full_page=True)
      ok(not await pg.evaluate("/undefined|NaN|Something went wrong/.test(document.querySelector('main').innerText)"), h_+' renders')
    ok(await pg.evaluate("cr1Fields('wtop').length")==34, 'Women Top = 34 fields')
    await pg.goto(F+'#payroll'); await pg.evaluate("UI.prt='vendors';render()"); await pg.wait_for_timeout(200); await pg.screenshot(path=S+'cr1-vendors.png',full_page=True)
    await pg.evaluate("UI.prt='people';render()"); await pg.wait_for_timeout(200); await pg.screenshot(path=S+'cr1-people.png',full_page=True)
    print('ERRS', errs[:6])
    await b.close()
asyncio.run(main())
