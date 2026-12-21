import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN'),args=['--no-sandbox'])
 for width in [360,1280]:
  p=b.new_page(viewport={'width':width,'height':900});p.set_default_timeout(6000)
  p.route('**/agent-manifest.json',lambda r:r.abort())
  p.route('**/runtime/index.js',lambda r:r.abort())
  p.goto('http://127.0.0.1:8000/')
  p.wait_for_selector('#retryGraph')
  assert 'Desk B' in p.inner_text('#lead') and 'unavailable' in p.inner_text('#assistant-status')
  if width==1280 and os.getenv('PROOF'):p.screenshot(path='Fallback.png')
  p.click('#tryRisk');p.click('#rightRisk')
  assert '6 / 12' in p.inner_text('#outcomes')
  p.fill('#deadline','47')
  assert '12 / 12' in p.inner_text('#outcomes')
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  p.unroute('**/agent-manifest.json');p.click('#retryGraph')
  p.wait_for_selector('#modeNote',state='hidden');assert p.input_value('#deadline')=='47'
  p.route('**/sample.csv',lambda r:r.abort())
  p.click('#example');p.wait_for_function("document.querySelector('#insight').textContent.length>0")
  assert p.is_disabled('#consent') and not p.is_visible('#results')
  p.unroute('**/sample.csv');p.click('#example');p.wait_for_selector('#results')
  p.set_input_files('#historyFile',dict(name='large.csv',mimeType='text/csv',buffer=b'0'*64001))
  assert '64 KB' in p.inner_text('#insight') and p.is_disabled('#consent')
  print(width,'graph, assistant and sample outages, recovery, oversized CSV passed')
