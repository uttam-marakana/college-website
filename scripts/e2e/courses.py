# Course flow checks: grouped course list, course page, semester pages, and the student gate.
# Run with the site served on port 4173 (npm run build && npm run preview).
import asyncio, re
from playwright.async_api import async_playwright

BASE = "http://localhost:4173"
results = []
def check(name, ok, detail=""):
    results.append((name, bool(ok), detail))

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page()
        errors = []
        pg.on("pageerror", lambda e: errors.append(str(e)))

        # 1. Courses page groups by degree, Bachelor's first
        await pg.goto(BASE + "/programs", wait_until="networkidle")
        headings = await pg.locator("main h2").all_inner_texts()
        check("course groups: Bachelor's then Master's", headings[:2] == ["Bachelor's", "Master's"], str(headings))
        bachelor_cards = await pg.locator(".degree-group").nth(0).locator("h3").all_inner_texts()
        check("Bachelor's group lists BCA, BSc (IT), Botany, Chemistry, Microbiology, Zoology",
              sorted(bachelor_cards) == sorted(["BCA", "BSc (IT)", "Botany", "Chemistry", "Microbiology", "Zoology"]), str(bachelor_cards))
        master_cards = await pg.locator(".degree-group").nth(1).locator("h3").all_inner_texts()
        check("Master's group lists MSc (IT & CA)", master_cards == ["MSc (IT & CA)"], str(master_cards))

        # 2. Course page: outcomes, syllabus, semester cards linking to /programs/<course>/<sem-id>
        await pg.goto(BASE + "/programs/bca", wait_until="networkidle")
        check("course page: learning outcomes shown", await pg.locator("h2:text-is('What you will learn')").count() == 1)
        sem_links = await pg.locator("main a[href^='/programs/bca/sem-']").evaluate_all("els => els.map(e => e.getAttribute('href'))")
        check("course page: 5 semester cards with sem ids in the URL",
              sem_links == [f"/programs/bca/sem-{i}" for i in range(1, 6)], str(sem_links))

        # 3. Semester page shows public content and languages
        await pg.get_by_role("link", name=re.compile("Semester 3")).first.click()
        await pg.wait_for_url("**/programs/bca/sem-3", timeout=8000)
        check("semester page URL uses the sem id", pg.url.endswith("/programs/bca/sem-3"), pg.url)
        h1 = await pg.locator("h1").inner_text()
        check("semester page heading", h1 == "Semester 3", h1)
        chips = await pg.locator(".chip").all_inner_texts()
        check("languages shown for semester 3", "C++" in chips and "SQL" in chips, str(chips))
        check("subjects shown", await pg.locator("h2:text-is('Subjects')").count() == 1)

        # 4. Signed out: study material is gated behind student sign-in
        gate = await pg.locator(".study-material .cta").count()
        check("signed out: sign-in gate shown", gate == 1)
        check("signed out: no study files rendered", await pg.locator(".resource-group").count() == 0)
        link = await pg.locator(".study-material a[href='/login']").count()
        check("gate links to /login", link == 1)

        # 5. Every course's semester pages load (nested routes)
        for course, sems in [("bca", 5)]:
            for n in range(1, sems + 1):
                await pg.goto(f"{BASE}/programs/{course}/sem-{n}", wait_until="networkidle")
                text = await pg.locator("main").inner_text()
                check(f"{course} sem-{n} page loads", f"Semester {n}" in text and "Page not found" not in text)

        # 6. Unknown semester and course show not-found states
        await pg.goto(BASE + "/programs/bca/sem-99", wait_until="networkidle")
        check("unknown semester shows not-found", "Semester not found" in await pg.locator("main").inner_text())
        await pg.goto(BASE + "/programs/nope/sem-1", wait_until="networkidle")
        check("unknown course shows not-found", "Semester not found" in await pg.locator("main").inner_text())

        # 7. Courses without semester data show the coming-soon state, not an error
        await pg.goto(BASE + "/programs/bsc-it", wait_until="networkidle")
        check("course without semesters shows coming-soon", "Semesters coming soon" in await pg.locator("main").inner_text())

        # 8. Student sign-in page renders
        await pg.goto(BASE + "/login", wait_until="networkidle")
        check("student login renders", await pg.locator("h1").first.inner_text() == "Student sign in")

        check("no runtime errors", not errors, str(errors[:2]))
        await b.close()
    for name, ok, detail in results:
        print("PASS" if ok else "FAIL", name, "" if ok else detail)
    print(f"{sum(1 for _,ok,_ in results if ok)}/{len(results)} passed")

asyncio.run(main())
