import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg=await b.new_page(viewport={"width":320,"height":700})
        await pg.goto("file:///home/claude/toga-app/www/index.html")
        await pg.evaluate("""localStorage.setItem('toga.v1', JSON.stringify({onboarded:true,uni:'Universidad de Chile',sem:3,a11y:{scale:2,font:'dyslexic',spacing:'wide',lessonLen:8,noHearts:true}})); location.reload()""")
        await pg.wait_for_timeout(500)
        units=await pg.evaluate("window.TOGA_DATA.YEARS.flatMap(y=>y.units.map(u=>u.id))")
        bad=0
        for u in units:
            await pg.evaluate("location.hash='#/'"); await pg.wait_for_timeout(150)
            await pg.click(f"[data-start='{u}'].unit"); await pg.wait_for_timeout(200)
            for i in range(8):
                r=await pg.evaluate("""()=>{const W=document.documentElement.clientWidth;const o=[];document.querySelectorAll('main *').forEach(e=>{const r=e.getBoundingClientRect(); if(r.right>W+1) o.push(e.tagName+'.'+e.className+' '+(e.textContent||'').trim().slice(0,25))});return [document.documentElement.scrollWidth,o.slice(0,3), document.querySelector('.pill')?.textContent]}""")
                if r[0]>W if (W:=320) else False: bad+=1; print(u,i,r)
                # answer anything to advance
                await pg.evaluate("""()=>{const q=s=>document.querySelector(s);if(q('#fillbox')){document.querySelectorAll('.chip').forEach((c,k)=>{if(k<document.querySelectorAll('.blank').length)c.click()})}
                 if(q('#tfg')){q('#tfg [data-tf]').click();q('#fg [data-f]').click()} if(q('#mcg')) q('#mcg [data-o]').click();
                 document.querySelectorAll('fieldset').forEach(f=>f.querySelector('input')?.click()); q('#check').click()}""")
                await pg.wait_for_timeout(80)
                r=await pg.evaluate("document.documentElement.scrollWidth")
                if r>320: bad+=1; print(u,i,'feedback overflow',r); await pg.screenshot(path=f'test/shots/ov-{u}-{i}.png')
                if await pg.locator('#fin').count(): break
                await pg.evaluate("document.querySelector('#check').click()"); await pg.wait_for_timeout(80)
                if await pg.locator('#fin').count(): break
        print('overflows:',bad)
        await b.close()
asyncio.run(main())
