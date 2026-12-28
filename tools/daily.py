"""Prepare a single validated news edition for the static site. Requires gh and Node."""
from __future__ import annotations

import argparse
import base64
import concurrent.futures
from datetime import date, datetime, timedelta, timezone
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import threading
import time
from urllib.parse import urlencode

from manifests import extract, extra, normalize_report

ROOT=Path(__file__).resolve().parents[1]
JS=ROOT/'site/js'
OUTPUT=JS/'daily.js'
CHINA=timezone(timedelta(hours=8))
CHART_SIZE=100
EDITION_SIZE=100
KEEP_DAYS=7
MIN_NEWS=4
MAX_REQUESTS=850
NAME=re.compile(r'[A-Za-z0-9][A-Za-z0-9-]{0,38}/[A-Za-z0-9_.-]{1,100}')
OMIT=re.compile(
    r'jailbreak|keygen|keylog|ransomware|stealer|cracked|malware|adult.only|nsfw|undress|porn|'
    r'[-_]full\b|[-_]portable\b|free.download|software.download|license.key|activator|repack|'
    r'phish|exploit|bypass|credential|hacking|pentest|unauthorized|paywall|cheat|no.filter|'
    r'ethereum|cryptocurrency|bitcoin|airdrop|betting|casino|free.followers|'
    r'色情|成人内容|破解|绕过|刷星|刷粉|盗号|越狱|脱衣|博彩|赌博|黑客|渗透|免杀|返利|无限额度|付费解锁|'
    r't\.me/|discord\.gg/|bit\.ly/|微信群|加群|邀请码|交流群|代充|薅羊毛',re.I)
DOCS=('package.json','pyproject.toml','requirements.txt','pubspec.yaml','build.gradle','build.gradle.kts','pom.xml')
ADDITIONAL={k.lower():v for k,v in extra.items()}
ADDITIONAL['langgenius/dify']=['web/package.json','api/pyproject.toml','docker/docker-compose.yaml','docker/.env.example']


class UpdateError(Exception):
    pass


def load_js(path):
    return json.loads(path.read_text(encoding='utf-8').split('=',1)[1].strip().rstrip(';'))


def base_repos():
    catalog=load_js(JS/'catalog.js')
    demos=load_js(JS/'snapshots.js')
    names=[m['repo'] for m in catalog.values()]+[s['repo'] for s in demos]
    return {n.lower():n for n in names}


def clean(s,limit):
    return re.sub(r'[\x00-\x1f\x7f\u200b-\u200f\u202a-\u202e\u2066-\u2069]+',' ',str(s or '')).strip()[:limit]


def public(row):
    repo=row.get('full_name','')
    return bool(isinstance(repo,str) and NAME.fullmatch(repo) and repo.split('/')[1].strip('.')
                and row.get('private') is False and row.get('visibility','public')=='public'
                and not row.get('disabled') and type(row.get('stargazers_count'))==int
                and row['stargazers_count']>=0)


def beijing_date(value):
    """GitHub timestamps are UTC. Date-only fixtures already describe calendar days."""
    if len(value)==10:
        return date.fromisoformat(value)
    stamp=datetime.fromisoformat(value.replace('Z','+00:00'))
    if stamp.tzinfo is None:
        raise ValueError('missing GitHub timestamp offset')
    return stamp.astimezone(CHINA).date()


def stats(row,today):
    if not public(row) or not row.get('pushed_at'):
        raise UpdateError('missing public metadata')
    return dict(repo=row['full_name'],asof=today,stars=row['stargazers_count'],
                language=clean(row.get('language'),40),description=clean(row.get('description'),340),
                updated=beijing_date(row['pushed_at']).isoformat(),created=beijing_date(row['created_at']).isoformat(),
                topics=[clean(t,50) for t in (row.get('topics') or [])[:16]],
                archived=bool(row.get('archived')),license=clean((row.get('license') or {}).get('spdx_id'),40),
                branch=clean(row.get('default_branch') or 'HEAD',180))


