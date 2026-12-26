// Simulated activities. Every response stays in this page, without running commands or HTML.
(() => {
'use strict';
const exercises={
 link:['想先了解 LocalSend 能做什么，点哪里？',[
   ['Code','绿色 Code 按钮用于下载源码或复制克隆地址。想先读介绍，找说明书。'],
   ['Issues','这里是大家报告问题和讨论需求的地方。先找作者写的说明。'],
   ['README.md','找到了！它是说明书，里面常有功能截图、下载入口和用法。',true],
   ['Releases','这里放版本记录和发布附件。想先了解用途，读 README.md。']
 ]],
 choose:['要合并一份含身份证号码的合同，先做什么？',[
   ['直接传到星数最高的网站','星数无法说明文件会被传到哪里。先确认处理方式。'],
   ['用两份空白练习文件，核对是否本机处理','对。先把隐私文件留在自己手里，用无敏感信息的样本确认流程。',true],
   ['把文件改个名字再上传','改名没有删掉文件里的个人信息。']
 ]],
 account:['只想收到某个项目的新版本通知，怎么做？',[
   ['点 GitGuide 的爱心','爱心只保存在本机，适合收藏。'],
   ['点 GitHub 的 Star','Star 方便找回项目，版本通知要单独设置。'],
   ['用 Watch → Custom 选择 Releases','对。再核对账号的通知接收方式就行了。',true]
 ]],
 create:['刚建好的练习仓库只想自己看，选哪个？',[
   ['Private','选对了。自己练习时先用私有仓库，密码和令牌仍然不能提交。',true],
   ['Public','Public 的文件和提交记录会对外公开。']
 ]],
 clone:['希望以后能用 Git 接收更新，选哪一个？',[
   ['Download ZIP','ZIP 适合临时读文件，里面没有 Git 历史信息。'],
   ['git clone','对。克隆的副本保留了版本记录和远端地址。',true],
   ['Star','加星只保存书签，电脑里没有项目文件。']
 ]],
 issue:['终端提示 Address already in use，先排查什么？',[
   ['重新安装 Python','这条报错说明地址或端口已被占用，重装通常没有帮助。'],
   ['查看自己是否已启动了同一个服务','对。先回原来的窗口查看，必要时停止自己的旧服务或改用空闲端口。',true],
   ['把全部日志贴到公开讨论区','日志可能含有隐私数据。先提取错误名并检查本机服务。']
 ]],
 fork:['想让修改只出现在自己仓库的练习分支，提交到哪里？',[
   ['自己的仓库 / learn-readme','对。切回默认分支就能对比两个版本。',true],
   ['自己的仓库 / main','这会直接改变默认分支。先切到新建的练习分支。'],
   ['原作者的仓库','先检查仓库名左侧的用户名。练习只在自己名下完成。']
 ]],
 pr:['练习分支写好了，怎样合并到自己的 main？',[
   ['base 选原作者的 main','会把请求指向原作者。练习只在自己的仓库里进行。'],
   ['base 选 learn-readme，compare 选 main','方向反了。base 是接收修改的一边。'],
   ['base 选自己的 main，compare 选自己的 learn-readme','正确。练习分支的修改会合进自己的 main。提交前还要核对文件差异。',true]
 ]],
 pages:['哪个地址适合分享给朋友看已发布的网页？',[
   ['http://127.0.0.1:8000/','这是本机地址，朋友打开时会访问自己的设备。'],
   ['https://你的账号.github.io/my-first-page/','对。以 Pages 显示的实际网址为准，先用未登录的浏览器确认能打开。',true],
   ['https://github.com/你的账号/my-first-page','这个链接会打开仓库和文件列表。']
 ]]
};
const devices={
 win:['Windows · Intel / AMD 64 位','打开「设置 → 系统 → 系统信息（关于）」，看系统类型。x64、x86_64 和 amd64 常指同一类 64 位处理器。找 .exe 或 .msi 安装包。','Tool-Windows-x64.exe','Tool-Windows-arm64.exe'],
 arm:['Windows · ARM64','「设置 → 系统 → 关于」显示基于 ARM 的处理器时，优先选作者提供的 Windows ARM64 版本。','Tool-Windows-arm64.msi','Tool-macOS-arm64.dmg'],
 mac:['Mac · Apple 芯片','苹果菜单 → 关于本机。芯片是 Apple M 系列时找 arm64、Apple Silicon 或 Universal。打开 .dmg，按窗口提示把应用拖入「应用程序」。','Tool-macOS-arm64.dmg','Tool-macOS-Intel.dmg'],
 intel:['Mac · Intel 芯片','苹果菜单 → 关于本机。处理器显示 Intel 时，优先找 x64、Intel 或 Universal 的 .dmg 或 .pkg。','Tool-macOS-Intel.dmg','Tool-macOS-arm64.dmg'],
 ios:['iPhone / iPad','从作者官网核对 App Store 链接和开发者名称。若没有 iOS 版，优先找官方网页版。安卓的 .apk 无法在 iPhone 安装。','作者官网指向的 App Store 版本','Tool-Android.apk'],
 android:['安卓手机','优先查作者官网提供的可信应用商店入口，核对开发者。部分项目另提供 .apk，遇到安全警告先停下核实。','作者官网列出的安卓商店版本','Tool-Windows-x64.exe'],
 linux:['Linux · Ubuntu / Debian x64','打开系统设置查看发行版和处理器。Ubuntu 或 Debian 的 x86_64 设备可找 amd64.deb，优先考虑官方软件源。','tool-amd64.deb','tool-aarch64.rpm']
};
function deviceDefault(os){
 const ua=navigator.userAgent;
 if(/iPhone|iPad|iPod/.test(ua)||(/Mac/.test(ua)&&navigator.maxTouchPoints>1))return 'ios';
 return /Android/.test(ua)?'android':os;
}
function nextChallenge(box){
 const more=document.createElement('div');
 more.className='lab-follow';
 more.innerHTML=`<h3>读懂介绍了。要找正式版，接着点哪里？</h3>
  <div class="mock-readme"><b>README.md</b><strong>LocalSend</strong><span>在同一个 Wi-Fi 下发送文件。</span>
  <button type="button" data-open="zip">${icon('folder',16)}Code → Download ZIP</button>
  <button type="button" data-open="release">${icon('download',16)}Releases <small>Latest</small></button></div>
  <div class="release-answer" role="status"></div>`;
 box.append(more);
 const out=more.querySelector('.release-answer');
 more.onclick=e=>{
   const choice=e.target.closest('[data-open]');
   if(!choice)return;
   const correct=choice.dataset.open==='release';
   more.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===choice)));
   out.innerHTML=correct?
     '✓ Releases 是发布页。下一步看 Assets（附件），按设备找成品。<a class="btn primary" href="#learn/download">去选我的安装包 '+icon('arrow',16)+'</a>':
     'Download ZIP 会下载源代码。要找作者打包好的程序，试试标着 Latest（最新正式版）的入口。';
   out.scrollIntoView({block:'nearest'});
 };
 more.scrollIntoView({block:'nearest'});
}
function mount(article,id,ui,platform){
 const {h}=ui;
 const box=document.createElement('div');
 box.className='course-lab';
 const first=['link','download','run'].includes(id);
 const anchor=article.querySelector(first?'.course-terms':'.course-help');
 anchor.after(box);
 const flag='<div class="lab-title">'+pixelIcon('book',17)+'动手试试 <small>站内模拟</small></div>';
 if(id==='run')return GG.workshop(box,ui);
 let data=exercises[id];
 if(id==='terminal'){
   const win=platform==='win';
   data=['不改动任何文件，只想知道当前目录，选哪条？',[
    ['cd ..','这会进入上一级目录。先用显示当前位置的命令。'],
    [win?'Get-Location':'pwd','对。练习窗口返回的路径以 '+(win?'\\guide-test':'/guide-test')+' 结尾，说明你在 guide-test 文件夹中。',true],
    [win?'Get-ChildItem':'ls','这条主要用于看目录里的文件。想直接看完整路径，选另一条。']
   ]];
 }
 box.innerHTML=flag+(id==='download'?'<label class="device-label">你想装在哪台设备上？<select class="choose-device">'+Object.entries(devices).map(([key,[label]])=>'<option value="'+key+'">'+label+'</option>').join('')+'</select></label><p class="device-note"></p>':'')+
  '<h3 class="lab-prompt"></h3>'+(id==='link'?'<div class="lab-owner">'+icon('github',18)+'localsend / <b>localsend</b><span>Public</span></div>':'')+
  '<div class="lab-options"></div><div class="lab-feedback" role="status"></div>';
 const feedback=box.querySelector('.lab-feedback'),options=box.querySelector('.lab-options');
 function draw([prompt,answers]){
   feedback.textContent='';
   box.querySelector('.lab-prompt').textContent=prompt;
   options.innerHTML=answers.map(([text],i)=>{
     const glyph=id==='link'?icon(['terminal','info','file','download'][i],16):'<span>'+String.fromCharCode(65+i)+'</span>';
     return '<button type="button" aria-pressed="false" data-answer="'+i+'">'+glyph+h(text)+'</button>';
   }).join('');
   options.onclick=e=>{
     const target=e.target.closest('button[data-answer]');
     if(!target)return;
     const [,explain,right]=answers[Number(target.dataset.answer)];
     for(const b of options.children){
       b.setAttribute('aria-pressed',String(target===b));delete b.dataset.mark;
     }
     target.dataset.mark=right?'right':'retry';
     feedback.dataset.mark=target.dataset.mark;
     feedback.textContent=(right?'✓ ':'再试一次 · ')+explain;
     box.querySelector('.lab-follow')?.remove();
     if(right&&id==='link')nextChallenge(box);
     else feedback.scrollIntoView({block:'nearest'});
   };
 }
 if(id==='download'){
   const picker=box.querySelector('select');
   picker.value=deviceDefault(platform);
   picker.onchange=()=>{
     const [,tip,correct,other]=devices[picker.value];
     box.querySelector('.device-note').textContent=tip;
     const answers=[['Source code (zip)','这是给开发者看的源码，需要先准备开发环境。'],[other,'这个文件的系统或处理器不匹配。先看系统名，再看处理器类型。']];
     const index=Object.keys(devices).indexOf(picker.value);
     answers.splice([1,2,0,2,1,2,0][index],0,[correct,'选对了。这是示意选项。实际下载时请核对发布者、系统和版本。',true]);
     draw(['下面哪个选项适合这台设备？',answers]);
   };
   picker.onchange();
 }else draw(data);
}
GG.practice=mount;
})();
