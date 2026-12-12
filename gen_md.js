#!/usr/bin/env node
// 生成各项目的 content/index.md（GitHub 自带渲染，直接可读）
const fs = require('fs');
const path = require('path');
const ws = 'D:/我的/文档/deepseek-harness/default-workspace';
const suite = ws + '/kb-suite';

const PROJS = [
  { dir: 'kb-cs',        title: '计算机科学百科',     render: 'cs' },
  { dir: 'kb-novel',     title: '长篇连载小说',       render: 'novel' },
  { dir: 'kb-docs',      title: '代码文档化',         render: 'docs' },
  { dir: 'kb-dataset',   title: '合成数据集',         render: 'dataset' },
  { dir: 'kb-translate', title: '语料译文（实例1）',   render: 'translate' },
  { dir: 'kb-translate2',title: '语料译文（实例2）',   render: 'translate' },
  { dir: 'kb-translate3',title: '语料译文（实例3）',   render: 'translate' },
  { dir: 'kb-translate4',title: '语料译文（实例4）',   render: 'translate' },
];

const L = v => String(v == null ? '' : v);

function cardCS(e) {
  let h = `## ${L(e.title)}\n\n*${L(e.category)}*\n\n`;
  if (e.definition) h += `### 定义\n\n${L(e.definition)}\n\n`;
  if (e.mechanism) h += `### 机制\n\n${L(e.mechanism)}\n\n`;
  if (Array.isArray(e.examples)) h += `### 实例\n\n` + e.examples.map(x=>`- **${L(x.name)}**：${L(x.detail)}`).join('\n') + '\n\n';
  if (Array.isArray(e.qa)) h += `### 问答\n\n` + e.qa.map(q=>`**Q：${L(q.q)}**\n\nA：${L(q.a)}`).join('\n\n') + '\n\n';
  if (Array.isArray(e.misconceptions)) h += `### 常见误解\n\n` + e.misconceptions.map(m=>`- **误**：${L(m.wrong)}\n  - **因**：${L(m.why)}`).join('\n') + '\n\n';
  return h;
}
function cardNovel(e) {
  let h = `## ${L(e.title)}\n\n${L(e.text)}\n\n`;
  if (e.foreshadow?.length) h += `*本章伏笔：${e.foreshadow.join('；')}*\n\n`;
  return h;
}
function cardDocs(e) {
  let h = `## ${L(e.title)}\n\n`;
  if (e.purpose) h += `### 用途\n\n${L(e.purpose)}\n\n`;
  if (Array.isArray(e.params)) h += `### 参数\n\n` + e.params.map(p=>`- **${L(p.name)}**（${L(p.type)}）：${L(p.detail)}`).join('\n') + '\n\n';
  if (Array.isArray(e.edges)) h += `### 边界\n\n${e.edges.map(L).join('\n')}\n\n`;
  return h;
}
function cardDataset(e) {
  let h = `## ${L(e.title)}\n\n*${[e.task_type,e.domain,e.difficulty].filter(Boolean).join(' · ')}*\n\n`;
  if (e.prompt) h += `### 题面\n\n${L(e.prompt)}\n\n`;
  if (e.answer) h += `### 参考答案\n\n${L(e.answer)}\n\n`;
  if (Array.isArray(e.rubric)) h += `### 评分点\n\n${e.rubric.map(r=>L(r.point||r)).join('\n')}\n\n`;
  return h;
}
function cardTranslate(e) {
  let h = `## ${L(e.title || e.id)}\n\n`;
  if (e.translation) h += `### 译文\n\n${L(e.translation)}\n\n`;
  if (Array.isArray(e.glossary) && e.glossary.length) h += `### 术语表\n\n${e.glossary.map(g=>`${L(g.source||g.term)} → ${L(g.target)}`).join('；')}\n\n`;
  return h;
}
const RENDER = { cs: cardCS, novel: cardNovel, docs: cardDocs, dataset: cardDataset, translate: cardTranslate };

for (const p of PROJS) {
  const dir = path.join(ws, p.dir, 'entries');
  if (!fs.existsSync(dir)) continue;
  const entries = fs.readdirSync(dir).filter(f => f.endsWith('.json'))
    .map(f => { try { return JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch { return null; } }).filter(Boolean);
  const body = entries.map(e => RENDER[p.render](e)).join('\n---\n\n');
  const md = `# ${p.title}（${entries.length} 条）\n\n> 由 kb-suite 五遍流水线生成。条目间以 --- 分隔。\n\n${body}`;
  const outDir = path.join(suite, p.dir, 'content');
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.md'), md, 'utf8');
  console.log(p.dir, entries.length, '条 ->', (Buffer.byteLength(md)/1e6).toFixed(1), 'MB');
}
console.log('完成');
