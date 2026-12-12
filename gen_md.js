#!/usr/bin/env node
// 生成可读产物：每条目一个 md 文件 + 目录导航 index.md（GitHub 上翻页友好）
const fs = require('fs');
const path = require('path');
const ws = 'D:/我的/文档/deepseek-harness/default-workspace';
const suite = ws + '/kb-suite';

const PROJS = [
  { dir: 'kb-cs',        title: '计算机科学百科', render: 'cs',     field: 'category' },
  { dir: 'kb-novel',     title: '长篇连载小说·奇幻',   render: 'novel',  field: null },
  { dir: 'kb-novel2',    title: '长篇连载小说·科幻',   render: 'novel',  field: null },
  { dir: 'kb-novel3',    title: '长篇连载小说·悬疑',   render: 'novel',  field: null },
  { dir: 'kb-novel4',    title: '长篇连载小说·武侠',   render: 'novel',  field: null },
  { dir: 'kb-docs',      title: '代码文档化',     render: 'docs',   field: 'category' },
  { dir: 'kb-dataset',   title: '合成数据集',     render: 'dataset',field: 'category' },
  { dir: 'kb-translate', title: '语料译文·实例1', render: 'translate',field: null },
  { dir: 'kb-translate2',title: '语料译文·实例2', render: 'translate',field: null },
  { dir: 'kb-translate3',title: '语料译文·实例3', render: 'translate',field: null },
  { dir: 'kb-translate4',title: '语料译文·实例4', render: 'translate',field: null },
];

const L = v => String(v == null ? '' : v).trim();

function bodyCS(e) {
  let h = `## ${L(e.title)}\n\n`;
  if (e.definition) h += `### 定义\n\n${L(e.definition)}\n\n`;
  if (e.mechanism) h += `### 机制\n\n${L(e.mechanism)}\n\n`;
  if (Array.isArray(e.examples) && e.examples.length) h += `### 实例\n\n` + e.examples.filter(x=>x&&x.detail).map(x=>`- **${L(x.name)}**：${L(x.detail)}`).join('\n') + '\n\n';
  if (Array.isArray(e.qa) && e.qa.length) h += `### 问答\n\n` + e.qa.filter(q=>q&&q.q).map(q=>`**${L(q.q)}**\n\n${L(q.a)}`).join('\n\n') + '\n\n';
  if (Array.isArray(e.misconceptions) && e.misconceptions.length) h += `### 常见误解\n\n` + e.misconceptions.filter(m=>m&&m.why).map(m=>`- **误**：${L(m.wrong)}\n  - **因**：${L(m.why)}`).join('\n') + '\n\n';
  return h.trim() || '_（结构化条目，无长文本）_';
}
function bodyNovel(e) {
  let h = `## ${L(e.title)}\n\n${L(e.text) || '_（无正文）_'}\n\n`;
  if (e.foreshadow?.length) h += `*本章伏笔：${e.foreshadow.map(L).join('；')}*\n`;
  return h.trim();
}
function bodyDocs(e) {
  let h = `## ${L(e.title)}\n\n`;
  if (e.purpose) h += `### 用途\n\n${L(e.purpose)}\n\n`;
  if (Array.isArray(e.params)) h += `### 参数\n\n` + e.params.filter(p=>p&&p.detail).map(p=>`- **${L(p.name)}**（${L(p.type)}）：${L(p.detail)}`).join('\n') + '\n\n';
  if (Array.isArray(e.edges) && e.edges.filter(Boolean).length) h += `### 边界\n\n${e.edges.map(L).join('\n')}\n\n`;
  if (Array.isArray(e.examples) && e.examples.length) h += `### 示例\n\n` + e.examples.filter(x=>x&&x.detail).map(x=>`- **${L(x.name)}**：${L(x.detail)}`).join('\n') + '\n\n';
  return h.trim() || '_（结构化条目，无长文本）_';
}
function bodyDataset(e) {
  let h = `## ${L(e.title)}\n\n*${[e.task_type, e.domain, e.difficulty].filter(Boolean).map(L).join(' · ')}*\n\n`;
  if (e.prompt) h += `### 题面\n\n${L(e.prompt)}\n\n`;
  if (e.answer) h += `### 参考答案\n\n${L(e.answer)}\n\n`;
  if (Array.isArray(e.rubric) && e.rubric.length) h += `### 评分点\n\n${e.rubric.map(r=>`- ${L(r.point||r)}`).join('\n')}\n\n`;
  return h.trim() || '_（结构化条目，无长文本）_';
}
function bodyTranslate(e) {
  let h = `## ${L(e.title || e.id)}\n\n`;
  if (e.translation) h += `### 译文\n\n${L(e.translation)}\n\n`;
  if (Array.isArray(e.glossary) && e.glossary.length) h += `### 术语表\n\n${e.glossary.map(g=>`- ${L(g.source||g.term)} → ${L(g.target)}`).join('\n')}\n\n`;
  if (e.back_check) h += `### 回译核查\n\n${L(e.back_check)}\n\n`;
  return h.trim() || '_（无译文）_';
}
const BODY = { cs: bodyCS, novel: bodyNovel, docs: bodyDocs, dataset: bodyDataset, translate: bodyTranslate };

