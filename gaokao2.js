// 扩展:分阶段词汇、完形、七选五、读后续写、模考、错题本、AI 批改
S.wrong = S.wrong || []; S.ai = S.ai || { key: "", model: "gemini-2.0-flash" }; S.vpos = S.vpos || 0;

// ---- AI 批改 ----
async function aiGrade(task, text, full) {
  if (!S.ai.key) throw new Error("请先在首页填写 Gemini API Key");
  const prompt = `你是中国高考英语阅卷老师。请按高考标准(满分${full}分)批改下面的作文。
题目:${task}
学生作文:${text}
请用中文输出:1) 总分及档次;2) 内容/语言/结构三方面评价;3) 找出主要语法或用词错误并给出修改;4) 给出 2-3 处可替换的高级表达;5) 一段修改后的示范版本。`;
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${S.ai.model}:generateContent?key=${encodeURIComponent(S.ai.key)}`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error ? j.error.message : "请求失败");
  return j.candidates[0].content.parts.map(p => p.text).join("");
}
function aiButton(textareaSel, taskText, full, outSel) {
  $(outSel).insertAdjacentHTML("beforebegin", `<button class="btn alt" id="aiBtn">🤖 AI 批改</button>`);
  $("#aiBtn").onclick = async () => {
    const t = $(textareaSel).value.trim(); if (!t) return;
    $(outSel).innerHTML = '<p class="muted">AI 批改中...</p>';
    try { $(outSel).innerHTML = '<div style="white-space:pre-wrap">' + esc(await aiGrade(taskText, t, full)) + "</div>"; bump("write"); }
    catch (e) { $(outSel).innerHTML = '<p class="bad">' + esc(e.message) + "</p>"; }
  };
}

// 记录错题:覆盖 mcCheck
mcCheck = function (prefix, qs, skill, ctx) {
  let right = 0;
  qs.forEach((q, i) => {
    const sel = document.querySelector(`input[name="${prefix}${i}"]:checked`);
    const ok = sel && +sel.value === q.a; if (ok) right++;
    else if (!S.wrong.some(w => w.q === q.q && w.c === (ctx || ""))) S.wrong.push({ q: q.q, c: ctx || "", o: q.o, a: q.a, why: q.why || "" });
    else null;
    $(`#${prefix}fb${i}`).innerHTML = (ok ? '<span class="ok">✔ 正确</span>' : `<span class="bad">✘</span> 正确答案 ${"ABCD"[q.a]}`) + (q.why ? " · " + esc(q.why) : "");
  });
  save(); bump(skill); return right;
};

// ---- 菜单扩展 ----
const GK_MENU = [["listen","听力"],["read","阅读"],["cloze","语法填空"],["wanxing","完形"],["seven","七选五"],["write","应用文"],["cont","读后续写"],["vocab","词汇"],["exam","模考"],["wrong","错题本"]];
pages.gaokao = () => {
  view.innerHTML = `<div class="card"><h3>高考专区</h3>
    ${GK_MENU.map(([k, n]) => `<button class="btn ${k === gkSub ? "" : "alt"}" data-s="${k}">${n}</button>`).join("")}</div><div id="gk"></div>`;
  document.querySelectorAll("[data-s]").forEach(b => b.onclick = () => { gkSub = b.dataset.s; pages.gaokao(); });
  gk[gkSub]();
};

// ---- 分阶段词汇:每天 20 词 ----
gk.vocab = () => {
  const per = 20, total = Math.ceil(GK_VOCAB.length / per), day = Math.min(S.vpos, total - 1);
  const batch = GK_VOCAB.slice(day * per, day * per + per);
  $("#gk").innerHTML = `<div class="card"><h3>高频词 · 第 ${day + 1}/${total} 组</h3>
    <p class="muted">共 ${GK_VOCAB.length} 词,每组 ${per} 个。点词发音。加入后到“复习”里按遗忘曲线背。</p>
    <p>${batch.map(([w, t]) => `<span class="tag word" data-w="${w}">${w} · ${t}</span>`).join(" ")}</p>
    <button class="btn" id="addv">本组加入生词本</button>
    <button class="btn alt" id="prev">上一组</button><button class="btn alt" id="next">下一组</button></div>`;
  $("#addv").onclick = () => { const n = batch.filter(([w, t]) => addCard(w, t)).length; alert(`新增 ${n} 个单词`); bump("read"); };
  $("#prev").onclick = () => { S.vpos = Math.max(0, day - 1); save(); gk.vocab(); };
  $("#next").onclick = () => { S.vpos = Math.min(total - 1, day + 1); save(); gk.vocab(); };
  document.querySelectorAll(".word").forEach(el => el.onclick = () => speak(el.dataset.w, 0.8));
};

