import os
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROME_BIN'),args=['--no-sandbox'])
 for width in [360,768,1366]:
  p=b.new_page(viewport=dict(width=width,height=900))
  p.set_default_timeout(4500)
  p.goto('http://127.0.0.1:8000/')
  p.wait_for_timeout(350)
  if os.getenv('CAPTURE_RC12') and width==1366:p.screenshot(path='Studio.png')

  p.click('#presets button:last-child')
  p.wait_for_selector('#spot')
  assert p.evaluate("async()=> (await import('./runtime.js')).planShift().stress.best.toA===document.querySelector('#trial').valueAsNumber")
  for n in [1,12,500]:
   p.fill('#batch',str(n))
   assert p.get_attribute('#trial','max')==str(n)
   p.fill('#trial','0')
   assert 'Desk A · 0' in p.inner_text('#splitName')
   p.click('#optimum')
   assert 'Recommended' in p.inner_text('#diff')
  p.fill('#batch','0');assert not p.is_visible('#frontier')
  p.fill('#batch','12');p.click('#presets button:first-of-type')
  p.fill('#trial','2')
  p.click('#pin')
  assert 'Pinned · A 2 / B 10' in p.inner_text('#pinResult')
  assert p.locator('#pinResult meter').count()==2
  if os.getenv('CAPTURE_RC13'):p.locator('#frontier').screenshot(path='Feature-'+str(width)+'.png')
  import json
  with p.expect_download() as download:p.click('#save14')
  saved=json.loads(download.value.path().read_text())
  assert saved['pin']==2 and len(saved)==11
  def upload(d):
   p.set_input_files('#file14',dict(name='scenario.json',mimeType='application/json',buffer=json.dumps(d).encode()))
  p.fill('#batch','13')
  for invalid in [dict(saved,odds=101),dict(saved,batch=-1),dict(saved,pin=13),dict(saved,key='x'),dict(saved,x=True)]:
   upload(invalid);p.wait_for_function("document.querySelector('#status14').textContent.includes('Invalid scenario')")
   assert p.input_value('#batch')=='13' and not p.is_visible('#apply14')
  upload(saved);p.wait_for_selector('#apply14')
  assert p.input_value('#batch')=='13'
  assert '13 → 12' in p.inner_text('#diff17')
  p.fill('#batch','14');assert '14 → 12' in p.inner_text('#diff17')
  p.fill('#batch','0');assert 'without an undo' in p.inner_text('#diff17')
  p.fill('#batch','13')
  if os.getenv('CAPTURE_RC17'):p.locator('#handoff14').screenshot(path='Display-'+str(width)+'.png')
  if os.getenv('CAPTURE_RC14'):p.locator('#handoff14').screenshot(path='Focus-'+str(width)+'.png')
  p.click('#apply14');assert p.input_value('#batch')=='12' and 'Pinned · A 2' in p.inner_text('#pinResult')
  assert p.is_hidden('#diff17')
  p.click('#undo14');assert p.input_value('#batch')=='13'
  p.fill('#batch','13');assert not p.locator('#pinResult meter').count()
  p.fill('#batch','12');p.fill('#deadline','1')
  assert p.locator('#pinResult meter').first.evaluate('m=>m.value')==0
  p.click('#forgetPin');assert not p.inner_text('#pinResult')
  if os.getenv("CAPTURE_RC12"):p.locator('#frontier').screenshot(path='Replay12-'+str(width)+'.png')
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  print(width,'journey passed')
  p.close()
