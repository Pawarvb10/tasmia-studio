import asyncio, sys
sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg,errs=await start(b)
    gid=await pg.evaluate("coll('garments').find(g=>g.instrCrit&&g.instrCrit.cutting).id")
    pgid=await pg.evaluate("coll('garments').find(g=>prof(g.profileId)&&prof(g.profileId).versions.length>1)?.id")
    for t in ['overview','fabric','instr','prep','meas']:
      await pg.goto(F+'#garment-'+(pgid if t=='meas' else gid)); await pg.wait_for_timeout(200); await pg.evaluate(f"UI.gtab='{t}';render()"); await pg.wait_for_timeout(200)
      await pg.screenshot(path=S+'gf_'+t+'.png',full_page=True)
    await pg.evaluate(f"jobCardPDF('{gid}')"); await pg.evaluate(f"bundleLabelsPDF(['{gid}'])"); await pg.evaluate("blankFormPDF('t_blouse')"); await pg.wait_for_timeout(800)
    pdfs=await pg.evaluate("window.__pdfs")
    import base64
    for n,d in pdfs: open(S+n,'wb').write(base64.b64decode(d)); print(n)
    print('ERRS',errs)
asyncio.run(main())
