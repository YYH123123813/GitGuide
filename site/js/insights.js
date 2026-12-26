// Describe an everyday task only when a repository gives us a matching clue.
// A tool mentioned in a dependency manifest alone cannot establish the product's purpose.
(() => {
'use strict';
const subjects=[
 [/生成.{0,6}短视频|generate.{0,10}short videos?|text[- ]to[- ]video|video generation/i,'video','从主题或文字生成短视频','做一条介绍视频要凑齐文案、画面和字幕，准备第一版很花时间。','制作课程、产品演示或短视频的人','先看官方成片和费用说明，用自己的素材试一个主题，检查字幕、画面和使用许可。'],
 [/edit videos?|video production|视频剪辑|视频制作/i,'camera','剪辑或制作视频','原始素材里有不少停顿，手动挑片段、拼接和调整顺序需要反复回看。','要剪辑课程和演示视频的人','用一段自己拍的短视频试剪，检查衔接、字幕和导出文件的清晰度。'],
 [/voice design|voice synthesis|语音合成|声音设计/i,'audio','为文字制作语音或设计旁白','一段旁白常常要试几种语速和音色，逐条重录很花时间。','制作旁白和语音内容的人','使用项目自带的授权音色朗读一段自己写的文字，核对读音、许可与设备要求。'],
 [/translate (?:the )?video|video translation|视频翻译/i,'video','翻译视频的字幕或配音','看外语课程时，逐句查词、对齐时间和录制配音很耗时。','制作多语言课程和视频的人','先用十秒有授权的素材测试，检查译文、字幕时间和配音节奏。'],
 [/headless browser|无头浏览器/i,'web','让程序打开网页、读取页面或截图','在不同页面重复检查内容和保存截图，手工操作很花时间。','维护网站、做浏览器测试的人','只用自己的测试页，按作者说明生成一张截图，核对标题和页面布局。'],
 [/streams? your phone screen|control (?:your )?android|手机投屏|安卓投屏/i,'transfer','在另一台设备上查看或操作手机画面','演示手机操作时，听众很难看清小屏幕上的具体步骤。','需要展示手机操作的人','先查清屏幕数据发往哪里。只用没有私人信息的测试设备，不要授予不必要的远程操作权限。'],
 [/\bllm inference|inference (?:and serving )?engine|本地推理引擎/i,'llama','在本机或服务器上运行模型并提供推理服务','尝试在自己的硬件上运行大模型，需要核对显存、模型格式和速度。','想搭建本地模型服务的开发者','先对照作者列出的设备和内存要求，挑最小模型验证能否回答一句话。'],
 [/\b(?:multi[- ]agent|agent orchestration)\b|多智能体/i,'bot','把任务分给多个 AI 助手协作','需要把一项工作分成几个步骤，并反复在不同助手间传递结果。','尝试用 AI 分工完成项目的人','先让不同助手只为一个虚构活动列计划，比较分工和遗漏，不授权外部操作。'],
 [/\bfull[- ]?stack\b.{0,38}\b(?:starter|boilerplate|template|scaffold)\b|全栈.{0,5}(?:模板|脚手架)/i,'web','用现成的前后端模板搭建网站','想给网站接上后台和数据库，光是让页面和接口互相通信就要配置好几个项目。','准备做第一个全栈网站的人','跑通作者的本地示例，在页面里提交一条测试记录。刷新后检查记录是否保留，再去接口文档里找对应请求。'],
 [/\bawesome[- ]|curated (?:list|collection)|collection of resources|资源汇总|资源清单/i,'shelf','按主题查找资料和工具','同类教程分散，挨个搜索很难决定先看哪篇。','寻找学习资料或比较工具的人','从目录挑一个主题，点开两份资料，对比更新时间和适用版本。'],
 [/remove.{0,14}background|background remov|抠图|去除背景/i,'camera','把照片主体从背景中分离出来','制作头像或商品图时，手动描边容易漏掉头发和透明边缘。','制作头像、商品图或海报的人','选一张背景简单的物品照片，在深浅两种底色上检查边缘和透明区域。'],
 [/\b(?:photo|image) (?:edit|enhanc|retouch|upscal|restor)|super[- ]resolution|修图|图片编辑|照片修复|图像增强/i,'paint','编辑照片或改善画质','原图的细节和颜色不够理想，想先看调整效果再决定是否保留。','整理照片或制作配图的人','用一张副本测试作者展示的功能，放大对比文字和边缘，保留原件。'],
 [/\b(?:image|photo) (?:compress|optim|convert)|图片压缩|图像压缩|图片格式转换/i,'gallery','优化图片文件或转换格式','上传图片有大小或格式限制，逐张手工处理很慢。','发布网页、文章或整理相册的人','找一张练习图片，比较处理前后的文件大小、分辨率和文字清晰度。'],
 [/subtitl(?:es? (?:generat|translat|edit)|ing)|(?:generat\w*|translat\w*|edit\w*) .{0,14}subtitles?|字幕(?:翻译|生成|编辑)/i,'video','制作或处理视频字幕','整理字幕时，文字内容和画面时间很难逐句对齐。','给视频做字幕的创作者','用一段十秒短片测试，检查第一句和最后一句的时间点，并确认导出的字幕格式。'],
 [/\b(?:language|text|document|web page|machine|pdf) translat|\btranslator\b|机器翻译|文档翻译|网页翻译|翻译工具/i,'books','把文本或文档翻译成另一种语言','阅读外文资料时，逐段查词很慢，专业名词也容易译得不一致。','阅读外文文章、整理多语言资料的人','用一小段公开文字测试，对照原文检查数字、专有名词和段落。'],
 [/(?:pdf|document).{0,26}(?:to markdown|pars(?:e|ing)|extract)|(?:extract|parse|convert).{0,24}(?:pdf|documents?)|文档解析|提取文档/i,'pdf','从文档中提取可编辑的内容','整理长篇文档时，复制出来的表格和段落经常错位。','整理文档或为知识库准备资料的人','选一页带标题和表格的公开文档，对比输出中的列顺序、段落和数字。'],
 [/video (?:convert|transcod|compress|encod)|media converter|视频(?:转码|转换|压缩)/i,'video','转换视频格式或压缩体积','视频太大或格式不受支持，目标设备无法顺利播放。','要分享视频或在不同设备播放的人','选一段自制短片按示例转换，对比文件大小、清晰度和声音同步情况。'],
 [/disk (?:clean|usage|space)|duplicate file|disk analy|清理磁盘|磁盘空间|重复文件/i,'boxes','查找占用磁盘空间的文件','磁盘快满了，却很难看出哪些目录占用最多。','整理电脑存储的人','只在练习目录查看分析结果，核对文件大小和路径，先不要删除任何内容。'],
 [/file (?:manager|explorer)|文件管理器/i,'boxes','浏览和整理文件','文件分散在不同目录里，找东西要反复切换窗口。','经常整理文件夹的人','在练习目录放两份副本，按名称查找其中一份，核对文件位置。'],
 [/media server|media cent(?:er|re)|家庭影院|媒体服务器/i,'tv','把视频和音频整理成可浏览的媒体库','家里的视频分散在不同硬盘，每台设备都要单独拷贝。','想在多台设备播放自有媒体的人','只添加一个包含自制短片的练习目录，检查读取权限与播放情况。'],
 [/home automation|smart home|智能家居|家庭自动化/i,'home','管理家里的智能设备','每个品牌都要打开自己的应用，日常开关和检查设备很麻烦。','想在一个面板查看设备的人','先核对支持的型号，用一盏测试灯观察状态是否同步。'],
 [/code editor|source code editor|text editor|代码编辑器|文本编辑器/i,'editor','编写和修改代码或文本','修改一个项目时，找出一段文字在哪个文件里就要花不少时间。','写代码或经常编辑纯文本的人','打开一个练习文件，搜索一行文字并修改，保存后重新打开验证。'],
 [/web (?:browser )?automation|browser automation|end.to.end testing|automate.{0,12}browsers?|浏览器自动化|端到端测试/i,'web','自动重复网页操作并检查结果','每次改完网页都要重新点一遍表单，很容易漏掉步骤。','维护网站或学习自动化测试的人','使用自己的测试页面，先打开页面并检查标题，不连接真实账号。'],
 [/database (?:client|gui|management tool)|sql editor|数据库客户端|数据库管理工具/i,'data','查看和管理数据库中的数据','想查看表里的内容，手写查询容易弄错表名和字段。','开发应用或学习数据库的人','连接一个本地练习库，只读查看三条示例记录，核对列名与类型。'],
 [/speech[- ]to[- ]text|automatic speech recognition|speech recognition|audio transcri|语音识别|(?:录音|音频|语音)转成?文字|语音转写/i,'audio','把录音转成文字','整理访谈时，反复拖动进度条也找不准原话。','需要整理录音和字幕的人','用一段清楚的十秒录音，对照原声核对人名和数字。'],
 [/text[- ]to[- ]speech|speech synthesis|语音合成|文字转语音/i,'audio','把文字读出声','长文章想听着读，自己录音和剪辑很费时。','做旁白或辅助阅读的人','选一句带数字的短文，核对发音、停顿和支持的语言。'],
 [/ocr\b|optical character recognition|文字识别|图片转文字/i,'camera','识别图片里的文字','截图里的内容无法直接复制，照着敲容易输错。','常处理票据、扫描件的人','用一张无隐私的截图，核对识别结果里的日期与小数点。'],
 [/pdf.{0,18}(?:merg|split|edit|manipulat|toolkit|拆分|合并|编辑)|(?:merg\w*|split|edit\w*|合并|拆分|编辑).{0,8}pdf/i,'pdf','整理 PDF 文件和页面','需要调整文档页序或组合材料，截图重做会丢失细节。','经常整理合同和申请材料的人','按示例用三页练习文件测试支持的操作，核对页数和清晰度。'],
 [/markdown.{0,18}(?:pars|render|compil|to html)|(?:pars|render|compil)\w*.{0,12}markdown|解析\s*markdown/i,'notes','将 Markdown 文本解析成页面内容','一篇带标题和列表的文章，要显示在网页里，手写转换规则很容易漏掉格式。','开发博客、编辑器和文档站的人','找作者的最小示例，输入一行「# 我的标题」，检查输出是否识别了标题。'],
 [/file[- ]?(?:shar|transfer)|airdrop|send files|文件(?:传输|分享|互传|发送)|[互传]文件/i,'transfer','在设备间传文件','手机和电脑之间传原件，常要找数据线或借助聊天软件。','经常跨设备传资料的人','先用一张无隐私的照片测试，核对发送前后的文件大小。'],
 [/file sync|synchroni[sz].{0,15}files?|文件同步|同步文件/i,'sync','同步多台设备上的文件','同一份文档在两台设备上各改一遍，很难判断哪份最新。','在多台设备间切换工作的人','建一个测试文件夹，只同步一份练习文档，并查看删除操作会不会同步。'],
 [/photo.{0,20}(?:library|manag|backup)|相册|照片管理/i,'gallery','管理和查找照片','照片散在不同设备里，很难找到某一天的原图。','需要整理照片的人','只导入几张测试照片，核对时间、排序和原图能否导出。'],
 [/image generation|text[- ]to[- ]image|stable diffusion|AI (?:art|image) generat|文生图|图像生成/i,'paint','用模型生成图片','想比较多种视觉方案，每种都从头绘制耗时很长。','探索设计方向的创作者','按官方示例只改一个颜色词，比较结果并核对模型许可和硬件要求。'],
 [/screen (?:record|captur)|屏幕录制|录屏/i,'video','录制或截取屏幕内容','要重现一段操作，光靠文字很难解释点击顺序。','需要演示流程和记录问题的人','用不含私人消息的窗口试一次，检查输出范围和画质。'],
 [/video edit|non[- ]linear edit|视频剪辑/i,'video','剪辑视频素材','原始视频有长段停顿，需要裁掉后再分享。','视频创作者','导入一段自己的短片，测试裁剪并核对导出文件。'],
 [/flashcards?|spaced repetition|间隔重复|记忆卡片/i,'flash','安排卡片复习','每天从头复习，熟悉和陌生的知识花了同样的时间。','在备考或背单词的人','先建三张卡，答完后检查下次复习时间。'],
 [/workflow automation|automate.{0,15}workflows?|工作流自动化|自动化工作流/i,'flow','把重复的操作串成自动流程','每次收到新记录，都要在几个工具之间复制字段。','有固定重复任务的人','用一条虚构数据跑最短流程，检查中间结果，测试阶段先不接入真实账号。'],
 [/retrieval[- ]augmented|\brag\b.{0,30}(?:knowledge|llm|chat|retriev)|knowledge base.{0,15}(chat|question)|知识库问答/i,'bot','检索资料来辅助回答问题','手册太长，每次回答问题都要来回翻页找依据。','希望快速查找资料的团队','用一页公开说明提问，对照原文检查答案和引用位置。'],
 [/ai[- ]agents?|agentic (?:ai|framework|assistant)|personal ai assistant|AI 助手|智能体/i,'bot','让 AI 协助完成多步任务','同一件事需要把上下文反复传给多个工具。','想尝试自动处理多步任务的人','先让助手列一份计划，核对步骤后再决定是否授予工具权限。'],
 [/chat[- ]?bot|chatgpt|llm[- ]?chat|chat (?:interface|ui)|聊天机器人|聊天助手|对话界面/i,'chat','搭建聊天助手或对话界面','想让用户直接提问，却要自己做输入框、消息展示和模型连接。','想用聊天方式提供服务的人','用公开问题试一次多轮对话，确认需不需要外部账号、模型或付费接口。'],
 [/large language models?|\bllms?\b|generative ai|大语言模型|大模型/i,'llama','使用或开发大语言模型应用','从准备模型到得到第一条回答，可能要组合很多工具。','想尝试语言模型的开发者','对照最小示例检查是本地推理还是远程调用，先输入不含隐私的一句话。'],
 [/machine learning|deep learning|neural network|机器学习|深度学习/i,'cards','训练或使用机器学习模型','处理数据、训练模型和比较效果时，重复搭建实验很费时间。','学习机器学习或做实验的人','先复现作者的小样本示例，对照输出，核实数据集和显卡要求。'],
 [/\b(?:to-do|todos?|todoist)\b|\bto do (?:list|app)\b|task (?:management|tracker)|待办|任务管理/i,'plan','管理待办事项和进度','任务散落在聊天和便签里，容易忘掉还没做的事。','需要跟踪多项任务的人','建两条测试任务，完成其中一条，重新打开检查状态。'],
 [/note[- ]?taking|notes? app|笔记应用|笔记软件/i,'notes','记录和整理笔记','资料存在多个文件夹，想用时记不清放在哪儿。','学习和工作时常做记录的人','写一段带关键词的笔记，关闭后再搜索，并检查如何导出。'],
 [/password manager|密码管理器/i,'boxes','集中管理登录信息','不同网站使用不同密码时，很难一一记住。','需要管理多个账号的人','只用虚构账号了解保存和恢复流程，先确认项目维护和安全审计情况。'],
 [/e-?commerce|online shop|电商|商城/i,'boxes','搭建商店和商品页面','准备展示和销售商品，要反复搭建目录、详情等基础页面。','需要商品展示和管理功能的团队','添加一个虚构商品，在测试环境检查展示效果，不接入真实支付。'],
 [/weather (app|forecast|dashboard)|天气预报/i,'home','查看天气和预报','出行前要了解目标城市天气，逐条查原始数据很麻烦。','做出行工具或查天气的人','选一个城市，核对温度单位、数据来源和更新时间。'],
 [/web scrap|web crawl|web[- ]?crawler|网页采集|爬虫/i,'web','提取网页中的公开信息','手工把一批网页中的相同字段抄到表格里容易漏项。','整理有权使用的网页资料的人','只用自己的测试页面提取一个标题，核对结果和访问规则。'],
 [/whiteboard|diagramming|flowchart|白板|流程图/i,'draw','用图形展示思路和流程','步骤和分支太多，读一段文字很难搞清先后顺序。','需要讲解流程的人','照着示例画两个步骤和一条连线，检查修改与导出方式。'],
 [/game engine|游戏引擎/i,'game','搭建游戏场景与交互','想做一个小关卡，光是画面和按键处理就要写很多基础代码。','学习游戏开发的人','打开官方示例，试着只改一个角色的移动速度再运行。'],
 [/uptime|monitoring|observability|服务监控|可用性监测/i,'watch','监测服务的运行状态','网站慢了或停了，常要等别人反馈才能发现。','维护应用和服务器的人','按文档接入自己的测试服务，核对检查周期和异常如何显示。'],
 [/data visuali[sz]ation|\bcharts?\b|数据可视化|图表库/i,'data','用图表展示数据','一长列数字很难看出增长、下降和异常值。','做数据分析或报表的人','给示例传入三条数据，只改一个数值，观察图表和刻度。'],
 [/http client|http requests?|http library|http 客户端/i,'api','在程序中请求网络数据','应用需要读取其他服务的数据，自己拼请求、处理响应比较繁琐。','要从接口读取数据的开发者','找 GET 示例，向公开测试接口读取一条数据，检查状态码和返回内容。'],
 [/\b(?:starter|boilerplate|scaffold|(?:project|website|app|application|framework) template|template for)\b|脚手架|项目模板/i,'boxes','用现成模板开始一个项目','每次新建项目，都要从头组织目录和配置工具。','要快速开始一个新项目的人','在独立目录试用模板，找到默认页面或示例，改一行文字检查结果。'],
 [/web framework|backend framework|api framework|后端框架|web 框架/i,'api','搭建网站或后端接口','一个页面需要从服务器读数据，处理网址和返回结果要写很多重复代码。','学习网站后端或接口开发的人','找到最小示例，换一个返回值，再访问同一个地址验证。'],
 [/user interface|ui library|component library|ui components|组件库/i,'web','为应用复用界面组件','按钮和表格在多个页面重复出现，逐页修改容易漏改。','制作网站或应用界面的人','挑一个简单组件，只改显示文字或颜色，检查变化。'],
 [/static site generator|\bblog\b|博客|静态网站生成/i,'web','制作博客或内容网站','每写一篇文章就要重做页面和导航，更新起来很慢。','想持续发表内容的人','找示例文章，修改标题后预览，检查列表和详情是否更新。'],
 [/\bmarkdown\b|markdown编辑器/i,'notes','处理 Markdown 格式的文档','希望用简单文本保留标题、列表等格式，并在其他地方复用。','经常写文档的人','用带标题和列表的短文试一次，核对输入和输出格式。'],
 [/authenticat(?:ion|e users)|身份验证/i,'boxes','处理登录和身份验证','应用要区分谁能访问哪些内容，登录流程容易遗漏环节。','需要账号功能的开发者','只用测试账号跟随官方示例，确认登录、退出和错误提示。'],
 [/tutorial|for beginners|\bcourse\b|教程|入门课程/i,'books','跟着教程和示例练习','知道想学什么，却不知道第一步该做哪个练习。','希望从例子开始学的人','按目录复现一个示例，换一个输入，检验自己能否解释变化。']
];
function purpose(md){
  const clues=[];
  // Ignore fenced code, badges and unrelated setup instructions.
  let relevant=false;
  for(const row of (md||'').slice(0,32000).replace(/```[\s\S]*?```/g,'').split(/\r?\n/)){
    if(/^#{1,4}\s/.test(row)){
      relevant=/^#+\s*(?:[^a-zA-Z0-9\u4e00-\u9fff]*)(why\b|motivation|about\b|overview|features?\b|use cases?|what (?:is|does)|problem\b|简介|功能|解决|背景|为什么|应用场景|项目介绍)/i.test(row);
      if(!relevant)continue;
    }
    if(!relevant||/^\s*(?:!|<|\[!|\||\[[^\]]*\]:)/.test(row))continue;
    const line=row.replace(/\[([^\]]+)\]\([^)]*\)/g,'$1').replace(/^[\s#>*+-]+/,'').replace(/[\*`]/g,'').trim();
    if(line.length>5&&!/^(?:overview|motivation|features?|use cases?|about|what is|why)[?？:： ]*$/i.test(line))clues.push(line.slice(0,230));
    if(clues.length===10)break;
  }
  return clues;
}
function interpret(d){
  const note=GG.feature(d.repo);
  if(note)return {...note,source:'GitGuide 精选解读'};
  const brief=GG.brief?.(d.repo);
  if(brief)return {...brief,quote:d.description};
  const title=/^#\s+([^\n\r]{4,130})$/m.exec((d.readmeText||'').slice(0,2500).replace(/```[\s\S]*?(?:```|$)/g,'').replace(/<!--[\s\S]*?-->/g,''))?.[1];
  const sources=[[d.descriptionSource||'项目简介',d.description],['README 开头',d.intro],['README 标题',title],...purpose(d.readmeText).map(t=>['README',t]),['项目标签',d.topics?.join(' ')],['仓库名',d.repo.split('/')[1]]];
  for(const [source,quote] of sources){
    if(!quote)continue;
    const searchable=source==='仓库名'||source==='项目标签'?quote.replace(/[-_]/g,' '):quote;
    const found=subjects.find(([re])=>re.test(searchable));
    if(!found)continue;
    const [regex,art,solution,problem,people,trial]=found;
    const match=regex.exec(searchable);
    // Include the rest of a word when the rule matches its stem.
    const endOfMatch=match.index+match[0].length;
    const keyword=quote.slice(match.index,endOfMatch)+(/^[a-z]*/i.exec(quote.slice(endOfMatch))[0]);
    const start=Math.max(0,match.index-68),end=match.index+Math.max(keyword.length,115);
    return {art,source,keyword,quote:(start?'…':'')+quote.slice(start,end)+(quote.length>end?'…':''),solution,problem,people,trial,
      headline:solution,limit:'试用前请核对作者示例里的输入格式、版本要求和费用。'};
  }
  const lead=purpose(d.readmeText)[0]||d.description||d.intro;
  return {unknown:true,art:({lib:'boxes',reading:'books',python:'editor',static:'web',compose:'data',node:'web'})[d.kind]||'magic',
   source:'用途待确认',quote:lead,headline:lead||d.repo.split('/')[1],problem:'现有说明不足以确定这个项目解决的具体问题。',
   solution:'先在作者的说明里找使用场景或演示，看看输入什么、能得到什么。',trial:'找一个和你的需求接近的例子，先核对输入格式和预期结果，再决定是否需要安装。',
   limit:'仓库语言和部署文件只能说明它是怎么做的。'};
}
GG.interpret=interpret;
})();
