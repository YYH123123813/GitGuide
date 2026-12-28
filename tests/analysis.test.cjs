const {test}=require('node:test');
const assert=require('node:assert/strict');
global.window=global;
require('../site/js/search-index.js');
for (const src of ['icons','snapshots','analyze','catalog','evidence','pixels','shelf','insights','finder','first-use','course','workshop','practice','lessons','starters','tutorial']) require('../site/js/'+src+'.js');
const {parseRepo,analyze,instructions}=GG;
test('the downloadable page is self-contained with escaped text on every palette',()=>{
 for(const tone of [0,1,2]){
   const html=GG.makeDocument({title:'你好 <img src=x>',sub:'<b>世界</b>',tone},GG.html);
   assert.match(html,/<h1>你好 &lt;img src=x&gt;<\/h1>/);
   assert.match(html,/<p>&lt;b&gt;世界&lt;\/b&gt;<\/p>/);
   assert.doesNotMatch(html,/<script|<img|<iframe|<b>|undefined|<[^>]+\s(?:src|href)=/i);
 }
});
test('a natural request ranks its tool ahead of incidental mentions, even after shuffling',()=>{
 const goals=[
  ['我想把手机里的照片传到电脑上','LocalSend'],['两台手机互传','LocalSend'],['传视频','LocalSend'],
  ['免费录屏','OBS Studio'],['我想剪视频','Kdenlive'],['我想把视频里的声音转成字幕','Whisper'],
  ['合并两个ＰＤＦ','Stirling PDF'],['PDF 合并','Stirling PDF'],['在线画图','Excalidraw'],
  ['组织架构图','draw.io'],['零基础怎么学编程','freeCodeCamp'],['背单词','Anki'],
  ['整理手机照片','Immich'],['离线聊天','Ollama'],['苹果手机','LocalSend']
 ];
 for(const [query,expected] of goals)assert.equal(GG.findProjects([...GG.shelf].reverse(),query)[0]?.name,expected,query);
 assert.equal(GG.findLesson('github怎么下载软件').id,'download');
 assert.equal(GG.findProjects(GG.shelf,'在线使用').length,7);
 assert.equal(GG.findProjects(GG.shelf,'我只想下载软件').length,11);
 assert.deepEqual(GG.findProjects(GG.shelf,'xxxxyyyyzzzz'),[]);
});
test('topic searches offer distinct choices beyond the first guide without a GitHub request',()=>{
 const shelf=GG.shelf;
 const ids=new Set(shelf.map(r=>r.repo.toLowerCase()));
 const all=[...shelf,...[...GG.directory.values()].filter(r=>!ids.has(r.repo.toLowerCase()))];
 for(const [q,term,first] of [
  ['我想把手机里的照片传到电脑上','topic:file-transfer','LocalSend'],
  ['免费录屏','topic:screen-recorder','OBS Studio'],
  ['我想剪视频','topic:video-editor','Kdenlive'],
  ['把视频里的声音转成字幕','whisper subtitle','Whisper']
 ]){
   assert.equal(GG.searchPlan(q).term,term);
   const hits=GG.findProjects(all,q);
   assert.equal(hits[0]?.name,first,q);
   assert.ok(hits.filter(x=>!x.curated).length>=3,q);
   assert.equal(new Set(hits.map(x=>x.repo.toLowerCase())).size,hits.length);
   assert.ok(hits.some(x=>x.matches?.has(term)),term);
 }
});
test('Chinese wording, direction, exact project name, private input and topic precision',()=>{
 for(const [q,term] of [
   ['手机照片导入电脑','topic:file-transfer'],['想把手机拍的视频剪成短片','topic:video-editor'],
   ['提取图片上的字','topic:ocr'],['去除照片的背景','topic:background-removal'],
   ['图片转PDF','topic:image-to-pdf'],['ＰＤＦ 转图片','topic:pdf-to-image'],
   ['能不能把文本变成语音','topic:text-to-speech'],['我想学 Python','topic:learn-python'],
   ['我想学 JavaScript','javascript tutorial'],['我想翻译视频字幕','subtitle translation'],
   ['安卓手机录屏','android screen recorder'],['iPhone 上录屏','ios screen recorder'],
   ['有没有免费开源的气象雷达软件','气象雷达'],['Spaced Project','Spaced Project']
 ])assert.equal(GG.searchPlan(q).term,term,q);
 assert.equal(GG.searchPlan('contact@example.org 录屏').term,'topic:screen-recorder');
 assert.equal(GG.topicLink('contact@example.org 录屏'),'#search/screen-recorder');
 assert.equal(GG.topicExample('screen-recorder'),'免费录屏');
 assert.equal(GG.topicLink('contact@example.org'),'');
 assert.equal(GG.topicExample('private-value'),undefined);
 assert.equal(GG.searchPlan('contact@example.org').canSend,false);
 assert.equal(GG.searchPlan('密码=我不想提供给别人').canSend,false);
 assert.equal(GG.searchPlan('词'.repeat(151)).canSend,false);
 const one={repo:'example/Screen-Recorder',name:'Screen-Recorder',topics:['screen-recorder'],description:'Screen recording for Windows'};
 const two={...one,repo:'another/recorder',name:'recorder',description:'Screen recording on Linux'};
 assert.equal(GG.findProjects([two,one],'用 Windows 录屏')[0],one);
 assert.equal(GG.findProjects([...GG.shelf,one],'screen-recorder')[0],one);
 assert.equal(GG.findProjects([{repo:'mock/remote',description:'Remote desktop management',topics:['file-transfer']}],'手机传照片').length,0);
 const phone={repo:'example/phone',description:'File transfer between Android and Windows',stars:120};
 const consoleApp={repo:'example/console',description:'File transfer for a game console',stars:10000};
 const sdk={repo:'example/sdk',description:'Cross-platform file transfer library',stars:20000};
 assert.deepEqual(GG.findProjects([sdk,consoleApp,phone],'手机传照片',{fromGitHub:true}),[phone,sdk]);
 assert.deepEqual(GG.findProjects([sdk,consoleApp,phone],'niche phrase',{fromGitHub:true}),[sdk,consoleApp,phone]);
});
test('all featured notes and their reports have the same three-step tutorial',()=>{
 const ui={h:GG.html,read:()=>({})};
 for(const note of GG.shelf){
   const guide=GG.firstUse(note,ui);
   assert.equal((guide.match(/type="checkbox"/g)||[]).length,3,note.name);
   assert.equal(guide,GG.firstUse(GG.analyze(GG.snapshot(note.repo)).insight,ui));
   assert.equal(GG.firstUse({...note,curated:false},ui),'');
 }
});
const analysis=(docs,extra={})=>analyze({repo:'user/demo',files:Object.keys(docs),docs,...extra});
const guidance=(docs,platform='mac')=>instructions(analysis(docs),{read:()=>platform,openLink:()=>''}).steps.map(s=>s.command).join('\n');
test('each beginner lesson has four complete steps, a glossary, troubleshooting and a goal on every OS',()=>{
 const ids=['link','choose','download','account','create','terminal','clone','run','issue','fork','pr','pages'];
 assert.deepEqual(GG.course.map(item=>item.id),ids);
 assert.equal(typeof GG.practice,'function');
 for(const lesson of GG.course){
   assert(lesson.title&&lesson.minutes>0&&lesson.goal&&lesson.terms.length);
   for(const term of lesson.terms){
     let found=false;
     GG.word(term,{h:GG.html,popup:()=>{found=true}});
     assert(found,term);
   }
   for(const platform of ['win','mac','linux']){
     const body=lesson.render({platform,link:(url,label)=>label+' '+url,code:GG.html,
       terminal:'示例终端',ui:{osSelect:'切换系统'}});
     assert.equal(body.steps.length,4);
     assert(body.done&&body.help.length===2&&body.help.every(Boolean));
     assert(body.steps.every(row=>row.length>=2&&row.every(s=>typeof s==='string'&&s.trim())));
     const output=JSON.stringify(body);
     assert.doesNotMatch(output,/undefined|\[object Object\]/);
     if(['terminal','run'].includes(lesson.id))assert.match(output,/示例终端/);
     if(lesson.id==='run')assert(output.includes((platform==='win'?'py':'python3')+' -m http.server 8000 --bind 127.0.0.1'));
   }
 }
});
test('recognize project, SSH, branch and file links',()=>{
 for(const value of ['owner/repo','https://github.com/owner/repo.git','git@github.com:owner/repo.git','github.com/owner/repo/tree/main/sub','https://github.com/owner/repo/blob/v1/doc.md?raw=1#abc'])assert.equal(parseRepo(value),'owner/repo');
});
test('reject non-repositories',()=>{
 for(const value of ['','https://github.com/name','https://other.example/a/b','https://github.com.evil.example/a/b','https://github.com/topics/ai','file:///a/b','https://user:pass@github.com/a/b'])assert.throws(()=>parseRepo(value));
});
test('shared links extract only the public owner/repository and correct common mistakes',()=>{
 const parse=GG.pastedRepo;
 assert.equal(parse('试试这个：https://github.com/localsend/localsend/releases/latest?from=video 。'),'localsend/localsend');
 assert.equal(parse('github.com/vuejs/core。'),'vuejs/core');
 assert.equal(parse('git@github.com:vuejs/core.git'),'vuejs/core');
 assert.throws(()=>parse('https://github.com/'),/首页/);
 assert.throws(()=>parse('https://github.com/vuejs'),/个人/);
 assert.throws(()=>parse('someone.github.io/software/'),/发布好的网页/);
 assert.throws(()=>parse('https://github.com/a/b https://github.com/x/y'),/多个网址/);
 for(const s of ['https://example.org/a/b','https://github.com.example.org/a/b','试试 https://name:secret@github.com/foo/bar'])assert.throws(()=>parse(s));
});
test('common problems have local, actionable hints without accepting unknown diagnoses',()=>{
 const samples=[
  ['只有 Source code','安装包'],['证书 SSL 错误，下载失败','安全检查'],['404','找不到项目'],
  ['HTTP 429','访问次数'],['ERR_CONNECTION_RESET','打不开'],['EADDRINUSE','端口'],
  ['No such file or directory','目录'],['command not found','命令'],['ModuleNotFoundError','组件'],['permission denied','权限']
 ];
 for(const [msg,topic] of samples){
  const [,title,text,action,target]=GG.matchProblem(msg);
  assert(title.includes(topic)&&text&&action,msg);
  assert(target==='discover'||GG.course.some(l=>l.id===target));
 }
 assert.equal(GG.matchProblem('xxxxyyyy'),null);
});
test('use the declared package manager and only existing npm scripts',()=>{
 const docs={'package.json':JSON.stringify({scripts:{start:'node server.js'},packageManager:'pnpm@10.1.1'})};
 assert.match(guidance(docs),/pnpm run start/);assert.doesNotMatch(guidance(docs),/run dev|run build/);
});
test('distinguish root documents, static sites and missing files',()=>{
 assert.equal(analysis({'README.md':''}).kind,'reading');
 assert.equal(analysis({'README.md':''},{partial:true}).kind,'generic');
 assert.equal(analysis({'index.html':''}).kind,'static');
});
test('do not convert untrusted script definitions into shell input',()=>{
 const commands=guidance({'package.json':JSON.stringify({scripts:{dev:'custom_command'},packageManager:'unknown'})});
 assert.doesNotMatch(commands,/custom_command/);
 assert.match(commands,/npm run dev/);
});
test('recognize Python dependencies, app entry and platform',()=>{
 const docs={'main.py':'app = FastAPI()','requirements.txt':'fastapi[standard]==0.123\npandas\n# flask'};
 const names=analysis(docs).stack.map(n=>n.name);
 assert(names.includes('FastAPI')&&names.includes('Pandas')&&!names.includes('Flask'));
 assert.match(guidance(docs),/uvicorn main:app/);assert.match(guidance(docs,'win'),/Scripts\\python\.exe/);
});
test('detect deployment definitions and avoid inventing ports',()=>{
 const commands=guidance({'compose.yml':''});
 assert.match(commands,/docker compose -f compose.yml up -d/);assert.doesNotMatch(commands,/8080/);
});
test('six included examples use the common analysis model',()=>{
 assert.equal(GG.examples.length,6);
 for (const ex of GG.examples){
  const data=analyze(ex.sample);assert.equal(data.kind,ex.key);assert(data.stack.length>=2);
  assert(instructions(data,{read:()=>'mac',openLink:()=>''}).steps.length>=4);
 }
});
test('every curated note has a real source, unique repository, artwork and runnable first exercise',()=>{
 assert.equal(new Set(GG.shelf.map(n=>n.repo)).size,38);
 assert.equal(GG.shelf.filter(n=>n.demo).length,6);
 for(const n of GG.shelf){
  assert.equal(parseRepo(n.repo),n.repo);
  assert(scenes[n.art]&&n.flow.split(" → ").length===3&&n.problem&&n.solution&&n.people&&n.trial&&n.limit&&n.asof);
  assert(Number.isFinite(n.stars));
  assert.equal(new URL(n.url).protocol,'https:');
  assert.equal(GG.feature(n.repo.toUpperCase()),n);
  assert.equal(analysis({},{repo:n.repo}).insight.headline,n.headline);
 }
 assert.equal(GG.feature('zhayujie/ChatGPT-on-WeChat'),GG.feature('zhayujie/CowAgent'));
});
test('look for the actual task in the description, README sections, topic names and Chinese intros',()=>{
 const examples=[
  [{description:'A markdown parser and compiler. Built for speed.'},'Markdown'],
  [{description:'High performance software',readme:'## Why this exists\nA speech-to-text engine for interviews.'},'录音'],
  [{topics:['file-sharing']},'传文件'],
  [{readme:'# 备忘录\n这是一个简单的待办应用。'},'待办'],
  [{description:'Merge and split PDF files in your browser'},'PDF'],
  [{description:'从图片中提取文字的 OCR 工具'},'图片'],
  [{description:'Text-to-speech software'},'读出声'],
  [{description:'A task tracker using a web framework'},'待办']
 ];
 for(const [meta,expected] of examples){
  const {insight}=analysis({},meta);
  assert(!insight.unknown,JSON.stringify(meta));
  assert(insight.solution.includes(expected),insight.solution);
  assert(insight.quote.includes(insight.keyword));
 }
});
test('dependency names and example code do not by themselves establish the user problem',()=>{
 const result=analysis({'package.json':'{"dependencies":{"react":"1"}}'},{readme:'# App\n## Features\n```js\n// file-sharing and web scraping\n```'});
 assert(result.insight.unknown);
 assert(!result.insight.people);
});
test('README badges and build references are not a product description',()=>{
 const {description,insight}=analysis({},{readme:'[ci-badge]: https://example.com/workflows/ci.yml/badge.svg\n\nA markdown parser built for speed.'});
 assert.equal(description,'A markdown parser built for speed.');
 assert.equal(insight.keyword,'markdown parser');
});
test('distinguishes catalog language and live Flutter configuration',()=>{
 const repo='localsend/localsend';
 const partial=analysis({},{repo,partial:true});
 assert.match(partial.stack.find(s=>s.name==='Dart').evidence,/快照/);
 const live=analysis({'app/pubspec.yaml':'dependencies:\n  flutter:\n    sdk: flutter'},{repo});
 assert(live.stack.some(s=>s.name==='Flutter'&&s.path==='app/pubspec.yaml'));
 assert(!live.stack.find(s=>s.name==='Dart').evidence);
});
const fromShelf=repo=>analyze(GG.snapshot(repo));
const exercise=(d,platform='mac')=>instructions(d,{read:()=>platform,openLink:()=>''});
test('all 38 reports have dated evidence and exercises for each desktop platform',()=>{
  assert.equal(Object.keys(projectFiles).length,32);
  for(const item of GG.shelf){
    const d=fromShelf(item.repo.toUpperCase());
    assert.equal(d.repo,item.repo);
    assert.match(d.snapshot||d.sample,/^\d{4}-\d\d-\d\d$/);
    assert.equal(GG.snapshotRoute(item.repo),item.demo?'demo/'+item.demo:'snapshot/'+item.repo);
    assert(d.stack.length&&d.paths.length&&d.files.includes(d.readme),d.repo);
    assert(d.stack.every(s=>!s.path||d.files.includes(s.path)),d.repo);
    assert(d.manifests.every(f=>d.files.includes(f)),d.repo);
    for(const p of ['mac','win','linux']){
      const {steps,deploy}=exercise(d,p);
      assert(steps.length>=3&&deploy.length>0,d.repo);
      assert(!JSON.stringify({steps,deploy}).includes('undefined'));
    }
  }
  assert.equal(GG.snapshot('zhayujie/ChatGPT-on-WeChat').repo,'zhayujie/CowAgent');
  assert.equal(GG.snapshot('random/project'),undefined);
});
test('select the actual app in mixed trees and distinguish native build tools from Python apps',()=>{
  const local=fromShelf('localsend/localsend');
  assert.equal(local.kind,'flutter');
  assert.equal(local.flutter,'app/pubspec.yaml');
  const commands=exercise(local).steps.map(s=>s.command).join('\n');
  assert.match(commands,/cd app\nflutter pub get/);
  assert.match(commands,/flutter run/);
  assert.doesNotMatch(commands,/cargo build/);
  assert.equal(fromShelf('AppFlowy-IO/AppFlowy').flutter,'frontend/appflowy_flutter/pubspec.yaml');
  assert.equal(fromShelf('godotengine/godot').nativeBuild,'SConstruct');
  assert.equal(fromShelf('KDE/krita').readme,'README.md');
  for(const repo of ['godotengine/godot','KDE/krita','obsproject/obs-studio','KDE/kdenlive']){
    const d=fromShelf(repo);
    assert.equal(d.kind,'native');
    assert.doesNotMatch(JSON.stringify(exercise(d)),/pip install/);
  }
  assert.equal(fromShelf('open-webui/open-webui').readme,'README.md');
  assert.equal(fromShelf('krahets/hello-algo').kind,'reading');
});
test('curated exercises use local-only ports and OS-specific paths',()=>{
  for(const repo of ['n8n-io/n8n','louislam/uptime-kuma','open-webui/open-webui','Stirling-Tools/Stirling-PDF','nocodb/nocodb']){
    const commands=exercise(fromShelf(repo)).steps.map(s=>s.command).join('\n');
    assert.match(commands,/docker run .* -p 127\.0\.0\.1:/);
    assert.match(commands,/docker stop gitguide-/);
  }
  const whisper=fromShelf('openai/whisper');
  assert.match(exercise(whisper,'win').steps.at(-1).command,/Scripts\\whisper\.exe test.wav/);
  assert.match(exercise(whisper).steps.at(-1).command,/bin\/whisper test.wav/);
});
test('show missing manifests, avoid borrowing dependencies from a snapshot in a live tree',()=>{
  const d=analysis({},{repo:'localsend/localsend',files:['README.md','pubspec.yaml']});
  assert.deepEqual(d.missing,['pubspec.yaml']);
  assert(!d.stack.some(s=>s.name==='Rust'||s.name==='Flutter'));
  assert(!JSON.stringify(exercise(d)).includes('flutter run'));
});
test('a blocked public API gives a dated report for a known alias and rejects unknown URLs',async t=>{
  const original=global.fetch;
  t.after(()=>global.fetch=original);
  let requests=0;
  global.fetch=async()=>{requests++;return new Response('{}',{status:403})};
  const signal=new AbortController().signal;
  for(const repo of ['localsend/localsend','vuejs/core','zhayujie/ChatGPT-on-WeChat']){
    const d=await GG.getRepo(repo,signal);
    assert.match(d.fallback,/限制/);
    assert(d.snapshot||d.sample);
    assert(!GG.snapshot(repo).fallback);
  }
  assert.equal(requests,3);
  global.fetch=async()=>new Response('{}',{status:404});
  await assert.rejects(GG.getRepo('nobody/example',signal),/找不到/);
  const controller=new AbortController();
  global.fetch=async()=>{controller.abort();throw controller.signal.reason};
  await assert.rejects(GG.getRepo('localsend/localsend',controller.signal),{name:'AbortError'});
});
test('explain a real application template and common everyday tasks without treating every "to do" as a task list',()=>{
  const descriptions=[
    ['Full-stack web application template with FastAPI, React, SQLModel, PostgreSQL, Vite, Tailwind CSS and Docker Compose.','前后端模板'],
    ['A curated list of AI agents','按主题查找'],
    ['A free photo editor','编辑照片'],
    ['Use local machine translation to translate a document','翻译'],
    ['Generate subtitles from an audio file','字幕'],
    ['An easy way to do video editing','剪辑'],
    ['Image compression for the web','图片文件']
  ];
  for(const [description,want] of descriptions){
    const {insight}=analysis({},{description});
    assert(insight.solution.includes(want),description+' '+insight.solution);
    assert(scenes[insight.art]);
    assert(insight.quote.includes(insight.keyword));
  }
});
test('limited GitHub API can still recover compose.yml and README purpose without a repository tree',async t=>{
  const original=global.fetch;
  t.after(()=>global.fetch=original);
  const files={
    'README.md':'# Full Stack FastAPI Template\n\n## Deployment\n\nDocker Compose',
    'package.json':'{"private":true,"workspaces":["frontend"]}',
    'pyproject.toml':'[tool.uv]',
    'compose.yml':'services: {}'
  };
  global.fetch=async url=>{
    if(url.startsWith('https://api.github.com/'))return new Response('{}',{status:403});
    const path=url.split('/HEAD/')[1];
    return Object.hasOwn(files,path)?new Response(files[path]):new Response('',{status:404});
  };
  const d=analyze(await GG.getRepo('demo/site',new AbortController().signal));
  assert(d.partial&&d.warnings.some(t=>t.includes('限制')));
  assert.equal(d.insight.source,'README 标题');
  assert.equal(d.kind,'compose');
  assert.equal(d.compose,'compose.yml');
  assert(!Object.hasOwn(d.docs,'compose.yml'));
  assert(exercise(d).steps.some(s=>s.command.includes('docker compose -f compose.yml up -d')));
  delete files['README.md'];
  delete files['pyproject.toml'];
  const missingReadme=await GG.getRepo('demo/site',new AbortController().signal);
  assert.equal(missingReadme.readme,'');
  assert.equal(analyze(missingReadme).compose,'compose.yml');
  const result=analysis({},{repo:'fastapi/full-stack-fastapi-template'});
  assert.equal(result.insight.quote,'full-stack-fastapi-template');
});
