from playwright.sync_api import sync_playwright
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN'),args=['--no-sandbox'])
 for w in [360,1280]:
  p=b.new_page(viewport={'width':w,'height':830})
  p.set_default_timeout(4500)
  p.goto('http://127.0.0.1:8000/')
  p.wait_for_selector('#breakEven')
  p.click('#tryRisk')
  assert p.locator('#outcomes b').all_inner_texts()==['12 / 12 on time','11 / 12 on time']
  p.click('#rightRisk')
  assert p.locator('#outcomes b').all_inner_texts()==['6 / 12 on time','11 / 12 on time']
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  assert p.evaluate("""async()=>{let tools={};(await import('./site-actions.js')).registerActions({register:a=>tools[a.name]=a});return tools.plan_shift.execute().uncertainty.gain===5}""")
  assert 'Add 2 min' in p.inner_text('#minimum')
  assert '23 min' in p.inner_text('#buffer')
  p.click('#adopt')
  assert p.input_value('#deadline')=='47'
  assert p.locator('#outcomes b').all_inner_texts()[1]=='12 / 12 on time'
  p.fill('#batch','0');assert p.is_disabled('#leftRisk')
  print('Robust split and agent result',w,'pass')
