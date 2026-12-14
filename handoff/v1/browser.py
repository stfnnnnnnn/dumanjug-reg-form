from playwright.sync_api import sync_playwright
from pathlib import Path
import json, os
base=Path(__file__).resolve().parents[1]
results=[]
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
 for role,owner in [('member','own'),('caregiver','shared'),('relative','none')]:
  page=browser.new_page(viewport={'width':320 if role!='member' else 1280,'height':850});errors=[];requests=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.on('request',lambda r:requests.append(r.url))
  page.set_content((base/'preview/index.html').read_text());page.get_by_role('button',name='English',exact=True).click()
  if role=='member': page.screenshot(path=str(base/'preview/home-desktop.png'),full_page=True)
  page.get_by_role('button',name='View walkthrough').click();assert page.get_by_text('Here’s how it works.').is_visible();page.get_by_role('button',name='Start registration').click()
  page.get_by_role('button',name='Continue').click();assert page.get_by_role('alert').is_visible()
  page.locator(f'input[name=role][value={role}]').check();page.get_by_role('button',name='Continue').click();page.locator('#first').fill('Maria');page.locator('#last').fill('Reyes')
  page.get_by_role('button',name='Bisaya',exact=True).click();assert page.locator('#first').input_value()=='Maria';assert page.locator('html').get_attribute('lang')=='ceb';page.get_by_role('button',name='English',exact=True).click();page.get_by_role('button',name='Continue').click()
  if role!='member': page.locator('#rep').fill('Alex Reyes');page.get_by_role('button',name='Continue').click()
  page.locator(f'input[name=owner][value={owner}]').check()
  if owner!='none':
   page.locator('#phone').fill('123');page.get_by_role('button',name='Continue').click();assert page.get_by_role('alert').is_visible();page.locator('#phone').fill('09123456789')
  if owner=='shared':
   page.get_by_role('button',name='Continue').click();assert page.get_by_role('alert').is_visible();page.locator('input[name=permission]').check();assert not page.get_by_role('alert').count();page.screenshot(path=str(base/'preview/contact-mobile.png'),full_page=True)
  page.get_by_role('button',name='Continue').click();page.locator('#barangay').fill('Sample Barangay');page.get_by_role('button',name='Continue').click();assert page.get_by_text('Are your answers correct?').is_visible()
  page.get_by_role('button',name='Edit: Member’s name').click();page.locator('#first').fill('Mara');page.get_by_role('button',name='Return to review').click();assert page.get_by_text('Mara Reyes').is_visible()
  page.get_by_role('button',name='Finish demo').click();assert page.get_by_role('alert').is_visible();page.locator('input[name=agree]').check();page.get_by_role('button',name='Finish demo').click();assert page.get_by_text('You’ve finished the demo!').is_visible();assert page.locator('.reference strong').inner_text().startswith('DEMO-')
  page.get_by_role('button',name='Return home').click();assert page.get_by_role('button',name='Start registration').is_visible();page.get_by_role('button',name='Larger text').click();page.get_by_role('button',name='Contrast').click();assert page.locator('.site.large.contrast').count()==1
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth');page.get_by_role('button',name='Start registration').click();assert page.evaluate('document.activeElement.id')=='heading';page.keyboard.press('Tab');assert page.evaluate('document.activeElement.matches("input,button,a")');assert page.evaluate('document.documentElement.scrollWidth <= innerWidth');assert not errors,errors;assert not [r for r in requests if r.startswith(('http://','https://'))],requests
  results.append({'role':role,'contact':owner,'viewport':page.viewport_size,'result':'pass','network_requests':0});page.close()
 browser.close()
print(json.dumps(results,indent=2))
