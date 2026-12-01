# End-to-end checks for public nested routes. Run with the site served on port 4173 (npm run build && npm run preview).
# Requires: pip install playwright && python -m playwright install chromium
import asyncio, re
from playwright.async_api import async_playwright
BASE = "http://localhost:4173"
results = []
def check(name, ok, detail=""):
    results.append((name, ok, detail))
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        errors = []
        pg = await b.new_page()
        pg.on("pageerror", lambda e: errors.append(str(e)))
        await pg.goto(BASE + "/departments/it", wait_until="networkidle")
        # 1. department -> course link (nested detail from listing block)
        await pg.get_by_role("link", name="BSc (IT)").first.click()
        await pg.wait_for_url("**/programs/bsc-it", timeout=8000)
        check("dept -> course link", pg.url.endswith("/programs/bsc-it"), pg.url)
        # 2. course detail back link returns to listing
        await pg.get_by_role("link", name=re.compile("Back to courses")).click()
        await pg.wait_for_url("**/programs", timeout=8000)
        check("course back link", pg.url.endswith("/programs"), pg.url)
        # 3. BCA semester cards link to /programs/bca/<sem-id>, and syllabus links are PDFs
        await pg.goto(BASE + "/programs/bca", wait_until="networkidle")
        sem_links = await pg.locator("main a[href^='/programs/bca/sem-']").count()
        check("BCA has 5 semester cards", sem_links == 5, str(sem_links))
        syl = await pg.locator(".syllabus-list a").count()
        check("BCA syllabus links", syl == 3, str(syl))
        href = await pg.locator(".syllabus-list a").first.get_attribute("href")
        check("syllabus link is https PDF", href.startswith("https://") and href.endswith(".pdf"), href)
        # 4. footer nested links resolve (every footer link must not land on 404)
        await pg.goto(BASE + "/", wait_until="networkidle")
        footer_links = await pg.locator("footer.site-footer a[href^='/']").evaluate_all("els => [...new Set(els.map(e => e.getAttribute('href')))]")
        bad = []
        for href in footer_links:
            r = await pg.request.get(BASE + href)
            # SPA: server returns 200 for any path, so check the rendered heading instead
            await pg.goto(BASE + href, wait_until="networkidle")
            text = await pg.locator("main").inner_text()
            if "Page not found" in text: bad.append(href)
        check(f"footer links all resolve ({len(footer_links)} checked)", not bad, str(bad))
        # 5. missing detail item shows not-available state with back link
        await pg.goto(BASE + "/programs/does-not-exist", wait_until="networkidle")
        txt = await pg.locator("main").inner_text()
        check("missing course shows not-found", "Course not found" in txt)
        # 6. unknown route -> 404 page
        await pg.goto(BASE + "/no/such/page", wait_until="networkidle")
        check("unknown nested route shows 404", "Page not found" in await pg.locator("main").inner_text())
        # 7. Admin nested routes (sign-in required)
        await pg.goto(BASE + "/admin/notices", wait_until="networkidle")
        check("admin nested route redirects to login when signed out", "/admin/login" in pg.url, pg.url)
        await pg.goto(BASE + "/admin/login", wait_until="networkidle")
        check("admin login renders", await pg.locator("h1").first.inner_text() == "Admin sign in")
        # 8. Homepage blocks: carousel dot navigation moves the active slide
        await pg.goto(BASE + "/", wait_until="networkidle")
        await pg.get_by_role("button", name="Show slide 3").click()
        await pg.wait_for_timeout(300)
        active = await pg.locator(".slide.is-active h1, .slide.is-active h2").first.inner_text()
        check("carousel dot 3 shows slide 3", active == "Labs, library and free Wi-Fi", active)
        # 9. Pause button stops auto-advance
        await pg.get_by_role("button", name="Pause slides").click()
        before = await pg.locator(".slide.is-active").get_attribute("aria-label")
        await pg.wait_for_timeout(6500)
        after = await pg.locator(".slide.is-active").get_attribute("aria-label")
        check("pause stops auto-advance", before == after, f"{before} -> {after}")
        # 10. Inactive slides are inert (not keyboard reachable)
        inert_count = await pg.locator(".slide[inert]").count()
        check("inactive slides are inert", inert_count == 3, str(inert_count))
        # 11. Admissions step blocks and CTA links
        await pg.goto(BASE + "/admissions", wait_until="networkidle")
        check("admissions has 4 step blocks", await pg.locator(".step-number").count() == 4)
        await pg.get_by_role("link", name="Send an enquiry").click()
        await pg.wait_for_url("**/contact", timeout=8000)
        check("admissions CTA -> contact", pg.url.endswith("/contact"))
        # 12. Management campus blocks
        await pg.goto(BASE + "/management", wait_until="networkidle")
        check("management shows 3 campus blocks", await pg.locator("main h3").filter(has_text="Sarvodaya School").count() == 3)
        check("no uncaught runtime errors", not errors, str(errors[:2]))
        await b.close()
    for name, ok, detail in results:
        print(("PASS" if ok else "FAIL"), name, ("" if ok else detail))
    print(f"{sum(1 for _,ok,_ in results if ok)}/{len(results)} passed")
asyncio.run(main())
