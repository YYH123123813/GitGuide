"""Prepare public, versioned assets. The deploy job only accepts today's edition."""
from datetime import datetime
from pathlib import Path
import hashlib
import json
import re
from daily import JS,ROOT,OUTPUT,CHINA,load_js,normalize_feed,valid,chart_valid

SITE=JS.parent
DATA={'js/catalog.js','js/snapshots.js','js/evidence.js','js/daily.js','js/search-index.js'}
SCRIPT=r'<script src="(js/[a-z-]+\.js)" defer></script>'
ASSET=r'assets/[a-z0-9-]+\.(?:svg|png)'
COURSE_SCRIPTS=('js/icons.js','js/analyze.js','js/course.js','js/workshop.js','js/practice.js','js/lessons.js','js/app.js')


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


def course_page(html):
    """Provide a direct course URL that works even if a sharing app strips fragments."""
    def keep(m):
        return m[0] if m[1] in COURSE_SCRIPTS else ''
    html=re.sub(SCRIPT,keep,html)
    if tuple(re.findall(SCRIPT,html))!=COURSE_SCRIPTS:
        raise ValueError('Missing or out-of-order beginner course scripts')
    title='GitHub 零基础入门 · 12 节中文实操课 · GitGuide'
    summary='不用登录，从找到下载按钮、选对安装包，一步步学到发布自己的网页。每课都有互动练习和排错提示。'
    html=re.sub(r'<title>.*?</title>',f'<title>{title}</title>',html)
    html=re.sub(r'(<meta property="og:title" content=")[^"]*',r'\g<1>'+title,html)
    html=re.sub(r'(<meta (?:property="og:description"|name="description") content=")[^"]*',r'\g<1>'+summary,html)
    return html.replace('<body>','<body data-course-entry>').replace('正在打开 GitGuide…','正在打开 GitHub 入门课…')


def bundle(files,require_today=True):
    data=load_js(OUTPUT)
    if not valid(data) or not chart_valid(data.get('top',[])) or normalize_feed(data)!=data:
        raise ValueError('Invalid edition or unsanitized package scripts')
    issue=data['issues'][0]
    if require_today and issue['date']!=datetime.now(CHINA).date().isoformat():
        raise ValueError('No validated edition for this Beijing date')
    public=files.copy()
    home=public.pop('index.html').decode()
    versions={name:hashlib.sha256(raw).hexdigest()[:12] for name,raw in public.items()}
    for file,html in [('index.html',home),('learn.html',course_page(home))]:
        html=html.replace('<main id="main"','<main data-course-url="learn.html" id="main"')
        for name,ver in versions.items():
            html=html.replace('"'+name+'"','"'+name+'?v='+ver+'"')
        for path in re.findall(r'(?:src|href)="([^"#?]+)',html):
            if path not in versions:
                raise ValueError('Referenced asset missing: '+path)
        public[file]=html.encode()
    featured=data['curated'].values()
    if any(r['asof']!=issue['date'] for r in data['top']):
        raise ValueError('Stale star ranking')
    stamp=dict(date=issue['date'],updated=issue['at'],count=len(data['top']),sort='stars',
               newProjects=len(issue['items']),
               featured=sum(r['asof']==issue['date'] for r in featured),
               reports=sum(r.get('report',{}).get('asof')==issue['date'] for r in featured))
    public['edition.json']=(json.dumps(stamp)+'\n').encode()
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
