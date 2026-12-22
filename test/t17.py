# CR-1: add a person to payroll with KYC documents in the same form (owner only)
import asyncio, sys
sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
def ok(c, m): print(('PASS ' if c else 'FAIL ') + m)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg,errs=await start(b)
    open('/tmp/kyc-big.png','wb').write(b'\x89PNG'+b'0'*(11*1048576))
    await pg.goto(F+'#payroll'); await pg.evaluate("UI.prt='people';render()"); await pg.wait_for_timeout(200)
    await pg.click('button:has-text("+ Add person")'); await pg.wait_for_timeout(200)
    await pg.fill('#ppName','Sunita Jadhav'); await pg.fill('#ppPhone','9822011223'); await pg.select_option('#ppKind','stitching')
    await pg.select_option('#ppKycKind','Aadhaar card'); await pg.set_input_files('#modal input[type=file]','/tmp/aadhaar.pdf'); await pg.wait_for_timeout(150)
    await pg.select_option('#ppKycKind','Photo'); await pg.set_input_files('#modal input[type=file]','/tmp/kyc-big.png'); await pg.wait_for_timeout(150)
    lst=await pg.inner_text('#ppKycList'); ok('Aadhaar card' in lst and 'kyc-big' not in lst, 'file listed; over-10 MB file refused')
    await pg.screenshot(path=S+'cr1-add-person-kyc.png')
    await pg.click('#modal button.pri'); await pg.wait_for_timeout(500)
    r=await pg.evaluate("(()=>{const w=coll('workers').find(w=>w.name==='Sunita Jadhav');return w&&[w.payCycle,(w.kyc||[]).map(d=>d.kind+':'+d.name)]})()")
    print(r); ok(r and r[1]==['Aadhaar card:aadhaar.pdf'], 'person saved with KYC document')
    t=await pg.inner_text('main'); ok('Aadhaar card — aadhaar.pdf' in t, 'shown in KYC documents on Salary master')
    ok(await pg.evaluate("(async()=>{const w=coll('workers').find(w=>w.name==='Sunita Jadhav');return !!(await mediaUrl(w.kyc[0].id))})()"), 'file stored and opens')
    print('ERRS', errs[:4]); await b.close()
asyncio.run(main())