def allowed(row,today,exclude,active=False):
    if not public(row) or row.get('fork') or row.get('archived') or not row.get('pushed_at'):
        return False
    repo=row['full_name'].lower()
    desc=clean(row.get('description'),340)
    try:
        age=(date.fromisoformat(today)-beijing_date(row['created_at'])).days
        last_push=(date.fromisoformat(today)-beijing_date(row['pushed_at'])).days
    except (KeyError,TypeError,ValueError):
        return False
    license_id=(row.get('license') or {}).get('spdx_id')
    recent=0<=age<KEEP_DAYS
    popular=age>=KEEP_DAYS and 0<=last_push<KEEP_DAYS and row['stargazers_count']>=100
    return (license_id and license_id!='NOASSERTION' and (popular if active else recent) and repo not in exclude and row['stargazers_count']>=20
            and len(desc)>=12 and not OMIT.search(repo+' '+desc+' '+' '.join(row.get('topics') or [])))


def credible(files):
    # Exclude landing pages, generic download mirrors and binary-only repositories.
    return (len(files)>=7 and not any(re.search(r'\.(exe|dmg|pkg|msi|apk|rar|7z|scr)$',p,re.I) for p in files)
            and any(re.search(r'^((src|lib|cmd|packages|app|examples|scripts)/|package\.json|pyproject\.toml|'
                              r'Cargo\.toml|go\.mod|requirements\.txt|CMakeLists\.txt|.*\.(py|ts|js|rs|go|swift|kt|cpp|java))$',p)
                    for p in files))


def candidates(rows,today,exclude,active=False):
    picked={}
    for raw in rows:
        if not allowed(raw,today,exclude,active):
            continue
        item=stats(raw,today)
        item['origin']='active' if active else 'new'
        picked[item['repo'].lower()]=item
    return sorted(picked.values(),key=lambda x:x['stars'],reverse=True)


def rank(rows):
    proc=subprocess.run(['node',str(ROOT/'tools/rank.cjs')],input=json.dumps(rows),
                        text=True,capture_output=True,timeout=30,check=True)
    labels=json.loads(proc.stdout)
    # Screening may remove projects, but must never reorder them by subject.
    return [row for row,label in zip(rows,labels,strict=True) if label]


class GitHub:
    """Use the local gh login, or the workflow's ephemeral GH_TOKEN. Never log the token."""
    def __init__(self):
        self.requests=0
        self.lock=threading.Lock()
        self.limited=False

    def get(self,path):
        if not path.startswith(('repos/','search/repositories?')):
            raise UpdateError('unexpected endpoint')
        for attempt in range(2):
            with self.lock:
                if self.limited or self.requests>=MAX_REQUESTS:
                    raise UpdateError('request budget exhausted')
                self.requests+=1
            try:
                p=subprocess.run(['gh','api','--hostname','github.com','--method','GET',path],
                                 timeout=20,capture_output=True)
                if not p.returncode:
                    return json.loads(p.stdout)
                if re.search(rb'HTTP (403|429)|rate limit',p.stderr,re.I):
                    if not path.startswith('search/'):
                        self.limited=True
                    raise UpdateError('public API rate limit')
                if b'HTTP 404' in p.stderr:
                    raise UpdateError('not found')
            except (subprocess.TimeoutExpired,ValueError):
                pass
            if not attempt:
                time.sleep(1)
        raise UpdateError('GitHub did not return usable data')


def search(api,term):
    q=term+' archived:false fork:false is:public'
    path='search/repositories?'+urlencode(dict(q=q,sort='stars',order='desc',per_page=100))
    result=api.get(path)
    if result.get('incomplete_results'):
        raise UpdateError('incomplete repository search')
    return result['items']


def top_stars(api,today):
    # One GitHub search page gives a consistent top 100, including reading lists and
    # hand-written features. Do not substitute a lower-ranked repo if a file fetch fails.
    rows=search(api,'stars:>1000')
    top={}
    for row in rows:
        if not public(row) or row.get('fork') or row.get('archived'):
            continue
        entry=stats(row,today)
        entry['origin']='popular'
        top[entry['repo'].lower()]=entry
    if len(top)!=CHART_SIZE:
        raise UpdateError('expected 100 distinct public projects in the star ranking')
    return sorted(top.values(),key=lambda item:-item['stars'])


