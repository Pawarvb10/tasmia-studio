# CR-1 (22-12-2026): every screen renders; job card → bill TD → update → QC → delivered; wages; measurements
import asyncio, sys
sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg,errs=await start(b)
    print('nav', await pg.evaluate("[...document.querySelectorAll('#nav a.mod span')].map(x=>x.textContent).join(' | ')"))
    views=await pg.evaluate("Object.keys(VIEWS)")
    for vname in views:
      if vname in ('order','garment','customer','custpay','meas2'): continue
      await pg.goto(F+'#'+vname); await pg.wait_for_timeout(120)
      bad=await pg.evaluate("/undefined|NaN|\\[object|Something went wrong/.test(document.querySelector('main')?.innerText||'')")
      if bad: print('BAD', vname, await pg.evaluate("document.querySelector('main').innerText.slice(0,400)"))
    print('views ok', len(views))
    print('ERRS', errs[:5])
    await b.close()
asyncio.run(main())
