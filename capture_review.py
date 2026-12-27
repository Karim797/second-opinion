"""Capture three real RC29 states from a running local server."""
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

out = Path(__file__).resolve().parent / "review"
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(viewport={"width": 1280, "height": 880})
    page.goto("http://127.0.0.1:8000/")
    for button, expected, file in [(None,"only 6 of 12","01-proposal"),("#so-fix","only 11 of 12","02-repair"),("#so-time","HOLDS","03-deadline")]:
        if button:
            page.locator(button).click()
        expect(page.locator("#so-v")).to_contain_text(expected)
        page.locator("#so").screenshot(path=out/(file+".png"))
        print(file, page.locator("#so-v").inner_text())
    browser.close()
