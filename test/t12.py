import asyncio, sys
sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
async def ev(pg,js): return await pg.evaluate(js)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg,errs=await start(b)
    await pg.evaluate("ST().cr1Off=false;render()")  # v4 regression: removed modules switched back on (PRD 11.3)
    pg.on('dialog', lambda d: asyncio.ensure_future(d.accept()))
    # --- new blouse bill
    await ev(pg,"newOrder('c_ayesha','','BL')"); await pg.wait_for_timeout(400)
    print('draft', await ev(pg,"JSON.stringify({book:EDIT.book,n:EDIT.garments?.length,ch:EDIT.garments?.[0]?.charges?.map(c=>[c.desc,c.qty,c.rate])})"))
    print('osum', await ev(pg,"document.getElementById('osum').innerText.replace(/\\n/g,' ')"))
    await ev(pg,"EDIT.garments[0].style='Sweetheart neck, elbow sleeves'")
    await pg.click('button:has-text("Save order")'); await pg.wait_for_timeout(900)
    await ev(pg,"closeModal()")
    print('modal', await ev(pg,"document.querySelector('#modal.on #mbox')?.innerText.slice(0,300)"))
    print('toast', await ev(pg,"document.querySelector('.toast')?.innerText"), 'hash', await ev(pg,'location.hash'))
    o=await ev(pg,"JSON.stringify((o=>({no:o.no,book:o.book,tot:orderTotals(o).total}))(coll('orders').slice(-1)[0]))"); print('saved',o)
    oid=await ev(pg,"coll('orders').slice(-1)[0].id")
    # suit bill number
    await ev(pg,"newOrder('c_priya','','ST')"); await pg.wait_for_timeout(300); await ev(pg,"EDIT.garments[0].style='Straight kurta'"); await pg.click('button:has-text("Save order")'); await pg.wait_for_timeout(900)
    print('suit', await ev(pg,"coll('orders').slice(-1)[0].no"))
    # issue bill, revise, cancel
    await pg.goto(F+'#order-'+oid); await pg.wait_for_timeout(300)
    await ev(pg,f"issueBill('{oid}')"); await pg.wait_for_timeout(600)
    print('v1', await ev(pg,f"JSON.stringify(billVersions(ord('{oid}')).map(i=>[i.no,i.total]))"))
    gid=await ev(pg,f"activeG(ord('{oid}'))[0].id")
    await ev(pg,f"openChargesModal('{gid}')"); await pg.wait_for_timeout(300); await pg.screenshot(path=S+'charges.png')
    await ev(pg,"UI.ch.charges.push({id:uid('ch'),work:'',head:'other',desc:'Latkan',qty:2,rate:150}); document.getElementById('chWhy').value='Customer added latkans'")
    await ev(pg,"saveChargesModal()"); await pg.wait_for_timeout(300)
    print('toast2', await ev(pg,"document.querySelector('.toast')?.innerText"))
    await ev(pg,f"issueBill('{oid}')"); await pg.wait_for_timeout(600)
    print('v2', await ev(pg,f"JSON.stringify(billVersions(ord('{oid}')).map(i=>[i.no,i.total]))"))
    # payment split across two bills of Ayesha
    await ev(pg,"receivePayment('c_ayesha')"); await pg.wait_for_timeout(300)
    due=await ev(pg,"custAccount('c_ayesha').due"); print('due before',due)
    await pg.fill('#rpAmt', str(int(due)+500)); await ev(pg,"splitPayment()")
    await ev(pg,"document.getElementById('rpMode').value='UPI';document.getElementById('rpMode').dispatchEvent(new Event('change'))"); await pg.fill('#rpModeTxn','UPI 998877')
    await pg.screenshot(path=S+'split.png'); await ev(pg,"savePayment('c_ayesha')"); await pg.wait_for_timeout(500)
    print('toast3', await ev(pg,"document.querySelector('.toast')?.innerText"))
    print('after', await ev(pg,"JSON.stringify((a=>({due:a.due,credit:a.credit}))(custAccount('c_ayesha')))"))
    await pg.goto(F+'#custpay-c_ayesha'); await pg.wait_for_timeout(300); await pg.screenshot(path=S+'acct2.png',full_page=True)
    # dedup
    r=await ev(pg,"JSON.stringify(custDup({name:'ayesha  khan',phone:cust('c_ayesha').phone}))"); print('dup', r[:120])
    # search
    for q in ['BL-2015','Zoya','UPI 998877','mint','Farid']:
      print('search',q, await ev(pg,f"JSON.stringify(searchAll('{q}').map?searchAll('{q}').length:Object.fromEntries(Object.entries(searchAll('{q}')).map(([k,v])=>[k,v.length])))"))
    # payroll generate this week for Suresh
    await pg.goto(F+'#payroll'); await pg.wait_for_timeout(300)
    ws=await ev(pg,"UI.prw||weekStart(dateAdd(todayISO(),-7))")
    # cash close
    await pg.goto(F+'#cashbook'); await pg.wait_for_timeout(300); await ev(pg,"closeDay(todayISO())"); await pg.wait_for_timeout(300)
    print('closed', await ev(pg,"dayClosed(todayISO())"))
    # deliver with belongings
    g1=await ev(pg,"coll('garments').find(g=>g.orderId===coll('belongings')[0].orderId && g.status!=='cancelled').id")
    await ev(pg,f"(g=>{{g.delivery=g.delivery||{{}};}})(coll('garments').find(x=>x.id==='{g1}')); deliveryStep('{g1}','delivered')"); await pg.wait_for_timeout(300)
    print('bel modal', await ev(pg,"document.querySelector('#mbox')?.innerText.slice(0,120)"))
    await pg.screenshot(path=S+'belcheck.png')
    print('ERRS',errs)
asyncio.run(main())
