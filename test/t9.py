import asyncio, sys
sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg,errs=await start(b)
    await pg.goto(F+'#users'); await pg.wait_for_timeout(500); await pg.screenshot(path=S+'users.png',full_page=True)
    await pg.click('text=+ New role'); await pg.wait_for_timeout(300)
    await pg.fill('#rName','Front desk'); await pg.check('[data-mod="orders"]'); await pg.check('[data-mod="customers"]')
    await pg.screenshot(path=S+'role.png'); await pg.click('#mbox button.pri'); await pg.wait_for_timeout(300)
    print('roles', await pg.evaluate("ST().roles.map(r=>r.name+':'+r.perms.length)"))
    # new user + duplicate
    await pg.click('text=+ New user'); await pg.wait_for_timeout(300)
    await pg.fill('#p2f [name=name]','Sana Khan'); await pg.fill('#p2f [name=mobile]','98200 55555'); await pg.fill('#p2f [name=dob]','1998-01-01')
    rid=await pg.evaluate("ST().roles.find(r=>r.name==='Front desk').id"); await pg.select_option('#p2f [name=role]',rid); await pg.click('#p2f button[type=submit]'); await pg.wait_for_timeout(300)
    await pg.click('text=+ New user'); await pg.wait_for_timeout(300)
    await pg.fill('#p2f [name=name]','sana  khan'); await pg.fill('#p2f [name=mobile]','+91 9820055555'); await pg.fill('#p2f [name=dob]','1998-01-01'); await pg.click('#p2f button[type=submit]'); await pg.wait_for_timeout(300)
    print('toast', await pg.evaluate("[...document.querySelectorAll('#toasts > *')].map(t=>t.textContent).slice(-1)"))
    await pg.evaluate("closeModal()")
    print('users', await pg.evaluate("ST().users.map(u=>u.name+'/'+u.role)"))
    # login as Sana -> menus limited
    await pg.evaluate("save(); logout()"); await pg.wait_for_timeout(500)
    await pg.click('.utile >> text=Sana'); await pg.fill('#pin', await pg.evaluate("ST().users.find(u=>u.name==='Sana Khan').pin")); await pg.click('text=Sign in'); await pg.wait_for_timeout(800)
    print('sana nav', await pg.evaluate("[...document.querySelectorAll('#nav a.mod span')].map(s=>s.textContent)"))
    await pg.screenshot(path=S+'sana.png')
    print('ERRS',errs)
asyncio.run(main())
