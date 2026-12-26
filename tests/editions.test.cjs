const {test}=require('node:test');
const assert=require('node:assert/strict');
global.window=global;
for(const src of ['snapshots','daily','editions','analyze','catalog','evidence','pixels','shelf','briefs','insights','lessons','starters','tutorial'])require('../site/js/'+src+'.js');
const ui={read:()=>'mac',openLink:()=>''};
const dayMs=86400000;
function checkDocs(docs){
  for(const [p,raw] of Object.entries(docs)){
    if(!p.endsWith('package.json'))continue;
    const scripts=JSON.parse(raw).scripts||{};
    assert(Object.keys(scripts).every(k=>['dev','start','serve','preview','build'].includes(k)));
    assert(Object.values(scripts).every(v=>v==='declared'));
  }
}
test('the star ranking contains exactly 100 distinct public projects in descending order',()=>{
  const ids=new Set();
  assert.equal(editions.top.length,100);
  for(const [i,row] of editions.top.entries()){
    const key=row.repo.toLowerCase();
    assert(!ids.has(key));ids.add(key);
    assert.equal(GG.parseRepo(row.repo),row.repo);
    assert.equal(row.asof,editions.issues[0].date);
    assert.equal(row.origin,'popular');
    assert(!row.archived&&Number.isInteger(row.stars)&&row.stars>1000);
    if(i)assert(row.stars<=editions.top[i-1].stars);
    const d=GG.analyze(GG.snapshot(row.repo));
    assert(d.insight.headline&&scenes[d.insight.art]&&GG.snapshotRoute(key),key);
    assert(GG.instructions(d,ui).steps.length>0,key);
    checkDocs(d.docs);
  }
  assert(editions.issues[0].items.every(row=>!ids.has(row.repo.toLowerCase())));
});
test('each daily project has a distinct, dated and usable snapshot',()=>{
  assert(editions.issues.length>0&&editions.issues.length<=7);
  const seen=new Set(GG.shelf.map(n=>n.repo.toLowerCase()));
  let previous='9999-01-01';
  for(const issue of editions.issues){
    assert(issue.date<previous);
    assert.equal(issue.at.slice(0,10),issue.date);
    assert(issue.at.endsWith('+08:00'));
    assert(Number.isFinite(Date.parse(issue.at)));
    assert(Date.parse(editions.issues[0].date)-Date.parse(issue.date)<7*dayMs);
    previous=issue.date;
    assert(issue.items.length>=4&&issue.items.length<=100);
    assert(issue.items.every((r,i,a)=>i===0||r.stars<=a[i-1].stars));
    for(const row of issue.items){
      const id=row.repo.toLowerCase();
      assert(!seen.has(id));seen.add(id);
      assert(['new','active'].includes(row.origin));
      assert.equal(row.asof,issue.date);
      const activity=Date.parse(issue.date)-Date.parse(row.origin==='new'?row.created:row.updated);
      assert(activity>=0&&activity<7*dayMs,id);
      assert(row.license&&row.license!=='NOASSERTION');
      assert.equal(GG.parseRepo(row.repo),row.repo);
      assert.equal(GG.snapshotRoute(id),'snapshot/'+row.repo);
      const d=GG.analyze(editions.report(row));
      assert.equal(d.snapshot,issue.date);
      assert.equal(d.stars,row.stars);
      assert(d.daily&&!d.insight.curated&&d.readme&&d.paths.length);
      assert(scenes[d.insight.art]&&!d.insight.unknown,id);
      assert(GG.instructions(d,ui).steps.length>=2);
      checkDocs(row.report.docs);
    }
  }
});
test('featured and fallback packages only contain script markers',()=>{
  for(const row of Object.values(editions.featured)){
    if(row.report)checkDocs(row.report.docs);
  }
  for(const row of Object.values(projectFiles))checkDocs(row.docs);
  for(const row of samples)checkDocs(row.docs);
});
test('refresh never changes the identity of the curated projects or their alias',()=>{
  assert.equal(GG.shelf.length,38);
  assert.equal(GG.examples.length,6);
  for(const item of GG.shelf){
    const name=item.repo.toLowerCase(), source=editions.featured[name];
    const d=GG.analyze(GG.snapshot(item.repo));
    if(source){
      assert.equal(item.stars,source.stars);
      assert.equal(item.asof,source.asof);
    }
    assert(d.insight.curated&&d.paths.length&&d.stack.length&&!d.daily,name);
    assert(GG.instructions(d,ui).steps.length>=3,name);
  }
  assert.equal(GG.snapshot('zhayujie/ChatGPT-on-WeChat').repo,'zhayujie/CowAgent');
});
test('daily notes stay readable when GitHub is unreachable',async t=>{
  const repo=editions.issues[0].items[0].repo;
  const orig=global.fetch;
  t.after(()=>global.fetch=orig);
  global.fetch=async()=>new Response('{}',{status:403});
  const raw=await GG.getRepo(repo,new AbortController().signal);
  assert(raw.fallback&&raw.snapshot&&raw.daily);
  assert.equal(raw.repo,repo);
});
