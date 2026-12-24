"""Optional browser smoke test against the seeded, built demo server on port 5000.
Install Python Playwright and Chromium separately; run from the project root after
npm run build and npm run demo -w server. Do not run against a production database.
"""
from playwright.sync_api import sync_playwright, expect
import os
base = os.environ.get("SHIPSIGNAL_DEMO_URL", "http://127.0.0.1:5000")
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width":1440,"height":1050}, device_scale_factor=1)
    errors=[]
    page.set_default_timeout(7000)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(base, wait_until="networkidle")
    expect(page.get_by_role("heading", name="Release readiness")).to_be_visible()
    expect(page.get_by_role("heading", name="Payment gateway upgrade")).to_be_visible()
    expect(page.get_by_text("50%", exact=True).first).to_be_visible()
    page.get_by_role("button",name="New release",exact=True).last.click()
    expect(page.get_by_role("dialog")).to_be_visible()
    page.get_by_label("Release name").fill("Browser smoke test")
    page.locator("input[name=service]").fill("smoke-api")
    page.locator("input[name=owner]").fill("Naina")
    page.get_by_role("button",name="Create release").click()
    expect(page.get_by_role("heading",name="Browser smoke test")).to_be_visible()
    assert page.get_by_text("Deployment blocked",exact=True).is_visible()
    page.get_by_role("checkbox",name="CI pipeline passes").click()
    expect(page.get_by_text("1 of 5 completed")).to_be_visible()
    for checkbox in page.locator(".checklist input[type=checkbox]").all():
        if not checkbox.is_checked(): checkbox.click()
        expect(checkbox).to_be_checked()
    expect(page.get_by_text("5 of 5 completed")).to_be_visible()
    expect(page.get_by_text("No open blockers")).to_be_visible()
    page.get_by_role("button",name="Add item").click()
    page.get_by_label("Checklist item").fill("Review canary metrics")
    page.get_by_label("Blocking",exact=True).check()
    page.get_by_role("button",name="Add",exact=True).click()
    expect(page.get_by_text("Deployment blocked",exact=True)).to_be_visible()
    page.get_by_role("checkbox",name="Review canary metrics").click()
    expect(page.get_by_text("6 of 6 completed")).to_be_visible()
    page.get_by_role("button",name="Edit release").click()
    page.get_by_label("Release name").fill("Browser smoke test edited")
    page.get_by_role("button",name="Save changes").click()
    expect(page.get_by_role("heading",name="Browser smoke test edited")).to_be_visible()
    page.get_by_role("textbox",name="Search releases").fill("smoke-api")
    expect(page.get_by_text("1 release",exact=True)).to_be_visible()
    page.on("dialog",lambda dialog: dialog.accept())
    page.get_by_role("button",name="Delete",exact=True).click()
    expect(page.get_by_text("No matching releases")).to_be_visible()
    assert not errors, errors
    print("PASS: desktop create, checklist, filter, edit and delete")
    page.set_viewport_size({"width":390,"height":844})
    mobile=page
    mobile.goto(base,wait_until="networkidle")
    expect(mobile.get_by_role("heading",name="Release readiness")).to_be_visible()
    assert mobile.evaluate("document.documentElement.scrollWidth <= window.innerWidth"), "Horizontal overflow"
    browser.close()
print("PASS: desktop smoke workflow and mobile overflow check")
