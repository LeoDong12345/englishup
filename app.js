// ---------- 状态 ----------
const KEY = "englishup_v1";
let S = JSON.parse(localStorage.getItem(KEY) || "null") || { cards: [], log: {}, journal: [] };
const save = () => localStorage.setItem(KEY, JSON.stringify(S));
const today = () => new Date().toISOString().slice(0, 10);
function bump(k) {
  const d = today();
  S.log[d] = S.log[d] || { listen: 0, speak: 0, read: 0, write: 0, review: 0 };
  S.log[d][k]++; save(); renderStreak();
}
function streak() {
  let n = 0, d = new Date();
  if (!S.log[d.toISOString().slice(0, 10)]) d.setDate(d.getDate() - 1);
  while (S.log[d.toISOString().slice(0, 10)]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
function renderStreak() { document.getElementById("streak").textContent = "🔥 连续 " + streak() + " 天"; }

// ---------- 工具 ----------
const $ = (s, r = document) => r.querySelector(s);
const view = $("#view");
const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const norm = s => s.toLowerCase().replace(/[^a-z0-9' ]/g, " ").split(/\s+/).filter(Boolean);
const IS_IOS = /iPad|iPhone|iPod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const _ttsEl = (() => {
  const a = document.createElement("audio");
  a.setAttribute("playsinline", "");
  a.setAttribute("webkit-playsinline", "");
  a.preload = "auto";
  a.referrerPolicy = "no-referrer";
  a.style.display = "none";
  document.body.appendChild(a);
  return a;
})();
let rate = 1, _audioCtx = null, _unlocked = false, _ttsSeq = 0, _ttsWatch = 0, _onlineFails = 0;
function _unlockAudio(skipElem) {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) {
      if (!_audioCtx) _audioCtx = new AC();
      if (_audioCtx.state === "suspended") _audioCtx.resume();
    }
  } catch (e) {}
  if (!_unlocked && !skipElem) {
    _unlocked = true;
    try {
      _ttsEl.src = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";
      const p = _ttsEl.play(); if (p && p.catch) p.catch(() => {});
    } catch (e) {}
  } else if (skipElem) _unlocked = true;
}
["touchend", "click"].forEach(ev => document.addEventListener(ev, () => { if (!_unlocked) _unlockAudio(false); }, { passive: true }));

function speak(text, r) {
  text = String(text || "").trim();
  if (!text) return;
  const seq = ++_ttsSeq, spd = r || rate;
  clearTimeout(_ttsWatch);
  _unlockAudio(true);
  try { _ttsEl.pause(); } catch (e) {}
  try { if (window.speechSynthesis && (speechSynthesis.speaking || speechSynthesis.pending)) speechSynthesis.cancel(); } catch (e) {}
  const speakLocal = () => {
    if (!window.speechSynthesis) return;
    try {
      if (speechSynthesis.paused) speechSynthesis.resume();
      if (speechSynthesis.speaking || speechSynthesis.pending) speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "en-US"; u.rate = spd; u.volume = 1;
      if (!IS_IOS) {
        const vs = speechSynthesis.getVoices().filter(v => /^en(-|_|$)/i.test(v.lang));
        const best = vs.sort((a, b) => (/Google US|Natural|Enhanced|Premium|Samantha|Ava|Alex/i.test(b.name) ? 1 : 0) - (/Google US|Natural|Enhanced|Premium|Samantha|Ava|Alex/i.test(a.name) ? 1 : 0))[0];
        if (best) u.voice = best;
      }
      speechSynthesis.speak(u);
    } catch (e) {}
  };
  const playUrl = (url, onFail) => {
    clearTimeout(_ttsWatch);
    let done = false;
    const finish = ok => {
      if (done || seq !== _ttsSeq) return;
      done = true; clearTimeout(_ttsWatch);
      _ttsEl.onplaying = null; _ttsEl.onerror = null;
      if (!ok) onFail();
    };
    _ttsEl.onplaying = () => { _onlineFails = 0; finish(true); };
    _ttsEl.onerror = () => finish(false);
    _ttsWatch = setTimeout(() => finish(false), 2200);
    try {
      _ttsEl.src = url;
      _ttsEl.playbackRate = spd;
      const p = _ttsEl.play();
      if (p && p.catch) p.catch(err => { if (err && err.name !== "AbortError") finish(false); });
    } catch (e) { finish(false); }
  };
  if (localStorage.ttsMode === "local" || navigator.onLine === false || _onlineFails >= 3 || text.length > 220) {
    speakLocal();
    return;
  }
  const yd = "https://dict.youdao.com/dictvoice?type=2&audio=" + encodeURIComponent(text);
  const gg = "https://translate.google.com/translate_tts?ie=UTF-8&q=" + encodeURIComponent(text) + "&tl=en&client=tw-ob";
  playUrl(yd, () => { _onlineFails++; playUrl(gg, () => { _onlineFails++; speakLocal(); }); });
}
function diffWords(target, said) {
  const t = norm(target), s = new Set(norm(said));
  let hit = 0;
  const html = t.map(w => { const ok = s.has(w); if (ok) hit++; return `<span class="${ok ? "ok" : "bad"}">${esc(w)}</span>`; }).join(" ");
  return { html, score: t.length ? Math.round(100 * hit / t.length) : 0 };
}
const lessonOpts = sel => LESSONS.map(l => `<option value="${l.id}" ${l.id == sel ? "selected" : ""}>${l.level} · ${l.title}</option>`).join("");
const getLesson = id => LESSONS.find(l => l.id == id) || LESSONS[0];
let cur = { lesson: 1 };
function speedCtl() {
  return `速度 <select id="spd" style="width:auto"><option value="0.6">慢 0.6x</option><option value="0.8">较慢 0.8x</option><option value="1" selected>正常</option></select>`;
}
function bindSpeed() { const e = $("#spd"); if (e) { e.value = rate; e.onchange = () => rate = +e.value; } }

// ---------- 间隔复习 (SM-2) ----------
function addCard(w, t) {
  if (S.cards.some(c => c.w.toLowerCase() === w.toLowerCase())) return false;
  S.cards.push({ w, t, ef: 2.5, iv: 0, reps: 0, due: today() });
  save(); return true;
}
function grade(card, q) { // q: 0 忘记 3 模糊 5 记得
  if (q < 3) { card.reps = 0; card.iv = 1; }
  else {
    card.reps++;
    card.iv = card.reps === 1 ? 1 : card.reps === 2 ? 3 : Math.round(card.iv * card.ef);
    card.ef = Math.max(1.3, card.ef + 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
  }
  const d = new Date(); d.setDate(d.getDate() + card.iv);
  card.due = d.toISOString().slice(0, 10); save();
}

// ---------- 页面 ----------
const pages = {};

pages.home = () => {
  const t = S.log[today()] || { listen: 0, speak: 0, read: 0, write: 0, review: 0 };
  const due = S.cards.filter(c => c.due <= today()).length;
  view.innerHTML = `
  <div class="card" style="border-left:5px solid #3b5bdb"><h3>🚀 背单词、雅思九册阅读与 3D 词云球（独立专项）</h3>
    <p style="margin:8px 0 12px" class="muted">支持《雅思词汇九册》4190词故事阅读与背诵、COCA 8000 词频、中高考词书、中译英试译、3D 旋转词云记忆球与跨设备同步：</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <a class="btn" href="vocab-app/sandwich.html" style="text-decoration:none;display:inline-block;background:#5f3dc4;color:#fff;padding:10px 16px;border-radius:8px;font-weight:600">🥪 进入三明治背单词 + 🌐 词云球</a>
      <a class="btn" href="vocab-app/ielts.html" style="text-decoration:none;display:inline-block;background:#0d9488;color:#fff;padding:10px 16px;border-radius:8px;font-weight:600">📖 《雅思词汇九册》4190词故事阅读</a>
      <a class="btn alt" href="vocab-app/index.html" style="text-decoration:none;display:inline-block;background:#e7ebff;color:#3b5bdb;padding:10px 16px;border-radius:8px;font-weight:600">📘 基础分类单词卡</a>
    </div>
  </div>
  <div class="card"><h3>今日进度</h3><div class="grid">
    <div class="stat">${t.listen}<small>听</small></div>
    <div class="stat">${t.speak}<small>说</small></div>
    <div class="stat">${t.read}<small>读</small></div>
    <div class="stat">${t.write}<small>写</small></div>
    <div class="stat">${t.review}<small>复习</small></div></div></div>
  <div class="card"><h3>建议今日计划</h3>
    <p>1️⃣ 听一段 + 听写(10 分钟)<br>2️⃣ 跟读 4 句(5 分钟)<br>3️⃣ 读文章并收藏生词<br>4️⃣ 写 3-5 句<br>5️⃣ 复习 <b>${due}</b> 张到期卡片</p></div>
  <div class="card"><h3>融合的学习方法</h3>${METHODS.map(m => `<div class="method"><b>${m.name}</b><br><span class="muted">${m.desc}</span></div>`).join("")}</div>
  <div class="card"><button class="btn red" id="reset">清空所有数据</button></div>`;
  $("#reset").onclick = () => { if (confirm("确定清空所有学习数据?")) { S = { cards: [], log: {}, journal: [], wrong: [], ai: S.ai, vpos: 0 }; save(); renderStreak(); pages.home(); } };
};

pages.listen = () => {
  const L = getLesson(cur.lesson);
  view.innerHTML = `
  <div class="card"><h3>听力</h3>
    <select id="ls">${lessonOpts(cur.lesson)}</select><p></p>
    <button class="btn" id="playAll">▶ 播放全文</button> ${speedCtl()}
    <p class="muted">提示:先不看文字听 2-3 遍(可理解输入),再做听写和理解题。</p></div>
  <div class="card"><h3>听写 Dictation</h3>
    <div id="dict"></div></div>
  <div class="card"><h3>理解题</h3><div id="qs"></div></div>`;
  bindSpeed();
  $("#ls").onchange = e => { cur.lesson = +e.target.value; pages.listen(); };
  $("#playAll").onclick = () => { speak(L.text); bump("listen"); };
  $("#dict").innerHTML = L.sentences.map((s, i) => `
    <div style="margin-bottom:12px">
      <button class="btn alt" data-p="${i}">🔊 第${i + 1}句</button>
      <input type="text" data-i="${i}" placeholder="写下你听到的...">
      <button class="btn" data-c="${i}">检查</button>
      <div class="big" id="r${i}"></div></div>`).join("");
  document.querySelectorAll("[data-p]").forEach(b => b.onclick = () => speak(L.sentences[b.dataset.p]));
  document.querySelectorAll("[data-c]").forEach(b => b.onclick = () => {
    const i = b.dataset.c, v = $(`[data-i="${i}"]`).value;
    const d = diffWords(L.sentences[i], v);
    $("#r" + i).innerHTML = `${d.html}<div class="muted">${d.score}% · 原句:${esc(L.sentences[i])}</div>`;
    bump("listen");
  });
  $("#qs").innerHTML = L.questions.map((q, i) => `
    <p>${esc(q.q)} <input type="text" id="q${i}" style="width:50%"> <button class="btn" data-q="${i}">确认</button> <span id="qr${i}"></span></p>`).join("");
  document.querySelectorAll("[data-q]").forEach(b => b.onclick = () => {
    const i = b.dataset.q, v = $("#q" + i).value.toLowerCase();
    const ok = v.includes(L.questions[i].a);
    $("#qr" + i).innerHTML = ok ? '<span class="ok">✔ 正确</span>' : `<span class="bad">✘</span> 参考答案: ${esc(L.questions[i].a)}`;
    bump("listen");
  });
};

pages.speak = () => {
  const L = getLesson(cur.lesson);
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  view.innerHTML = `
  <div class="card"><h3>跟读 Shadowing</h3>
    <select id="ls">${lessonOpts(cur.lesson)}</select>
    <p class="muted">步骤:① 听原音 ② 马上模仿节奏和语调 ③ 点录音,系统比对你说的内容。${SR ? "" : "<br><b>当前浏览器不支持语音识别,请使用 Chrome / Edge。</b>"}</p>
    ${speedCtl()}</div>
  <div id="sents"></div>`;
  bindSpeed();
  $("#ls").onchange = e => { cur.lesson = +e.target.value; pages.speak(); };
  $("#sents").innerHTML = L.sentences.map((s, i) => `
    <div class="card"><div class="big">${esc(s)}</div>
      <button class="btn alt" data-p="${i}">🔊 听</button>
      <button class="btn green" data-r="${i}">🎤 录音</button>
      <div id="sr${i}" class="big"></div></div>`).join("");
  document.querySelectorAll("[data-p]").forEach(b => b.onclick = () => speak(L.sentences[b.dataset.p]));
  document.querySelectorAll("[data-r]").forEach(b => b.onclick = () => {
    if (!SR) return alert("请使用 Chrome 或 Edge 浏览器");
    const i = b.dataset.r, rec = new SR();
    rec.lang = "en-US"; rec.interimResults = false;
    $("#sr" + i).textContent = "🎙 听你说...";
    rec.onresult = e => {
      const said = e.results[0][0].transcript, d = diffWords(L.sentences[i], said);
      $("#sr" + i).innerHTML = `${d.html}<div class="muted">得分 ${d.score}% · 识别结果: ${esc(said)}</div>`;
      bump("speak");
    };
    rec.onerror = e => $("#sr" + i).textContent = "识别失败: " + e.error;
    rec.start();
  });
};

pages.read = () => {
  const L = getLesson(cur.lesson);
  const html = L.text.split(/(\s+)/).map(tok => {
    const w = tok.replace(/[^A-Za-z']/g, "");
    return w ? `<span class="word" data-w="${w}">${esc(tok)}</span>` : tok;
  }).join("");
  view.innerHTML = `
  <div class="card"><h3>阅读</h3><select id="ls">${lessonOpts(cur.lesson)}</select>
    <p class="muted">点击任意单词:听发音、查词并加入生词本。</p>
    <div class="big">${html}</div>
    <p><button class="btn" id="pl">🔊 朗读全文</button></p>
    <div id="pop" class="card" style="display:none"></div></div>
  <div class="card"><h3>本课重点词汇</h3>
    ${L.vocab.map(([w, t]) => `<span class="tag">${esc(w)} · ${esc(t)}</span>`).join("")}
    <p><button class="btn" id="addAll">全部加入生词本</button></p></div>`;
  $("#ls").onchange = e => { cur.lesson = +e.target.value; pages.read(); };
  $("#pl").onclick = () => speak(L.text);
  $("#addAll").onclick = () => { const n = L.vocab.filter(([w, t]) => addCard(w, t)).length; alert("新增 " + n + " 个单词"); bump("read"); };
  document.querySelectorAll(".word").forEach(el => el.onclick = () => {
    const w = el.dataset.w; speak(w, 0.8);
    const known = L.vocab.find(v => v[0].toLowerCase().includes(w.toLowerCase()));
    const p = $("#pop"); p.style.display = "block";
    p.innerHTML = `<b>${esc(w)}</b> ${known ? "— " + esc(known[1]) : ""}
      <p><input type="text" id="mean" placeholder="输入中文释义" value="${known ? esc(known[1]) : ""}">
      <button class="btn" id="sv">加入生词本</button>
      <a href="https://dict.youdao.com/result?word=${encodeURIComponent(w)}&lang=en" target="_blank">有道查词 ↗</a></p>`;
    $("#sv").onclick = () => { addCard(w, $("#mean").value || "(未填写)") ? alert("已加入") : alert("已在生词本中"); bump("read"); };
  });
};

pages.write = () => {
  const p = WRITING_PROMPTS[new Date().getDate() % WRITING_PROMPTS.length];
  view.innerHTML = `
  <div class="card"><h3>写作 · 今日题目</h3><p class="big">${esc(p)}</p>
    <textarea id="txt" placeholder="Write here..."></textarea>
    <p><button class="btn" id="chk">检查</button> <button class="btn green" id="sv">保存到日记</button>
    <button class="btn alt" id="rd">🔊 朗读我写的</button></p>
    <div id="fb"></div></div>
  <div class="card"><h3>我的日记 (${S.journal.length})</h3>
    ${S.journal.slice().reverse().slice(0, 10).map(j => `<div class="method"><span class="muted">${j.d}</span><br>${esc(j.t)}</div>`).join("") || '<span class="muted">暂无</span>'}</div>`;
  $("#rd").onclick = () => speak($("#txt").value);
  $("#chk").onclick = () => {
    const t = $("#txt").value, sents = t.split(/[.!?]+/).filter(s => s.trim());
    const tips = [];
    if (sents.length < 3) tips.push("至少写 3 句话。");
    sents.forEach(s => { if (!/^\s*[A-Z]/.test(s)) tips.push(`句首大写: "${s.trim().slice(0, 25)}..."`); });
    if (/\bi\b/.test(t)) tips.push('单独的 "i" 应该写作 "I"。');
    if (/\s{2,}/.test(t)) tips.push("有多余空格。");
    if (!/[.!?]\s*$/.test(t.trim())) tips.push("结尾缺少标点。");
    const used = S.cards.filter(c => new RegExp("\\b" + c.w + "\\b", "i").test(t)).map(c => c.w);
    $("#fb").innerHTML = `<p>${sents.length} 句 · ${norm(t).length} 词</p>` +
      (tips.length ? "<ul>" + tips.map(x => `<li>${esc(x)}</li>`).join("") + "</ul>" : '<p class="ok">✔ 基本检查通过!</p>') +
      (used.length ? `<p>用到的生词:${used.map(w => `<span class="tag">${esc(w)}</span>`).join("")}</p>` : '<p class="muted">试着用上生词本里的单词。</p>');
  };
  $("#sv").onclick = () => { const t = $("#txt").value.trim(); if (!t) return; S.journal.push({ d: today(), t }); save(); bump("write"); pages.write(); };
};

pages.review = () => {
  const due = S.cards.filter(c => c.due <= today());
  if (!S.cards.length) { view.innerHTML = '<div class="card">生词本为空。去“读”页面添加单词吧。</div>'; return; }
  if (!due.length) { view.innerHTML = `<div class="card">🎉 今天的卡片都复习完了!生词本共 ${S.cards.length} 个。</div>`; return; }
  const c = due[0];
  view.innerHTML = `
  <div class="card flash"><div class="muted">待复习 ${due.length}</div>
    <div class="front">${esc(c.w)}</div>
    <button class="btn alt" id="pl">🔊</button>
    <div id="ans" style="margin-top:14px"><button class="btn" id="show">显示答案</button></div></div>`;
  $("#pl").onclick = () => speak(c.w, 0.8);
  speak(c.w, 0.8);
  $("#show").onclick = () => {
    $("#ans").innerHTML = `<div class="big">${esc(c.t)}</div>
      <button class="btn red" data-g="0">忘了</button>
      <button class="btn alt" data-g="3">模糊</button>
      <button class="btn green" data-g="5">记得</button>`;
    document.querySelectorAll("[data-g]").forEach(b => b.onclick = () => { grade(c, +b.dataset.g); bump("review"); pages.review(); });
  };
};

// ---------- 导航 ----------
document.querySelectorAll("#tabs button").forEach(b => b.onclick = () => {
  document.querySelectorAll("#tabs button").forEach(x => x.classList.remove("active"));
  b.classList.add("active"); speechSynthesis.cancel(); pages[b.dataset.tab]();
});
renderStreak(); pages.home();
