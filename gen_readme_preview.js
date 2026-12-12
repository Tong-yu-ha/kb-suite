#!/usr/bin/env node
// 在根 README 顶部嵌入各项目的真实内容节选（直接可读）+ 全量链接
const fs = require('fs');
const path = require('path');
const ws = 'D:/我的/文档/deepseek-harness/default-workspace';
const suite = ws + '/kb-suite';

const PROJS = [
  { dir: 'kb-cs',        title: '计算机科学百科', link: 'kb-cs/content/index.md',       n: 159 },
  { dir: 'kb-novel',     title: '长篇连载小说',   link: 'kb-novel/content/index.md',    n: 150 },
  { dir: 'kb-docs',      title: '代码文档化',     link: 'kb-docs/content/index.md',     n: 119 },
  { dir: 'kb-dataset',   title: '合成数据集',     link: 'kb-dataset/content/index.md',  n: 516 },
  { dir: 'kb-translate', title: '语料译文×4',     link: 'kb-translate2/content/index.md', n: 203 },
];

function excerpt(dir, maxLen) {
  const d = path.join(ws, dir, 'entries');
  if (!fs.existsSync(d)) return '（暂无）';
  const files = fs.readdirSync(d).filter(f => f.endsWith('.json'));
  if (!files.length) return '（暂无）';
  const entries = files.map(f => { try { return JSON.parse(fs.readFileSync(path.join(d, f), 'utf8')); } catch { return null; } }).filter(Boolean);
  const e = entries.slice().sort((a, b) => (b.text || '').length - (a.text || '').length)[0] || entries[0];
  const parts = [];
  if (e.title) parts.push(`**${e.title}**`);
  for (const k of ['definition', 'purpose', 'text', 'prompt', 'translation']) {
    if (e[k] && typeof e[k] === 'string' && e[k].length) { parts.push(String(e[k]).slice(0, maxLen)); break; }
  }
  return parts.join('\n\n') || '（条目为结构化数据，见链接）';
}

let section = '\n## 直接阅读（README 首页节选）\n\n';
for (const p of PROJS) {
  section += `\n### ${p.title}（${p.n} 条）\n\n[${p.n} 条全量 → 直接打开](${p.link})\n\n`;
  section += '```\n' + excerpt(p.dir, 420) + '\n```\n';
}
section += '\n---\n';

const f = path.join(suite, 'README.md');
let s = fs.readFileSync(f, 'utf8');
s = s.replace(/## 直接阅读（README 首页节选）[\s\S]*?\n---\n/, '');
s = s.replace(/## 产物阅读\n[\s\S]*?重新生成阅读页：`node gen_viewer.js`（读取本机工作区的 entries）。\n/, '## 产物阅读\n\n生成的内容随仓库发布（GitHub 自带 Markdown 渲染，点开即读）：\n\n- 各项目 `content/index.md` — 该项目全部条目的可读页面（百科/小说章节/文档/数据集/译文）\n- 各项目 `content/entries/*.json` — 原始条目（程序化用）\n\n重新生成：`node gen_md.js`（读取本机工作区的 entries）。\n');
s = s.replace(/## 通用跑法/, section + '\n## 通用跑法');
fs.writeFileSync(f, s, 'utf8');
console.log('README 嵌入完成');
