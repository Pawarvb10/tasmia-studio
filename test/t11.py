import asyncio, sys
sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg,errs=await start(b)
    views=await pg.evaluate("Object.keys(VIEWS)")
    for vname in views:
      if vname in ('order','garment','customer','custpay'): continue
      await pg.goto(F+'#'+vname); await pg.wait_for_timeout(150)
      t=await pg.evaluate("document.querySelector('main')?.innerText.slice(0,60).replace(/\\n/g,' | ')")
      bad=await pg.evaluate("/undefined|NaN|\\[object/.test(document.querySelector('main')?.innerText||'')")
      print(vname, 'BAD-TEXT' if bad else '', t)
    oid=await pg.evaluate("coll('orders')[0].id"); cid=await pg.evaluate(f"ord('{oid}').customerId")
    for h_ in [f'order-{oid}', f'custpay-{cid}', f'customer-{cid}', 'search-q']:
      await pg.goto(F+'#'+h_); await pg.wait_for_timeout(200)
      bad=await pg.evaluate("/undefined|NaN|\\[object/.test(document.querySelector('main')?.innerText||'')")
      print(h_, 'BAD-TEXT' if bad else 'ok')
    await pg.goto(F+'#order-'+oid); await pg.wait_for_timeout(200); await pg.screenshot(path=S+'bill.png',full_page=True)
    await pg.goto(F+'#custpay-'+cid); await pg.wait_for_timeout(200); await pg.screenshot(path=S+'acct.png',full_page=True)
    for v in ['payroll','wagerep','cashbook','rates','belongings','orders']:
      await pg.goto(F+'#'+v); await pg.wait_for_timeout(250); await pg.screenshot(path=S+v+'.png',full_page=True)
    print('ERRS',errs)
asyncio.run(main())
