# CR-1 review fixes: design on the job card, job card page and PDF without removed modules, measurements from the customer chart, alerts, family payment, urgent today
import asyncio, sys, base64, subprocess
sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
def ok(c, m): print(('PASS ' if c else 'FAIL ') + m)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg,errs=await start(b)
    await pg.evaluate("newOrder(null,'','BL')"); await pg.wait_for_timeout(300)
    await pg.evaluate("jcSetCustomer('c_zoya')"); await pg.wait_for_timeout(200)
    r=pg.locator('.jcart table.ed input').first; await r.fill('1500'); await r.dispatch_event('change'); await pg.wait_for_timeout(150)
    await pg.click('.jcdes summary'); await pg.select_option('#jcFk0','fabric'); await pg.set_input_files('.jcdes input[type=file]','/tmp/sketch.jpg'); await pg.wait_for_timeout(600)
    await pg.locator('.jcdes input[type=checkbox]').check(); await pg.wait_for_timeout(200)
    ok(await pg.locator('.jcdes .thumb').count()==1, 'design file shown on the job card before saving')
    await pg.screenshot(path=S+'cr1-jobcard-design.png',full_page=True)
    await pg.click('text=Save job cards'); await pg.wait_for_timeout(500)
    gid=await pg.evaluate("coll('garments').slice(-1)[0].id")
    d=await pg.evaluate(f"(g=>[g.design.approvedV,g.design.versions[0].files.map(f=>f.kind)])(gar('{gid}'))"); ok(d==[1,['fabric']], f'design saved as approved version 1 {d}')
    await pg.goto(F+'#garment-'+gid); await pg.wait_for_timeout(300)
    t=await pg.inner_text('main'); ok(not any(x in t for x in ['Material prep','Production plan','Cutting master','Allocation date','Package','Where it is now']), 'job card page: removed modules not shown')
    await pg.screenshot(path=S+'cr1-garment.png',full_page=True)
    await pg.click('.tabs button:has-text("Measurements")'); await pg.wait_for_timeout(200); t=await pg.inner_text('main'); ok('Upper Chest Round' in t and '33' in t, 'measurements tab shows the customer chart')
    await pg.click('.tabs button:has-text("Instructions")'); await pg.wait_for_timeout(200); t=await pg.inner_text('main'); ok('Critical' in t, 'Instructions tab shows instructions')
    await pg.evaluate(f"jobCardPDF('{gid}')"); await pg.wait_for_timeout(500)
    pdf=await pg.evaluate("window.__pdfs.slice(-1)[0]"); open(S+'cr1-jobcard.pdf','wb').write(base64.b64decode(pdf[1]))
    txt=subprocess.run(['pdftotext','-layout',S+'cr1-jobcard.pdf','-'],capture_output=True,text=True).stdout
    ok('Upper Chest Round' in txt and '33' in txt and 'Production stages' not in txt and '1,500' not in txt and '1500' not in txt, 'printed job card: customer measurements, no stages, no prices')
    A=await pg.evaluate("allAlerts().map(a=>a.key.split(':')[0])"); ok(not set(A)&{'unassigned','stitchlate','overdue','noworker','overload','risk','short','leave'}, f'alerts: no allocation / material alerts ({sorted(set(A))})')
    # family payment: Ayesha pays for daughter Zoya's bill
    zo=await pg.evaluate(f"gar('{gid}').orderId")
    await pg.evaluate("receivePayment('c_ayesha')"); await pg.wait_for_timeout(300)
    ok(await pg.locator(f'#modal .rpAlloc[data-o="{zo}"]').count()==1, "daughter's bill offered in the mother's payment")
    await pg.fill('#rpAmt','99999'); await pg.evaluate("splitPayment()"); await pg.select_option('#rpMode','Cash'); await pg.click('#modal button.pri'); await pg.wait_for_timeout(500)
    pz=await pg.evaluate(f"ord('{zo}').payments.map(p=>[p.amount,p.paidBy])"); ok(pz and pz[-1][1]=='Ayesha Khan', f'payment on daughter bill marked paid by mother {pz}')
    await pg.goto(F+'#dashboard'); await pg.wait_for_timeout(300); t=await pg.inner_text('main'); print('urgent line:', 'urgent article' in t)
    print('ERRS', errs[:4]); await b.close()
asyncio.run(main())
