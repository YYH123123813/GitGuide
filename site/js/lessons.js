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
    <div class="course-goals">${jump('download','下载软件')}${jump('run','运行网页')}${jump('issue','解决报错')}</div>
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
