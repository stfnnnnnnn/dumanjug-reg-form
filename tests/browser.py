from playwright.sync_api import sync_playwright
from pathlib import Path
import json, os

ROOT = Path(__file__).resolve().parents[1]
html = (ROOT / 'preview/index.html').read_text(encoding='utf-8')
results = []

def launch_browser(p):
    exe = os.environ.get('CHROMIUM_PATH')
    if not exe and Path('/usr/bin/chromium').exists():
        exe = '/usr/bin/chromium'
    kwargs = {'args': ['--no-sandbox']}
    if exe:
        kwargs['executable_path'] = exe
    return p.chromium.launch(**kwargs)

with sync_playwright() as p:
    browser = launch_browser(p)

    def new(width, height=900):
        page = browser.new_page(viewport={'width': width, 'height': height}, reduced_motion='reduce')
        errors = []
        requests = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('request', lambda r: requests.append(r.url) if r.url.startswith(('http:', 'https:')) else None)
        page.set_content(html, wait_until='load')
        page.locator('[data-action=en]').click()
        return page, errors, requests

    def action(page, name):
        page.locator(f'[data-action="{name}"]').first.click()

    def next_step(page):
        page.locator('form button[type=submit]').click()

    def reflow(page):
        assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'), (
            page.viewport_size,
            page.locator('h1').inner_text(),
        )

    def finish(page):
        page.locator('input[name="54"][value="agree"]').check()
        next_step(page)
        action(page, 'finish')
        assert page.locator('.ref-card strong').inner_text().startswith('DEMO-')
        assert page.locator('.notify-preview').is_visible()

    def record(name, page, errors, requests):
        assert not errors, errors
        assert not requests, requests
        results.append({'scenario': name, 'result': 'pass', 'viewport': page.viewport_size, 'http_requests': len(requests)})
        page.close()
        print(name, 'PASS', flush=True)

    # Full guided step-by-step manual journeys for all 3 roles at 1440 / 390 / 320px
    for width, role in [(1440, 'member'), (390, 'caregiver'), (320, 'relative')]:
        page, errors, requests = new(width)
        if role == 'member':
            page.screenshot(path=str(ROOT / 'preview/home-v7.png'), full_page=True)
        action(page, 'start')
        next_step(page)
        assert page.locator('#err-1').is_visible()
        page.locator(f'input[name="1"][value="{role}"]').check()
        next_step(page)
        if role != 'member':
            assert page.locator('[data-field="2"]').is_visible()
        else:
            assert page.locator('[data-field="8"]').is_visible()
        visited_states = []
        while page.locator('[data-field="54"]').count() == 0:
            heading = page.locator('h1').inner_text()
            micro = page.locator('.micro-pill-label').inner_text() if page.locator('.micro-pill-label').count() else ''
            state_key = f"{heading}|{micro}"
            assert state_key not in visited_states, (role, state_key, visited_states)
            visited_states.append(state_key)
            reflow(page)
            if page.locator('.review-list').count():
                assert page.locator('.review-section').count() >= 13
                if role == 'member':
                    page.screenshot(path=str(ROOT / 'preview/review-v7.png'), full_page=True)
                next_step(page)
                continue
            done_fields = set()
            while True:
                pending = [
                    k
                    for k in page.locator('[data-field]').evaluate_all('(els)=>els.map(el=>el.dataset.field)')
                    if k not in done_fields
                ]
                if not pending:
                    break
                k = pending[0]
                done_fields.add(k)
                f = page.locator(f'[data-field="{k}"]')
                controls = f.locator(f'[name="{k}"]')
                c = controls.first
                typ = c.get_attribute('type')
                if typ in ['radio', 'checkbox']:
                    choice = controls.first
                    if k in ['28', '48']:
                        choice = controls.last
                    if k == '37':
                        choice = controls.first if role == 'caregiver' else controls.last
                    if k == '38':
                        choice = controls.last
                    if k == '23' and role == 'relative':
                        choice = controls.last
                    choice.check()
                    if f.locator(f'[name="{k}-other"]').count():
                        f.locator(f'[name="{k}-other"]').fill('Fictional sample')
                elif c.evaluate('(el)=>el.tagName') == 'SELECT':
                    c.select_option(index=1)
                elif k in ['16', '4'] and role == 'relative':
                    f.locator('[data-none]').check()
                elif k in ['5', '17', '46', '31', '32', '34', '53']:
                    continue
                elif k in ['29', '49']:
                    f.locator('[data-none]').check()
                elif typ == 'email':
                    continue
                elif typ == 'tel':
                    c.fill('+63 912 345 6789' if role == 'caregiver' else '09123456789')
                elif typ == 'date':
                    c.fill('1985-01-07')
                else:
                    c.fill('Fictional Sample')
            if heading == 'PWD member profile' and micro.startswith('Part 1') and role == 'member':
                page.wait_for_timeout(300)
                page.screenshot(path=str(ROOT / 'preview/profile-v7.png'), full_page=True)
            if heading == 'Contact details' and micro.startswith('Part 1') and role == 'caregiver':
                page.wait_for_timeout(300)
                page.screenshot(path=str(ROOT / 'preview/contact-v7-mobile.png'), full_page=True)
            if heading == 'Health & support' and micro.startswith('Part 1') and role == 'caregiver':
                assert page.locator('[data-field="38"]').count() == 1
            next_step(page)
            if page.locator('#error-summary').count() and page.locator('#error-summary').is_visible():
                raise AssertionError((
                    state_key,
                    page.locator('.inline-error:visible').all_text_contents(),
                    page.locator('.invalid').evaluate_all('(els)=>els.map(e=>e.dataset.field)'),
                ))
        reflow(page)
        page.locator('input[name="54"][value="disagree"]').check()
        next_step(page)
        assert page.locator('#err-54').is_visible()
        finish(page)
        if role == 'member':
            page.screenshot(path=str(ROOT / 'preview/done-v7.png'), full_page=True)
        record(role + ' full guided manual journey', page, errors, requests)

    # Scenario 4: Practice isolation, pacing toggle, validation recovery, language switch, large/contrast at 320px
    page, errors, requests = new(320)
    action(page, 'start')
    page.locator('input[name="1"][value="member"]').focus()
    page.keyboard.press('Space')
    next_step(page)
    page.locator('[name="8"]').fill('Draft')
    action(page, 'pause')
    action(page, 'leave')
    action(page, 'walk')
    action(page, 'walk:1')
    action(page, 'walk:2')
    action(page, 'practice')
    page.locator('input[name="1"][value="caregiver"]').check()
    action(page, 'sample-all')
    action(page, 'sample-confirm')
    action(page, 'sections')
    action(page, 'jump:review')
    action(page, 'edit:contact')
    page.locator('[name="16"]').fill('123')
    next_step(page)
    assert page.locator('#err-16').is_visible()
    page.locator('[name="16"]').fill('09123456789')
    assert not page.locator('#err-16').is_visible()
    # Switch to Whole section to verify return-to-review directly
    action(page, 'pacing:all')
    next_step(page)
    assert page.locator('.review-list').is_visible()
    next_step(page)
    finish(page)
    action(page, 'home')
    action(page, 'start')
    assert page.locator('[name="8"]').input_value() == 'Draft'
    action(page, 'ceb')
    assert page.locator('[name="8"]').input_value() == 'Draft'
    action(page, 'settings')
    action(page, 'large')
    action(page, 'contrast')
    action(page, 'close')
    reflow(page)
    page.screenshot(path=str(ROOT / 'preview/large-v7-mobile.png'), full_page=True)
    record('practice isolation, pacing toggle, language, display, resume', page, errors, requests)

    # Scenario 5: Conditional disclosure & cleanup in Whole-section and Guided views at 320px
    page, errors, requests = new(320)
    action(page, 'practice')
    action(page, 'sample-all')
    action(page, 'sample-confirm')

    def jump(s, sub=0):
        action(page, 'sections')
        action(page, 'jump:' + s)
        if sub > 0:
            action(page, f'sub:{sub}')

    for section, sub_idx, parent, child in [('education', 1, 28, 29), ('health', 0, 37, 38), ('community', 0, 48, 49)]:
        jump(section, sub_idx)
        assert page.locator(f'[data-field="{child}"]').count() == 0
        page.locator(f'input[name="{parent}"][value="Yes"]').check()
        assert page.locator(f'[data-field="{child}"]').is_visible()
        reflow(page)
        if child == 38:
            page.locator(f'input[name="{child}"]').first.check()
        else:
            page.locator(f'[name="{child}"]').fill('Hidden test value')
        page.locator(f'input[name="{parent}"][value="No"]').check()
        assert page.locator(f'[data-field="{child}"]').count() == 0
        page.locator(f'input[name="{parent}"][value="Yes"]').check()
        if child == 38:
            assert page.locator(f'input[name="{child}"]:checked').count() == 0
        else:
            assert page.locator(f'[name="{child}"]').input_value() == ''
        page.locator(f'input[name="{parent}"][value="No"]').check()

    jump('employment', 0)
    page.locator('[name="30"]').select_option('Employed (Regular)')
    page.locator('[name="31"]').fill('Hidden test job')
    page.locator('[name="32"]').fill('Hidden test business')
    page.locator('[name="30"]').select_option('Unemployed')
    assert page.locator('[data-field="31"],[data-field="32"]').count() == 0
    page.locator('[name="30"]').select_option('Employed (Regular)')
    assert page.locator('[name="31"]').input_value() == ''
    assert page.locator('[name="32"]').input_value() == ''
    page.locator('[name="30"]').select_option('Retired')
    assert page.locator('[data-field="31"],[data-field="32"]').count() == 0
    reflow(page)
    jump('review')
    assert 'Hidden test' not in page.locator('.review-list').inner_text()
    assert not page.locator('.review-list dt').filter(has_text='School / institution').count()
    next_step(page)
    finish(page)
    record('conditional disclosure, answer cleanup, review and finish', page, errors, requests)
    browser.close()

(ROOT / 'docs/browser-results-v7.json').write_text(json.dumps(results, indent=2), encoding='utf-8')
