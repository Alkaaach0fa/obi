import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg=await b.new_page(viewport={"width":390,"height":844})
        await pg.goto("file:///home/claude/toga-app/www/index.html")
        await pg.evaluate("""localStorage.setItem('toga.v1', JSON.stringify({onboarded:true,uni:'Universidad de Chile',sem:3,a11y:{scale:2,font:'dyslexic',focus:true}})); location.reload()""")
        await pg.wait_for_timeout(500)
        for h in ['#/','#/codigos','#/repaso','#/comision','#/perfil','#/ajustes','#/comision/civil/c1']:
            await pg.evaluate(f"location.hash='{h}'"); await pg.wait_for_timeout(300)
            r=await pg.evaluate("""()=>{const W=document.documentElement.clientWidth;const out=[];document.querySelectorAll('main *, header *').forEach(e=>{const r=e.getBoundingClientRect(); if(r.right>W+1) out.push(e.tagName+'.'+e.className+' '+Math.round(r.right)+' '+(e.textContent||'').trim().slice(0,30))});return [document.documentElement.scrollWidth,out.slice(0,6)]}""")
            print(h,r)
        await b.close()
asyncio.run(main())
