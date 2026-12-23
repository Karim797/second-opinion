import os
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROME_BIN'),args=['--no-sandbox'])
 for width,height in [(360,600),(768,900),(1366,900)]:
  p=b.new_page(viewport=dict(width=width,height=height))
  p.goto('http://127.0.0.1:8000/')
  p.click('#runShared26')
  assert '12/12 → joint-delay guarantee 11/12' in p.inner_text('#sharedVerdict26')
  assert '25 full-budget distributions' in p.inner_text('#sharedProof26')
  assert 'Add 1 min' in p.inner_text('#sharedRepair26')
  assert p.input_value('#sharedSlider26')=='1'
  assert 'Delay A 1 min · Delay B 23 min' in p.inner_text('#sharedSplit26')
  p.evaluate("document.querySelector('#sharedSlider26').value=0;document.querySelector('#sharedSlider26').dispatchEvent(new Event('input'))")
  assert '12/12 on time' in p.inner_text('#sharedBars26')
  r=p.evaluate("""async()=>{const t={};(await import('./site-actions.js')).registerActions({register:a=>t[a.name]=a});return t.plan_shift.execute().sharedDelayReview}""")
  assert r['verified'] and r['best']['floor']==11 and r['target']==31
  assert r['fixedDeadline']['accepted']==11 and r['fixedDeadline']['overflow']==1
  assert r['exposure']['missed']==16 and r['exposure']['total']==25
  assert p.locator('#bins28 button').count()==25
  p.locator('#bins28 button').first.click()
  assert p.input_value('#sharedSlider26')=='0'
  p.click('#next28');assert p.input_value('#sharedSlider26')=='1'
  p.click('#preview27')
  assert 'Confirmed 11/11 within 30 min' in p.inner_text('#receipt27')
  assert p.input_value('#batch')=='12' and p.input_value('#deadline')=='30'
  p.click('#adoptShared26')
  assert p.is_hidden('#receipt27') and p.is_hidden('#preview27')
  assert p.input_value('#deadline')=='31'
  assert p.is_hidden('#next28') and '0 of 25' in p.inner_text('#summary28')
  assert 'joint-delay guarantee 12/12' in p.inner_text('#sharedVerdict26')
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  p.fill('#deadline','32');assert p.is_hidden('#shared26')
  print(width,'shared incident falsification, action and repair passed')
  p.close()