// ---- 完形 ----
gk.wanxing = () => {
  $("#gk").innerHTML = `<div class="card"><h3>${GK_CLOZE_MC.title}</h3><p class="big">${esc(GK_CLOZE_MC.text)}</p>
    <p class="muted">技巧:先通读全文抓主线,再看上下文逻辑、固定搭配和词义辨析。</p>
    ${mcHtml("W_", GK_CLOZE_MC.qs)}<button class="btn green" id="k">提交</button> <span id="s"></span></div>`;
  $("#k").onclick = () => $("#s").textContent = `得分 ${mcCheck("W_", GK_CLOZE_MC.qs, "read", "完形")}/${GK_CLOZE_MC.qs.length}`;
};

// ---- 七选五 ----
gk.seven = () => {
  const sel = i => `<select id="sv${i}" style="width:auto"><option value="">--</option>${GK_SEVEN.opts.map((o, j) => `<option value="${j}">${o[0]}</option>`).join("")}</select>`;
  const html = esc(GK_SEVEN.text).replace(/___\((\d)\)___/g, (_, n) => `【${n}】`);
  $("#gk").innerHTML = `<div class="card"><h3>${GK_SEVEN.title}</h3><p class="big">${html}</p>
    <div class="muted">${GK_SEVEN.opts.map(o => `<div>${esc(o)}</div>`).join("")}</div>
    <p>${GK_SEVEN.ans.map((_, i) => `${i + 1}. ${sel(i)}`).join(" &nbsp; ")}</p>
    <button class="btn green" id="k">提交</button> <div id="s"></div>
    <p class="muted">技巧:看空前后句的代词指代、逻辑连接词和段首段尾功能。</p></div>`;
  $("#k").onclick = () => {
    let r = 0, out = [];
    GK_SEVEN.ans.forEach((a, i) => {
      const v = $("#sv" + i).value, ok = v !== "" && +v === a; if (ok) r++;
      out.push(`${i + 1}. ${ok ? '<span class="ok">✔</span>' : `<span class="bad">✘</span> 答案 ${GK_SEVEN.opts[a][0]}`}`);
    });
    $("#s").innerHTML = `得分 ${r}/${GK_SEVEN.ans.length} · ${out.join(" ")}`; bump("read");
  };
};

// ---- 读后续写 ----
gk.cont = () => {
  $("#gk").innerHTML = `<div class="card"><h3>${GK_CONT.title}</h3><p class="big">${esc(GK_CONT.text)}</p>
    <p class="muted">要求:续写两段,共 150 词左右,每段以所给句子开头。<br>${esc(GK_CONT.p1)}<br>${esc(GK_CONT.p2)}</p>
    <textarea id="ct" style="min-height:260px" placeholder="Tom went to the shop every day and ..."></textarea>
    <p><button class="btn" id="cc">基础检查</button></p><div id="cf"></div></div>`;
  aiButton("#ct", GK_CONT.text + " " + GK_CONT.p1 + " " + GK_CONT.p2, 25, "#cf");
  $("#cc").onclick = () => {
    const t = $("#ct").value, n = norm(t).length, paras = t.split(/\n+/).filter(x => x.trim());
    const L = [];
    const chk = (ok, g, b) => L.push(ok ? `<li class="ok">✔ ${g}</li>` : `<li class="bad">✘ ${b}</li>`);
    chk(n >= 130 && n <= 180, `词数 ${n}`, `词数 ${n},建议 150 左右`);
    chk(paras.length === 2, "两段", `现在 ${paras.length} 段,应为 2 段`);
    chk(/^\s*tom went to the shop every day and/i.test(t), "第一段开头正确", "第一段应以所给句子开头");
    chk(/\n\s*months later, a school concert was held and/i.test(t), "第二段开头正确", "第二段应以所给句子开头");
    chk(/\b(heart|eyes|tears|smile|trembl|pound)/i.test(t), "有心理/动作/神态描写", "加入心理、动作、神态描写");
    chk(/\b(realized|learned|understood)\b/i.test(t), "有升华/感悟", "结尾可加入感悟(realize / learn that ...)");
    $("#cf").innerHTML = `<ul>${L.join("")}</ul>`;
  };
};

