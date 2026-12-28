(() => {
'use strict';
const {html:h,shelf,feature,parseRepo,interpret,searchGitHub}=GG;
const $=q=>document.querySelector(q);
const groups=['推荐','AI 工具','效率办公','设计创作','数字生活','学习成长','开发工具','GitHub 新星'];
const key=repo=>repo.toLowerCase();
const batch=12;
const issues=window.editions?.issues||[];
const fresh=issues[0];
const dailyId=8;
const modes={9:'打开即用',10:'装好就用'};
const inGroup=(item,g)=>!g||(modes[g]?item.mode===modes[g]:item.group===groups[g]);
const modeLabel={'打开即用':'网页直接用','装好就用':'有安装包','需要配置':'需要配置','自建服务':'需自己搭建','需要账号':'需要账号','在线练习':'在线练习'};
const beijingDay=()=>new Date(Date.now()+8*3600*1000).toISOString().slice(0,10);
const isLink=s=>/^(?:[a-z]+:\/\/|git@|(?:www\.)?github\.|[\w-]+\.github\.io|[\w-]+\/\S*)|https?:\/\/(?:www\.)?github\.com\//i.test(s);
function toNote(raw){
  const pinned=feature(raw.repo);
  if(pinned)return pinned;
  const {repo,description,language,topics,asof,stars}=raw;
  const insight=raw.insight||interpret(raw);
  return {...insight,repo,name:repo.split('/')[1],original:description,language,stars,topics,asof,origin:raw.origin,indexed:raw.indexed,
    group:language||'公开项目',mode:insight.source,url:'https://github.com/'+repo+'#readme',cta:'读作者说明'};
}
function cover(item,extra=''){
  const art=window.scenes[item.art]||window.scenes.magic;
  return `<img class="pixel ${extra}" width="${art.w}" height="${art.h}" alt="" src="${art.src}" decoding="async">`;
}
function starCount(item){
  if(!Number.isFinite(item.stars))return '';
  const n=item.stars,unit=n<1000?n:(n/1000).toFixed(1)+'k';
  return `<span class="score" title="GitHub · ${n.toLocaleString()} 星${item.asof?' · '+h(item.asof):''}">${pixelIcon('star',14)}${unit}</span>`;
}
function createDiscovery(ui){
  const main=$('main'),reader=$('#reader');
  const cache=new Map(shelf.map(p=>[key(p.repo),p]));
  const editions=issues.map(issue=>({...issue,notes:issue.items.map(toNote)}));
  const top=window.editions?.top||[];
  const chart=top.length?{...fresh,chart:true,notes:top.map((row,i)=>({
    ...toNote(row),rank:i+1,stars:row.stars,asof:row.asof,origin:'popular'
  }))}:editions[0];
  const news=[];
  for(const n of [...(chart?.notes||[]),...editions.flatMap(issue=>issue.notes)]){
    if(cache.has(key(n.repo)))continue;
    news.push(n);cache.set(key(n.repo),n);
  }
  // Index rows only need a full Chinese note when displayed. Keep daily snapshots and curated guides first.
  const indexed=[...GG.directory.values()].filter(row=>!cache.has(key(row.repo)));
  function getNote(row){
    const id=key(row.repo);
    if(!cache.has(id))cache.set(id,toNote(row));
    return cache.get(id);
  }
  const saved=new Map();
  function rememberSaved(records){
    saved.clear();
    if(!Array.isArray(records))return;
    for(const row of records){
      try{
        if(parseRepo(row.repo)!==row.repo)continue;
        const item=getNote(GG.directory.get(key(row.repo))||row),id=key(item.repo);
        saved.set(id,item);
      }catch{ /* Ignore malformed local records. */ }
    }
  }
  rememberSaved(ui.read('saved',[]));
  const makeFeed=()=>({group:0,query:'',order:shelf.slice(),take:batch,y:0,railX:0,online:null});
  const library=makeFeed(),discover=makeFeed();
  discover.issue=chart;
  let view=null,items=[],current=null,deck=[],observer,request;
  const libraryMode=()=>view===library;
  const pageName=()=>libraryMode()?'saved':view?.group!==dailyId?'discover':view.issue.chart?'daily':'daily/'+view.issue.date;
  const storyPath=item=>(libraryMode()?'saved-note/':'note/')+item.repo;
  function count(){
    const target=$('#saved-count');
    target.hidden=!saved.size;
    target.textContent=saved.size||'';
  }
  count();
  function saveControl(item,full=false){
    const on=saved.has(key(item.repo));
    const label=(on?'取消收藏 ':'收藏 ')+item.name;
    return `<button class="save${full?' full':''}" data-save="${h(item.repo)}" aria-label="${h(label)}" aria-pressed="${on}" title="${h(label)}">${pixelIcon('heart',full?18:19)}${full?`<span>${on?'已收藏':'收藏'}</span>`:''}</button>`;
  }
  function resultButton(data){
    const item=cache.get(key(data.repo))||toNote({repo:data.repo,language:data.primary,description:data.description,topics:data.topics,
      stars:data.stars,insight:data.insight,asof:data.sample||new Date().toISOString().slice(0,10)});
    cache.set(key(item.repo),item);
    return saveControl(item,true);
  }
  function setSaved(button){
    const id=key(button.dataset.save),item=cache.get(id);
    if(!item)return;
    const removing=saved.has(id);
    if(removing)saved.delete(id);else saved.set(id,item);
    const ok=ui.write('saved',[...saved.values()].map(n=>n.curated?{repo:n.repo}:{
      repo:n.repo,language:n.language,description:n.original,stars:n.stars,asof:n.asof,topics:n.topics
    }));
    count();
    for(const b of document.querySelectorAll('[data-save]')){
      if(key(b.dataset.save)!==id)continue;
      const label=(removing?'收藏 ':'取消收藏 ')+item.name;
      b.setAttribute('aria-label',label);b.title=label;
      b.setAttribute('aria-pressed',String(!removing));
      if(b.querySelector('span'))b.querySelector('span').textContent=removing?'收藏':'已收藏';
    }
    const text=ok===false?'浏览器无法保存，当前页面内有效':removing?'已取消收藏':'已加入我的收藏';
    if(reader.open)$('#reader-status').textContent=text;else ui.note(text);
    if(libraryMode())draw();
  }
  function card(item){
    const searching=view.query&&!libraryMode();
    const single=view.query&&item===items[0]&&item.curated;
    const foot=`<div class="tile-foot"><span class="tile-id">${icon('github',16)}<b title="${h(item.repo)}">${h(item.name)}</b></span>${starCount(item)}${saveControl(item)}</div>`;
    if(single)return `<article class="tile single-match">
      <a class="cover-link" href="#${h(storyPath(item))}" data-story="${h(item.repo)}">
       ${cover(item,'tile-cover')}
       <div class="match-title"><small>${h(item.name)} · ${h(modeLabel[item.mode]||item.mode)}</small><h2>${h(item.headline)}</h2></div>
       <p>${h(item.solution)}</p><span class="match-cta">跟着做 3 步 ${icon('arrow',17)}</span>
      </a>${foot}</article>`;
    if(searching){
      const details=GG.searchDetails(item);
      const live=view.online?.added.has(key(item.repo));
      return `<article class="tile comparison">
        <a class="cover-link" href="#${h(storyPath(item))}" data-story="${h(item.repo)}">
          <div class="tile-id">${icon('github',17)}<b>${h(item.name)}</b>${starCount(item)}</div>
          <h2>${h(details.title)}</h2>
          ${details.excerpt?`<p dir="auto">${h(details.excerpt)}</p>`:''}
          <div class="search-labels">${live?'<span>联网新增</span>':''}${details.labels.map(s=>'<span>'+h(s)+'</span>').join('')}</div>
        </a>${saveControl(item)}
      </article>`;
    }
    let badge='';
    if(item.rank)badge='第 '+item.rank+' 名';
    else if(item.origin)badge=item.origin==='active'?'近期活跃':'新仓库';
    if(view.group===dailyId&&view.updates)badge=item.updated?'推送于 '+item.updated.slice(5):'精选项目';
    return `<article class="tile"${item.rank?' data-rank="'+item.rank+'"':''}>
      <a class="cover-link" href="#${h(storyPath(item))}" data-story="${h(item.repo)}">
       ${cover(item,'tile-cover')}
       ${badge?`<span class="source-badge">${h(badge)}</span>`:''}
       ${!badge&&item.curated?`<span class="access-badge" data-mode="${h(item.mode)}">${h(modeLabel[item.mode]||item.mode)}</span>`:''}
       <h2>${h(item.headline)}</h2>
      </a>
      ${foot}
    </article>`;
  }
  function header(){
    const mine=libraryMode();
    const daily=mine||!fresh?'':`<button data-group="8" aria-pressed="false">${pixelIcon('star',16)}每日热榜<span class="daily-count">${chart.notes.length}</span></button>`;
    return `<div class="wrap feed-page">
    <section class="explore-banner${mine?' mine':''}">
      <h1>${mine?'我的收藏':'发现好用的 <em>GitHub</em> 项目'}</h1>
      ${mine?'<p>保存在当前浏览器，不会更改 GitHub 上的 Star。</p>':''}
      <form class="lookup" id="lookup" autocomplete="off">
        ${icon('search',22)}
        <input type="text" id="query" aria-label="${mine?'搜索收藏':'搜索项目或粘贴 GitHub 链接'}" placeholder="${mine?'搜索已收藏的项目':'搜「手机传照片」或粘贴 GitHub 链接'}" autocapitalize="off" spellcheck="false" maxlength="2048" enterkeyhint="search" value="${h(view.query)}">
        <button type="button" id="erase" aria-label="清空搜索" ${view.query?'':'hidden'}>${icon('close',18)}</button>
        <button type="submit" class="btn primary">搜索 ${icon('arrow',18)}</button>
      </form>
    </section>
    <div role="alert" id="feed-alert"></div>
    ${mine?'':`<div class="first-choices" role="group" aria-label="第一次来，想做什么？">
      <a href="#learn" class="learn-entry">${pixelIcon('book',26)}<span>新手入门<small>3 分钟认识 GitHub</small></span>${icon('go',17)}</a>
      <button data-group="9">${pixelIcon('browser',26)}<span>免安装工具<small>用浏览器打开就能试</small></span>${icon('go',17)}</button>
      <button data-group="10">${pixelIcon('box',26)}<span>下载软件<small>有现成应用，不用写代码</small></span>${icon('go',17)}</button>
    </div>`}
    <div class="filter-bar">
      <div class="filter-rail" role="group" aria-label="项目分类">${groups.map((g,i)=>mine&&i===7?'':`<button data-group="${i}" aria-pressed="false">${!i&&!mine?'<img class="pixel" src="assets/fire.png" alt="" width="15" height="18">':i===7?pixelIcon('star',15):''}${mine&&!i?'全部':g}</button>${i===0?daily:''}`).join('')}</div>
      ${mine?'<a class="more-link" href="#discover">去发现 '+icon('arrow',16)+'</a>':'<button class="mix" data-feed="mix">'+icon('refresh',16)+'换一换</button>'}
      <button hidden class="more-link" data-action="share-topic">${icon('copy',16)}分享主题</button>
    </div>
    <div class="query-info" aria-live="polite"></div>
    <div class="search-status" role="status"></div>
    <div class="search-help"></div>
    <div id="tiles"></div>
    <div class="feed-end"></div></div>`;
  }
  // DOM order follows the next free column, so tab order follows the visual flow.
  function measure(tiles){
    const gap=parseFloat(getComputedStyle($('#tiles')).columnGap);
    const sizes=tiles.map(el=>Math.ceil((el.getBoundingClientRect().height+gap)/2));
    tiles.forEach((el,i)=>el.style.gridRowEnd='span '+sizes[i]);
  }
  const sizer=new ResizeObserver(entries=>{
    if(view)measure(entries.map(e=>e.target).filter(el=>el.isConnected));
  });
  function reset(){
    observer?.disconnect();request?.abort();request=null;
    view.take=batch;view.online=null;
    view.updates=false;
    if(location.hash.startsWith('#daily')||location.hash.startsWith('#search/'))history.replaceState(null,'','#discover');
  }
  function dailyInfo(){
    const issue=view.updates?editions[0]:view.issue,day=issue.date;
    const today=beijingDay(),latest=issue===editions[0]||issue.chart;
    const stamp=day===today?'今天':day;
    const summary=view.updates?'按最近推送日期排列。推送可能只改了文档，不一定有新版本。':issue.chart?
      '按 GitHub 累计星数从高到低排列，排除分叉和已归档项目。星数代表关注度，安装前请核对来源。':
      '近 7 天新建或更新过的项目，按累计星数排列。已排除本期百强和最近 6 天的上新。';
    const heading=view.updates?'精选动态':issue.chart?'GitHub 星数前 '+issue.notes.length+' 名':'上新 '+issue.notes.length+' 个项目';
    return `<section class="edition">
      <div class="edition-top"><div class="edition-date">${pixelIcon(issue.chart?'star':'book',21)}<b>${h(stamp)} · ${heading}</b>
      <small><time datetime="${h(issue.at)}" title="${h(day)}">${h(issue.at.slice(11,16))} 北京时间</time>${latest&&day!==today?' · 最近一期':''}</small></div>
      <div class="edition-actions">${editions.length>1&&!view.updates&&!issue.chart?`<select aria-label="切换日期" id="issue-day">${editions.map(i=>`<option ${i===issue?'selected':''} value="${h(i.date)}">${h(i.date)}</option>`).join('')}</select>`:''}
      ${view.updates?'':`<button data-feed="switch-list">${issue.chart?'每日上新 · '+fresh.items.length:'返回百强榜'} ${icon('arrow',15)}</button>`}
      <button data-feed="updates">${view.updates?'返回列表':'精选动态'} ${icon('arrow',15)}</button></div></div>
      <p>${summary}</p></section>`;
  }
  function searchStatus(){
    const {query,online}=view;
    const plan=GG.searchPlan(query),term=online?.term||plan.term;
    const label=plan.label?'<strong>'+h(plan.label)+'</strong> · ':'';
    const local=online?.localCount??items.length;
    const summary=local?'站内 '+local+(online?' 个':' 个相关项目'):'站内暂未匹配';
    let status='',action='',feedback='';
    if(online){
      status=online.loading?'正在查 GitHub…':online.error?'联网读取失败':`联网新增 ${online.added.size} 个`;
      action=`<button data-feed="local">${icon('back',15)} 只看站内</button>`;
      if(!online.loading&&(online.error||!online.added.size)){
        const params=new URLSearchParams({q:term+' archived:false fork:false is:public',type:'repositories',s:'stars',o:'desc'});
        feedback=online.error?(items.length?h(online.error)+' <button data-feed="retry">重试</button>':''):
          online.incomplete?'GitHub 查询未完成，可以稍后重试。':online.total?'这批项目与站内结果重复或已被过滤。':'GitHub 暂未返回匹配项。';
        feedback+=' '+ui.openLink('https://github.com/search?'+params,'在 GitHub 官网查看');
      }
    }else if(plan.canSend){
      action=`<button data-feed="web">${icon('github',16)} ${local?'联网搜更多':'去 GitHub 搜索'}</button>`;
    }
    const hint=plan.canSend?`${online?'GitHub 搜索词':'联网将搜索'} <code>${h(term)}</code>`:'请用 150 字以内的关键词联网搜索，去掉网址、邮箱和密钥。';
    $('.query-info').innerHTML=`<div class="search-summary"><div>${label}${summary}${status?' · <span>'+status+'</span>':''}</div>
      <small>${hint}${online?.incomplete?' · GitHub 只返回了部分结果':''}</small></div>${action}`;
    $('.search-status').innerHTML=feedback;
  }
  function draw(){
    observer?.disconnect();sizer.disconnect();
    title();
    const {query,online,order,group}=view;
    const mine=libraryMode();
    const source=mine?[...saved.values()].reverse():query?[...order,...news,...indexed]:order;
    items=online?online.items:GG.findProjects(source.filter(it=>inGroup(it,group)),query);
    if(query&&!online&&!mine)items=items.map(it=>it.indexed?getNote(it):it);
    if(group===dailyId)items=view.updates?[...shelf].sort((a,b)=>(b.updated||'').localeCompare(a.updated||'')):view.issue.notes;
    document.querySelectorAll('[data-group]').forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset.group===group&&!query)));
    if($('.mix'))$('.mix').hidden=!!online||!!query||group===dailyId;
    const share=$('[data-action=share-topic]');
    const topicLink=!mine&&query&&location.protocol==='https:'&&GG.topicLink(query);
    share.hidden=!topicLink;
    share.dataset.example=topicLink?GG.topicExample(topicLink.split('/')[1]):'';
    if($('.first-choices'))$('.first-choices').hidden=!!query||!!online||group===dailyId;
    let info='';
    if(query){
      if(mine)info=`<span>找到 ${items.length} 个收藏</span>`;
    }else if(online){
      info=`<span>近 90 天新建 · 按 GitHub 星数排序 · 联网读取</span><button data-feed="local">返回精选 ${icon('back',15)}</button>`;
    }else if(group===dailyId)info=dailyInfo();
    else if(modes[group])info=`<span>${group===9?'免安装，点项目看使用入口':'有现成应用，先核对设备'} · ${items.length} 个</span><button data-group="0">看全部 ${icon('back',15)}</button>`;
    else if(!mine&&group)info=`<span>${groups[group]} · ${items.length} 个项目</span>`;
    else if(!mine){
      if(fresh){
        const date=fresh.date===beijingDay()?fresh.date.slice(5).replace('-','月')+'日':fresh.date+' · 最近一期';
        info=`<button class="daily-entry" data-group="8">${pixelIcon('star',16)}<span>${h(date)} · <span class="daily-subject">GitHub </span><span class="daily-rank">星数榜前 ${chart.notes.length} 名</span></span>${icon('arrow',15)}</button>`;
      }else info='<span>热榜加载失败，<button data-action="reload">重新加载</button></span>';
      info='<strong class="pick-count">精选 '+shelf.length+' 个</strong>'+info;
    }
    $('.query-info').innerHTML=info;
    $('.search-status').innerHTML='';
    if(query&&!mine)searchStatus();
    const lesson=!online&&!mine&&query&&GG.findLesson(query);
    $('.search-help').innerHTML=lesson?'<a class="hint-lesson" href="#learn/'+lesson.id+'">'+pixelIcon('book',20)+'<span>入门课 · '+lesson.title+'</span>'+icon('go',16)+'</a>':'';
    if($('#issue-day'))$('#issue-day').onchange=e=>ui.navigate('daily/'+e.target.value);
    $('#tiles').innerHTML='';
    $('#tiles').classList.toggle('search-results',!!query&&!mine);
    appendTiles();
  }
  function appendTiles(){
    const container=$('#tiles'),online=view.online;
    const n=container.childElementCount;
    container.insertAdjacentHTML('beforeend',items.slice(n,view.take).map(card).join(''));
    const tiles=[...container.children].slice(n);
    if(tiles.length){
      measure(tiles);
      for(const tile of tiles)sizer.observe(tile);
    }
    const more=view.take<items.length;
    const end=$('.feed-end');
    let footer='';
    const back=view.query?'只看站内':'返回精选';
    if(online?.error&&more)footer='<button class="btn" data-feed="more">继续看已加载的项目 '+icon('down',16)+'</button>';
    else if(online?.loading)footer=`<p role="status">正在向 GitHub 读取公开项目…</p><button data-feed="local" class="btn">${back}</button>`;
    else if(online?.error)footer=`<p role="alert">${h(online.error)}</p><button class="btn" data-feed="retry">重新读取</button><button class="btn" data-feed="local">${back}</button>`;
    else if(!items.length&&online?.more)footer='<button class="btn" data-feed="more">下一批 GitHub 项目 '+icon('down',16)+'</button>';
    else if(!items.length){
      const empty=libraryMode()&&!saved.size;
      const heading=empty?'还没有收藏的项目':libraryMode()?'收藏里没有找到匹配的项目':online?'这次搜索没有找到可展示的项目':'站内没有找到匹配的项目';
      const message=empty?'点卡片上的爱心，就能在这里找到它。':libraryMode()?'试着清空条件，看看所有收藏。':!online&&GG.searchPlan(view.query).canSend?'还没查 GitHub。试试上方的联网搜索，或换个关键词。':'试着换个短一些的说法，或直接点下面的例子。';
      footer=`<div class="empty"><img class="pixel" src="assets/guide.png" width="55" height="55" alt=""><h2>${heading}</h2>
        <p>${message}</p>
        ${libraryMode()?'':'<div class="try-queries">'+['手机传照片','PDF 合并','录音转文字','画流程图','剪视频','免费录屏'].map(q=>'<button data-feed="example">'+q+'</button>').join('')+'</div>'}
        ${empty?'<a href="#discover" class="btn primary">去发现项目</a>':'<button class="btn" data-group="0">清空筛选</button>'}</div>`;
    }else if(more||online?.more)footer='<button class="btn" data-feed="more">加载更多 '+icon('down',16)+'</button>';
    else if(view.query&&!libraryMode()&&!online&&GG.searchPlan(view.query).canSend)footer=`<span>已看完站内 ${items.length} 个项目</span><button class="btn" data-feed="web">${icon('github',16)} 联网搜更多</button>`;
    else if(view.group===dailyId&&!view.updates)footer=`<span>这一期的 ${items.length} 个项目都看完了，明天再来吧</span><button class="btn" data-feed="top">回到顶部</button>`;
    else if(view.query&&!online&&items.length===1)footer='<button data-group="0" class="text-link">'+icon('back',16)+(libraryMode()?'看全部收藏':'返回全部精选')+'</button>';
    else footer=`<span>已看到最后一篇</span><button class="btn" data-feed="top">回到顶部</button>${!libraryMode()&&!online&&!view.query?'<button class="btn" data-group="7">继续看 GitHub 新星 '+icon('arrow',16)+'</button>':''}`;
    end.innerHTML=footer;
    observer?.disconnect();
    if((more||(!view.query&&online?.more))&&!online?.loading&&!online?.error){
      observer=new IntersectionObserver(entries=>{
        if(view&&!reader.open&&entries[0].isIntersecting)moreItems();
      },{rootMargin:'220px 0px'});
      observer.observe(end);
    }
  }
  function moreItems(){
    if(!view||view.online?.loading)return;
    observer?.disconnect();
    if(view.take<items.length){view.take+=batch;appendTiles()}
    else if(view.online?.more)fetchPage();
  }
  async function fetchPage(){
    const online=view.online;
    if(!online||request&&!request.signal.aborted)return;
    const controller=request=new AbortController();
    online.loading=true;online.error='';
    if(view.query)searchStatus();
    appendTiles();
    const first=online.page===0;
    // Keep both pages private to this request until it completes. A tab switch can
    // abort the second page, and resuming must not skip the first one.
    const incoming=new Map();
    let page=online.page,last;
    try{
      // The offline sample often contains most of the first GitHub page. Fetch at most
      // one additional page on an explicit click, and never auto-scroll through the API.
      for(let i=0;i<2;i++){
        const result=await searchGitHub(online.term,page+1,controller.signal);
        if(controller.signal.aborted||view?.online!==online)return;
        for(const raw of result.items){
          const id=key(raw.repo);
          if(online.seen.has(id)||incoming.has(id)||!GG.showSearchResult(raw))continue;
          incoming.set(id,raw);
        }
        page++;last=result;
        if(!result.more||!view.query||incoming.size>=5||result.incomplete)break;
      }
    }catch(e){
      if(controller.signal.aborted||view?.online!==online)return;
      online.error=/[\u4e00-\u9fff]/.test(e.message)?e.message:'未能连接 GitHub。请稍后重试，站内项目仍可浏览。';
    }finally{
      if(request===controller)request=null;
    }
    online.loading=false;
    if(last){
      Object.assign(online,{page,more:last.more,total:last.total,incomplete:online.incomplete||last.incomplete});
    }
    const rows=GG.findProjects([...incoming.values()],view.query,{fromGitHub:true}).map(getNote);
    for(const id of incoming.keys())online.seen.add(id);
    for(const row of rows)online.added.add(key(row.repo));
    const promote=first&&view.query&&rows.length&&!reader.open;
    if(promote){
      online.items.splice(online.items[0]?.curated?1:0,0,...rows);
      view.take=batch;
      draw();
    }else{
      online.items.push(...rows);
      if(reader.open&&rows.length)reader.querySelector('[data-feed=next]').disabled=false;
      if(!view.query||!first)view.take=online.items.length;
      if(view.query)searchStatus();
      appendTiles();
    }
  }
  function web(query=''){
    if(libraryMode())return;
    const plan=query&&GG.searchPlan(query);
    if(query&&!plan.canSend)return;
    const local=query?items.slice():[];
    reset();view.query=query;view.group=query?0:7;
    view.online={page:0,term:plan?.term||'',seen:new Set(local.map(it=>key(it.repo))),added:new Set(),
      localCount:local.length,items:local,loading:true};
    draw();fetchPage();
    if(query&&$('.query-info').getBoundingClientRect().top<0)$('.query-info').scrollIntoView();
  }
  function search(){
    const input=$('#query'),q=input.value.trim();
    $('#feed-alert').textContent='';
    if(!libraryMode()&&isLink(q)){
      try{
        const repo=GG.pastedRepo(q);
        input.value='https://github.com/'+repo;
        ui.navigate('repo/'+repo);
      }
      catch(e){
        $('#feed-alert').innerHTML=h(e.message)+' <a class="text-link" href="#learn/link">跟着找一次 '+icon('go',14)+'</a>';
        input.focus();
      }
      return;
    }
    reset();view.query=q;view.group=0;draw();
    if(!q)input.focus();
  }
  function selectGroup(group){
    $('#query').value='';adjustInput();
    if(modes[group]&&view.group===group)group=0;
    if(group===dailyId){
      if(view.updates){view.updates=false;view.take=batch;draw()}
      ui.navigate('daily');return;
    }
    if(group===7)web();
    else{reset();view.query='';view.group=group;draw()}
    const active=$('.filter-rail [aria-pressed=true]');
    if(active){
      const rail=$('.filter-rail');
      rail.scrollLeft=Math.max(0,active.offsetLeft-(rail.clientWidth-active.offsetWidth)/2);
    }
  }
  function adjustInput(){
    const q=$('#query').value.trim();
    $('#feed-alert').textContent='';
    $('#erase').hidden=!q;
    $('.lookup [type=submit]').innerHTML=(!libraryMode()&&isLink(q)?'解析':'搜索')+icon('arrow',18);
  }
  function shuffle(){
    const previous=items[0];
    const list=view.order;
    for(let i=list.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [list[i],list[j]]=[list[j],list[i]];
    }
    const relevant=list.filter(item=>inGroup(item,view.group));
    if(relevant[0]===previous&&relevant.length>1)list.unshift(...list.splice(list.indexOf(relevant[1]),1));
    view.take=batch;draw();
  }
  function showReader(item){
    current=item;
    const i=deck.indexOf(item),count=deck.length;
    document.title=item.name+' · 项目笔记 · GitGuide';
    const github='https://github.com/'+item.repo;
    const analysis=GG.snapshotRoute(item.repo)||'repo/'+item.repo;
    const description=GG.searchDetails(item).intro||(item.unknown?item.name:item.headline);
    const walk=GG.firstUse(item,ui);
    reader.innerHTML=`
      <div class="reader-top between">
       <button class="icon-btn" data-feed="exit" aria-label="关闭笔记">${icon('close',22)}</button>
       <div class="paging">
       <button data-feed="prev" aria-label="上一篇" ${i<=0?'disabled':''}>${icon('back',19)}</button>
       <span>${i+1} / ${count}</span>
       <button data-feed="next" aria-label="下一篇" ${i===count-1&&!view.online?.more?'disabled':''}>${icon('arrow',19)}</button>
       </div>
      </div>
      <p id="reader-loading" role="status"></p>
      <div class="reader-scroll">
        <div class="reader-left">
         ${cover(item,'story-illustration')}
         <div class="note-id">
           <strong>${h(item.name)}</strong>${starCount(item)}
         </div>
         ${ui.openLink(github,item.repo,'source-repo')}
         <div class="note-tags"><span class="pill">${h(item.group)}</span><span class="tag">${h(item.mode)}</span></div>
         <div class="reader-origin">${item.rank?'星数榜第 '+item.rank+' 名 · ':item.origin?'每日上新 · ':''}${item.curated?'GitGuide 精选 · ':item.origin?'自动收录 · ':item.indexed?'GitHub 主题收录 · ':'GitHub 公开资料 · '}${h(item.asof||'')}${item.archived?' · 仓库已归档':''}</div>
        </div>
        <article class="note-body">
          <h2 id="note-title">${h(description)}</h2>
          ${walk}
          ${!item.curated&&item.original?`<details class="note-original"><summary>查看作者原文</summary><blockquote>${h(item.original)}</blockquote></details>`:''}
          <h3>解决什么问题？</h3><p>${h(item.problem)}</p>
          ${!item.unknown&&!item.brief?`<p>${item.curated?'':'根据'+h(item.source)+'推测，它可能帮你'}${h(item.solution)}${item.curated?'':'。'}</p>`:''}
          ${item.people?`<h3>适合谁？</h3><p>${h(item.people)}</p>`:''}
          ${walk?'':`<h3>第一次怎么试？</h3><p>${h(item.trial)}</p>`}
          <div class="note-limit">${icon('info',16)}<span>${h(item.limit)}</span></div>
        </article>
      </div>
      <div class="reader-bottom">
        ${saveControl(item,true)}<span id="reader-status" role="status"></span>
        ${ui.openLink(item.url,item.cta,walk?'btn primary':'btn')}
        <a class="btn${walk?'':' primary'}" href="#${h(analysis)}" data-deep>${analysis.startsWith('repo/')?'联网解析':'完整解析'} ${icon('arrow',17)}</a>
      </div>`;
    if(!reader.open)reader.showModal();
    $('.reader-scroll').scrollTop=0;
    reader.querySelector('[data-feed=exit]').focus({preventScroll:true});
  }
  function openStory(item,fromCard){
    if(!item)return;
    item=items.find(v=>key(v.repo)===key(item.repo))||item;
    deck=items.includes(item)?items.slice():[item];
    if(fromCard)history.pushState({fromFeed:true},'','#'+storyPath(item));
    showReader(item);
  }
  async function step(dir){
    const i=deck.indexOf(current)+dir;
    const online=view?.online;
    if(dir>0&&i===deck.length&&online&&(online.more||items.length>i)&&items.includes(current)){
      const previous=current;
      if(online.loading)return;
      if(items.length<=i){
        $('#reader-loading').textContent='正在读取下一批项目…';
        await fetchPage();
        if(!reader.open||current!==previous||view?.online!==online)return;
        $('#reader-loading').textContent=online.error?online.error+' 再点右箭头重试。':'';
        if(online.error)return;
      }
      deck=items.slice();
      if(!deck[i]){
        $('#reader-loading').textContent=online.more?'这批没有新项目，点右箭头继续。':'已经读完了。';
        reader.querySelector('[data-feed=next]').disabled=!online.more;
        return;
      }
    }
    const next=deck[i];
    if(!next)return;
    history.replaceState(history.state,'','#'+storyPath(next));
    showReader(next);
  }
  function dismiss(){
    if(history.state?.fromFeed){history.back();return}
    history.replaceState(null,'','#'+pageName());
    show(libraryMode());
  }
  function title(){
    if(view.group===dailyId)document.title=view.updates?'精选动态 · GitGuide':(view.issue.chart?'GitHub 星数百强榜':'每日上新')+' · '+view.issue.date+' · GitGuide';
    else document.title=libraryMode()?'我的收藏 · GitGuide':'GitGuide · 发现好用的 GitHub 项目';
  }
  function show(mine,repo,day=null,example=null){
    const next=mine?library:discover;
    if(next!==view){
      leave();view=next;
      main.innerHTML=header();
      $('#lookup').onsubmit=e=>{e.preventDefault();search()};
      $('#query').oninput=adjustInput;
      $('#erase').onclick=()=>{$('#query').value='';adjustInput();search()};
      draw();
      $('.filter-rail').scrollLeft=view.railX;
      main.focus({preventScroll:true});window.scrollTo(0,view.y);
      if(view.online?.loading)fetchPage();
    }
    if(example&&view.query!==example){
      request?.abort();request=null;
      Object.assign(view,{group:0,query:example,online:null,updates:false,take:batch});
      $('#query').value=example;adjustInput();draw();
      $('.filter-rail').scrollLeft=0;
      window.scrollTo(0,0);
    }else if(day&&fresh){
      const issue=day==='latest'?chart:editions.find(i=>i.date===day)||editions[0];
      if(!['latest','new'].includes(day)&&day!==issue.date){
        history.replaceState(null,'','#daily/new');
        ui.note('这期已不在最近 7 天的列表里，已打开最近一期。');
      }
      if(view.group!==dailyId||view.issue!==issue){
        request?.abort();request=null;
        Object.assign(view,{group:dailyId,query:'',online:null,issue,updates:false,take:batch});
        $('#query').value='';adjustInput();draw();
        $('.filter-rail').scrollLeft=0;
        window.scrollTo(0,0);
      }
    }else if(!mine&&!repo&&view.group===dailyId&&['','#discover'].includes(location.hash)){
      selectGroup(0);
    }
    title();
    const item=repo&&(cache.get(key(repo))||feature(repo)||(GG.directory.has(key(repo))&&getNote(GG.directory.get(key(repo)))));
    if(item)openStory(item,false);
    else{
      if(reader.open){
        reader.close();current=null;
        if(observer)observer.observe($('.feed-end'));
      }
      if(repo){
        history.replaceState(null,'','#'+pageName());
        try{ui.navigate('repo/'+parseRepo(repo))}catch{ui.note('没有找到这篇笔记')}
      }
    }
  }
  function leave(){
    if(!view)return;
    if(reader.open)reader.close();
    view.y=scrollY;view.railX=$('.filter-rail').scrollLeft;
    observer?.disconnect();sizer.disconnect();request?.abort();request=null;
    view=null;current=null;deck=[];
  }
  document.addEventListener('click',e=>{
    const el=e.target.closest('[data-story],[data-save],[data-group],[data-feed],[data-deep]');
    if(!el)return;
    if(el.hasAttribute('data-save')){setSaved(el);return}
    if(!view)return;
    if(el.hasAttribute('data-deep')){
      if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey)ui.fromNote(storyPath(current));
      return;
    }
    if(el.dataset.story){
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      e.preventDefault();openStory(cache.get(key(el.dataset.story)),true);return;
    }
    if(el.dataset.group!==undefined){selectGroup(Number(el.dataset.group));return}
    switch(el.dataset.feed){
      case 'example':$('#query').value=el.textContent;adjustInput();search();break;
      case 'switch-list':ui.navigate(view.issue.chart?'daily/new':'daily');break;
      case 'updates':view.updates=!view.updates;view.take=batch;draw();break;
      case 'web':web(view.query);break;
      case 'local':
        if(view.query){reset();draw();$('.query-info').scrollIntoView({block:'nearest'})}
        else selectGroup(0);
        break;
      case 'retry':fetchPage();break;
      case 'mix':shuffle();break;
      case 'more':moreItems();break;
      case 'exit':dismiss();break;
      case 'prev':step(-1);break;
      case 'next':step(1);break;
      case 'top':window.scrollTo(0,0);break;
    }
  });
  reader.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
  reader.addEventListener('click',e=>{
    const r=reader.getBoundingClientRect();
    if(e.target===reader&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dismiss();
  });
  reader.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey)return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}
  });
  let touch;
  reader.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true});
  reader.addEventListener('touchend',e=>{
    if(!touch)return;
    const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
    if(Math.abs(dx)>62&&Math.abs(dx)>1.8*Math.abs(dy))step(dx<0?1:-1);
    touch=null;
  },{passive:true});
  return {show,leave,resultButton};
}
GG.createDiscovery=createDiscovery;
})();
