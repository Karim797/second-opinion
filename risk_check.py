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
  p.click('#math16 summary')
  assert p.locator('#work16 p').first.evaluate('e=>getComputedStyle(e).color')=='rgb(37, 88, 91)'
  def check_math():
   assert [s.split(' · ')[1] for s in p.locator('#work16 h3').all_text_contents()]==p.locator('#outcomes b').all_inner_texts()
  check_math()
  p.click('#rightRisk')
  check_math()
  if os.getenv('CAPTURE_RC16'):p.locator('#math16').screenshot(path='Spotlight-'+str(w)+'.png')
  assert p.locator('#outcomes b').all_inner_texts()==['6 / 12 on time','11 / 12 on time']
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  assert p.evaluate("""async()=>{let tools={};(await import('./site-actions.js')).registerActions({register:a=>tools[a.name]=a});return tools.plan_shift.execute().uncertainty.gain===5}""")
  assert 'Add 2 min' in p.inner_text('#minimum')
  assert '23 min' in p.inner_text('#buffer')
  p.click('#adopt')
  assert p.input_value('#deadline')=='47'
  assert p.locator('#outcomes b').all_inner_texts()[1]=='12 / 12 on time'
  check_math()
  p.fill('#batch','0');assert p.is_hidden('#math16');assert p.is_disabled('#leftRisk')
  print('Robust split and agent result',w,'pass')
