"""Exercise every local report and the snapshot -> live -> fallback transitions."""
from pathlib import Path
import json, re
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    for file in (root/'GitGuide.html',root/'site'/'index.html'):
        page=browser.new_page(viewport={'width':320,'height':740})
        page.set_default_timeout(4500)
        issues=[]; hits=[]
        page.on('pageerror', lambda e:issues.append(str(e)))
        page.on('console',lambda m:issues.append(m.text[:170]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
        mode='blocked'
        def route(r):
            url=r.request.url
            hits.append(url)
            def reply(data,status=200):
                return r.fulfill(status=status,headers={'access-control-allow-origin':'*'},
                    content_type='application/json',body=json.dumps(data))
            if mode=='blocked':return reply({},403)
            if 'raw.githubusercontent.com' in url:return reply({},503)
            if '/contents/' in url:
                from base64 import b64encode
                content='dependencies:\n  flutter:\n    sdk: flutter' if '/app/pubspec.yaml' in url else '## Setup'
                return reply({'encoding':'base64','content':b64encode(content.encode()).decode()})
            if '/git/trees/' in url:
                if mode=='blocked-tree':return reply({},429)
                return reply({'tree':[{'type':'blob','path':f} for f in ['README.md','.fvmrc','pubspec.yaml']]+[{'type':'tree','path':'app'}]})
            if '/languages' in url:return reply({'Dart':4567})
            return reply({'full_name':'localsend/localsend','default_branch':'fresh','language':'Dart','stargazers_count':123})
        page.route(re.compile('^https?://'),route)
        page.goto(file.as_uri())
        l=page.locator
        l('[data-story="localsend/localsend"]').click()
        l('#reader [data-deep]').click()
        expect(l('.result-title')).to_contain_text('精选快照')
        l('.tabs a').nth(1).click()
        expect(l('#report')).to_contain_text('app/pubspec.yaml')
        l('.tabs a').nth(2).click()
        expect(l('#report')).to_contain_text('flutter run')
        l('.task-check').first.click()
        expect(l('.progress b')).to_have_text('1 / 5')
        l('.crumbs a').first.click()
        expect(l('#reader')).to_be_visible()
        page.keyboard.press('Escape')
        expect(l('#reader')).to_be_hidden()
        assert not hits,hits
        # Follow the actual routes in one tab. Read the rendered layout after each hash change.
        checked=page.evaluate("""async()=>{
          let count=0;
          for(const note of GG.shelf){
            const root=GG.snapshotRoute(note.repo);
            for(const [tab,selector] of Object.entries({intro:'.use-list',stack:'.stack-list',start:'.steps',path:'.steps'})){
              const hash='#'+root+'/'+tab;
              await new Promise(resolve=>{
                addEventListener('hashchange',resolve,{once:true});
                location.hash=hash;
              });
              const main=document.querySelector('main');
              const error=reason=>{throw Error(hash+' '+reason)};
              if(!main.querySelector('#report '+selector)||!main.querySelector('.tabs [aria-current]')?.href.endsWith(hash))error('route');
              if(!main.querySelector('.result-title')?.innerText.includes(note.repo))error('repo');
              if(!main.querySelector('.meta')?.innerText.includes('快照'))error('date');
              if(main.innerText.includes('undefined')||main.querySelector('a[href*=undefined]'))error('content');
              if(document.documentElement.scrollWidth>innerWidth+1)error('width '+document.documentElement.scrollWidth);
              if([...main.querySelectorAll('.panel,.result-title')].some(n=>n.scrollWidth>n.clientWidth+1))error('clipped panel');
              count++;
            }
          }
          return count;
        }""")
        assert checked==152 and not hits,(checked,hits)
        page.set_viewport_size({'width':1220,'height':820})
        page.goto(file.as_uri()+'#snapshot/localsend/localsend/start')
        expect(l('.progress b')).to_have_text('1 / 5')
        l('[data-action=refresh]').click()
        expect(l('.warn')).to_contain_text('限制')
        expect(l('.tabs [aria-current]')).to_have_text('运行与部署')
        expect(l('#report')).to_contain_text('flutter run')
        l('.tabs a').nth(1).click()
        expect(l('#report')).to_contain_text('技术栈解析')
        assert len(hits)==1,hits
        mode='live'
        l('[data-action=refresh]').click()
        expect(l('.meta')).to_contain_text('默认分支 · fresh')
        expect(l('#report')).to_contain_text('100.0%')
        expect(l('#report')).to_contain_text('app/pubspec.yaml')
        assert not l('.warn').count()
        assert not l('#report').get_by_text('Rust',exact=True).count()
        assert any('/contents/app/pubspec.yaml?' in url for url in hits)
        mode='blocked-tree'
        l('[data-action=refresh]').click()
        expect(l('.warn')).to_contain_text('快照')
        expect(l('#report')).to_contain_text('Rust')
        page.goto(file.as_uri()+'#home')
        page.context.set_offline(True)
        before=len(hits)
        l('#repo').fill('https://github.com/zhayujie/ChatGPT-on-WeChat')
        l('#repo').press('Enter')
        expect(l('.result-title')).to_contain_text('zhayujie/CowAgent')
        expect(l('.warn')).to_contain_text('快照')
        l('[data-action=history]').click()
        expect(l('.history-list')).to_contain_text('快照')
        assert len(hits)==before
        assert not issues,issues
        print(file.name,checked,'offline pages, refresh, rate limits, recovery, alias and history passed',flush=True)
        page.close()
    browser.close()
