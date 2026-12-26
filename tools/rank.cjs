// Run the same local language rules used on the website. Input is plain JSON.
const fs=require('node:fs');
global.window=global;
global.GG={feature:()=>undefined};
require('../site/js/insights.js');
const rows=JSON.parse(fs.readFileSync(0,'utf8'));
const result=rows.map(row=>{
  const match=GG.interpret(row);
  return match.unknown || match.source==='仓库名' ? null : [match.art,match.solution];
});
process.stdout.write(JSON.stringify(result));
