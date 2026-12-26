"""Prepare public, versioned assets. The deploy job only accepts today's edition."""
from datetime import datetime
from pathlib import Path
import hashlib
import json
import re
from daily import JS,ROOT,OUTPUT,CHINA,load_js,normalize_feed,valid,chart_valid

SITE=JS.parent
DATA={'js/catalog.js','js/snapshots.js','js/evidence.js','js/daily.js'}
SCRIPT=r'<script src="(js/[a-z-]+\.js)" defer></script>'
ASSET=r'assets/[a-z0-9-]+\.(?:svg|png)'


def read_file(path):
    if path.resolve()!=path or not path.is_file():
        raise ValueError('Missing file or unexpected link: '+str(path.relative_to(ROOT)))
    return path.read_bytes()


def sources():
    """Only include files that the website uses. Repository text is never an asset reference."""
    html=read_file(SITE/'index.html').decode()
    scripts=re.findall(SCRIPT,html)
    if not DATA.issubset(scripts) or len(set(scripts))!=len(scripts):
        raise ValueError('Missing or duplicate scripts')
    files={name:read_file(SITE/name) for name in ['index.html','style.css',*scripts]}
    assets={name for key,raw in files.items() if key not in DATA for name in re.findall(ASSET,raw.decode())}
    files.update({name:read_file(SITE/name) for name in sorted(assets)})
    return files


def bundle(files,require_today=True):
    data=load_js(OUTPUT)
    if not valid(data) or not chart_valid(data.get('top',[])) or normalize_feed(data)!=data:
        raise ValueError('Invalid edition or unsanitized package scripts')
    issue=data['issues'][0]
    if require_today and issue['date']!=datetime.now(CHINA).date().isoformat():
        raise ValueError('No validated edition for this Beijing date')
    public=files.copy()
    html=public.pop('index.html').decode()
    for name,raw in public.items():
        ver=hashlib.sha256(raw).hexdigest()[:12]
        html=html.replace('"'+name+'"','"'+name+'?v='+ver+'"')
    for path in re.findall(r'(?:src|href)="([^"#?]+)',html):
        if path not in public:
            raise ValueError('Referenced asset missing: '+path)
    featured=data['curated'].values()
    if any(r['asof']!=issue['date'] for r in data['top']):
        raise ValueError('Stale star ranking')
    stamp=dict(date=issue['date'],updated=issue['at'],count=len(data['top']),sort='stars',
               newProjects=len(issue['items']),
               featured=sum(r['asof']==issue['date'] for r in featured),
               reports=sum(r.get('report',{}).get('asof')==issue['date'] for r in featured))
    public['edition.json']=(json.dumps(stamp)+'\n').encode()
    public['index.html']=html.encode()
    return public


def stage(out):
    files=bundle(sources())
    if out.resolve()!=out or any(p.is_symlink() or (p.is_file() and p.relative_to(out).as_posix() not in files)
                                for p in out.rglob('*')):
        raise ValueError('Unexpected files or links in the Pages output directory')
    for name,raw in files.items():
        dest=out/name
        dest.parent.mkdir(exist_ok=True,parents=True)
        dest.write_bytes(raw)
    print('Pages bundle ready',files['edition.json'].decode().strip())


if __name__=='__main__':
    stage(ROOT/'.pages')
