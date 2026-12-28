(() => {
'use strict';
// Both the live parser and the offline examples feed the same analysis pipeline.
const projectData = [
 ['vue','Vue.js','前端框架','用简单的语法构建交互式网页，适合从第一个按钮开始学习前端。','https://cn.vuejs.org/tutorial/','Vue 的官方互动教程','packages/reactivity/','打开响应式模块，找到 ref 的定义。把计数器的初始值改成 10，再观察按钮上数字的变化。'],
 ['next','Next.js','全栈框架','基于 React 的全栈框架，可以用一套代码搭建网页和后端接口。','https://nextjs.org/learn','Next.js 分步课程','examples/','找一个最小示例，在文件名中找 page 或 index，试着解释它和浏览器网址的关系。'],
 ['dify','Dify','AI 应用','用拖拽的方式搭建 AI 工作流，创建自己的聊天助手和知识库。','https://docs.dify.ai/','Dify 使用手册','web/','先画出「输入 → 处理 → 输出」，再去 web 目录找出界面部分。用一段没有隐私信息的文字试做摘要。'],
 ['react','React','前端开发','把网页拆成一个个可以复用的组件，再用数据控制页面的变化。','https://zh-hans.react.dev/learn','React 快速入门','packages/react/','在官方计数器示例中找出 useState。给第二个按钮加上独立的计数，检查两个数字会不会一起变化。'],
 ['vite','Vite','开发工具','快速创建一个前端项目，修改代码后就能在浏览器里看到效果。','https://cn.vite.dev/guide/','Vite 中文指南','packages/vite/','先记下启动后的网址。修改首页标题，观察热更新，再对比构建后的 dist 文件夹。'],
 ['fastapi','FastAPI','后端框架','用 Python 搭建后端接口，还能在自动生成的文档里测试接口。','https://fastapi.tiangolo.com/zh/tutorial/','FastAPI 中文教程','fastapi/','先看示例里的 @app.get，再打开 /docs，点击 Try it out 和 Execute，比较返回的数据。']
];
const examples = (window.samples || []).map((sample,i)=>{
  const [key,title,category,summary,guide,guideText,entry,exercise]=projectData[i];
  return {key,title,category,summary,guide,guideText,entry,exercise,sample};
});
function example(name){
  const id = name.toLowerCase();
  return examples.find(e=>e.sample.repo.toLowerCase()===id || (e.key==='react' && ['facebook/react','react/react'].includes(id)));
}
const inputMessage = '请粘贴完整的公开仓库链接，例如 https://github.com/vuejs/core';
// Extract exactly one clearly separated GitHub URL from a pasted share message.
// Do not forward the message, tracking parameters, or credentials to repository APIs.
function pastedRepo(value){
  const input=String(value||'').trim();
  if(input.length>2048)throw Error(inputMessage);
  const links=input.match(/https?:\/\/[^\s，。！？、"'<>「」）】]+/ig)||[];
  if(links.length>1)throw Error('这里有多个网址。请一次只粘贴一个 GitHub 项目链接。');
  const found=links[0];
  const single=found&&/(?:^|[\s:：<「【（])https?:\/\/(?:www\.)?github\.com\//i.test(input);
  const link=(single?found:input).replace(/[，。！？、」）】]+$/g,'');
  if(/^(?:https?:\/\/)?(?:www\.)?github\.com\/?(?:[?#].*)?$/i.test(link))throw Error('这是 GitHub 首页。请先点进一个项目，再复制带有「作者名/项目名」的网址。');
  if(/^(?:https?:\/\/)?(?:www\.)?github\.com\/[\w-]+\/?(?:[?#].*)?$/i.test(link))throw Error('这是个人、组织或栏目页。到 Repositories（仓库）里点一个项目，再复制地址。');
  if(/^(?:https?:\/\/)?[\w-]+\.github\.io(?:[/?#]|$)/i.test(link))throw Error('这是发布好的网页。请找网页上的 GitHub 或「源码」链接，再复制 github.com 开头的仓库地址。');
  if(/^(?:https?:\/\/)?(?:www\.)?github\.com\/(?:search|topics|explore|collections)(?:[/?#]|$)/i.test(link))throw Error('这是一个项目列表。先点开其中的项目名，再复制新的网址。');
  return parseRepo(link);
}
function parseRepo(text){
  let value=String(text || '').trim();
  if(!value || value.length>2048 || /\s|\\|[\u0000-\u001f]/.test(value))throw Error(inputMessage);
  value=value.replace(/^git@github\.com:/i,'https://github.com/');
  if(/^(www\.)?github\.com\//i.test(value))value='https://'+value;
  if(/^[\w-]+\/[\w.-]+\/?$/.test(value))value='https://github.com/'+value;
  let url;
  try{url=new URL(value)}catch{throw Error(inputMessage)}
  if(!/^https?:$/.test(url.protocol)||!['github.com','www.github.com'].includes(url.hostname)||url.port||url.username||url.password){
    throw Error('请使用 github.com 上的公开仓库链接，链接里请勿包含账号密码。');
  }
  const [owner,project]=url.pathname.slice(1).split('/');
  const name=(project||'').replace(/\.git$/i,'');
  if(!/^[A-Za-z0-9][A-Za-z0-9-]{0,38}$/.test(owner)||!/^[A-Za-z0-9_.-]{1,100}$/.test(name)||/^\.+$/.test(name) ||
    /^(settings|topics|orgs|marketplace|features|notifications|sponsors|collections|search|users|login|pulls|issues|explore|trending)$/i.test(owner)){
    throw Error(inputMessage);
  }
  return owner+'/'+name;
}
function html(value){
  return String(value??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
}
function tryJSON(t){try{return JSON.parse(t)||{}}catch{return {}}}
const defaultReadme=/^readme(\.(md|rst|txt|markdown))?$/i;
const composeNames=['compose.yaml','compose.yml','docker-compose.yml','docker-compose.yaml'];
const manifestPattern=/(^|\/)(package\.json|pyproject\.toml|requirements\.txt|pubspec\.yaml|build\.gradle(?:\.kts)?|pom\.xml)$/;
function pickPaths(files){
  const candidates=['package.json','pyproject.toml','requirements.txt','Cargo.toml','go.mod','pom.xml','composer.json','Gemfile','pubspec.yaml','setup.cfg','Dockerfile','build.gradle','build.gradle.kts','.nvmrc','.node-version','main.py','app.py','manage.py'];
  const readme=files.find(f=>defaultReadme.test(f));
  const paths=candidates.filter(f=>files.includes(f));
  if(readme)paths.unshift(readme);
  if(files.includes('app/')&&(!files.includes('pubspec.yaml')||files.includes('.fvmrc')))paths.push('app/pubspec.yaml');
  if(files.includes('web/'))paths.push('web/package.json');
  if(files.includes('frontend/'))paths.push('frontend/package.json');
  if(files.includes('mobile/'))paths.push('mobile/pubspec.yaml');
  if(files.includes('server/')&&files.includes('web/'))paths.push('server/package.json');
  if(files.includes('api/')&&files.includes('web/'))paths.push('api/pyproject.toml');
  if(files.includes('backend/'))paths.push('backend/pyproject.toml','backend/requirements.txt');
  const zh=files.find(f=>/^readme[._-](zh[-_]?cn|zh|cn|chinese)\.md$/i.test(f));
  if(zh)paths.push(zh);
  return paths.slice(0,12);
}
function messageFor(status,reset){
  if(status===404)return '找不到这个公开仓库。请核对作者和项目名，确认未登录时也能打开它。';
  if(status===403||status===429)return 'GitHub 暂时限制了匿名访问。'+(reset&&reset>Date.now()?'请在 '+new Date(reset).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'})+' 后重试。':'请稍后重试。');
  if(status===409)return '仓库里还没有文件。等作者上传代码后再试。';
  return '暂时连不上 GitHub。请检查网络，或点下方项目先试用示例。';
}
async function readURL(url,signal,limit=190000,timeout=10000){
  const controller=new AbortController();
  const stop=()=>controller.abort();
  if(signal.aborted)throw signal.reason;
  signal.addEventListener('abort',stop,{once:true});
  const timer=setTimeout(stop,timeout);
  try{
    const res=await fetch(url,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'});
    if(!res.ok){
      const err=Error(messageFor(res.status,1000*Number(res.headers.get('x-ratelimit-reset'))));
      err.status=res.status;
      throw err;
    }
    if(!res.body)return (await res.text()).slice(0,limit);
    const reader=res.body.getReader(), decoder=new TextDecoder();
    let str='',remaining=limit;
    while(remaining>0){
      const {value,done}=await reader.read();
      if(done)break;
      str+=decoder.decode(value.subarray(0,remaining),{stream:true});
      remaining-=value.length;
    }
    if(remaining<=0)reader.cancel().catch(()=>{});
    return str+decoder.decode();
  }finally{
    clearTimeout(timer);signal.removeEventListener('abort',stop);
  }
}
async function getRepo(input,signal,progress=()=>{}){
  const repo=parseRepo(input);
  const saved=GG.snapshot(repo);
  const fallback=err=>({...saved,fallback:[403,404,409,429].includes(err?.status)?err.message:'暂时连不上 GitHub。'});
  const api='https://api.github.com/repos/';
  const get=async path=>JSON.parse(await readURL(api+path,signal,1200000));
  let meta,tree,lang,sourceError;
  if(signal.aborted)throw signal.reason;
  if(saved&&globalThis.navigator?.onLine===false)return fallback();
  progress('正在查找公开仓库…');
  try{meta=await get(repo)}catch(err){sourceError=err}
  if(signal.aborted)throw signal.reason;
  if(!meta&&saved)return fallback(sourceError);
  if(sourceError?.status===404)throw sourceError;
  const canonical=meta?.full_name?parseRepo(meta.full_name):repo;
  const branch=meta?.default_branch||'HEAD';
  if(meta){
    progress('正在核对文件和语言…');
    [tree,lang]=await Promise.all([
      get(canonical+'/git/trees/'+encodeURIComponent(branch)).catch(e=>{sourceError=e}),
      get(canonical+'/languages').catch(()=>null)
    ]);
    if(signal.aborted)throw signal.reason;
    if(!tree&&saved&&canonical.toLowerCase()===saved.repo.toLowerCase())return fallback(sourceError);
    if(sourceError?.status===409)throw sourceError;
  }
  const ref=branch.split('/').map(encodeURIComponent).join('/');
  const files=(tree?.tree||[]).filter(t=>t.type!=='commit').map(t=>t.path+(t.type==='tree'?'/':''));
  const docs={};
  const raw='https://raw.githubusercontent.com/'+canonical+'/'+(ref||'HEAD')+'/';
  let contentsBudget=4;
  const deadline=Date.now()+22000;
  const collect=async paths=>{
    // A small queue keeps large repositories and intermittent GitHub failures manageable.
    const queue=[...new Set(paths)];
    async function worker(){
      while(queue.length&&!signal.aborted&&Date.now()<deadline){
        const p=queue.shift();
        for(let attempt=0;attempt<2&&!signal.aborted;attempt++){
          try{
            const body=await readURL(raw+p.split('/').map(encodeURIComponent).join('/'),signal,180000,6000);
            if(!files.includes(p))files.push(p);
            docs[p]=body;
            break;
          }catch(err){
            if(tree&&!signal.aborted&&err.status!==404&&contentsBudget>0&&(manifestPattern.test(p)||/readme|main\.py|app\.py/i.test(p))){
              contentsBudget--;
              try{
                const data=await get(canonical+'/contents/'+p.split('/').map(encodeURIComponent).join('/')+'?ref='+encodeURIComponent(branch));
                if(data.encoding==='base64'&&data.content){
                  docs[p]=new TextDecoder().decode(Uint8Array.from(atob(data.content),c=>c.charCodeAt(0)).slice(0,180000));
                  if(!files.includes(p))files.push(p);
                  break;
                }
              }catch(fallback){
                if(fallback.status===404)break;
                if([403,429].includes(fallback.status))contentsBudget=0;
              }
            }
            if(attempt||signal.aborted||err.status&&err.status<500)break;
            await new Promise(resolve=>setTimeout(resolve,450));
          }
        }
      }
    }
    await Promise.all(Array.from({length:Math.min(3,queue.length)},worker));
  };
  if(!tree){
    progress('目录暂不可用，正在读取公开说明和配置文件…');
    await collect(['README.md','package.json','pyproject.toml']);
    const first=docs['README.md']||'';
    const next=[];
    if(!first)next.push('readme.md','README.rst');
    if(!docs['package.json']&&!docs['pyproject.toml'])next.push('requirements.txt','go.mod','Cargo.toml','index.html','pom.xml');
    // A package manifest may be the only successful request. A missing README
    // must not hide Docker or multi-service entry points.
    const fullStack=/full[-_ ]?stack/i.test(canonical+' '+first);
    if(!first||fullStack||/docker|compose/i.test(first))next.push(...composeNames,'Dockerfile');
    if(docs['pyproject.toml']||/pip install|python/i.test(first))next.push('requirements.txt','main.py','app.py');
    if(docs['package.json']&&!tryJSON(docs['package.json']).packageManager)next.push('pnpm-lock.yaml','yarn.lock','package-lock.json','bun.lock');
    if(/docker\/|cd docker/.test(first))next.push(...composeNames.map(n=>'docker/'+n),'docker/.env.example');
    if(/flutter|dart\b/i.test(first)||GG.feature(canonical)?.language==='Dart')next.push('pubspec.yaml','app/pubspec.yaml');
    if(fullStack||/frontend|backend/i.test(first))next.push('frontend/package.json','backend/pyproject.toml');
    if(/\.env\.example/i.test(first))next.push('.env.example');
    await collect(next);
    if(!files.length&&!meta)throw sourceError?.status?sourceError:Error(messageFor(0));
  }else{
    progress('正在读项目说明和依赖清单…');
    const paths=pickPaths(files);
    if(canonical.toLowerCase()==='appflowy-io/appflowy'&&files.includes('frontend/'))paths.push('frontend/appflowy_flutter/pubspec.yaml','frontend/rust-lib/Cargo.toml');
    if(files.includes('docker/'))paths.push(...composeNames.map(n=>'docker/'+n),'docker/.env.example');
    if(files.includes('.github/')&&!paths.some(p=>/^readme/i.test(p)))paths.push('.github/README.md');
    await collect(paths);
  }
  if(signal.aborted)throw signal.reason;
  const readmeKey=Object.keys(docs).find(f=>/^readme[._-](zh|cn|chinese)/i.test(f))||Object.keys(docs).find(f=>/(^|\/)readme(\.|$)/i.test(f));
  const readme=docs[readmeKey]||'';
  // Keep file markers for evidence. Do not retain source code or lockfile contents.
  for(const p of Object.keys(docs)){
    if(/\.lock|lock\.yaml|package-lock|\.env|\.html$|compose\.ya?ml/.test(p)||p===readmeKey)delete docs[p];
  }
  const warnings=[];
  if(!tree)warnings.push('未能读取完整目录，以下内容只根据已获取的文件判断。请以作者说明为准。'+(sourceError?.status===403||sourceError?.status===429?' '+sourceError.message:''));
  if(tree?.truncated)warnings.push('目录过大，GitHub 只返回了部分文件。');
  if(tree&&!readme&&files.some(f=>/^readme(\.|$)/i.test(f)))warnings.push('这次未读到 README 正文。请打开作者的项目说明核对用法。');
  return {repo:canonical,description:meta?.description||'',branch,primary:meta?.language,languages:lang||{},stars:meta?.stargazers_count,
    license:meta?.license?.spdx_id,topics:meta?.topics||[],updated:meta?.pushed_at,archived:!!meta?.archived,
    files,docs,readme,readmeKey,warnings,partial:!tree};
}
function readmeSummary(s){
  const simplify=t=>t.replace(/<!--[\s\S]*?-->/g,'').replace(/<[^>]*>/g,' ').replace(/!\[[^\]]*\]\([^)]*\)/g,'').replace(/\[([^\]]+)\]\([^)]*\)/g,'$1').replace(/[*_`~]/g,'').trim();
  const lines=s.replace(/<!--[\s\S]*?-->/g,'').replace(/```[\s\S]*?```/g,'').split(/\n/)
    .filter(l=>!/^\s*(?:[#|>\-!]|\[!|\[[^\]]*\]\s*:|\[\[|<img|<a\s)/i.test(l))
    .map(simplify);
  return (lines.find(l=>(l.length>26||/[\u4e00-\u9fff]{5}/.test(l))&&l.length<650&&
    !/^(http|build|badge)|shields\.io|badge\.svg|^\[[^\]]+\]\[|^(?:english|简体中文).{0,40}\|/i.test(l))||'').slice(0,340);
}


const explanations={
 'CMake':'读取构建配置，为不同系统准备编译工程。','SCons':'读取 SConstruct 文件，决定编译哪些源码和模块。','Visual Studio':'用解决方案文件把多个工程放在一起，便于编译和调试。','.NET':'开发和运行 C# 等语言编写的应用。','Clojure':'常用于组织数据处理和服务端逻辑。','MkDocs':'把 Markdown 文档整理成可浏览、可搜索的网站。',
 'JavaScript':'网页的交互逻辑，也能在服务器上运行。','TypeScript':'给 JavaScript 加上类型检查，提前发现数据用错的地方。','HTML':'确定页面里有哪些标题、图片和按钮。','CSS':'控制网页的颜色、间距和布局。','Python':'常用来写接口、处理数据和实现自动化。','Ruby':'常用于网站服务和自动化脚本。','Swift':'常用来开发 iPhone、iPad 和 Mac 应用。','Kotlin':'常用于 Android 应用和后端服务。','Java':'常用于大型后端服务和 Android 应用。','Go':'适合编写网络服务和命令行工具。','Rust':'重视速度和内存安全的编程语言。','C':'常用于操作系统、嵌入式设备和底层库。','C++':'常用来写对性能要求高的程序。','PHP':'常用来生成网页和处理服务器请求。','C#':'常用于 .NET 服务、桌面软件和游戏。','Shell':'把多条终端操作串起来，自动执行。','Jupyter Notebook':'把说明、代码和运行结果放在同一页。','Dart':'常与 Flutter 搭配开发跨平台应用。',
 'Vue':'把页面拆成组件，数据变化时自动更新界面。','React':'用一个个组件组合交互页面。','Next.js':'围绕 React 提供页面路由、服务端渲染和后端接口。','Nuxt':'用 Vue 搭建带有路由和服务端能力的网站。','Svelte':'把组件编译成能在浏览器执行的代码。','Angular':'提供组件、路由和表单等网页开发工具。','Astro':'适合构建博客、文档和内容网站。','Tailwind CSS':'组合短小的类名来设置页面样式。','Node.js':'让 JavaScript 能在电脑或服务器上运行。','Vite':'提供本地预览、热更新和上线前打包。','Bun':'能运行 JavaScript，也能安装项目依赖。','Webpack':'把脚本、样式和图片打包供浏览器加载。','Express':'用 JavaScript 接收请求和返回数据。','NestJS':'用模块组织 Node.js 后端服务。','FastAPI':'用 Python 写后端接口，自动生成测试文档。','Flask':'用少量 Python 代码提供网页或接口。','Django':'包含路由、数据库和管理后台的 Python 框架。','PyTorch':'训练或运行机器学习模型。','TensorFlow':'训练、部署机器学习模型。','Streamlit':'用 Python 快速搭建交互式工具页面。','Gradio':'为机器学习模型制作可操作的演示界面。','Pandas':'读取、清理和分析表格数据。','NumPy':'高效处理数值和多维数组。','LangChain':'把模型调用、外部数据和工具组合在一起。','PostgreSQL':'用数据表保存用户、订单等长期数据。','Redis':'快速访问临时数据，常做缓存或任务队列。','Prisma':'让代码通过类型明确的接口读写数据库。','Docker':'用容器把程序和运行环境打包在一起。','Docker Compose':'按配置一起启动应用、数据库等多个容器。','Spring Boot':'帮助 Java 项目启动独立的后端服务。','pnpm':'安装 JavaScript 依赖，并让多个子项目共享包。','npm':'管理 JavaScript 依赖，运行项目脚本。','Yarn':'管理 JavaScript 软件包和运行脚本。','Vitest':'为前端代码运行自动化测试。','Jest':'自动检查 JavaScript 功能是否符合预期。','Electron':'把网页技术做成桌面应用。','React Native':'用 React 编写手机应用。','Flutter':'用一套代码构建多个平台的界面。','Gradle':'管理 Java 或 Android 的依赖和构建过程。','Maven':'管理 Java 依赖并完成编译、测试、打包。','Cargo':'下载 Rust 依赖并编译项目。','GitHub Actions':'按仓库定义的流程自动运行检查或发布任务。',
};
const depNames={vue:'Vue',react:'React',next:'Next.js',nuxt:'Nuxt',svelte:'Svelte','@angular/core':'Angular',astro:'Astro',tailwindcss:'Tailwind CSS',vite:'Vite',webpack:'Webpack',typescript:'TypeScript',express:'Express','@nestjs/core':'NestJS',prisma:'Prisma','@prisma/client':'Prisma',pg:'PostgreSQL',redis:'Redis',ioredis:'Redis',vitest:'Vitest',jest:'Jest',electron:'Electron','react-native':'React Native'};
const pyNames={fastapi:'FastAPI',django:'Django',flask:'Flask',torch:'PyTorch',tensorflow:'TensorFlow',streamlit:'Streamlit',gradio:'Gradio',pandas:'Pandas',numpy:'NumPy',langchain:'LangChain',psycopg:'PostgreSQL',redis:'Redis'};
function headingsOf(md){
 const matchers=[
   [/quick\s*start|get(?:ting)? started|快速开始|快速上手|入门/i,'第一次使用'],
   [/install|setup|安装|配置/i,'安装和准备'],
   [/usage|examples?|tutorial|如何使用|使用方法|用法|示例|教程/i,'跟着例子做'],
   [/deploy|self[ -]?host|docker|部署/i,'部署到自己的环境'],
   [/develop|contributing|compiling from source|build instructions|^building$|开发|贡献/i,'学习源码与参与开发'],
   [/troubleshoot|faq|常见问题|排错/i,'遇到问题时查这里']
 ];
 const found=new Map();
 for(const line of md.slice(0,75000).replace(/```[\s\S]*?```/g,'').split(/\r?\n/)){
   if(!/^#{1,4}\s/.test(line))continue;
   const label=line.replace(/^#+\s+/,'').replace(/\[([^\]]+)\]\([^)]*\)/g,'$1').replace(/[*#`]/g,'').trim();
   if(label.length>90)continue;
   const match=matchers.find(([re])=>re.test(label));
   if(match&&!found.has(match[1]))found.set(match[1],label);
 }
 return Array.from(found);
}
function analyze(data){
  const known=example(data.repo);
  const {files,docs}=data;
  const has=(...ps)=>ps.find(f=>files.includes(f));
  const find=re=>files.find(f=>re.test(f));
  const byName=new Map();
  function mark(name,path,note){
    if(name&&(!byName.has(name)||path&&!byName.get(name).path))byName.set(name,{name,path,explanation:note||explanations[name]||'仓库使用的语言。点击右侧的来源可以进一步核对。'});
  }
  const primary=data.primary||Object.keys(data.languages||{})[0];
  const readme=data.readmeKey||find(defaultReadme)||find(/^readme(\.|$)/i);
  const missing=files.filter(p=>manifestPattern.test(p)&&!Object.hasOwn(docs,p));
  const manifests=Object.keys(docs).filter(p=>manifestPattern.test(p));
  const nativeBuild=has('SConstruct','CMakeLists.txt');
  const solution=find(/^[^/]+\.slnx?$/i);
  const workspace=has('pnpm-workspace.yaml','lerna.json','nx.json','turbo.json');
  const compose=has(...composeNames,...composeNames.map(n=>'docker/'+n));
  const pkgPath=has('package.json','web/package.json','frontend/package.json');
  const pkg=tryJSON(docs[pkgPath]);
  const scripts=typeof pkg.scripts==='object'&&pkg.scripts?pkg.scripts:{};
  const py=has('requirements.txt','pyproject.toml','setup.py','setup.cfg','Pipfile','main.py','app.py','manage.py');
  const pm=/^(npm|pnpm|yarn|bun)(@|$)/.exec(pkg.packageManager||'')?.[1]||(has('pnpm-lock.yaml','pnpm-workspace.yaml')?'pnpm':has('yarn.lock')?'yarn':has('bun.lock','bun.lockb')?'bun':'npm');
  const version=String(pkg.engines?.node||docs['.nvmrc']||docs['.node-version']||'').trim().slice(0,64);
  const pyVersion=/requires-python\s*=\s*["']([^"']+)["']/.exec(docs['pyproject.toml'])?.[1];
  const entry=has('main.py','app.py','run.py','server.py','manage.py');
  const env=has('.env.example','.env.sample','.env.template','docker/.env.example','web/.env.example','frontend/.env.example');
  const pathOf = f=>f?.replace(/[^/]+$/,'')||'';
  if(known)mark(({vue:'Vue',react:'React',next:'Next.js',fastapi:'FastAPI',vite:'Vite'})[known.key],readme);
  mark(primary,'');
  const savedMeta=GG.feature(data.repo);
  if(!primary&&savedMeta?.language){
    const name=savedMeta.language;
    byName.set(name,{name,path:'',evidence:'语言快照 · '+savedMeta.asof,explanation:explanations[name]||'精选资料中记录的主要语言。'});
  }
  for(const f of files.filter(f=>/(^|\/)package\.json$/.test(f))){
    const p=tryJSON(docs[f]);
    const deps={...p.peerDependencies,...p.devDependencies,...p.dependencies};
    for(const [key,name] of Object.entries(depNames))if(Object.hasOwn(deps,key))mark(name,f);
  }
  for(const f of files.filter(f=>/pyproject\.toml$|(?:^|\/)requirements.*\.txt$|^setup\.cfg$/.test(f))){
    mark('Python',f,nativeBuild&&primary!=='Python'?'项目中有 Python 工具配置，可能用于构建、测试或代码检查。':null);
    const lines=String(docs[f]||'').replace(/#.*$/gm,'');
    for(const [key,name] of Object.entries(pyNames)){
      if(new RegExp('(?:^|[\\s,\\x22\\x27\\[])'+key+'(?=[<>=~!@\\s\\x22\\x27\\[;]|$)','im').test(lines))mark(name,f);
    }
  }
  if(py)mark('Python',py);
  if(has('tsconfig.json'))mark('TypeScript','tsconfig.json');
  if(pkgPath){
    if(pm!=='bun')mark('Node.js',pkgPath);
    const lock=has('pnpm-lock.yaml','yarn.lock','package-lock.json','bun.lock','bun.lockb');
    if(lock||has('pnpm-workspace.yaml')||pkg.packageManager)mark(({npm:'npm',pnpm:'pnpm',yarn:'Yarn',bun:'Bun'})[pm],lock||pkgPath);
  }
  if(compose)mark('Docker Compose',compose);
  if(has('Dockerfile')||compose)mark('Docker',has('Dockerfile')||compose);
  if(has('go.mod'))mark('Go','go.mod');
  const cargo=has('Cargo.toml','frontend/rust-lib/Cargo.toml');
  if(cargo){mark('Rust',cargo);mark('Cargo',cargo)}
  if(nativeBuild)mark(nativeBuild==='SConstruct'?'SCons':'CMake',nativeBuild);
  if(solution){
    mark('Visual Studio',solution);
    if(primary==='C#'&&has('global.json'))mark('.NET','global.json');
  }
  if(has('mkdocs.yml'))mark('MkDocs','mkdocs.yml');
  if(has('Gemfile'))mark('Ruby','Gemfile');
  if(has('composer.json'))mark('PHP','composer.json');
  if(has('index.html'))mark('HTML','index.html');
  const pubspecs=files.filter(f=>/(^|\/)pubspec\.yaml$/.test(f));
  const flutter=pubspecs.find(f=>/^\s*sdk:\s*flutter\b/m.test(docs[f]||''))||
    pubspecs.find(f=>/^flutter:\s*$/m.test(docs[f]||''));
  const dart=flutter||pubspecs[0];
  if(dart){
    mark('Dart',dart);
    if(flutter)mark('Flutter',flutter);
  }
  const java=has('pom.xml','build.gradle','build.gradle.kts');
  if(java){
    mark(java==='pom.xml'?'Maven':'Gradle',java);
    if(/spring-boot|org\.springframework\.boot/.test(docs[java]))mark('Spring Boot',java);
  }
  Object.keys(data.languages||{}).slice(0,3).forEach(s=>mark(s,''));
  const mentions=(data.description||'')+' '+(data.topics||[]).join(' ');
  const references=[[/\bFastAPI\b/i,'FastAPI'],[/\bDjango\b/i,'Django'],[/\bFlask\b/i,'Flask'],[/\bPostgreSQL\b/i,'PostgreSQL'],[/\bRedis\b/i,'Redis'],[/\bReact\b/i,'React'],[/\bNext\.?js\b/i,'Next.js'],[/\bVue(?:\.js)?\b/i,'Vue'],[/\bTailwind(?:[ -]?CSS)?\b/i,'Tailwind CSS'],[/\bVite\b/i,'Vite'],[/\bRust\b/i,'Rust'],[/\bPython\b/i,'Python'],[/\bTypeScript\b/i,'TypeScript'],[/\bNode\.?js\b/i,'Node.js'],[/\bPyTorch\b/i,'PyTorch']];
  for(const [regex,name] of references){
    if(regex.test(mentions)&&!byName.has(name))byName.set(name,{name,path:'',evidence:data.snapshot?'简介快照':'简介或标签',explanation:explanations[name]});
  }
  if(!byName.has('Flutter')&&/\bFlutter\b/i.test(data.readme||'')){
    byName.set('Flutter',{name:'Flutter',path:readme,evidence:'README 提及',explanation:explanations.Flutter+' 作者在 README 中提到，是否为必需工具请核对安装说明。'});
  }
  const stack=[...byName.values()];
  const sections=headingsOf(data.readme||'');
  const mono=!!(workspace||pkg.workspaces||has('packages/')&&pkg.private);
  const script=['dev','serve','start','preview'].find(k=>typeof scripts[k]==='string'&&scripts[k].trim() && (k!=='preview'||scripts.build));
  const isLib=pkgPath&&!pkg.private&&(pkg.exports||pkg.main||pkg.types||pkg.bin)&&!scripts.serve&&!(scripts.dev&&/(vite(?:\s+dev)?|next dev|nuxt dev)/.test(scripts.dev));
  const safeName=typeof pkg.name==='string'&&/^(?:@[a-z0-9][\w.-]*\/)?[a-z0-9][\w.-]{0,140}$/i.test(pkg.name)?pkg.name:null;
  const npmInstall=safeName&&(data.readme||'').split(/\n/).some(line=>/^(?:\$\s+)?npm\s+(?:install|i)\s+/i.test(line.trim())&&line.split(/\s+/).includes(safeName))?safeName:null;
  const intro=readmeSummary(data.readme||'');
  const description=String(data.description||(typeof pkg.description==='string'&&pkg.description)||intro).trim().slice(0,420);
  const resource=/^(awesome[-.]|free-programming-books)|curated list|collection of resources/i.test(data.repo.split('/')[1]+' '+description);
  let kind='generic',category='开源项目';
  if(known){kind=known.key;category=known.category}
  else if(compose){kind='compose';category='容器编排项目'}
  else if((resource||has('mkdocs.yml'))&&!pkgPath&&!py){kind='reading';category='学习资源'}
  else if((flutter||dart&&byName.has('Flutter'))&&!has('package.json')&&!has('web/')){kind='flutter';category='Flutter 跨平台应用'}
  else if(nativeBuild&&!has('go.mod')&&!pkgPath){kind='native';category=(primary||'原生')+' 项目'}
  else if(solution){kind='solution';category=primary==='C#'?'.NET 项目':'多工程项目'}
  else if(cargo&&pkgPath&&py){kind='mono';category='多语言项目'}
  else if(java&&pkgPath==='frontend/package.json'){kind='java';category='前后端项目'}
  else if(mono){kind='mono';category='多包仓库'}
  else if(isLib){kind='lib';category=pkg.bin&&!pkg.exports&&!pkg.main?'命令行工具':'JavaScript 库'}
  else if(pkgPath&&script){kind='node';category=byName.has('Next.js')?'全栈应用':byName.has('Vite')?'前端项目':'JavaScript 项目'}
  else if(has('Dockerfile')){kind='docker';category='容器项目'}
  else if(py){kind='python';category=has('manage.py')?'Django 项目':byName.has('FastAPI')||byName.has('Flask')?'Python 接口项目':'Python 项目'}
  else if(java){kind='java';category=byName.has('Spring Boot')?'Spring Boot 应用':'Java 项目'}
  else if(has('go.mod')){kind='go';category='Go 项目'}
  else if(has('Cargo.toml')){kind='rust';category='Rust 项目'}
  else if(has('index.html')&&!pkgPath){kind='static';category='静态网站'}
  else if(pkgPath){category='JavaScript 项目'}
  else if(!data.partial&&!primary&&readme&&!find(/\.(rs|c|js|py|java|go|sh|ts|swift)$/i)){kind='reading';category='文档与资料'}
  else if(primary){category=primary+' 项目'}
  else if(savedMeta){category=savedMeta.group}
  const insight=GG.interpret({...data,kind,description,intro,readmeText:data.readme,
    descriptionSource:data.description?'项目简介':pkg.description?'软件包简介':'README 开头'});
  const summary=insight.brief?insight.headline:insight.curated?(known?.summary||insight.headline):(!insight.unknown?'从'+insight.source+'来看，它可能帮你'+insight.solution+'。':/[\u4e00-\u9fff]{4}/.test(description)?description:({
      reading:'从项目首页的说明和目录开始，按主题阅读资料。暂时没有发现需要安装的程序。',
      lib:'这是供其他程序调用的软件包。先找到安装说明和最小用法，再决定是否要下载源码。',
      static:'这个项目提供了网页入口。可以先在自己的电脑上打开页面，再考虑发布。',
      mono:'一个仓库里放了多个子项目。先选一个应用或示例来学，别急着启动整套源码。',
      compose:'项目提供了容器编排文件，可以用它查看需要一起运行的服务。',
      node:'项目列出了可运行的脚本。可以从依赖清单和启动入口了解它的工作方式。'
    }[kind]||`这是一个${category}。具体功能请对照作者的介绍和使用示例。`));
  const important=[readme,known?.entry,compose,env,workspace,pkgPath,java,dart,cargo,nativeBuild,solution,py,entry,
    has('.fvmrc','mkdocs.yml','global.json'),has('codes/','editor/','core/','scene/','packages/'),
    has('src/','app/','lib/','pages/','web/','frontend/','api/'),has('backend/','server/'),has('index.html','main.go','index.js','server.js','main.rs','go.mod','Cargo.toml'),
    has('Dockerfile'),find(/^examples?\/$/i),has('docs/','doc/'),has('tests/','test/','__tests__/'),find(/^contributing/i),find(/^license/i)];
  const paths=[...new Set(important.filter(p=>p&&(files.includes(p)||files.includes(p.replace(/\/$/,''))||files.includes(p.split('/')[0]+'/'))))];
  return {...data,primary,known,insight,stack,paths,readme,missing,manifests,flutter,nativeBuild,solution,mono,compose,script,scripts,version,pm,entry,pyVersion,env,pkgPath,pkg,pathOf,sections,npmInstall,kind,category,summary,description,
    title:insight.name||known?.title||data.repo.split('/')[1],homepage:'https://github.com/'+data.repo};
}
// Queries stay local until someone explicitly chooses GitHub search or the online shelf.
const searchCache=new Map();
async function searchGitHub(query,page,signal){
  const since=new Date(Date.now()-90*86400000).toISOString().slice(0,10);
  const phrase=query||('created:>='+since+' stars:>=50');
  const params=new URLSearchParams({q:phrase+' archived:false fork:false is:public',sort:'stars',order:'desc',page,per_page:18});
  const key=params.toString(),cached=searchCache.get(key);
  if(cached?.until>Date.now())return cached.result;
  const raw=await readURL('https://api.github.com/search/repositories?'+params,signal,1200000,14000);
  const data=JSON.parse(raw);
  if(!Array.isArray(data.items))throw Error('GitHub 暂时没有返回结果。');
  const items=[];
  for(const record of data.items){
    let repo;
    try{repo=parseRepo(record.full_name)}catch{continue}
    if(record.archived||record.private||record.fork||record.disabled||record.visibility&&record.visibility!=='public')continue;
    items.push({repo,stars:record.stargazers_count,language:String(record.language||'').slice(0,40),
      description:String(record.description||'').slice(0,420),topics:Array.isArray(record.topics)?record.topics.filter(t=>typeof t==='string').slice(0,20):[],
      asof:new Date(Date.now()+8*3600000).toISOString().slice(0,10)});
  }
  const total=Number.isSafeInteger(data.total_count)?data.total_count:items.length;
  const result={items,total,incomplete:!!data.incomplete_results,more:page*18<Math.min(total,1000)&&data.items.length>0};
  if(!signal.aborted&&!result.incomplete){
    if(searchCache.size>=16)searchCache.delete(searchCache.keys().next().value);
    searchCache.set(key,{until:Date.now()+300000,result});
  }
  return result;
}
window.GG={examples,example,parseRepo,pastedRepo,html,getRepo,analyze,explanations,searchGitHub};
})();
