"""Re-captures the mock-ups in docs/modules/*/mockups from the current build (demo data).
Run: python3 build.py && python3 test/capture_mockups.py"""
import asyncio, sys, os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','docs','modules')
# (module, file, hash, js-before, fullpage)
SH=[
 ('01-dashboard','dashboard','dashboard',None,True),
 ('01-dashboard','work-area-list','dashboard',"areaList('alloc')",False),
 ('02-access','users-and-roles','users',None,True),
 ('02-access','edit-role-permissions','users',"editRole(ST().roles.find(r=>r.id==='manager').id)",False),
 ('02-access','activity-log','activity',None,False),
 ('03-customers','customer-list','customers',None,False),
 ('03-customers','customer-profile','customer-c_ayesha',None,True),
 ('03-customers','global-search','search-Ayesha',None,True),
 ('03-customers','belongings-register','belongings',None,True),
 ('04-billing','bills-list','orders',None,False),
 ('04-billing','new-blouse-bill','dashboard',"newOrder('c_ayesha','','BL')",True),
 ('04-billing','bill-page','order-@OID',None,True),
 ('04-billing','edit-charges','order-@OID',"openChargesModal(activeG(ord('@OID'))[0].id)",False),
 ('04-billing','bill-preview','order-@OID',"previewBill('@OID')",True),
 ('05-garment-file','key-details','garment-@GID',"UI.gtab='overview';render()",True),
 ('05-garment-file','fabric-and-location','garment-@GID',"UI.gtab='fabric';render()",True),
 ('05-garment-file','instructions','garment-@GID',"UI.gtab='instr';render()",True),
 ('05-garment-file','material-prep','garment-@GID',"UI.gtab='prep';render()",True),
 ('05-garment-file','measurements-compare','garment-@MGID',"UI.gtab='meas';render()",True),
 ('06-planners','delivery-planner','planners',"UI.ptab='delivery';render()",True),
 ('06-planners','blouse-allocation','planners',"UI.ptab='blouse';render()",True),
 ('06-planners','allocate-modal','planners',"UI.ptab='blouse';render();allocModal(liveG().find(g=>gPhase(g)==='allocate').id)",False),
 ('07-production','master-register','masters',None,True),
 ('07-production','qc-and-packing','qc',None,True),
 ('08-outside-work','to-send','outside',"UI.otab='send';render()",True),
 ('08-outside-work','at-vendors','outside',"UI.otab='at';render()",True),
 ('08-outside-work','vendor-registers','outside',"UI.otab='reg';render()",True),
 ('08-outside-work','lining-book','lining',None,True),
 ('09-accounts','customer-accounts','custpay',None,True),
 ('09-accounts','customer-statement','custpay-c_ayesha',None,True),
 ('09-accounts','record-split-payment','custpay',"receivePayment('c_ayesha')",False),
 ('09-accounts','weekly-wages','payroll',"UI.prt='weekly';render()",True),
 ('09-accounts','karigar-weekly-report','wagerep',None,True),
 ('09-accounts','cashbook','cashbook',None,True),
 ('10-reports','owner-report','reports',None,True),
 ('11-settings','rate-master','rates',None,True),
 ('11-settings','studio-setup','setup',None,False),
]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg,errs=await start(b,1440,900)
    oid=await pg.evaluate("coll('orders').find(o=>o.no==='BL-2015').id")
    gid=await pg.evaluate("coll('garments').find(g=>g.instrCrit&&g.instrCrit.cutting).id")
    mgid=await pg.evaluate("coll('garments').find(g=>prof(g.profileId)&&prof(g.profileId).versions.length>1).id")
    rep=lambda s:s.replace('@OID',oid).replace('@MGID',mgid).replace('@GID',gid) if s else s
    for m,f,hsh,js,full in SH:
      os.makedirs(f'{OUT}/{m}/mockups',exist_ok=True)
      await pg.evaluate("closeModal&&closeModal()")
      await pg.goto(F+'#'+rep(hsh)); await pg.wait_for_timeout(250)
      if js: await pg.evaluate(rep(js)); await pg.wait_for_timeout(350)
      await pg.evaluate("document.querySelectorAll('.toast').forEach(t=>t.remove())")
      await pg.screenshot(path=f'{OUT}/{m}/mockups/{f}.png',full_page=full)
      bad=await pg.evaluate("/undefined|NaN/.test(document.body.innerText)")
      print(m,f,'BAD' if bad else '')
    # mobile
    pm,_=await start(b,390,844)
    for m,f,hsh in [('01-dashboard','dashboard-mobile','dashboard'),('09-accounts','cashbook-mobile','cashbook'),('07-production','qc-mobile','qc')]:
      await pm.goto(F+'#'+hsh); await pm.wait_for_timeout(300); await pm.screenshot(path=f'{OUT}/{m}/mockups/{f}.png')
    print('ERRS',errs)
asyncio.run(main())
