// 高考专区页面(依赖 app.js 中的工具函数)
function speakDialog(script, i = 0) {
  if (i >= script.length) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(script[i][1]);
  u.lang = "en-US"; u.rate = rate;
  u.pitch = script[i][0] === "W" ? 1.3 : 0.8;
  u.onend = () => speakDialog(script, i + 1);
  speechSynthesis.speak(u);
}
function mcHtml(prefix, qs) {
  return qs.map((q, i) => `<div style="margin:10px 0"><b>${i + 1}. ${esc(q.q)}</b><br>` +
    q.o.map((o, j) => `<label style="display:block;padding:3px 0"><input type="radio" name="${prefix}${i}" value="${j}"> ${"ABCD"[j]}. ${esc(o)}</label>`).join("") +
    `<div id="${prefix}fb${i}" class="muted"></div></div>`).join("");
}
function mcCheck(prefix, qs, skill) {
  let right = 0;
  qs.forEach((q, i) => {
    const sel = document.querySelector(`input[name="${prefix}${i}"]:checked`);
    const ok = sel && +sel.value === q.a; if (ok) right++;
    $(`#${prefix}fb${i}`).innerHTML = (ok ? '<span class="ok">✔ 正确</span>' : `<span class="bad">✘</span> 正确答案 ${"ABCD"[q.a]}`) + (q.why ? " · " + esc(q.why) : "");
  });
  bump(skill); return right;
}

let gkSub = "listen";
pages.gaokao = () => {
  view.innerHTML = `
  <div class="card"><h3>高考专区</h3>
    <div>${[["listen","听力选择"],["read","阅读理解"],["cloze","语法填空"],["write","应用文写作"],["vocab","高频词"]]
      .map(([k, n]) => `<button class="btn ${k === gkSub ? "" : "alt"}" data-s="${k}">${n}</button>`).join("")}</div>
    <p class="muted">题型对应高考英语:听力 / 阅读理解 / 语法填空 / 应用文写作。</p></div>
  <div id="gk"></div>`;
  document.querySelectorAll("[data-s]").forEach(b => b.onclick = () => { gkSub = b.dataset.s; pages.gaokao(); });
  gk[gkSub]();
};

