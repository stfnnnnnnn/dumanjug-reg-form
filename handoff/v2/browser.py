from playwright.sync_api import sync_playwright
from pathlib import Path
import json, os
base=Path(__file__).resolve().parents[1]
html=(base/'preview/index.html').read_text()
results=[]
def click(page,name): page.get_by_role('button',name=name,exact=True).first.click()
def next_(page): click(page,'Continue')
def screenshot(page,name):
 page.wait_for_timeout(250)
 page.screenshot(path=str(base/f'preview/{name}.png'),full_page=True)
def no_overflow(page):
 assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),page.evaluate('({w:document.documentElement.scrollWidth,innerWidth})')
def init(page):
 errors=[];requests=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('request',lambda r:requests.append(r.url))
 page.set_content(html);click(page,'English');return errors,requests
def assert_clean(errors,requests):
 assert not errors,errors
 assert not [r for r in requests if r.startswith(('http://','https://'))],requests
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
 for role,owner,width in [('member','own',1440),('caregiver','shared',390),('relative','none',320)]:
  page=browser.new_page(viewport={'width':width,'height':900 if width>1000 else 844});errors,requests=init(page)
  if width==1440:screenshot(page,'home-desktop')
  if width==390:screenshot(page,'home-mobile')
  page.get_by_text('Do I need Gmail?',exact=True).click();assert page.get_by_text('Not in this demo.',exact=False).is_visible()
  click(page,'Start registration');assert page.evaluate('document.activeElement.id')=='heading';next_(page);assert page.get_by_role('alert').is_visible()
  if width==1440:screenshot(page,'role-desktop')
  page.locator(f'input[name=role][value={role}]').check();next_(page);page.locator('#first').fill('Maria');page.locator('#last').fill('Reyes')
  click(page,'Bisaya');assert page.locator('#first').input_value()=='Maria';assert page.locator('html').get_attribute('lang')=='ceb';click(page,'English')
  click(page,'Take a break');assert page.get_by_text('Your answers are still in this tab.',exact=False).is_visible();click(page,'Continue registration');assert page.locator('#first').input_value()=='Maria';next_(page)
  if role!='member':page.locator('#rep').fill('Alex Reyes');next_(page)
  page.locator(f'input[name=owner][value={owner}]').check()
  if owner!='none':
   page.locator('#phone').fill('123');next_(page);assert page.get_by_role('alert').is_visible();page.locator('#phone').fill('09123456789');assert not page.get_by_role('alert').count()
  if owner=='shared':
   next_(page);assert page.get_by_role('alert').is_visible();page.locator('input[name=permission]').check();assert not page.get_by_role('alert').count();screenshot(page,'contact-mobile')
  if owner=='own':
   click(page,'Add an email address (optional)');page.locator('#email').fill('bad');next_(page);assert page.get_by_role('alert').is_visible();page.locator('#email').fill('maria@example.com')
  next_(page);page.locator('#barangay').fill('Sample Barangay');next_(page);assert page.get_by_text('Are your answers correct?',exact=True).is_visible();no_overflow(page)
  click(page,'Edit: Member’s name');page.locator('#first').fill('Mara');click(page,'Return to review');assert page.get_by_text('Mara Reyes',exact=True).is_visible()
  if role=='member':screenshot(page,'review-desktop')
  click(page,'Finish demo');assert page.get_by_role('alert').is_visible();page.locator('input[name=agree]').check();click(page,'Finish demo');assert page.get_by_text('You’ve finished the demo!',exact=True).is_visible();assert page.locator('.reference strong').inner_text().startswith('DEMO-')
  if role=='member':screenshot(page,'confirmation-desktop')
  click(page,'Return home');click(page,'Display settings');click(page,'Aa Larger text');click(page,'High contrast');no_overflow(page);click(page,'Close');click(page,'Start registration');no_overflow(page);assert page.evaluate('document.activeElement.id')=='heading';page.keyboard.press('Tab');assert page.evaluate('document.activeElement.matches("input,button,a,summary")');page.keyboard.press('Space');no_overflow(page)
  if role=='relative':screenshot(page,'large-contrast-320')
  assert_clean(errors,requests);results.append({'journey':role,'contact':owner,'width':width,'result':'pass','network_requests':0});page.close()
 # Practice isolation: retain separate draft and ensure sample inputs cannot modify it.
 page=browser.new_page(viewport={'width':390,'height':844},reduced_motion='reduce');errors,requests=init(page)
 click(page,'Start registration');page.locator('input[name=role][value=relative]').check();next_(page);page.locator('#first').fill('Draft');click(page,'Take a break');click(page,'Try it first');click(page,'Next');click(page,'Next');screenshot(page,'walkthrough-mobile');click(page,'Start practice');assert page.get_by_text('Just practice.',exact=False).is_visible();click(page,'Use sample answer');next_(page);click(page,'Use sample answer');assert page.locator('#first').input_value()=='Maria';screenshot(page,'practice-mobile');next_(page);click(page,'Use sample answer');assert page.locator('input[name=owner][value=none]').is_checked();next_(page);click(page,'Use sample answer');next_(page);click(page,'Use sample answer');click(page,'Finish practice');assert page.get_by_text('Nice work! Practice complete.',exact=True).is_visible();click(page,'Continue to registration demo');assert page.locator('#first').input_value()=='Draft';assert page.locator('html').get_attribute('lang')=='en';no_overflow(page);assert_clean(errors,requests);results.append({'journey':'practice isolation + resume','width':390,'result':'pass','network_requests':0});page.close()
 # Navigation and help disclosure in Cebuano, and keyboard radio operation.
 page=browser.new_page(viewport={'width':320,'height':720});errors,requests=init(page);click(page,'Bisaya');click(page,'Sugdi ang registration');page.locator('input[name=role][value=member]').focus();page.keyboard.press('Space');page.keyboard.press('ArrowDown');assert page.locator('input[name=role][value=caregiver]').is_checked();click(page,'Padayon');page.locator('#first').fill('Maria');page.locator('#last').fill('Reyes');page.get_by_text('Balikan ang nahuman nga lakang',exact=True).click();click(page,'Kinsa ang magparehistro?');assert page.locator('input[name=role][value=caregiver]').is_checked();click(page,'Padayon');assert page.locator('#first').input_value()=='Maria';click(page,'Tabang');assert page.get_by_text('Unsa among ikatabang?',exact=True).is_visible();click(page,'Isira');no_overflow(page);assert_clean(errors,requests);results.append({'journey':'Cebuano keyboard, completed steps and help','width':320,'result':'pass','network_requests':0});page.close();browser.close()
print(json.dumps(results,indent=2))
