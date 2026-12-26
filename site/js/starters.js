// First exercises for the discovery shelf. Commands here are fixed and reviewed,
// never copied from a repository description, script body or README at runtime.
(() => {
'use strict';
const containers={
  'stirling-tools/stirling-pdf':{
    name:'pdf',image:'docker.stirlingpdf.com/stirlingtools/stirling-pdf',port:8080,inside:8080,
    task:'取出 PDF 里的两页',check:'导出的副本只有两页，文字放大后仍清晰，原文件保持不变。',
    note:'本次练习没有挂载数据目录。先把处理结果下载到电脑，重建容器前另行保存所需配置。'
  },
  'louislam/uptime-kuma':{
    name:'uptime',image:'louislam/uptime-kuma:2',port:3001,inside:3001,volume:'/app/data',
    task:'观察自己的网站',check:'能看到两次检查结果，测试通知送达了指定渠道。',
    note:'数据卷应放在本机磁盘上，避免放到 NFS 网络盘。持续监测需要保持设备开机，最好和被监测的网站分开。'
  },
  'n8n-io/n8n':{
    name:'n8n',image:'docker.n8n.io/n8nio/n8n',port:5678,inside:5678,volume:'/home/node/.n8n',
    task:'运行第一个工作流',check:'输出里只有你刚填的字段。改掉城市再次执行，结果随之变化。',
    note:'备份工作流和凭据加密所需的配置。正式接收外部触发前，按官方指引设置 HTTPS、访问控制和独立测试账号。'
  },
  'open-webui/open-webui':{
    name:'webui',image:'ghcr.io/open-webui/open-webui:main',port:3000,inside:8080,volume:'/app/backend/data',
    extra:' --add-host=host.docker.internal:host-gateway',
    task:'在网页里问模型一个问题',check:'能选择已准备的模型并收到回答。列表空白时，检查 Ollama 等后端是否可用。',
    note:'容器提供聊天界面，还需要另外配置模型服务。对外提供访问前，请选官方稳定版本，检查注册权限和模型接口的费用。'
  },
  'nocodb/nocodb':{
    name:'nocodb',image:'nocodb/nocodb:latest',port:8080,inside:8080,volume:'/usr/app/data',suffix:'/dashboard',
    task:'做一张报名表',check:'看板和表格中的状态相同，刷新页面后记录还在。',
    note:'本机练习使用内置存储。收集实际数据前，请按文档设置数据库、备份恢复和成员权限。'
  }
};
function starter(d,{link,source,doc,platform,add,publish,start,clone,pyTools}){
 const id=d.repo.toLowerCase(),info=d.insight;
 const open=link(info.url,info.cta);
 const file=f=>link(source(d,f),f);
 const win=platform==='win';
 const label=({win:'Windows',mac:'macOS',linux:'Linux'})[platform];
 const box=containers[id];
 if(box){
   const name='gitguide-'+box.name;
   const volume=box.volume?' -v '+name+'-data:'+box.volume:'';
   const cmd='docker run -d --name '+name+' -p 127.0.0.1:'+box.port+':'+box.inside+volume+(box.extra||'')+' '+box.image;
   const url='http://127.0.0.1:'+box.port+(box.suffix||'');
   start();
   add('检查 Docker','按 '+link('https://docs.docker.com/get-started/get-docker/','官方安装指南')+' 选择 '+label+'。启动 Docker Desktop 或 Docker 服务，再回到终端。','docker version\ndocker ps -a','能看到 Server 版本，列表中没有同名的 '+name+' 容器。若有，请先确认它的用途。');
   add('仅在本机启动','先对照 '+doc+' 核对镜像名称。首次运行会下载镜像。请确认本机端口 '+box.port+' 空闲。'+(volume?'练习数据保存在独立的 Docker 数据卷中。':''),cmd+'\ndocker ps','列表能看到 '+name+'，状态是 Up。若端口已占用，先查清占用原因。');
   add('打开应用','等服务完成初始化，在同一台电脑的浏览器地址栏输入 <b>'+url+'</b>。若要创建首个管理员账号，请使用独立密码。','','能进入应用主页或初始化向导。');
   add(box.task,info.trial,'',box.check);
   add('结束练习','先保存结果，再停止容器。以后要继续用，执行 <b>docker start '+name+'</b> 即可。','docker stop '+name,'容器停止，已创建的容器仍然保留。');
   publish('保存数据',box.note);
   publish('需要多人使用时','本次只允许本机访问。按 '+doc+' 核对正式部署说明，先完成权限设置、备份、版本更新计划和 HTTPS 配置。');
   return {title:'用 Docker 在本机试一次',lead:'下面用作者提供的镜像演示，不需要购买服务器。也可先阅读官方资料。'+open,sharing:'长期使用前要做什么？'};
 }
 if(id==='localsend/localsend'){
   start();
   const fvm=d.files.includes('.fvmrc')?file('.fvmrc'):'项目指定版本';
   add('准备 Flutter 和 Rust','先在 '+doc+' 找 Getting Started，按 '+fvm+' 安装 '+link('https://docs.flutter.dev/get-started/install','Flutter')+' 和 '+link('https://www.rust-lang.org/tools/install','Rust')+'。使用 FVM 时，按作者说明在项目目录把 flutter 换成 fvm flutter。','flutter --version\nflutter doctor\nrustc --version','Flutter 版本符合要求，目标平台检查通过，Rust 能显示版本。');
   clone();
   if(d.files.includes('app/')&&d.flutter==='app/pubspec.yaml'){
     add('进入图形应用目录','打开 '+file('app/pubspec.yaml')+' 核对 Flutter 依赖。根目录还有 Rust 模块，图形界面在 app 文件夹里。','cd app\nflutter pub get','依赖下载完成，终端路径以 app 结尾。');
     add('启动桌面应用','先查看可用设备，确认列表里有 '+label+'，再运行第二行并按提示选择设备。','flutter devices\nflutter run','看到 LocalSend 窗口和本机名称。手机连同一网络后，用一张测试图验证传输。');
   }else add('核对应用目录','本次未确认 Flutter 应用入口。请在 '+doc+' 中核对 Getting Started 里的应用目录和启动命令。');
   publish('两台设备直接传输','日常传文件，两端安装客户端即可。先允许应用访问本地网络，在同一可信网络内测试，确认接收方名称后再发送。');
   publish('看不到另一端时','检查是否连到了隔离设备的访客 Wi-Fi，以及系统是否允许应用访问本地网络。无需为此开放公网端口。');
   return {sharing:'传文件需要服务器吗？'};
 }
 if(id==='ollama/ollama'){
   add('安装并启动 Ollama','从 '+open+' 选择 '+label+'，按官网步骤安装并启动。电脑存储空间有限时，先查模型文件的大小。','','应用能启动，或后台服务已就绪。');
   start();
   add('打开模型选择界面','先检查版本，再运行第二行。在菜单里选择运行模型，优先从 '+link('https://ollama.com/library','官方模型库')+' 选择适合内存的小型本地模型。','ollama --version\nollama','下载结束，出现可以输入消息的对话界面。');
   add('检查是否真的能离线用','请输入「把苹果、牛奶和香蕉分两类」。收到回答后，在方便断网时断开网络，再让它把水果按名称列出来。','','第二次提问仍能得到答案。若提示需要联网，请检查是否选择了云端模型。');
   publish('只给自己用','本机聊天不必搭建公网网站。用 ollama list 查看已下载的模型，再按需要管理磁盘空间。');
   publish('连接聊天界面','可以按 Open WebUI 的使用说明连接本机模型。请核对模型位置、接口访问权限和对话保存方式。');
   return {title:'让本地模型回答一句话',lead:'先让模型在自己的电脑上运行。首次下载应用和模型需要联网。',sharing:'怎么继续用？'};
 }
 if(id==='openai/whisper'){
   start();
   add('准备一段测试录音','创建新的练习目录，放入一段自己录制的十秒中文 WAV 音频，文件名用 test.wav。其他格式请在最后一步用真实文件名。','mkdir whisper-demo\ncd whisper-demo','练习目录里可以看到音频文件。');
   add('确认电脑能读取音频','根据 '+doc+' 的 Setup 安装 '+link('https://ffmpeg.org/download.html','FFmpeg')+'。重开终端时请重新进入 whisper-demo。','ffmpeg -version','第一行显示 FFmpeg 的版本。');
   const py=pyTools();
   const cli=win?'.\\.venv\\Scripts\\whisper.exe':'.venv/bin/whisper';
   add('安装 Whisper','核对 '+link('https://pypi.org/project/openai-whisper/','软件包页面')+'。这里用独立环境安装，第一次会下载 PyTorch 等依赖。',py+' -m pip install -U openai-whisper\n'+cli+' --help','看到命令用法和参数列表。');
   add('生成中文字幕','选择支持多种语言的 tiny 模型。首次会下载模型，完成后打开输出文件。',cli+' test.wav --model tiny --language Chinese --output_format srt','出现 test.srt。用文本编辑器打开，核对起止时间、数字和原话。');
   publish('在电脑上完成','字幕可以直接导入支持 SRT 的视频编辑器。先检查专有名词，导出视频前核对画面和字幕是否同步。');
   publish('制作在线转写服务','需要另外开发上传、任务队列和结果下载功能。先核算算力成本，并设计录音的访问权限、保存期限和删除方式。');
   return {title:'把十秒录音转成字幕',lead:'使用作者发布的 Python 包，直接在本机练习。请先阅读 '+doc+' 中的 Setup 和 Command-line usage。',sharing:'字幕做好后怎么用？'};
 }
 if(id==='comfy-org/comfyui'&&d.files.includes('main.py')&&d.files.includes('requirements.txt')){
   start();clone();
   const py=pyTools();
   add('先安装匹配硬件的 PyTorch','查看 '+link(source(d,'docs/installation.md'),'硬件安装说明')+'，按显卡类型、系统和 Python 版本选命令。安装时用上一步的 <b>'+py+' -m pip</b> 代替 pip，确保装在当前环境。',py+' -c "import torch; print(torch.__version__)"','终端能输出 PyTorch 版本，未出现导入失败。');
   add('安装依赖并准备模型','先核对 '+file('requirements.txt')+'。从可信来源获取适合硬件的模型并核对许可，按作者要求放到 models/checkpoints 目录。',py+' -m pip install -r requirements.txt','安装成功，模型文件保存在正确目录。');
   add('打开本机工作流界面','启动后在浏览器打开终端给出的网址。先使用内置模板，选择已准备的模型，暂时不安装第三方节点。',py+' main.py','可以打开工作流，模型下拉列表里能看到已准备的文件。');
   publish('本机使用','不用公开端口。保留工作流文件，同时记录模型版本和节点依赖。');
   publish('给别人复用','先检查工作流中的本机路径、提示词和私有数据，再分享工作流。模型权重请遵循原作者的分发许可。');
   return {sharing:'怎样分享工作流？'};
 }
 return guidedTrial(d,{link,open,doc,add,publish,label});
}

// Use one concrete input and an observable result for each point-and-click tool.
const trials={
 'excalidraw/excalidraw':['画一张可以改的流程图','新建空白画布，用矩形工具放三个方框，依次写「提交」「审核」「通知」。','选箭头工具，从前一个方框边缘拖到下一个。移动「审核」，检查两条线是否跟着移动。','保存一份 .excalidraw 源文件，重新打开并修改文字。需要放进文档时再导出 PNG。'],
 'godotengine/godot':['让第一个场景动起来','在 Godot 官网下载与教程版本匹配的编辑器。新建空项目，按入门教程准备角色图片和一个 2D 场景。','跟着教程给角色挂上脚本，先只做方向键移动。保存场景并运行，确认角色随按键移动。','把速度改小再运行，对比同样时间内移动的距离。分享游戏前安装匹配版本的导出模板，按目标平台导出并实测。'],
 'krahets/hello-algo':['手算一次冒泡排序','打开排序章节的冒泡排序。在纸上写下 4、1、3、2，先猜第一轮结束时哪一个数会到最右边。','逐步播放动画。每次比较相邻两个数，左边大于右边时才交换。第一轮结束应得到 1、3、2、4。','把输入改成已经排好的 1、2、3、4，数一数交换次数。可以直接分享章节链接，无需搭建网站。'],
 'laurent22/joplin':['做一本离线读书笔记','在桌面端新建「读书」笔记本，写一篇标题为「周末书单」的笔记，在正文里写两个书名。','给这篇笔记加上「待读」标签，切到其他笔记本，再搜索其中一个书名。确认结果能打开原文。','在离线时修改一行，重新打开核对。需要跨设备时再设置同步目标，并单独做一次备份。'],
 'obsproject/obs-studio':['录一段有声音的操作演示','运行自动配置向导，优先选择录制。建一个场景，在「来源」里添加「窗口采集」，选择练习窗口。','检查麦克风音量条。关闭消息预览后开始录制，说一句话并滚动页面，十秒后停止录制。','从「文件」里打开录像目录，回放检查人声、画面和隐私信息。只录制本地文件时无需设置直播账号。'],
 'freecodecamp/freecodecamp':['写出第一个网页标题','在课程列表打开网页设计的 HTML 入门练习，找到代码区、预览和任务说明。','找到要求创建标题的步骤，在提示的位置写入 &lt;h1&gt;Hello&lt;/h1&gt;。按题目要求替换文字，再运行检查。','改动标签之间的文字，观察预览的变化。若检查失败，逐字对照提示和闭合标签。学习课程无需部署教学平台。'],
 'syncthing/syncthing':['同步一个测试文件夹','在两台设备安装 Syncthing。各自查看设备 ID，核对后添加对方作为远程设备。','第一台设备新建空文件夹，只分享给第二台。另一端接受时也选择空目录。放入一份测试文本。','在接收端打开文本，确认内容一致。试着修改一行并验证变化。同步会传播删除操作，重要文件要另做备份。'],
 'kde/krita':['画一幅能分层修改的图','新建画布，在透明图层画一个圆，把图层命名为「线稿」。','新建一个透明图层，拖到线稿下方，选中它并给圆上色。点眼睛图标隐藏颜色层。','确认线稿没有被擦掉，保存 .kra 项目并重新打开。发给别人预览时导出 PNG，保留原工程。'],
 'microsoft/powertoys':['先预览三张图片的新名字','在 Windows 安装 PowerToys，在设置中打开 PowerRename。复制三张练习图片到新文件夹，统一使用 IMG_ 前缀。','选中三个副本，右键打开 PowerRename。查找 IMG_，替换为「旅行_」。选择只改文件名，预览结果。','确认三张图的文件名互不重复、扩展名未变，再应用。打开一张检查原图可读。Windows 本机使用无需部署。'],
 'microsoft/vscode':['找到网页上的那行字','安装编辑器，新建一个练习文件夹。在里面建 index.html，写入 &lt;h1&gt;周末书单&lt;/h1&gt; 后保存。','用「文件 → 打开文件夹」选中练习目录。点左侧放大镜，搜索「周末书单」，点开搜索结果。','改成「周末片单」并保存。在浏览器里打开这个 HTML 文件，检查标题。静态网页可以单独发布，编辑器无需部署。'],
 'ankitects/anki':['做三张记忆卡片','创建「水果」牌组，点添加，在正面填 apple，背面填苹果。再按同样方式做两张卡片。','开始学习，先回忆再显示答案。按实际记忆情况选难度，查看按钮上的下次复习间隔。','回到牌组查看待学数量。跨设备前先了解同步方向，并为本地牌组留一份备份。'],
 'penpot/penpot':['做一个能跳转的原型','按官网提示登录或注册，新建一个设计文件，画出「首页」和「详情」两个画板。','在首页画一个「查看详情」按钮。切到原型模式，选中按钮，把交互连线拖到详情画板。','从首页开始预览，点按钮确认画板发生切换。分享预览时检查可见范围。上线网站还需要开发真正的页面。'],
 'kovidgoyal/calibre':['整理自己的第一批电子书','安装桌面版，指定一个新的书库文件夹。用「添加书籍」导入两本允许使用的电子书副本。','选中一本，点「编辑元数据」，补充作者并添加「待读」标签。点左侧标签筛选。','检查是否只显示加过标签的书，再双击打开阅读器。备份时保留整个书库，包括数据库和封面。'],
 'hoppscotch/hoppscotch':['用一次 GET 验证接口','在网页版选择 GET，输入 https://echo.hoppscotch.io ，不填写身份凭据。','在 Parameters 里增加名为 demo、值为 hello 的参数，点 Send。检查响应状态和返回的内容。','把 hello 改成 world 再发送，检查回显。若浏览器提示跨域限制，阅读官方说明，保留浏览器的安全设置。'],
 'kde/kdenlive':['剪出一段十秒视频','新建工程，导入两段自制短片，按顺序拖到同一条视频轨上。','拖动片段边缘裁掉开头的等待画面。把两段首尾贴合，预览连接处，听听声音是否连贯。','选择十秒区域，渲染成可播放的视频。用普通播放器检查成片，另存工程和原素材，便于后续修改。'],
 'jgraph/drawio':['画出一张组织关系图','选择将文件保存到设备，新建空白画布。拖入三个矩形，一个在上，两个在下。','双击矩形填入「工作室」「内容」「设计」。用连接线把工作室分别连到两个小组，拖动其中一个方框。','确认连线仍吸附在框上，保存 .drawio 文件。再打开改一处名称，确认可以继续编辑。对外分享前核对内容。'],
 'mermaid-js/mermaid':['用两行文字描述一个流程','在在线编辑器里选中默认示例，替换成下面两行。请复制到左侧编辑器。','右侧应出现两个节点和一条指向右方的箭头。在第二行末尾加上 --&gt; C[签收]，检查是否变成三个节点。','把 LR 改成 TD，检查流程是否从左到右变成从上到下。发布到文档前确认平台支持 Mermaid，也可导出为图片。'],
 'appflowy-io/appflowy':['用看板计划一次旅行','安装桌面端，在工作区新建「下次旅行」页面，创建一个看板。','按状态设置待办、进行中、完成三列。新建一张「订车票」卡片，拖到完成列。','退出页面再打开，确认卡片位置没有变。团队共享前检查成员权限和备份方式。多设备同步需要单独配置服务。'],
 'tldraw/tldraw':['把三张便签排成草图','打开空白画布，用便签工具依次写下「目标」「做法」「疑问」，每张只写一件事。','选中三张便签排成一行，拖动连接箭头表示先后关系，缩小画布查看全图。','导出一个预览文件，并保留可编辑版本。要把白板接入自己的产品时，再核对 SDK 许可和费用。']
};
function guidedTrial(d,{link,open,doc,add,publish,label}){
 const id=d.repo.toLowerCase(),t=trials[id];
 if(t){
   const desktop=d.insight.mode==='装好就用';
   const system=id==='microsoft/powertoys'?'Windows':label;
   const entry=id==='godotengine/godot'?link('https://godotengine.org/download/','下载 Godot 编辑器')+'，再'+open:open;
   add('找到入口',entry+'。'+(desktop?'在官网选择适合 '+system+' 的稳定版本。':'先准备一份练习材料，只使用可以公开的内容。'));
   add('准备练习',t[1],'','',id==='mermaid-js/mermaid'?'flowchart LR\nA[下单] --> B[发货]':'');
   add('动手试一次',t[2]);
   add('检查结果',t[3]);
   const guides={
     'godotengine/godot':['https://docs.godotengine.org/en/latest/engine_details/development/compiling','Godot 编译文档'],
     'kde/krita':['https://docs.krita.org/en/untranslatable_pages/building_krita.html','Krita 构建说明'],
     'kde/kdenlive':[d.homepage+'/blob/HEAD/dev-docs/build.md','Kdenlive 开发说明'],
     'obsproject/obs-studio':[d.homepage+'/wiki/Install-Instructions','OBS 编译说明'],
     'ankitects/anki':[d.homepage+'/blob/HEAD/docs/development.md','Anki 开发说明'],
     'appflowy-io/appflowy':['https://docs.appflowy.io/docs/documentation/appflowy/from-source','AppFlowy 源码构建指南'],
     'kovidgoyal/calibre':['https://manual.calibre-ebook.com/develop.html','Calibre 开发指南']
   };
   const guide=guides[id];
   publish('继续读源码','先查看 '+(guide?link(...guide):doc)+'，核对开发环境和构建方式。'+(d.nativeBuild?'编译配置在 '+link(d.homepage+'/blob/HEAD/'+d.nativeBuild,d.nativeBuild)+'。':'请留意示例、客户端和后台服务各自的安装条件。'));
   publish('想分享成果时','先用副本检查内容，移除个人信息。若要重新发布软件，请另外核对项目许可和作者的发布说明。');
   return {title:t[0],interactive:desktop&&id!=='microsoft/powertoys',lead:'使用现成的版本就能完成下面的练习，无需编译仓库。',sharing:'想了解项目的实现？'};
 }
 if(id==='immich-app/immich'){
   add('准备一台测试主机','先看 '+link('https://docs.immich.app/install/requirements','安装要求')+'，核对系统、内存和剩余磁盘。准备一份单独的测试相册，原图另存。');
   add('准备本地配置','在 '+open+' 的 Docker Compose 安装章节中，下载同一稳定版本的 docker-compose.yml 和 example.env。把后者另存为 .env，填写照片目录、数据库目录和独立的数据库密码。');
   add('先核对，再启动','在刚才的目录中检查卷映射和开放端口，确认没有指向已有相册。按官方说明启动后，用浏览器打开文档给出的本地地址。','docker compose config --quiet\ndocker compose up -d\ndocker compose ps','主要服务都在运行，能进入首次设置页面。');
   add('只备份两张测试照片','先完成管理员设置，在手机端填入同一局域网内主机的地址。只选择测试相册，备份后在网页端下载其中一张。','','核对原图分辨率和文件大小，确认可以取回。');
   publish('保留独立备份','照片文件和数据库分别备份，并用小样本做恢复演练。只在可信局域网试用，先不做公网映射。');
   return {title:'先搭一个测试相册',lead:'使用官方发布的部署文件，首次配置需要一台可运行 Docker Compose 的主机。',interactive:false,sharing:'怎样保留照片和相册信息？'};
 }
 if(id==='jellyfin/jellyfin'||id==='home-assistant/core'||id==='zhayujie/cowagent'){
   const [title,setup,task,ok,guard]={
    'jellyfin/jellyfin':['搭一个家庭媒体库','给常用电脑安装服务端。先在本机完成向导、设置独立管理员密码，再添加一个只读的测试媒体文件夹。','只放入一段自制短片。用同一局域网里的设备登录普通用户，播放一段后暂停。','切回电脑用同一账号打开这段视频，检查是否可以继续播放。','只给媒体目录必要的读取权限。先检查转码性能，再考虑多设备同时播放。'],
    'home-assistant/core':['把一盏灯接入面板','在官方集成列表里核对型号。使用支持的备用主机，按设备安装说明选择安装方式，先备份现有数据。','完成本地账号设置，在「设置 → 设备与服务」添加该品牌的集成，只选一盏测试灯。','点面板开关，观察灯和面板状态是否一致。手动控制稳定后再试定时关闭。','先备份配置。不要用门锁、报警或其他安全设备练习自动化，也不要直接开放管理端口。'],
    'zhayujie/cowagent':['试一次只生成计划的助手','先读 Choose How to Use，选择官方桌面版或独立测试环境。只启用聊天，不启用文件、消息或外部工具权限。','按说明选择模型并确认费用。输入「把组织读书会拆成三项待办，每项写上验收条件」。','答复包含三项可检查的任务，未进行任何外部操作。','仅在受控环境中评估工具权限。管理界面保留在本机，使用独立账号，避免把密钥写进仓库。']
   }[id];
   add('选择安装方式',open+'。'+setup);
   add('做一个小测试',task,'',ok);
   add('保存配置并复查',guard);
   publish('先在本地验证','按 '+doc+' 核对服务端和客户端的版本。检查登录权限、设备重启后能否恢复和备份文件是否可用。');
   return {title,interactive:false,sharing:'长期使用前要检查什么？'};
 }
}
GG.starter=starter;
})();
