'use strict';

(function () {
  const DATA = window.RADAR_DATA || { issues: [], items: [], range: ['', ''] };
  const STORAGE_KEY = 'agent.daily.v1';

  const state = {
    date: DATA.issues.length ? DATA.issues[0].date : 'ALL',
    kind: 'all', // all | paper | repo | saved
    tag: 'ALL',
    term: '',
    layout: 'dual', // dual | list
    saved: new Set(),
    storageLimited: false
  };

  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    if (Array.isArray(raw)) state.saved = new Set(raw);
  } catch {
    state.storageLimited = true;
  }

  const els = {
    rangeEyebrow: document.getElementById('rangeEyebrow'),
    kpiRow: document.getElementById('kpiRow'),
    ribbonHint: document.getElementById('ribbonHint'),
    dateRibbon: document.getElementById('dateRibbon'),
    dailyBrief: document.getElementById('dailyBrief'),
    searchInput: document.getElementById('searchInput'),
    kindTabs: document.getElementById('kindTabs'),
    layoutToggle: document.getElementById('layoutToggle'),
    tagFilters: document.getElementById('tagFilters'),
    statusText: document.getElementById('statusText'),
    scopeAction: document.getElementById('scopeAction'),
    resultsStage: document.getElementById('resultsStage'),
    exportMdBtn: document.getElementById('exportMdBtn'),
    exportJsonBtn: document.getElementById('exportJsonBtn'),
    themeToggle: document.getElementById('themeToggle'),
    toast: document.getElementById('toast')
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  let toastTimer = null;
  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove('show'), 2200);
  }

  async function copyText(text, okMsg) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      showToast(okMsg || '已复制');
    } catch {
      showToast('复制失败，请手动复制');
    }
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function persistSaved() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...state.saved]));
    } catch {
      state.storageLimited = true;
    }
  }

  function toggleSave(url) {
    if (state.saved.has(url)) {
      state.saved.delete(url);
      showToast('已移出收藏夹');
    } else {
      state.saved.add(url);
      showToast('已加入收藏夹（可随时导出 MD / JSON）');
    }
    persistSaved();
    renderAll();
  }

  function getSavedItems() {
    return DATA.items.filter(it => state.saved.has(it.url));
  }

  function renderHeroStats() {
    const totalLinks = DATA.items.reduce((acc, it) => acc + (it.sources ? it.sources.length : 1), 0);
    const papers = DATA.items.filter(it => it.kind === 'paper').length;
    const repos = DATA.items.filter(it => it.kind === 'repo').length;

    els.rangeEyebrow.textContent = `DUAL-RANKING RESEARCH RADAR · ${DATA.range[0]} — ${DATA.range[1]}`;
    els.kpiRow.innerHTML = `
      <div class="kpi"><strong>${DATA.issues.length}</strong><span>真实日报期数</span></div>
      <div class="kpi"><strong>${papers}</strong><span>精选论文</span></div>
      <div class="kpi"><strong>${repos}</strong><span>精选开源项目</span></div>
      <div class="kpi"><strong>${totalLinks}</strong><span>可溯源链接</span></div>
      <div class="kpi clickable" id="kpiSaved" role="button" tabindex="0" title="点击查看我的收藏夹">
        <strong>★ ${state.saved.size}</strong><span>我的收藏</span>
      </div>
    `;

    const kpiSaved = document.getElementById('kpiSaved');
    const jumpSaved = () => {
      state.date = 'ALL';
      state.kind = 'saved';
      state.tag = 'ALL';
      renderAll();
    };
    kpiSaved.addEventListener('click', jumpSaved);
    kpiSaved.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        jumpSaved();
      }
    });
  }

  function renderDateRibbon() {
    const allPressed = state.date === 'ALL';
    const pills = [
      `<button type="button" class="date-pill" data-date="ALL" aria-pressed="${allPressed}">全部 ${DATA.issues.length} 期 (${DATA.items.length})</button>`
    ];

    for (const iss of DATA.issues) {
      const shortDate = iss.date.slice(5);
      const pressed = state.date === iss.date;
      const dot = iss.hfFallback ? '<span class="fb-dot" title="当日 HF API 400，已透明标注补榜来源"></span>' : '';
      pills.push(
        `<button type="button" class="date-pill" data-date="${iss.date}" aria-pressed="${pressed}">${dot}${shortDate}</button>`
      );
    }

    els.dateRibbon.innerHTML = pills.join('');
    els.ribbonHint.textContent =
      state.date === 'ALL' ? `当前：全库检索（${DATA.range[0]} 至 ${DATA.range[1]}）` : `当前：${state.date} 当日简报`;

    els.dateRibbon.querySelectorAll('.date-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        state.date = btn.dataset.date;
        if (state.kind === 'saved' && state.date !== 'ALL') {
          state.kind = 'all';
        }
        renderAll();
      });
    });
  }

  function renderDailyBrief() {
    if (state.date === 'ALL') {
      els.dailyBrief.classList.add('hidden');
      return;
    }
    const iss = DATA.issues.find(x => x.date === state.date);
    if (!iss) {
      els.dailyBrief.classList.add('hidden');
      return;
    }

    els.dailyBrief.classList.remove('hidden');
    const fbBadge = iss.hfFallback
      ? '<span class="pill warn">HF 接口 400 · 已透明标注补榜日期</span>'
      : '<span class="pill ok">HF 当日榜直采</span>';

    const provLinksHtml = (iss.provenanceLinks || [])
      .map(
        lk =>
          `<a href="${escapeHtml(lk.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(lk.label)} ↗</a>`
      )
      .join('');

    els.dailyBrief.innerHTML = `
      <div class="brief-top">
        <div>
          <p class="eyebrow" style="margin-bottom:4px">DAILY BRIEF · ${escapeHtml(iss.date)}</p>
          <h2>${escapeHtml(iss.title || 'Agent 双榜日报｜' + iss.date)}</h2>
        </div>
        <div class="brief-badges">
          ${fbBadge}
          <span class="pill">${iss.paperCount} 篇论文 · ${iss.repoCount} 个开源项目</span>
        </div>
      </div>

      ${
        iss.summary
          ? `<div class="summary-box">
              <strong>今日结论 · EXECUTIVE SUMMARY</strong>
              <p>${escapeHtml(iss.summary)}</p>
            </div>`
          : ''
      }

      <div class="brief-grid">
        <div class="brief-card">
          <div class="brief-card-head">
            <h3>交叉观察（论文 × 开源适用性推断）</h3>
          </div>
          <p>${escapeHtml(iss.observation || '本期交叉观察见下方逐条条目分析。')}</p>
        </div>
        <div class="brief-card">
          <div class="brief-card-head">
            <h3>15 分钟可选验证实验</h3>
            ${iss.experiment ? '<button type="button" class="btn" id="copyExpBtn" style="padding:3px 9px;font-size:0.74rem">复制实验步骤</button>' : ''}
          </div>
          <p>${escapeHtml(iss.experiment || '可挑一条收藏条目复核其关键依据与开放 Issue。')}</p>
        </div>
      </div>

      <div class="provenance-bar">
        <span><strong>采集与去重溯源：</strong>${escapeHtml(iss.provenance || '静态核验公开资料，未运行第三方代码。')}</span>
        ${provLinksHtml ? `<div class="provenance-links">${provLinksHtml}</div>` : ''}
      </div>
    `;

    const copyExpBtn = document.getElementById('copyExpBtn');
    if (copyExpBtn) {
      copyExpBtn.addEventListener('click', () => {
        copyText(`【Agent 双榜日报 ${iss.date} · 15 分钟可选验证】\n${iss.experiment}`, '已复制 15 分钟验证实验');
      });
    }
  }

  function renderTagFilters() {
    const tagCounts = new Map();
    const scoped = DATA.items.filter(it => state.date === 'ALL' || it.date === state.date);
    for (const it of scoped) {
      for (const t of it.tags || []) {
        tagCounts.set(t, (tagCounts.get(t) || 0) + 1);
      }
    }
    const sortedTags = [...tagCounts.entries()].sort((a, b) => b[1] - a[1]);

    const chips = [
      `<button type="button" class="tag-chip" data-tag="ALL" aria-pressed="${state.tag === 'ALL'}">全部主题 (${scoped.length})</button>`
    ];
    for (const [t, cnt] of sortedTags) {
      chips.push(
        `<button type="button" class="tag-chip" data-tag="${escapeHtml(t)}" aria-pressed="${state.tag === t}">${escapeHtml(t)} (${cnt})</button>`
      );
    }

    els.tagFilters.innerHTML = chips.join('');
    els.tagFilters.querySelectorAll('.tag-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        state.tag = btn.dataset.tag;
        renderResults();
        renderTagFilters();
      });
    });
  }

  function getFilteredItems() {
    const q = state.term.trim().toLowerCase();
    return DATA.items.filter(it => {
      if (state.date !== 'ALL' && it.date !== state.date) return false;
      if (state.kind === 'paper' && it.kind !== 'paper') return false;
      if (state.kind === 'repo' && it.kind !== 'repo') return false;
      if (state.kind === 'saved' && !state.saved.has(it.url)) return false;
      if (state.tag !== 'ALL' && !(it.tags || []).includes(state.tag)) return false;
      if (q) {
        const metaText = Object.values(it.meta || {}).join(' ');
        const tagText = (it.tags || []).join(' ');
        const hay = `${it.title} ${it.desc} ${tagText} ${metaText} ${it.date}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderCardHtml(it) {
    const isPaper = it.kind === 'paper';
    const isSaved = state.saved.has(it.url);
    const meta = it.meta || {};

    const statBadges = [];
    if (isPaper) {
      if (meta.upvotes != null) statBadges.push(`<span class="stat-badge">▲ ${escapeHtml(meta.upvotes)} upvotes</span>`);
      if (meta.boardDate) statBadges.push(`<span class="stat-badge">榜期 ${escapeHtml(meta.boardDate.slice(5))}</span>`);
    } else {
      if (meta.lang) statBadges.push(`<span class="stat-badge">${escapeHtml(meta.lang)}</span>`);
      if (meta.stars) statBadges.push(`<span class="stat-badge">★ ${escapeHtml(meta.stars)}</span>`);
      if (meta.starsToday) statBadges.push(`<span class="stat-badge">${escapeHtml(meta.starsToday)}</span>`);
      if (meta.license) statBadges.push(`<span class="stat-badge">${escapeHtml(meta.license)}</span>`);
    }

    const sourcePills = (it.sources || [])
      .map(
        src =>
          `<a class="src-pill ${escapeHtml(src.type || '')}" href="${escapeHtml(src.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(src.label)} ↗</a>`
      )
      .join('');

    const tagsHtml = (it.tags || []).map(t => `<span class="mini-tag">${escapeHtml(t)}</span>`).join('');

    return `
      <article class="item-card">
        <div class="card-meta-row">
          <div class="meta-left">
            <span class="rank-num">#${String(it.rank).padStart(2, '0')}</span>
            <span class="kind-badge ${isPaper ? 'paper' : 'repo'}">${isPaper ? 'HF 论文' : 'GitHub 开源'}</span>
            ${state.date === 'ALL' ? `<span class="stat-badge">${escapeHtml(it.date)}</span>` : ''}
            ${statBadges.join('')}
          </div>
          <button type="button" class="star-btn" data-save-url="${escapeHtml(it.url)}" aria-pressed="${isSaved}">
            ${isSaved ? '★ 已收藏' : '☆ 收藏'}
          </button>
        </div>

        <h4 class="item-title">
          <a href="${escapeHtml(it.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(it.title)} ↗</a>
        </h4>

        <p class="item-desc">${escapeHtml(it.desc)}</p>

        <div class="card-footer">
          <div class="source-pills">${sourcePills}</div>
          <div class="card-tags">${tagsHtml}</div>
        </div>
      </article>
    `;
  }

  function renderResults() {
    const items = getFilteredItems();

    // Update tab pressed state
    els.kindTabs.querySelectorAll('.seg-btn').forEach(btn => {
      const k = btn.dataset.kind;
      btn.setAttribute('aria-pressed', String(k === state.kind));
      if (k === 'saved') btn.textContent = `★ 收藏夹 (${state.saved.size})`;
    });

    const canDual = state.kind === 'all' && state.date !== 'ALL';
    els.layoutToggle.classList.toggle('hidden', !canDual);
    els.layoutToggle.querySelectorAll('.seg-btn').forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.layout === state.layout));
    });

    const storageNote = state.storageLimited ? '（当前浏览器限制本地存储，刷新后失效）' : '';
    els.statusText.textContent = `显示 ${items.length} 条记录 · 已收藏 ${state.saved.size} 条${storageNote}`;

    // If user searches while pinned to a single date, offer 1-click search across all 15 issues
    if (state.date !== 'ALL' && state.term.trim()) {
      const globalHits = DATA.items.filter(it => {
        const hay = `${it.title} ${it.desc} ${(it.tags || []).join(' ')}`.toLowerCase();
        return hay.includes(state.term.trim().toLowerCase());
      }).length;
      els.scopeAction.innerHTML = `<button type="button" class="btn" id="expandSearchBtn">在全部 ${DATA.issues.length} 期中查看全部 ${globalHits} 条匹配 →</button>`;
      document.getElementById('expandSearchBtn').addEventListener('click', () => {
        state.date = 'ALL';
        renderAll();
      });
    } else if (state.kind === 'saved' && state.saved.size > 0) {
      els.scopeAction.innerHTML = `<button type="button" class="btn" id="copySavedMdBtn">一键复制收藏夹 Markdown</button>`;
      document.getElementById('copySavedMdBtn').addEventListener('click', () => {
        copyText(buildSavedMarkdown(), `已复制 ${state.saved.size} 条收藏（Markdown）`);
      });
    } else {
      els.scopeAction.innerHTML = '';
    }

    if (!items.length) {
      els.resultsStage.innerHTML = `
        <div class="empty-state">
          <p style="margin:0 0 10px;font-size:0.98rem">${
            state.kind === 'saved' ? '收藏夹还是空的。点击任意卡片右上角「☆ 收藏」即可沉淀想精读的论文与仓库。' : '当前筛选条件下没有匹配记录。'
          }</p>
          <button type="button" class="btn primary" id="resetFiltersBtn">重置筛选条件</button>
        </div>`;
      document.getElementById('resetFiltersBtn').addEventListener('click', () => {
        state.kind = 'all';
        state.tag = 'ALL';
        state.term = '';
        els.searchInput.value = '';
        renderAll();
      });
      return;
    }

    if (canDual && state.layout === 'dual') {
      const papers = items.filter(it => it.kind === 'paper');
      const repos = items.filter(it => it.kind === 'repo');
      els.resultsStage.innerHTML = `
        <div class="dual-columns">
          <div>
            <div class="col-header">
              <h3><span class="kind-badge paper">HF Papers</span> 当期精选论文 (${papers.length})</h3>
            </div>
            <div class="card-stack">
              ${papers.length ? papers.map(renderCardHtml).join('') : '<div class="empty-state">该筛选下暂无论文</div>'}
            </div>
          </div>
          <div>
            <div class="col-header">
              <h3><span class="kind-badge repo">GitHub Trending</span> 当期精选开源项目 (${repos.length})</h3>
            </div>
            <div class="card-stack">
              ${repos.length ? repos.map(renderCardHtml).join('') : '<div class="empty-state">该筛选下暂无开源项目</div>'}
            </div>
          </div>
        </div>
      `;
    } else {
      els.resultsStage.innerHTML = `<div class="list-grid">${items.map(renderCardHtml).join('')}</div>`;
    }

    els.resultsStage.querySelectorAll('[data-save-url]').forEach(btn => {
      btn.addEventListener('click', () => toggleSave(btn.dataset.saveUrl));
    });
  }

  function buildSavedMarkdown() {
    const list = getSavedItems();
    const lines = [
      `# Agent 双榜日报 · 个人研究收藏夹 (${list.length} 条)`,
      '',
      `> 导出自 Agent 双榜日报归档（${DATA.range[0]} — ${DATA.range[1]}）`,
      ''
    ];
    for (const it of list) {
      const kind = it.kind === 'paper' ? '论文' : '开源项目';
      const links = (it.sources || []).map(s => `[${s.label}](${s.url})`).join(' · ');
      lines.push(`- **[${it.title}](${it.url})**（${it.date} · ${kind}）`);
      lines.push(`  - 摘要：${it.desc}`);
      if (links) lines.push(`  - 溯源：${links}`);
    }
    return lines.join('\n');
  }

  function exportBookmarks(fmt) {
    const list = getSavedItems();
    if (!list.length) {
      showToast('请先收藏至少 1 条论文或开源项目再导出');
      return;
    }
    const stamp = new Date().toISOString().slice(0, 10);
    if (fmt === 'md') {
      downloadFile(`agent-radar-bookmarks-${stamp}.md`, buildSavedMarkdown(), 'text/markdown;charset=utf-8');
      showToast(`已导出 ${list.length} 条收藏为 Markdown`);
    } else {
      const payload = {
        exportedAt: new Date().toISOString(),
        count: list.length,
        items: list
      };
      downloadFile(`agent-radar-bookmarks-${stamp}.json`, JSON.stringify(payload, null, 2), 'application/json;charset=utf-8');
      showToast(`已导出 ${list.length} 条收藏为 JSON`);
    }
  }

  function renderAll() {
    renderHeroStats();
    renderDateRibbon();
    renderDailyBrief();
    renderTagFilters();
    renderResults();
  }

  function init() {
    els.themeToggle.addEventListener('click', () => {
      const dark = document.documentElement.classList.toggle('theme-dark');
      try {
        localStorage.setItem('theme', dark ? 'dark' : 'light');
      } catch {}
    });

    els.searchInput.addEventListener('input', e => {
      state.term = e.target.value;
      renderResults();
    });

    els.kindTabs.querySelectorAll('.seg-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.kind = btn.dataset.kind;
        if (state.kind === 'saved') state.date = 'ALL';
        renderAll();
      });
    });

    els.layoutToggle.querySelectorAll('.seg-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.layout = btn.dataset.layout;
        renderResults();
      });
    });

    els.exportMdBtn.addEventListener('click', () => exportBookmarks('md'));
    els.exportJsonBtn.addEventListener('click', () => exportBookmarks('json'));

    renderAll();
  }

  init();
})();