def chart_valid(rows):
    return (len(rows)==CHART_SIZE and len({r['repo'].lower() for r in rows})==CHART_SIZE
            and all(r['origin']=='popular' and type(r['stars']) is int and r['stars']>=0 for r in rows)
            and all(a['stars']>=b['stars'] for a,b in zip(rows,rows[1:])))


def discover(api,today,exclude):
    # A separate, rotating selection for people who have already seen the long-lived leaders.
    since=(date.fromisoformat(today)-timedelta(days=KEEP_DAYS-1)).isoformat()+'T00:00:00+08:00'
    selected={}
    ceiling=None
    for page in range(21):
        stars='>=100' if ceiling is None else f'100..{ceiling}'
        term=f'pushed:>={since} stars:{stars}' if page else f'created:>={since} stars:>=20'
        try:
            records=search(api,term)
        except (KeyError,UpdateError):
            if page<2:continue
            break
        matches=candidates(records,today,exclude,active=False)
        if page:
            matches.extend(candidates(records,today,exclude,active=True))
        for row in rank([r for r in matches if r['repo'].lower() not in selected]):
            selected[row['repo'].lower()]=row
        if page:
            if len(records)<100:break
            ceiling=records[-1]['stargazers_count']-1
            if ceiling<100 or len(selected)>=EDITION_SIZE+55:break
    return sorted(selected.values(),key=lambda row:-row['stars'])


def heading_list(text):
    result=[]
    fence=False
    for line in text.splitlines():
        if re.match(r'^\s*(?:```|~~~)',line):
            fence=not fence
        if not fence and re.match(r'^#{1,4} .{1,88}$',line) and re.search(
            r'install|setup|usage|get(?:ting)? started|quick ?start|deploy|docker|development|'
            r'example|tutorial|contributing|troubleshoot|faq|安装|快速|使用|示例|部署|贡献',line,re.I):
            result.append(clean(line,95))
    return '\n'.join(result[:18])


def tree(api,repo,ref):
    data=api.get('repos/'+repo+'/git/trees/'+ref)
    if data.get('truncated') or not data.get('tree') or not data.get('sha'):
        raise UpdateError('incomplete tree')
    nodes={n['path']:n for n in data['tree'] if n.get('type') in ('tree','blob')
           and 0<len(n['path'])<130 and '/' not in n['path'] and clean(n['path'],130)==n['path']}
    return data['sha'],nodes


def file_text(api,repo,node):
    if node.get('type')!='blob' or node.get('size',0)>650000:
        raise UpdateError('unavailable file')
    payload=api.get('repos/'+repo+'/git/blobs/'+node['sha'])
    if payload.get('encoding')!='base64':
        raise UpdateError('invalid blob')
    return base64.b64decode(payload['content'])[:650000].decode('utf-8','replace')


def report(api,repo,today,prior=None,include_languages=False):
    sha,nodes=tree(api,repo,'HEAD')
    if prior and prior.get('tree')==sha:
        return dict(normalize_report(prior),asof=today)
    files=[k+('/' if n['type']=='tree' else '') for k,n in nodes.items()]
    if not files or len(files)>500:
        raise UpdateError('unsupported tree size')
    readme=next((f for f in files if re.fullmatch(r'readme(?:\.(?:md|rst|txt|markdown))?',f,re.I)),None)
    if not readme:
        raise UpdateError('no root README')
    raw=file_text(api,repo,nodes[readme])
    if not raw.strip():
        raise UpdateError('empty README')
    docs={}
    paths=[p for p in DOCS if p in files]
    subs={}
    for path in ADDITIONAL.get(repo.lower(),[]):
        folder=nodes
        parent=''
        for part in path.split('/')[:-1]:
            parent+=part+'/'
            if part not in folder or folder[part]['type']!='tree':
                raise UpdateError('missing app folder')
            if parent not in subs:
                subs[parent]=tree(api,repo,folder[part]['sha'])[1]
            folder=subs[parent]
        name=path.split('/')[-1]
        if name not in folder:
            raise UpdateError('missing selected app file')
        nodes[path]=folder[name]
        files.append(path)
        if name in DOCS:
            paths.append(path)
    for path in paths:
        text=file_text(api,repo,nodes[path])
        if not text.strip():
            raise UpdateError('empty manifest')
        if path.endswith('pom.xml'):
            facts='spring-boot' if 'spring-boot' in text else ''
        else:
            facts=extract(path,text)
        if len(facts)>48000:
            raise UpdateError('oversized manifest')
        docs[path]=facts
    result=dict(tree=sha,asof=today,files=files,docs=docs,headings=heading_list(raw))
    if include_languages:
        result['languages']=api.get('repos/'+repo+'/languages')
        if not result['languages']:
            raise UpdateError('missing language stats')
    return result


