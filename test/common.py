import os
import os
F='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','index.html')); S=os.path.join(os.path.dirname(os.path.abspath(__file__)),'out','')
os.makedirs(S,exist_ok=True)
async def start(b, w=1440, h=1000, pin='1111', idx=0):
    pg=await b.new_page(viewport={'width':w,'height':h}); errs=[]
    pg.on('pageerror',lambda e:errs.append('PAGEERR '+str(e)))
    pg.on('console',lambda m:errs.append('CONSOLE '+m.text) if m.type=='error' and 'fonts' not in m.text and 'ERR_' not in m.text else None)
    await pg.goto(F); await pg.wait_for_timeout(600)
    await pg.click('text=Load demo studio'); await pg.wait_for_timeout(500)
    await pg.click(f'.utile >> nth={idx}'); await pg.fill('#pin',pin); await pg.click('text=Sign in'); await pg.wait_for_timeout(900)
    await pg.evaluate("window.__pdfs=[]; openPDF=async(doc,name)=>{doc.footer('x'); const bl=doc.build(); const buf=new Uint8Array(await bl.arrayBuffer()); let s=''; for(const c of buf) s+=String.fromCharCode(c); window.__pdfs.push([name,btoa(s)]);}; void 0")
    return pg, errs