// ---- 应用文加入 AI 批改 ----
const _gkWrite = gk.write;
gk.write = () => {
  _gkWrite();
  const w = GK_WRITE[new Date().getDate() % GK_WRITE.length];
  aiButton("#gt", w.prompt, 25, "#gf");
};

// ---- 模考:计时 + 综合题 ----
gk.exam = () => {
  const sets = [["L", "听力", GK_LISTEN[0].qs], ["R", "阅读", GK_READ.qs], ["W", "完形", GK_CLOZE_MC.qs]];
  $("#gk").innerHTML = `<div class="card"><h3>模拟考试</h3><p class="muted">听力 + 阅读 + 完形,共 ${sets.reduce((a, s) => a + s[2].length, 0)} 题,限时 15 分钟。错题自动进入错题本。</p>
    <button class="btn" id="go">开始</button></div>`;
  $("#go").onclick = () => {
    let left = 900, timer;
    $("#gk").innerHTML = `<div class="card" style="position:sticky;top:0;z-index:5"><b>剩余时间 <span id="tm"></span></b>
      <button class="btn green" id="sub">交卷</button></div>
      <div class="card"><h3>听力</h3><button class="btn" id="pl">▶ 播放对话</button> ${mcHtml("EL_", sets[0][2])}</div>
      <div class="card"><h3>阅读</h3><p>${esc(GK_READ.text)}</p>${mcHtml("ER_", sets[1][2])}</div>
      <div class="card"><h3>完形</h3><p>${esc(GK_CLOZE_MC.text)}</p>${mcHtml("EW_", sets[2][2])}</div><div id="res"></div>`;
    $("#pl").onclick = () => speakDialog(GK_LISTEN[0].script);
    const tick = () => { $("#tm").textContent = Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0"); if (left-- <= 0) finish(); };
    const finish = () => {
      clearInterval(timer);
      let r = 0, n = 0;
      [["EL_", sets[0][2], "听力"], ["ER_", sets[1][2], "阅读"], ["EW_", sets[2][2], "完形"]].forEach(([p, q, c]) => { r += mcCheck(p, q, "review", c); n += q.length; });
      $("#res").innerHTML = `<div class="card"><h3>成绩:${r}/${n}(折合 150 分制约 ${Math.round(r / n * 150)} 分)</h3></div>`;
      $("#res").scrollIntoView();
    };
    tick(); timer = setInterval(tick, 1000); $("#sub").onclick = finish;
  };
};

// ---- 错题本 ----
gk.wrong = () => {
  if (!S.wrong.length) { $("#gk").innerHTML = '<div class="card">错题本为空 🎉</div>'; return; }
  $("#gk").innerHTML = `<div class="card"><h3>错题本 (${S.wrong.length})</h3>` + S.wrong.map((w, i) => `
    <div class="method"><span class="tag">${esc(w.c || "题目")}</span> <b>${esc(w.q)}</b><br>
    ${w.o.map((o, j) => `<div class="${j === w.a ? "ok" : ""}">${"ABCD"[j]}. ${esc(o)}</div>`).join("")}
    <span class="muted">${esc(w.why)}</span><br><button class="btn alt" data-d="${i}">已掌握,移除</button></div>`).join("") + "</div>";
  document.querySelectorAll("[data-d]").forEach(b => b.onclick = () => { S.wrong.splice(+b.dataset.d, 1); save(); gk.wrong(); });
};

// ---- 首页:AI 设置 ----
const _home = pages.home;
pages.home = () => {
  _home();
  view.insertAdjacentHTML("beforeend", `<div class="card"><h3>AI 批改设置</h3>
    <p class="muted">使用 Google Gemini API。Key 只保存在你浏览器本地,请求直接发给 Google。可在 aistudio.google.com 申请免费 Key。</p>
    <input type="text" id="aik" placeholder="API Key" value="${esc(S.ai.key)}"><p></p>
    <input type="text" id="aim" placeholder="模型名" value="${esc(S.ai.model)}"><p></p>
    <button class="btn" id="aisv">保存</button></div>`);
  $("#aisv").onclick = () => { S.ai = { key: $("#aik").value.trim(), model: $("#aim").value.trim() || "gemini-2.0-flash" }; save(); alert("已保存"); };
};
pages.home();
