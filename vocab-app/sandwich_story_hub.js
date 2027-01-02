/* Unified Sandwich Story Article Selector & List for sandwich.html Word Cloud Sphere */
(function () {
  "use strict";

  const SERIES = [
    { id: "coca0",     label: "📗 COCA 0–500（核心启蒙）",       varName: "COCA0_DATA",         src: "coca0_data.js",         page: "coca0.html" },
    { id: "coca500",   label: "📗 COCA 500–1000（基础高频）",     varName: "COCA500_DATA",       src: "coca500_data.js",       page: "coca500.html" },
    { id: "coca1000",  label: "📘 COCA 1000–2000",               varName: "COCA1000_DATA",      src: "coca1000_data.js",      page: "coca1000.html" },
    { id: "coca2000",  label: "📘 COCA 2000–3000",               varName: "COCA2000_DATA",      src: "coca2000_data.js",      page: "coca2000.html" },
    { id: "coca3000",  label: "📙 COCA 3000–4000",               varName: "COCA3000_DATA",      src: "coca3000_data.js",      page: "coca3000.html" },
    { id: "coca4000",  label: "📙 COCA 4000–5000",               varName: "COCA4000_DATA",      src: "coca4000_data.js",      page: "coca4000.html" },
    { id: "coca5000",  label: "📕 COCA 5000–6000",               varName: "COCA5000_DATA",      src: "coca5000_data.js",      page: "coca5000.html" },
    { id: "coca6000",  label: "📕 COCA 6000–7000",               varName: "COCA6000_DATA",      src: "coca6000_data.js",      page: "coca6000.html" },
    { id: "coca7000",  label: "📓 COCA 7000–8000",               varName: "COCA7000_DATA",      src: "coca7000_data.js",      page: "coca7000.html" },
    { id: "coca8000",  label: "📒 COCA 8000–9000",               varName: "COCA8000_DATA",      src: "coca8000_data.js?v=20261230", page: "coca8000.html" },
    { id: "coca9000",  label: "📔 COCA 9000–10000",              varName: "COCA9000_DATA",      src: "coca9000_data.js?v=20261230b", page: "coca9000.html" },
    { id: "ielts",     label: "📖 雅思九册（IELTS）",             varName: "IELTS_DATA",         src: "ielts_data.js",         page: "ielts.html" },
    { id: "zhongkao",  label: "🏫 温州中考词汇",                  varName: "ZHONGKAO_DATA",      src: "zhongkao_data.js",      page: "zhongkao.html" },
    { id: "gaokao",    label: "🎓 高考核心词汇",                  varName: "GAOKAO_DATA",        src: "gaokao_data.js",        page: "gaokao.html" },
    { id: "gsl",       label: "📗 GSL 通用服务词汇（25篇故事）",   varName: "GSL_DATA",           src: "gsl_data.js?v=20270101b", page: "gsl.html" },
    { id: "ibasic",    label: "📘 雅思基础真题词汇（41单元）",     varName: "IELTS_BASIC_DATA",   src: "ielts_basic_data.js",   page: "ielts_basic.html" },
    { id: "ispeak",    label: "🎤 雅思口语高频词汇（9单元）",      varName: "IELTS_SPEAKING_DATA",src: "ielts_speaking_data.js",page: "ielts_speaking.html" },
    { id: "chunks",    label: "💬 OPAL 学术语块 & 习语（12章）",  varName: "CHUNKS_DATA",        src: "chunks_data.js",        page: "chunks.html" },
    { id: "opal",      label: "🎓 OPAL 学术核心单词（15章）",      varName: "OPAL_DATA",          src: "opal_data.js",          page: "opal.html" },
    { id: "wordpower", label: "🧠 Word Power 短语动词（12章）",    varName: "WORDPOWER_DATA",     src: "wordpower_data.js",     page: "wordpower.html" },
  ];

  const MARK_RE = /\{\{([^|{}]+)\|([^{}]+)\}\}/g;
  const INLINE_RE = /([A-Za-z][A-Za-z0-9'\-\s\/]*?[A-Za-z0-9])（([^（）]{1,40})）/g;
  const loadedScripts = new Set();
  const storiesCache = new Map();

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

  function ensureSeriesData(ser) {
    const existing = resolveVar(ser.varName);
    if (existing && Array.isArray(existing.books)) return Promise.resolve(existing);
    if (loadedScripts.has(ser.src)) return Promise.resolve(resolveVar(ser.varName));
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = ser.src;
      s.onload = () => {
        loadedScripts.add(ser.src);
        resolve(resolveVar(ser.varName));
      };
      s.onerror = () => reject(new Error("加载失败: " + ser.src));
      document.head.appendChild(s);
    });
  }

  function extractStories(ser, DATA) {
    if (storiesCache.has(ser.id)) return storiesCache.get(ser.id);
    const wmap = new Map();
    (DATA.words || []).forEach((r) => {
      if (r && r[1]) {
        const wl = String(r[1]).trim().toLowerCase();
        if (!wmap.has(wl)) wmap.set(wl, r);
      }
    });
    const list = [];
    (DATA.books || []).forEach((b, bi) => {
      const bNum = b.book != null ? b.book : bi + 1;
      const bName = b.shortTitle || b.title || `第 ${bNum} 册`;
      (b.chapters || []).forEach((c, ci) => {
        const fullText = (c.paragraphs || []).join("\n");
        const words = [];
        const seen = new Set();
        const hasBraces = fullText.includes("{{") && fullText.includes("|");
        if (hasBraces) {
          for (const m of fullText.matchAll(MARK_RE)) {
            const rw = m[1].trim(), rzh = m[2].trim(), wl = rw.toLowerCase();
            if (!seen.has(wl)) {
              seen.add(wl);
              const r = wmap.get(wl);
              words.push([words.length + 1, rw, r ? (r[2] || rzh) : rzh]);
            }
          }
        } else {
          for (const m of fullText.matchAll(INLINE_RE)) {
            const rw = m[1].trim(), rzh = m[2].trim(), wl = rw.toLowerCase();
            if (!seen.has(wl) && (wmap.has(wl) || rw.split(/\s+/).length <= 3)) {
              seen.add(wl);
              const r = wmap.get(wl);
              words.push([words.length + 1, rw, r ? (r[2] || rzh) : rzh]);
            }
          }
        }
        if (!words.length && typeof c.start === "number" && typeof c.end === "number") {
          (DATA.words || []).forEach((r) => {
            if (r[0] >= c.start && r[0] <= c.end) {
              const wl = String(r[1]).toLowerCase();
              if (!seen.has(wl)) {
                seen.add(wl);
                words.push([words.length + 1, r[1], r[2] || ""]);
              }
            }
          });
        }
        const cNum = c.num != null ? c.num : list.length + 1;
        const cleanTitle = c.storyTitle
          ? `《${c.storyTitle}》`
          : (c.title || c.shortTitle || `第 ${cNum} 篇`);
        list.push({ idx: list.length, bi, ci, bNum, bName, cNum, title: cleanTitle, words });
      });
    });
    storiesCache.set(ser.id, list);
    return list;
  }

  function init() {
    const panel = document.getElementById("sp_panel");
    if (!panel || !window.__wordSphere) return;

    // Scoped styles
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
.sh-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px;margin-top:8px}
.sh-card{background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:12px 14px;display:flex;flex-direction:column;gap:6px;transition:.15s}
.sh-card:hover{border-color:#059669;background:#f0fdf4;transform:translateY(-1px);box-shadow:0 6px 18px rgba(5,150,105,.1)}
.sh-card-hd{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:11.5px;color:#64748b;font-weight:600}
.sh-badge{background:#d1fae5;color:#047857;padding:1px 7px;border-radius:999px;font-size:11px;font-weight:700}
.sh-title{font-size:14px;font-weight:700;color:#0f172a;line-height:1.35}
.sh-meta{font-size:12px;color:#475569}
.sh-acts{display:flex;gap:6px;margin-top:4px}
.sh-acts button,.sh-acts a{flex:1;text-align:center;text-decoration:none;border:1px solid #cbd5e1;background:#fff;color:#334155;border-radius:8px;padding:6px 8px;font-size:12px;font-weight:600;cursor:pointer}
.sh-acts .sh-go{background:#059669;color:#fff;border-color:#059669}
.sh-acts .sh-go:hover{background:#047857}
`;
    document.head.appendChild(st);

    // Inject story card right below the first .sp-box inside #sp_panel
    const firstBox = panel.querySelector(".sp-box");
    const box = document.createElement("div");
    box.id = "sh_box";
    const seriesOpts = SERIES.map((s) => `<option value="${s.id}">${esc(s.label)}</option>`).join("");
    box.innerHTML = `
<label class="sh-lbl">📚 从三明治故事文章一键生成（20 套）</label>
<select id="sh_series">${seriesOpts}</select>
<select id="sh_chap"></select>
<div class="sp-row" style="gap:6px;margin-bottom:6px">
  <button type="button" class="sp-btn" id="sh_prev" style="padding:7px 10px" title="上一篇故事">←</button>
  <button type="button" class="sp-btn pri" id="sh_load" style="flex:1;background:#059669;border-color:#059669">🌐 生成本篇词云</button>
  <button type="button" class="sp-btn" id="sh_next" style="padding:7px 10px" title="下一篇故事">→</button>
</div>
<div class="sp-row" style="gap:6px">
  <button type="button" class="sp-btn" id="sh_openList" style="flex:1">🗂 浏览故事词云列表</button>
  <a class="sp-btn" id="sh_readLink" href="coca0.html" target="_blank" rel="noopener" style="text-decoration:none;text-align:center">📖 读文章</a>
</div>`;
    if (firstBox) firstBox.after(box);
    else panel.insertBefore(box, panel.children[1] || null);

    // Inject modal for browsing all stories in any series
    const modalWrap = document.createElement("div");
    modalWrap.innerHTML = `
<div id="sh_ov">
  <div class="sh-modal">
    <div class="sh-hd">
      <h3>🗂 三明治故事文章词云列表（20 套全系列）</h3>
      <button type="button" class="sh-close" id="sh_close">关闭</button>
    </div>
    <div class="sh-bd">
      <div class="sh-tools">
        <select id="sh_mSeries">${seriesOpts}</select>
        <input id="sh_mQ" placeholder="搜索故事标题、章号或单词…" style="flex:1;min-width:180px">
      </div>
      <div class="sh-grid" id="sh_grid"></div>
    </div>
  </div>
</div>`;
    document.body.appendChild(modalWrap);

    const $ = (id) => document.getElementById(id);
    let curSer = SERIES[0];
    let curStories = [];

    async function loadSeriesInto(serId, targetSel, updateLink) {
      const ser = SERIES.find((s) => s.id === serId) || SERIES[0];
      curSer = ser;
      if (targetSel) targetSel.innerHTML = `<option>加载中…</option>`;
      try {
        const DATA = await ensureSeriesData(ser);
        if (!DATA || !DATA.books) throw new Error("数据为空");
        const list = extractStories(ser, DATA);
        curStories = list;
        if (targetSel) {
          targetSel.innerHTML = list
            .map((st) => `<option value="${st.idx}">第${st.cNum}篇 ${esc(st.title)}（${st.words.length}词）</option>`)
            .join("");
        }
        if (updateLink) $("sh_readLink").href = ser.page;
        return list;
      } catch (e) {
        if (targetSel) targetSel.innerHTML = `<option>加载失败，请重试</option>`;
        return [];
      }
    }

    function launchStory(ser, st) {
      if (!st || !st.words.length) return;
      $("sh_ov").classList.remove("on");
      const label = `${ser.label.replace(/^[^\s]+\s*/, "")} · 第${st.cNum}篇 ${st.title}`;
      window.__wordSphere.openWithRows(st.words, label);
      $("sh_readLink").href = `${ser.page}?b=${st.bNum}&c=${st.ci}`;
    }

    async function renderModalGrid() {
      const serId = $("sh_mSeries").value;
      const ser = SERIES.find((s) => s.id === serId) || SERIES[0];
      $("sh_grid").innerHTML = `<div style="grid-column:1/-1;text-align:center;color:#64748b;padding:28px">正在加载 ${esc(ser.label)} …</div>`;
      const list = await loadSeriesInto(serId, $("sh_chap"), true);
      $("sh_series").value = serId;
      const q = ($("sh_mQ").value || "").trim().toLowerCase();
      const filtered = q
        ? list.filter((s) => `${s.cNum} ${s.title} ${s.bName} ${s.words.map((w) => w[1]).join(" ")}`.toLowerCase().includes(q))
        : list;
      $("sh_grid").innerHTML =
        filtered
          .map(
            (s) =>
              `<div class="sh-card">` +
              `<div class="sh-card-hd"><span class="sh-badge">第 ${s.bNum} 册</span><span>第 ${s.cNum} / ${list.length} 篇</span></div>` +
              `<div class="sh-title">${esc(s.title)}</div>` +
              `<div class="sh-meta">共 <b>${s.words.length}</b> 个故事核心词</div>` +
              `<div class="sh-acts">` +
              `<button type="button" class="sh-go" data-shgo="${s.idx}">🌐 生成词云</button>` +
              `<a href="${ser.page}?b=${s.bNum}&c=${s.ci}" target="_blank" rel="noopener">📖 读文章</a>` +
              `</div></div>`
          )
          .join("") || `<div style="grid-column:1/-1;text-align:center;color:#94a3b8;padding:30px">没有匹配的故事</div>`;
      $("sh_grid")
        .querySelectorAll("[data-shgo]")
        .forEach((b) => {
          b.onclick = () => {
            const idx = +b.dataset.shgo;
            $("sh_chap").value = String(idx);
            launchStory(ser, list[idx]);
          };
        });
    }

    $("sh_series").onchange = () => {
      $("sh_mSeries").value = $("sh_series").value;
      loadSeriesInto($("sh_series").value, $("sh_chap"), true);
    };
    $("sh_load").onclick = () => {
      const idx = parseInt($("sh_chap").value || "0", 10) || 0;
      if (curStories[idx]) launchStory(curSer, curStories[idx]);
    };
    $("sh_prev").onclick = () => {
      const idx = parseInt($("sh_chap").value || "0", 10) || 0;
      if (idx > 0 && curStories[idx - 1]) {
        $("sh_chap").value = String(idx - 1);
        launchStory(curSer, curStories[idx - 1]);
      }
    };
    $("sh_next").onclick = () => {
      const idx = parseInt($("sh_chap").value || "0", 10) || 0;
      if (idx + 1 < curStories.length && curStories[idx + 1]) {
        $("sh_chap").value = String(idx + 1);
        launchStory(curSer, curStories[idx + 1]);
      }
    };
    $("sh_openList").onclick = () => {
      $("sh_mSeries").value = $("sh_series").value;
      $("sh_ov").classList.add("on");
      renderModalGrid();
    };
    $("sh_mSeries").onchange = renderModalGrid;
    $("sh_mQ").oninput = renderModalGrid;
    $("sh_close").onclick = () => $("sh_ov").classList.remove("on");
    $("sh_ov").onclick = (e) => {
      if (e.target === $("sh_ov")) $("sh_ov").classList.remove("on");
    };

    // Add a quick "🗂 故事词云" button next to "🌐 词云球" in the main toolbar
    const vs = document.getElementById("vsphere");
    if (vs && vs.parentNode) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "opt";
      b.id = "vstorysphere";
      b.style.cssText = "background:#d1fae5;color:#047857;font-weight:600";
      b.textContent = "🗂 故事词云";
      b.onclick = () => {
        $("sh_mSeries").value = $("sh_series").value;
        $("sh_ov").classList.add("on");
        renderModalGrid();
      };
      vs.after(b);
    }

    // Initialize default series (instant, already loaded)
    loadSeriesInto("coca0", $("sh_chap"), true);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
