"""No-network checks for retries, history, selection and fail-closed publishing."""
from pathlib import Path
from datetime import datetime,timedelta
import json
import sys
import tempfile
import unittest
from unittest.mock import patch
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'tools'))
import daily
import pages
import build
import search_index

NOW=datetime(2026,12,28,7,17,tzinfo=daily.CHINA)
TODAY=NOW.date().isoformat()
def metadata(name='demo/public',**extra):
    row=dict(full_name=name,private=False,visibility='public',archived=False,fork=False,
             description='An open source note taking app',stargazers_count=503,
             pushed_at=TODAY+'T00:15:00Z',created_at=TODAY+'T00:00:00Z',license={'spdx_id':'MIT'})
    return {**row,**extra}

class API:
    def get(self,path):
        if path.startswith('search/'):
            if 'stars%3A%3E1000' in path:
                return {'items':[metadata('leader/item'+str(i),stargazers_count=5000+i) for i in range(100)]}
            raise daily.UpdateError('empty search')
        return metadata(path.split('repos/')[-1])

def fake_report(api,repo,today,*args):
    files=['README.md','LICENSE','app/','src/','docs/','tests/','main.py']
    return dict(asof=today,tree='verified',files=files,headings='## Usage',docs={})

class DailyTests(unittest.TestCase):
    def test_top_100_are_complete_and_sorted_even_when_sources_overlap(self):
        chart=daily.top_stars(API(),TODAY)
        self.assertTrue(daily.chart_valid(chart))
        self.assertEqual([r['stars'] for r in chart],list(range(5099,4999,-1)))
        self.assertFalse(daily.chart_valid(chart[:99]))
        self.assertFalse(daily.chart_valid(chart[::-1]))
        self.assertFalse(daily.chart_valid([chart[0],*chart[:-1]]))
        with patch.object(daily,'search',return_value=[metadata()]*100):
            with self.assertRaises(daily.UpdateError):daily.top_stars(API(),TODAY)
        with patch.object(daily,'discover',return_value=[daily.stats(metadata('new/repo'+str(i)),TODAY) for i in range(100)]),patch.object(daily,'report',fake_report):
            second=daily.refresh(API(),{'top':chart},NOW,news_only=True)
        self.assertEqual(len(second['issues'][0]['items']),100)
        self.assertEqual([r['repo'] for r in second['top']],[r['repo'] for r in chart])

    def test_site_deploy_checks_date_and_limits_public_files(self):
        source=pages.sources()
        with patch.object(pages,'datetime') as clock:
            clock.now.return_value=NOW+timedelta(days=36500)
            with self.assertRaises(ValueError):pages.bundle(source)
        public=pages.bundle(source,require_today=False)
        self.assertRegex(public['index.html'].decode(),r'js/daily\.js\?v=[a-f0-9]{12}')
        self.assertEqual(set(public),set(source)|{'edition.json','learn.html'})
        course=public['learn.html'].decode()
        self.assertIn('data-course-entry',course)
        self.assertNotIn('daily.js',course)
        self.assertNotIn('search-index.js',course)
        self.assertRegex(public['index.html'].decode(),r'js/search-index\.js\?v=[a-f0-9]{12}')
        for name in pages.COURSE_SCRIPTS:
            self.assertIn(name+'?v=',course)
        self.assertTrue(all(name in ('style.css','index.html','learn.html','edition.json') or name.startswith(('assets/','js/'))
                            for name in public))
        self.assertEqual(json.loads(public['edition.json'])['date'],daily.load_js(daily.OUTPUT)['issues'][0]['date'])
        source['js/daily.js']=b'window.dailyFeed={description:"assets/fake.png"};'
        self.assertIn('assets/fake.png',build.portable(source))

    def test_search_index_matches_public_query_list_and_stays_small(self):
        index=daily.load_js(search_index.OUTPUT)
        self.assertEqual(set(index),set(search_index.terms()))
        self.assertNotIn('<',search_index.OUTPUT.read_text())
        for group in index.values():
            rows=group['items']
            self.assertTrue(3<=len(rows)<=search_index.LIMIT)
            self.assertEqual(len(rows),len(set(r['repo'].lower() for r in rows)))
            self.assertTrue(all(daily.NAME.fullmatch(r['repo']) and r['description'] and r['stars']>=10 for r in rows))
            self.assertTrue(all(a['stars']>=b['stars'] for a,b in zip(rows,rows[1:])))
            self.assertEqual(datetime.fromisoformat(group['asof']).date().isoformat(),group['asof'])

    def test_search_rotates_and_preserves_previous_topics_on_failure(self):
        keys=['topic:r'+str(i) for i in range(14)]
        prior={q:dict(asof='2026-12-27',items=[dict(repo='demo/old')]) for q in keys}
        records=[metadata('demo/r'+str(i)) for i in range(4)]
        class Search:
            requests=0
        api=Search()
        with patch.object(search_index,'search',side_effect=[daily.UpdateError('incomplete'),records]) as lookup:
            current=search_index.refresh(api,prior,keys,TODAY,delay=0)
            self.assertEqual(lookup.call_count,2)
        self.assertEqual(current[keys[0]],prior[keys[0]])
        self.assertEqual(current[keys[7]]['asof'],TODAY)
        with patch.object(search_index,'search',return_value=[]) as lookup:
            self.assertEqual(search_index.refresh(api,current,keys,TODAY,delay=0),current)
            self.assertEqual(lookup.call_count,1)
        rejected=[metadata('demo/bad',**attrs) for attrs in
            ({'private':True},{'archived':True},{'disabled':True},{'fork':True},{'license':None},
             {'description':'cracked free download'},{'description':'no longer maintained'})]
        self.assertEqual(len(search_index.select(records+rejected+[metadata('Demo/R0')])),4)

    def test_selection(self):
        self.assertTrue(daily.allowed(metadata(),TODAY,set()))
        for change in ({'visibility':'private'},{'private':True},{'fork':True},{'archived':True},{'disabled':True},
                       {'full_name':'aaa/run-full'},{'description':'Click for cracked download'},
                       {'topics':['keygen']},{'license':{}},{'stargazers_count':19},{'full_name':'../bin'},
                       {'created_at':'2026-12-20'}):
            self.assertFalse(daily.allowed(metadata(**change),TODAY,set()),change)
        self.assertTrue(daily.allowed(metadata(created_at='2024-01-01'),TODAY,set(),True))
        self.assertFalse(daily.allowed(metadata(),TODAY,{'demo/public'}))
        self.assertEqual(len(daily.candidates([metadata(),metadata('Demo/Public')],TODAY,set())),1)
        self.assertFalse(daily.credible(['LICENSE','README.md','index.html','files/']))
        self.assertFalse(daily.credible(['LICENSE','src/','install.exe','README.md','docs/','package.json','app/']))

    def test_rolling_history_and_date_boundary(self):
        past=[dict(date=(NOW-timedelta(days=n)).date().isoformat(),items=[]) for n in range(10)]
        keep=daily.recent_issues(dict(issues=past),TODAY)
        self.assertEqual(keep,past[1:7])
        self.assertEqual(datetime.fromisoformat('2026-12-27T23:17:00+00:00').astimezone(daily.CHINA),NOW)
        row=metadata(created_at='2026-12-21T16:00:00Z',pushed_at='2026-12-27T17:00:00Z')
        self.assertTrue(daily.allowed(row,TODAY,set()))
        self.assertEqual(daily.stats(row,TODAY)['updated'],TODAY)
        row['created_at']='2026-12-21T15:59:59Z'
        self.assertFalse(daily.allowed(row,TODAY,set()))

    def test_replacing_today_excludes_only_recent_editions_and_all_aliases(self):
        previous={'issues':[dict(date=(NOW-timedelta(days=n)).date().isoformat(),
                                 items=[dict(repo='Demo/R'+str(n))]) for n in range(8)]}
        rows=[daily.stats(metadata('demo/r'+str(i)),TODAY) for i in (0,7,8,9)]
        with patch.object(daily,'discover',return_value=rows) as search,patch.object(daily,'report',fake_report):
            data=daily.refresh(API(),previous,NOW,news_only=True)
        excluded=search.call_args.args[2]
        self.assertTrue({'demo/r1','demo/r6','zhayujie/chatgpt-on-wechat','facebook/react'}<=excluded)
        self.assertIn('leader/item99',excluded)
        self.assertFalse({'demo/r0','demo/r7'}&excluded)
        self.assertEqual(len(data['issues']),7)
        self.assertEqual(data['issues'][1:],previous['issues'][1:7])

    def test_empty_search_does_not_publish(self):
        with self.assertRaises(daily.UpdateError):
            daily.refresh(API(),{},NOW)
        with tempfile.TemporaryDirectory() as tmp:
            path=Path(tmp)/'data.js'
            path.write_text('prior')
            with self.assertRaises(daily.UpdateError):daily.save({'version':1,'issues':[]},path)
            self.assertEqual(path.read_text(),'prior')

    def test_json_data_escaped_and_roundtrips(self):
        with tempfile.TemporaryDirectory() as tmp:
            path=Path(tmp)/'data.js'
            items=[dict(description=text) for text in ['</script><img src=x>','&','中文','\u2028']]
            data=dict(version=1,curated={},issues=[dict(items=items)])
            daily.save(data,path)
            self.assertNotIn('<',path.read_text())
            self.assertEqual(daily.load_js(path),data)

    def test_unchanged_tree_needs_only_one_request(self):
        class Tree:
            def get(self,path):
                self.last=path
                return {'sha':'verified','tree':[{'path':'README.md','type':'blob'}]}
        t=Tree()
        prev=fake_report(None,'demo/test','2026-12-25')
        prev['docs']['app/package.json']=json.dumps({'scripts':{'dev':'old command','other':'unwanted'}})
        r=daily.report(t,'demo/test',TODAY,prev)
        self.assertEqual(t.last,'repos/demo/test/git/trees/HEAD')
        self.assertEqual(r['asof'],TODAY)
        self.assertEqual(prev['asof'],'2026-12-25')
        self.assertEqual(json.loads(r['docs']['app/package.json'])['scripts'],{'dev':'declared'})
        self.assertNotIn('declared',prev['docs']['app/package.json'])

    def test_all_saved_reports_are_normalized(self):
        row=dict(report=fake_report(None,'demo/test',TODAY))
        row['report']['docs']={'package.json':'{"scripts":{"start":"legacy command"}}'}
        data=dict(version=1,curated={'demo/test':row},issues=[dict(items=[row]*4),dict(items=[row]*4)])
        with tempfile.TemporaryDirectory() as tmp:
            path=Path(tmp)/'feed.js'
            daily.save(data,path)
            self.assertNotIn('legacy command',path.read_text())
            self.assertEqual(path.read_text().count('declared'),9)
            self.assertEqual(daily.normalize_feed(daily.load_js(path)),daily.load_js(path))

    def test_daily_refresh_preserves_previous_files_on_one_failure(self):
        repo='localsend/localsend'
        other='ollama/ollama'
        previous={'curated':{repo:{'report':fake_report(None,repo,'2026-12-25'),'asof':'2026-12-25','stars':500}}}
        rows=[daily.stats(metadata('demo/r'+str(i)),TODAY) for i in range(12)]
        def partial(api,name,*args):
            if name==repo:raise daily.UpdateError('missing files')
            return fake_report(api,name,*args)
        with patch.object(daily,'discover',return_value=rows),patch.object(daily,'report',side_effect=partial):
            current=daily.refresh(API(),previous,NOW)
        self.assertEqual(current['curated'][repo]['report']['asof'],'2026-12-25')
        self.assertEqual(current['curated'][repo]['asof'],TODAY)
        self.assertEqual(current['curated'][repo]['priorStars'],500)
        self.assertEqual(current['curated'][other]['report']['asof'],TODAY)
        self.assertEqual(len(current['issues'][0]['items']),12)
        def no_featured(api,name,*args):
            if not name.startswith('demo/'):raise daily.UpdateError('unavailable')
            return fake_report(api,name,*args)
        with patch.object(daily,'discover',return_value=rows),patch.object(daily,'report',side_effect=no_featured):
            with self.assertRaises(daily.UpdateError):daily.refresh(API(),previous,NOW)

if __name__=='__main__':
    unittest.main()
