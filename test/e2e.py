import asyncio, json, sys
from playwright.async_api import async_playwright

URL = "file:///home/claude/toga-app/www/index.html"
AXE = open("/home/claude/toga-app/node_modules/axe-core/axe.min.js").read()
errors, axe_report = [], {}

async def axe(pg, name):
    await pg.add_script_tag(content=AXE)
    r = await pg.evaluate("""async () => { const r = await axe.run(document, {runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']}}); return r.violations.map(v => ({id:v.id, impact:v.impact, n:v.nodes.length, help:v.help, t:v.nodes.slice(0,3).map(n=>n.target.join(' ')+' :: '+(n.failureSummary||'').slice(0,160))})) }""")
    axe_report[name] = r

async def shot(pg, name):
    await pg.screenshot(path=f"/home/claude/toga-app/test/shots/{name}.png")

async def answer_current(pg):
    """Answer the current question correctly using app data."""
    info = await pg.evaluate("""() => { const t=document.querySelector('.pill').textContent; return t }""")
    # read exercise via exposed state: find by DOM
    kind = await pg.evaluate("""() => document.querySelector('#fillbox')?'fill':document.querySelector('#tfg')?'tf':document.querySelector('#mcg')?'mc':document.querySelector('#ol')?'order':'classify'""")
    return kind

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        ctx = await b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2)
        pg = await ctx.new_page()
        pg.on("pageerror", lambda e: errors.append("pageerror: " + str(e)))
        pg.on("console", lambda m: errors.append("console: " + m.text) if m.type == "error" else None)
        await pg.goto(URL); await pg.wait_for_timeout(300)
        await shot(pg, "01-bienvenida"); await axe(pg, "bienvenida")
        await pg.click("text=Continuar"); await pg.wait_for_timeout(200)
        await pg.select_option("#ob-uni", "Universidad de Chile")
        await pg.click("label:has-text('2º año')")
        await shot(pg, "02-onboarding"); await axe(pg, "onboarding")
        await pg.click("button:has-text('Empezar')"); await pg.wait_for_timeout(300)
        await shot(pg, "03-ruta"); await axe(pg, "ruta")

        # Lección de Acto jurídico I: responder todo usando datos
        await pg.click("[data-start='u-aj1'].unit"); await pg.wait_for_timeout(300)
        first = True
        for step in range(20):
            if await pg.locator("#fin").count():
                break
            kind = await answer_current(pg)
            # obtain correct answer from data by matching visible text
            sol = await pg.evaluate("""(kind) => {
              const D=window.TOGA_DATA; const all=D.YEARS.flatMap(y=>y.units.flatMap(u=>u.ex));
              const h1=document.querySelector('main h1').textContent.replace(/[“”]/g,'');
              let e=all.find(x=>(x.prompt===h1)||(x.statement===h1)||(x.q===h1));
              return e; }""", kind)
            if kind == "fill":
                import re
                for ans in re.findall(r"\[\[(.+?)\]\]", sol["text"]):
                    await pg.click(f".chip:text-is('{ans}')")
                if first: await shot(pg, "04-fill"); await axe(pg, "fill"); first=False
            elif kind == "tf":
                await pg.click(f"#tfg [data-tf='{1 if sol['answer'] else 0}']")
                await pg.click(f"#fg [data-f='{sol['fundOk']}']")
                await shot(pg, "05-tf"); await axe(pg, "tf")
            elif kind == "mc":
                await pg.click(f"#mcg [data-o='{sol['correct']}']")
            elif kind == "classify":
                for k, it in enumerate(sol["items"]):
                    await pg.click(f"[data-lab='{k}-{it['c']}']")
                await shot(pg, "06-classify"); await axe(pg, "classify")
            if await pg.get_attribute("#check","aria-disabled") == "true":
                print("STUCK1", kind, json.dumps(sol, ensure_ascii=False)[:300]); print(await pg.inner_text("main")); await shot(pg,"stuck1"); return
            await pg.click("#check"); await pg.wait_for_timeout(150)
            if step == 0: await shot(pg, "07-feedback"); await axe(pg, "feedback")
            await pg.click("#check"); await pg.wait_for_timeout(150)
        await shot(pg, "08-fin"); await axe(pg, "fin")
        res = await pg.inner_text("main")
        print("FIN:", res.replace("\n", " | ")[:200])
        await pg.click("#fin"); await pg.wait_for_timeout(200)

        # Lección de procesal con orden (wrong answer path)
        await pg.click("[data-start='u-proc'].unit"); await pg.wait_for_timeout(300)
        for step in range(10):
            if await pg.locator("#fin").count(): break
            kind = await answer_current(pg)
            if kind == "order":
                await shot(pg, "09-order"); await axe(pg, "order")
                await pg.click("#ol [data-dn='0']")
                await pg.click("#check"); await pg.wait_for_timeout(150)
                await shot(pg, "10-order-wrong")
                await pg.click("#check"); continue
            # answer first option / any
            if kind == "fill":
                n = await pg.locator(".blank").count()
                chips = pg.locator(".chip")
                for i in range(n): await chips.nth(i).click()
            elif kind == "tf":
                await pg.click("#tfg [data-tf='1']"); await pg.click("#fg [data-f='0']")
            elif kind == "mc":
                await pg.click("#mcg [data-o='0']")
            elif kind == "classify":
                nf = await pg.locator("fieldset").count()
                for i in range(nf): await pg.locator("fieldset").nth(i).locator("label").first.click()
            dis = await pg.get_attribute("#check","aria-disabled")
            if dis == "true":
                print("STUCK kind", kind, await pg.inner_text("main")); await shot(pg,"stuck"); break
            await pg.click("#check"); await pg.wait_for_timeout(120); await pg.click("#check"); await pg.wait_for_timeout(120)
        if await pg.locator("#fin").count(): await pg.click("#fin"); await pg.wait_for_timeout(200)

        # Lección con plazos (calendario)
        await pg.evaluate("location.hash='#/'"); await pg.wait_for_timeout(200)
        await pg.click("[data-start='u-cpp'].unit"); await pg.wait_for_timeout(300)
        for step in range(6):
            if await pg.locator("#fin").count(): break
            kind = await answer_current(pg)
            if kind == "mc":
                await pg.click("#mcg [data-o='0']")
            elif kind == "fill":
                for ans in ["culpable", "firme"]: await pg.click(f".chip:text-is('{ans}')")
            await pg.click("#check"); await pg.wait_for_timeout(150)
            if await pg.locator(".cal").count(): await shot(pg, "11-plazo")
            await pg.click("#check"); await pg.wait_for_timeout(150)
        if await pg.locator("#fin").count(): await pg.click("#fin")

        # Códigos
        await pg.evaluate("location.hash='#/codigos'"); await pg.wait_for_timeout(300)
        await pg.fill("#q", "nulidad"); await pg.wait_for_timeout(200)
        await shot(pg, "12-codigos"); await axe(pg, "codigos")
        # Repaso
        await pg.evaluate("location.hash='#/repaso'"); await pg.wait_for_timeout(300)
        await shot(pg, "13-repaso"); await axe(pg, "repaso")
        # Comisión
        await pg.evaluate("location.hash='#/comision'"); await pg.wait_for_timeout(300)
        await shot(pg, "14-comision"); await axe(pg, "comision")
        await pg.evaluate("location.hash='#/comision/civil/c1'"); await pg.wait_for_timeout(1300)
        await shot(pg, "15-comision-q"); await axe(pg, "comision-q")
        await pg.click("#done"); await pg.wait_for_timeout(200)
        cbs = pg.locator("[data-pt]")
        for i in range(3): await cbs.nth(i).check()
        await pg.click("#calc"); await pg.wait_for_timeout(200)
        await shot(pg, "16-rubrica"); await axe(pg, "rubrica")
        print("RUBRICA:", (await pg.inner_text("#res")).replace("\n", " | ")[:160])
        # Perfil
        await pg.evaluate("location.hash='#/perfil'"); await pg.wait_for_timeout(300)
        await pg.fill("#exn", "Solemne Civil II"); await pg.fill("#exd", "2027-04-15")
        await pg.click("#exf button[type=submit]"); await pg.wait_for_timeout(200)
        await shot(pg, "17-perfil"); await axe(pg, "perfil")
        # Ajustes y temas
        await pg.evaluate("location.hash='#/ajustes'"); await pg.wait_for_timeout(300)
        await shot(pg, "18-ajustes"); await axe(pg, "ajustes")
        for theme in ["dark", "contrast"]:
            await pg.click(f"label:has(input[name=theme][value={theme}])"); await pg.wait_for_timeout(150)
            await pg.evaluate("location.hash='#/'"); await pg.wait_for_timeout(300)
            await shot(pg, f"19-ruta-{theme}"); await axe(pg, f"ruta-{theme}")
            await pg.click("[data-start='u-ley'].unit"); await pg.wait_for_timeout(300)
            await shot(pg, f"20-q-{theme}"); await axe(pg, f"q-{theme}")
            await pg.evaluate("location.hash='#/ajustes'"); await pg.wait_for_timeout(300)
        # texto 200% + dislexia + enfoque
        await pg.click("label:has(input[name=theme][value=light])")
        await pg.evaluate("document.querySelector('#scale').value=2; document.querySelector('#scale').dispatchEvent(new Event('input'))")
        await pg.click("label:has(input[name=font][value=dyslexic])")
        await pg.check("#focus"); await pg.wait_for_timeout(200)
        await pg.evaluate("location.hash='#/'"); await pg.wait_for_timeout(300)
        await shot(pg, "21-ruta-200-dislexia-enfoque")
        sw = await pg.evaluate("document.documentElement.scrollWidth")
        print("scrollWidth at 200%:", sw)
        await pg.click("[data-start='u-aj2'].unit"); await pg.wait_for_timeout(300)
        await shot(pg, "22-q-200-enfoque"); await axe(pg, "q-200")
        sw = await pg.evaluate("document.documentElement.scrollWidth")
        print("scrollWidth lesson 200%:", sw)
        # Keyboard: Tab order from start of lesson
        await pg.keyboard.press("Tab"); fe = await pg.evaluate("document.activeElement.outerHTML.slice(0,90)")
        print("first tab:", fe)
        await b.close()

asyncio.run(main())
print("\nERRORS:", json.dumps(errors, ensure_ascii=False, indent=1))
print("\nAXE:")
for k, v in axe_report.items():
    if v:
        print(" ", k)
        for x in v: print("    -", x["impact"], x["id"], x["n"], x["help"], "\n       ", x["t"][:2])
print("views audited:", len(axe_report), "with issues:", sum(1 for v in axe_report.values() if v))
