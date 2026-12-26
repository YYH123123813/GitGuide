"""Take local screenshots of the static site for layout review."""
from pathlib import Path
from tempfile import gettempdir
import sys
from playwright.sync_api import sync_playwright
base=(Path(__file__).resolve().parents[1]/'site'/'index.html').as_uri()
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    page=browser.new_page()
    page.on('pageerror',lambda e:print('JS ERROR:', e))
    page.on('console',lambda msg: print(msg.type,msg.text[:200]) if msg.type=='error' else None)
    page.set_default_timeout(5000)
    page.goto(base)
    for action in sys.argv[1:] or ['1440x960','390x844']:
        dim,_,where=action.partition(':')
        w,h=map(int,dim.split('x'))
        page.set_viewport_size({'width':w,'height':h})
        page.goto(base+'#'+(where or 'discover'))
        page.reload()
        page.wait_for_timeout(300)
        out=Path(gettempdir())/('gg-'+action.replace('/', '-').replace(':','_')+'.png')
        print(out,page.title(),page.locator('body').evaluate('(el)=>[el.scrollWidth,el.scrollHeight]'))
        page.screenshot(path=out,full_page=True)
    browser.close()
