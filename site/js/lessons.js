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
const lessons=[
 ['link','认识仓库，复制链接','找到项目地址、说明书和作者。'],
 ['download','下载和安装项目','分清现成软件、源码压缩包和克隆。'],
 ['terminal','第一次打开终端','找到项目目录，输入第一条命令。'],
 ['fork','收藏和修改项目','用自己的副本练习分支与提交。'],
 ['issue','遇到问题怎么办','读懂报错、搜索 Issue，再描述问题。'],
 ['pr','提交第一个改动','检查修改，尝试创建 Pull Request。']
];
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
 const {openLink:link,code,addressHelp,task,read,progress}=ui;
 const n=Math.max(0,lessons.findIndex(item=>item[0]===id)),[slug,title,subtitle]=lessons[n];
 const steps=[
 [addressHelp(),
  `<h3>看懂仓库首页</h3><p>默认打开的 <b>Code</b> 页列出项目文件。往下滚动找到 <b>README</b>，它相当于项目说明书。先看截图或 Demo，确认是不是你要找的工具。</p>
  <div class="fake-repo"><div class="between"><strong>${icon('github')} vuejs / core</strong><span>☆ Star</span></div><div class="between"><span>⑂ main ▾</span><b>&lt;&gt; Code ▾</b></div>
  <div>${icon('folder',16)} packages <small>代码目录</small></div><div>${icon('file',16)} README.md <small>使用说明</small></div><div>${icon('file',16)} LICENSE <small>使用条件</small></div></div>
  <p>英文看不懂时，用浏览器的「翻译成中文」。命令和文件名请对照英文原文，翻译后复制可能会出错。</p>`,
  `<h3>练习一下</h3><p>点开 ${link('https://github.com/vuejs/core','Vue 的仓库')}，在 README 里找到教程链接。再复制地址，回首页试一次解析。</p>`],
 [`<h3>想直接用软件</h3><p>先找 README 里的官网或在线演示。需要安装时，点右侧 <b>Releases</b>，选带 Latest 标记的正式版，展开下方的 Assets。</p>
  <p>Windows 常见 .exe 或 .msi，Mac 常见 .dmg 或 .pkg。Mac 点左上角苹果菜单 → 关于本机，Apple 芯片选 arm64，Intel 选 x64。只从可信作者的正式发布页下载，保留系统安全检查。</p>`,
  `<h3>想阅读或学习代码</h3><p>回到 Code 页，点绿色 <b>Code</b> 按钮，选择 <b>Download ZIP</b>。下载完成后先解压，打开带有 README 的那层文件夹。它就是后面所说的「项目根目录」。</p><p>如果只看到 Source code (zip)，说明这一项提供的是源码。缺少安装包时，可以继续读 README 的 Installation 一节。</p>`,
  `<h3>想持续接收代码更新</h3><p>安装 ${link('https://git-scm.com/downloads','Git')} 后打开终端，输入下方命令。以 Vue 为例，运行后当前目录会多出一个 core 文件夹。</p>${code('git clone https://github.com/vuejs/core.git')}<p>第一次尝试可以只下载 ZIP。已经下载过的项目不要重复覆盖。</p>`],
 [`<h3>打开窗口</h3>${osSelect(read)}<p>${terminalHelp(read)}</p>`,
  `<h3>确认当前位置</h3><p>下面两行分别显示当前目录和文件列表。点复制，粘贴到终端，再按回车。能看到 README 或项目的配置清单就找对了。</p>${code(os(read)==='win'?'Get-Location\nGet-ChildItem':'pwd\nls')}`,
  `<h3>看懂运行结果</h3><p>以检查 Git 为例。看到 git version 和一串数字就说明装好了。如果提示 command not found 或「无法识别」，先 ${link('https://git-scm.com/downloads','安装 Git')}，关闭终端再重新打开。</p>${code('git --version')}<p>启动网站后，终端可能一直显示日志。保持窗口开启，把它显示的 http://localhost 地址复制到浏览器。要停止服务时回到该窗口按 Ctrl + C，Mac 也是 Ctrl。</p>`],
 [`<h3>先收藏</h3><p>在 ${link('https://github.com/signup','GitHub 注册')} 并登录，打开感兴趣的仓库，点右上角 Star。再点自己的头像 → Your stars，就能找回它。</p>`,
  `<h3>在自己的副本里练习</h3><p>用 ${link('https://github.com/octocat/Hello-World','Hello-World 示例仓库')} 练习。点右上角 Fork → Create a new fork，确认 Owner 是你自己，点 Create fork。页面左上角应该变成「你的名字 / Hello-World」。公开仓库的副本通常也公开，练习时只写公开内容。</p>`,
  `<h3>单独建个分支，保存第一次修改</h3><p>点文件列表左上角的分支名，输入 <b>learn-readme</b>，选择 Create branch。打开 README，点铅笔图标，在末尾加一行练习文字。点 Commit changes，填写「练习修改项目说明」，确认提交到 learn-readme。</p><p>切换回默认分支，新文字应该还没出现。切回 learn-readme 又能看到了。</p>`],
 [`<h3>缩小问题范围</h3><p>先看终端最后几行。找不到命令时检查安装和版本，找不到文件时检查所在目录，提示端口被占用时先停掉自己上一次启动的服务。</p>`,
  `<h3>搜索已经解决的问题</h3><p>点仓库上方 Issues，搜索框中去掉 is:open，输入错误名和一两个关键词，例如 EADDRINUSE。点开 Closed 记录，优先看维护者的说明。看不到 Issues 时，查阅 README 里的 Support 链接。</p>`,
  `<h3>还没解决，再考虑提问</h3><p>在 New issue 里按作者的模板填写。下面这段可以先复制到本地补全，检查无误后自行提交。请删掉日志中的密钥、账号、个人路径和敏感数据。</p>${code('我在做什么\\n系统、项目版本和运行环境\\n最少复现步骤\\n预期结果\\n实际结果和脱敏后的错误信息\\n已经尝试过的方法'.replaceAll('\\n','\n'))}`],
 [`<h3>先确认投稿规则</h3><p>在项目首页找 CONTRIBUTING.md，确认改动符合维护者的要求。练习时请使用自己的仓库和分支，避免给原作者发测试请求。</p>`,
  `<h3>比较两个版本</h3><p>打开自己副本的 Pull requests → New pull request。如果有跨仓库选择，确认 base repository 和 head repository 都是自己的副本。base 选默认分支，compare 选 learn-readme。</p><p>下方绿色代表新增，红色代表删除。只应看到上一课添加的文字。发现额外文件、密钥或个人信息时先返回检查。</p>`,
  `<h3>说明为什么做这次修改</h3><p>点 Create pull request，写清改了什么、为什么改、怎么验证。只想练习可以到这里停下。准备好后再提交，之后到 Conversation 查看反馈，Files changed 查看差异。</p><p>若要继续修改，向同一个来源分支提交新版本，页面会自动更新。</p>`]
 ][n];
 const keys=lessons.map(l=>'lesson-'+l[0]);
 document.title=title+' · GitGuide';
 document.querySelector('main').innerHTML=`<div class="wrap inner"><div class="page-heading"><h1>GitHub 入门</h1><p>从复制链接开始，跟着做完第一次代码修改。</p></div>
 <div class="columns"><aside class="side"><h2>入门课程</h2>${progress(keys)}<div class="lesson-nav">${lessons.map(([s,t],i)=>`<a href="#learn/${s}" ${n===i?'aria-current="page"':''}><span>0${i+1}</span>${t}</a>`).join('')}</div></aside>
 <article class="panel prose lesson"><span class="pill">第 ${n+1} 课</span><h2>${title}</h2><p>${subtitle}</p>
 ${steps.map(b=>`<section>${b}</section>`).join('')}
 <div class="lesson-status">${lessons.map(([s],i)=>`<label ${i===n?'':'hidden'} class="task-check"><input type="checkbox" data-task="lesson-${s}" ${read('checks',{})[keys[i]]?'checked':''}><span>${icon('check',16)}</span>我已完成本课练习</label>`).join('')}</div>
 <div class="between end">${n?`<a class="btn" href="#learn/${lessons[n-1][0]}">上一课</a>`:'<a href="#home" class="btn">去解析</a>'}<a class="btn primary" href="#${n===lessons.length-1?'home':'learn/'+lessons[n+1][0]}">${n===lessons.length-1?'回到首页':'下一课'}${icon('arrow',17)}</a></div></article></div>
 </div>`;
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
Object.assign(window.GG,{learn,word,words,os,osSelect,terminalHelp});
})();