def recent_issues(previous,today):
    return [s for s in previous.get('issues',[]) if 0<(
        date.fromisoformat(today)-date.fromisoformat(s['date'])).days<KEEP_DAYS]


def valid(raw):
    return isinstance(raw,dict) and raw.get('version')==1 and bool(raw.get('issues'))


def normalize_feed(data):
    def normalized(row):
        return dict(row,report=normalize_report(row['report'])) if row.get('report') else row
    return dict(data,
                **({'top':[normalized(row) for row in data['top']]} if 'top' in data else {}),
                curated={key:normalized(row) for key,row in data['curated'].items()},
                issues=[dict(issue,items=[normalized(row) for row in issue['items']])
                        for issue in data['issues']])


def refresh(api,previous,now,news_only=False):
    now=now.astimezone(CHINA)
    today=now.date().isoformat()
    sources=base_repos()
    demos={s['repo'].lower() for s in load_js(JS/'snapshots.js')}
    history=recent_issues(previous,today)
    excluded=set(sources)|set(load_js(JS/'catalog.js'))|{'facebook/react'}|{
        s['repo'].lower() for i in history for s in i['items']}
    top=top_stars(api,today)
    previous_top={r['repo'].lower():r for r in previous.get('top',[])}
    excluded.update(r['repo'].lower() for r in top)
    picks=discover(api,today,excluded)
    print(f'{len(picks)} suitable projects in search',flush=True)
    if len(picks)<MIN_NEWS:
        raise UpdateError('not enough distinct new projects')
    old=previous.get('curated',{})
    last=previous.get('issues',[{}])[0]
    cache={s['repo'].lower():s for s in last.get('items',[])}
    failed=(UpdateError,KeyError,ValueError,TypeError,AttributeError)
    def for_chart(row):
        key=row['repo'].lower()
        prior=previous_top.get(key,{})
        if key in sources:
            return row  # The curated snapshot is already stored separately.
        old_report=prior.get('report')
        try:
            current=report(api,row['repo'],today,old_report)
        except failed:
            # An absent README or manifest does not change the cumulative star ranking.
            current=old_report or dict(asof=today,files=[],docs={},headings='',metadataOnly=True)
        return dict(row,report=current)

    def for_news(row):
        try:
            repo=row['repo']
            files=report(api,repo,today,cache.get(repo.lower(),{}).get('report'))
            if not credible(files['files']):
                return None
            return dict(row,report=files)
        except failed:
            return None

    def for_feature(pair):
        key,repo=pair
        prior=old.get(key,{})
        try:
            current=stats(api.get('repos/'+repo),today)
            if current['repo'].lower()!=key:
                raise UpdateError('repository renamed, review required')
            if prior.get('asof') and prior['asof']<today:
                current['priorStars']=prior['stars']
                current['priorDate']=prior['asof']
            elif 'priorDate' in prior:
                current.update(priorDate=prior['priorDate'],priorStars=prior['priorStars'])
        except failed:
            return key,prior
        try:
            current['report']=report(api,repo,today,prior.get('report'),key in demos)
        except failed:
            if prior.get('report'):
                current['report']=prior['report']
        return key,current

    items=[]
    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
        top=list(pool.map(for_chart,top))
        if news_only:
            curated=old
        else:
            curated={k:v for k,v in pool.map(for_feature,sources.items()) if v}
        for start in range(0,min(165,len(picks)),6):
            items.extend(x for x in pool.map(for_news,picks[start:start+6]) if x)
            if len(items)>=EDITION_SIZE:
                break
        if len(items)<MIN_NEWS:
            raise UpdateError('insufficient complete new reports')
        items=items[:EDITION_SIZE]
    checked=sum(v.get('asof')==today for v in curated.values())
    fresh=sum(v.get('report',{}).get('asof')==today for v in curated.values())
    if not news_only and (checked<len(sources)*.75 or fresh<len(sources)*.65):
        raise UpdateError(f'incomplete featured refresh ({checked} metadata, {fresh} reports)')
    issue=dict(date=today,at=now.isoformat(timespec='minutes'),items=items)
    return dict(version=1,top=top,issues=[issue,*history],curated=curated)


