# Admin nested-route checks. Run against a build where sign-in is enabled and Firebase is configured, on port 4173.
# This version targets a preview build with stubbed admin data; adjust the port and expectations for your environment.
import asyncio
from playwright.async_api import async_playwright
B = "http://localhost:4173"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(); errs=[]
        pg.on("pageerror", lambda e: errs.append(str(e)))
        out=[]
        await pg.goto(B+"/admin", wait_until="networkidle")
        out.append(("dashboard heading", await pg.locator("h1").first.inner_text()=="Dashboard"))
        await pg.get_by_role("link", name="Notices", exact=True).click(); await pg.wait_for_url("**/admin/notices")
        await pg.wait_for_selector("h1:text-is('Notices')")
        out.append(("sidebar -> list", True))
        await pg.get_by_role("link", name="Edit").first.click(); await pg.wait_for_url("**/admin/notices/n1")
        out.append(("list -> edit (nested :id)", await pg.locator("input#f-title").input_value()=="Examination timetable released"))
        await pg.get_by_role("link", name="Back to the list").click(); await pg.wait_for_url("**/admin/notices")
        await pg.get_by_role("link", name="New item").click(); await pg.wait_for_url("**/admin/notices/new")
        out.append(("new item form", await pg.locator("h1").first.inner_text()=="New notice"))
        await pg.get_by_role("button", name="Save").click()
        out.append(("empty save shows validation", await pg.locator(".field-error").first.is_visible()))
        await pg.goto(B+"/admin/documents/new", wait_until="networkidle")
        out.append(("documents editor renders file+select blocks", await pg.locator("select#f-category").count()==1 and await pg.locator("input[type=file]").count()==1))
        await pg.goto(B+"/admin/enquiries", wait_until="networkidle")
        out.append(("enquiries nested route", await pg.locator("h1").first.inner_text()=="Enquiries"))
        await pg.goto(B+"/admin/bogus", wait_until="networkidle")
        out.append(("unknown collection -> dashboard", pg.url.rstrip("/")==B+"/admin" or pg.url.endswith("/admin")))
        out.append(("no runtime errors", not errs))
        await b.close()
        for n,ok in out: print("PASS" if ok else "FAIL", n)
        print(f"{sum(o for _,o in out)}/{len(out)} passed")
asyncio.run(main())
