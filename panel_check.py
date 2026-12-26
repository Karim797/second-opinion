from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch()
    for w in (360,768,1366):
        g=b.new_page(viewport={'width':w,'height':800});err=[];g.on('pageerror',lambda e:err.append(str(e)));g.goto('http://127.0.0.1:8000/')
        v=g.locator('#so-v');v.filter(has_text='only 6 of 12').wait_for()
        g.click('#so-fix');assert 'only 11 of 12' in v.inner_text()
        g.click('#so-time');assert v.inner_text().startswith('HOLDS')
        g.click('#so-edit summary');g.fill('#so-f [name=so_calls]','0');assert v.inner_text().startswith('No verdict')
        assert g.evaluate('document.documentElement.scrollWidth')<=w and not err,(w,err)
        print(w,'proof panel passed');b.close() if w==1366 else g.close()
