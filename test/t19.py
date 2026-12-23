# CR-2 (23-12-2026): verifies all 15 points of the client's second feedback round
import asyncio, sys, base64, subprocess
sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
def ok(c, m): print(('PASS ' if c else 'FAIL ') + m)
async def txt(pg): return await pg.inner_text('main')
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg,errs=await start(b)
    nav=await pg.evaluate("[...document.querySelectorAll('#nav')].map(n=>n.innerText).join(' | ')")
    pages=await pg.evaluate("NAV.flatMap(m=>m[2].map(x=>x[0]))")
    # 1 Materials
    ok('Materials' not in nav and not set(pages)&{'inventory','lining'}, '1 Materials menu not shown')
    await pg.goto(F+'#dashboard'); await pg.wait_for_timeout(300); t=await txt(pg)
    ok('Materials stock' not in t and 'Outside work' not in t, '1/2 dashboard: no Materials stock tile, no Outside work button or tile')
    A=await pg.evaluate("allAlerts().map(a=>a.key.split(':')[0])"); ok(not set(A)&{'low','short','vend','novendor'} and not any(a.startswith('vend') for a in A), f'1/2 alerts: no material or outside-work alerts {sorted(set(A))}')
    # 2 Outside work
    ok('Outside Work' not in nav and not set(pages)&{'outside','vendors'}, '2 Outside work menu not shown')
    ok(not any('outside' in (a[1]+a[3]).lower() for a in await pg.evaluate("agenda4()")), '2 Today: no outside-work lines')
    await pg.screenshot(path=S+'cr2-dashboard.png',full_page=True)
    # 7 Payments tile and list in red
    red=await pg.evaluate("(()=>{const t=[...document.querySelectorAll('.dtile')].find(x=>/Payments/.test(x.textContent));return [...t.querySelectorAll('span')].filter(s=>s.style.color.includes('bad')).length})()")
    ok(red>=2, '7 dashboard Payments tile: amount and label in red')
    await pg.evaluate("areaList('pay')"); await pg.wait_for_timeout(200)
    c=await pg.evaluate("[...document.querySelectorAll('#modal tbody tr')][0].cells[2].style.color+'|'+[...document.querySelectorAll('#modal tbody tr')][0].cells[3].style.color")
    ok(c.count('bad')==2, '7 Payments list: balance and label in red'); await pg.screenshot(path=S+'cr2-pay-list.png'); await pg.evaluate("closeModal()")
    for v,lab in [('orders','Balance'),('custpay','Outstanding')]:
      await pg.goto(F+'#'+v); await pg.wait_for_timeout(300)
      r=await pg.evaluate("(()=>{const t=document.querySelector('main table');const i=[...t.tHead.rows[0].cells].findIndex(c=>/^(Balance|Outstanding)$/i.test(c.textContent.trim()));if(i<0)return 'nohead';return [...t.tBodies[0].rows].filter(r=>/₹\\s?[1-9]/.test(r.cells[i]?.textContent||'')).every(r=>r.cells[i].style.color.includes('bad')||getComputedStyle(r.cells[i]).color==='rgb(179, 38, 30)'||r.cells[i].innerHTML.includes('bad'))})()")
      ok(r is True, f'7 {v}: every outstanding figure red ({r})')
    # 4 Customer accounts: settled checkbox kept
    await pg.goto(F+'#custpay'); await pg.wait_for_timeout(300); t=await txt(pg); ok('settled' in t.lower(), '4 Customer accounts: "Show settled accounts" kept, debtors in red')
    await pg.screenshot(path=S+'cr2-custpay.png',full_page=True)
    # 3/9 salaries without units
    await pg.goto(F+'#payroll'); await pg.wait_for_timeout(300); t=await txt(pg); ok('Units' not in t and 'units' not in t, '3/9 weekly wages: no Units column')
    await pg.evaluate("UI.prt='people';render()"); await pg.wait_for_timeout(200); t=await txt(pg); ok('Units' not in t and 'Amount entered by hand' in t, '3/9 salary master: no Units')
    await pg.evaluate("UI.prt='weekly';render()"); await pg.wait_for_timeout(200)
    w=await pg.evaluate("payPeople('weekly').find(w=>!runFor(w.id,weekStart(dateAdd(todayISO(),-7))))?.id")
    if w:
      await pg.evaluate(f"cr1Wages('{w}',weekStart(dateAdd(todayISO(),-7)),dateAdd(weekStart(dateAdd(todayISO(),-7)),6),'weekly')"); await pg.wait_for_timeout(200)
      ok(await pg.locator('#wgU').count()==0 and await pg.locator('#wgA').count()==1, '3/9 enter wages: amount only'); await pg.screenshot(path=S+'cr2-wages.png'); await pg.evaluate("closeModal()")
    await pg.evaluate("editPayPerson()"); await pg.wait_for_timeout(200); t=await pg.inner_text('#modal'); ok('units' not in t.lower(), '3/9 add person: no units'); await pg.evaluate("closeModal()")
    # 5 no future dates
    fut=await pg.evaluate("dateAdd(todayISO(),2)")
    await pg.evaluate("receivePayment('c_q2')"); await pg.wait_for_timeout(200)
    await pg.fill('#rpDate',fut); await pg.fill('#rpAmt','100'); await pg.evaluate("splitPayment()"); await pg.select_option('#rpMode','Cash')
    n0=await pg.evaluate("coll('orders').flatMap(o=>o.payments).length"); await pg.click('#modal button.pri'); await pg.wait_for_timeout(300)
    n1=await pg.evaluate("coll('orders').flatMap(o=>o.payments).length"); toasts=await pg.evaluate("[...document.querySelectorAll('.toast')].map(t=>t.textContent)")
    ok(n1==n0 and any('future' in x for x in toasts) and not any('closed' in x for x in toasts), f'5 payment with a future date refused {toasts[-2:]}'); await pg.evaluate("closeModal()")
    ok(await pg.evaluate(f"!canTouchDate('{fut}')"), '5 bills / advances / expenses / vendor money: future date refused (shared check)')
    # 5 mobile 10 digits
    await pg.evaluate("cr1NewCustomer()"); await pg.wait_for_timeout(200)
    await pg.locator('#ncMob').press_sequentially('+91 98765432109'); v=await pg.input_value('#ncMob'); ok(v=='+91 9876543210', f'5 mobile capped at 10 digits after +91 ({v})')
    await pg.fill('#ncMob',''); await pg.locator('#ncMob').press_sequentially('98765432101'); v=await pg.input_value('#ncMob'); ok(v=='9876543210', f'5 mobile without prefix capped at 10 digits ({v})')
    await pg.fill('#ncName','Test Ten'); await pg.fill('#ncMob','98765'); await pg.click('#modal button.pri'); await pg.wait_for_timeout(200)
    ok(not await pg.evaluate("coll('customers').some(c=>c.name==='Test Ten')"), '5 short mobile refused'); await pg.evaluate("closeModal()")
    # 5 measurements previous / next
    await pg.goto(F+'#meas2-c_zoya'); await pg.wait_for_timeout(300)
    await pg.locator('.m2in').nth(0).focus(); await pg.keyboard.press('Enter'); i1=await pg.evaluate("document.activeElement.dataset.mi")
    await pg.click('.m2pic button:has-text("Next ›")'); i2=await pg.evaluate("document.activeElement.dataset.mi")
    await pg.click('.m2pic button:has-text("‹ Previous")'); i3=await pg.evaluate("document.activeElement.dataset.mi")
    await pg.keyboard.press('Backspace'); i4=await pg.evaluate("document.activeElement.dataset.mi")
    await pg.locator('.m2in').nth(2).click(); await pg.keyboard.type('41'); v2=await pg.evaluate("document.activeElement.value"); await pg.keyboard.press('Backspace'); i5=await pg.evaluate("document.activeElement.dataset.mi")
    ok(v2=='41' and i5=='1', f'5 measurements: typing replaces the value ({v2}); Delete / Backspace goes back even in a filled box (→ {i5})')
    ok([i1,i2,i3,i4]==['1','2','1','0'], f'5 measurements: Enter / Next / Previous / Delete-Backspace move in order {[i1,i2,i3,i4]}')
    await pg.screenshot(path=S+'cr2-meas.png',full_page=True)
    # 6 WhatsApp
    iid=await pg.evaluate("coll('invoices').find(i=>!i.cancelled&&mob10(cust(ord(i.orderId).customerId).phone)).id")
    f=await pg.evaluate(f"billPdfFile('{iid}').then(f=>[f.name,f.size,f.type])"); ok(f[1]>1000 and f[2]=='application/pdf', f'6 bill PDF built as a file {f}')
    await pg.evaluate("window.__opened=[];window.open=(u)=>{window.__opened.push(u||new Error().stack.slice(0,600));return {}};0")
    op0=await pg.evaluate(f"(()=>{{waBill('{iid}');return window.__opened.slice()}})()"); await pg.wait_for_timeout(800); print('opened at tap', op0)
    op=await pg.evaluate("window.__opened"); print('toasts', await pg.evaluate("[...document.querySelectorAll('.toast')].map(t=>t.textContent).slice(-3)"), await pg.evaluate('canShareFiles()')); ok(len(op)==1 and 'wa.me' in op[0], '6 computer: WhatsApp opened straight from the tap, PDF downloaded')
    await pg.evaluate("navigator.canShare=()=>true;window.__shared=null;navigator.share=async(d)=>{window.__shared=d.files.map(f=>f.name+':'+f.type)};window.matchMedia=(q)=>({matches:String(q).includes('coarse'),addEventListener(){},addListener(){}})")
    await pg.evaluate(f"waBill('{iid}')"); await pg.wait_for_timeout(800); await pg.click('#waBox button'); await pg.wait_for_timeout(300)
    sh=await pg.evaluate("window.__shared"); ok(sh and sh[0].endswith('application/pdf'), f'6 phone / web app: share sheet gets the bill PDF {sh}')
    # 8 cashbook
    await pg.goto(F+'#cashbook'); await pg.wait_for_timeout(300); t=await txt(pg); ok('Cash in hand' in t and 'Expected cash in drawer' not in t, '8 "Cash in hand" label')
    d=await pg.evaluate("coll('closings').map(c=>c.date).sort()[0]"); await pg.evaluate(f"UI.cbd='{d}';render()"); await pg.wait_for_timeout(200); t=await txt(pg)
    ok('Day closed — expenses can be added only to open days' in t and await pg.locator('main button:has-text("+ Expense")[disabled]').count()==1, '8 closed day: + Expense shown, disabled, with the reason')
    await pg.screenshot(path=S+'cr2-cashbook-closed.png',full_page=True)
    await pg.evaluate("UI.cbd=todayISO();render()"); await pg.wait_for_timeout(200); ok(await pg.locator('main button:has-text("+ Expense"):not([disabled])').count()==1, '8 open day: + Expense available')
    # 10 vendor payments
    acc=await pg.evaluate("NAV.find(m=>m[0]==='accounts')[2].map(x=>x[1])"); ok('Vendor payments' in acc, f'10 Accounts menu: {acc}')
    await pg.goto(F+'#vendpay'); await pg.wait_for_timeout(300); await pg.screenshot(path=S+'cr2-vendpay.png',full_page=True)
    t0=await pg.evaluate("vendTotals('v_galaxy')")
    await pg.evaluate("vbEntry('payable','v_galaxy')"); await pg.fill('#vbA','5000'); await pg.fill('#vbR','B-77'); await pg.click('#modal button.pri'); await pg.wait_for_timeout(200)
    await pg.evaluate("vbEntry('debit','v_galaxy')"); await pg.fill('#vbA','300'); await pg.click('#modal button.pri'); await pg.wait_for_timeout(200)
    refused=await pg.evaluate("VB().filter(b=>b.type==='debit'&&b.vendorId==='v_galaxy'&&b.amount===300).length"); await pg.fill('#vbN','2 pieces fall uneven'); await pg.click('#modal button.pri'); await pg.wait_for_timeout(200)
    await pg.evaluate("vbMoney('advance','v_galaxy')"); await pg.fill('#vmA','1000'); await pg.select_option('#vmM','Cash'); await pg.click('#modal button.pri'); await pg.wait_for_timeout(200)
    await pg.evaluate("vbMoney('payment','v_galaxy')"); await pg.fill('#vmA','1200'); await pg.select_option('#vmM','Cash'); await pg.click('#modal button.pri'); await pg.wait_for_timeout(200)
    t1=await pg.evaluate("vendTotals('v_galaxy')"); print(t0, t1)
    ok(refused==0 and round(t1['bal']-t0['bal'])==5000-300-1000-1200, '10 payable, debit note (reason required), advance, payment: balance correct')
    await pg.goto(F+'#vendpay-v_galaxy'); await pg.wait_for_timeout(300); await pg.screenshot(path=S+'cr2-vendor-statement.png',full_page=True)
    cb=await pg.evaluate("moneyRows(todayISO(),todayISO()).filter(r=>r.partyKind==='vendor').length"); ok(cb>=2, '10 vendor advance and payment appear in the cashbook')
    # 12 vendor delete / clear data
    await pg.evaluate("UI.vpt='master';render()"); await pg.wait_for_timeout(200)
    await pg.evaluate("vendDelete('v_galaxy')"); ok(await pg.evaluate("!!vendor('v_galaxy')"), '12 vendor with entries cannot be deleted (inactive offered)')
    await pg.evaluate("editVend()"); await pg.fill('#vnName','Temp Vendor'); await pg.click('#modal button.pri'); await pg.wait_for_timeout(200)
    vid=await pg.evaluate("coll('vendors').find(v=>v.name==='Temp Vendor').id"); await pg.evaluate(f"vendDelete('{vid}')"); await pg.click('#ask button.pri'); await pg.wait_for_timeout(200)
    ok(await pg.evaluate(f"!vendor('{vid}')"), '12 vendor without entries deleted')
    # 13 QC kept
    ok('qc' in pages, '13 QC kept')
    # 14 belongings register hidden; job card belongings on bill
    ok('belongings' not in pages, '14 Belongings register menu hidden')
    oid=await pg.evaluate("coll('orders').find(o=>lastBill(o)&&o.status!=='cancelled').id"); await pg.goto(F+'#order-'+oid); await pg.wait_for_timeout(300); t=await txt(pg)
    ok('Customer belongings received with this bill' not in t, '14 bill page: belongings register card hidden')
    # 15 images
    gid=await pg.evaluate("coll('garments').find(g=>isLive(g)&&g.design&&g.design.versions.length&&g.design.approvedV===g.design.versions.length&&g.design.versions.slice(-1)[0].files.length).id")
    await pg.goto(F+'#garment-'+gid); await pg.click('.tabs button:has-text("Design")'); await pg.wait_for_timeout(300); t=await txt(pg)
    ok('Choose from gallery' in t and 'Take photo' in t, '15 design: "Choose from gallery" and "Take photo"'); await pg.screenshot(path=S+'cr2-design.png',full_page=True)
    nf=await pg.evaluate(f"gar('{gid}').design.versions.slice(-1)[0].files.length"); ok(await pg.locator('.thumb .tbtn').count()>=1, '15 design: remove (✕) on images, also on the approved design')
    await pg.locator('.thumb .tbtn').first.click(); await pg.click('#ask button.pri'); await pg.wait_for_timeout(300)
    ok(await pg.evaluate(f"gar('{gid}').design.versions.slice(-1)[0].files.length")==nf-1 and await pg.evaluate(f"gar('{gid}').design.approvedV")==0, '15 image removed; design asks for approval again')
    open('/tmp/p.jpg','wb').write(open('/tmp/sketch.jpg','rb').read())
    await pg.evaluate("(async()=>{const r=await fetch('data:image/jpeg;base64,'+arguments[0]);})()") if False else None
    b64=base64.b64encode(open('/tmp/sketch.jpg','rb').read()).decode()
    await pg.evaluate(f"(async()=>{{const bin=atob('{b64}'),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);const inp=document.querySelector('main label.btn input[type=file][accept^=\"image\"]');camDeliver(inp,new File([u],'cam.jpg',{{type:'image/jpeg'}}))}})()"); await pg.wait_for_timeout(800)
    ok(await pg.evaluate(f"gar('{gid}').design.versions.slice(-1)[0].files.length")==nf, '15 photo from the camera added to the design')
    ok(await pg.locator('.tabs button:has-text("Fabric")').count()==0, '15 (CR-3) Fabric tab removed; fabric photos are added in the Design tab')
    # 11 terms
    await pg.evaluate("ST().terms='1. Alterations within 7 days are free.\\n2. Advance is non-refundable once cutting starts.\\n3. Uncollected after 30 days: not our responsibility.';save()")
    await pg.evaluate(f"invoicePDF('{iid}')"); await pg.wait_for_timeout(500); pdf=await pg.evaluate("window.__pdfs.slice(-1)[0]"); open('/tmp/t.pdf','wb').write(base64.b64decode(pdf[1]))
    tx=subprocess.run(['pdftotext','/tmp/t.pdf','-'],capture_output=True,text=True).stdout
    ok(all(x in tx for x in ['1. Alterations','2. Advance','3. Uncollected']), '11 every term prints on the bill, one per line')
    await pg.goto(F+'#setup'); await pg.wait_for_timeout(300); ok('Terms & conditions printed on every bill' in await txt(pg), '11 terms editable in Settings → Shop setup (owner)')
    # 12 clear data clears vendors
    await pg.evaluate("clearTransactions()"); await pg.click('#ask button.pri'); await pg.wait_for_timeout(300)
    ok(await pg.evaluate("coll('vendors').length===0&&VB().length===0&&!coll('ledger').length&&!coll('payruns').length"), '12 clear data removes vendors and their entries')
    print('ERRS', errs[:5]); await b.close()
asyncio.run(main())
