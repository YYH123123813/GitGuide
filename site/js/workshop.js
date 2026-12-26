// A static, local HTML exercise. Visitors only supply text and one palette index.
// The draft stays in this tab and never becomes part of a shared URL.
(() => {
'use strict';
const palettes=[
 ['薄荷','#d2fae6','#23665b','#94e5b0','#45bf98','#ffe352'],
 ['晴空','#d2edff','#224c7b','#9cd7ff','#689bea','#ffd771'],
 ['晚霞','#ffdecd','#792e52','#f8a8ae','#c17299','#fff299']
];
const draft={title:'你好，世界！',sub:'这是我的第一个网页。',tone:0};
function landscape([,sky,ink,near,far,sun]){
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 48" aria-hidden="true" shape-rendering="crispEdges" width="100%">
 <path fill="${sky}" d="M0 0h160v48H0z"/>
 <path fill="${sun}" d="M117 7h9v2h3v3h2v9h-2v3h-3v2h-9v-2h-3v-3h-2v-9h2V9h3z"/>
 <path fill="white" d="M18 10h5V8h9v2h5v4h4v3H14v-3h4zM65 18h4v-2h7v2h5v2h3v2H62v-2h3zM127 20h7v-3h6v3h5v2h5v2h-23z"/>
 <path fill="${far}" d="M0 34h9v-4h8v-4h16v4h8v4h9v3h22v-3h10v-3h10v-4h11v4h8v4h10v-2h13v-5h10v-3h16v23H0z"/>
 <path fill="${near}" d="M0 30h12v4h15v4h19v-3h13v-3h11v3h10v4h26v-3h14v-3h8v3h11v4h12v-3h9v11H0z"/>
 <path fill="${ink}" d="M0 46h160v2H0zM48 43h14v-8h-2v-4h-2v2h-6v-2h-2v4h-2zM62 40h3v-5h2v6h-2v2h-3z"/>
 <path fill="#fff" d="M51 36h2v2h-2zm6 0h2v2h-2zM85 42h2v-2h2v2h2v2h-6zM10 38h2v-2h2v2h2v2h-6zM142 42h2v-2h2v2h2v2h-6z"/>
 </svg>`;
}
function makeDocument({title,sub,tone},h){
 const palette=palettes[tone]||palettes[0];
 const heading=h(title.trim()||'我的网页');
 return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${heading}</title>
<style>
*{box-sizing:border-box}
body{margin:0;min-height:100vh;display:grid;place-items:center;padding:6vw;background:${palette[1]};color:${palette[2]};font-family:system-ui,sans-serif}
main{width:min(100%,640px);min-width:0;overflow:hidden;background:#fff;border:3px solid;border-radius:20px;box-shadow:0 7px 0;text-align:center;overflow-wrap:anywhere}
svg{display:block}
h1{margin:32px 5% 10px;line-height:1.3;font-size:clamp(25px,6vw,44px)}
p{margin:0 6% 38px;line-height:1.7;font-size:clamp(16px,3vw,21px)}
</style>
</head>
<body>
<main>
${landscape(palette)}
<h1>${heading}</h1>
<p>${h(sub.trim())}</p>
</main>
</body>
</html>`;
}
function workshop(box,ui){
 const {h}=ui;
 box.innerHTML=`<div class="lab-title">${pixelIcon('browser',19)} 做一张网页名片 <small>仅在本机制作</small></div>
   <div class="maker">
     <div class="maker-fields">
       <label>大标题 <span class="lab-editor">&lt;h1&gt;<input aria-label="网页标题练习" maxlength="36" value="${h(draft.title)}">&lt;/h1&gt;</span></label>
       <label>写一句介绍 <input class="maker-caption" maxlength="72" value="${h(draft.sub)}"></label>
       <div class="maker-tones" role="group" aria-label="网页配色">${palettes.map(([label],i)=>`<button data-tone="${i}" aria-pressed="${i===draft.tone}"><i></i>${label}</button>`).join('')}</div>
     </div>
     <div class="maker-preview">
       <div class="maker-art"></div>
       <div class="lab-result"></div>
       <div class="maker-line"></div>
     </div>
   </div>
   <div class="maker-actions"><button type="button" class="btn primary" data-make="save">${icon('download',17)} 保存 index.html</button><button type="button" data-make="reset">恢复示例</button></div>
   <p class="maker-tip" role="status">保存后用浏览器打开文件。手机无法保存时，可以复制下方代码到电脑。</p>
   <details class="maker-code"><summary>看这张网页的完整代码</summary>${ui.code('')}</details>`;
 const get=s=>box.querySelector(s),title=get('.lab-editor input'),sub=get('.maker-caption'),tip=get('.maker-tip');
 const initial=tip.textContent;
 function paint(){
   draft.title=title.value;draft.sub=sub.value;
   get('.maker-art').innerHTML=landscape(palettes[draft.tone]);
   get('.maker-preview').dataset.palette=draft.tone;
   get('.lab-result').textContent=draft.title.trim()||'我的网页';
   get('.maker-line').textContent=draft.sub.trim();
   get('code').textContent=makeDocument(draft,h);
   box.querySelectorAll('[data-tone]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.tone===draft.tone)));
   tip.textContent=initial;
 }
 title.oninput=sub.oninput=paint;
 box.querySelector('.maker-tones').onclick=e=>{
   const b=e.target.closest('[data-tone]');
   if(b){draft.tone=Number(b.dataset.tone);paint()}
 };
 get('[data-make=reset]').onclick=()=>{
   title.value='你好，世界！';sub.value='这是我的第一个网页。';draft.tone=0;paint();
 };
 get('[data-make=save]').onclick=()=>{
   try{
     const url=URL.createObjectURL(new Blob([makeDocument(draft,h)],{type:'text/html;charset=utf-8'}));
     const a=document.createElement('a');
     a.href=url;a.download='index.html';a.rel='noopener';box.append(a);a.click();a.remove();
     setTimeout(()=>URL.revokeObjectURL(url),60000);
     tip.textContent='请到「下载」里找 index.html。若浏览器拦截，可在系统浏览器重试，或复制下方代码保存。';
   }catch{
     tip.textContent='当前浏览器无法下载。请复制下方代码，用纯文本编辑器另存为 index.html。';
     get('.maker-code').open=true;
   }
 };
 paint();
}
Object.assign(GG,{workshop,makeDocument});
})();
