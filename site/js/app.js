(() => {
'use strict';
const {examples,example,html:h,getRepo,parseRepo,analyze}=window.GG;
const $=q=>document.querySelector(q);
const main=$('main'),dialog=$('#modal');
const state={batch:0,controller:null,results:new Map(),memory:{},draft:''};
function read(key,fallback){
  try{return state.memory[key]??JSON.parse(localStorage.getItem('gitguide-v1-'+key))??fallback}catch{return state.memory[key]??fallback}
}
function write(key,value){
  state.memory[key]=value;
  try{localStorage.setItem('gitguide-v1-'+key,JSON.stringify(value));return true}catch{return false}
}
function note(text){
  const n=$('#notice');n.textContent=text;
  clearTimeout(state.timer);state.timer=setTimeout(()=>n.textContent='',3200);
}
function popup(title,body){
  dialog.innerHTML=`<div class="modal-title between"><h2 id="modal-title">${h(title)}</h2><button class="icon-btn" data-action="close" aria-label="关闭">${icon('close')}</button></div>${body}`;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
function setTheme(theme){
  document.documentElement.dataset.theme=theme;
  const el=$('[data-action=theme]'),dark=theme==='dark';
  el.innerHTML=icon(dark?'sun':'moon',21);
  el.setAttribute('aria-label',dark?'切换浅色模式':'切换深色模式');
}
function openLink(url,text,cls='text-link'){
  return `<a class="${cls}" href="${h(url)}" target="_blank" rel="noopener noreferrer">${h(text)} ${icon('upRight',16)}</a>`;
}
function code(text){
  return `<div class="cmd"><pre><code>${h(text)}</code></pre><button data-action="copy" aria-label="复制代码" title="复制">${icon('copy',17)}</button></div>`;
}
function addressHelp(){
  return `<div class="address"><div><i></i><i></i><i></i><span>https://github.com/<b>vuejs/core</b></span></div><div>${icon('github',25)} vuejs <span>/</span> <b>core</b> <small>Public</small></div></div>
    <ol class="instructions"><li>在浏览器里打开一个公开项目，例如 ${openLink('https://github.com/vuejs/core','Vue 的仓库')}。</li>
    <li>点一下浏览器顶部的地址栏，复制整段链接。电脑上用 Ctrl + C，Mac 用 ⌘ + C。手机上长按地址栏，选择「复制」。</li>
    <li>回到 GitGuide，把链接粘贴进输入框，点「开始解析」。文件、分支和 Issue 链接都会回到所属仓库的默认分支。</li></ol>`;
}
function help(){
  popup('在哪里找到仓库链接？',addressHelp()+`<div class="row end"><button class="btn" data-action="go-learn">从零学 GitHub</button><button class="btn primary" data-action="fill">填入示例链接 ${icon('arrow',17)}</button></div>`);
}
function repoError(message){
  const box=$('#feedback');
  const value=$('#repo').value.trim();
  const phrase=value&&!/[:/@\\?#]/.test(value);
  const matches=phrase?GG.findProjects(GG.shelf,value).slice(0,3):[];
  const suggested=matches.map(p=>`<a class="btn" href="#${h(GG.snapshotRoute(p.repo))}">看 ${h(p.name)} 的解析 ${icon('go',14)}</a>`).join('');
  const tip=!value?'还没有链接？先试试下方的传照片示例。':matches.length?'你可能想找这些工具，点一下可以直接看中文解析。':phrase?'这里只读 GitHub 项目网址。只知道名字或想做什么，可以去「发现项目」搜索。':message;
  box.innerHTML=`<div>${h(tip)}</div><div class="recover">${suggested||'<a href="#snapshot/localsend/localsend" class="btn">试试传照片示例</a>'}${phrase?'<a href="#discover" class="btn">去发现项目</a>':''}</div>`;
  $('#repo').setAttribute('aria-invalid','true');$('#repo').focus();
}
function stars(n){return n==null?'':`<span class="stars" title="${Number(n).toLocaleString()} 人收藏">${icon('star',17)}${Number(n)>=1000?(n/1000).toFixed(1)+'k':Number(n)}</span>`}
function cards(){
  return examples.slice(state.batch*3,state.batch*3+3).map(({key,title,summary,category,sample:s})=>`
   <a class="repo-card" href="#demo/${key}" aria-label="查看 ${h(title)} 示例解析">
    <span class="card-head"><span class="mark">${logo(key,key==='dify'?40:47)}</span>
    <span class="name">${h(title)}<span class="owner">${h(s.repo)}</span></span>${stars(s.stars)}</span>
    <span class="desc">${h(summary)}</span>
    <span class="card-end"><span class="tag"><i class="dot ${h(s.primary.toLowerCase())}"></i>${h(s.primary)}</span><span class="tag">${h(category)}</span>${icon('arrow',19)}</span>
   </a>`).join('');
}
function home(){
  document.title='GitGuide · 一键看懂 GitHub 项目';
  main.innerHTML=`<section class="hero">
    ${[1,2,3,4].map(i=>`<img class="cloud c${i}" src="assets/cloud.png" alt="">`).join('')}
    <img src="assets/land.png" alt="" class="land" width="512" height="90">
    <h1>一键看懂 <em>GitHub</em> 项目${['a','b','c','d'].map(c=>`<i class="spark ${c}"></i>`).join('')}</h1>
    <p class="intro">粘贴公开项目的网址，先看用途，再跟着步骤试一遍。</p>
    <form class="analyze" id="analyze" autocomplete="off">
      ${icon('github',29)}
      <input name="repo" id="repo" inputmode="url" aria-label="GitHub 仓库链接" autocapitalize="none" spellcheck="false" aria-describedby="feedback" maxlength="2048" value="${h(state.draft)}" placeholder="${matchMedia('(max-width: 840px)').matches?'粘贴 GitHub 仓库链接':'粘贴 GitHub 仓库链接，如 https://github.com/vuejs/core'}">
      <button type="submit" class="btn primary">开始解析 ${icon('arrow',22)}</button>
    </form>
    <div role="alert" class="feedback" id="feedback"></div>
    <div class="analysis-help"><button data-action="help">${icon('help',16)}在哪里找链接？</button>
      <a href="#snapshot/localsend/localsend">${icon('file',16)}传照片示例</a>
      <a href="#learn/issue">${icon('info',16)}报错看不懂</a></div>
  </section>
  <section class="popular wrap">
    <div class="heading"><h2><img class="pixel" src="assets/fire.png" width="23" height="27" alt="">热门项目</h2><button data-action="batch">${icon('refresh',17)}换一批</button></div>
    <div class="cards" aria-live="polite">${cards()}</div>
  </section>`;
  $('#analyze').onsubmit=e=>{
    e.preventDefault();
    try{
      const id=GG.pastedRepo($('#repo').value);
      state.draft='https://github.com/'+id;
      navigate('repo/'+id);
    }catch(err){
      repoError(err.message);
    }
  };
  $('#repo').oninput=()=>{$('#feedback').textContent='';$('#repo').removeAttribute('aria-invalid')};
}
function remember(data){
  const offline=data.sample||data.snapshot;
  const url=offline?GG.snapshotRoute(data.repo):'repo/'+data.repo;
  const history=read('history',[]).filter(d=>d.repo.toLowerCase()!==data.repo.toLowerCase());
  write('history',[{url,repo:data.repo,time:Date.now(),demo:!!data.sample,snapshot:!!data.snapshot},...history].slice(0,20));
}
function historyPanel(){
  const list=read('history',[]);
  popup('解析历史',list.length?`<div class="history-list">${list.map((i,n)=>`<div class="line">
    <a href="#${h(i.url)}" class="row">${logo(example(i.repo)?.key,29)}<span><b>${h(i.repo)}</b><small>${i.demo?'示例 · ':i.snapshot?'快照 · ':''}${new Date(i.time).toLocaleString('zh-CN',{hour12:false})}</small></span></a>
    <button class="icon-btn" data-action="remove" data-i="${n}" aria-label="删除 ${h(i.repo)} 的记录">${icon('trash',17)}</button></div>`).join('')}</div>
    <div class="between muted"><small>只保存在当前浏览器，最多 20 条</small><button data-action="clear">清空历史</button></div>`:
    `<div class="empty">${icon('history',31)}<h3>还没有解析记录</h3><p>解析过的项目会出现在这里。</p><a href="#demo/vue" class="btn">试试 Vue.js 示例 ${icon('go',16)}</a></div>`);
}
function navigate(hash){
  if(dialog.open)dialog.close();
  if(location.hash==='#'+hash)route();
  else location.hash=hash;
}
function setNav(name){
  if(name==='saved')$('.library').setAttribute('aria-current','page');else $('.library').removeAttribute('aria-current');
  document.querySelectorAll('nav a').forEach(a=>a.dataset.tab===name?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
}
function task(id,body,done){
  return `<div class="task"><label class="task-check"><input type="checkbox" data-task="${h(id)}" ${done?'checked':''}><span>${icon('check',16)}</span>${body}</label></div>`;
}
function progress(keys){
  const done=read('checks',{}), count=keys.filter(k=>done[k]).length;
  return `<div class="progress"><span>已完成 <b>${count} / ${keys.length}</b></span><progress value="${count}" max="${keys.length}"></progress></div>`;
}
const ui={h,note,read,write,stars,openLink,code,addressHelp,task,progress,popup,navigate,fromNote:path=>state.fromNote=path};
const courseEntry=document.body.hasAttribute('data-course-entry');
const discovery=courseEntry?null:GG.createDiscovery(ui);
if(courseEntry){
  const count=read('saved',[])?.length;
  if(count){$('#saved-count').hidden=false;$('#saved-count').textContent=count}
}
function returnLink(){
  return state.fromNote?`<a href="#${h(state.fromNote)}">${icon('back',17)}返回项目笔记</a>`:`<a href="#home">${icon('back',17)}解析其他项目</a>`;
}
function showResult(data,tab){
  document.title=data.title+' 项目解析 · GitGuide';
  state.current=data;
  const offline=data.sample||data.snapshot;
  const root=offline&&!data.fallback?GG.snapshotRoute(data.repo):'repo/'+data.repo;
  const alt=!offline&&GG.snapshotRoute(data.repo);
  const label=offline?(data.sample?'示例快照':data.daily?'每日快照':'精选快照')+' · '+offline:data.partial&&data.branch==='HEAD'?'默认分支 · 部分文件':'默认分支 · '+data.branch;
  const warnings=[...(data.warnings||[])];
  if(data.fallback)warnings.unshift(data.fallback+' 目前展示已保存的快照，恢复连接后可以再试。');
  if(data.missing.length&&tab!=='stack')warnings.push('本次未读到 '+data.missing.join('、')+' 的内容，技术栈可能不完整。'+(alt?'可以点「查看快照」对照已保存的资料。':''));
  if(data.archived)warnings.push('作者已将该仓库归档。依赖可能不再维护，请谨慎安装。');
  if(data.daily&&tab==='start')warnings.push('这个项目由程序自动收录，未实测安装流程。先查看项目原文，确认来源和权限后再操作。');
  const tabs=[['intro','book','项目概览'],['stack','stack','技术栈'],['start','terminal','运行与部署'],['path','route','学习路线']];
  if(!tabs.some(([k])=>k===tab))tab='intro';
  main.innerHTML=`<div class="wrap inner result">
    <div class="between crumbs">${returnLink()}
     <div class="row"><button data-action="refresh">${icon('refresh',16)}${offline?'读取最新数据':'重新解析'}</button>${openLink(data.homepage,'原始仓库','row')}</div></div>
    <section class="result-title">
      <div class="card-head">${logo(data.known?.key,48)}<div class="name"><h1>${h(data.title)}</h1><a class="owner" href="${h(data.homepage)}" target="_blank" rel="noopener noreferrer">${h(data.repo)}</a></div>
      ${stars(data.stars)}${discovery.resultButton(data)}</div>
      <p>${h(data.summary)}</p>
      <div class="meta row"><span class="pill">${h(data.category)}</span><span class="tag">${h(label)}</span>
      ${data.license&&data.license!=='NOASSERTION'?`<span class="tag">${h(data.license)}</span>`:''}
      ${data.metaDate&&data.metaDate!==offline?`<span>仓库信息截至 ${h(data.metaDate)}</span>`:''}
      ${alt?`<a class="text-link" href="#${h(alt)}/${tab}">查看快照</a>`:''}
      ${data.updated?`<span>最近推送 ${h(data.updated.slice(0,10))}</span>`:''}</div>
    </section>
    ${warnings.map(t=>`<p class="warn">${h(t)}</p>`).join('')}
    <div class="tabs">${tabs.map(([id,ic,name])=>`<a href="#${h(root)}/${id}" ${tab===id?'aria-current="page"':''}>${icon(ic,18)}${name}</a>`).join('')}</div>
    <div id="report">${GG.report(data,tab,root,ui)}</div>
  </div>`;
}
async function live(input,tab,force=false){
  const repo=parseRepo(input);
  const key=repo.toLowerCase();
  const cached=state.results.get(key);
  if(!force&&cached&&(tab||!cached.data.fallback)&&Date.now()-cached.at<600000){
    showResult(cached.data,tab);return;
  }
  const controller=state.controller=new AbortController();
  const saved=GG.snapshotRoute(repo);
  state.draft='https://github.com/'+repo;
  document.title='正在解析 · GitGuide';
  main.innerHTML=`<div class="wrap inner empty loading"><img src="assets/guide.png" class="pixel" width="66" height="66" alt=""><h2>正在解析 ${h(repo)}</h2>
   <p role="status" id="loading"></p><progress></progress><div class="row"><a class="btn" href="#${h(state.fromNote||'home')}">取消解析</a>
   ${saved?`<a class="btn primary" href="#${h(saved)}">先看已保存的解析</a>`:''}</div></div>`;
  try{
    const raw=await getRepo(repo,controller.signal,s=>{if(!controller.signal.aborted)$('#loading').textContent=s});
    if(controller.signal.aborted)return;
    const data=analyze(raw);
    const entry={at:Date.now(),data};
    state.results.set(key,entry);state.results.set(data.repo.toLowerCase(),entry);
    if(state.results.size>20)state.results.delete(state.results.keys().next().value);
    remember(data);
    if(repo!==data.repo)history.replaceState(null,'','#repo/'+data.repo+(tab?'/'+tab:''));
    showResult(data,tab);
  }catch(err){
    if(controller.signal.aborted)return;
    const sample=example(repo),entry=GG.feature(repo);
    main.innerHTML=`<div class="wrap inner empty loading">${icon('info',42)}<h2>暂时无法解析 ${h(repo)}</h2><p>${h(err.message?.match(/[\u4e00-\u9fff]/)?err.message:'读取失败，请检查网络和地址后重试。')}</p>
      <div class="row"><a href="#${h(state.fromNote||'home')}" class="btn">${state.fromNote?'返回笔记':'修改链接'}</a><button class="btn" data-action="retry">${icon('refresh',17)}重试</button>${entry&&!sample?`<a class="btn primary" href="#note/${h(entry.repo)}">查看离线介绍</a>`:`<a class="btn primary" href="#demo/${sample?.key||'vue'}">${sample?'查看该项目的离线示例':'体验 Vue.js 示例'}</a>`}</div><a class="text-link" href="#learn/issue">查查是哪一步出了问题 ${icon('go',16)}</a></div>`;
  }
}
function route(){
  if(dialog.open)dialog.close();
  state.controller?.abort();state.current=null;
  let [page,id,rest,tab]=location.hash.slice(1).split('/');
  if(courseEntry){
    if(!page){page='learn';id=new URLSearchParams(location.search).get('lesson')}
    // The course entry omits the catalog and report code. Open other views in the full site.
    if(!['learn','words'].includes(page)){location.replace('index.html'+location.hash);return}
  }
  if(!['demo','snapshot','repo'].includes(page))state.fromNote=null;
  if(['','discover','daily','saved','note','saved-note','search'].includes(page)){
    const mine=page.startsWith('saved');
    setNav(mine?'saved':'discover');
    discovery.show(mine,page.endsWith('note')&&id&&rest?id+'/'+rest:null,page==='daily'?(id||'latest'):null,
      page==='search'?GG.topicExample(id):null);
    return;
  }
  discovery?.leave();
  setNav(['learn','words'].includes(page)?page:'home');
  if(page==='demo'){
    const item=examples.find(e=>e.key===id);
    if(item){const data=analyze(item.sample);remember(data);showResult(data,rest)}else home();
  }else if(page==='snapshot'&&id&&rest){
    const saved=GG.snapshot(id+'/'+rest);
    if(saved){const data=analyze(saved);remember(data);showResult(data,tab)}
    else{
      let repo;
      try{repo=parseRepo(id+'/'+rest)}catch{home();return}
      document.title='这份快照已不在站内 · GitGuide';
      main.innerHTML=`<div class="wrap inner empty"><h2>这份快照已不在站内</h2>
        <p>每日上新保留最近 7 天。你可以联网读取 ${h(repo)} 的最新资料，或继续浏览近期项目。</p>
        <div class="row"><a href="#repo/${h(repo)}" class="btn primary">读取最新数据</a><a href="#daily/new" class="btn">查看每日上新</a></div></div>`;
    }
  }else if(page==='repo'&&id&&rest){
    let repo;
    try{repo=parseRepo(id+'/'+rest)}catch{home();return}
    live(repo,tab);
  }else if(page==='learn'){
    if(GG.course&&GG.learn&&GG.practice&&(id!=='run'||GG.workshop))GG.learn(id,ui);
    else main.innerHTML='<div class="wrap empty"><h2>课程没有加载完整</h2><p>请检查网络后刷新页面，或在系统浏览器中打开。</p><button class="btn" data-action="reload">重新加载</button></div>';
  }
  else if(page==='words')GG.words(ui);
  else home();
  main.focus({preventScroll:true});window.scrollTo(0,0);
}
async function clipboard(text){
  let ok=false;
  try{await navigator.clipboard.writeText(text);ok=true}catch{
    const q=document.createElement('textarea');q.value=text;q.className='clip';document.body.append(q);
    q.select();try{ok=document.execCommand('copy')}catch{}q.remove();
  }
  return ok;
}
async function copyLesson(button){
  const url=new URL(main.dataset.courseUrl,location.href);
  const id=button.closest('[data-lesson]').dataset.lesson;
  if(id!=='link')url.searchParams.set('lesson',id);
  if(await clipboard(url.href)){note('已复制本课链接');return}
  popup('复制本课链接','<p>长按或选中下面的网址，选择「复制」。</p><input class="share-url" aria-label="本课链接" readonly value="'+h(url.href)+'">');
  $('.share-url').select();
}
async function copyTopic(button){
  const hash=GG.topicLink(button.dataset.example);
  if(!hash)return;
  const url=new URL('./'+hash,location.href).href;
  if(await clipboard(url)){note('已复制主题链接，不含你的输入');return}
  popup('分享这个主题','<p>长按或选中下面的网址，只分享公开主题。</p><input class="share-url" aria-label="主题链接" readonly value="'+h(url)+'">');
  $('.share-url').select();
}
async function copyText(button){
  const ok=await clipboard(button.closest('.cmd').querySelector('code').textContent);
  if(ok){button.innerHTML=icon('check',17);setTimeout(()=>button.innerHTML=icon('copy',17),1800);note('已复制到剪贴板')}
  else{const range=document.createRange();range.selectNodeContents(button.parentNode.querySelector('code'));getSelection().removeAllRanges();getSelection().addRange(range);note('已选中，请按 Ctrl + C 或 ⌘ + C 复制')}
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a');
 if(a&&dialog.open&&a.hash)dialog.close();
 const el=e.target.closest('[data-action]');if(!el)return;
 switch(el.dataset.action){
  case 'share-topic':copyTopic(el);break;
  case 'theme':{const t=document.documentElement.dataset.theme==='dark'?'light':'dark';write('theme',t);setTheme(t);break}
  case 'batch':state.batch=1-state.batch;$('.cards').innerHTML=cards();break;
  case 'help':help();break;
  case 'privacy':popup('搜索和解析怎样工作？',`<div class="prose">
    <p>普通搜索在当前浏览器里完成。精选笔记、每日热榜、最近的上新和 GitHub 主题索引随网站一起加载。索引分批更新，项目笔记里有采集日期。</p>
    <p>点「联网搜更多」或「去 GitHub 搜索」，才会把页面显示的关键词交给 GitHub。常见中文需求会转成对应主题，其他输入可能使用你的原词。请勿输入隐私信息和密钥。分享主题链接只包含预设主题。</p>
    <p>粘贴仓库链接、点「联网解析」或「读取最新数据」会查询公开仓库信息、默认分支目录、语言统计和部分说明与配置文件。点「GitHub 新星」会读取近期新建的仓库。匿名接口可能限流，已收录的快照仍可查看。</p>
    <p>热榜按累计星数排名。搜索结果可能包含开发组件。用途和设备提示参考项目简介与标签，安装条件、价格和许可请核对作者说明。网站不会执行仓库代码。</p>
    <p>收藏、学习进度、主题和最近解析记录只保存在当前浏览器，收藏不会改变 GitHub 的 Star。</p></div>`);break;
  case 'go-learn':navigate('learn');break;
  case 'fill':dialog.close();$('#repo').removeAttribute('aria-invalid');$('#repo').value='https://github.com/vuejs/core';$('#feedback').textContent='';$('#repo').focus();break;
  case 'close':dialog.close();break;
  case 'history':historyPanel();break;
  case 'remove':write('history',read('history',[]).filter((_,i)=>i!==Number(el.dataset.i)));historyPanel();break;
  case 'clear':popup('清空解析历史？',`<p>只移除当前浏览器的历史记录，保留学习进度。</p><div class="row end"><button class="btn" data-action="history">取消</button><button class="btn primary" data-action="confirm">确认清空</button></div>`);break;
  case 'confirm':write('history',[]);historyPanel();break;
  case 'refresh':{
    const data=state.current;
    state.results.delete(data.repo.toLowerCase());
    const parts=location.hash.split('/');
    if(parts[0]==='#demo'||parts[0]==='#snapshot'){
      const tab=parts[parts[0]==='#demo'?2:3];
      navigate('repo/'+data.repo+(tab?'/'+tab:''));
    }else {window.scrollTo(0,0);live(data.repo,parts[3],true)}
    break;
  }
  case 'retry':route();break;
  case 'reload':location.reload();break;
  case 'share-lesson':copyLesson(el);break;
  case 'copy':copyText(el);break;
  case 'word':GG.word(el.dataset.word,ui);break;
  case 'os':{
    const y=window.scrollY;write('os',el.dataset.os);
    if(state.current)showResult(state.current,'start');else GG.learn(document.querySelector('[data-lesson]')?.dataset.lesson,ui);
    window.scrollTo(0,y);break;
  }
 }
});
document.addEventListener('change',e=>{
 const el=e.target;
 if(el.matches('[data-trial] input')){GG.updateTrial(el,ui);return}
 if(!el.matches('[data-task]'))return;
 const checks=read('checks',{});checks[el.dataset.task]=el.checked;write('checks',checks);
 if(el.closest('.lesson-status')){GG.updateCourseProgress(ui,el.checked);return}
 const keys=[...document.querySelectorAll('[data-task]')].map(el=>el.dataset.task);
 if($('.progress'))$('.progress').outerHTML=progress(keys);
});
dialog.addEventListener('click',e=>{
 if(e.target===dialog){
   const r=dialog.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
 }
});
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
document.querySelectorAll('[data-pixel]').forEach(el=>el.innerHTML=pixelIcon(el.dataset.pixel));
if('scrollRestoration' in history)history.scrollRestoration='manual';
window.addEventListener('hashchange',route);
setTheme(read('theme','light'));route();
})();
