const fs = require('fs');
const path = require('path');
const ws = 'D:/我的/文档/deepseek-harness/default-workspace';
const suite = ws + '/kb-suite';

// 读最新 state 文件，提取文章标题+正文+评审摘要
const states = fs.readdirSync(ws + '/kb-arena').filter(f => /^state_r\d+\.json$/.test(f)).sort();
if (!states.length) { console.log('no state files'); process.exit(1); }
const latest = ws + '/kb-arena/' + states[states.length - 1];
const arts = JSON.parse(fs.readFileSync(latest, 'utf8'));
const keys = Object.keys(arts);
let toc = `# 自博弈评审场（${keys.length} 篇 × ${states.length} 轮）\n\n`;
toc += '200 篇文章互相评审 10 轮，末位淘汰补新篇。以下为终态文章目录。\n\n';
toc += '| # | 标题 | 链接 |\n|---|---|---|\n';

const outDir = suite + '/kb-arena/content/entries';
fs.mkdirSync(outDir, { recursive: true });
let n = 0;
for (const k of keys) {
  const a = arts[k];
  n++;
  const fname = (a.title || k).replace(/[\\/:*?"<>|\s]+/g, '').slice(0, 50) + '.md';
  const md = `# ${a.title || k}\n\n${a.text || '_（无正文）_'}\n\n`;
  fs.writeFileSync(path.join(outDir, fname), md, 'utf8');
  toc += `| ${n} | ${a.title || k} | [打开](entries/${fname}) |\n`;
}
fs.writeFileSync(suite + '/kb-arena/content/index.md', toc, 'utf8');
console.log('arena:', keys.length, '篇 ->', n, '个文件');
