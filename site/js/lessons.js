(() => {
'use strict';
const glossary=[
 ['Repository','仓库 / Repo','一个项目在 GitHub 上的家，存放文件、历史版本和相关讨论。','在 github.com/vuejs/core 里，vuejs 是组织，core 是仓库。'],
 ['README','项目说明书','仓库首页下方的介绍。先找它解决什么问题，再找安装和使用方法。','按 Ctrl + F 或 ⌘ + F 搜索 Quick Start，可以快速找到上手部分。'],
 ['Star','收藏','登录后可以给项目加星，方便回头再找。星数表示关注度。','点项目右上角的 Star，再从头像菜单打开 Your stars。'],
 ['Releases','发布版本','作者整理好的版本记录，有时还附带可以直接安装的程序。','在 Releases 的 Assets 下找适合系统的安装包。Source code 是源码压缩包。'],
 ['Git','版本管理工具','记录文件的每次修改，方便对比、回退和多人协作。','在终端输入 git --version 查看是否已安装。'],
 ['GitHub','代码托管平台','帮大家把 Git 项目放到网上，一起讨论和改进。','即使没有账号，也可以阅读和下载公开仓库。'],
 ['Clone','克隆','把仓库及版本记录复制到自己电脑，之后还能接收更新。','点 Code，复制 HTTPS 地址，在终端输入 git clone 加上地址。'],
 ['Fork','创建自己的副本','在你的 GitHub 账号里创建项目副本，方便修改并向原作者提建议。','点仓库上方的 Fork，确认 Owner 是你，再点 Create fork。'],
 ['Branch','分支','从某个版本分出的独立工作线。可以在里面尝试修改。','main 常是默认分支，也有项目使用 master、develop 或 canary。'],
 ['Commit','提交','把这次修改记录成一个版本，用一句话说明改了什么。','修正说明文字后，把提交说明写成「修正文档中的安装路径」。'],
 ['Pull Request','合并请求 / PR','把一个分支的改动提交给另一个分支的维护者审阅。','打开 Files changed 检查差异，确认只包含你想提交的改动。'],
 ['Issue','问题和需求','项目的讨论记录，常用来报告问题或建议功能。','先搜报错最后一行，看看是否已有解决方法。'],
 ['License','许可证','作者写明的使用、修改和分发条件。公开可见不代表可以任意分发。','准备发布修改版前，先打开 LICENSE 阅读署名与分发要求。'],
 ['Terminal','终端 / 命令行','一个可以输入文字指令操作电脑的窗口。每输入一条命令，按回车执行。','在 Mac 搜索「终端」，Windows 可以搜索 PowerShell。'],
 ['Tech stack','技术栈','一个项目用到的语言、框架、数据库和工具的组合。','网页用 Vue，接口用 FastAPI，数据存在 PostgreSQL。'],
 ['Dependency','依赖','项目借用的其他人写好的工具或代码包。版本不一致可能导致启动失败。','package.json 和 requirements.txt 常用于记录依赖。'],
 ['Framework','框架','预先设计好的项目结构和工具，开发者在上面实现功能。','Django 提供路由和管理后台，省去从头搭建的工作。'],
 ['API','接口','程序与程序约定好的沟通方式。一个发请求，另一个按约定返回结果。','GitGuide 用 GitHub 的公开接口获取仓库语言信息。'],
 ['Environment variable','环境变量 / .env','程序运行时从环境读取的配置，常用来指定端口或连接地址。','只在本机按 .env.example 填写 .env，切勿发布包含密码的文件。'],
 ['Port','端口','同一台电脑区分不同网络服务的编号。','localhost:5173 中，5173 是端口，localhost 代表当前电脑。'],
 ['Build','构建 / 打包','把开发文件转换成可供浏览器或服务器使用的产物。','Vite 默认把打包后的网页放进 dist 文件夹。'],
 ['Deploy','部署 / 上线','把做好的程序放到目标环境运行，并验证其他人能否正常访问。','静态网页可以发布到 GitHub Pages，后端程序需要能运行服务的平台。'],
 ['Docker','容器','把程序和所需的运行环境组合成镜像，再根据镜像启动容器。','docker compose ps 可以查看当前项目里各个容器的状态。'],
 ['Localhost','本机地址','指向你当前设备的地址，通常用来试跑网页。','把 localhost 分享给朋友，他们打开的是自己的电脑。'],
 ['CLI','命令行工具','用输入指令的方式调用功能的程序。','git 是管理代码版本的命令行工具。']
];
glossary.push(
 ['Assets','发布附件','作者在某个发布版本下提供的文件，可能含安装包、校验文件和源码。','看清系统和处理器再选文件，别只看下载次数。'],
 ['Source code','源代码','开发者编写的文件，通常需要开发环境才能运行。','Source code (zip) 可以用来阅读或修改项目。'],
 ['Watch','关注通知','选择需要接收的仓库活动提醒。','只想了解新版本，可以选 Custom，再勾选 Releases。'],
 ['Public','公开可见','所有人都可以查看公开仓库的内容。','公开不代表允许随意转发或商用，先看许可证。'],
 ['Private','私有仓库','只有获得权限的用户可以查看仓库。','个人练习可以先选 Private。'],
 ['Merge','合并','把一个分支里的改动整合到另一个分支。','将 learn-readme 的改动加入自己的默认分支。'],
 ['GitHub Pages','静态网站托管','把仓库里的网页文件发布到公开网址。','适合个人介绍、项目文档等静态页面。']
);
const groups=['找项目和装软件','账号和基础操作','运行和排错','协作和发布'];
const number=i=>String(i+1).padStart(2,'0');
const os=read=>read('os',/Win/i.test(navigator.platform)?'win':/Mac/i.test(navigator.platform)?'mac':'linux');
function osSelect(read){
 return `<div class="os-pick" aria-label="选择系统">${[['mac','macOS'],['win','Windows'],['linux','Linux']].map(([key,name])=>`<button data-action="os" data-os="${key}" aria-pressed="${os(read)===key}">${name}</button>`).join('')}</div>`;
}
function terminalHelp(read){
  return ({
   win:'打开解压后的项目文件夹。点文件资源管理器顶部地址栏，输入 powershell，按回车。蓝色或黑色的命令窗口就会在这个文件夹打开。以下命令用 PowerShell 执行。',
   mac:'按 ⌘ + 空格，输入「终端」并回车。要进入项目文件夹，先输入 cd 和一个空格，再把文件夹从访达拖到终端窗口，按回车。',
   linux:'在文件管理器里进入项目文件夹，右键空白处，选择「在终端中打开」。也可以在终端输入 cd 和一个空格，拖入文件夹路径，再按回车。'
  })[os(read)];
}
function learn(id,ui){
 const {openLink:link,code,task,read,progress,h}=ui;
 const list=GG.course;
 const n=Math.max(0,list.findIndex(l=>l.id===id)),lesson=list[n];
 const checks=read('checks',{}),keys=list.map(l=>'lesson-'+l.id);
 const last=list.findIndex(l=>l.id===read('lastLesson',''));
 const next=last>=0&&!checks[keys[last]]?last:keys.findIndex(key=>!checks[key]);
 const resume=next>0&&next!==n&&(last>0||keys.some(key=>checks[key]));
 if(id&&lesson.id===id)ui.write('lastLesson',id);
 const body=lesson.render({link,code,ui:{osSelect:osSelect(read)},terminal:'<p>'+terminalHelp(read)+'</p>',platform:os(read)});
 const jump=(slug,label)=>`<a href="#learn/${slug}">${label} ${icon('go',14)}</a>`;
 const parts=body.steps.map(([head,...text],i)=>`<section class="learn-step">
   <h3><span>${i+1}</span>${head}</h3>
   ${text.map(p=>p.startsWith('<div')?p:'<p>'+p+'</p>').join('')}
 </section>`).join('');
 const nav=list.map(({id,title},i)=>`${i%3===0?`<strong>${groups[i/3]}</strong>`:''}
   <a href="#learn/${id}" ${i===n?'aria-current="page"':''} class="${checks[keys[i]]?'done':''}">
    <span>${number(i)}</span>${title}${icon('check',15)}</a>`).join('');
 const mobile=groups.map((name,g)=>`<optgroup label="${name}">${list.slice(g*3,g*3+3).map((l,i)=>`<option value="${l.id}" ${l===lesson?'selected':''}>${checks['lesson-'+l.id]?'✓ ':''}${number(g*3+i)}　${l.title}</option>`).join('')}</optgroup>`).join('');
 document.title=lesson.title+' · GitHub 入门 · GitGuide';
 const main=document.querySelector('main');
 main.innerHTML=`<div class="wrap inner academy">
  <div class="page-heading"><h1>GitHub 入门</h1>
    <p>12 节实操课，无需登录就能练习。</p>
    <div class="course-goals">${jump('download','下载软件')}${jump('run','做个网页')}${jump('issue','解决报错')}</div>
    ${!n&&resume?`<a class="resume-lesson" href="#learn/${list[next].id}">${icon('history',15)}继续第 ${next+1} 课 · ${list[next].title} ${icon('go',14)}</a>`:''}
  </div>
  <div class="columns">
   <aside class="side">
    <h2>课程目录</h2>${progress(keys)}
    <select class="course-select" aria-label="选择入门课程">${mobile}</select>
    <nav aria-label="入门课程" class="lesson-nav">${nav}</nav>
   </aside>
   <article class="panel prose lesson" data-lesson="${lesson.id}">
    <div class="course-meta"><span class="pill">第 ${n+1} 课</span><span>约 ${lesson.minutes} 分钟</span>
      ${main.dataset.courseUrl&&/^https?:$/.test(location.protocol)?'<button data-action="share-lesson">'+icon('copy',15)+'复制本课链接</button>':''}
    </div>
    <h2>${lesson.title}</h2><p>${lesson.goal}</p>
    <div class="course-terms">点词看解释 ${lesson.terms.map(t=>`<button class="word" data-action="word" data-word="${h(t)}">${h(t)}</button>`).join('')}</div>
    ${lesson.id==='issue'?'<div id="trouble"></div>':''}
    ${parts}
    <details class="course-help"><summary>${icon('help',18)}${body.help[0]}</summary><p>${body.help[1]}</p></details>
    <div class="lesson-status"><strong>完成标志</strong><p>${body.done}</p>${task(keys[n],'我已完成本课练习',!!checks[keys[n]])}</div>
    <div class="course-next">${n?`<a class="btn" href="#learn/${list[n-1].id}">${icon('back',17)} 上一课</a>`:'<a class="btn" href="#home">去解析</a>'}
      ${n+1<list.length?`<a class="btn primary" href="#learn/${list[n+1].id}">下一课 ${icon('arrow',17)}</a>`:'<a class="btn primary" href="#discover">去发现项目</a>'}
    </div>
    ${n+1<list.length?`<p class="coming-up">下一课 · ${list[n+1].title}</p>`:''}
   </article>
  </div></div>`;
 GG.practice(main.querySelector('.lesson'),lesson.id,ui,os(read));
 if(lesson.id==='issue')trouble(main.querySelector('#trouble'));
 const picker=main.querySelector('.course-select');
 picker.onchange=()=>ui.navigate('learn/'+picker.value);
 const current=main.querySelector('.lesson-nav [aria-current]');
 const side=main.querySelector('.side');
 if(current.offsetTop+current.offsetHeight>side.clientHeight)side.scrollTop=current.offsetTop-side.clientHeight/2;
}
function updateCourseProgress(ui,checked){
 const here=document.querySelector('.lesson-nav [aria-current]');
 here.classList.toggle('done',checked);
 const option=document.querySelector('.course-select').selectedOptions[0];
 option.textContent=(checked?'✓ ':'')+option.textContent.replace(/^✓ /,'');
 document.querySelector('.side .progress').outerHTML=ui.progress(GG.course.map(l=>'lesson-'+l.id));
}

const fixes=[
 [/资产|releases|assets|source code|只有源码|下载|安装包|压缩包|\.zip\b/i,'找不到安装包','先看 README 的 Download（下载）或作者官网。若从 GitHub 下载，打开 Releases → Latest，再展开 Assets。','如果只有 Source code，可能没有现成安装包。先查支持的设备和网页版。','download'],
 [/安全警告|未知发布者|签名|不受信任|无法验证|恶意|certificate|ssl|身份不明|有风险/i,'安全检查拦住了','先停下来，保持系统的安全检查开启。去作者官网核对发布者、签名和版本。','签名无效、证书异常或仍无法确认来源时，先别安装，也别输入账号信息。','choose'],
 [/404|not found.*repo|repository not found|页面不存在|找不到仓库/i,'404 · 找不到项目','网址应有 github.com/作者/项目名 两段。去掉多余标点，再从作者官网重新打开。','如果是私有项目，需要作者授权。本站只能解析公开项目。','link'],
 [/403|429|rate.?limit|限流|访问频繁|限制了匿名/i,'访问次数受限','先停止连续刷新。回到发现页，打开已收录项目的笔记或完整解析，可以直接读已保存的资料。','等提示的时间过去后再试。遇到权限限制要核对访问权限，无需把令牌交给网站。','discover'],
 [/timed? ?out|network|err_connection|无法访问|断网|打不开|连不上|超时|白屏/i,'页面暂时打不开','先检查网络。在短视频应用里，试试右上角菜单的「在浏览器中打开」。','如果只有 GitHub 连不上，已加载的课程、精选笔记和热榜可以继续使用。','discover'],
 [/address already in use|eaddrinuse|端口.*占用|winerror 10048|errno (48|98)\b/i,'端口已被占用','看看自己是否已经开着一次预览。如果是，回到那个终端，按 Ctrl + C 停止后再试。','第 8 课也可以把命令和浏览器地址里的 8000 同时改为 8001。不要随便结束其他进程。','run'],
 [/no such file|cannot find (?:the )?path|not a git repository|找不到.*(?:路径|目录|文件)|系统找不到/i,'文件或目录不对','Windows 的 PowerShell 用 Get-Location 看路径，Get-ChildItem 看文件。Mac 和 Linux 分别用 pwd、ls。','确认文件名和大小写。解压的 ZIP 不含 Git 历史，要同步更新请先用 Git 克隆。','terminal'],
 [/command not found|not recognized|不是内部或外部命令|无法识别|找不到命令|无法将.*识别|未找到命令/i,'电脑认不出这条命令','先检查第一个单词有没有拼错。不要把示例开头的 $、> 或目录名一起复制。','比如 git 没有安装，先到 Git 官网核对安装说明。装好后重开终端，用 git --version 检查。','terminal'],
 [/module.?not.?found|no module named|cannot find module|缺少依赖|找不到模块/i,'缺少项目需要的组件','先在 README 找 Requirements 或 Installation，核对运行环境和版本。','检查是否进入正确的项目目录和虚拟环境。不要根据陌生报错直接安装同名软件。','terminal'],
 [/permission denied|access is denied|拒绝访问|没有权限|eacces|无权访问/i,'当前账号没有权限','核对文件位置与账号，只在自己有权操作的目录中练习。保存时试试自己的文档文件夹。','团队项目先联系维护者核实权限。不要为了消除报错就改用管理员权限。','account']
];
function matchProblem(value){
 const text=value.trim().slice(0,300);
 if(!text)return null;
 // Sensitive warnings and access errors take priority over general download questions.
 return fixes.slice(1).find(([pattern])=>pattern.test(text))||(fixes[0][0].test(text)?fixes[0]:null);
}
function trouble(box){
 box.innerHTML=`<div class="lab-title">${pixelIcon('terminal',18)} 卡在哪一步？<small>仅在本页匹配</small></div>
   <form autocomplete="off"><label for="symptom">只输入错误名或一句话，删掉用户名、密钥和文件路径。</label>
    <div><input type="text" id="symptom" placeholder="例如 404 或端口被占用" maxlength="300" autocapitalize="off" spellcheck="false" enterkeyhint="search"><button class="btn primary">查原因</button></div></form>
   <div class="symptoms">${['找不到安装包','GitHub 打不开','command not found','端口被占用'].map(t=>'<button type="button">'+t+'</button>').join('')}</div>
   <div class="resolution" role="status"></div>`;
 const field=box.querySelector('input'),out=box.querySelector('.resolution');
 function solve(){
   const match=matchProblem(field.value);
   if(!match){
     out.textContent=field.value.trim()?'暂时没认出这个错误。往下看第 1 步，找到最后一行的错误名，再试一次。':'先选一个常见问题，或输入错误名。';
     field.focus();return;
   }
   const [,title,check,action,slug]=match;
   const lesson=GG.course.find(l=>l.id===slug);
   out.innerHTML=`<strong>${title}</strong><p>${check}</p><p>${action}</p><a class="text-link" href="#${lesson?'learn/'+lesson.id:'discover'}">${lesson?lesson.title:'回到发现项目'} ${icon('go',15)}</a>`;
   out.scrollIntoView({block:'nearest'});
 }
 field.oninput=()=>out.textContent='';
 box.querySelector('form').onsubmit=e=>{e.preventDefault();solve()};
 for(const b of box.querySelectorAll('.symptoms button'))b.onclick=()=>{field.value=b.textContent;solve()};
}
GG.matchProblem=matchProblem;

function words({h}){
 document.title='术语词典 · GitGuide';
 document.querySelector('main').innerHTML=`<div class="wrap inner"><div class="page-heading"><h1>术语词典</h1><p>看不懂的英文，换一句简单的话来解释。</p></div>
 <label class="search-field">${icon('search')}<input type="search" placeholder="搜索中文或英文，例如 仓库、Fork、部署" aria-label="搜索术语"></label>
 <div class="word-grid" aria-live="polite"></div></div>`;
 const field=document.querySelector('.search-field input');
 function search(){
   const term=field.value.trim().toLowerCase();
   const glossaryPlus=[...glossary,...Object.entries(GG.explanations).filter(([k])=>!glossary.some(([n])=>n===k)).map(([key,desc])=>[key,'开发技术',desc,''])];
   document.querySelector('.word-grid').innerHTML=glossaryPlus.filter(w=>!term||w.join(' ').toLowerCase().includes(term)).map(([word,title,desc,eg])=>
    `<article><h3>${h(word)}</h3><b>${h(title)}</b><p>${h(desc)}</p>${eg?`<div>${h(eg)}</div>`:''}</article>`).join('')||'<p class="muted">没有匹配的词，试试少输入几个字。</p>';
 }
 search();field.addEventListener('input',search);
}
function word(term,{h,popup}){
 const g=glossary.find(([word])=>word===term);
 if(g)popup(g[0]+' · '+g[1],`<div class="prose"><p>${h(g[2])}</p><p>${h(g[3])}</p></div><a class="btn end" href="#words">打开术语词典</a>`);
}
Object.assign(window.GG,{learn,updateCourseProgress,word,words,os,osSelect,terminalHelp});
})();