const gk = {};
gk.listen = () => {
  $("#gk").innerHTML = GK_LISTEN.map((d, di) => `
    <div class="card"><h3>${d.title}</h3>
      <button class="btn" data-pl="${di}">▶ 播放(真题只放两遍)</button> ${speedCtl()}
      <details><summary class="muted">听完再展开原文</summary>${d.script.map(l => `<p>${l[0] === "W" ? "W" : "M"}: ${esc(l[1])}</p>`).join("")}</details>
      ${mcHtml("L" + di + "_", d.qs)}
      <button class="btn green" data-ck="${di}">提交</button> <span id="Lsc${di}"></span></div>`).join("");
  bindSpeed();
  document.querySelectorAll("[data-pl]").forEach(b => b.onclick = () => speakDialog(GK_LISTEN[b.dataset.pl].script));
  document.querySelectorAll("[data-ck]").forEach(b => b.onclick = () => {
    const di = b.dataset.ck, d = GK_LISTEN[di];
    $("#Lsc" + di).textContent = `得分 ${mcCheck("L" + di + "_", d.qs, "listen")}/${d.qs.length}`;
  });
};
gk.read = () => {
  $("#gk").innerHTML = `<div class="card"><h3>${GK_READ.title}</h3><p class="big">${esc(GK_READ.text)}</p>
    <p class="muted">技巧:先读题干定位关键词,再回原文找答案;主旨题看首尾句。</p>
    ${mcHtml("R_", GK_READ.qs)}<button class="btn green" id="rk">提交</button> <span id="rsc"></span></div>`;
  $("#rk").onclick = () => $("#rsc").textContent = `得分 ${mcCheck("R_", GK_READ.qs, "read")}/${GK_READ.qs.length}`;
};
gk.cloze = () => {
  $("#gk").innerHTML = `<div class="card"><h3>语法填空</h3>` + GK_CLOZE.map((c, i) => `
    <p>${i + 1}. ${esc(c.s)}<br><input type="text" id="c${i}" style="width:200px">
    <button class="btn" data-cc="${i}">检查</button> <span id="cf${i}"></span></p>`).join("") + `</div>`;
  document.querySelectorAll("[data-cc]").forEach(b => b.onclick = () => {
    const i = b.dataset.cc, c = GK_CLOZE[i], v = $("#c" + i).value.trim().toLowerCase();
    $("#cf" + i).innerHTML = c.a.includes(v) ? '<span class="ok">✔</span>' : `<span class="bad">✘</span> 答案: ${esc(c.a[0])}`;
    $("#cf" + i).innerHTML += ` <span class="muted">${esc(c.tip)}</span>`;
    bump("review");
  });
};
gk.write = () => {
  const i = new Date().getDate() % GK_WRITE.length, w = GK_WRITE[i];
  $("#gk").innerHTML = `<div class="card"><h3>应用文 · ${w.title}</h3><p>${esc(w.prompt)}</p>
    <div class="muted">${GK_TEMPLATE.map(t => `<div class="method">${esc(t)}</div>`).join("")}</div>
    <textarea id="gt" style="min-height:220px" placeholder="Dear Jim, ..."></textarea>
    <p><button class="btn" id="gc">评分检查</button> <button class="btn green" id="gs">保存到日记</button></p><div id="gf"></div></div>`;
  $("#gc").onclick = () => {
    const t = $("#gt").value, n = norm(t).length, items = [];
    const chk = (ok, good, bad) => items.push(ok ? `<li class="ok">✔ ${good}</li>` : `<li class="bad">✘ ${bad}</li>`);
    chk(n >= 90 && n <= 130, `词数 ${n}(合适)`, `词数 ${n},建议 100 左右(90-130)`);
    chk(/^\s*dear\s/i.test(t), "有称呼 Dear...", "缺少称呼 Dear ...,");
    chk(/yours[\s\S]*li hua\s*$/i.test(t.trim()), "结尾署名 Yours, Li Hua", "结尾缺少 Yours, Li Hua(不要写真实姓名)");
    chk(/\b(which|who|whom|whose|where|that)\b/i.test(t), "使用了从句", "尝试用定语从句/宾语从句");
    chk(/not only[\s\S]*but also|\bnot just\b/i.test(t), "使用 not only...but also", "可尝试 not only...but also 高级句型");
    chk(/\bit is\b[\s\S]{0,30}\bthat\b|\bit was\b[\s\S]{0,30}\bthat\b/i.test(t), "使用了 It is...that 句型", "可尝试强调句/形式主语");
    chk(/\b\w+ing\b[^.]*,|\b(having|to be|being)\b/i.test(t), "使用了非谓语结构", "可尝试分词/不定式作状语");
    chk(/\b(firstly|besides|what's more|moreover|in addition|therefore|however|finally)\b/i.test(t), "使用了连接词", "加入 besides / however / therefore 等连接词");
    const vocabUsed = GK_VOCAB.filter(([w]) => new RegExp("\\b" + w, "i").test(t)).map(v => v[0]);
    $("#gf").innerHTML = `<ul>${items.join("")}</ul>` + (vocabUsed.length ? `<p>用到高频词:${vocabUsed.map(x => `<span class="tag">${esc(x)}</span>`).join("")}</p>` : "");
  };
  $("#gs").onclick = () => { const t = $("#gt").value.trim(); if (!t) return; S.journal.push({ d: today(), t: `[${w.title}] ` + t }); save(); bump("write"); alert("已保存"); };
};
gk.vocab = () => {
  $("#gk").innerHTML = `<div class="card"><h3>高考高频词 (${GK_VOCAB.length})</h3>
    <button class="btn" id="addv">全部加入生词本(之后在“复习”里背)</button>
    <p>${GK_VOCAB.map(([w, t]) => `<span class="tag word" data-w="${w}">${w} · ${t}</span>`).join(" ")}</p></div>`;
  $("#addv").onclick = () => { const n = GK_VOCAB.filter(([w, t]) => addCard(w, t)).length; alert(`新增 ${n} 个单词`); bump("read"); };
  document.querySelectorAll(".word").forEach(el => el.onclick = () => speak(el.dataset.w, 0.8));
};
