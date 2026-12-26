"""Build dated discovery snapshots. --fill retries missing files from today's trees."""
import concurrent.futures
import datetime
import json
import pathlib
import re
import subprocess
import sys
import threading
from urllib.parse import quote
from manifests import extract, extra, normalize_report
root=pathlib.Path(__file__).resolve().parents[1]
js=root/'site/js'
cache=root/'tools/.cache'
folder=cache/'evidence'
folder.mkdir(parents=True,exist_ok=True)
catalog=json.loads((js/'catalog.js').read_text().split('=',1)[1].strip().rstrip(';'))
stop=threading.Event()
def fetch(url,raw=False):
    headers=['-H','Accept: application/vnd.github.raw+json'] if raw else []
    result=subprocess.run(['curl','-fsSL','--retry','1','--max-time','12','--connect-timeout','6',*headers,url],capture_output=True)
    if result.returncode:
        if url.startswith('https://api.github.com/') and (b'403' in result.stderr or b'429' in result.stderr):
            stop.set()
        return None
    return result.stdout.decode('utf-8','replace')
def project(meta):
    repo=meta['repo']
    code=repo.replace('/','_')
    dst=folder/(code+'.json')
    prev=json.loads(dst.read_text()) if dst.exists() else {}
    today=datetime.date.today().isoformat()
    if prev and '--refresh' not in sys.argv:
        if '--fill' not in sys.argv or prev['asof']!=today:return prev
        files,docs=prev['files'],prev['docs']
    else:
        if stop.is_set():return prev
        result=fetch('https://api.github.com/repos/'+repo+'/git/trees/HEAD')
        if not result:
            print(repo,'directory unavailable',flush=True)
            return prev
        tree=json.loads(result)
        files=[el['path']+('/' if el['type']=='tree' else '') for el in tree['tree'] if el['type']!='commit']
        docs={}
    def raw(path):
        text=fetch('https://raw.githubusercontent.com/'+repo+'/HEAD/'+quote(path))
        if not text and path in files and not stop.is_set():
            text=fetch('https://api.github.com/repos/'+repo+'/contents/'+quote(path),raw=True)
        return text
    candidates=['package.json','pubspec.yaml','requirements.txt','pyproject.toml','build.gradle','build.gradle.kts']
    paths=[p for p in candidates if p in files]+extra.get(repo,[])
    for path in paths:
        if path in docs:continue
        text=raw(path)
        if not text:continue
        if path not in files:files.append(path)
        try:docs[path]=extract(path,text)
        except (TypeError,ValueError):pass
    headings=''
    name=next((f for f in files if re.fullmatch('readme[.](md|rst)',f,re.I)),None)
    if name:
        saved=cache/'notes'/(code+'.txt')
        text=saved.read_text(errors='replace') if saved.exists() and '--refresh' not in sys.argv else raw(name) or ''
        if text:
            saved.parent.mkdir(parents=True,exist_ok=True)
            saved.write_text(text[:150000])
            prose=re.sub(r'(?ms)^\s*`{3}.*?^\s*`{3}.*?$', '',text)
            headings='\n'.join(l for l in prose.splitlines() if re.match(r'^#{1,4} .{1,90}$',l) and re.search('install|setup|usage|get(?:ting)? started|quick start|deploy|docker|development|developing|compiling from source|build instructions|^#+ building$|example|tutorial|contributing|troubleshoot|faq|安装|快速|使用|示例|部署|贡献',l,re.I))
    entry={'asof':today,'files':files,'docs':docs,'headings':headings}
    dst.write_text(json.dumps(entry,ensure_ascii=False))
    print(repo,len(files),list(docs),len(headings.splitlines()),flush=True)
    return entry
with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
    data={meta['repo'].lower():entry for meta,entry in zip(catalog.values(),pool.map(project,catalog.values())) if entry}
dst=js/'evidence.js'
if dst.exists():
    prior=json.loads(dst.read_text().split('=',1)[1].strip().rstrip(';'))
    data={**prior,**data}
data={repo:normalize_report(row) for repo,row in data.items()}
dst.write_text('window.projectFiles='+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n')
print(len(data),'directories stored')
