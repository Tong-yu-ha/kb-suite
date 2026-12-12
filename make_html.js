const fs = require('fs');
const ws = 'D:/我的/文档/deepseek-harness/default-workspace/kb-suite';
const data = JSON.parse(fs.readFileSync(ws + '/_reader_data.json', 'utf8'));

const sections = Object.entries(data).map(([k, s]) => ({ key: k, name: s.name, items: s.items }));

const html = `<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><title>kb-suite 阅读器</title>
<style>
:root{--bg:#0b0f1a;--panel:#111827;--card:#0f172a;--line:#1e293b;--txt:#e2e8f0;--dim:#64748b;--acc:#22d3ee;--acc2:#a78bfa;--ok:#34d399}
*{box-sizing:border-box;margin:0;padding:0}
body{background:var(--bg);color:var(--txt);font-family:"Microsoft YaHei","PingFang SC",sans-serif;height:100vh;display:flex;overflow:hidden}
#side{width:300px;min-width:300px;background:var(--panel);border-right:1px solid var(--line);display:flex;flex-direction:column}
#side header{padding:18px 16px 10px;border-bottom:1px solid var(--line)}
#side header h1{font-size:17px;color:var(--acc);letter-spacing:1px}
#side header p{font-size:11px;color:var(--dim);margin-top:4px}
#search{padding:10px 12px}
#search input{width:100%;background:var(--card);border:1px solid var(--line);color:var(--txt);padding:9px 12px;border-radius:8px;font-size:13px;outline:none}
#search input:focus{border-color:var(--acc)}
#nav{flex:1;overflow-y:auto;padding:4px 0 20px}
.sec{margin-bottom:6px}
.sec>button{width:100%;text-align:left;background:none;border:none;color:var(--acc2);font-size:13px;font-weight:600;padding:10px 16px;cursor:pointer;display:flex;justify-content:space-between}
.sec>button:hover{background:var(--card)}
.sec>button .n{color:var(--dim);font-size:11px}
.sec .items{display:none}
.sec.open .items{display:block}
.item{display:block;width:100%;text-align:left;background:none;border:none;border-left:2px solid transparent;color:var(--txt);font-size:13px;padding:7px 16px 7px 22px;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.item:hover{background:var(--card);border-left-color:var(--acc)}
.item.sel{background:var(--card);border-left-color:var(--acc);color:var(--acc)}
#main{flex:1;display:flex;flex-direction:column;overflow:hidden}
#bar{padding:12px 24px;border-bottom:1px solid var(--line);display:flex;align-items:center;gap:12px;background:var(--panel)}
#bar .crumb{font-size:12px;color:var(--dim)}
#bar .title{font-size:15px;color:var(--txt);font-weight:600}
#bar .count{margin-left:auto;font-size:12px;color:var(--dim)}
#content{flex:1;overflow-y:auto;padding:28px 34px 60px}
#content h2{font-size:21px;color:var(--acc);margin-bottom:18px;padding-bottom:10px;border-bottom:1px solid var(--line)}
#content h3{font-size:14px;color:var(--acc2);margin:22px 0 8px;letter-spacing:1px}
#content p{line-height:1.85;font-size:14.5px;margin-bottom:12px;color:#cbd5e1}
#content .ch{white-space:pre-wrap;line-height:2;font-size:15px;color:#e2e8f0}
#content .dim{color:var(--dim)}
#empty{color:var(--dim);text-align:center;padding:80px 0;font-size:14px}
::-webkit-scrollbar{width:9px}::-webkit-scrollbar-thumb{background:var(--line);border-radius:5px}
</style></head>
<body>
<div id="side">
  <header><h1>kb-suite 阅读器</h1><p>百科 · 数据集 · 四部小说 · 译文 · 评审场</p></header>
  <div id="search"><input id="q" placeholder="搜索标题…"></div>
  <nav id="nav"></nav>
</div>
<div id="main">
  <div id="bar"><span class="crumb" id="crumb"></span><span class="title" id="barTitle"></span><span class="count" id="count"></span></div>
  <div id="content"><div id="empty">← 从左侧选一条开始读</div></div>
</div>
<script>
var DATA = ${JSON.stringify(sections)};
var nav = document.getElementById('nav'), crumb = document.getElementById('crumb'),
    barTitle = document.getElementById('barTitle'), count = document.getElementById('count'),
    content = document.getElementById('content'), q = document.getElementById('q');
var cur = null;

DATA.forEach(function(s){
  var sec = document.createElement('div'); sec.className = 'sec';
  var btn = document.createElement('button');
  btn.innerHTML = s.name + ' <span class="n">' + s.items.length + '</span>';
  btn.onclick = function(){ sec.classList.toggle('open'); };
  sec.appendChild(btn);
  var box = document.createElement('div'); box.className = 'items';
  s.items.forEach(function(it){
    var b = document.createElement('button'); b.className = 'item'; b.textContent = it.t;
    b.onclick = function(){ show(s, it, b); };
    box.appendChild(b);
    it._btn = b; it._sec = s;
  });
  sec.appendChild(box); nav.appendChild(sec);
});
document.querySelector('.sec').classList.add('open');

function esc(s){ return s; }
function show(s, it, btn){
  document.querySelectorAll('.item.sel').forEach(function(b){ b.classList.remove('sel'); });
  btn.classList.add('sel');
  cur = it;
  crumb.textContent = s.name;
  barTitle.textContent = it.t;
  count.textContent = '';
  content.innerHTML = it.h;
  content.scrollTop = 0;
}
q.oninput = function(){
  var v = q.value.trim().toLowerCase();
  var total = 0;
  DATA.forEach(function(s){
    var sec = nav.children[DATA.indexOf(s)];
    var box = sec.querySelector('.items');
    box.innerHTML = '';
    var shown = 0;
    s.items.forEach(function(it){
      if (!v || it.t.toLowerCase().indexOf(v) >= 0){
        var b = document.createElement('button'); b.className = 'item'; b.textContent = it.t;
        b.onclick = function(){ show(s, it, b); };
        box.appendChild(b); shown++;
      }
    });
    sec.querySelector('.n').textContent = shown;
    sec.classList.toggle('open', shown > 0 && v !== '');
    total += shown;
  });
  count.textContent = v ? ('匹配 ' + total) : '';
  if (v && total === 0){ content.innerHTML = '<div id="empty">没有匹配的条目</div>'; }
  else if (!v){ content.innerHTML = '<div id="empty">← 从左侧选一条开始读</div>'; }
};
</script>
</body></html>`;

fs.writeFileSync(ws + '/READ.html', html, 'utf8');
console.log('READ.html 生成完成:', (Buffer.byteLength(html) / 1e6).toFixed(1), 'MB');
