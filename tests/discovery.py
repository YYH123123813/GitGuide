"""Check the public feed, reader, saving, deep links and GitHub fallback without sending network requests."""
from pathlib import Path
from tempfile import gettempdir
import json,re
from urllib.parse import urlparse,parse_qs
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    for source in (root/'GitGuide.html',root/'site'/'index.html'):
        page=browser.new_page(viewport={'width':1366,'height':820},has_touch=True)
        page.set_default_timeout(3200)
        errors=[];requests=[];terms=[];pending=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('console',lambda m:errors.append(m.text[:170]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
        def route(r):
            url=urlparse(r.request.url)
            requests.append(url.path)
            headers={'access-control-allow-origin':'*'}
            def respond(data,status=200):
                return r.fulfill(status=status,headers=headers,content_type='application/json',body=json.dumps(data))
            if url.path=='/search/repositories':
                q=parse_qs(url.query)
                term=q['q'][0]
                terms.append(term)
                if term.startswith('topic:file-transfer '):
                    result=[dict(full_name=name,language='Go',stargazers_count=66,
                        description='Send files to Android <img src=x onerror=alert(1)>',topics=['file-transfer'])
                        for name in ('LocalSend/LocalSend','demo/MobileSend','DEMO/mobilesend','demo/archive','demo/private','demo/fork')]
                    result[-3]['archived']=True
                    result[-2]['private']=True
                    result[-1]['fork']=True
                    return respond(dict(total_count=6,items=result))
                if term.startswith('topic:video-editor '):
                    return respond({},429)
                if term.startswith('topic:screen-recorder '):
                    pending.append(r)
                    return
                if term.startswith('whisper subtitle '):
                    if q['page']==['1']:
                        return respond(dict(total_count=19,items=[dict(full_name='openai/whisper')]*18))
                    return respond(dict(total_count=19,items=[dict(full_name='demo/SubWriter')],incomplete_results=True))
                if term.startswith('nomatches '):
                    return respond(dict(total_count=0,items=[]))
                if q['q'][0].startswith('blocked'):return respond({},403)
                start=18*(int(q['page'][0])-1)
                return respond({'total_count':36,'items':[{'full_name':'demo/reader-'+str(i),'language':'Python','stargazers_count':1200+i,'description':'Speech recognition <img src=x onerror=alert(1)>','topics':['speech-recognition']} for i in range(start,start+18)]})
            if url.netloc=='api.github.com':
                if url.path.endswith('/languages'):return respond({'Python':2000})
                if '/git/trees/' in url.path:return respond({'tree':[{'path':'README.md','type':'blob'}]})
                return respond({'full_name':url.path.removeprefix('/repos/'),'description':'A speech-to-text tool <script>bad()</script>','language':'Python','default_branch':'main'})
            if url.path.endswith('/README.md'):
                return r.fulfill(status=200,headers=headers,body='# Audio\n## Usage\nA speech-to-text app for short interviews.')
            respond({},404)
        page.route(re.compile('^https?://'),route)
        page.goto(source.as_uri())
        l=page.locator
        def wait(s):page.wait_for_selector(s)
        def click(s):l(s).first.click()
        def press(s):page.keyboard.press(s)
        def close():
            press('Escape')
            page.wait_for_selector('#reader',state='hidden')
        def search(s):
            l('#query').fill(s)
            l('#query').press('Enter')
        def width():
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),page.url
        def feed():
            wait('.tile')
            page.wait_for_timeout(90)
            width()
            assert page.evaluate('''[...document.querySelectorAll('.tile')].every((a,i,cards)=>{
                const r=a.getBoundingClientRect();
                return r.width>100 && r.height>110 && cards.slice(0,i).every(b=>{
                 const q=b.getBoundingClientRect();
                 return q.bottom<=r.top||q.right<=r.left||q.left>=r.right;
                })
            })'''),'overlap'
            assert page.evaluate('[...document.querySelectorAll("main img")].every(i=>i.complete&&i.naturalWidth>0)')
        feed()
        assert not requests
        expect(l('.tile')).to_have_count(12)
        click('[data-group="9"]')
        expect(l('.access-badge[data-mode="打开即用"]')).to_have_count(7)
        click('[data-group="10"]')
        expect(l('.access-badge[data-mode="装好就用"]')).to_have_count(11)
        click('[data-group="10"]')
        expect(l('.tile')).to_have_count(12)
        click('[data-story="localsend/localsend"]')
        wait('#reader[open]')
        expect(l('#reader')).to_contain_text('第一次怎么试')
        l('#reader .first-use label').first.click()
        expect(l('#reader .trial-head small')).to_have_text('1 / 3 步')
        click('#reader [data-deep]')
        expect(l('#report .first-use input').first).to_be_checked()
        for lab in l('#report .first-use label').all()[1:]:lab.click()
        expect(l('#report .trial-head small')).to_have_text('✓ 已完成 3 步')
        click('.crumbs a')
        expect(l('#reader .trial-head small')).to_have_text('✓ 已完成 3 步')
        press('ArrowRight')
        expect(l('#reader')).to_contain_text('Ollama')
        click('#reader [data-save]')
        expect(l('#saved-count')).to_have_text('1')
        press('ArrowLeft')
        expect(l('#reader')).to_contain_text('LocalSend')
        close()
        expect(l('.tile [data-save="ollama/ollama"]')).to_have_attribute('aria-pressed','true')
        page.reload()
        click('.library')
        wait('.mine')
        expect(l('.tile')).to_have_count(1)
        expect(l('.tile')).to_contain_text('Ollama')
        click('.tile [data-save]')
        expect(l('.empty')).to_contain_text('还没有收藏')
        click('.empty a')
        feed()
        for q,repo in [('手机传文件','LocalSend'),('PDF 合并','Stirling PDF'),('录音转文字','Whisper'),('本地AI','Ollama'),('Hello 算法','Hello 算法')]:
            search(q);expect(l('#tiles')).to_contain_text(repo)
        search('xxzzqqwwxx')
        expect(l('.empty')).to_contain_text('没有找到')
        click('[data-feed=example]')
        expect(l('.tile-id b').first).to_have_text('LocalSend')
        search('我想剪视频')
        expect(l('.tile-id b').first).to_have_text('Kdenlive')
        expect(l('.match-cta')).to_contain_text('跟着做')
        click('.match-cta')
        expect(l('#reader .first-use input')).to_have_count(3)
        close()
        for w in [320,390,1366]:
            page.set_viewport_size({'width':w,'height':822})
            feed()
        search('我只想下载软件')
        expect(l('.hint-lesson')).to_have_attribute('href','#learn/download')
        click('#erase')
        click('[data-group="1"]')
        expect(l('#tiles')).to_contain_text('Ollama')
        assert 'LocalSend' not in l('#tiles').inner_text()
        click('[data-group="0"]')
        page.evaluate('scrollTo(0,document.body.scrollHeight)')
        wait('.tile:nth-child(13)')
        page.evaluate('scrollTo(0,document.body.scrollHeight)')
        wait('.tile:nth-child(25)')
        page.evaluate('scrollTo(0,document.body.scrollHeight)')
        wait('.tile:nth-child(38)')
        feed()
        click('[data-story="vuejs/core"]')
        y=page.evaluate('scrollY')
        click('[data-deep]')
        wait('.use-list')
        expect(l('.use-list')).to_contain_text('数量')
        expect(l('.crumbs')).to_contain_text('返回项目笔记')
        click('.crumbs a')
        wait('#reader[open]')
        close()
        assert abs(page.evaluate('scrollY')-y)<12,(y,page.evaluate('scrollY'))
        click('[data-feed="top"]')
        first=l('[data-story]').first.get_attribute('data-story')
        click('.mix')
        assert first!=l('[data-story]').first.get_attribute('data-story')
        assert not requests,requests
        search('https://example.com/a/b')
        expect(l('#feed-alert')).not_to_be_empty()
        search('https://github.com')
        expect(l('#feed-alert')).to_contain_text('首页')
        expect(l('#feed-alert a')).to_have_attribute('href','#learn/link')
        assert not requests
        search('请看：https://github.com/example/demo/tree/main 。')
        wait('.result-title')
        expect(l('.use-list')).to_contain_text('录音')
        assert not l('main script').count()
        click('.result-title [data-save]')
        click('.library')
        wait('.mine')
        expect(l('.tile')).to_contain_text('录音')
        click('[data-tab=discover]')
        wait('.explore-banner:not(.mine) #query')
        search('contact@example.org')
        expect(l('[data-feed=web]')).to_have_count(0)
        search('我想把手机里的照片传到电脑上 contact@example.org')
        expect(l('.search-summary code')).to_have_text('topic:file-transfer')
        expect(l('.comparison').first).to_be_visible()
        assert not terms
        click('.query-info [data-feed=web]')
        expect(l('.query-info')).to_contain_text('联网新增 1 个')
        assert terms==['topic:file-transfer archived:false fork:false is:public'],terms
        expect(l('.tile-id b').first).to_have_text('LocalSend')
        expect(l('.tile-id b').nth(1)).to_have_text('MobileSend')
        assert not l('.comparison img').count()
        click('[data-story="demo/MobileSend"]')
        expect(l('#reader [data-deep]')).to_have_text('联网解析')
        click('#reader [data-save]')
        close()
        click('.query-info [data-feed=local]')
        expect(l('[data-story="demo/MobileSend"]')).to_have_count(0)
        click('.query-info [data-feed=web]')
        expect(l('.query-info')).to_contain_text('联网新增 1 个')
        assert len(terms)==1
        click('.library')
        wait('.mine')
        search('手机传文件')
        expect(l('[data-story="demo/MobileSend"]')).to_be_visible()
        expect(l('[data-feed=web]')).to_have_count(0)
        assert len(terms)==1
        click('[data-tab=discover]')
        wait('.explore-banner:not(.mine) #query')
        search('我想剪视频')
        click('.query-info [data-feed=web]')
        expect(l('.search-status')).to_contain_text('限制')
        expect(l('.search-status a')).to_have_attribute('href',re.compile(r'^https://github\.com/search\?q=topic%3Avideo-editor'))
        expect(l('.tile-id b').first).to_have_text('Kdenlive')
        click('.query-info [data-feed=local]')
        expect(l('#query')).to_have_value('我想剪视频')
        search('免费录屏')
        click('.query-info [data-feed=web]')
        expect(l('.query-info')).to_contain_text('正在查')
        search('把视频里的声音转成字幕')
        assert len(pending)==1
        pending.pop().fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*'},
                              body=json.dumps({'total_count':1,'items':[{'full_name':'demo/outdated'}]}))
        click('.query-info [data-feed=web]')
        expect(l('.query-info')).to_contain_text('部分结果')
        expect(l('.tile-id b').first).to_have_text('Whisper')
        expect(l('.tile-id b').nth(1)).to_have_text('SubWriter')
        expect(l('[data-story="demo/outdated"]')).to_have_count(0)
        assert len(terms)==5
        search('nomatches')
        expect(l('.empty')).to_contain_text('还没查 GitHub')
        click('.query-info [data-feed=web]')
        expect(l('.search-status')).to_contain_text('GitHub 暂未返回')
        search('blocked')
        click('[data-feed=web]')
        wait('.feed-end [role=alert]')
        expect(l('.feed-end')).to_contain_text('限制')
        click('.feed-end [data-feed=local]')
        click('[data-group="7"]')
        wait('[data-story="demo/reader-0"]')
        click('[data-story="demo/reader-17"]')
        press('ArrowRight')
        expect(l('#reader .source-repo')).to_contain_text('demo/reader-18')
        expect(l('.paging')).to_contain_text('19 / 36')
        close()
        wait('[data-story="demo/reader-35"]')
        click('[data-story="demo/reader-35"]')
        expect(l('#reader')).to_contain_text('Speech recognition <img')
        assert l('#reader img').count()==1
        page.go_back()
        page.wait_for_selector('#reader',state='hidden')
        click('[data-group="0"]')
        click('[data-action=theme]')
        page.screenshot(path=Path(gettempdir())/'gg-dark.png')
        for w in [320,350,375,390,460,600,615,745,746,768,800,880,920,1024,1080,1185,1200,1440,1920]:
            page.set_viewport_size({'width':w,'height':822})
            feed()
            click('.tile a')
            wait('#reader[open]')
            assert l('#reader').evaluate('e=> e.scrollWidth<=e.clientWidth+1'),w
            assert l('.reader-scroll').evaluate('e=> e.scrollWidth<=e.clientWidth+1'),w
            close()
        page.set_viewport_size({'width':390,'height':810})
        click('.tile a')
        wait('#reader[open]')
        l('#reader').evaluate("""e=>{
          const touch=new Touch({identifier:1,target:e,clientX:300,clientY:240});
          e.dispatchEvent(new TouchEvent('touchstart',{touches:[touch]}));
          e.dispatchEvent(new TouchEvent('touchend',{changedTouches:[new Touch({identifier:1,target:e,clientX:90,clientY:242})]}))
        }""")
        expect(l('.paging')).to_contain_text('2 / 38')
        close()
        assert not errors,errors
        print(source.name,'discovery, local search, offline, bookmarks, reading, mock search, gestures, widths ok',flush=True)
        page.close()
    browser.close()
