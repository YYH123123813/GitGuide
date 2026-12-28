"""Exercise local, offline and simulated Pages copies without contacting the internet."""
from datetime import datetime, timedelta
from pathlib import Path
import re
import shutil
import sys
import tempfile
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'tools'))
import daily

feed=daily.load_js(daily.OUTPUT)
current=feed['issues'][0]
day=current['date']
time=datetime.fromisoformat(current['at'])
first=current['items'][0]['repo']
origin='https://guide.test/GitGuide/'

def with_history(folder):
    # Keep the public edition unmodified. Serve a second, clearly synthetic issue.
    shutil.copytree(ROOT/'site',folder)
    when=time-timedelta(days=1)
    prev=when.date().isoformat()
    items=[dict(row,repo=f'fixture/past-{n}',asof=prev,report=dict(row['report'],asof=prev))
           for n,row in enumerate(current['items'][:4])]
    issue=dict(date=prev,at=when.isoformat(timespec='minutes'),items=items)
    daily.save(dict(feed,issues=[current,issue]),folder/'js/daily.js')
    return prev

def check(browser,url,width,previous=None):
    page=browser.new_page(viewport=dict(width=width,height=830),timezone_id='America/Los_Angeles')
    page.set_default_timeout(4500)
    page.clock.set_fixed_time(time if not previous else time+timedelta(days=2))
    errors=[]; unexpected=[]; assets=[]
    page.on('pageerror',lambda err:errors.append(str(err)))
    page.on('console',lambda m:errors.append(m.text[:160]) if m.type=='error' else None)
    def intercept(route):
        request=route.request.url
        if request.startswith(origin):
            rel=urlsplit(request[len(origin):]).path or 'index.html'
            path=ROOT/'.pages'/rel
            if '..' not in Path(rel).parts and path.is_file():
                assets.append(request)
                return route.fulfill(path=path)
        unexpected.append(request)
        route.abort()
    page.route(re.compile('^https?://'),intercept)
    if url.startswith('file:'):
        page.context.set_offline(True)
    l=page.locator
    def fits():
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),page.url
        assert page.evaluate("""[...document.querySelectorAll('.edition,.tile,.reader-scroll,.panel,.result-title')].every(
            el=>el.scrollWidth<=el.clientWidth+1)"""),page.url
    page.goto(url)
    expect(l('.daily-entry')).to_contain_text('前 100 名')
    if url==origin:
        page.goto(url+'#search/file-transfer')
        expect(l('.tile-id b').first).to_have_text('LocalSend')
        l('#query').fill('my@example.com 录屏')
        l('#query').press('Enter')
        expect(l('.tile-id b').first).to_have_text('OBS Studio')
        page.context.grant_permissions(['clipboard-write','clipboard-read'],origin='https://guide.test')
        l('[data-action=share-topic]').click()
        expect(l('#notice')).to_contain_text('已复制主题链接')
        shared=page.evaluate('navigator.clipboard.readText()')
        assert shared==origin+'#search/screen-recorder',shared
        page.goto(shared)
        expect(l('#query')).to_have_value('免费录屏')
        l('.match-cta').click()
        expect(l('#reader')).to_be_visible()
        page.keyboard.press('Escape')
        expect(l('#reader')).to_be_hidden()
        expect(l('#query')).to_have_value('免费录屏')
        l('#erase').click()
        expect(l('.daily-entry')).to_be_visible()
    l('.daily-entry').click()
    expect(l('.edition-date')).to_contain_text('最近一期' if previous else '今天')
    expect(l('.edition-date time')).to_have_attribute('datetime',current['at'])
    def entire_feed(count):
        for n in range(12,count,12):
            if l('.tile').count()<=n:
                page.evaluate('scrollTo(0,document.body.scrollHeight)')
                l('.tile').nth(n).wait_for()
        expect(l('.tile')).to_have_count(count)
        page.evaluate('scrollTo(0,0)')
    entire_feed(100)
    assert l('[data-story]').evaluate_all('els=>els.map(e=>e.dataset.story)')==[r['repo'] for r in feed['top']]
    expect(l('.tile .source-badge')).to_have_count(100)
    expect(l('.tile .source-badge').last).to_have_text('第 100 名')
    expect(l('.feed-end')).to_contain_text('明天再来')
    expect(l('.feed-end [data-group]')).to_have_count(0)
    l('.tile [data-story]').first.click()
    expect(l('.reader-origin')).to_contain_text('星数榜第 1 名')
    expect(l('.paging')).to_contain_text('1 / 100')
    l('#reader [data-deep]').click()
    expect(l('.result-title')).to_contain_text(feed['top'][0]['repo'])
    l('.crumbs a').first.click()
    expect(l('#reader')).to_be_visible()
    page.keyboard.press('Escape')
    expect(l('#reader')).to_be_hidden()
    expect(l('.edition-date')).to_contain_text('前 100 名')
    l('[data-feed=switch-list]').click()
    expect(l('.edition-date')).to_contain_text('上新')
    entire_feed(len(current['items']))
    expect(l('.filter-rail [data-group="8"]')).to_have_attribute('aria-pressed','true')
    fits()
    l('.tile [data-story]').first.click()
    expect(l('.reader-origin')).to_contain_text('自动收录')
    expect(l('.reader-origin')).to_contain_text(day)
    fits()
    l('#reader [data-save]').click()
    expect(l('#saved-count')).to_have_text('1')
    l('#reader [data-deep]').click()
    expect(l('.result-title')).to_contain_text(first)
    expect(l('.meta')).to_contain_text('每日快照 · '+day)
    for n in range(4):
        l('.tabs a').nth(n).click()
        expect(l('.tabs a').nth(n)).to_have_attribute('aria-current','page')
        expect(l('#report')).not_to_be_empty()
        if n==2:expect(l('.warn').filter(has_text='自动收录')).to_be_visible()
        fits()
    l('.crumbs a').first.click()
    expect(l('#reader')).to_be_visible()
    page.keyboard.press('Escape')
    expect(l('#reader')).to_be_hidden()
    expect(l('.edition-date')).to_contain_text('上新')
    l('[data-feed=updates]').click()
    expect(l('.edition-date')).to_contain_text('精选动态')
    expect(l('.tile .source-badge').first).to_contain_text('推送于')
    assert page.evaluate("""()=>{
      const dates=[...document.querySelectorAll('[data-story]')].map(a=>GG.feature(a.dataset.story).updated);
      return dates.every((v,i)=>!i||v<=dates[i-1]);
    }""")
    l('[data-feed=updates]').click()
    expect(l('.edition-date')).to_contain_text('上新')
    if previous:
        l('#issue-day').select_option(previous)
        expect(l('.edition-date')).to_contain_text(previous)
        expect(l('.tile')).to_have_count(4)
        fits()
        l('[data-story="fixture/past-0"]').click()
        l('#reader [data-deep]').click()
        expect(l('.meta')).to_contain_text('每日快照 · '+previous)
        l('.crumbs a').first.click()
        expect(l('#reader')).to_be_visible()
        page.keyboard.press('Escape')
        expect(l('#issue-day')).to_have_value(previous)
        l('[data-feed=updates]').click()
        expect(l('.edition-date')).to_contain_text(day)
        l('[data-feed=updates]').click()
        expect(l('#issue-day')).to_have_value(previous)
        l('#issue-day').select_option(day)
        expect(l('.edition-date time')).to_have_attribute('datetime',current['at'])
        entire_feed(len(current['items']))
        page.goto(url+'#daily/2020-01-01')
        expect(l('#notice')).to_contain_text('最近一期')
    l('#query').fill(first.split('/')[1])
    l('#query').press('Enter')
    expect(l('[data-story="'+first+'"]')).to_be_visible()
    l('.library').click()
    expect(l('.mine')).to_be_visible()
    page.reload()
    expect(l('.tile')).to_have_count(1)
    l('.tile [data-story]').click()
    expect(l('#reader [data-deep]')).to_have_attribute('href','#snapshot/'+first)
    page.goto(url+'#snapshot/fixture/expired')
    expect(l('main')).to_contain_text('这份快照已不在站内')
    expect(l('main a.btn.primary')).to_have_attribute('href','#repo/fixture/expired')
    l('main a[href="#daily/new"]').click()
    expect(l('.edition')).to_be_visible()
    if url==origin:assert any('/js/daily.js?v=' in u for u in assets),assets
    assert not unexpected and not errors,(unexpected,errors)
    print(width,'daily, saved, offline analysis, updates, history and links passed',flush=True)
    page.close()

with tempfile.TemporaryDirectory() as temp,sync_playwright() as pw:
    browser=pw.chromium.launch()
    check(browser,(ROOT/'GitGuide.html').as_uri(),320)
    check(browser,(ROOT/'site/index.html').as_uri(),1366)
    if (ROOT/'.pages/index.html').is_file():check(browser,origin,390)
    folder=Path(temp)/'history'
    yesterday=with_history(folder)
    check(browser,(folder/'index.html').as_uri(),390,yesterday)
    browser.close()