def save(data,path):
    # Commit the whole edition only after every required check has finished.
    if not valid(data) or len(data['issues'][0]['items'])<MIN_NEWS:
        raise UpdateError('invalid edition')
    if 'top' in data and not chart_valid(data['top']):
        raise UpdateError('incomplete or unsorted star ranking')
    data=normalize_feed(data)
    write_data(data,path,'dailyFeed',4700000)


def write_data(data,path,variable,limit):
    """Escape untrusted strings before embedding, and replace the prior file atomically."""
    text=json.dumps(data,ensure_ascii=False,separators=(',',':'),allow_nan=False)
    text=text.replace('<','\\u003c').replace('>','\\u003e').replace('\u2028','\\u2028').replace('\u2029','\\u2029')
    if len(text.encode('utf-8'))>limit:
        raise UpdateError('data exceeds size limit')
    with tempfile.NamedTemporaryFile('w',encoding='utf-8',dir=path.parent,delete=False) as handle:
        tmp=Path(handle.name)
        handle.write('window.'+variable+'='+text+';\n')
    try:
        if load_js(tmp)!=data:
            raise UpdateError('round-trip validation failed')
        tmp.chmod(0o644)
        os.replace(tmp,path)
    finally:
        tmp.unlink(missing_ok=True)


def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--force',action='store_true',help='Replace the current edition even if already published today.')
    parser.add_argument('--preview',action='store_true',help='Try just the new-project section in a local cache file.')
    args=parser.parse_args()
    previous=load_js(OUTPUT) if OUTPUT.is_file() else {}
    now=datetime.now(CHINA)
    if not args.force and not args.preview and valid(previous) and chart_valid(previous.get('top',[])) and previous['issues'][0]['date']==now.date().isoformat():
        print('An edition already exists for this date.')
        return
    api=GitHub()
    data=refresh(api,previous,now,args.preview)
    dst=OUTPUT
    if args.preview:
        dst=ROOT/'tools/.cache/daily-preview.js'
        dst.parent.mkdir(exist_ok=True,parents=True)
    save(data,dst)
    top=data['issues'][0]
    count=len(top['items'])
    featured=data['curated']
    metadata=sum(x.get('asof')==top['date'] for x in featured.values())
    reports=sum(x.get('report',{}).get('asof')==top['date'] for x in featured.values())
    featured_status='预览，未刷新精选' if args.preview else f'刷新 {metadata} 份精选资料和 {reports} 份目录快照'
    line=f"GitGuide {top['date']} · 星数榜 {len(data['top'])} 个项目 · 另收录 {count} 个项目 · {featured_status} · {api.requests} 次请求"
    print(line)
    if os.environ.get('GITHUB_STEP_SUMMARY'):
        with open(os.environ['GITHUB_STEP_SUMMARY'],'a',encoding='utf-8') as out:
            print(line,file=out)
    if not args.preview:
        stale=[repo for repo in base_repos() if featured.get(repo,{}).get('report',{}).get('asof')!=top['date']]
        if stale:
            print('::warning::Older reports retained for '+', '.join(stale))


if __name__=='__main__':
    try:
        main()
    except (UpdateError,subprocess.SubprocessError,OSError) as exc:
        print('Daily update failed. Previous version retained.',str(exc) if isinstance(exc,UpdateError) else type(exc).__name__,file=sys.stderr)
        sys.exit(1)
