"""Refresh small public topic samples for local search. No visitor input or repository code."""
import argparse
from datetime import date, datetime
import json
import re
import subprocess
import time

from daily import CHINA, GitHub, JS, OMIT, UpdateError, clean, load_js, public, search, write_data

OUTPUT=JS/'search-index.js'
LIMIT=24
SKIP=re.compile(r'\bawesome\b|curated (?:list|collection)|list of (?:tools|projects)|'
                r'jav\b|adult content|onlyfans|deepfake|face[- ]?swap|system.prompts.leaks|gpt4free|'
                r'red team|shell access|reverse shell|watermark.remov|hiring.without.whiteboard|'
                r'jailbrok|no longer maintained|unmaintained|deprecated|停止维护|'
                r'去水印|盗版|换脸|木马|外挂|翻墙|偷拍|窃取|'
                r'资源汇总|资源合集|合集大全|编程作业|毕业设计|课程设计|(?:my |our )?first project',re.I)


def terms():
    # Only load our own static dictionary. It does not need a browser or the index.
    raw=subprocess.check_output(['node','-e',
        "global.GG={};require('./finder.js');process.stdout.write(JSON.stringify(GG.searchTopics))"],
        cwd=JS,timeout=10)
    values=json.loads(raw)
    if not values or len(set(values))!=len(values) or not all(
            re.fullmatch(r'(?:topic:)?[a-z0-9 -]{2,55}',q) for q in values):
        raise UpdateError('invalid topic configuration')
    return values


def select(rows):
    found={}
    for row in rows:
        if not public(row) or row.get('fork') or row.get('archived') or row['stargazers_count']<10:
            continue
        repo=row['full_name']
        description=clean(row.get('description'),260)
        topics=[clean(t,50) for t in (row.get('topics') or [])[:20]]
        license_id=(row.get('license') or {}).get('spdx_id')
        clues=repo+' '+description+' '+' '.join(topics)
        if (not license_id or license_id in ('NOASSERTION','NONE') or len(description)<10
                or (not row.get('language') and 'portable' in topics)
                or SKIP.search(clues) or OMIT.search(clues)):
            continue
        found[repo.lower()]=dict(repo=repo,description=description,topics=topics,
                                stars=row['stargazers_count'],language=clean(row.get('language'),40))
    return sorted(found.values(),key=lambda item:-item['stars'])[:LIMIT]


def refresh(api,prior,queries,today,full=False,delay=2.2):
    current={q:prior[q] for q in queries if q in prior}
    for i,q in enumerate(queries):
        # Each weekday updates its own slice. A failing topic cannot starve the others.
        if q in current and not full and (current[q]['asof']==today or i%7!=date.fromisoformat(today).weekday()):
            continue
        if api.requests:
            time.sleep(delay)
        try:
            items=select(search(api,q))
            if len(items)<3:
                raise UpdateError('sparse topic')
            current[q]=dict(asof=today,items=items)
            print(q,len(items),flush=True)
        except (UpdateError,KeyError,ValueError,TypeError,AttributeError) as exc:
            print('::warning::Retaining previous topic:',q,flush=True)
            if isinstance(exc,UpdateError) and 'rate limit' in str(exc):
                break
    return current


def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--all',action='store_true',help='Also collect topics outside the daily rotation.')
    args=parser.parse_args()
    today=datetime.now(CHINA).date().isoformat()
    prior=load_js(OUTPUT) if OUTPUT.exists() else {}
    current=refresh(GitHub(),prior,terms(),today,args.all)
    if current and current!=prior:
        write_data(current,OUTPUT,'projectIndex',900000)
    unique={r['repo'].lower() for group in current.values() for r in group['items']}
    print('Topic search:',len(current),'topics,',len(unique),'distinct repositories')


if __name__=='__main__':
    main()
