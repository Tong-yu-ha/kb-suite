const fs = require('fs');
const path = require('path');
const ws = 'D:/我的/文档/deepseek-harness/default-workspace';
const OUT = ws + '/kb-suite/READ.html';

const L = v => String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function novelCard(e) {
  return { t: L(e.title || e.id), h: `<h2>${L(e.title || e.id)}</h2>` + (e.text ? `<div class="ch">${L(e.text).replace(/\n/g, '<br>')}</div>` : '<p class="dim">（无正文）</p>') };
}
function csCard(e) {
  let h = `<h2>${L(e.title || e.id)}</h2>`;
  if (e.definition) h += `<h3>定义</h3><p>${L(e.definition).replace(/\n/g, '<br>')}</p>`;
  if (e.mechanism) h += `<h3>机制</h3><p>${L(e.mechanism).replace(/\n/g, '<br>')}</p>`;
  if (Array.isArray(e.examples)) h += `<h3>实例</h3>` + e.examples.filter(x => x && x.detail).map(x => `<p>• <b>${L(x.name)}</b>：${L(x.detail).replace(/\n/g, '<br>')}</p>`).join('');
  if (Array.isArray(e.qa)) h += `<h3>问答</h3>` + e.qa.filter(q => q && q.q).map(q => `<p><b>Q：</b>${L(q.q).replace(/\n/g, '<br>')}<br><b>A：</b>${L(q.a).replace(/\n/g, '<br>')}</p>`).join('');
  return { t: L(e.title || e.id), h };
}
function dsCard(e) {
  let h = `<h2>${L(e.title || e.id)}</h2><p class="dim">${[e.task_type, e.domain, e.difficulty].filter(Boolean).map(L).join(' · ')}</p>`;
  if (e.prompt) h += `<h3>题面</h3><p>${L(e.prompt).replace(/\n/g, '<br>')}</p>`;
  if (e.answer) h += `<h3>参考答案</h3><p>${L(e.answer).replace(/\n/g, '<br>')}</p>`;
  return { t: L(e.title || e.id), h };
}
function trCard(e) {
  let h = `<h2>${L(e.title || e.id)}</h2>`;
  if (e.translation) h += `<h3>译文</h3><p>${L(e.translation).replace(/\n/g, '<br>')}</p>`;
  return { t: L(e.title || e.id), h };
}

const SECTIONS = [
  { key: 'novel', name: '小说·奇幻', dir: 'kb-novel', card: novelCard },
  { key: 'novel2', name: '小说·科幻', dir: 'kb-novel2', card: novelCard },
  { key: 'novel3', name: '小说·悬疑', dir: 'kb-novel3', card: novelCard },
  { key: 'novel4', name: '小说·武侠', dir: 'kb-novel4', card: novelCard },
  { key: 'cs', name: '百科', dir: 'kb-cs', card: csCard },
  { key: 'dataset', name: '数据集', dir: 'kb-dataset', card: dsCard },
  { key: 'tr2', name: '译文·实例2', dir: 'kb-translate2', card: trCard },
  { key: 'tr3', name: '译文·实例3', dir: 'kb-translate3', card: trCard },
  { key: 'tr4', name: '译文·实例4', dir: 'kb-translate4', card: trCard },
];

const data = {};
for (const s of SECTIONS) {
  const dir = path.join(ws, s.dir, 'entries');
  if (!fs.existsSync(dir)) continue;
  const items = [];
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith('.json')) continue;
    try {
      const e = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
      const c = s.card(e);
      if (c.t && c.h.length > 120) items.push(c);
    } catch {}
  }
  data[s.key] = { name: s.name, items };
  console.log(s.name, items.length, '条');
}

// arena
const st = fs.readdirSync(ws + '/kb-arena').filter(f => /^state_r\d+\.json$/.test(f)).sort().pop();
if (st) {
  const arts = JSON.parse(fs.readFileSync(ws + '/kb-arena/' + st, 'utf8'));
  const items = Object.values(arts).filter(a => (a.text || '').length > 120)
    .map(a => ({ t: L(a.title || a.id), h: `<h2>${L(a.title || a.id)}</h2><div class="ch">${L(a.text).replace(/\n/g, '<br>')}</div>` }));
  data['arena'] = { name: '评审场', items };
  console.log('评审场', items.length, '篇');
}

fs.writeFileSync(ws + '/kb-suite/_reader_data.json', JSON.stringify(data), 'utf8');
console.log('数据就绪，总大小', (Buffer.byteLength(JSON.stringify(data)) / 1e6).toFixed(1), 'MB');
