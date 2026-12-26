"""Smoke test the real web UI with read-only GitHub API requests. No repository code runs."""
from pathlib import Path
from tempfile import gettempdir
from playwright.sync_api import sync_playwright
import sys

root=Path(__file__).resolve().parents[1]
src=(root/'site'/'index.html') if '--source' in sys.argv else (root/'GitGuide.html')
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    page=browser.new_page(viewport={'width':1366,'height':840})
    page.on('pageerror',lambda e:print('JS error',e))
    page.on('requestfailed',lambda req:print('network',req.url[:130],req.failure))
    page.on('response',lambda res:print('response',res.status,res.url[:170]) if res.url.startswith('https:') else None)
    page.set_default_timeout(46000)
    if '--discover' in sys.argv:
        page.goto(src.as_uri())
        page.locator('[data-group="7"]').click()
        page.wait_for_selector('.tile, .feed-end [role=alert], .feed-end .empty')
        print('GitHub discovery:',page.locator('.tile').count(),page.locator('.feed-end').inner_text(),flush=True)
        if page.locator('.tile').count():
            print('First repos',page.locator('[data-story]').evaluate_all('els=>els.slice(0,4).map(e=>e.dataset.story)'))
            page.locator('[data-story]').first.click()
            page.wait_for_selector('#reader[open]')
            print('Reader:',page.locator('#reader .source-repo').inner_text(),flush=True)
            page.keyboard.press('Escape')
            page.wait_for_selector('#reader[open]',state='hidden')
    for name in [i for i in sys.argv[1:] if not i.startswith('-')] or ['markedjs/marked']:
        page.goto(src.as_uri()+'#home')
        page.get_by_role('textbox',name='GitHub 仓库链接').fill('https://github.com/'+name+'?tab=readme-ov-file')
        page.get_by_role('button',name='开始解析').click()
        page.wait_for_selector('.result-title, .loading .row, .feedback:not(:empty)')
        print('Result:',page.locator('main').inner_text()[:750],flush=True)
        page.screenshot(path=Path(gettempdir())/('gg-live-'+name.replace('/','-')+'.png'),full_page=True)
        if page.locator('.result-title').count():
            assert name.lower() in page.locator('.result-title').inner_text().lower()
            assert '示例快照' not in page.locator('.result-title').inner_text()
            page.locator('.tabs a').nth(1).click()
            page.wait_for_selector('.tabs a:nth-child(2)[aria-current="page"]')
            print('Stack:',page.locator('.stack-list b').all_inner_texts())
            page.locator('.tabs a').nth(2).click()
            page.wait_for_selector('.steps')
            print('Steps:',page.locator('.step h3').all_inner_texts(),flush=True)
        else: print('Live lookup unavailable for',name)
    browser.close()
