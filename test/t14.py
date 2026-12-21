import asyncio, sys
sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
async def ev(pg,js): return await pg.evaluate(js)
async def ok2(pg): await pg.wait_for_timeout(150); await pg.click('#p2f button[type=submit], #ask button.pri'); await pg.wait_for_timeout(300)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg,errs=await start(b)
    await pg.evaluate("ST().cr1Off=false;render()")  # v4 regression: removed modules switched back on (PRD 11.3)
    for v in ['masters','qc','outside','lining']:
      await pg.goto(F+'#'+v); await pg.wait_for_timeout(300); await pg.screenshot(path=S+'p_'+v+'.png',full_page=True)
      print(v, await ev(pg,"/undefined|NaN/.test(document.querySelector('main').innerText)"))
    # flow: production -> submit -> fail -> resubmit -> pass -> pack
    gid=await ev(pg,"liveG().find(g=>gPhase(g)==='production').id"); print('start', await ev(pg,f"gPhase(gar('{gid}'))"))
    await ev(pg,f"submitWork('{gid}')"); await ok2(pg); print('after submit', await ev(pg,f"gPhase(gar('{gid}'))"))
    await ev(pg,f"qcFail('{gid}')"); await pg.fill('#ask [name=reason], #ask input >> nth=0','Neckline uneven'); await ok2(pg); print('after fail', await ev(pg,f"gPhase(gar('{gid}'))"))
    await ev(pg,f"submitWork('{gid}')"); await ok2(pg); print('resubmit', await ev(pg,f"gPhase(gar('{gid}'))"))
    w0=await ev(pg,"coll('work').length")
    await ev(pg,f"qcPass('{gid}')"); await ok2(pg); print('pass', await ev(pg,f"gPhase(gar('{gid}'))"), 'work +', await ev(pg,"coll('work').length")-w0)
    await ev(pg,f"packG('{gid}')"); await ok2(pg); print('packed', await ev(pg,f"JSON.stringify([gPhase(gar('{gid}')),gar('{gid}').packing.packageNo,gar('{gid}').location])"))
    # outside: select and slip
    n=await ev(pg,"outToSend().length"); print('tosend',n)
    if n:
      svc=await ev(pg,"outToSend()[0].s.stageId"); await ev(pg,f"UI.osel=new Set(outToSend().filter(x=>x.s.stageId==='{svc}').map(x=>x.s.id));newSlip('{svc}')"); await ok2(pg); await pg.wait_for_timeout(500)
      sl=await ev(pg,"JSON.stringify((s=>[s.slipNo,s.items.length,s.items.map(i=>i.qty)])(coll('outward').slice(-1)[0]))"); print('slip',sl)
      sid=await ev(pg,"coll('outward').slice(-1)[0].id"); await ev(pg,f"receiveSlip('{sid}')"); await pg.wait_for_timeout(200)
      await ev(pg,"const q=document.querySelector('.inQ'); q.value=Math.max(1,+q.value-1)"); await ev(pg,f"saveReceive('{sid}')"); await pg.wait_for_timeout(200)
      print('after inward', await ev(pg,f"JSON.stringify(coll('outward').find(s=>s.id==='{sid}').items.map(i=>[i.qty,i.recv]))"))
    await ev(pg,"liningPDF(todayISO().slice(0,7))"); await pg.wait_for_timeout(300)
    await pg.goto(F+'#qc'); await pg.wait_for_timeout(300); await pg.screenshot(path=S+'p_qc2.png',full_page=True)
    print('ERRS',errs)
asyncio.run(main())
