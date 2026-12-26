// A complete edition is published with the site. No visitor token or remote script.
(() => {
'use strict';
const feed=window.dailyFeed?.version===1?window.dailyFeed:{};
const issues=(feed.issues||[]).filter(s=>s.items?.length);
const featured=feed.curated||{};
const top=feed.top||[];
const items=new Map();
for(const issue of issues){
  for(const row of issue.items)if(!items.has(row.repo.toLowerCase()))items.set(row.repo.toLowerCase(),row);
}
for(const row of top)if(row.report)items.set(row.repo.toLowerCase(),row);
function report(row){
  const saved=row?.report;
  if(!saved)return;
  return {repo:row.repo,description:row.description,primary:row.language,metaDate:row.asof,
    branch:row.branch,stars:row.stars,topics:row.topics,license:row.license,updated:row.updated,
    archived:row.archived,files:saved.files,docs:saved.docs,languages:saved.languages||{},
    readme:saved.headings,snapshot:saved.asof,daily:!!row.origin,
    warnings:saved.metadataOnly?['快照仅包含项目简介和星数等公开信息，未能保存完整目录。可点「读取最新数据」重试。']:[]};
}
window.samples=(window.samples||[]).map(old=>{
  const current=report(featured[old.repo.toLowerCase()]);
  if(!current||current.snapshot<old.sample)return old;
  const {snapshot,...rest}=current;
  return {...rest,sample:snapshot};
});
window.editions={issues,featured,top,items,report};
})();
