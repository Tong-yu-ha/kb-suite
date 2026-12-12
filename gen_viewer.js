#!/usr/bin/env node
// 生成各项目的 content/index.html（内嵌条目，双击即读）+ 根 index.html
const fs = require('fs');
const path = require('path');
const ws = 'D:/我的/文档/deepseek-harness/default-workspace';
const suite = ws + '/kb-suite';

const PROJS = [
  { dir: 'kb-cs',       title: '计算机科学百科',   render: 'cs' },
  { dir: 'kb-novel',    title: '长篇连载小说',     render: 'novel' },
  { dir: 'kb-docs',     title: '代码文档化',       render: 'docs' },
  { dir: 'kb-dataset',  title: '合成数据集',       render: 'dataset' },
  { dir: 'kb-translate',title: '语料译文（实例1）', render: 'translate' },
  { dir: 'kb-translate2',title: '语料译文（实例2）',render: 'translate' },
  { dir: 'kb-translate3',title: '语料译文（实例3）',render: 'translate' },
  { dir: 'kb-translate4',title: '语料译文（实例4）',render: 'translate' },
];

function cardCS(e) {
  let h = `<h2>${e.title}</h2><p class="cat">${e.category||''}</p>`;
  if (e.definition) h += `<h3>定义</h3><p>${String(e.definition||'').replace(/\n/g,'<br>')}</p>`;
  if (e.mechanism) h += `<h3>机制</h3><p>${String(e.mechanism||'').replace(/\n/g,'<br>')}</p>`;
  if (Array.isArray(e.examples)) h += `<h3>实例</h3>` + e.examples.map(x=>`<p>• <b>${x.name||''}</b>：${String(x.detail||'').replace(/\n/g,'<br>')}</p>`).join('');
  if (Array.isArray(e.qa)) h += `<h3>问答</h3>` + e.qa.map(q=>`<p><b>Q：</b>${String(q.q||'').replace(/\n/g,'<br>')}<br><b>A：</b>${String(q.a||'').replace(/\n/g,'<br>')}</p>`).join('');
  if (Array.isArray(e.misconceptions)) h += `<h3>常见误解</h3>` + e.misconceptions.map(m=>`<p><b>误：</b>${String(m.wrong||'')}<br><b>因：</b>${String(m.why||'')}</p>`).join('');
  return h;
}
function cardNovel(e) {
  let h = `<h2>${e.title}</h2>`;
  if (e.text) h += `<p>${String(e.text||'').replace(/\n/g,'<br>')}</p>`;
  if (e.foreshadow?.length) h += `<h3>本章埋的伏笔</h3><p>${e.foreshadow.join('；')}</p>`;
  return h;
}
function cardDocs(e) {
  let h = `<h2>${e.title}</h2>`;
  if (e.purpose) h += `<h3>用途</h3><p>${String(e.purpose||'').replace(/\n/g,'<br>')}</p>`;
  if (Array.isArray(e.params)) h += `<h3>参数</h3>` + e.params.map(p=>`<p><b>${p.name}</b>（${p.type||''}）：${String(p.detail||'')}</p>`).join('');
  if (Array.isArray(e.edges)) h += `<h3>边界</h3><p>${e.edges.map(String).join('<br>')}</p>`;
  return h;
}
function cardDataset(e) {
  let h = `<h2>${e.title}</h2><p class="cat">${e.task_type||''} · ${e.domain||''} · ${e.difficulty||''}</p>`;
  if (e.prompt) h += `<h3>题面</h3><p>${String(e.prompt||'').replace(/\n/g,'<br>')}</p>`;
  if (e.answer) h += `<h3>参考答案</h3><p>${String(e.answer||'').replace(/\n/g,'<br>')}</p>`;
  if (Array.isArray(e.rubric)) h += `<h3>评分点</h3><p>${e.rubric.map(r=>r.point||r).join('<br>')}</p>`;
  return h;
}
function cardTranslate(e) {
  let h = `<h2>${e.title||e.id}</h2>`;
  if (e.translation) h += `<h3>译文</h3><p>${String(e.translation||'').replace(/\n/g,'<br>')}</p>`;
  if (Array.isArray(e.glossary) && e.glossary.length) h += `<h3>术语表</h3><p>${e.glossary.map(g=>`${g.source||g.term} → ${g.target}`).join('；')}</p>`;
  return h;
}
const RENDER = { cs: cardCS, novel: cardNovel, docs: cardDocs, dataset: cardDataset, translate: cardTranslate };

for (const p of PROJS) {
  const dir = path.join(ws, p.dir, 'entries');
  if (!fs.existsSync(dir)) continue;
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.json'));
  const entries = files.map(f => { try { return JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch { return null; } }).filter(Boolean);
  const cards = entries.map(e => RENDER[p.render](e)).join('\n');
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${p.title}</title>
<style>body{font-family:"Microsoft YaHei",sans-serif;max-width:860px;margin:0 auto;padding:24px;background:#fafafa;color:#222}
h1{border-bottom:3px solid #4a90d9;padding-bottom:8px}h2{color:#2c5f8a;margin-top:32px;border-left:4px solid #4a90d9;padding-left:10px}
h3{color:#555;margin-top:18px}p{line-height:1.7}.cat{color:#999;font-size:13px}a{color:#4a90d9}</style></head>
<body><h1>${p.title}（${entries.length} 条）</h1>${cards}
</body></html>`;
  const outDir = path.join(suite, p.dir, 'content');
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
  console.log(p.dir, entries.length, '条 ->', (Buffer.byteLength(html)/1e6).toFixed(1), 'MB');
}
// 根入口
const links = PROJS.filter(p => fs.existsSync(path.join(suite, p.dir, 'content', 'index.html')))
  .map(p => `<li><a href="${p.dir}/content/index.html">${p.title}</a></li>`).join('\n');
fs.writeFileSync(path.join(suite, 'index.html'),
  `<!DOCTYPE html><html><head><meta charset="utf-8"><title>kb-suite 产物阅读器</title>
<style>body{font-family:"Microsoft YaHei",sans-serif;max-width:600px;margin:40px auto;padding:0 20px}h1{color:#2c5f8a}li{font-size:18px;margin:10px 0}a{color:#4a90d9;text-decoration:none}li a:hover{text-decoration:underline}</style></head>
<body><h1>kb-suite 产物阅读器</h1><ul>${links}</ul></body></html>`, 'utf8');
console.log('根 index.html 完成');
