// Local Chinese search. Exact project names take priority over use cases.
(() => {
'use strict';
const compact=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[\s，、。？！,.!？?+_「」“”\-]/g,'');
// The offline index builder and the "more on GitHub" button use the same public queries.
// More specific requests precede broader ones (subtitle translation before subtitles).
const tasks=[
 [/(?:iphone|ipad|ios|苹果手机).*(?:录屏|录.*屏幕|屏幕.*录)|录屏.*(?:iphone|ipad|ios|苹果手机)/,'iPhone 录屏','ios screen recorder'],
 [/字幕.*翻译|翻译.*字幕|视频翻译|外语视频.*中文/,'字幕翻译','subtitle translation'],
 [/字幕|配字幕|听写.*视频|autosubtitle/,'生成字幕','whisper subtitle',['Whisper']],
 [/(?:安卓|android|手机).*(?:录屏|录.*屏幕|屏幕.*录)|录屏.*(?:安卓|android|手机)/,'手机录屏','android screen recorder'],
 [/录屏|录制?屏幕|屏幕.*录|录.*(?:网课|电脑画面|游戏画面|操作过程|桌面|屏|课)|开直播|直播推流|screenrecord/,'屏幕录制','topic:screen-recorder',['OBS Studio']],
 [/剪(?:辑|掉|切|个|一段)?.{0,8}(?:视频|片子|短片|影片|vlog)|视频.*(?:剪|拼接|合并|裁切|加特效|转场|剪掉)|剪映|剪片|^剪辑|videoedit/,'视频剪辑','topic:video-editor',['Kdenlive']],
 [/(?:备份|管理|整理|分类).*(?:相册|照片|相片)|(?:照片|相册|相片).*(?:备份|管理|整理|分类)|相册/,'相册管理','topic:photo-management',['Immich']],
 [/同步.*(?:目录|文件夹|文件)|(?:文件夹|目录|文件).*同步|filesync/,'文件同步','topic:file-sync',['Syncthing']],
 [/互传|隔空投送|airdrop|filetransfer|传输文件|传(?:个|大)?文件|(?:传|发|拷|发送|分享|搬|导入|导出).{0,8}(?:图片|照片|相片|视频|电脑|手机|平板|安卓|苹果|ipad|iphone|mac|原图)|(?:手机|相片|照片|图片|文件|原图|视频|电脑).*(?:传输|发送|传给|传到|传电脑|到电脑|发到|传至|拷到|导到|互发|搬到|传手机)/,'文件传输','topic:file-transfer',['LocalSend']],
 [/转写|转录|语音识别|会议纪要|会议记录|听写|speechtotext|(?:语音|音频|声音|录音|视频|会议|说话|讲话).*(?:文字|文本|打字|文稿|笔记|逐字稿|变成字|转成?字)/,'语音转文字','topic:speech-to-text',['Whisper']],
 [/配音|语音合成|(?:文字|文本|文稿|文章).*(?:声音|语音|音频|念出来|读出来)|朗读|texttospeech|^tts$/,'文字转语音','topic:text-to-speech'],
 [/抠图|扣图|(?:去掉?|去除|移除|清除|换掉?|删除|消除).{0,8}背景|背景.*(?:透明|去掉|去除|删除)|证件照|去背|backgroundremov/,'去除图片背景','topic:background-removal'],
 [/翻译|译成|译为|翻成中文|英译中|中译英|translator/,'翻译工具','topic:translator'],
 [/识别.*(?:字|票据)|提取.*(?:文字|文本)|(?:提取|复制|读出).*(?:图|照片).*字|(?:图|扫描件|照片|截图|票据).*(?:转.*字|识字|文字|提取.*字|字.*(?:提取|复制|识别|取出|导出)|识别)|ocr/,'图片识字','topic:ocr'],
 [/(?:图|照片|相片).*(?:压缩|变小|缩小|瘦身)|(?:压缩|缩小).*(?:图|照片|相片)|imagecompress/,'图片压缩','topic:image-compression'],
 [/修复.*(?:图|老照片|相片)|(?:图|照片).*(?:清晰|放大|高清|修复|去噪)|超分辨率/,'图片放大与修复','topic:super-resolution'],
 [/文生图|生图|ai.*(?:画|图片)|文字.*画|生成.*(?:图片|图像)|图像生成|stable.?diffusion|texttoimage/,'生成图片','topic:text-to-image',['ComfyUI']],
 [/修图|修照片|图片编辑|编辑图片|美化照片|照片编辑|图像处理|imageeditor/,'图片编辑','topic:image-editor'],
 [/截屏|截图|长截屏|screenshot/,'屏幕截图','topic:screenshot'],
 [/画画|手绘插画|插画|数位板|绘画|画漫画/,'绘画','topic:drawing',['Krita']],
 [/视频.*(?:转换|转码|压缩|转格式|转mp4)|(?:压缩|转码|转换).*视频|videoconvert/,'视频格式转换','topic:video-converter'],
 [/投屏|屏幕镜像|屏幕共享|手机画面.*电脑/,'屏幕投射','topic:screen-mirroring'],
 [/音频剪辑|剪.*(?:音频|音乐|录音)|音频编辑|剪歌|裁剪音频/,'音频剪辑','topic:audio-editor'],
 [/音乐播放器|听歌|听音乐|音乐播放/,'音乐播放','topic:music-player'],
 [/视频播放器|播放视频|本地视频播放|看视频|看电影|影音播放|videoplayer/,'视频播放','topic:video-player'],
 [/简历|求职履历|resumebuilder/,'制作简历','topic:resume-builder'],
 [/降噪|去噪音|消除噪音|去除杂音|消除杂音/,'声音降噪','topic:noise-reduction'],
 [/书签|网址收藏|收藏网页|收藏夹|bookmarkmanager/,'书签管理','topic:bookmark-manager'],
 [/日历|日程表|日程安排|行程安排|日程提醒/,'日历提醒','topic:calendar'],
 [/可视化|生成图表|画图表|统计图|做图表/,'数据可视化','topic:data-visualization'],
 [/pdf.*(?:合|拆|压缩|提取|旋转|排序|分割|删页|编辑)|(?:合并|拼接|拆|分割|压缩|提取|旋转|编辑).*pdf|^pdf$/,'PDF 整理','pdf merge split',['Stirling PDF']],
 [/思维导图|脑图|思维脑图|mindmap/,'思维导图','topic:mindmap',['Excalidraw','draw.io']],
 [/架构图|组织图|关系图|拓扑图|流程图|时序图|flowchart/,'流程图','topic:flowchart',['draw.io','Excalidraw','Mermaid']],
 [/在线画图|手绘草图|白板|在线绘图|whiteboard/,'在线白板','topic:whiteboard',['Excalidraw','tldraw','draw.io']],
 [/记账|记帐|账本|帐本|收支|预算管理|开销|家庭财务/,'日常记账','topic:expense-tracker'],
 [/笔记|记事本|日记|notetaking|印象笔记/,'记录笔记','topic:note-taking',['Joplin','AppFlowy']],
 [/待办|代办事项|任务管理|任务清单|日程管理|todo/,'待办清单','topic:todo-list',['AppFlowy']],
 [/番茄钟|番茄工作法|专注计时|pomodoro/,'专注计时','topic:pomodoro'],
 [/剪贴板|剪切板|复制历史|clipboard/,'剪贴板管理','topic:clipboard-manager'],
 [/批量.*(?:改名|重命名|文件名)|文件.*改名|文件.*重命名/,'文件改名','batch rename',['PowerToys']],
 [/网盘|私有云|云盘|云存储/,'个人网盘','topic:cloud-storage'],
 [/背.*(?:单词|英语)|闪卡|记单词|复习卡|背词|flashcard/,'闪卡复习','topic:flashcards',['Anki']],
 [/电子书|epub|书库|kindle/,'电子书','topic:ebook-reader',['Calibre']],
 [/离线.*(?:模型|ai|聊天)|本地.*(?:模型|ai|聊天|大语言)|(?:模型|ai).*本地|localllm/,'本地大模型','topic:local-llm',['Ollama','Open WebUI']],
 [/工作流|流程自动化|自动化办公|workflowautomation/,'工作流自动化','topic:workflow-automation',['n8n','Dify']],
 [/知识库|文档问答|^rag$/,'知识库问答','topic:rag',['Dify']],
 [/聊天机器人|对话助手|chatbot/,'聊天机器人','topic:chatbot',['Dify','Open WebUI']],
 [/零基础.*编程|(?:入门|学).*(?:编程|做网页|写网页|写代码)|编程入门/,'学习编程','topic:learn-programming',['freeCodeCamp','Hello 算法']],
 [/算法|数据结构/,'算法学习','topic:algorithms',['Hello 算法']],
 [/游戏开发|做.*游戏|开发.*游戏|游戏引擎/,'游戏开发','topic:game-engine',['Godot']],
 [/智能家居|家庭自动化/,'智能家居','topic:home-automation',['Home Assistant']],
 [/自建.*(?:影院|影视)|家庭影院|家庭影音|媒体库|媒体服务器/,'家庭影音','topic:media-server',['Jellyfin']],
 [/表单|多维表格|报名表|填表/,'制作表单','topic:form-builder',['NocoDB']],
 [/个人博客|写博客|建博客|博客系统/,'博客建站','topic:blog'],
 [/密码管理|管理密码|密码本/,'密码管理','topic:password-manager'],
 [/远程桌面|远程协助|远程控制电脑/,'远程桌面','topic:remote-desktop'],
 [/天气预报|查看天气/,'天气预报','topic:weather-app'],
 [/^(苹果手机|安卓手机|iphone|安卓|ipad|手机应用|手机软件)$/,'手机工具','',['LocalSend','Joplin','AppFlowy']]
];
const formats={jpg:'jpg',jpeg:'jpg',图片:'image',照片:'image',相片:'image',图像:'image',视频:'video',音频:'audio',
  pdf:'pdf',word:'word',docx:'word',excel:'excel',ppt:'ppt',markdown:'markdown',md:'markdown',png:'png',gif:'gif',
  网页:'html',html:'html',mp4:'mp4',mp3:'mp3',webp:'webp',heic:'heic',epub:'epub',svg:'svg',csv:'csv',json:'json'};
const convertPattern=new RegExp('('+Object.keys(formats).join('|')+')(?:文件|文档|格式)?(?:转(?:换)?(?:为|成)?|变成|导出为|to)('+Object.keys(formats).join('|')+')');
const learnPattern=/(?:学(?:习)?|入门|教程|基础|零基础).{0,5}(python|javascript|typescript|java|rust|golang|html|css|sql|react|vue|kotlin|swift)|^(python|javascript|typescript|java|rust|golang|html|css|sql|react|vue|kotlin|swift).{0,5}(?:入门|学习|教程|基础)/;
GG.searchTopics=[...tasks.filter(row=>row[2]).map(row=>row[2]),'topic:learn-python','topic:image-to-pdf','topic:pdf-to-word','topic:pdf-to-markdown','topic:pdf-to-image','topic:video-to-gif'];
// Shared links contain a fixed public topic only, never what someone typed.
const examples={
 'topic:file-transfer':'我想把手机里的照片传到电脑上',
 'topic:screen-recorder':'免费录屏',
 'topic:video-editor':'我想剪视频',
 'whisper subtitle':'把视频里的声音转成字幕'
};
const slug=term=>term.replace(/^topic:/,'').replaceAll(' ','-');
const shared=new Map(tasks.filter(row=>row[2]).map(([,label,term])=>[slug(term),examples[term]||label]));
GG.topicExample=id=>shared.get(id);
GG.topicLink=query=>{
 const {topic}=plan(query);
 const id=slug(topic);
 return shared.has(id)&&plan(shared.get(id)).topic===topic?'#search/'+id:'';
};
const guides=[
 [/下载|安装包|压缩包|解压|源代码|源码|releases|assets|apk|dmg|exe|打不开软件/, 'download','分清安装包和源码，按设备选文件'],
 [/注册|登录|账号|怎么收藏|怎么加星|star|通知/, 'account','哪些操作需要账号？怎么收藏？'],
 [/报错|打不开|失败|错误|404|error/, 'issue','读懂报错，排查常见问题'],
 [/做网页|写网页|制作网页|写个网页|搭.*网站/, 'run','做出第一个网页'],
 [/github|入门|新手|小白|仓库地址|readme|看不懂/, 'link','认识 GitHub，找到项目链接']
];
function guide(query){
 const match=guides.find(([re])=>re.test(compact(query)));
 return match&&{id:match[1],title:match[2]};
}
// A project may be in several topics, or already have a richer note in the daily edition.
const directory=new Map();
for(const [term,group] of Object.entries(globalThis.projectIndex||{})){
 for(const row of group.items){
   const key=row.repo.toLowerCase(),old=directory.get(key);
   const matches=old?.matches||new Set();
   matches.add(term);
   if(!old||old.asof<group.asof)directory.set(key,{...row,asof:group.asof,matches,indexed:true});
 }
}
const platformPatterns=[
 ['安卓',/android|安卓/i],['iPhone',/\bios\b|\biphone\b|苹果手机/i],
 ['Windows',/\bwindows\b|\bwin(?:32|64|10|11)\b|视窗/i],['Mac',/\bmac(?:os|book)?\b|os x|苹果电脑/i],
 ['Linux',/linux|ubuntu/i],['浏览器',/\bbrowser\b|web app\b|web based|chrome extension|网页版|浏览器/i]
];
function sources(item){
 return [item.original||item.description,item.tags,...(item.topics||[])].filter(Boolean).join(' ').replace(/[-_]/g,' ');
}
function platforms(text){
 return platformPatterns.filter(([,r])=>r.test(text)).map(([label])=>label);
}
function keywords(query){
 const phrase=query.normalize('NFKC').trim();
 if(!/[\u4e00-\u9fff]/.test(phrase))return phrase;
 const core=phrase.replace(/^(?:(?:请问|麻烦|我想要?|推荐|帮我|给我|有没有|哪里有|想要?|怎么|怎样|如何|能不能|能|可以|找|一款|一个|个|能用来|用来|免费|开源|的)\s*)+/,'')
   .replace(/(?:的|软件|工具|项目|程序|应用|吗|呢|啊|吧|呀|[。!?！？])+$/,'').trim();
 return core.length>=2?core:phrase;
}
// A topic can be a minor feature. Give more weight to what the author says the tool does.
const purpose={
 'topic:file-transfer':/send files|share files|file (?:sharing|transfer)|transfer files|文件传输|手机电脑|快传|互传|phone link|文件分享/i,
 'topic:screen-recorder':/screen ?record|record (?:any |your |the )?(?:area|screen)|capture screen|screencast|录屏|录制屏幕|屏幕录制/i,
 'topic:video-editor':/video (?:editor|edit|cutt|trimm)|edit vide|video\/audio edit|剪辑|视频编辑器|capcut alternative/i,
 'whisper subtitle':/(?:音频|视频).{0,8}(?:转|生成)字幕|字幕生成|generat.{0,24}(?:subtitle|transcript)|subtitle (?:generat|using whisper)|transcrib.{0,22}subtitle|生成字幕文件/i,
 'topic:expense-tracker':/expense tracker|personal finance|记账|收支/i,
 'topic:ocr':/ocr (?:software|app)|离线ocr|文字识别|图片取字/i,
 'topic:background-removal':/remove.{0,25}background|background remov|去除背景|抠图/i
};
// Short distinctions for tools whose one-line description or English title is hard to compare.
// These do not create search hits. A repository still needs matching metadata.
const highlights={
 'ganeshrvel/openmtp':'用 Mac 读取安卓手机里的文件，适合用数据线传照片。',
 'spieglt/flyingcarpet':'用 Wi-Fi 直接在手机和电脑之间传文件，支持安卓和 iPhone。',
 'neighbor-z/swiftmtp':'用 Mac 浏览和传输安卓设备里的文件。',
 'capsoftware/cap':'录制屏幕并分享演示视频，适合给别人讲解操作步骤。',
 'mg-chao/snow-shot':'在 Windows 或 Mac 上录屏、滚动截图和标注。',
 'kartiklabhshetwar/better-shot':'在 Mac 上截图、录屏，再编辑录好的视频。',
 'x007xyz/flycut':'在网页里剪视频，操作界面参考了剪映。',
 'wassgha/rescript':'在浏览器里对照转写的文字，剪辑对应的音频和视频。',
 'mayeaux/generate-subtitles':'通过图形界面，用 Whisper 给音频和视频生成文字稿和字幕。',
 'shrimqy/sefirah':'连接安卓手机和 Windows 电脑，还能同步剪贴板。',
 'shrimqy/sefirah-android':'Sefirah 的安卓端，配合电脑端在设备间传文件。',
 'tonyantony300/dashbeam':'在附近设备间或跨网络分享文件，支持断点续传。',
 'denislupookov/altersend':'两台设备不在同一个 Wi-Fi 下，也能通过网络直接传文件。',
 'blenderskool/blaze':'用浏览器在设备之间分享文件。',
 'nearthink/b0pass':'手机和电脑在同一个局域网里互传大文件。',
 'abdularis/lan-share':'在同一个局域网里传文件，适合几台电脑之间互传。',
 'whoozle/android-file-transfer-linux':'从 Linux 或 Mac 访问安卓设备上的文件。',
 'sharex/sharex':'框选屏幕的一块区域，截图、标注或录成 GIF。',
 'wulkano/kap':'在 Mac 上录制屏幕，适合做简短的操作演示。',
 'alyssaxuu/screenity':'用 Chrome 浏览器扩展录屏，边讲边标注。',
 'getopenscreen/openscreen':'录制产品演示，作者说明导出不加水印。',
 'seadve/kooha':'在 Linux 桌面录屏，支持 Wayland。',
 'xushengfeng/esearch':'把录屏、滚动截图、图片识字和翻译放在一个工具里。',
 'lakshminarayanan2003/image-to-pdf':'用浏览器把图片合成 PDF，作者说明无需上传原图。',
 'lakshminarayanan2003/pdf-to-image':'在浏览器里把 PDF 的每一页导出为图片。',
 'mayswind/ezbookkeeping':'自己搭建个人账本，记录日常收入和支出。',
 'hiroi-sora/umi-ocr':'离线提取截图里的文字，也能批量识别图片和 PDF。',
 'mathewsachin/captura':'录制屏幕和声音，还能显示鼠标点击和按键。',
 'mltframework/shotcut':'在电脑上剪多段视频，调整画面和声音。',
 'mifi/lossless-cut':'快速剪掉片头片尾，支持无损裁剪音视频。',
 'olive-editor/olive':'在时间线上重新排列视频片段，做非线性剪辑。',
 'ozmartian/vidcutter':'只想切开、拼接几段视频，可以先看这个。',
 'walterlow/freecut':'在浏览器里剪视频，适合先试网页编辑器。',
 'buxuku/smartsub':'桌面应用，可离线识别语音、批量生成字幕，再翻译或压进画面。',
 'jhj0517/whisper-webui':'给 Whisper 配上网页操作界面，选文件生成字幕。',
 'm1guelpf/auto-subtitle':'自动识别视频里的讲话声，把生成的字幕叠到画面上。',
 'yaofanguk/video-subtitle-generator':'在本机把音频或视频转成可单独编辑的 SRT 字幕文件。',
 'buxuku/videosubtitlegenerator':'批量给本地视频生成字幕文件，也能翻译成其他语言。',
 'dmtrkovalenko/subtitler':'用浏览器在设备上把录音转成文字，并把字幕加进视频。'
};
function details(item){
 const intro=highlights[item.repo.toLowerCase()];
 const src=sources(item);
 const devices=platforms(src);
 const type=item.curated?item.mode:
   /\b(?:cli|command line)\b|命令行/i.test(src)?'命令行':
   /chrome extension|browser extension|浏览器扩展/i.test(src)?'浏览器扩展':
   /\b(?:library|sdk|framework|component)\b|开发库/i.test(src)?'开发组件':
   /desktop app|桌面(?:版|应用|工具)/i.test(src)?'桌面应用':
   /web app|web ui|webui|in your browser|网页(?:版|工具|应用)/i.test(src)?'网页界面':
   /self hosted|自托管/i.test(src)?'需要自建':'';
 const raw=item.original||item.description||'';
 const title=intro||(item.curated||item.brief?item.headline:/[\u4e00-\u9fff]{4}/.test(raw)?raw:!item.unknown&&item.headline||raw||item.repo);
 const excerpt=intro||title===raw||item.curated?'':raw;
 const labels=[type,...devices].filter(Boolean).slice(0,4);
 if(!labels.length&&item.language)labels.push('主要语言 '+item.language);
 return {title,excerpt,labels,intro};
}
function plan(query){
 const q=compact(query),core=keywords(query);
 const lesson=learnPattern.exec(q),conversion=convertPattern.exec(q);
 const language=lesson&&(lesson[1]||lesson[2]);
 const task=conversion?[null,conversion[1].toUpperCase()+' 转 '+conversion[2].toUpperCase(),'topic:'+formats[conversion[1]]+'-to-'+formats[conversion[2]]]:
   language?[null,language+' 入门',language==='python'?'topic:learn-python':language+' tutorial']:
   tasks.find(([re,label,term])=>re.test(q)||q===compact(label)||(term&&q===compact(term.replace(/^topic:/,''))));
 const term=task?.[2]||core;
 return {label:task?.[1]||'',term,core,language,target:task?.[3]||[],topic:task?.[2]||'',
   devices:platforms(query.replace(/([a-z0-9]+|手机)/ig,' $1 ')),
   // A mapped search only uses a fixed term. Guard against accidentally forwarding secrets in free text.
   canSend:term.length<=150&&!/(?:https?:\/\/|@|[?&](?:token|key)=|(?:github_pat_|gh[pousr]_|sk-)[a-z\d_-]{10,}|[a-z\d_-]{42,}|(?:密码|密钥|token|password|secret)\s*[=:：])/i.test(term)};
}
function find(items,query,{fromGitHub=false}={}){
 if(!query)return items;
 const q=compact(query);
 if(!q)return [];
 const {topic,target,core,devices,language}=plan(query);
 if(fromGitHub&&!topic)return items;
 const online=/^(?:我想|有没有|找)?(?:免安装|不用安装|无需安装|在线使用|打开即用|网页直接用|在线)(?:的)?(?:工具|软件|项目)?$/.test(q);
 const install=/^(?:我只想|我想|找)?(?:下载软件|有安装包|装好就用|下载应用)$/.test(q);
 const terms=query.trim().split(/\s+/).map(compact).filter(Boolean);
 const short=compact(core),tag=topic.replace(/^topic:/,'');
 const tutorial=language&&new RegExp('\\b'+language+'\\b','i');
 const conversion=tag.includes('-to-')&&new RegExp('\\b'+tag.split('-to-').join('s? (?:in)?to ')+'s?\\b','i');
 function score(item){
   const name=compact(item.name||item.repo.split('/')[1]),repo=compact(item.repo);
   if(name===q||repo===q)return 200;
   const rank=item.curated?target.indexOf(item.name):-1;
   if(rank>=0)return 160-rank;
   if(online||install)return item.mode===(online?'打开即用':'装好就用')?100:0;
   const topics=item.topics||[],match=directory.get(item.repo.toLowerCase());
   const src=sources(item);
   const indexed=fromGitHub||topic&&match?.matches.has(topic);
   const description=item.original||item.description||'';
   const primary=purpose[topic]?.test(description)||conversion&&conversion.test(description);
   if(tutorial&&tutorial.test(src+' '+item.repo)&&/\b(?:tutorials?|course|beginner|beginners|exercises?|lessons?)\b|教程|入门|零基础|学习/i.test(src))return indexed?120:96;
   if(topic&&(indexed||topics.includes(tag)||primary||tag.length>3&&compact(description).includes(compact(tag)))){
     if(topic==='topic:file-transfer'){
       if(!primary&&/remote[- ](?:control|desktop|management)|downloader|file search|monitoring|shell access/i.test(src))return 0;
       if(/手机|照片|安卓|iphone|平板/i.test(query)&&/\bps[345]\b|playstation|xbox|game console|游戏主机|software for .{0,24}terminals|between terminals/i.test(src))return 0;
       if(/无线|不用数据线|不接线|无需数据线/.test(query)&&/\bmtp\b|usb cable|数据线/i.test(src))return 0;
     }
     if(topic==='whisper subtitle'&&!primary&&(!indexed||/subtitles? (?:renam|edit)|改名|remote control/i.test(src)))return 0;
     const supported=platforms(src);
     const app=/\b(?:desktop app|gui|web ui|webui|in your browser|cross platform|electron)\b|客户端|桌面|网页版|图形界面/i.test(src);
     const library=/\b(?:library|sdk|component|framework|api wrapper|cli|command line|plugin|mcp|agent skills|claude code)\b|开发库|命令行/i.test(src);
     const deviceBonus=devices.filter(d=>supported.includes(d)).length;
     const cross=topic==='topic:file-transfer'&&/手机|安卓|iphone|平板/i.test(query)&&
       (/手机电脑/.test(src)||supported.some(d=>['安卓','iPhone'].includes(d))&&supported.some(d=>['Mac','Windows','Linux'].includes(d)));
     return 100+(indexed?5:0)+(primary?10:0)+Math.min(30,deviceBonus*18)+(cross?8:0)+(app?3:0)-(library?12:0);
   }
   const tags=compact(item.tags),title=compact(item.headline);
   const text=[name,repo,tags,title,compact(src),compact(item.language)];
   if(item.curated)text.push(...[item.group,item.mode,item.problem,item.flow,item.solution,item.people].map(compact));
   if(terms.every(t=>text.some(s=>s.includes(t)))){
     return (name.includes(q)?95:tags.includes(q)?85:title.includes(q)?70:50)+(item.curated?4:0);
   }
   if(short!==q&&short.length>=2&&text.some(t=>t.includes(short)))return name===short?97:30;
   return 0;
 }
 return items.map(item=>({item,score:score(item)})).filter(row=>row.score>0)
    .sort((a,b)=>b.score-a.score||(b.item.stars||0)-(a.item.stars||0)).map(row=>row.item);
}
GG.directory=directory;
GG.searchPlan=plan;
GG.searchDetails=details;
GG.showSearchResult=row=>{
 const src=row.repo+' '+sources(row);
 if(/jav\b|adult content|onlyfans|deepfake|face swap|shell access|red team|nsfw|porn|stealer|ransomware|cracked|keygen|phish|刷粉|博彩|色情|破解|脱衣|换脸|代充|免杀|刷星|加群|盗号/i.test(src))return false;
 if(/jailbrok|jailbreak|no longer maintained|unmaintained|停止维护/i.test(src))return false;
 return true;
};
GG.findProjects=find;
GG.findLesson=guide;
})();
