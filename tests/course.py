"""Walk every beginner lesson at phone and desktop widths, without external requests."""
from pathlib import Path
import re
import tempfile
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright,expect

root=Path(__file__).resolve().parents[1]
shots=root/'tools/.cache'
shots.mkdir(parents=True,exist_ok=True)
ids=['link','choose','download','account','create','terminal','clone','run','issue','fork','pr','pages']
def check(page,file,width):
    errors=[];external=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text[:140]) if m.type=='error' else None)
    def block(route):
        external.append(route.request.url)
        route.abort()
    page.route(re.compile('^https?://'),block)
    page.set_default_timeout(4500)
    l=page.locator
    def fits():
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(page.url,width)
        overflow=page.evaluate("""[...document.querySelectorAll('.academy .panel,.learn-step,.course-lab,.lab-options button,.course-next,.academy .side')].filter(el=>el.scrollWidth>el.clientWidth+2).map(el=>el.className)""")
        assert not overflow,(page.url,width,overflow)
    page.goto(file.as_uri()+'#learn')
    expect(l('.lesson')).to_have_attribute('data-lesson','link')
    expect(l('.course-select option')).to_have_count(12)
    if l('.course-select').is_visible():
        l('.course-select').select_option('pages')
        expect(l('.lesson')).to_have_attribute('data-lesson','pages')
        l('.course-select').select_option('link')
    else:
        l('.lesson-nav a').last.click()
        expect(l('.lesson')).to_have_attribute('data-lesson','pages')
        l('.lesson-nav a').first.click()
    for index,slug in enumerate(ids):
        expect(l('.lesson')).to_have_attribute('data-lesson',slug)
        expect(l('.learn-step')).to_have_count(4)
        assert 'undefined' not in l('.lesson').text_content(),slug
        expect(l('.course-select')).to_have_value(slug)
        expect(l('.lesson-nav [aria-current]')).to_have_attribute('href','#learn/'+slug)
        fits()
        if slug in ('link','download') and width in (390,1366):
            page.screenshot(path=shots/f'course-{slug}-{width}.png')
        for term in l('.course-terms button').all():
            term.click()
            expect(l('#modal-title')).to_contain_text(term.inner_text())
            page.keyboard.press('Escape')
        l('.course-help summary').click()
        expect(l('.course-help p')).to_be_visible()
        if slug=='issue':
            for btn in l('.symptoms button').all():
                btn.click()
                expect(l('.resolution a')).to_be_visible()
                fits()
            l('#symptom').fill('404 abc-private-sample <a>Test</a>')
            l('#symptom').press('Enter')
            expect(l('.resolution')).to_contain_text('找不到项目')
            assert 'abc-private-sample' not in l('.resolution').inner_text()
            assert not page.evaluate("JSON.stringify(localStorage).includes('abc-private-sample')")
            l('#symptom').fill('无法判断的例子')
            l('#symptom').press('Enter')
            expect(l('.resolution')).to_contain_text('暂时没认出')
            l('.symptoms button').first.click()
            if width in (320,390,1366):page.screenshot(path=shots/f'course-issue-{width}.png')
        if slug=='run':
            l('.lab-editor input').fill('<img src=x>你好')
            expect(l('.lab-result')).to_have_text('<img src=x>你好')
            expect(l('.lab-result img')).to_have_count(0)
            l('.maker-caption').fill('这是一段 <b>文字</b> & 练习')
            l('[data-tone="2"]').click()
            l('.maker-code summary').click()
            fits()
            with page.expect_download() as download:
                l('[data-make=save]').click()
            item=download.value
            assert item.suggested_filename=='index.html'
            with tempfile.TemporaryDirectory() as temp:
                out=Path(temp)/'index.html'
                item.save_as(out)
                assert out.read_text(encoding='utf-8')==l('.maker-code code').text_content()
                sample=page.context.browser.new_page(viewport=page.viewport_size)
                sample.context.set_offline(True)
                sample.route(re.compile('^https?://'),block)
                sample.goto(out.as_uri())
                expect(sample.locator('h1')).to_have_text('<img src=x>你好')
                expect(sample.locator('p')).to_have_text('这是一段 <b>文字</b> & 练习')
                expect(sample.locator('script,img,b')).to_have_count(0)
                assert sample.locator('body').evaluate('b=>getComputedStyle(b).color')=='rgb(121, 46, 82)'
                assert sample.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
                sample.close()
            l('.maker-code summary').click()
            l('[data-make=reset]').click()
            l('.lab-editor input').fill('今天我做了第一个网页')
            l('[data-tone="1"]').click()
            l('.maker-preview').evaluate('el=>el.scrollIntoView({block:"center"})')
            page.screenshot(path=shots/f'course-make-{width}.png')
        else:
            for device in (['win','arm','mac','intel','ios','android','linux'] if slug=='download' else ['default']):
                if slug=='download':l('.choose-device').select_option(device)
                assert not l('.lab-feedback').inner_text()
                marks=[]
                for answer in l('.lab-options button').all():
                    answer.click()
                    expect(l('.lab-feedback')).not_to_be_empty()
                    marks.append(answer.get_attribute('data-mark'))
                    fits()
                assert marks.count('right')==1 and marks.count('retry')==len(marks)-1,slug
        if slug in ('terminal','run'):
            for platform in ('mac','linux','win'):
                l('[data-os='+platform+']').click()
                expect(l('.lesson')).to_have_attribute('data-lesson',slug)
                expect(l('[data-os='+platform+']')).to_have_attribute('aria-pressed','true')
                fits()
            expect(l('.lesson')).to_contain_text('PowerShell')
            if slug=='run':expect(l('.lab-result')).to_have_text('今天我做了第一个网页')
        l('.lesson-status label').click()
        expect(l('.progress b')).to_have_text(f'{index+1} / 12')
        if index<11:l('.course-next .primary').click()
    page.reload()
    expect(l('.progress b')).to_have_text('12 / 12')
    expect(l('.lesson-nav .done')).to_have_count(12)
    l('.lesson-status label').click()
    expect(l('.progress b')).to_have_text('11 / 12')
    l('[data-action=theme]').click()
    l('.course-goals a').first.click()
    expect(l('.lesson')).to_have_attribute('data-lesson','download')
    fits()
    assert not errors and not external,(errors,external)
    print(width,file.name,'12 lessons, vocabulary, 7 device options, exercises, mistakes, progress, dark mode passed',flush=True)
    page.close()

