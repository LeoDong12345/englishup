/* Unified Per-Paragraph Sandwich Story 3D Word Cloud Selector & List for sandwich.html */
(function () {
  "use strict";

  const SERIES = [
    { id: "coca0",     label: "📗 COCA 0–500（核心启蒙）",       varName: "COCA0_DATA",         page: "coca0.html" },
    { id: "coca500",   label: "📗 COCA 500–1000（基础高频）",     varName: "COCA500_DATA",       page: "coca500.html" },
    { id: "coca1000",  label: "📘 COCA 1000–2000",               varName: "COCA1000_DATA",      page: "coca1000.html" },
    { id: "coca2000",  label: "📘 COCA 2000–3000",               varName: "COCA2000_DATA",      page: "coca2000.html" },
    { id: "coca3000",  label: "📙 COCA 3000–4000",               varName: "COCA3000_DATA",      page: "coca3000.html" },
    { id: "coca4000",  label: "📙 COCA 4000–5000",               varName: "COCA4000_DATA",      page: "coca4000.html" },
    { id: "coca5000",  label: "📕 COCA 5000–6000",               varName: "COCA5000_DATA",      page: "coca5000.html" },
    { id: "coca6000",  label: "📕 COCA 6000–7000",               varName: "COCA6000_DATA",      page: "coca6000.html" },
    { id: "coca7000",  label: "📓 COCA 7000–8000",               varName: "COCA7000_DATA",      page: "coca7000.html" },
    { id: "coca8000",  label: "📒 COCA 8000–9000",               varName: "COCA8000_DATA",      page: "coca8000.html" },
    { id: "coca9000",  label: "📔 COCA 9000–10000",              varName: "COCA9000_DATA",      page: "coca9000.html" },
    { id: "ielts",     label: "📖 雅思九册（IELTS）",             varName: "IELTS_DATA",         page: "ielts.html" },
    { id: "zhongkao",  label: "🏫 温州中考词汇",                  varName: "ZHONGKAO_DATA",      page: "zhongkao.html" },
    { id: "gaokao",    label: "🎓 高考核心词汇",                  varName: "GAOKAO_DATA",        page: "gaokao.html" },
    { id: "gsl",       label: "📗 GSL 通用服务词汇（25篇故事）",   varName: "GSL_DATA",           page: "gsl.html" },
    { id: "ibasic",    label: "📘 雅思基础真题词汇（41单元）",     varName: "IELTS_BASIC_DATA",   page: "ielts_basic.html" },
    { id: "ispeak",    label: "🎤 雅思口语高频词汇（9单元）",      varName: "IELTS_SPEAKING_DATA",page: "ielts_speaking.html" },
    { id: "chunks",    label: "💬 OPAL 学术语块 & 习语（12章）",  varName: "CHUNKS_DATA",        page: "chunks.html" },
    { id: "opal",      label: "🎓 OPAL 学术核心单词（15章）",      varName: "OPAL_DATA",          page: "opal.html" },
    { id: "wordpower", label: "🧠 Word Power 短语动词（12章）",    varName: "WORDPOWER_DATA",     page: "wordpower.html" },
  ];

  const MARK_RE = /\{\{([^|{}]+)\|([^{}]+)\}\}/g;
  const INLINE_RE = /([A-Za-z][A-Za-z0-9'\-\s\/]*?[A-Za-z0-9])（([^（）]{1,40})）/g;
  const cache = new Map();

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function resolveVar(name) {
    if (window[name]) return window[name];
    try {
      return globalThis.eval("typeof " + name + " !== 'undefined' ? " + name + " : null");
    } catch (e) {
      return null;
    }
  }

  function extractWords(text, wmap) {
    const words = [];
    const seen = new Set();
    const hasBraces = text.includes("{{") && text.includes("|");
    if (hasBraces) {
      for (const m of text.matchAll(MARK_RE)) {
        const rw = m[1].trim(), rzh = m[2].trim(), wl = rw.toLowerCase();
        if (!seen.has(wl)) {
          seen.add(wl);
          const r = wmap.get(wl);
          words.push([words.length + 1, rw, r ? (r[2] || rzh) : rzh]);
        }
      }
    } else {
      for (const m of text.matchAll(INLINE_RE)) {
        const rw = m[1].trim(), rzh = m[2].trim(), wl = rw.toLowerCase();
        if (!seen.has(wl) && (wmap.has(wl) || rw.split(/\s+/).length <= 3)) {
          seen.add(wl);
          const r = wmap.get(wl);
          words.push([words.length + 1, rw, r ? (r[2] || rzh) : rzh]);
        }
      }
    }
    return { words, hasBraces };
  }

  function plainPreview(text, hasBraces) {
    let s = hasBraces
      ? text.replace(/\{\{([^|{}]+)\|([^{}]+)\}\}/g, "$1")
      : text.replace(INLINE_RE, "$1");
    s = s.replace(/\s+/g, " ").trim();
    return s.length > 44 ? s.slice(0, 44) + "…" : s;
  }

  function getSeriesData(ser) {
    if (cache.has(ser.id)) return cache.get(ser.id);
    const DATA = resolveVar(ser.varName);
    if (!DATA || !Array.isArray(DATA.books)) return { chapters: [], paras: [] };

    const wmap = new Map();
    (DATA.words || []).forEach((r) => {
      if (r && r[1]) {
        const wl = String(r[1]).trim().toLowerCase();
        if (!wmap.has(wl)) wmap.set(wl, r);
      }
    });

    const chapters = [];
    const paras = [];
    let chCounter = 0;

    DATA.books.forEach((b, bi) => {
      const bNum = b.book != null ? b.book : bi + 1;
      const bName = b.shortTitle || b.title || `第 ${bNum} 册`;
      (b.chapters || []).forEach((c, ci) => {
        chCounter++;
        const cNum = c.num != null ? c.num : chCounter;
        const chTitle = c.storyTitle
          ? `《${c.storyTitle}》`
          : (c.title || c.shortTitle || `第 ${cNum} 章`).replace(/^第\d+章\s*/, "").replace(/^Unit\s*\d+\s*/i, "") || c.shortTitle || `第 ${cNum} 章`;
        const chKey = `${bi}:${ci}`;
        const rawParas = (c.paragraphs || []).filter((p) => p && String(p).trim());
        const chEntry = { key: chKey, bi, ci, bNum, bName, cNum, title: chTitle, paraCount: 0, startIdx: paras.length };

        if (rawParas.length > 1) {
          const valid = [];
          rawParas.forEach((pText, pi) => {
            const { words, hasBraces } = extractWords(pText, wmap);
            if (words.length) valid.push({ pText, pi, words, hasBraces });
          });
          valid.forEach((vp, vIdx) => {
            const pNum = vIdx + 1;
            const pTotal = valid.length;
            paras.push({
              idx: paras.length,
              chKey, bi, ci, pi: vp.pi, pNum, pTotal, bNum, bName, cNum, chTitle,
              title: `${chTitle} · 第${pNum}段`,
              preview: plainPreview(vp.pText, vp.hasBraces),
              words: vp.words,
            });
          });
          chEntry.paraCount = valid.length;
        }

        if (!chEntry.paraCount) {
          const joined = rawParas.join("\n");
          const { words, hasBraces } = extractWords(joined, wmap);
          if (!words.length && typeof c.start === "number" && typeof c.end === "number") {
            (DATA.words || []).forEach((r) => {
              if (r[0] >= c.start && r[0] <= c.end) {
                const wl = String(r[1]).toLowerCase();
                if (!words.some((x) => x[1].toLowerCase() === wl)) words.push([words.length + 1, r[1], r[2] || ""]);
              }
            });
          }
          if (words.length) {
            paras.push({
              idx: paras.length,
              chKey, bi, ci, pi: 0, pNum: 1, pTotal: 1, bNum, bName, cNum, chTitle,
              title: chTitle,
              preview: plainPreview(joined, hasBraces),
              words,
            });
            chEntry.paraCount = 1;
          }
        }
        chapters.push(chEntry);
      });
    });

    const out = { chapters, paras };
    cache.set(ser.id, out);
    return out;
  }

  function init() {
    const panel = document.getElementById("sp_panel");
    if (!panel || !window.__wordSphere) return;

    const st = document.createElement("style");
    st.textContent = `
#sh_box{border:1px solid var(--sp-line,#e2e8f0);border-radius:12px;padding:10px 12px;margin:10px 0 12px;background:rgba(16,185,129,.06)}
#sh_box label.sh-lbl{display:block;font-size:13px;font-weight:700;color:#047857;margin-bottom:8px}
#sphereApp.sp-dark #sh_box label.sh-lbl{color:#6ee7b7}
#sh_box select{width:100%;margin-bottom:7px;padding:7px 9px;border:1px solid var(--sp-line,#cbd5e1);border-radius:8px;background:var(--sp-panel,#fff);color:var(--sp-fg,#0f172a);font-size:13px}
#sh_ov{position:fixed;inset:0;background:rgba(15,23,42,.56);z-index:1250;display:none;align-items:center;justify-content:center;padding:16px}
#sh_ov.on{display:flex}
.sh-modal{background:#fff;border-radius:18px;width:100%;max-width:980px;max-height:88vh;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 22px 54px rgba(0,0,0,.28);font-family:-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif}
.sh-hd{padding:14px 18px;border-bottom:1px solid #e2e8f0;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.sh-hd h3{margin:0;font-size:17px;color:#0f172a}
.sh-close{border:1px solid #cbd5e1;background:#f8fafc;color:#334155;border-radius:9px;padding:6px 12px;font-size:13px;font-weight:600;cursor:pointer}
.sh-bd{padding:14px 18px;overflow:auto;flex:1}
.sh-tools{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px}
.sh-tools input,.sh-tools select{padding:7px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;background:#fff;color:#0f172a}
.sh-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(244px,1fr));gap:12px;margin-top:8px}
.sh-card{background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:12px 14px;display:flex;flex-direction:column;gap:6px;transition:.15s}
.sh-card:hover{border-color:#059669;background:#f0fdf4;transform:translateY(-1px);box-shadow:0 6px 18px rgba(5,150,105,.1)}
.sh-card-hd{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:11.5px;color:#64748b;font-weight:600}
.sh-badge{background:#d1fae5;color:#047857;padding:1px 7px;border-radius:999px;font-size:11px;font-weight:700}
.sh-title{font-size:14px;font-weight:700;color:#0f172a;line-height:1.35}
.sh-prev{font-size:12px;color:#64748b;line-height:1.45;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.sh-meta{font-size:12px;color:#475569}
.sh-acts{display:flex;gap:6px;margin-top:2px}
.sh-acts button,.sh-acts a{flex:1;text-align:center;text-decoration:none;border:1px solid #cbd5e1;background:#fff;color:#334155;border-radius:8px;padding:6px 8px;font-size:12px;font-weight:600;cursor:pointer}
.sh-acts .sh-go{background:#059669;color:#fff;border-color:#059669}
.sh-acts .sh-go:hover{background:#047857}
.sh-more{grid-column:1/-1;text-align:center;color:#64748b;font-size:12.5px;padding:12px}
`;
    document.head.appendChild(st);

    const firstBox = panel.querySelector(".sp-box");
    const box = document.createElement("div");
    box.id = "sh_box";
    const seriesOpts = SERIES.map((s) => `<option value="${s.id}">${esc(s.label)}</option>`).join("");
    box.innerHTML = `
<label class="sh-lbl">📚 三明治故事 · 每段一个 3D 词云球</label>
<select id="sh_series">${seriesOpts}</select>
<select id="sh_ch"></select>
<select id="sh_chap"></select>
<div class="sp-row" style="gap:6px;margin-bottom:6px">
  <button type="button" class="sp-btn" id="sh_prev" style="padding:7px 10px" title="上一段词云">←</button>
  <button type="button" class="sp-btn pri" id="sh_load" style="flex:1;background:#059669;border-color:#059669">🌐 生成本段词云</button>
  <button type="button" class="sp-btn" id="sh_next" style="padding:7px 10px" title="下一段词云">→</button>
</div>
<div class="sp-row" style="gap:6px">
  <button type="button" class="sp-btn" id="sh_openList" style="flex:1">🗂 浏览段落词云列表</button>
  <a class="sp-btn" id="sh_readLink" href="coca0.html" target="_blank" rel="noopener" style="text-decoration:none;text-align:center">📖 读文章</a>
</div>`;
    if (firstBox) firstBox.after(box);
    else panel.insertBefore(box, panel.children[1] || null);

    const modalWrap = document.createElement("div");
    modalWrap.innerHTML = `
<div id="sh_ov">
  <div class="sh-modal">
    <div class="sh-hd">
      <h3>🗂 三明治故事段落词云列表（每段一个 3D 词云）</h3>
      <button type="button" class="sh-close" id="sh_close">关闭</button>
    </div>
    <div class="sh-bd">
      <div class="sh-tools">
        <select id="sh_mSeries">${seriesOpts}</select>
        <select id="sh_mCh"><option value="all">全部章节</option></select>
        <input id="sh_mQ" placeholder="搜索段落内容、章节或单词…" style="flex:1;min-width:160px">
      </div>
      <div class="sh-grid" id="sh_grid"></div>
    </div>
  </div>
</div>`;
    document.body.appendChild(modalWrap);

    const $ = (id) => document.getElementById(id);
    let curSer = SERIES[0];
    let curData = { chapters: [], paras: [] };

    function populateChAndPara(serId, preferredChKey) {
      curSer = SERIES.find((s) => s.id === serId) || SERIES[0];
      curData = getSeriesData(curSer);
      $("sh_series").value = curSer.id;
      $("sh_mSeries").value = curSer.id;

      const chOpts = curData.chapters
        .map((ch) => `<option value="${ch.key}">第${ch.cNum}章 ${esc(ch.title)}（${ch.paraCount}段）</option>`)
        .join("");
      $("sh_ch").innerHTML = chOpts || `<option value="">暂无章节</option>`;
      $("sh_mCh").innerHTML = `<option value="all">全部章节（${curData.chapters.length}章 · ${curData.paras.length}段）</option>` + chOpts;

      const chKey = preferredChKey && curData.chapters.some((c) => c.key === preferredChKey)
        ? preferredChKey
        : (curData.chapters[0] ? curData.chapters[0].key : "");
      if (chKey) $("sh_ch").value = chKey;
      populateParasForChapter(chKey);
      $("sh_readLink").href = curSer.page;
    }

    function populateParasForChapter(chKey) {
      const list = curData.paras.filter((p) => p.chKey === chKey);
      $("sh_chap").innerHTML = list
        .map((p) => `<option value="${p.idx}">${p.pTotal > 1 ? `第${p.pNum}段` : `整篇`}（${p.words.length}词）· ${esc(p.preview.slice(0, 18))}</option>`)
        .join("") || `<option value="">暂无段落</option>`;
    }

    function launchPara(p) {
      if (!p || !p.words.length) return;
      $("sh_ov").classList.remove("on");
      $("sh_ch").value = p.chKey;
      populateParasForChapter(p.chKey);
      $("sh_chap").value = String(p.idx);
      const label = `${curSer.label.replace(/^[^\s]+\s*/, "")} · 第${p.cNum}章${p.pTotal > 1 ? " · 第" + p.pNum + "段" : ""} ${p.chTitle}`;
      window.__wordSphere.openWithRows(p.words, label);
      $("sh_readLink").href = `${curSer.page}?b=${p.bNum}&c=${p.ci}`;
    }

    function renderModalGrid() {
      const cf = $("sh_mCh").value;
      const q = ($("sh_mQ").value || "").trim().toLowerCase();
      const matches = curData.paras.filter((p) => {
        if (cf !== "all" && p.chKey !== cf) return false;
        if (q) {
          const hay = `${p.cNum} ${p.chTitle} ${p.preview} ${p.words.map((w) => w[1]).join(" ")}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
      const shown = matches.slice(0, 150);
      const cards = shown.map(
        (p) =>
          `<div class="sh-card">` +
          `<div class="sh-card-hd"><span class="sh-badge">第 ${p.cNum} 章</span><span>${p.pTotal > 1 ? `第 ${p.pNum} / ${p.pTotal} 段` : "完整段落"}</span></div>` +
          `<div class="sh-title">${esc(p.title)}</div>` +
          (p.preview ? `<div class="sh-prev">${esc(p.preview)}</div>` : "") +
          `<div class="sh-meta">本段 <b>${p.words.length}</b> 个核心词</div>` +
          `<div class="sh-acts">` +
          `<button type="button" class="sh-go" data-shgo="${p.idx}">🌐 本段词云</button>` +
          `<a href="${curSer.page}?b=${p.bNum}&c=${p.ci}" target="_blank" rel="noopener">📖 读文章</a>` +
          `</div></div>`
      );
      if (matches.length > shown.length) {
        cards.push(`<div class="sh-more">当前共匹配 ${matches.length} 段，已显示前 ${shown.length} 段。请在上方选择具体章节或输入关键词缩小范围。</div>`);
      }
      $("sh_grid").innerHTML = cards.join("") || `<div class="sh-more">没有匹配的段落</div>`;
      $("sh_grid").querySelectorAll("[data-shgo]").forEach((b) => {
        b.onclick = () => launchPara(curData.paras[+b.dataset.shgo]);
      });
    }

    $("sh_series").onchange = () => populateChAndPara($("sh_series").value);
    $("sh_ch").onchange = () => populateParasForChapter($("sh_ch").value);
    $("sh_load").onclick = () => {
      const idx = parseInt($("sh_chap").value || "0", 10) || 0;
      if (curData.paras[idx]) launchPara(curData.paras[idx]);
    };
    $("sh_prev").onclick = () => {
      const idx = parseInt($("sh_chap").value || "0", 10) || 0;
      if (idx > 0 && curData.paras[idx - 1]) launchPara(curData.paras[idx - 1]);
    };
    $("sh_next").onclick = () => {
      const idx = parseInt($("sh_chap").value || "0", 10) || 0;
      if (idx + 1 < curData.paras.length && curData.paras[idx + 1]) launchPara(curData.paras[idx + 1]);
    };
    $("sh_openList").onclick = () => {
      $("sh_mSeries").value = curSer.id;
      $("sh_mCh").value = $("sh_ch").value || "all";
      $("sh_ov").classList.add("on");
      renderModalGrid();
    };
    $("sh_mSeries").onchange = () => {
      populateChAndPara($("sh_mSeries").value);
      $("sh_mCh").value = "all";
      renderModalGrid();
    };
    $("sh_mCh").onchange = renderModalGrid;
    $("sh_mQ").oninput = renderModalGrid;
    $("sh_close").onclick = () => $("sh_ov").classList.remove("on");
    $("sh_ov").onclick = (e) => { if (e.target === $("sh_ov")) $("sh_ov").classList.remove("on"); };

    const vs = document.getElementById("vsphere");
    if (vs && vs.parentNode) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "opt";
      b.id = "vstorysphere";
      b.style.cssText = "background:#d1fae5;color:#047857;font-weight:600";
      b.textContent = "🗂 段落词云";
      b.onclick = () => {
        $("sh_mSeries").value = curSer.id;
        $("sh_ov").classList.add("on");
        renderModalGrid();
      };
      vs.after(b);
    }

    populateChAndPara("coca0");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