function fname(e, i) {
  const base = L(e.id || e.title || ('item-' + i)).replace(/[\\/:*?"<>|\s]+/g, '').slice(0, 60) || ('item-' + i);
  return base + '.md';
}

for (const p of PROJS) {
  const srcDir = path.join(ws, p.dir, 'entries');
  const outDir = path.join(suite, p.dir, 'content', 'entries');
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });
  if (!fs.existsSync(srcDir)) { console.log(p.dir, 'skip'); continue; }
  const entries = fs.readdirSync(srcDir).filter(f => f.endsWith('.json'))
    .map(f => { try { return JSON.parse(fs.readFileSync(path.join(srcDir, f), 'utf8')); } catch { return null; } }).filter(Boolean)
    .filter(e => L(e.title) !== 'ch-XXX' && L(e.title) !== '...' && (L(e.text || e.definition || e.purpose || e.prompt || e.translation).length > 80));

  // 1) 每条目一个 md
  const written = [];
  entries.forEach((e, i) => {
    const md = `# ${L(e.title || e.id)}\n\n` + BODY[p.render](e);
    fs.writeFileSync(path.join(outDir, fname(e, i)), md, 'utf8');
    written.push({ e, file: fname(e, i) });
  });

  // 2) 目录导航 index.md（按 category 分组）
  let toc = `# ${p.title}（${written.length} 条）\n\n`;
  if (p.field) {
    const groups = {};
    for (const w of written) {
      let g = L(w.e[p.field]);
      if (p.field === '卷号') {
        const m = L(w.e.id).match(/^b(\d+)-/);
        g = m ? `第${m[1]}部` : L(w.e.act || '其他');
      }
      if (!g) g = '其他';
      (groups[g] = groups[g] || []).push(w);
    }
    for (const [g, items] of Object.entries(groups)) {
      toc += `\n## ${g}\n\n`;
      toc += '| 条目 | 链接 |\n|---|---|\n';
      for (const w of items) toc += `| ${L(w.e.title || w.e.id)} | [打开](entries/${w.file}) |\n`;
    }
  } else {
    toc += '| # | 标题 | 链接 |\n|---|---|---|\n';
    written.forEach((w, i) => toc += `| ${i + 1} | ${L(w.e.title || w.e.id)} | [打开](entries/${w.file}) |\n`);
  }
  fs.writeFileSync(path.join(suite, p.dir, 'content', 'index.md'), toc, 'utf8');
  console.log(p.dir, written.length, '条 -> 目录 +', written.length, '个文件');
}
console.log('完成');
