# Accessibility scan (axe-core) of every public page at desktop and phone widths. Run with the site on port 4173.
# Requires: npm install (axe-core is a dev dependency) and pip install playwright.
import asyncio, json
from playwright.async_api import async_playwright
ROUTES=["/","/about","/management","/admissions","/contact","/programs","/programs/bca","/programs/bca/sem-1","/departments/it","/notices","/news","/events","/gallery","/library","/placements","/iqac","/students","/disclosure","/accreditation","/policies","/rti","/anti-ragging","/grievance","/icc","/research","/alumni","/careers","/login","/register","/forgot-password","/privacy","/terms","/no-such"]
AXE=open('/home/claude/sarvodaya-college-website/node_modules/axe-core/axe.min.js').read()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); summary={}
        for w,h in [(1280,800),(390,844)]:
            pg=await b.new_page(viewport={"width":w,"height":h})
            for r in ROUTES:
                await pg.goto("http://localhost:4173"+r, wait_until="networkidle")
                await pg.add_script_tag(content=AXE)
                res=await pg.evaluate("async()=>{const r=await axe.run(document,{resultTypes:['violations']});return r.violations.map(v=>({id:v.id,impact:v.impact,n:v.nodes.length,help:v.help}))}")
                for v in res:
                    key=(v['id'],v['impact'],v['help'])
                    summary.setdefault(key,[]).append(f"{w}:{r}")
            await pg.close()
        await b.close()
        for (id_,imp,help_),where in sorted(summary.items(), key=lambda x: str(x[0][1])):
            print(f"[{imp}] {id_}: {help_} — {len(where)} page views, e.g. {where[:3]}")
        print("total distinct issues:", len(summary))
asyncio.run(main())
