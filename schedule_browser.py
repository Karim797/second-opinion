import os
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROME_BIN'),args=['--no-sandbox'])
 for width,height in [(360,600),(768,900),(1366,900)]:
  p=b.new_page(viewport=dict(width=width,height=height))
  p.goto('http://127.0.0.1:8000/')
  p.click('#run20');p.click('#check21')
  assert 'Verified · 12 / 12' in p.inner_text('#verdict21')
  assert p.locator('#schedule25 section').count()==2
  assert p.locator('#schedule25 section').first.evaluate('e=>getComputedStyle(e).display')=='block'
  assert 'Recommended split A 9 / B 3' in p.inner_text('#schedule25')
  assert '12 on time / 0 late' in p.inner_text('#schedule25 [data-delayed="A"]')
  assert '12 on time / 0 late' in p.inner_text('#schedule25 [data-delayed="B"]')
  report=lambda: p.evaluate("""async()=>{const tools={};(await import('./site-actions.js')).registerActions({register:a=>tools[a.name]=a});return tools.plan_shift.execute().scheduleReview}""")
  assert report()['arrival']==42
  p.click('#over20')
  assert p.is_hidden('#schedule25')
  p.click('#check21')
  assert 'Verified · 11 / 12' in p.inner_text('#verdict21')
  late=p.inner_text('#schedule25 [data-delayed="B"]')
  assert '11 on time / 1 late' in late and 'First late retained call at 46 min (+1 min)' in late
  assert report()['branches'][1]['late']==1
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  p.click('#edge20');assert p.is_hidden('#schedule25')
  p.click('#check21');assert '12 on time / 0 late' in p.inner_text('#schedule25 [data-delayed="B"]')
  print(width,'verified schedule and read-only action passed')
  p.close()
