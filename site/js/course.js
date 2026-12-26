// Course notes are static. Only the active lesson's markup is built.
(() => {
'use strict';
const course=[];
function lesson(id,title,minutes,goal,terms,render){
  course.push({id,title,minutes,goal,terms,render});
}
lesson('link','看懂仓库首页，复制项目链接',3,
 '很多人把自己做的工具放在 GitHub 上。存放项目文件的地方叫仓库。拿传照片的 LocalSend 试试，先认两个按钮。',['GitHub','Repository','README'],({link})=>({
 steps:[
  ['先认出项目的名字',
   'GitHub 是大家存放项目、记录修改和讨论问题的网站。一个项目的文件和记录通常放在一个「仓库」里。打开公开仓库，看到满屏英文文件名很正常。',
   '例如手机和电脑要互传照片，可以看 '+link('https://github.com/localsend/localsend','LocalSend 的仓库')+'。地址中第一个 <b>localsend</b> 是作者或组织名，第二个是项目名。两者恰好同名。'],
  ['先读说明，再决定是否下载',
   '留在 <b>Code</b> 页，往文件列表下方滑，找到 <b>README</b>（项目说明书）。找不到就点文件列表中的 README.md。先看演示图，再找 Features（功能）和 Download（下载）。',
   'LocalSend 可以在同一个局域网里传文件。准备试用时，先确认发送和接收设备都受支持。只想用软件，可以跳过 Development（开发）。'],
  ['在手机或电脑上复制网址',
   '<b>手机</b>　点浏览器地址栏或分享按钮，选「复制链接」。如果在短视频的内置浏览器里看不到地址，试试右上角菜单里的「在浏览器中打开」。',
   '<b>电脑</b>　Windows 按 Ctrl + L 再按 Ctrl + C。Mac 按 ⌘ + L 再按 ⌘ + C。确认复制的是 github.com 上的仓库地址。'],
  ['回到 GitGuide 验证链接',
   '点顶部「项目解析」，把链接粘进输入框，点「开始解析」。也能直接输入 <b>localsend/localsend</b>。先看项目概览，再看「运行与部署」中的日常用法。',
   '暂时连不上 GitHub 时，可直接<a href="#snapshot/localsend/localsend" class="text-link">查看 LocalSend 示例解析</a>。快照旁会标注日期。']
 ],
 done:'我能指出仓库的作者、项目名，并在说明里找到下载入口。',
 help:['为什么找不到 README 或看不懂英文？','有些作者把介绍放在 About（简介）、官网或 docs 文件夹里。浏览器可翻译网页，复制文件名和命令前请切回原文。看到 404 时先检查地址，私有项目需要作者授权。']
}));

lesson('choose','按需求找项目，判断能不能用',4,
 '以「合并两份 PDF」为例，找出一个能用的工具，判断它是否适合自己的设备和文件。',['Star','License','Releases'],({link})=>({
 steps:[
  ['把需求写成一个动作',
   '在 GitGuide 的「发现项目」里搜 <b>PDF 合并</b>。进 <a href="#note/Stirling-Tools/Stirling-PDF" class="text-link">Stirling PDF 的笔记</a>，先看输入和输出。你要的是从两份文件得到一份 PDF。',
   '想在 GitHub 上自己搜，可以用 '+link('https://github.com/search?q=merge+pdf&type=repositories','merge pdf 的搜索结果')+'。选择 Repositories（仓库），别把某条讨论当成软件首页。'],
  ['判断这是软件、开发工具还是资料',
   '出现 <b>Try online</b> 或 Demo，可以先看网页演示。出现 Download 或 Releases，可能提供安装包。只有 npm install、pip install 和代码片段的项目，通常需要开发环境。',
   '标题中有 awesome、list 或 guide 的项目也可能只是一份资料目录。先找它有没有实际界面和使用示例。'],
  ['核对来源、更新时间和许可',
   '核对作者与官网互相指向的地址，检查 Releases 里的版本日期，再翻 Issues 看常见故障。<b>Archived</b> 表示仓库已归档，后续修复可能有限。Star 多也不能保证安全。',
   '想商用或转发修改版，先读 LICENSE。没有明确授权时，联系作者确认可用范围。'],
  ['先拿两张空白练习页试一次',
   '写两页只含 A、B 的测试文档，导出成两份 PDF。找到 Merge（合并）后按 A、B 排序，合并，再打开结果核对页数。',
   '合同、身份证件等隐私文件不要上传到陌生网站。需要离线处理时，确认工具在本机运行、文件不会发往外部。']
 ],
 done:'我能说出一个项目的用途、适用设备和使用前要核对的条件。',
 help:['搜索出来几十个同名项目，选哪个？','先从作者官网反查仓库。对照组织名称、发布记录和项目说明。Forked from 表示从其他仓库派生，点来源链接可以查到原项目。']
}));

lesson('download','找到下载入口，选对安装包',5,
 '从正式发布页找到自己设备能用的文件。只想装软件，学到这里就能先去试用。',['Releases','Assets','Source code'],({link})=>({
 steps:[
  ['优先看作者提供的下载页',
   '以 LocalSend 为例，先去 '+link('https://localsend.org/download','作者的下载页')+' 选择设备。官网或 README 提供官方应用商店链接时，手机用户可以直接走商店。',
   '想从 GitHub 下载，进入仓库，电脑看右侧 <b>Releases</b>，手机向下找同名区域。也可以直接打开 '+link('https://github.com/localsend/localsend/releases/latest','LocalSend 正式发布页')+'。'],
  ['认准正式版，展开附件',
   '优先选标有 <b>Latest</b> 的正式版。<b>Pre-release</b>、Beta 和 RC 通常用于测试。往下滑到 <b>Assets</b>，点小三角展开文件列表。文件多时还要点 Show all assets。',
   '先看系统名，再看处理器，最后看文件后缀。<b>Source code (zip)</b> 和 <b>Source code (tar.gz)</b> 是源码。普通用户需要找作者提供的成品。'],
  ['下载后先做三项检查',
   '核对来源、版本和文件名。保存到「下载」文件夹，用系统自带的安全检查。遇到未知发布者、签名异常或安全拦截时先停下，回官网重新核对，不要关闭防护。',
   '安装后从应用列表启动。以 LocalSend 为例，两台设备连接同一 Wi-Fi，按需允许本地网络权限。发送一张没有隐私的测试图片，在另一台设备确认接收。'],
  ['以后怎么更新',
   '从商店安装就回商店更新。手动安装先在应用的「关于」看版本，再对照正式发布页的版本号和改动说明。大版本升级前备份重要数据。']
 ],
 done:'我能说明该选哪个安装包，并避开源码和不适用的测试版。',
 help:['只有两个 Source code 压缩包怎么办？','这一版没有附上可直接安装的成品。回 README 找 Download、Installation 或网页版，确认是否支持你的系统。不要去陌生镜像找同名安装器。']
}));

lesson('account','注册账号，收藏和跟踪更新',5,
 '看懂 GitGuide 的爱心、GitHub 的 Star 和 Watch 分别会发生什么。',['GitHub','Star','Watch'],({link})=>({
 steps:[
  ['先决定要不要注册',
   '看公开说明、下载公开安装包和使用本站练习都可以不登录。只想留个记号，点项目卡片的爱心，在右上角「我的收藏」找回。它存在当前浏览器，清除数据或换设备可能丢失。'],
  ['只在 GitHub 官方页面注册',
   '打开 '+link('https://github.com/signup','GitHub 注册页')+'，核对地址栏的 github.com。按页面要求填写邮箱、密码和用户名，完成验证后查收验证邮件。用户名会出现在项目地址里，避免使用手机号和证件号。',
   '从头像进入 Settings → Password and authentication，按提示开通双重验证并安全保存恢复码。任何人索要验证码、恢复码或访问令牌都不要提供。'],
  ['给喜欢的仓库加星',
   '登录后打开项目，点 <b>Star</b>。按钮变为 Starred 后，从头像菜单的 Your stars 或个人主页的 Stars 找回。再点一次可取消。公开项目的加星记录可能对他人可见。'],
  ['只接收新版本提醒',
   '想知道软件有没有更新，在仓库页点 <b>Watch → Custom</b>，勾选 <b>Releases</b> 并保存。到 Settings → Notifications 检查通知送到网页还是邮箱。',
   '动手前先看自己的通知偏好。只想收藏项目就用 Star，无需订阅所有讨论。']
 ],
 done:'我知道怎样在另一台设备上找回加星项目，也知道如何只订阅版本通知。',
 help:['没有收到验证邮件？','核对收件地址、垃圾邮件和邮箱的拦截规则。用官方页面的 Resend 重发。仍收不到时从 GitHub Support 查询账号验证说明。']
}));

lesson('create','建一个自己的练习仓库',6,
 '用浏览器建一个仅自己可见的项目，保存第一份说明。全程不用终端。',['Repository','Commit','Private'],({link})=>({
 steps:[
  ['打开新建页面',
   '登录 GitHub 后，点右上角 <b>＋ → New repository</b>，或打开 '+link('https://github.com/new','新建仓库页面')+'。Owner 选你自己的用户名，避免误建到别人的团队里。'],
  ['给仓库起名并确定可见范围',
   'Repository name 填 <b>hello-gitguide</b>。Description 可写「我的网页练习」。可见性选 <b>Private</b>，开启 Add README，其他项目先保留默认值。',
   '点 Create repository。左上角应出现「你的用户名 / hello-gitguide」，旁边标有 Private。即便是私有仓库，也不要上传密码和密钥。'],
  ['修改说明书并保存',
   '在文件列表点 README.md，再点铅笔图标 Edit。在末尾另起一行写「今天我学会创建仓库了」。切换到 Preview，确认效果。',
   '点 <b>Commit changes</b>，提交说明写「补充练习记录」，在自己的练习仓库中选择当前默认分支，再确认提交。每次提交都会留下记录。'],
  ['找回刚才的改动',
   '回 Code，看看下方 README 是否出现新句子。再打开 README.md，点 History，找到刚才的提交说明。点进去，绿色加号那一行就是新增文字。']
 ],
 done:'我在自己的仓库里保存了说明，并能在历史记录中找回这次修改。',
 help:['页面空白，只有 Quick setup？','创建时可能没有初始化说明书。点 creating a new file 或 Add file → Create new file，取名 README.md，输入一行文字后提交。']
}));

lesson('terminal','第一次打开终端，找到文件夹',5,
 '学会看自己在哪个目录、目录里有什么。下面的查看命令不会安装软件。',['Terminal','Git','CLI'],({ui,code,terminal,platform})=>({
 steps:[
  ['在电脑上打开命令窗口',
   '先新建一个空文件夹 <b>guide-test</b>，放到容易找到的位置。手机上可以先看操作和示例，实际练习请用电脑。',
   ui.osSelect+terminal],
  ['确认自己在哪一层',
   '复制下面这一行，粘到终端，按回车。屏幕会打印完整路径，最后一段应该是 <b>guide-test</b>。每次只复制一条命令，不要把教程里的提示符 $ 或 &gt; 一起粘进去。',
   code(platform==='win'?'Get-Location':'pwd')],
  ['看看文件列表',
   '在刚才的文件夹里新建一个名为 hello.txt 的文本文件，再执行下面的命令。列表中应该有 hello.txt。如果文件夹是空的，可能直接回到下一行提示符。',code(platform==='win'?'Get-ChildItem':'ls'),
   '想退回上一层可以输入 <b>cd ..</b>。再输入 <b>cd guide-test</b> 就能回来。路径里有空格时，在路径两边加英文双引号。'],
  ['检查电脑上有没有 Git',
   code('git --version'),'看到 git version 和版本号就说明当前终端能用 Git。这里只看版本，不需要登录。复制命令前先读懂它会访问或修改什么。']
 ],
 done:'我能用终端找到 guide-test 文件夹，看见里面的 hello.txt。',
 help:['出现 command not found 或「无法识别」？','先检查拼写。若 git --version 报错，从 git-scm.com/downloads 安装 Git 后，关闭并重新打开终端再检查。无需管理员权限来运行上面的查看命令。']
}));

lesson('clone','下载源码和接收更新',5,
 '把一个公开示例放到电脑上。只想读文件可以选 ZIP，经常更新再选 Git。',['Clone','Git','Branch'],({link,code})=>({
 steps:[
  ['选一个公开示例',
   '打开 '+link('https://github.com/octocat/Hello-World','octocat / Hello-World')+'。在 <b>Code</b> 页找到文件列表上方的绿色 Code 按钮。接下来两种方法选一种即可。',
   '手机看不到绿色按钮时，可以在浏览器菜单里申请桌面版网站。建议在电脑做后面的文件操作。'],
  ['方法一 · 下载压缩包',
   '点 <b>Code → Download ZIP</b>。下载结束后，Windows 右键选择「全部解压」，Mac 双击解压。打开带分支名的文件夹，找到 README 文件。',
   '这一层就是项目根目录。ZIP 保存的是下载时的文件，以后再下载请解压到新目录，别覆盖自己的修改。'],
  ['方法二 · 用 Git 复制项目',
   '先完成<a href="#learn/terminal" class="text-link">终端练习</a>。在 Code → Local → HTTPS 复制网址。在准备存放项目的上级目录打开终端，依次执行下面两条命令。',
   code('git clone https://github.com/octocat/Hello-World.git'),code('cd Hello-World'),
   '第一条下载文件和历史记录，第二条进入新目录。点开电脑里的 Hello-World，检查 README 是否出现。'],
  ['下次更新前先检查',
   '只有用 Git 克隆的副本能用下面的命令。进入 Hello-World，查看当前分支和有没有本地改动。',code('git status'),
   '状态显示 working tree clean，且你想同步当前分支时再运行下一条。看到 Already up to date 表示已经是最新。',code('git pull --ff-only')]
 ],
 done:'我能找到下载后的 README，并说明 ZIP 和 Clone 哪个能继续同步。',
 help:['目录已存在，或提示 not a git repository？','前者先查看已有文件夹，别删除它。后者请确认已进入用 Git 克隆的目录。ZIP 不带版本记录。如果更新提示本地改动或分支分歧，先备份，停下核对。']
}));

lesson('run','做一个能保存的网页',8,
 '在手机或电脑上改两行字，选个颜色，就能带走自己的网页。下面还有从零写一遍的电脑教程。',['Localhost','Port','Terminal'],({code,platform,ui,link,terminal})=>{
 const py=platform==='win'?'py':'python3';
 return {
 steps:[
  ['准备一个练习文件夹',
   '如果已经保存了上面的网页，把它放进一个新的空文件夹，直接跳到第 3 步。自己从头写可以按下面的做法试一遍。',
   '在电脑上新建空文件夹 <b>my-page</b>。Windows 用记事本，Mac 用文本编辑并选择「格式 → 制作纯文本」，Linux 用纯文本编辑器。也可以使用已有的代码编辑器。'],
  ['复制一行网页，保存为 index.html',
   code('<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>我的网页</title><h1>你好，GitHub！</h1></html>'),
   '保存到 my-page。Windows 在另存为窗口把文件类型设成「所有文件」，编码选 UTF-8。显示文件扩展名，确认结尾是 .html，不能多出 .txt。'],
  ['双击预览，改一个字试试',
   '用浏览器打开 index.html。自己写的例子应显示「你好，GitHub！」，上方保存的版本会显示你填写的标题。回到编辑器，修改 <b>&lt;h1&gt;</b> 与 <b>&lt;/h1&gt;</b> 之间的文字，保存，再刷新浏览器。'],
  ['进阶练习 · 用本机网址访问',
   ui.osSelect+'<p>先进入 my-page 文件夹。确认里面只有刚才的网页。</p>'+terminal,
   code(py+' --version'),'看到 Python 3 的版本号后再继续。没有安装可从 '+link('https://www.python.org/downloads/','Python 官方网站')+' 获取，或者直接使用上一步的双击预览。',code(py+' -m http.server 8000 --bind 127.0.0.1'),
   '让终端保持打开。在浏览器地址栏输入 <b>http://127.0.0.1:8000/</b>，看见同一行字就成功了。只有本机能访问这个地址。结束后回到终端按 <b>Ctrl + C</b>，Mac 也用 Ctrl。']
 ],
 done:'我能打开 index.html，修改页面文字并刷新看到变化。',
 help:['页面只显示文件列表或提示端口占用？','看到文件列表，先核对终端所在目录和 index.html 的拼写。端口被占用可把命令里的 8000 和浏览器地址里的 8000 一起改成 8001。']
 };
});

lesson('issue','读懂报错，找到解决方法',5,
 '把提示里的几个词填在下方，先看能自己检查什么。仍然没解决，再学怎样向作者提问。',['Issue','Port','Dependency'],({code})=>({
 steps:[
  ['先记下在哪一步出错',
   '记下版本、设备和最后一个成功步骤。看报错末尾，找带有 Error 或 failed 的一两行。比如 <b>Address already in use</b> 或 <b>EADDRINUSE</b> 指向端口被占用。'],
  ['分清三种常见情况',
   '<b>command not found</b>　先核对拼写和软件版本，安装后重开终端。',
   '<b>No such file or directory</b>　检查现在的目录，再对照文件名和大小写。',
   '<b>Address already in use</b>　回到自己之前的终端按 Ctrl + C 停止旧服务，或换一个空闲端口。不要关闭不了解的系统进程。'],
  ['搜索别人是否遇到过',
   '点仓库上方的 <b>Issues</b>，清掉搜索框里的 is:open，试搜 <b>is:issue EADDRINUSE</b>。Open 是尚未关闭的记录，Closed 里也可能已经给出修复方法。',
   '优先找维护者的答复，并核对版本和系统是否一致。看不到 Issues 时到 README 找 Support 或 Discussions。'],
  ['确实是新问题时再提问',
   '先在本地写草稿。核对没有密钥、邮箱、个人路径和私人文件，截图也要遮挡隐私。以下是格式示例。',code('标题：Windows 11 启动预览时提示端口占用\n版本：Windows 11，Python 3.12\n操作：在练习目录启动本地预览，端口 8000\n预期：看到首页\n实际：Address already in use\n已尝试：改为 8001 后可以访问'),
   '这个例子已通过换端口解决，无需发布。真实问题仍未解决时，读贡献规则，点 New issue，按模板补全实际信息，检查后再决定是否提交。']
 ],
 done:'我能用一句错误信息定位问题，并写出可复现、没有隐私信息的描述。',
 help:['搜索不到完全相同的报错？','去掉个人目录、日期和随机编号，保留错误名与一个关键模块名。试试作者的 FAQ，或搜项目名加英文错误名。']
}));

lesson('fork','在自己的副本里修改文件',6,
 '先分清原仓库和自己的副本，再建一个练习分支，保存第一处改动。',['Fork','Branch','Commit'],({link})=>({
 steps:[
  ['先确认练习范围',
   '可以直接用<a class="text-link" href="#learn/create">第 5 课建的私人仓库</a>，从第 3 步开始。想学 Fork 则打开 '+link('https://github.com/octocat/Hello-World','Hello-World 公开示例')+'。公开仓库的 Fork 通常也是公开的，别写私人信息。'],
  ['使用 Fork 创建副本',
   '登录后点 <b>Fork → Create a new fork</b>。Owner 选自己，保留默认名称，再点 Create fork。等页面跳转，核对左上角是「你的用户名 / Hello-World」，下方写着 forked from octocat/Hello-World。',
   'Fork 把副本放在你的 GitHub 账号里。要把文件放到电脑上，另用 Download ZIP 或 Clone。'],
  ['从默认分支新建练习分支',
   '先记录文件列表左上角的分支名，常见的是 main 或 master。点开下拉框，输入 <b>learn-readme</b>，点 Create branch。确认左上角切换成了 learn-readme。'],
  ['编辑、提交、对比',
   '找到 README 或 README.md，点铅笔，在末尾新增一行「今天我学会了分支」。点 Preview 查看效果，再点 Commit changes，填写「添加练习记录」，确认目标分支是 learn-readme 后提交。',
   '切回默认分支，看不到这行文字。切回 learn-readme，又能看到。两个分支此时各自保留自己的版本。']
 ],
 done:'我能在自己名下的两个分支之间切换，并找到只存在于练习分支的一行字。',
 help:['没有铅笔按钮，或系统让我再 Fork？','先检查是否登录，再看左上角的仓库主人。你可能还在原作者页面。已创建过副本时，从头像菜单的 Your repositories 打开自己的那份。']
}));

lesson('pr','对比改动，合并自己的分支',6,
 '将上一课的一行文字合并到自己的默认分支。练习只在自己名下完成。',['Pull Request','Branch','Merge'],({code})=>({
 steps:[
  ['准备两个分支',
   '打开<a href="#learn/fork" class="text-link">上一课的练习仓库</a>，确认默认分支和 learn-readme 都存在。点 <b>Pull requests → New pull request</b>。'],
  ['先看方向，别发给原作者',
   '<b>base</b> 是接收修改的目标，选自己的默认分支。<b>compare</b> 是带着修改的来源，选 learn-readme。',
   '如果有 base repository 与 head repository 两个仓库选项，必须仔细看两边的用户名。练习时都选自己的仓库。默认指向原作者时，先换回自己，无法确认就停下。'],
  ['读懂红绿差异',
   '向下查看文件差异。绿色加号表示新增，红色减号表示删除。只应看到自己修改的说明文件和预期的文字。如果出现其他文件、私人信息或意外删除，先回去修正。'],
  ['创建请求，核对后合并',
   '点 Create pull request，填标题与说明，检查仓库和分支，再确认创建。',code('标题：在 README 添加练习记录\n原因：验证分支合并流程\n检查：只改了 README，已核对预览'),
   '在 Files changed 再核对一次。确认是自己的练习仓库且允许合并时，回 Conversation 点 Merge pull request → Confirm merge。看到 Merged，回 Code 的默认分支查看那行字。']
 ],
 done:'我能分辨 base 和 compare，并在自己的默认分支看到已合并的文字。',
 help:['显示 There isn’t anything to compare？','分支可能选成了同一个，或者修改还没提交，也可能已经合并。先回 Code 分别查看两个分支的 README。遇到冲突先暂停，核对差异后再处理。']
}));

lesson('pages','发布第一个可以分享的网页',8,
 '把第 8 课自己写的静态网页发布到 GitHub Pages。发布会让别人看到文件，只用准备公开的练习内容。',['Deploy','GitHub Pages','Public'],({link})=>({
 steps:[
  ['准备一个独立的公开练习仓库',
   '先确认你愿意公开网页和源文件。用 '+link('https://github.com/new','New repository')+' 新建 <b>my-first-page</b>，使用个人账号，选 Public，开启 Add README。免费个人账号通常用公开仓库来开通 Pages。',
   '请保留原来的私有练习仓库。只把<a class="text-link" href="#learn/run">第 8 课</a>自己做的 index.html 用在这个新仓库里。若暂时不想公开，保留本地预览即可。'],
  ['把首页文件放在最外层',
   '在新仓库的 Code 页点 Add file → Upload files。选择 index.html，检查列表里只有这个文件，再点 Commit changes。回到文件列表，确认 README.md 旁边就是小写的 index.html。',
   '不要上传 .env、访问令牌、聊天记录或整个电脑文件夹。浏览器能拿到你写进网页的所有内容。'],
  ['选择发布来源',
   '在这个新仓库的 <b>Settings → Pages</b> 找到 Build and deployment。Source 选 <b>Deploy from a branch</b>，选择存放网页的默认分支和 <b>/(root)</b>，点 Save。',
   '这个练习只有一个静态网页。已有自动化工作流的网站，请保留原有发布方式。'],
  ['确认别人也能访问',
   '等 Actions 里的 Pages 部署完成，回 Settings → Pages 点 Visit site。复制那里显示的完整 HTTPS 地址。个人项目通常形如 <b>https://用户名.github.io/my-first-page/</b>。',
   '在未登录的浏览器或另一台设备打开网址，看到你写的标题再分享。以后编辑并提交 index.html，等下一次部署完成再刷新。']
 ],
 done:'我能用另一台设备打开发布网址，并分清网页链接、仓库链接和本地地址。',
 help:['打开后是 404 或只有说明文字？','先等部署变绿。确认访问地址包含仓库名，文件是 index.html，大小写正确，且位于所选分支和目录下。没有 Pages 选项时查仓库权限、组织规则与账号套餐。']
}));
GG.course=course;
})();
