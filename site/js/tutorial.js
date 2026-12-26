(() => {
'use strict';
const {html:h,osSelect,os,terminalHelp}=GG;
const term=word=>`<button data-action="word" data-word="${h(word)}" class="word">${h(word)}</button>`;
const source=(data,path='')=>{
  if(!path)return data.homepage;
  if(/^readme(\.(md|rst|txt|markdown))?$/i.test(path))return data.homepage+'#readme';
  const dir=path.endsWith('/');
  return data.homepage+(dir?'/tree/':'/blob/')+(data.branch||'HEAD').split('/').map(encodeURIComponent).join('/')+'/'+path.replace(/\/$/,'').split('/').map(encodeURIComponent).join('/');
};
function pathDescription(f){
  return [
   [/readme/i,'项目说明和快速开始'],[/\.env/,'需要自己填写的配置项'],[/docker.*compose|compose.ya?ml/,'列出一起启动的服务与端口'],
   [/Dockerfile/,'容器镜像的构建方式'],[/package\.json/,'依赖、版本和可执行脚本'],[/workspace|lerna|turbo\.json|nx\.json/,'多个子项目的组织方式'],
   [/pubspec\.yaml/,'Dart 依赖和应用配置'],[/requirements|pyproject|setup\.|Pipfile/,'Python 项目或工具配置'],[/contributing/i,'如何给作者提交修改'],[/license/i,'查看使用和分发权限'],
   [/^\.fvmrc$/,'查看项目指定的 Flutter 版本'],[/^CMakeLists\.txt$|^SConstruct$/,'源码的编译规则和可选模块'],[/\.slnx?$/,'在 Visual Studio 中打开多个工程'],[/^global\.json$/,'查看开发环境要求的 .NET 版本'],
   [/^mkdocs\.yml$/,'文档站点的目录与主题设置'],[/^codes\//,'按编程语言查找示例代码'],[/^editor\//,'查看编辑器的功能实现'],
   [/^docs/,'更详细的使用说明'],[/^examples?/,'可供模仿的小例子'],[/test/,'检查功能的自动化测试'],[/^packages/,'框架的子模块'],
   [/\.html$/,'网页结构和入口'],[/\.py$|\.js$|\.go$|\.rs$/,'从这里查找程序入口'],[/^web|^pages|^frontend/,'网页界面相关代码'],
   [/^api\//,'接收和处理请求的代码'],[/pom\.xml|\.gradle|Cargo\.toml|go.mod/,'构建和依赖配置']
  ].find(([re])=>re.test(f))?.[1]||'浏览核心代码与目录结构';
}
function listFiles(d,files){
  return `<div class="files">${files.map(f=>`<a class="line" href="${h(source(d,f))}" target="_blank" rel="noopener noreferrer">${icon(f.endsWith('/')?'folder':'file',17)}<b>${h(f)}</b><span>${pathDescription(f)}</span>${icon('upRight',16)}</a>`).join('')}</div>`;
}
function panel(title,content,extra=''){return `<section class="panel"><div class="between section-head"><h2>${title}</h2>${extra}</div>${content}</section>`}
function next(url,title){return `<div class="end"><a href="#${h(url)}" class="btn primary">${h(title)} ${icon('arrow',18)}</a></div>`}
function uses(d,link){
 const info=d.insight;
 const art=window.scenes[info.art];
 const origin=info.source==='软件包简介'?source(d,d.pkgPath):info.source.startsWith('README')?source(d,d.readme):d.homepage;
 const lead=info.brief?'项目用途':info.curated?'遇到的麻烦':info.unknown?'还缺少线索':'可能的场景';
 const rows=[
  [lead,info.problem],
  ['怎么帮你',info.brief?'':info.unknown||info.curated?info.solution:info.source+'中有「'+info.keyword+'」，它可能帮你'+info.solution+'。'],
  ['适合谁',info.people],['试一次',info.trial],['先留意',info.limit]
 ];
 const evidence=info.brief?link(origin,'核对作者说明'):info.curated?link(info.url,info.cta):link(origin,'核对'+(info.unknown?'作者说明':info.source));
 const example=info.flow?info.flow.split(' → ').map(s=>'<span>'+h(s)+'</span>').join(' '+icon('arrow',16)+' '):h(info.unknown?'先看看作者展示的用法':info.headline);
 return panel('解决了哪些问题？',`<div class="use-lead"><img class="pixel" src="${art.src}" width="${art.w}" height="${art.h}" alt=""><div><small>${h(info.source)}${!info.brief&&!info.unknown&&!info.curated?' · 按关键词推测':''}</small><h3 class="${info.flow?'example-flow':''}">${example}</h3></div></div>
 <dl class="use-list">${rows.filter(r=>r[1]).map(([label,val])=>`<div><dt>${label}</dt><dd>${h(val)}</dd></div>`).join('')}</dl>
 ${info.quote?`<blockquote><small>项目原文</small>${h(info.quote)}</blockquote>`:''}
 <div class="use-link">${evidence}</div>`);
}
function overview(d,root,ui){
 const {openLink:link}=ui;
 const doc=link(source(d,d.readme),'作者的项目说明');
 const similar={
  'vue':'想用 Vue 写网页，最快的方法是去官方互动教程改一个按钮。下载这个仓库得到的是 Vue 自身的源码。',
  'next':'新手可以创建一个自己的 Next.js 网站。这里的仓库用于开发框架本身，还提供了许多可单独尝试的示例。',
  'react':'先在官方在线编辑器改一行界面文案。准备好做完整页面后，再创建自己的小项目。',
  'fastapi':'建议先用几行 Python 做出一个能在浏览器里测试的接口。需要了解框架原理时，再读它的源码。',
  'vite':'试着生成一个空白网页，保存文件就能看到预览变化。这个仓库还提供了构建工具的源码。',
  'dify':'想体验功能，可以先看官方教程。想自己运行，先准备 Docker 和足够的电脑内存。调用模型还可能需要提供商账号并产生费用。',
  'lib':'先打开作者的安装说明，找到包名和最短使用示例。在一个测试项目里试用即可。',
  'reading':'先看目录，挑最感兴趣的一节阅读。除非作者有明确说明，阅读文档不需要安装环境。',
  'mono':'先找 examples、apps 或 packages。每个目录可能有自己的依赖和启动方式，优先找带独立说明的例子。'
 };
 const lead=(d.insight.curated&&!d.known?'日常使用优先看上面的「试一次」。想读代码或搭建开发环境，再看下面的仓库文件。':similar[d.kind])||'先找演示、文档或现成的安装包。想在自己的电脑上试跑，再看下方的运行步骤。';
 const related=`<div class="line flex-wrap">${d.known?link(d.known.guide,d.known.guideText):doc}${link(d.homepage+'/releases','查看发布版本')}</div>`;
 const trial=GG.firstUse(d.insight,ui);
 const summary=panel('这个项目怎么用？',trial?trial+'<div class="use-link">'+link(d.insight.url,d.insight.cta)+'</div>':`<div class="prose"><p>${h(lead)}</p>${d.description&&d.description!==d.summary&&!d.insight.quote?`<blockquote><small>作者的介绍</small>${h(d.description)}</blockquote>`:''}${related}</div>`);
 const readFirst=d.sections?.length?panel('在说明书里找答案',
   '<p class="muted">打开 '+link(source(d,d.readme),'项目说明书')+'，用 Ctrl + F 或 ⌘ + F 搜索右侧的小标题。</p><div class="stack-list">'+d.sections.map(([purpose,label])=>`<div><span>${h(purpose)}</span><b>${h(label)}</b></div>`).join('')+'</div>'):'';
 const start=panel('从这些文件看起',d.paths.length?listFiles(d,d.paths.slice(0,7)):`<p class="muted">暂时没有识别到典型入口。请回到 ${doc} 查找使用方式。</p>`);
 const shortcuts=panel('接下来做什么？',`<div class="shortcuts">
   ${[['stack','stack','看懂技术栈','每种技术分别负责什么'],['start','terminal','动手运行与部署','跟着步骤操作，核对结果'],['path','route','开始学习','根据仓库文件做一次练习']].map(([tab,ic,name,info])=>`<a href="#${h(root)}/${tab}">${icon(ic)}<span>${name}<small>${info}</small></span>${icon('go',17)}</a>`).join('')}
 </div>`);
 const usesPanel=uses(d,link);
 return `<div class="report-grid"><div>${trial?summary+usesPanel:usesPanel+summary}${readFirst}${start}</div><aside>${shortcuts}
 ${panel('第一次用 GitHub？',`<p class="muted">先了解 ${term('README')}、${term('Clone')} 和 ${term('Releases')}。</p><a href="#learn" class="text-link end">进入入门课程 ${icon('arrow',17)}</a>`)}</aside></div>`;
}
function technologies(d,root,{openLink:link}){
 const languages=Object.entries(d.languages||{}).filter(([,v])=>v>0);
 const sum=languages.reduce((t,[,k])=>t+k,0);
 const bars=languages.slice(0,6).map(([l,n])=>`<div class="lang"><div class="between"><span>${h(l)}</span><b>${n/sum<.001?'&lt; 0.1':(n*100/sum).toFixed(1)}%</b></div><progress value="${n}" max="${sum}"></progress></div>`).join('');
 const manifests=d.manifests;
 const sources=d.snapshot||d.sample;
 const scope=sources?'根据 '+sources+' 的目录和配置摘要整理。':'根据本次读取的语言、目录和配置判断。';
 const coverage=`<p class="muted">${h(scope)}只需使用现成软件时，通常不用安装下方的开发和测试工具。</p>
  ${d.missing.length?`<p class="warn">只看到了文件名，未读到清单内容。请核对 ${h(d.missing.join('、'))}。</p>`:''}`;
 const files=manifests.length?panel(sources?'已保存的配置摘要':'已读取的配置文件',
   '<div class="side-links">'+manifests.map(f=>link(source(d,f),f)).join('')+'</div><p class="caption">点文件名查看 GitHub 上的原文件。版本要求以当前仓库为准。</p>'):'';
 const stack=`${coverage}
  <div class="stack-list">${d.stack.map(el=>`<div><span><b>${h(el.name)}</b><p>${h(el.explanation)}</p></span>
  ${link(el.path?source(d,el.path):d.homepage,el.evidence||el.path||(sources?'语言快照':'仓库语言'))}</div>`).join('')||'现有证据不足，请查看作者的技术说明。'}</div>`;
 const language=d.primary?`<p class="prose"><b>${h(d.primary)}</b></p><p class="muted">${sources?'快照只记录了主要语言，没有保存各语言的占比。':'GitHub 只返回了主要语言，暂时无法计算各语言占比。'}</p>`:'<p class="muted">这个仓库暂时没有可用的语言统计。</p>';
 return `<div class="report-grid"><div>${panel('技术栈解析',stack)}</div><aside>${panel('代码语言',bars?bars+'<p class="caption">按 GitHub 的代码字节数统计，最多显示前六种。</p>':language)}
 ${files}
 ${d.topics?.length?panel('项目标签',`<div class="row flex-wrap">${d.topics.slice(0,7).map(t=>`<span class="tag">${h(t)}</span>`).join('')}</div>`):''}</aside></div>${next(root+'/start','查看运行步骤')}`;
}
function instructions(d,ui){
 const {read,openLink:link,code}=ui;
 const win=os(read)==='win',known=d.known,kind=d.kind,files=d.files;
 const has=f=>files.includes(f);
 const contains=name=>d.stack.some(s=>s.name===name);
 const doc=link(source(d,d.readme),'项目说明');
 const install=(url,n)=>link(url,n);
 const steps=[],add=(title,desc,command='',ok='',snippet='')=>steps.push({title,desc,command,ok,snippet});
 const start=()=>add('打开终端',terminalHelp(read)+' 选择一个新的工作目录，避免覆盖已有文件。');
 function clone(){
   add('把项目下载到电脑',`先安装 ${install('https://git-scm.com/downloads','Git')}，重新打开终端。在一个没有 gitguide-project 文件夹的位置执行下面两行。第一行下载仓库，第二行进入项目目录。也可以在仓库点 Code → Download ZIP，解压后手动进入项目根目录。`,
   `git clone https://github.com/${d.repo}.git gitguide-project\ncd gitguide-project`,'没有红色错误，终端路径末尾变成 gitguide-project。');
 }
 function setupEnv(dir=''){
  if(!d.env||d.pathOf(d.env)!==dir)return;
  const file=d.env.slice(dir.length);
  add('填好本机配置',`打开 ${link(source(d,d.env),file)} 查看变量名。仅在还没有 .env 时复制模板，用文本编辑器填写必要的地址和密钥。请勿把 .env 上传到 GitHub。`,
    win?`if (-not (Test-Path .env)) { Copy-Item ${file} .env }`:`cp -n ${file} .env`,'在当前目录能看到 .env 文件，并已替换说明里要求的占位值。');
 }
 function nodeTools(fresh=false){
   const version=fresh?'使用当前的 LTS 长期支持版。':d.version?`这个仓库的版本要求是 <b>${h(d.version)}</b>。`:'优先按 README 指定版本安装，没有说明时选择 LTS 长期支持版。';
   const pm=fresh?'npm':d.pm;
   if(pm==='bun'){
    add('安装 Bun',`在 ${install('https://bun.sh/','Bun 官网')} 根据系统安装，重新打开终端。`,'bun --version','显示版本号。');return;
   }
   add('安装并检查 Node.js',`从 ${install('https://nodejs.org/zh-cn/download','Node.js 官网')} 下载安装程序。${version} 安装后重新打开终端，检查 Node.js 和它附带的 npm。`,'node --version\nnpm --version','两行都有版本号，版本满足项目要求。');
   if(pm!=='npm'){
    const declared=String(d.pkg.packageManager||'').split('+')[0];
    add('准备 '+pm,`项目配置或锁文件指定了 ${pm}。按照 ${install(pm==='pnpm'?'https://pnpm.io/zh/installation':'https://yarnpkg.com/getting-started/install','官方安装步骤')} 操作。${declared.startsWith(pm+'@')?'项目声明使用 '+h(declared)+'。':''}`,pm+' --version','显示正确的包管理器版本。');
   }
 }
 function pyTools(){
  const py=win?'py':'python3',venv=win?'.\\.venv\\Scripts\\python.exe':'.venv/bin/python';
  add('创建独立的 Python 环境',`先从 ${install('https://www.python.org/downloads/','Python 官网')} 安装 Python 3。${d.pyVersion?'仓库要求 '+h(d.pyVersion)+'。':''}${win?'安装时勾选添加到 PATH，安装后重新打开 PowerShell。':''} 第一行查看版本，第二行给当前项目创建一个独立的 .venv 目录。`,py+' --version\n'+py+' -m venv .venv','看到 Python 3 的版本，当前文件夹新增 .venv。后续命令直接使用这个环境。');
  return venv;
 }
 let deploy=[],lead='',canRun=false;
 const publish=(t,s)=>deploy.push([t,s]);
 if(d.insight.curated&&!known){
   const guide=GG.starter(d,{link,source,doc,platform:os(read),add,publish,start,clone,pyTools});
   if(guide)return {...guide,steps,deploy};
 }
 const staticDeploy=(folder='')=>{
   publish('准备要发布的网页',folder?`确认 ${h(folder)} 目录中有 index.html。只上传这一层打包产物，先检查代码里没有密钥。`:'找到包含 index.html 的文件夹，只保留公开网页需要的 HTML、CSS、图片和脚本。不要包含 .env 或 .git。');
   publish('拖入静态托管平台',`登录 ${link('https://app.netlify.com/drop','Netlify Drop')}，把上面的文件夹拖到页面中。确认你有发布权限，并查看套餐的流量和费用限制。`);
   publish('测试上线结果','等到平台显示发布完成，复制生成的网址。在无痕窗口中打开，检查首页、图片、按钮和子页面刷新是否正常。');
 };
 const appDeploy=()=>{
   publish('准备自己的项目副本',`先在本地跑通并检查 ${term('License')}。用自己的仓库保存应用，排除 .env、密钥和大体积依赖目录。`);
   publish('导入网站',`在 ${link('https://vercel.com/new','Vercel')} 登录，选择 Add New → Project，只授权目标仓库。选择 Import，设置应用所在的根目录，核对识别出的框架与构建命令。`);
   publish('填写配置并验证','在 Environment Variables 填写服务端需要的配置，公开到前端的变量不能含密钥。核对费用，点 Deploy。完成后从新窗口访问生成的网址，测试页面和接口。如果需要常驻进程或数据库，要另选支持相应服务的托管环境。');
 };
 if(['vue','vite','next','react'].includes(kind)){
   lead=`这是 ${h(d.title)} 的开发仓库。想学会使用它，先创建一份小应用。这里演示的是新项目，和仓库源码的开发环境分开。`;
   const isNext=kind==='next',template=kind==='vue'?'vue':kind==='react'?'react':'vanilla';
   start();nodeTools(true);
   const cmd=isNext?'npx create-next-app@latest my-first-site --use-npm':'npm create vite@latest my-first-site -- --template '+template;
   add('创建第一个网页',`把下方命令复制到终端并回车。看到需要安装 ${isNext?'create-next-app':'create-vite'} 的确认提示，核对名称再输入 y。${isNext?'选择推荐默认配置。':'如果询问是否自动安装并运行，选 No，下一步手动启动。'}`,cmd,'当前目录多了一个 my-first-site 文件夹。');
   add('进入项目并启动预览','每行执行完再继续下一行。若创建工具已经自动启动服务，直接打开它给出的网址。',isNext?'cd my-first-site\nnpm run dev':'cd my-first-site\nnpm install\nnpm run dev',`浏览器打开终端显示的 Local 地址，通常为 http://localhost:${isNext?'3000':'5173'}。保持终端窗口开启。`);
   const target=({vue:'src/App.vue',react:'src/App.jsx',vite:'index.html',next:'app/page.tsx 或 src/app/page.tsx'})[kind];
   add('改一处文字，确认能生效',`在编辑器中打开 my-first-site 下的 <b>${target}</b>，找到网页里出现的一小段文字，换成「我的第一个网页」并保存。`,'','浏览器里能看到改动。回到终端按 Ctrl + C 可以停止预览。');
   add('生成正式版本','在项目目录运行打包命令。', 'npm run build',isNext?'构建结束且没有报错。默认构建需要支持 Next.js 的运行环境。':'项目下出现 dist 目录，里面包含 index.html 和静态资源。');
   if(isNext)appDeploy();else staticDeploy('dist');
 }else if(kind==='fastapi'){
   lead='先创建一个最小 API 来学习 FastAPI，无需克隆框架源码。';
   start();add('建立练习目录','找一个没有 my-first-api 文件夹的位置执行。','mkdir my-first-api\ncd my-first-api');
   const py=pyTools();
   add('安装 FastAPI','在刚才的独立环境里安装 FastAPI 和本地服务器。',py+' -m pip install "fastapi[standard]"','安装完成，没有出现 ERROR。');
   add('新建 main.py','在 my-first-api 文件夹里新建文本文件 main.py。把下面的 Python 代码粘贴到文件中保存，保留最后一行缩进。','from fastapi import FastAPI\n\napp = FastAPI()\n\n@app.get("/")\ndef hello():\n    return {"hello": "GitGuide"}');
   add('启动并测试接口','回到刚才的终端执行。',py+' -m uvicorn main:app --reload','打开 http://127.0.0.1:8000 能看到 hello 和 GitGuide。地址后加 /docs 可以进入互动文档。');
   canRun=true;
 }else if(kind==='compose'||kind==='dify'){
   if(kind==='dify'&&!d.compose){
     lead='本次没有读到容器配置，先查看 Dify 官方自托管说明以确认版本和目录。';
     add('找到最新的安装方法',link(d.known.guide,'打开官方手册')+'，查找 Self Hosting → Docker Compose，确认版本、内存和依赖。');
   }else{
     lead=kind==='dify'?'使用 Docker Compose 在自己的电脑上试用 Dify。先确认至少有 2 核 CPU 和 4 GiB 可用内存，预留镜像下载空间。正式使用请以官方稳定版本的安装说明为准。':'仓库提供了 Docker Compose 配置。请先核对项目的端口、数据存储位置和运行前提。';
     start();add('准备 Docker',`按系统安装 ${install('https://docs.docker.com/get-started/get-docker/','Docker')}，启动 Docker Desktop 或 Docker 服务。`,'docker version\ndocker compose version','能看到 Server 信息和 Compose 的版本号。');
     clone();
     const dir=d.pathOf(d.compose),file=d.compose.slice(dir.length);
     if(dir)add('进入容器配置目录','这份配置在子目录里。先进入该目录，再进行后面的操作。','cd '+dir.slice(0,-1));
     setupEnv(dir);
     if(kind!=='dify'&&(!d.env||d.pathOf(d.env)!==dir))add('先核对配置要求','在 '+doc+' 中查找 .env、密码和本地开发说明。若作者要求额外配置，先按说明设置本机测试值，替换默认密码。不要把密钥发到聊天窗口或上传到仓库。');
     add('确认配置，再启动服务',`先打开 ${link(source(d,d.compose),file)}，检查镜像、宿主机端口、挂载目录和权限。请在可信任的网络中试用，确认配置后再运行。第一次要下载镜像，需要多等一会儿。`,
       `docker compose -f ${file} config --quiet\ndocker compose -f ${file} up -d\ndocker compose -f ${file} ps`,
       kind==='dify'?'主要服务显示 Up 或 running 后，用浏览器打开 http://localhost/install 完成初始管理员设置。若修改了默认端口，请使用实际端口。':'主要服务的状态为 running 或 Up。查看 PORTS 列，箭头左侧是本机端口，例如 8080→80 时可以尝试 http://localhost:8080。');
     add('用完后停止','在刚才的配置目录运行。这个命令会停止容器，保留已创建的容器。','docker compose -f '+file+' stop','相关服务停止占用端口。');
   }
 }else if(kind==='lib'&&d.npmInstall){
   lead='仓库清单和 README 都提到了 '+h(d.npmInstall)+'。可以先在独立的练习目录中安装并试用它。';
   start();nodeTools(true);
   add('创建一个空白练习项目','选择一个不存在 my-first-package 文件夹的位置执行。','mkdir my-first-package\ncd my-first-package\nnpm init -y','目录里出现 package.json。');
   add('安装软件包',`先对照 ${doc} 和 ${link('https://www.npmjs.com/package/'+d.npmInstall,'npm 发布页')} 核实包名、作者与使用权限。`,'npm install '+d.npmInstall+'\nnpm ls '+d.npmInstall,'看到软件包名称和版本号。');
   add('做第一个小练习','在 README 里找 Usage 或 Example。选择与 Node.js 兼容的简短示例，弄清楚输入和返回值，再换一个自己的输入测试。');
 }else if(kind==='node'){
   const dir=d.pathOf(d.pkgPath);
   lead=`从 ${link(source(d,d.pkgPath),d.pkgPath)} 中找到了 <b>${h(d.script)}</b> 脚本。以下命令按仓库实际使用的包管理器生成。`;
   start();nodeTools();clone();
   if(dir)add('进入应用目录','应用的 package.json 在子目录中。','cd '+dir.slice(0,-1));
   setupEnv(dir);
   add('安装依赖','先阅读 package.json 的 scripts，确认安装时执行的操作可信。回到项目目录后运行。',d.pm+' install','安装结束，终端回到可以输入下一条命令的状态，没有报错。');
   const build=typeof d.scripts.build==='string',wantsBuild=build&&(d.script==='preview'||(d.script==='start'&&/next start|dist\//.test(d.scripts.start)));
   const run=d.pm+' run ';
   add('运行项目',`脚本 <b>${h(d.script)}</b> 由作者定义。运行前请对照说明检查是否需要额外服务。`,(wantsBuild?run+'build\n':'')+run+d.script,'如果终端显示网址，请原样复制到浏览器。命令行程序按终端提示操作。按 Ctrl + C 可以停止。');
   if(build&&!wantsBuild)add('为发布做准备','停止开发服务后，再运行仓库声明的构建脚本。',run+'build','根据最后几行输出确认构建成功和产物位置。');
   if(contains('Next.js')&&build)appDeploy();
   else if(build&&/\bvite\s+build\b/.test(d.scripts.build)&&!contains('Nuxt'))staticDeploy('dist（Vite 默认输出，如果项目有修改，以实际位置为准）');
   else canRun=true;
 }else if(kind==='static'){
   start();clone();
   add('本地预览','可以先双击 index.html。若页面空白或资源加载受限，安装 '+install('https://www.python.org/downloads/','Python 3')+' 后在项目根目录启动本地服务。',(win?'py':'python3')+' -m http.server 8000 --bind 127.0.0.1','浏览器访问 http://127.0.0.1:8000，检查网页、图片和按钮。按 Ctrl + C 停止。');
   staticDeploy();
 }else if(kind==='python'){
   start();clone();setupEnv();const py=pyTools();
   if(has('requirements.txt'))add('安装 Python 依赖','确认 requirements.txt 中的来源都可信，再让 pip 按清单安装。',py+' -m pip install -r requirements.txt','安装完成，没有出现 ERROR。');
   else if(has('setup.py')||/^\[(project|build-system)\]/m.test(d.docs['pyproject.toml']||''))add('安装本地包','若 README 要求使用专门的包管理工具，优先遵循作者的命令。普通可安装包可以在根目录执行。',py+' -m pip install .','没有报错，包已经安装到当前 .venv。');
   else add('先确认依赖','在 '+doc+' 中搜索 Installation 或 Dependencies，按指定工具安装依赖。暂未确认可直接使用的安装清单。');
   const web=['app.py','main.py'].find(f=>/^\s*app\s*=\s*(?:\w+\.)?(FastAPI|Flask)\s*\(/m.test(d.docs[f]||''));
   const script=['main.py','app.py'].find(f=>/if\s+__name__\s*==\s*['"]__main__['"]/.test(d.docs[f]||''));
   if(has('manage.py')&&/django/i.test(d.docs['manage.py'])){
    add('启动 Django 开发服务','先根据作者说明配置本地数据库并核对迁移步骤，避免连接生产环境。',py+' manage.py runserver','打开终端给出的本地地址，通常是 http://127.0.0.1:8000。');canRun=true;
   }else if(web){
    const fast=/FastAPI\s*\(/.test(d.docs[web]);
    add('启动本地接口',fast?'根据源码找到了 FastAPI 实例 app。请先按项目说明确认 uvicorn 已安装。':'源码里有 Flask 实例 app。',py+(fast?' -m uvicorn '+web.slice(0,-3)+':app --reload':' -m flask --app '+web+' run'),fast?'在终端给出的地址后尝试加上 /docs，测试一个接口。':'打开终端给出的本地地址，检查作者文档里的示例路径。');canRun=true;
   }else if(script)add('执行入口文件','先核对说明里要求的参数和输入文件。',py+' '+script,'对照作者的示例检查终端输出。');
   else add('找到第一段使用示例','现有文件不足以确认安全适用的启动入口。在 '+doc+' 里找 Usage 或 Examples，先确认它是供调用的库、脚本还是网站。');
 }else if(kind==='docker'){
   start();clone();setupEnv();
   add('准备容器镜像',`安装并打开 ${install('https://docs.docker.com/get-docker/','Docker')}。先读 ${link(source(d,'Dockerfile'),'Dockerfile')}，确认基础镜像和安装步骤可信，在根目录构建。`,'docker build -t gitguide-local .','最后没有构建错误，docker image ls 中能找到 gitguide-local。');
   add('核实运行参数','在 '+doc+' 里搜索 docker run。核实需要的端口、卷和环境变量后，按作者给出的示例启动。仅凭 Dockerfile 无法保证默认端口可用。');
 }else if(kind==='flutter'){
   lead='项目里有 Flutter 应用。先核对目标系统与 Flutter 版本，再准备开发环境。';
   start();
   add('安装开发工具',`按 ${link('https://docs.flutter.dev/get-started/install','Flutter 官方教程')} 安装。查看 ${doc} 中是否有指定的版本和额外的构建步骤。`,'flutter doctor','计划运行的平台和工具通过检查。');
   clone();
   if(['app/pubspec.yaml','pubspec.yaml'].includes(d.flutter)){
     add('检查应用依赖',`确认 ${link(source(d,d.flutter),d.flutter)} 所在目录是可运行的应用。若仓库使用工作区或代码生成，先完成对应准备。`,(d.flutter.startsWith('app/')?'cd app\n':'')+'flutter pub get\nflutter devices','依赖下载成功，列表中出现目标设备。');
     add('预览应用','只有在当前目录有 lib/main.dart 且作者没有指定额外参数时，才执行下面的命令。','flutter run','在选定设备上看到应用界面。');
   }else add('确认入口','打开 '+doc+'，查找实际应用目录、目标设备和构建命令。');
   publish('发布到目标设备','按平台确认签名、应用标识、权限和打包要求。只在自己的测试设备上试用时，无需发布到应用商店。');
 }else if(['rust','java','go'].includes(kind)){
   start();clone();
   if(kind==='go')add('检查 Go 并编译','安装 '+install('https://go.dev/doc/install','Go')+'，按 go.mod 检查需要的版本。','go version\ngo build ./...','编译返回命令提示符且没有报错。');
   if(kind==='rust')add('检查 Rust 并编译','先安装 '+install('https://www.rust-lang.org/tools/install','Rust 工具链')+'，然后在有 Cargo.toml 的目录执行。','cargo --version\ncargo build','看到 Finished，编译结果在 target 目录。');
   if(kind==='java'){
    const mvn=has('pom.xml');
    const tool=mvn?(has(win?'mvnw.cmd':'mvnw')?(win?'.\\mvnw.cmd':'./mvnw'):'mvn'):(has(win?'gradlew.bat':'gradlew')?(win?'.\\gradlew.bat':'./gradlew'):'gradle');
    add('编译 Java 项目','按 README 选择 '+install('https://adoptium.net/','JDK')+' 版本并安装。若仓库没有自带构建工具，需要另装 '+(mvn?'Maven':'Gradle')+'。','java -version\n'+tool+(mvn?' package':' build'),'看到 BUILD SUCCESS 或 BUILD SUCCESSFUL。');
    if(contains('Spring Boot')){add('启动开发服务','先核对本地配置和数据库。',tool+(mvn?' spring-boot:run':' bootRun'),'在日志里查找服务端口，再访问文档指定的测试页面。');canRun=true}
   }
   if(!canRun)add('找到可执行的入口','编译成功后，在 '+doc+' 里查找 Run 或 Usage，核实这个仓库是否有可独立运行的程序。');
 }else{
   lead=kind==='reading'?'目前没有发现可部署的应用，建议直接按目录阅读。':'现有文件不足以确认一条通用启动命令。请先按以下步骤核实作者推荐的用法。';
   add('确认项目用途','先打开 '+doc+'。找 Demo、Quick Start、Usage 等小节，再对照截图或示例理解预期结果。');
   if(kind==='mono')add('选一个子项目','打开 apps、examples 或 packages，点进一个带说明的子目录。核对作者要求从根目录还是子目录安装。');
   else if(kind==='lib')add('先试用软件包','按照作者的 Installation 小节核实软件包的发布名称和版本，在一个新的测试目录中安装，再试作者提供的最小示例。');
   else if(kind!=='reading')add('看看有无现成版本',`进入 ${link(d.homepage+'/releases','Releases')}，选择最新稳定发布，展开 Assets。找对应系统的安装包。如果只有源码，先看项目说明再决定是否下载。`);
   add('在本机阅读','仓库首页点绿色 Code → Download ZIP，解压后用编辑器打开目录。优先从 README、examples 和 docs 开始。');
 }
 if(!deploy.length){
   if(kind==='reading'||kind==='lib'||kind==='mono'||!canRun&&!['compose','dify','docker'].includes(kind)){
    publish('先判断是否需要上线','文档可以直接阅读，代码库通常通过其他应用调用。若项目包含独立应用，请先按作者的部署文档确认发布对象和环境。');
    publish('核对发布授权',`先读根目录的 LICENSE。若只需要分享项目，可直接把 ${link(d.homepage,'原仓库地址')} 发给对方。`);
   }else if(['compose','dify','docker'].includes(kind)){
    publish('先规划服务器',`查看 ${known?link(known.guide,'官方自托管说明'):doc}，核对系统、CPU、内存、存储与网络开销。准备带 Docker 的服务器和持久化存储。`);
    publish('配置生产环境','选择稳定发布版本，按作者要求设置独立的生产密钥、域名与数据备份。容器启动前先检查端口映射。数据库和管理端口仅允许受信网络访问。');
    publish('验证上线','按正式部署说明启动，在反向代理中配置 HTTPS。先在内网完成管理员初始化，再对外提供访问。用无痕窗口测试登录，检查日志，确认重启后数据仍在。');
   }else{
    const fast=kind==='fastapi';
    publish('准备上线版本','将你有权发布的程序保存到自己的 GitHub 仓库。排除 .env、.venv 和 node_modules。'+(fast?'在 main.py 同级新建 requirements.txt，写入一行 fastapi[standard]。':'从说明中找到正式的启动命令。'));
    publish('创建网络服务',`以 ${link('https://render.com/','Render')} 为例，登录后选 New → Web Service，连接自己的仓库。${fast?'环境选 Python，构建命令填写 pip install -r requirements.txt，启动命令填写 python -m uvicorn main:app --host 0.0.0.0 --port $PORT。':'按项目要求选择运行环境和根目录，填入正式构建、启动命令，服务需监听平台指定的端口。不要用开发预览进程提供公网服务。'}`);
    publish('填写配置并检查','在平台的 Environment 栏添加服务端环境变量，确认套餐和费用后创建服务。部署日志成功后打开生成的网址，按本地验证方法重试。');
   }
 }
 return {steps,deploy,lead};
}


function run(d,root,ui){
 const {steps,deploy,lead,title,sharing,interactive=true}=instructions(d,ui);
 const {progress,read,code,task,openLink}=ui;
 const checks=read('checks',{}),ids=steps.map((s,i)=>d.repo+'/'+d.kind+'/run/'+i+'/'+s.title);
 const quick=d.insight.curated&&!d.known&&!title?`<div class="quick-start"><h2>只想用 ${h(d.title)}？</h2><p>${h(d.insight.trial)}</p>${openLink(d.insight.url,d.insight.cta)}</div>`:'';
 const commandLine=steps.some(s=>s.command);
 const local=`${quick}<div class="between split"><h2>${h(title||(quick?'从仓库源码开始':'在我的电脑上使用'))}</h2>${interactive?osSelect(read):''}</div>
 ${lead?`<p class="prose lead">${lead}</p>`:''}
 <div class="callout">${icon('info',18)}<span>${commandLine?'先核对 README 和依赖来源。请看懂命令后逐行执行，只运行可信项目。':h(d.insight.limit)}</span></div>
 ${progress(ids)}
 <div class="steps">${steps.map(({title,desc,command,ok,snippet},i)=>`<section class="step">
   <span class="step-n">${i+1}</span><div class="prose"><h3>${h(title)}</h3><p>${desc}</p>
   ${command?code(command):''}${snippet?code(snippet):''}${ok?`<p class="success"><b>完成标志</b>${h(ok)}</p>`:''}
   ${task(ids[i],'完成这一步',checks[ids[i]])}</div></section>`).join('')}</div>`;
 const launch=deploy.map(([title,p],i)=>`<div class="prose publishing"><h3>${i+1}. ${title}</h3><p>${p}</p></div>`).join('');
 return `<div class="report-grid"><div><section class="panel">${local}</section>${panel(sharing||'怎样发布到网上？',launch)}</div>
 <aside>${panel('手边的资料',`<div class="side-links">${openLink(source(d,d.readme),'作者的使用说明')}${d.known?openLink(d.known.guide,d.known.guideText):''}
 ${commandLine?`<a href="#learn/terminal">第一次用终端 ${icon('go',16)}</a>`:''}<a href="#learn/download">下载源码或安装包 ${icon('go',16)}</a></div>`)}
 ${!commandLine?panel('还可以试试',`<p class="muted">换一个自己的例子再做一次。如果页面和教程不同，先核对软件版本和所选平台。</p><a class="text-link end" href="#learn/issue">学习描述问题 ${icon('arrow',17)}</a>`):panel('遇到报错',`<div class="faq">
 <details><summary>提示找不到命令</summary><p>检查工具是否已安装，重新打开终端。确认版本命令能成功，再回到项目文件夹。</p></details>
 <details><summary>找不到文件或目录</summary><p>输入 ${os(read)==='win'?'Get-ChildItem':'ls'} 查看当前文件。找不到项目清单时，进入解压后包含 README 的那层目录。</p></details>
 <details><summary>本地网页打不开</summary><p>保持运行窗口开启，使用它实际显示的地址。确认端口没有被占用，并检查启动日志最后几行。</p></details>
 <details><summary>下载依赖失败</summary><p>检查网络、磁盘空间和工具版本。按项目提供的锁文件选择包管理器。请保留证书和安全校验。</p></details></div>
 <a class="text-link end" href="#learn/issue">学习排查问题 ${icon('arrow',17)}</a>`)}
 </aside></div>${next(root+'/path','查看学习路线')}`;
}
function roadmap(d,root,{progress,read,task,openLink:link}){
 const entry=d.paths.find(p=>/^(src|app|pages|packages|examples|fastapi|lib|web|api)\/|\.(py|html|go|rs)$/.test(p))||d.paths.find(f=>f!==d.readme);
 const test=d.paths.find(f=>/^(tests?|examples?|docs)\/$/.test(f));
 const stack=d.stack.slice(0,3).map(s=>s.name).join('、');
 const origin=link(source(d,d.readme),'README');
 const steps=[
  ['用自己的话介绍项目',`打开 ${origin}，找简介、截图和 Quick Start。写一句「谁在什么情况下，可以用 ${h(d.title)} 做什么」。如果想不到具体用户，先挑一个演示来看。`,'我能向没看过项目的人介绍它'],
  ['拆开技术栈',stack?`在<a class="text-link" href="#${h(root)}/stack">技术栈解析</a>中找到 ${h(stack)}。各写一句话说明它做什么，再点右边的来源，看看配置文件里能否找到对应的名字。`:'先找出仓库里的说明和示例。遇到陌生词汇，用<a class="text-link" href="#words">术语词典</a>查一查。','我能解释至少一个关键概念'],
  ['完成第一次体验',`${d.known?link(d.known.guide,d.known.guideText)+' 或 ':''}<a class="text-link" href="#${h(root)}/start">运行与部署</a>，选最简单的一条路径。照着做一遍，记录输入、操作和预期结果。`,'我能复现作者展示的一个用法'],
  ['读一处代码，做一个小改动',`${entry?'从 '+link(source(d,entry),entry)+' 开始。':''}${h(d.known?.exercise||(d.kind==='reading'?'挑一个章节，整理三条要点，用自己的例子验证其中一条。':'沿用上一步的示例。在本地副本里只改一处可见的文字或参数，先猜结果，再重新运行，最后撤销改动。'))}`,'我能说出这次改动为什么生效'],
  ['用新例子检验理解',`${test?'参考 '+link(source(d,test),test)+' 中的例子。':''}换一组输入，检查输出是否符合预期。遇到卡点，记录版本、操作顺序和报错，先在 ${link(d.homepage+'/issues','Issues')} 搜索。最后整理一份自己能复用的小笔记。`,'我能不看教程独立再做一次']
 ];
 const keys=steps.map((_,i)=>d.repo+'/learn/'+i),checks=read('checks',{});
 return `<div class="report-grid"><section class="panel"><h2>从第一次使用到读懂源码</h2>${progress(keys)}<div class="steps">${steps.map(([title,desc,done],i)=>`<section class="step"><span class="step-n">${i+1}</span><div class="prose"><h3>${title}</h3><p>${desc}</p>${task(keys[i],done,checks[keys[i]])}</div></section>`).join('')}</div></section>
 <aside>${panel('学习资料',`<div class="side-links">${d.known?link(d.known.guide,d.known.guideText):''}${link(source(d,d.readme),'仓库说明')}<a href="#learn">GitHub 入门 ${icon('go',16)}</a><a href="#words">术语词典 ${icon('go',16)}</a></div>`)}
 ${d.paths.length?panel('阅读顺序',listFiles(d,d.paths.slice(0,5))):''}</aside></div>`;
}
window.GG.report=(data,tab,root,ui)=>({intro:overview,stack:technologies,start:run,path:roadmap})[tab](data,root,ui);
window.GG.instructions=instructions;
})();