def check_shared(browser,width):
    """Simulate the deployed course entry and make sure it does not depend on the feed."""
    base='https://guide.test/GitGuide/'
    url=base+'learn.html'
    page=browser.new_page(viewport=dict(width=width,height=844),has_touch=width<500)
    page.set_default_timeout(5000)
    errors=[];assets=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text[:140]) if m.type=='error' else None)
    def serve(route):
        request=route.request.url
        name=urlsplit(request[len(base):]).path or 'index.html'
        path=root/'.pages'/name
        if request.startswith(base) and '..' not in Path(name).parts and path.is_file():
            assets.append(name)
            return route.fulfill(path=path)
        errors.append(request)
        route.abort()
    page.route(re.compile('^https?://'),serve)
    page.add_init_script("""Object.defineProperty(navigator,'clipboard',{value:{
        writeText:async s=>{window.copied=s}
    }})""")
    l=page.locator
    def lesson(slug):
        expect(l('.lesson')).to_have_attribute('data-lesson',slug)
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),page.url
    def copied(expected):
        l('[data-action=share-lesson]').click()
        expect(l('#notice')).to_contain_text('已复制')
        assert page.evaluate('window.copied')==expected
    page.goto(url+'?from=video')
    lesson('link')
    copied(url)
    l('.lab-options button').nth(2).click()
    expect(l('.lab-feedback')).to_have_attribute('data-mark','right')
    l('[data-open=zip]').click()
    expect(l('.release-answer')).to_contain_text('源代码')
    l('[data-open=release]').click()
    expect(l('.release-answer')).to_contain_text('Assets')
    l('.release-answer a').click()
    lesson('download')
    page.go_back()
    lesson('link')
    expect(l('.resume-lesson')).to_contain_text('继续第 3 课')
    l('.lesson-status label').click()
    l('.course-goals a').first.click()
    lesson('download')
    copied(url+'?lesson=download')
    page.goto(url+'?lesson=download')
    lesson('download')
    expect(l('.progress b')).to_have_text('1 / 12')
    expect(l('.choose-device option')).to_have_count(7)
    page.evaluate("()=>{navigator.clipboard.writeText=async()=>{throw Error()};document.execCommand=()=>false}")
    l('[data-action=share-lesson]').click()
    expect(l('.share-url')).to_have_value(url+'?lesson=download')
    page.keyboard.press('Escape')
    l('[data-tab=words]').click()
    expect(l('.word-grid')).to_contain_text('README')
    page.go_back()
    lesson('download')
    assert 'js/daily.js' not in assets and 'js/shelf.js' not in assets,assets
    page.goto(url+'?lesson=link')
    l('a[href="#snapshot/localsend/localsend"]').click()
    expect(l('.result-title')).to_contain_text('localsend/localsend')
    page.go_back()
    lesson('link')
    l('.brand').click()
    expect(l('.daily-entry')).to_contain_text('100')
    page.screenshot(path=shots/f'course-home-{width}.png')
    l('.learn-entry').click()
    lesson('link')
    expect(l('.progress b')).to_have_text('1 / 12')
    assert not errors,errors
    page.close()
    print(width,'direct course URL, copied links, blocked clipboard, navigation and progress passed',flush=True)

with sync_playwright() as pw:
    browser=pw.chromium.launch()
    if (root/'.pages/learn.html').is_file():
        for width in (320,390,1366):check_shared(browser,width)
    for width in (390,320,1366,768):
        source=root/('GitGuide.html' if width in (320,768) else 'site/index.html')
        check(browser.new_page(viewport=dict(width=width,height=848),has_touch=width<500,reduced_motion='reduce'),source,width)
    browser.close()
