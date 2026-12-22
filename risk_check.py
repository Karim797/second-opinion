from playwright.sync_api import sync_playwright
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN'),args=['--no-sandbox'])
 for w in [360,1280]:
  p=b.new_page(viewport={'width':w,'height':830})
  p.set_default_timeout(4500)
  p.goto('http://127.0.0.1:8000/')
  p.wait_for_selector('#breakEven')
  p.click('#run20')
  assert p.input_value('#lag20')=='42'
  assert '12 of 12' in p.inner_text('#story20')
  p.click('#check21')
  assert 'Verified · 12 / 12' in p.inner_text('#verdict21')
  assert 'minute 42 → 12 on time, minute 43 → 11' in p.inner_text('#counts21')
  assert '74 branch' in p.inner_text('#counts21')
  p.fill('#split21','0')
  assert 'below best' in p.inner_text('#compare21')
  assert 'reassign 9 from B to A' in p.inner_text('#compare21')
  assert p.evaluate("""async()=>{let tools={};(await import('./site-actions.js')).registerActions({register:a=>tools[a.name]=a});let v=tools.plan_shift.execute().startingReview;return v.verified&&v.gain===9&&v.targetA===9&&v.startA===0}""")
  p.fill('#split21','12')
  assert 'reassign 3 from A to B' in p.inner_text('#compare21')
  p.fill('#split21','0')
  with p.expect_download() as exp:p.click('#file21')
  import csv
  audit=list(csv.DictReader(exp.value.path().read_text().splitlines()))
  assert len(audit)==13 and [r['start_a'] for r in audit if r['optimal']=='1']==['9']
  if os.getenv('CAPTURE_RC21'):p.locator('#audit21').screenshot(path='Edge-'+str(w)+'.png',style='header{visibility:hidden}')
  p.click('#over20')
  assert p.is_hidden('#proof21')
  assert 'Recover 1 min' in p.inner_text('#story20')
  p.fill('#lag20','30')
  assert '12 min of slack' in p.inner_text('#story20')
  p.click('#edge20')
  assert 'At the limit' in p.inner_text('#story20')
  p.click('#over20')
  assert '11 of 12' in p.inner_text('#story20')
  assert p.evaluate("""async()=>{let tools={};(await import('./site-actions.js')).registerActions({register:a=>tools[a.name]=a});let r=tools.plan_shift.execute().handoff;return r.latest===42&&r.minutes===43&&r.floor===11}""")
  if os.getenv('CAPTURE_RC20'):p.locator('#handoff20').screenshot(path='Demo20-'+str(w)+'.png',style='header{visibility:hidden}')
  p.click('#tryRisk')
  assert p.locator('#outcomes b').all_inner_texts()==['12 / 12 on time','11 / 12 on time']
  p.click('#optimal18')
  assert p.input_value('#budget18')=='1'
  assert p.locator('#branches18 strong').all_text_contents()==['12 / 12 on time']*2
  assert p.evaluate("""async()=>{let tools={};(await import('./site-actions.js')).registerActions({register:a=>tools[a.name]=a});const r=tools.plan_shift.execute().contingency;return r.floor===12&&r.toA===9&&r.A.changeA===-1&&r.B.changeA===1}""")
  assert p.locator('#rescue18').evaluate('e=>getComputedStyle(e).display==="block"&&e.scrollWidth<=e.clientWidth')
  if os.getenv('CAPTURE_RC18'):p.locator('#rescue18').screenshot(path='Flagship-'+str(w)+'.png',style='header{visibility:hidden}')
  p.fill('#budget18','0')
  assert 'budget: 11' in p.inner_text('#total18')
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
  p.fill('#batch','0');assert p.is_hidden('#math16') and p.is_hidden('#rescue18');assert p.is_disabled('#leftRisk')
  print('Robust split and agent result',w,'pass')
