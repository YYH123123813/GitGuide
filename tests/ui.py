"""Browser checks, including the offline version and rate-limit fallback, with no network access."""
from pathlib import Path
from tempfile import gettempdir
import json,re
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    for file in (root/'GitGuide.html',root/'site'/'index.html'):
        page=browser.new_page(viewport={'width':1366,'height':768})
        page.set_default_timeout(3600)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('console',lambda m:errors.append(m.text[:160]) if m.type=='error' and not 'Failed to load resource' in m.text else None)
        def route(res):
            url=res.request.url
            
            if 'api.github.com' in url:
                status=404 if 'no-such' in url else 403
            elif url.endswith('/package.json'):
                return res.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*'},body=json.dumps({'name':'app','scripts':{'dev':'vite','build':'vite build'},'packageManager':'pnpm@10.1.0','dependencies':{'react':'^19','vite':'^7'}}))
            elif url.endswith('/README.md'):
                return res.fulfill(status=200,headers={'access-control-allow-origin':'*'},body='# A task tracker\n\nThis app is a simple task tracker with a simple UI.\n## Getting started\n## Usage')
            else:status=404
            return res.fulfill(status=status,headers={'access-control-allow-origin':'*'},body='{}')
        page.route(re.compile('^https?://'),route)
        page.goto(file.as_uri())
        l=page.locator
        def action(name):l('[data-action="'+name+'"]').first.click()
        def openpage(hashname):
            page.goto(file.as_uri()+'#'+hashname)
            page.wait_for_timeout(65)
        def check(s):
            expect(l('main')).to_contain_text(s)
        def width():
            assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'),page.url
        check('发现好用的')
        width()
        openpage('home')
        check('一键看懂')
        width()
        assert page.evaluate('[...document.images].every(i=>i.naturalWidth>0)')
        action('theme')
        expect(l('html')).to_have_attribute('data-theme','dark')
        action('theme')
        l('#repo').fill('https://example.com/vuejs/core')
        l('#repo').press('Enter')
        expect(l('#feedback')).not_to_be_empty()
        l('#repo').fill('LocalSend')
        l('#repo').press('Enter')
        expect(l('#feedback a').first).to_have_attribute('href','#snapshot/localsend/localsend')
        l('#repo').fill('github.com/localsend')
        l('#repo').press('Enter')
        expect(l('#feedback')).to_contain_text('个人')
        l('#repo').fill('someone.github.io/test')
        l('#repo').press('Enter')
        expect(l('#feedback')).to_contain_text('发布好的网页')
        action('help')
        action('fill')
        expect(l('#repo')).to_have_value('https://github.com/vuejs/core')
        action('batch')
        check('FastAPI')
        action('batch')
        l('.repo-card').first.click()
        check('解决了哪些问题')
        check('这个项目怎么用')
        action('word')
        expect(l('#modal')).to_be_visible()
        page.keyboard.press('Escape')
        l('.tabs a').nth(1).click()
        check('技术栈解析')
        l('.tabs a').nth(2).click()
        check('在我的电脑上使用')
        l('[data-os=win]').click()
        check('PowerShell')
        l('.task-check').first.click()
        expect(l('.progress b')).to_have_text('1 / 6')
        page.reload()
        expect(l('.progress b')).to_have_text('1 / 6')
        l('.tabs a').nth(3).click()
        check('用自己的话')
        l('.task-check').first.click()
        expect(l('.progress b')).to_have_text('1 / 5')
        action('history')
        expect(l('.history-list')).to_contain_text('vuejs/core')
        action('clear');action('confirm')
        expect(l('#modal')).to_contain_text('还没有解析记录')
        action('close')
        openpage('learn')
        check('看懂仓库首页')
        l('.lesson-status label:visible').click()
        expect(l('.progress b')).to_have_text('1 / 12')
        openpage('words')
        l('input[type=search]').fill('fork')
        check('创建自己的副本')
        l('input[type=search]').fill('xxxxxx')
        check('没有匹配')
        openpage('home')
        l('#repo').fill('https://github.com/no-such/repo')
        l('#repo').press('Enter')
        check('找不到这个公开仓库')
        openpage('home')
        l('#repo').fill('https://github.com/user/web/tree/example')
        l('#repo').press('Enter')
        check('未能读取完整目录')
        l('.tabs a').nth(1).click()
        check('Vite')
        l('.tabs a').nth(2).click()
        check('pnpm run dev')
        check('pnpm run build')
        for w in [320,390,768,960,1280,1440]:
            page.set_viewport_size({'width':w,'height':900})
            openpage('discover');width();openpage('saved');width();openpage('home');width()
            if w==390: page.screenshot(path=Path(gettempdir())/'gg-compact.png')
            for r in ['learn/terminal','words','demo/dify/start','demo/fastapi/path','demo/next/stack','demo/vue']:
                openpage(r);width()
        for key in ['vue','next','vite','dify','fastapi','react']:
            openpage('demo/'+key+'/start');width();check('怎样发布')
            assert l('.cmd').count()>=3
        for slug in ['link','choose','download','account','create','terminal','clone','run','issue','fork','pr','pages']:
            openpage('learn/'+slug);width();check('我已完成')
        for t in ['home','demo/vue/stack','demo/dify/start','words']:
            openpage(t);width()
        print(file.name,'errors',errors)
        assert not errors,errors
        page.close()
    browser.close()
print('Passed UI, responsive and fallback tests')
