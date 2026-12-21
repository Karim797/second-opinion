import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN'),args=['--no-sandbox'])
 for w in [360,1280]:
  p=b.new_page(viewport=dict(width=w,height=860));p.set_default_timeout(4500)
  p.goto('http://127.0.0.1:8000');p.wait_for_selector('#breakEven');p.click('#tryRisk')
  assert 'Send 8 to A and 4 to B' in p.inner_text('#choice')
  assert p.locator('#comparePlans strong').all_text_contents()==['10.80','11.00','11.60']
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  if os.getenv('PROOF') and w==1280:p.locator('#insurance').screenshot(path='Decisions.png')
  with p.expect_download() as f:p.click('#brief')
  assert 'Weighted | 8/4 | 12 | 10 | 11.60' in f.value.path().read_text()
  p.locator('#odds').press('Home')
  p.evaluate("document.querySelector('#odds').value=50;document.querySelector('#odds').dispatchEvent(new Event('input'))")
  assert 'Send 9 to A and 3 to B' in p.inner_text('#choice')
  assert p.evaluate("""async()=>{let m={};(await import('./site-actions.js')).registerActions({register:t=>m[t.name]=t});return m.plan_shift.execute().uncertainty.sensitivity.assumedPercent===50}""")
  p.fill('#batch','0');assert not p.is_visible('#trade')
  print(w,'confidence slider, agent snapshot and export passed')
