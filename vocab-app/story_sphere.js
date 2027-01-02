/* Universal Story Word Cloud Sphere List & 3D Recall Sphere for englishup sandwich readers */
(function () {
  "use strict";
  const cfg = window.STORY_SPHERE_CFG;
  if (!cfg) return;

  function resolveData() {
    if (cfg.dataVar && window[cfg.dataVar]) return window[cfg.dataVar];
    try {
      // Fallback for lexical const declarations in classic scripts
      if (cfg.dataVar && typeof globalThis.eval === "function") {
        const v = globalThis.eval("typeof " + cfg.dataVar + " !== 'undefined' ? " + cfg.dataVar + " : null");
        if (v) return v;
      }
    } catch (e) {}
    return null;
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function init() {
    const DATA = resolveData();
    if (!DATA || !Array.isArray(DATA.books) || !DATA.books.length) return;

    const ACCENT = cfg.accent || "#059669";
    const ACCENT_DARK = cfg.accentDark || "#047857";
    const ACCENT_BG = cfg.accentBg || "#ecfdf5";
    const ACCENT_SOFT = cfg.accentSoft || "#d1fae5";
    const UNFAM_KEY = cfg.unfamKey || "ss_unfam_" + (cfg.dataVar || "default");
    const MARK_RE = /\{\{([^|{}]+)\|([^{}]+)\}\}/g;
    const INLINE_RE = /([A-Za-z][A-Za-z0-9'\-\s\/]*?[A-Za-z0-9])（([^（）]{1,40})）/g;

    // Unfamiliar word helpers (compatible with Group A Set-in-JSON array & generic keys)
    function loadUnfam() {
      try {
        const raw = localStorage.getItem(UNFAM_KEY);
        if (!raw) return new Set();
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) return new Set(arr.map((x) => String(x).toLowerCase()));
        if (arr && typeof arr === "object") return new Set(Object.keys(arr).filter((k) => arr[k]).map((x) => x.toLowerCase()));
      } catch (e) {}
      return new Set();
    }
    function saveUnfam(set) {
      try {
        localStorage.setItem(UNFAM_KEY, JSON.stringify([...set]));
      } catch (e) {}
    }
    let UNFAM = loadUnfam();
    function toggleUnfam(w) {
      UNFAM = loadUnfam();
      const k = String(w).trim().toLowerCase();
      let added = false;
      if (UNFAM.has(k)) UNFAM.delete(k);
      else {
        UNFAM.add(k);
        added = true;
      }
      saveUnfam(UNFAM);
      return added;
    }

    // Build word dictionary lookup from DATA.words
    const WMAP = new Map();
    const ALL_WORDS = [];
    (DATA.words || []).forEach((r) => {
      if (!r || !r[1]) return;
      const wl = String(r[1]).trim().toLowerCase();
      if (!WMAP.has(wl)) {
        WMAP.set(wl, r);
        ALL_WORDS.push(r);
      }
    });

    // Extract phonetic & definition flexibly across Group A and Group B word tuples
    function getWordMeta(r, fallbackZh) {
      const w = String(r[1] || "").trim();
      let zh = fallbackZh || r[2] || "";
      let ipa = "";
      let badge = "";
      if (r.length >= 9) {
        // Group A (gsl / ielts_basic / ielts_speaking / chunks)
        zh = r[5] || r[2] || fallbackZh || "";
        ipa = typeof r[7] === "string" && !/^https?:/.test(r[7]) ? r[7] : "";
        if (typeof r[3] === "number" && r[3] > 0 && cfg.dataVar === "GSL_DATA") badge = "COCA #" + r[3];
        else if (r[8] && typeof r[8] === "string" && r[8].length < 24) badge = r[8];
      } else if (r.length === 7) {
        // Group B (coca* / ielts / zhongkao / gaokao)
        zh = r[2] || fallbackZh || "";
        if (window.PH && window.PH[w.toLowerCase()]) ipa = window.PH[w.toLowerCase()];
        else if (r[5] && typeof r[5] === "string" && r[5].length < 24) badge = r[5];
      } else if (r.length >= 8) {
        zh = r[2] || fallbackZh || "";
        ipa = typeof r[7] === "string" && !/^https?:/.test(r[7]) ? r[7] : "";
      }
      return { w, zh, ipa, badge };
    }

    // Build unified chapter index across books
    const STORIES = [];
    DATA.books.forEach((b, bi) => {
      const bNum = b.book != null ? b.book : bi + 1;
      const bName = b.shortTitle || b.title || `第 ${bNum} 册`;
      (b.chapters || []).forEach((c, ci) => {
        const paras = c.paragraphs || [];
        const fullText = paras.join("\n");
        const words = [];
        const seen = new Set();

        const hasBraces = fullText.includes("{{") && fullText.includes("|");
        if (hasBraces) {
          for (const m of fullText.matchAll(MARK_RE)) {
            const rawW = m[1].trim();
            const rawZh = m[2].trim();
            const wl = rawW.toLowerCase();
            if (!seen.has(wl)) {
              seen.add(wl);
              const row = WMAP.get(wl) || [words.length + 1, rawW, rawZh];
              words.push({ row, w: rawW, zh: rawZh });
            }
          }
        } else {
          // Group B: match known DATA.words or inline word（zh）
          for (const m of fullText.matchAll(INLINE_RE)) {
            const rawW = m[1].trim();
            const rawZh = m[2].trim();
            const wl = rawW.toLowerCase();
            if (!seen.has(wl) && (WMAP.has(wl) || rawW.split(/\s+/).length <= 3)) {
              seen.add(wl);
              const row = WMAP.get(wl) || [words.length + 1, rawW, rawZh];
              words.push({ row, w: rawW, zh: rawZh });
            }
          }
        }

        // Fallback if chapter defines start/end word indices
        if (!words.length && typeof c.start === "number" && typeof c.end === "number") {
          (DATA.words || []).forEach((r) => {
            if (r[0] >= c.start && r[0] <= c.end) {
              const wl = String(r[1]).toLowerCase();
              if (!seen.has(wl)) {
                seen.add(wl);
                words.push({ row: r, w: r[1], zh: r[2] || "" });
              }
            }
          });
        }

        const cNum = c.num != null ? c.num : STORIES.length + 1;
        const cleanTitle = c.storyTitle
          ? `《${c.storyTitle}》`
          : (c.title || c.shortTitle || `第 ${cNum} 章`).replace(/^第\d+章\s*/, "").replace(/^Unit\s*\d+\s*/i, "") || c.shortTitle || `第 ${cNum} 章`;
        STORIES.push({
          idx: STORIES.length,
          bi,
          ci,
          bNum,
          bName,
          cNum,
          title: cleanTitle,
          rawTitle: c.title || cleanTitle,
          fullText,
          hasBraces,
          words,
        });
      });
    });

    if (!STORIES.length) return;

    // Extract surrounding sentence for a word in its chapter story
    function extractCtx(st, word) {
      if (!st || !st.fullText) return "";
      const txt = st.fullText;
      const escW = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const re = st.hasBraces
        ? new RegExp(`\\{\\{${escW}\\|([^{}]+)\\}\\}`, "i")
        : new RegExp(`(${escW})（([^（）]{1,40})）`, "i");
      const m = txt.match(re);
      if (!m) return "";
      const pos = m.index;
      let start = 0,
        end = txt.length;
      for (let i = pos - 1; i >= 0; i--) {
        if ("。！？；\n".includes(txt[i])) {
          start = i + 1;
          break;
        }
      }
      for (let i = pos + m[0].length; i < txt.length; i++) {
        if ("。！？；\n".includes(txt[i])) {
          end = i + 1;
          break;
        }
      }
      let sent = txt.slice(start, end).trim();
      if (sent.length > 160) {
        const rel = pos - start;
        const lo = Math.max(0, rel - 65);
        const hi = Math.min(sent.length, rel + 95);
        sent = (lo > 0 ? "…" : "") + sent.slice(lo, hi) + (hi < sent.length ? "…" : "");
      }
      const tok = "__SS_TGT__";
      const zhM = st.hasBraces ? m[1] : m[2];
      sent = sent.replace(re, tok);
      if (st.hasBraces) sent = sent.replace(/\{\{([^|{}]+)\|([^{}]+)\}\}/g, (f, w, zh) => zh);
      else sent = sent.replace(INLINE_RE, (f, w, zh) => zh);
      return esc(sent).replace(tok, `<b>${esc(word)}</b>（${esc(zhM)}）`);
    }

    // Audio TTS helper (Youdao with Web Speech fallback)
    let ssAudio = null;
    function speakWord(w) {
      if (!w) return;
      try {
        if (ssAudio) {
          ssAudio.pause();
          ssAudio = null;
        }
        ssAudio = new Audio(`https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(w)}&type=2`);
        ssAudio.play().catch(() => {
          if ("speechSynthesis" in window) {
            speechSynthesis.cancel();
            const u = new SpeechSynthesisUtterance(w);
            u.lang = "en-US";
            speechSynthesis.speak(u);
          }
        });
      } catch (e) {
        if ("speechSynthesis" in window) {
          speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(w);
          u.lang = "en-US";
          speechSynthesis.speak(u);
        }
      }
    }

    // Inject scoped CSS
    const style = document.createElement("style");
    style.textContent = `
.ss-launch-btn{background:${ACCENT}!important;color:#fff!important;border-color:${ACCENT}!important;font-weight:700!important;cursor:pointer}
.ss-launch-btn:hover{background:${ACCENT_DARK}!important}
#ss_listOv{position:fixed;inset:0;background:rgba(15,23,42,.56);z-index:1200;display:none;align-items:center;justify-content:center;padding:16px}
#ss_listOv.on{display:flex}
.ss-modal{background:#fff;border-radius:18px;width:100%;max-width:980px;max-height:88vh;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 22px 54px rgba(0,0,0,.28);font-family:-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif}
.ss-modal-hd{padding:14px 18px;border-bottom:1px solid #e2e8f0;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.ss-modal-hd h3{margin:0;font-size:17px;color:#0f172a}
.ss-close{border:1px solid #cbd5e1;background:#f8fafc;color:#334155;border-radius:9px;padding:6px 12px;font-size:13px;font-weight:600;cursor:pointer}
.ss-modal-bd{padding:14px 18px;overflow:auto;flex:1}
.ss-tools{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px}
.ss-tools input,.ss-tools select{padding:7px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;background:#fff;color:#0f172a}
.ss-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(245px,1fr));gap:12px;margin-top:8px}
.ss-card{background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:12px 14px;display:flex;flex-direction:column;gap:6px;transition:.15s}
.ss-card:hover{border-color:${ACCENT};background:${ACCENT_BG};transform:translateY(-1px);box-shadow:0 6px 18px rgba(15,23,42,.08)}
.ss-card.active{border-color:${ACCENT};background:${ACCENT_BG};box-shadow:0 0 0 2px ${ACCENT_SOFT}}
.ss-hd{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:11.5px;color:#64748b;font-weight:600}
.ss-book{background:${ACCENT_SOFT};color:${ACCENT_DARK};padding:1px 7px;border-radius:999px;font-size:11px;font-weight:700}
.ss-title{font-size:14.5px;font-weight:700;color:#0f172a;line-height:1.35}
.ss-meta{font-size:12px;color:#475569;display:flex;flex-wrap:wrap;gap:8px}
.ss-uf{color:#b91c1c;font-weight:600}
.ss-acts{display:flex;gap:6px;margin-top:4px}
.ss-acts button{flex:1;border:1px solid #cbd5e1;background:#fff;color:#334155;border-radius:8px;padding:6px 8px;font-size:12px;font-weight:600;cursor:pointer;transition:.15s}
.ss-acts button:hover{background:#f1f5f9}
.ss-acts .ss-open{background:${ACCENT};color:#fff;border-color:${ACCENT}}
.ss-acts .ss-open:hover{background:${ACCENT_DARK}}

#ss_sphereOv{--sp-bg:#f4f7fb;--sp-panel:#fff;--sp-fg:#0f172a;--sp-muted:#64748b;--sp-line:#e2e8f0;position:fixed;inset:0;z-index:1300;background:var(--sp-bg);color:var(--sp-fg);display:none;overflow:hidden;user-select:none;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif}
#ss_sphereOv.on{display:block}
#ss_sphereOv.dark{--sp-bg:#0b1120;--sp-panel:#111827;--sp-fg:#f1f5f9;--sp-muted:#94a3b8;--sp-line:#1e293b}
#ss_canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:grab}
#ss_canvas:active{cursor:grabbing}
#ss_top{position:fixed;top:14px;left:14px;right:14px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;z-index:1305;pointer-events:none}
#ss_top>*{pointer-events:auto}
.ss-pill{background:var(--sp-panel);border:1px solid var(--sp-line);color:var(--sp-fg);border-radius:10px;padding:7px 11px;font-size:13px;font-weight:600;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.08)}
.ss-pill select{border:none;background:transparent;color:var(--sp-fg);font-size:13px;font-weight:600;outline:none;cursor:pointer;max-width:260px}
.ss-pill:disabled{opacity:.45;cursor:not-allowed}
#ss_exit{margin-left:auto;background:#ef4444;color:#fff;border-color:#ef4444}
#ss_hint{position:fixed;bottom:14px;left:50%;transform:translateX(-50%);background:var(--sp-panel);border:1px solid var(--sp-line);color:var(--sp-muted);font-size:12px;padding:6px 14px;border-radius:999px;z-index:1305;box-shadow:0 4px 12px rgba(0,0,0,.08);white-space:nowrap;max-width:92vw;overflow:hidden;text-overflow:ellipsis}
#ss_toast{position:fixed;left:50%;top:62px;transform:translateX(-50%);background:rgba(15,23,42,.88);color:#fff;padding:7px 15px;border-radius:999px;font-size:13px;z-index:1320;display:none;pointer-events:none}
#ss_pop{position:fixed;z-index:1312;min-width:230px;max-width:360px;background:var(--sp-panel);border:1px solid var(--sp-line);border-radius:14px;padding:13px 15px;box-shadow:0 12px 34px rgba(0,0,0,.22);display:none}
#ss_pop .ss-pw{font-size:20px;font-weight:700;color:var(--sp-fg)}
#ss_pop .ss-ph{font-size:12.5px;color:var(--sp-muted);margin-left:6px}
#ss_pop .ss-pm{font-size:13.5px;color:var(--sp-fg);margin:5px 0 8px}
#ss_pop .ss-badge{display:inline-block;padding:1px 6px;border-radius:6px;background:${ACCENT_BG};color:${ACCENT_DARK};font-size:11px;font-weight:700}
#ss_pop .ss-ctx{font-size:12.5px;color:var(--sp-fg);background:${ACCENT_BG};border-left:3px solid ${ACCENT};padding:7px 9px;border-radius:6px;margin-bottom:10px;line-height:1.5;display:none}
#ss_sphereOv.dark #ss_pop .ss-ctx{background:rgba(148,163,184,.12)}
#ss_pop .ss-ctx b{color:${ACCENT_DARK};font-weight:700}
#ss_sphereOv.dark #ss_pop .ss-ctx b{color:#a7f3d0}
#ss_pop .ss-prow{display:flex;flex-wrap:wrap;gap:6px}
.ss-pbtn{border:1px solid var(--sp-line);background:var(--sp-bg);color:var(--sp-fg);border-radius:8px;padding:5px 9px;font-size:12px;font-weight:600;cursor:pointer}
@media (max-width:600px){
  #ss_hint{white-space:normal;text-align:center;border-radius:12px}
  .ss-pill select{max-width:175px}
}`;
    document.head.appendChild(style);

    // Inject modals HTML
    const wrap = document.createElement("div");
    const bookOpts = DATA.books
      .map((b, bi) => {
        const bNum = b.book != null ? b.book : bi + 1;
        const bName = b.shortTitle || b.title || `第 ${bNum} 册`;
        return `<option value="${bi}">第 ${bNum} 册 · ${esc(bName)}</option>`;
      })
      .join("");
    wrap.innerHTML = `
<div id="ss_listOv">
  <div class="ss-modal">
    <div class="ss-modal-hd">
      <h3>🗂 故事词云球列表（共 ${STORIES.length} 篇 · 回忆每篇故事的全部核心词）</h3>
      <button type="button" class="ss-close" id="ss_listClose">关闭</button>
    </div>
    <div class="ss-modal-bd">
      <div class="ss-tools">
        <input id="ss_q" placeholder="搜索故事标题、章号或单词…" style="flex:1;min-width:180px">
        <select id="ss_bookFlt"><option value="all">全部 (${STORIES.length} 篇)</option>${bookOpts}</select>
      </div>
      <div class="ss-grid" id="ss_grid"></div>
    </div>
  </div>
</div>
<div id="ss_sphereOv">
  <canvas id="ss_canvas"></canvas>
  <div id="ss_top">
    <button type="button" class="ss-pill" id="ss_listBtn">🗂 列表</button>
    <button type="button" class="ss-pill" id="ss_prev" title="上一篇故事词云球">←</button>
    <div class="ss-pill">🌐 <select id="ss_src"></select></div>
    <button type="button" class="ss-pill" id="ss_next" title="下一篇故事词云球">→</button>
    <button type="button" class="ss-pill" id="ss_shuffle">🔄 换布局</button>
    <button type="button" class="ss-pill" id="ss_pause">⏸ 暂停</button>
    <button type="button" class="ss-pill" id="ss_theme">🌙 深色</button>
    <button type="button" class="ss-pill" id="ss_exit">✕ 退出</button>
  </div>
  <div id="ss_toast"></div>
  <div id="ss_pop">
    <div><span class="ss-pw"></span><span class="ss-ph"></span></div>
    <div class="ss-pm"></div>
    <div class="ss-ctx"></div>
    <div class="ss-prow">
      <button type="button" class="ss-pbtn" id="ss_popSpeak">🔊 朗读</button>
      <button type="button" class="ss-pbtn" id="ss_popUnfam" style="background:#fee2e2;color:#b91c1c;border-color:#fecaca">🔖 +不熟词</button>
      <button type="button" class="ss-pbtn" id="ss_popCenter">设为中心词</button>
      <button type="button" class="ss-pbtn" id="ss_popClose">关闭</button>
    </div>
  </div>
  <div id="ss_hint">拖动旋转 3D 词云球 · 点击任意单词听发音 &amp; 回顾故事原句</div>
</div>`;
    document.body.appendChild(wrap);

    const $ = (id) => document.getElementById(id);

    // Populate #ss_src dropdown with ALL stories grouped by book
    let srcHtml = "";
    DATA.books.forEach((b, bi) => {
      const bNum = b.book != null ? b.book : bi + 1;
      const bName = b.shortTitle || b.title || `第 ${bNum} 册`;
      srcHtml += `<optgroup label="第${bNum}册 · ${esc(bName)}">`;
      STORIES.filter((s) => s.bi === bi).forEach((s) => {
        srcHtml += `<option value="s:${s.idx}">第${s.cNum}篇 ${esc(s.title)}</option>`;
      });
      srcHtml += `</optgroup>`;
    });
    srcHtml += `<optgroup label="其他词库"><option value="unfam">🔖 全部不熟单词</option><option value="rand">🎲 全部随机 80 词</option></optgroup>`;
    $("ss_src").innerHTML = srcHtml;

    // Detect current book/chapter from page query params or localStorage or globals
    function detectCurrentStoryIdx() {
      try {
        const sp = new URLSearchParams(window.location.search);
        if (sp.has("b") || sp.has("c")) {
          const b1 = parseInt(sp.get("b") || "1", 10) || 1;
          const c0 = parseInt(sp.get("c") || "0", 10) || 0;
          const hit = STORIES.find((s) => s.bNum === b1 && s.ci === c0) || STORIES.find((s) => s.bi === b1 - 1 && s.ci === c0);
          if (hit) return hit.idx;
        }
        if (cfg.curBKey && cfg.curCKey) {
          const bi = parseInt(localStorage.getItem(cfg.curBKey) || "0", 10) || 0;
          const ci = parseInt(localStorage.getItem(cfg.curCKey) || "0", 10) || 0;
          const hit = STORIES.find((s) => s.bi === bi && s.ci === ci);
          if (hit) return hit.idx;
        }
      } catch (e) {}
      return 0;
    }

    function jumpToStory(st) {
      $("ss_listOv").classList.remove("on");
      $("ss_sphereOv").classList.remove("on");
      cancelAnimationFrame(raf);
      hidePop();
      if (typeof cfg.onJump === "function") {
        cfg.onJump(st.bi, st.ci, st.bNum);
        return;
      }
      // Group A: click matching .btab / .ctab directly if present
      const btabs = document.querySelectorAll(".btab");
      if (btabs.length) {
        if (btabs[st.bi]) btabs[st.bi].click();
        setTimeout(() => {
          const ctabs = document.querySelectorAll(".ctab");
          if (ctabs[st.ci]) ctabs[st.ci].click();
        }, 20);
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      // Group B: reload with ?b=<1-indexed>&c=<0-indexed>
      const url = new URL(window.location.href);
      url.searchParams.set("b", String(st.bNum));
      url.searchParams.set("c", String(st.ci));
      window.location.href = url.toString();
    }

    // 3D Sphere rendering state
    const spOv = $("ss_sphereOv"),
      cvs = $("ss_canvas"),
      ctx = cvs.getContext("2d");
    let W = 0,
      H = 0,
      DPR = 1,
      raf = 0,
      rotX = 0.18,
      rotY = 0,
      vx = 0,
      vy = 0.0028,
      dragging = false,
      moved = false,
      lx = 0,
      ly = 0,
      sx = 0,
      sy = 0,
      paused = false;
    let items = [],
      projected = [],
      popItem = null,
      activeStory = null;
    const COLORS = [ACCENT, ACCENT_DARK, "#7c3aed", "#0284c7", "#d97706", "#e11d48", "#4f46e5", "#0891b2"];

    function toast(msg) {
      const t = $("ss_toast");
      t.textContent = msg;
      t.style.display = "block";
      clearTimeout(t._tm);
      t._tm = setTimeout(() => (t.style.display = "none"), 2000);
    }
    function shuffle(a) {
      a = a.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = (Math.random() * (i + 1)) | 0;
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    }
    function resize() {
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      cvs.width = W * DPR;
      cvs.height = H * DPR;
      cvs.style.width = W + "px";
      cvs.style.height = H + "px";
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }

    function buildSphere() {
      UNFAM = loadUnfam();
      const val = $("ss_src").value;
      let pool = [];
      let label = "";
      if (val.startsWith("s:")) {
        const idx = parseInt(val.slice(2), 10) || 0;
        activeStory = STORIES[idx] || STORIES[0];
        pool = activeStory.words.slice();
        label = `第${activeStory.cNum}篇 ${activeStory.title}（全部 ${pool.length} 词）`;
      } else if (val === "unfam") {
        activeStory = null;
        pool = ALL_WORDS.filter((r) => UNFAM.has(String(r[1]).toLowerCase())).map((r) => ({ row: r, w: r[1], zh: r[2] || "" }));
        if (!pool.length) {
          toast("还没有标记不熟的单词，已切换为当前故事");
          activeStory = STORIES[detectCurrentStoryIdx()] || STORIES[0];
          $("ss_src").value = "s:" + activeStory.idx;
          pool = activeStory.words.slice();
          label = `第${activeStory.cNum}篇 ${activeStory.title}（全部 ${pool.length} 词）`;
        } else {
          label = `全部不熟单词（${pool.length} 词）`;
        }
      } else {
        activeStory = null;
        pool = shuffle(ALL_WORDS)
          .slice(0, 80)
          .map((r) => ({ row: r, w: r[1], zh: r[2] || "" }));
        label = `全部词库随机 ${pool.length} 词`;
      }
      if (!pool.length) pool = ALL_WORDS.slice(0, 50).map((r) => ({ row: r, w: r[1], zh: r[2] || "" }));
      // Show 100% of the story's words (no truncation!)
      const center = pool[0];
      const rest = activeStory ? shuffle(pool.slice(1)) : shuffle(pool.slice(1)).slice(0, 79);
      const N = rest.length,
        ga = Math.PI * (3 - Math.sqrt(5));
      items = [{ entry: center, x: 0, y: 0, z: 0, isCenter: true, c: "#ef4444" }];
      rest.forEach((entry, i) => {
        const y = 1 - (i / Math.max(1, N - 1)) * 2;
        const rad = Math.sqrt(Math.max(0, 1 - y * y));
        const th = ga * i;
        items.push({ entry, x: Math.cos(th) * rad, y, z: Math.sin(th) * rad, isCenter: false, c: COLORS[i % COLORS.length] });
      });
      $("ss_hint").textContent = `正在回忆：${label} · 拖动旋转 · 点击单词听发音 & 回顾故事原句`;
      const pos = activeStory ? activeStory.idx : -1;
      $("ss_prev").disabled = pos <= 0;
      $("ss_next").disabled = pos < 0 || pos >= STORIES.length - 1;
      hidePop();
    }

    function openSphere(idx) {
      $("ss_listOv").classList.remove("on");
      const st = STORIES[idx] || STORIES[0];
      $("ss_src").value = "s:" + st.idx;
      spOv.classList.add("on");
      resize();
      buildSphere();
      cancelAnimationFrame(raf);
      draw();
    }

    function renderList() {
      UNFAM = loadUnfam();
      const q = ($("ss_q").value || "").trim().toLowerCase();
      const bf = $("ss_bookFlt").value;
      const curIdx = detectCurrentStoryIdx();
      const cards = [];
      STORIES.forEach((s) => {
        if (bf !== "all" && String(s.bi) !== bf) return;
        if (q) {
          const hay = `${s.cNum} ${s.title} ${s.bName} ${s.words.map((x) => x.w).join(" ")}`.toLowerCase();
          if (!hay.includes(q)) return;
        }
        const ufCnt = s.words.filter((x) => UNFAM.has(String(x.w).toLowerCase())).length;
        cards.push(
          `<div class="ss-card${s.idx === curIdx ? " active" : ""}">` +
            `<div class="ss-hd"><span class="ss-book">第 ${s.bNum} 册</span><span>第 ${s.cNum} / ${STORIES.length} 篇</span></div>` +
            `<div class="ss-title">${esc(s.title)}</div>` +
            `<div class="ss-meta"><span>共 <b>${s.words.length}</b> 词</span>` +
            (ufCnt ? `<span class="ss-uf">不熟 ${ufCnt} 词</span>` : `<span>未标记不熟词</span>`) +
            `</div>` +
            `<div class="ss-acts">` +
            `<button type="button" class="ss-open" data-ssopen="${s.idx}">🌐 打开词云球</button>` +
            `<button type="button" data-ssread="${s.idx}">📖 读故事</button>` +
            `</div></div>`
        );
      });
      $("ss_grid").innerHTML = cards.join("") || `<div style="grid-column:1/-1;text-align:center;color:#94a3b8;padding:30px">没有匹配的故事</div>`;
      $("ss_grid").querySelectorAll("[data-ssopen]").forEach((b) => (b.onclick = () => openSphere(+b.dataset.ssopen)));
      $("ss_grid").querySelectorAll("[data-ssread]").forEach((b) => (b.onclick = () => jumpToStory(STORIES[+b.dataset.ssread])));
    }

    function draw() {
      if (!spOv.classList.contains("on")) return;
      if (!dragging && !paused) {
        rotY += vy;
        rotX += vx;
        vx *= 0.985;
      }
      ctx.clearRect(0, 0, W, H);
      const R = Math.min(W, H) * 0.37,
        cx = W / 2,
        cy = H / 2 + 10,
        cosX = Math.cos(rotX),
        sinX = Math.sin(rotX),
        cosY = Math.cos(rotY),
        sinY = Math.sin(rotY),
        dark = spOv.classList.contains("dark");
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.06, 0, Math.PI * 2);
      ctx.strokeStyle = dark ? "rgba(148,163,184,.12)" : "rgba(15,23,42,.08)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      projected = items
        .map((o) => {
          if (o.isCenter) return { ...o, px: cx, py: cy, pz: R * 0.2, scale: 1.15, alpha: 1 };
          const x1 = o.x * cosY - o.z * sinY,
            z1 = o.x * sinY + o.z * cosY,
            y2 = o.y * cosX - z1 * sinX,
            z2 = o.y * sinX + z1 * cosX,
            depth = (z2 + 1) / 2;
          return { ...o, px: cx + x1 * R, py: cy + y2 * R, pz: z2, scale: 0.56 + depth * 0.64, alpha: 0.24 + depth * 0.76 };
        })
        .sort((a, b) => a.pz - b.pz);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      projected.forEach((p) => {
        const lbl = p.entry.w;
        const shortLbl = lbl.length > 22 ? lbl.slice(0, 20) + "…" : lbl;
        const fs = p.isCenter ? Math.max(16, Math.min(24, R * 0.088)) : Math.max(10.5, 14 * p.scale);
        ctx.font = `${p.isCenter ? "700" : "600"} ${fs.toFixed(1)}px -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif`;
        ctx.globalAlpha = p.alpha;
        if (p.isCenter) {
          const tw = ctx.measureText(shortLbl).width + 24,
            th = fs + 14;
          ctx.fillStyle = dark ? "rgba(30,41,59,.92)" : "rgba(255,255,255,.94)";
          ctx.strokeStyle = ACCENT;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(p.px - tw / 2, p.py - th / 2, tw, th, 999);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = dark ? "#a7f3d0" : ACCENT_DARK;
        } else ctx.fillStyle = UNFAM.has(lbl.toLowerCase()) ? "#e11d48" : dark ? "#e2e8f0" : p.c;
        ctx.fillText(shortLbl, p.px, p.py);
        p._hw = ctx.measureText(shortLbl).width / 2 + 8;
        p._hh = fs * 0.9 + 6;
      });
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    }

    function hit(x, y) {
      for (let i = projected.length - 1; i >= 0; i--) {
        const p = projected[i];
        if (Math.abs(x - p.px) <= p._hw && Math.abs(y - p.py) <= p._hh) return p;
      }
      return null;
    }

    function updPopUnfam(w) {
      const has = UNFAM.has(String(w).toLowerCase()),
        b = $("ss_popUnfam");
      b.textContent = has ? "✓ 已标记不熟" : "🔖 +不熟词";
      b.style.background = has ? "#fef3c7" : "#fee2e2";
      b.style.color = has ? "#b45309" : "#b91c1c";
    }

    function showPop(h, x, y) {
      popItem = h;
      const meta = getWordMeta(h.entry.row, h.entry.zh);
      const p = $("ss_pop");
      p.querySelector(".ss-pw").textContent = meta.w;
      p.querySelector(".ss-ph").textContent = meta.ipa ? `[${meta.ipa}]` : "";
      p.querySelector(".ss-pm").innerHTML = esc(meta.zh) + (meta.badge ? ` <span class="ss-badge">${esc(meta.badge)}</span>` : "");
      const ctxBox = p.querySelector(".ss-ctx");
      const stCtx = activeStory ? extractCtx(activeStory, meta.w) : "";
      if (stCtx) {
        ctxBox.style.display = "block";
        ctxBox.innerHTML = `📖 <b>${esc(activeStory.title)}</b>：${stCtx}`;
      } else {
        ctxBox.style.display = "none";
      }
      $("ss_popCenter").style.display = h.isCenter ? "none" : "";
      updPopUnfam(meta.w);
      p.style.display = "block";
      const pw = p.offsetWidth,
        ph = p.offsetHeight;
      p.style.left = Math.min(Math.max(10, x - pw / 2), W - pw - 10) + "px";
      p.style.top = Math.max(10, y + 20 + ph > H - 10 ? y - ph - 20 : y + 20) + "px";
      paused = true;
      speakWord(meta.w);
    }

    function hidePop() {
      $("ss_pop").style.display = "none";
      paused = false;
    }

    cvs.onpointerdown = (e) => {
      dragging = true;
      moved = false;
      lx = sx = e.clientX;
      ly = sy = e.clientY;
      cvs.setPointerCapture(e.pointerId);
    };
    cvs.onpointermove = (e) => {
      if (!dragging) return;
      const dx = e.clientX - lx,
        dy = e.clientY - ly;
      if (Math.hypot(e.clientX - sx, e.clientY - sy) > 5) moved = true;
      rotY += dx * 0.007;
      rotX += dy * 0.007;
      vy = dx * 0.0005;
      vx = dy * 0.0005;
      lx = e.clientX;
      ly = e.clientY;
    };
    cvs.onpointerup = (e) => {
      dragging = false;
      if (!moved) {
        const h = hit(e.clientX, e.clientY);
        if (h) showPop(h, e.clientX, e.clientY);
        else hidePop();
      }
    };

    $("ss_listClose").onclick = () => $("ss_listOv").classList.remove("on");
    $("ss_listOv").onclick = (e) => {
      if (e.target === $("ss_listOv")) $("ss_listOv").classList.remove("on");
    };
    $("ss_q").oninput = renderList;
    $("ss_bookFlt").onchange = renderList;
    $("ss_listBtn").onclick = () => {
      renderList();
      $("ss_listOv").classList.add("on");
    };
    $("ss_prev").onclick = () => {
      if (activeStory && activeStory.idx > 0) openSphere(activeStory.idx - 1);
    };
    $("ss_next").onclick = () => {
      if (activeStory && activeStory.idx < STORIES.length - 1) openSphere(activeStory.idx + 1);
    };
    $("ss_exit").onclick = () => {
      spOv.classList.remove("on");
      cancelAnimationFrame(raf);
      hidePop();
    };
    $("ss_src").onchange = buildSphere;
    $("ss_shuffle").onclick = buildSphere;
    $("ss_pause").onclick = () => {
      paused = !paused;
      $("ss_pause").textContent = paused ? "▶ 继续" : "⏸ 暂停";
    };
    $("ss_theme").onclick = () => {
      spOv.classList.toggle("dark");
      $("ss_theme").textContent = spOv.classList.contains("dark") ? "☀ 浅色" : "🌙 深色";
    };
    $("ss_popClose").onclick = hidePop;
    $("ss_popSpeak").onclick = () => {
      if (popItem) speakWord(popItem.entry.w);
    };
    $("ss_popUnfam").onclick = () => {
      if (!popItem) return;
      const added = toggleUnfam(popItem.entry.w);
      updPopUnfam(popItem.entry.w);
      toast(added ? `已将「${popItem.entry.w}」加入不熟词` : `已移出不熟词`);
      if ($("ss_listOv").classList.contains("on")) renderList();
    };
    $("ss_popCenter").onclick = () => {
      if (!popItem) return;
      const oldC = items.find((x) => x.isCenter),
        tgtO = items.find((x) => x.entry === popItem.entry);
      if (oldC && tgtO) {
        [oldC.x, oldC.y, oldC.z, tgtO.x, tgtO.y, tgtO.z] = [tgtO.x, tgtO.y, tgtO.z, oldC.x, oldC.y, oldC.z];
        oldC.isCenter = false;
        tgtO.isCenter = true;
      }
      hidePop();
    };
    window.addEventListener("resize", () => {
      if (spOv.classList.contains("on")) resize();
    });

    // Inject the launch button right into the host page toolbar (.topbar or .bar)
    const bar = document.querySelector(".topbar") || document.querySelector(".bar");
    if (bar) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.id = "ss_btnList";
      btn.className = (bar.classList.contains("topbar") ? "opt" : "pill") + " ss-launch-btn";
      btn.textContent = `🗂 词云球列表 (${STORIES.length})`;
      btn.onclick = () => {
        renderList();
        $("ss_listOv").classList.add("on");
      };
      const anchor = document.getElementById("btnSphere") || document.getElementById("btnTbl") || document.getElementById("btnJumpTbl");
      if (anchor && anchor.parentNode === bar) anchor.after(btn);
      else bar.appendChild(btn);

      // On pages without a native btnSphere (Group B), also add a quick "🌐 本章词云球" button!
      if (!document.getElementById("btnSphere")) {
        const sbtn = document.createElement("button");
        sbtn.type = "button";
        sbtn.id = "ss_btnCur";
        sbtn.className = (bar.classList.contains("topbar") ? "opt" : "pill") + " ss-launch-btn";
        sbtn.textContent = "🌐 本章词云球";
        sbtn.onclick = () => openSphere(detectCurrentStoryIdx());
        bar.insertBefore(sbtn, btn);
      }
    }

    // Expose public API if page scripts want to trigger directly
    window.STORY_SPHERE = { openList: () => { renderList(); $("ss_listOv").classList.add("on"); }, openSphere, stories: STORIES };
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
