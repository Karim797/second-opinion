from playwright.sync_api import sync_playwright
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN'),args=['--no-sandbox'])
 for w in [360,1280]:
  p=b.new_page(viewport={'width':w,'height':880});p.set_default_timeout(5000)
  p.goto('http://127.0.0.1:8000/')
  p.click('#example');p.wait_for_selector('#rowSelect')
  p.click('#trace19 button:nth-child(2)')
  assert '1 earlier observations' in p.inner_text('#detail19')
  if os.getenv('CAPTURE_RC19'):p.locator('#learn19').screenshot(path='Intelligence-'+str(w)+'.png',style='header{visibility:hidden}')
  assert '50 / 62'  in p.inner_text('#blindCount')
  assert '53 / 62' in p.inner_text('#possibleCount')
  p.select_option('#rowSelect','1');assert '25 min' in p.inner_text('#lockedPlan')
  p.fill('#my15','12')
  assert not p.locator('#bars15 meter').count() and 'delayed' not in p.inner_text('#out15')
  p.click('#reveal')
  assert p.locator('#bars15 meter').first.evaluate('m=>m.value')==0
  p.fill('#my15','0')
  assert p.locator('#bars15 meter').first.evaluate('m=>m.value')==6
  if os.getenv('CAPTURE_RC15'):p.locator('#counter15').screenshot(path='Final-'+str(w)+'.png')
  assert p.is_visible('#actualShift') and p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  if w==1280 and os.getenv('PROOF'):p.locator('#results').screenshot(path='Replay.png')
  p.check('#consent')
  assert p.evaluate("async()=>{const m=await import('./audit.js');return m.readAudit().net===10&&!m.readAudit().plans}")
  p.select_option('#rowSelect','0')
  assert not p.locator('#bars15 meter').count() and p.is_visible('#reveal')
  p.click('#forget');assert not p.inner_text('#actualShift') and not p.is_visible('#results')
  p.click('#shift19 summary')
  for button,count in [('early19',136),('late19',131)]:
   p.click('#'+button)
   assert str(count)+' / 144' in p.inner_text('#score19')
   assert not p.is_checked('#consent') and '132 / 144' in p.inner_text('#blindCount')
   if button=='early19' and os.getenv('CAPTURE_RC19'):
    p.locator('#learn19').screenshot(path='Intelligence-'+str(w)+'.png',style='header{visibility:hidden}')
   p.check('#consent')
  print(w,'shift replay and consent passed')
