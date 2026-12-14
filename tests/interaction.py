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
    for width, motion in [(390, 'no-preference'), (320, 'reduce'), (1440, 'no-preference')]:
        page = browser.new_page(viewport={'width': width, 'height': 844}, reduced_motion=motion)
        errors = []
        requests = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('request', lambda r: requests.append(r.url) if r.url.startswith(('http:', 'https:')) else None)
        page.set_content(html, wait_until='load')
        page.set_default_timeout(5000)

        def act(a):
            page.locator(f'[data-action="{a}"]').first.click()

        def next_step():
            page.locator('form button[type=submit]').click()

        def jump(s, sub=0):
            act('sections')
            act('jump:' + s)
            if sub > 0:
                act(f'sub:{sub}')

        def no_overflow():
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')

        act('en')
        act('walk')
        assert page.locator('.walk-preview').is_visible()
        no_overflow()
        act('walk:1')
        assert page.locator('.walk-preview').is_visible()
        act('home')

        act('start')
        act('pause')
        assert not page.locator('dialog').is_visible()

        # Verify V7 Guided Step-by-Step Micro-Pacing & directional motion
        act('practice')
        page.locator('[name="1"][value="caregiver"]').check()
        next_step()
        assert page.locator('.micro-bar').is_visible()
        assert 'Part 1 of 3' in page.locator('.micro-pill-label').inner_text()
        assert page.locator('.form-sheet').evaluate('(e)=>e.classList.contains("enter-forward")')

        page.locator('[name="2"]').fill('Maria Sample Reyes')
        page.locator('[name="3"]').select_option('Caregiver/Caretaker')
        next_step()
        assert 'Part 2 of 3' in page.locator('.micro-pill-label').inner_text()
        assert page.locator('.form-sheet').evaluate('(e)=>e.classList.contains("enter-forward")')
        act('back')
        assert 'Part 1 of 3' in page.locator('.micro-pill-label').inner_text()
        assert page.locator('.form-sheet').evaluate('(e)=>e.classList.contains("enter-back")')
        next_step()
        page.locator('[name="4"]').fill('09123456789')
        next_step()
        assert 'Part 3 of 3' in page.locator('.micro-pill-label').inner_text()
        page.locator('[name="7"]').fill('Purok Sample, Tangil, Dumanjug')

        # Reuse shortcuts + barangay filter
        jump('contact', 0)
        assert page.locator('[data-action="reuse-rep-phone"]').is_visible()
        act('reuse-rep-phone')
        assert page.locator('[name="16"]').input_value() == '09123456789'

        jump('address', 0)
        assert page.locator('[data-action="reuse-rep-address"]').is_visible()
        act('reuse-rep-address')
        assert 'Tangil' in page.locator('[name="19"]').input_value()
        page.locator('[data-filter="20"]').fill('Tangil')
        assert page.locator('select[name="20"] option').count() == 2
        page.locator('select[name="20"]').select_option('Tangil')
        no_overflow()

        jump('emergency', 0)
        assert page.locator('[data-action="reuse-rep-emergency"]').is_visible()
        act('reuse-rep-emergency')
        assert page.locator('[name="43"]').input_value() == 'Maria Sample Reyes'
        assert page.locator('[name="44"]').input_value() == 'Caregiver'

        # Sample fill + conditional reveal + focus preservation + Q39->Q52 reuse
        act('sample-all')
        act('sample-confirm')
        jump('education', 1)
        page.locator('[name="28"][value="Yes"]').check()
        assert page.locator('[data-field="29"]').evaluate('(e)=>e.classList.contains("revealed")')
        assert page.locator('[name="28"][value="Yes"]').evaluate('(e)=>document.activeElement===e')
        no_overflow()
        if motion == 'reduce':
            assert page.locator('[data-field="29"]').evaluate('(e)=>getComputedStyle(e).animationName') == 'none'
        page.locator('[name="28"][value="No"]').check()
        assert not page.locator('[data-field="29"]').count()

        jump('community', 2)
        page.locator('[name="52"]:checked').first.click()
        assert page.locator('[data-action="reuse-interests"]').is_visible()
        act('reuse-interests')
        assert page.locator('[name="52"]:checked').count() == 1
        assert not page.locator('[data-action="reuse-interests"]').count()

        # Collapsible review expand/collapse
        jump('review')
        act('toggle-review-all')
        assert page.locator('.review-section[open]').count() == 0
        act('toggle-review-all')
        assert page.locator('.review-section[open]').count() >= 13

        next_step()
        page.locator('[name="54"][value="agree"]').check()
        next_step()
        assert page.locator('.confirm-summary').is_visible()
        page.wait_for_timeout(300)
        page.screenshot(path=str(ROOT / f'preview/confirm-v7-{width}.png'))
        page.keyboard.press('Escape')
        assert not page.locator('dialog').is_visible()
        assert page.locator('form button[type=submit]').evaluate('(e)=>e===document.activeElement')
        next_step()
        act('finish')
        assert page.locator('.success-tick').count()
        assert page.locator('.notify-preview').is_visible()
        assert not page.locator('#toast').evaluate('(e)=>e.classList.contains("show")')
        page.wait_for_timeout(550)
        no_overflow()
        page.screenshot(path=str(ROOT / f'preview/success-v7-{width}.png'))
        act('copy')
        page.wait_for_timeout(150)
        assert page.locator('.copy-feedback').inner_text()
        act('settings')
        act('motion')
        assert page.locator('[data-action="motion"]').get_attribute('aria-pressed') == 'true'
        assert page.locator('.success-tick').evaluate('(e)=>getComputedStyle(e).animationName') == 'none'
        act('close')
        no_overflow()
        assert not errors, errors
        assert not requests, requests
        results.append({'width': width, 'motion': motion, 'result': 'pass'})
        print(width, motion, 'PASS', flush=True)
        page.close()
    browser.close()

(ROOT / 'docs/interaction-results-v7.json').write_text(json.dumps(results, indent=2), encoding='utf-8')
