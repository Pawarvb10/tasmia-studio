import asyncio, sys, re
sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg,errs=await start(b)
    await pg.goto(F+'#dashboard'); await pg.wait_for_timeout(500); await pg.screenshot(path=S+'dash.png',full_page=True)
    tiles=await pg.evaluate("[...document.querySelectorAll('.dtile')].map((t,i)=>[i,t.querySelector('.n').firstChild.textContent.trim(),t.querySelector('.a').firstChild.textContent])")
    for i,n,name in tiles:
      await pg.click(f'.dtile >> nth={i}'); await pg.wait_for_timeout(150)
      rows=await pg.evaluate("[...document.querySelectorAll('#mbox tbody tr')].filter(r=>!r.querySelector('.empty')).length")
      print(name,n,rows,'OK' if int(n)==rows else 'MISMATCH'); await pg.evaluate('closeModal()')
    for i in range(await pg.evaluate("document.querySelectorAll('.ali').length")):
      t=await pg.evaluate(f"document.querySelectorAll('.ali')[{i}].querySelector('b').textContent"); print('attn',t)
    await pg.goto(F+'#planners'); await pg.wait_for_timeout(400); await pg.screenshot(path=S+'plan.png',full_page=True)
    await pg.evaluate("UI.ptab='blouse';render()"); await pg.wait_for_timeout(300); await pg.screenshot(path=S+'plan_bl.png',full_page=True)
    print('alloc cards', await pg.evaluate("document.querySelectorAll('.pcard').length"))
    await pg.click('.pchk input >> nth=0'); await pg.click('.pchk input >> nth=1'); await pg.wait_for_timeout(200)
    await pg.click('text=Allocate to master'); await pg.wait_for_timeout(300)
    print('after bulk unalloc', await pg.evaluate("liveG().filter(g=>gPhase(g)==='allocate').length"))
    await pg.evaluate("plannerPDF()"); await pg.wait_for_timeout(500)
    print('pdfs', await pg.evaluate("window.__pdfs.map(p=>p[0])"))
    print('ERRS',errs)
asyncio.run(main())
