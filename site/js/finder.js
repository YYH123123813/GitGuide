// Local Chinese search. Exact project names take priority over use cases.
(() => {
'use strict';
const compact=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[\s，、。？！,.!？?+_「」“”\-]/g,'');
const tasks=[
 [/^(苹果手机|安卓手机|iphone|安卓|ipad|手机应用|手机软件)$/,['LocalSend','Joplin','AppFlowy']],
 [/录屏|录制?屏幕|屏幕.*录|录.*(?:网课|电脑画面)|开直播|直播推流/,['OBS Studio']],
 [/剪(?:辑|掉|切)?.{0,7}(?:视频|片子|短片|影片)|视频.*(?:剪|拼接|加特效|转场)|剪映/,['Kdenlive']],
 [/字幕|转写|转录|(?:语音|音频|声音|录音|视频|会议).*(?:文字|文本|听写|文稿|会议记录)/,['Whisper']],
 [/(?:备份|管理|整理).*(?:相册|照片|相片)|(?:照片|相册|相片).*(?:备份|管理|整理)/,['Immich']],
 [/同步.*(?:目录|文件夹)|(?:文件夹|目录).*同步/,['Syncthing']],
 [/互传|隔空投送|airdrop|(?:传|发|拷|发送|分享|搬).{0,8}(?:文件|图片|照片|相片|视频|电脑|手机|平板|安卓|苹果|ipad|iphone|mac|原图)|(?:手机|相片|照片|图片|文件|原图|视频).*(?:传输|发送|传给|传到|传电脑|到电脑|发到)/,['LocalSend']],
 [/pdf.*(?:合|拆|压缩|提取|旋转|排序|分割|删页)|(?:合并|拼接|拆|分割|压缩|提取|旋转).*pdf/,['Stirling PDF']],
 [/架构图|组织图|关系图|拓扑图/,['draw.io']],
 [/流程图|思维导图|在线画图|手绘草图|画白板|白板|在线绘图/,['Excalidraw','draw.io','tldraw']],
 [/离线.*(?:笔记|记事)|记笔记|记事本/,['Joplin','AppFlowy']],
 [/批量.*(?:改名|重命名|文件名)|文件.*改名/,['PowerToys']],
 [/背.*(?:单词|英语)|闪卡|记单词|复习卡/,['Anki']],
 [/离线.*(?:模型|ai|聊天)|本地.*(?:模型|ai|聊天)|(?:模型|ai).*本地/,['Ollama','Open WebUI']],
 [/零基础.*编程|(?:入门|学).*(?:编程|做网页|写网页|写代码)/,['freeCodeCamp','Hello 算法']],
 [/游戏开发|做.*游戏|开发.*游戏/,['Godot']],
 [/电子书|epub|书库|kindle/,['Calibre']],
 [/智能家居|家庭自动化/,['Home Assistant']],
 [/自建.*(?:影院|影视)|家庭影院|家庭影音|媒体库/,['Jellyfin']],
 [/画画|插画|数位板/,['Krita']],
 [/表单|多维表格|报名表/,['NocoDB']]
];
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
function find(items,query){
 if(!query)return items;
 const q=compact(query);
 if(!q)return [];
 const target=tasks.find(([re])=>re.test(q))?.[1]||[];
 const online=/^(?:我想|有没有|找)?(?:免安装|不用安装|无需安装|在线使用|打开即用|网页直接用|在线)(?:的)?(?:工具|软件|项目)?$/.test(q);
 const install=/^(?:我只想|我想|找)?(?:下载软件|有安装包|装好就用|下载应用)$/.test(q);
 const terms=query.trim().split(/\s+/).map(compact).filter(Boolean);
 function score(item){
   const name=compact(item.name),repo=compact(item.repo);
   if(name===q||repo===q)return 200;
   const rank=item.curated?target.indexOf(item.name):-1;
   if(rank>=0)return 160-rank;
   if(online||install)return item.mode===(online?'打开即用':'装好就用')?100:0;
   const tags=compact(item.tags),title=compact(item.headline);
   const text=[item.group,item.mode,item.problem,item.solution,item.flow,item.language,item.people,item.original,item.topics?.join(' ')].map(compact);
   if(terms.every(t=>name.includes(t)||repo.includes(t)||tags.includes(t)||title.includes(t)||text.some(s=>s.includes(t)))){
     return (name.includes(q)?95:tags.includes(q)?85:title.includes(q)?70:50)+(item.curated?4:0);
   }
   if(!target.length&&/[\u4e00-\u9fff]/.test(q)){
     const short=q.replace(/我想|如何|怎么|可以|一个|有没有|软件|工具|里的|用|在|和|给|把|的|与|到|上|了|来|成|让|要/g,'');
     if(short.length>=2&&[name,tags,title,...text].some(t=>t.includes(short)))return 30;
   }
   return 0;
 }
 return items.map(item=>({item,score:score(item)})).filter(row=>row.score>0)
    .sort((a,b)=>b.score-a.score).map(row=>row.item);
}
GG.findProjects=find;
GG.findLesson=guide;
})();
