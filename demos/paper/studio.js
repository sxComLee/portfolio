// 纸序 · 公众号排版工作室 3-Pane Interactive Controller
'use strict';

(function () {
  const $ = (id) => document.getElementById(id);
  const Themes = window.PAPER_THEMES;
  const Presets = window.PAPER_PRESET_PHOTOS;
  const Samples = window.PAPER_SAMPLES;
  const Renderer = window.PaperRenderer;
  const Clipboard = window.PaperClipboard;
  const Revision = window.PaperRevision;

  const BLOCK_LABELS = {
    heading: '小标题',
    paragraph: '正文',
    quote: '引用',
    list: '清单',
    image: '单图',
    diptych: '双图',
    'svg-banner': 'SVG横幅',
    'svg-divider': 'SVG分隔',
    'svg-quote': 'SVG金句',
    'svg-stats': 'SVG三栏',
    'svg-reveal': 'SMIL展开',
    'svg-lighthouse': 'SMIL灯塔'
  };

  const state = {
    sampleId: 'christmas',
    doc: null,
    selectedBlockId: null,
    selectedText: '',
    annotations: [],
    focusedAnnotationId: null,
    threadFilter: 'open',
    showPins: true,
    phoneWidth: 390,
    uploadedImages: [], // { id, name, src, w, h }
    pendingUploadTarget: null, // null | { blockId, slot: 'main'|'left'|'right' }
    undoStack: [],
    redoStack: [],
    byok: { baseUrl: '', apiKey: '', model: 'gpt-4o-mini', persist: false }
  };

  let toastTimer = null;
  let seqId = 1;
  const nextId = (prefix) => `${prefix}-${Date.now().toString(36)}-${seqId++}`;
  const clone = (x) => JSON.parse(JSON.stringify(x));

  function toast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 3600);
  }

  function currentTheme() {
    return Themes[state.doc.themeIndex] || Themes[0];
  }

  function activeAccent() {
    return state.doc.customAccent || currentTheme().colors[2];
  }

  function selectedBlock() {
    return state.doc.blocks.find((b) => b.id === state.selectedBlockId) || null;
  }

  // ---- Dark Mode Sync with Portfolio ----
  function initDarkMode() {
    let dark = false;
    try {
      dark = localStorage.getItem('theme') === 'dark';
    } catch {}
    document.documentElement.classList.toggle('theme-dark', dark);
    $('themeToggleBtn').setAttribute('aria-pressed', String(dark));
  }

  $('themeToggleBtn').onclick = () => {
    const dark = !document.documentElement.classList.contains('theme-dark');
    document.documentElement.classList.toggle('theme-dark', dark);
    $('themeToggleBtn').setAttribute('aria-pressed', String(dark));
    try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch {}
  };

  // ---- BYOK Settings (memory + optional sessionStorage) ----
  function loadByokSettings() {
    try {
      const raw = sessionStorage.getItem('paper_byok_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          state.byok = { ...state.byok, ...parsed, persist: true };
        }
      }
    } catch {}
    updateEngineModeBadge();
  }

  function hasByok() {
    return Boolean(state.byok.baseUrl && state.byok.apiKey);
  }

  function updateEngineModeBadge() {
    const pill = $('engineModePill');
    const label = $('engineModeLabel');
    if (hasByok()) {
      pill.classList.add('byok');
      label.textContent = `BYOK: ${state.byok.model || 'custom'} · 浏览器直连`;
    } else {
      pill.classList.remove('byok');
      label.textContent = '本地修订引擎 · 零配置';
    }
  }

  // ---- Undo / Redo ----
  function pushUndo() {
    state.undoStack.push({
      doc: clone(state.doc),
      annotations: clone(state.annotations),
      selectedBlockId: state.selectedBlockId
    });
    if (state.undoStack.length > 40) state.undoStack.shift();
    state.redoStack.length = 0;
    syncHistoryButtons();
  }

  function syncHistoryButtons() {
    $('undoBtn').disabled = state.undoStack.length === 0;
    $('redoBtn').disabled = state.redoStack.length === 0;
  }

  function performUndo() {
    if (!state.undoStack.length) return;
    state.redoStack.push({
      doc: clone(state.doc),
      annotations: clone(state.annotations),
      selectedBlockId: state.selectedBlockId
    });
    const snap = state.undoStack.pop();
    state.doc = snap.doc;
    state.annotations = snap.annotations;
    state.selectedBlockId = snap.selectedBlockId;
    fullSyncUI();
    toast('已撤回上一步');
  }

  function performRedo() {
    if (!state.redoStack.length) return;
    state.undoStack.push({
      doc: clone(state.doc),
      annotations: clone(state.annotations),
      selectedBlockId: state.selectedBlockId
    });
    const snap = state.redoStack.pop();
    state.doc = snap.doc;
    state.annotations = snap.annotations;
    state.selectedBlockId = snap.selectedBlockId;
    fullSyncUI();
    toast('已重做修改');
  }

  $('undoBtn').onclick = performUndo;
  $('redoBtn').onclick = performRedo;

  document.addEventListener('keydown', (e) => {
    const mod = e.metaKey || e.ctrlKey;
    if (!mod || ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
    if (e.key.toLowerCase() === 'z' && !e.shiftKey) { e.preventDefault(); performUndo(); }
    if (e.key.toLowerCase() === 'z' && e.shiftKey) { e.preventDefault(); performRedo(); }
  });

  // ---- Sample Loading ----
  function loadSample(sampleId, withConfirm = false) {
    if (withConfirm && state.doc && !confirm('切换到所选示例将替换当前稿件与批注，继续吗？')) return;
    const sample = Samples[sampleId] || Samples.christmas;
    state.sampleId = sample.id;
    state.doc = clone(sample.doc);
    state.selectedBlockId = state.doc.blocks[1]?.id || state.doc.blocks[0]?.id || null;
    state.selectedText = '';
    state.annotations = [];
    state.focusedAnnotationId = null;
    state.undoStack = [];
    state.redoStack = [];
    state.threadFilter = 'open';

    // Seed pre-generated Codex annotations so visitors immediately see inline red/green Diff UI
    const theme = currentTheme();
    for (const seed of sample.seedAnnotations || []) {
      const ann = {
        id: nextId('ann'),
        blockId: seed.blockId,
        selectedText: seed.selectedText || '',
        instruction: seed.instruction,
        status: 'suggested',
        createdAt: Date.now(),
        proposal: null
      };
      try {
        ann.proposal = Revision.generateLocalRevision(ann, state.doc, theme);
        state.annotations.push(ann);
      } catch {}
    }

    fullSyncUI();
    $('stageScroll').scrollTop = 0;
  }

  function renderSamplePills() {
    const box = $('samplePills');
    box.replaceChildren();
    for (const sample of Object.values(Samples)) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = sample.label;
      btn.title = sample.badge;
      btn.setAttribute('aria-pressed', String(sample.id === state.sampleId));
      btn.onclick = () => {
        if (sample.id !== state.sampleId) loadSample(sample.id, false);
      };
      box.appendChild(btn);
    }
  }

  // ---- Canvas Rendering (Full + Incremental State-Preserving Patch) ----
  function computeSectionLabels() {
    return state.doc.blocks
      .filter((b) => b.type === 'heading' || b.type === 'svg-banner')
      .map((b) => b.text || b.title)
      .filter(Boolean);
  }

  function computeHeadingIndices() {
    const map = new Map();
    let idx = 0;
    for (const b of state.doc.blocks) {
      if (b.type === 'heading') map.set(b.id, ++idx);
    }
    return map;
  }

  function openAnnotationsForBlock(blockId) {
    return state.annotations.filter((a) => a.blockId === blockId && (a.status === 'pending' || a.status === 'suggested'));
  }

  function updateCanvasMeta() {
    const title = state.doc.title || '未命名推文';
    const author = state.doc.author || '纸序生活志';
    $('chromeTitle').textContent = author;
    $('canvasMetaTitle').textContent = title;
    $('canvasMetaAuthor').textContent = author;
    const now = new Date();
    $('canvasMetaDate').textContent = `${now.getMonth() + 1}月${now.getDate()}日`;

    // Word count across text blocks
    let chars = 0;
    for (const b of state.doc.blocks) {
      const t = Revision.getBlockPrimaryText(b).replace(/\*\*|==|\s/g, '');
      chars += t.length;
    }
    $('wordCountStat').textContent = `${chars} 字 · ${state.doc.blocks.length} 块`;
    $('blockCountBadge').textContent = `(${state.doc.blocks.length})`;
  }

  function updateCoverDom() {
    const coverHost = $('coverHost');
    if (!coverHost) return;
    if (state.doc.showCover === false) {
      coverHost.innerHTML = '';
      coverHost.hidden = true;
      return;
    }
    coverHost.hidden = false;
    coverHost.innerHTML = Renderer.renderCoverSvg(currentTheme(), {
      title: state.doc.title,
      subject: state.doc.subject,
      subtitle: state.doc.subtitle,
      coverLayout: state.doc.coverLayout,
      accent: activeAccent(),
      sectionLabels: computeSectionLabels(),
      seed: 'live'
    });
  }

  function buildBlockWrapper(block, headingIndex) {
    const wrap = document.createElement('div');
    wrap.className = 'canvas-block';
    wrap.dataset.blockId = block.id;
    updateBlockWrapperElement(wrap, block, headingIndex);
    return wrap;
  }

  function updateBlockWrapperElement(wrap, block, headingIndex) {
    const openAnns = openAnnotationsForBlock(block.id);
    wrap.classList.toggle('selected', block.id === state.selectedBlockId);
    wrap.classList.toggle('has-open-ann', openAnns.length > 0);

    // Build inner HTML + floating controls + pin badge
    const contentHtml = Renderer.renderBlockInnerHtml(block, currentTheme(), {
      accent: activeAccent(),
      coverLayout: state.doc.coverLayout,
      lineHeight: state.doc.lineHeight,
      headingIndex
    });

    const pinHtml = openAnns.length
      ? `<button type="button" class="canvas-pin-badge" data-action="focus-ann" data-block-id="${block.id}" title="查看 ${openAnns.length} 条待处理批注">${openAnns.length}</button>`
      : '';

    const barHtml =
      `<div class="block-hover-bar" data-hover-bar="1">` +
      `<button type="button" data-action="move-up" title="上移">↑</button>` +
      `<button type="button" data-action="move-down" title="下移">↓</button>` +
      `<button type="button" class="ann-trigger" data-action="annotate" title="对此区块发起批注">+ 批注</button>` +
      `<button type="button" data-action="delete" title="删除">×</button>` +
      `</div>`;

    wrap.innerHTML = `${pinHtml}${barHtml}<div class="block-content">${contentHtml}</div>`;
  }

  function renderCanvas() {
    const canvas = $('paperCanvas');
    const theme = currentTheme();
    const [paper, ink] = theme.colors;
    canvas.classList.toggle('hide-pins', !state.showPins);
    canvas.style.background = paper;
    canvas.style.color = ink;
    canvas.style.fontSize = (state.doc.fontSize || 16) + 'px';
    canvas.style.lineHeight = String(state.doc.lineHeight || 1.88);
    canvas.style.paddingBottom = '26px';

    canvas.innerHTML = '<div id="coverHost"></div><div id="blocksHost" style="padding:4px 20px 0"></div>';
    updateCoverDom();

    const host = $('blocksHost');
    const headingMap = computeHeadingIndices();
    for (const block of state.doc.blocks) {
      host.appendChild(buildBlockWrapper(block, headingMap.get(block.id) || 1));
    }

    updateCanvasMeta();
    updatePreflightBadge();
  }

  // Patch ONLY one block DOM node so sibling SMIL animations & scroll remain intact
  function patchSingleBlockDom(blockId) {
    const wrap = $('paperCanvas').querySelector(`.canvas-block[data-block-id="${blockId}"]`);
    const block = state.doc.blocks.find((b) => b.id === blockId);
    if (!wrap || !block) {
      renderCanvas();
      return;
    }
    const headingMap = computeHeadingIndices();
    updateBlockWrapperElement(wrap, block, headingMap.get(blockId) || 1);
    updateCanvasMeta();
    updatePreflightBadge();
  }

  function syncCanvasSelectionClasses() {
    const blocks = $('paperCanvas').querySelectorAll('.canvas-block');
    for (const el of blocks) {
      const id = el.dataset.blockId;
      el.classList.toggle('selected', id === state.selectedBlockId);
      const openAnns = openAnnotationsForBlock(id);
      el.classList.toggle('has-open-ann', openAnns.length > 0);
      const existingPin = el.querySelector('.canvas-pin-badge');
      if (openAnns.length) {
        if (existingPin) existingPin.textContent = String(openAnns.length);
        else {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'canvas-pin-badge';
          btn.dataset.action = 'focus-ann';
          btn.dataset.blockId = id;
          btn.textContent = String(openAnns.length);
          el.prepend(btn);
        }
      } else if (existingPin) {
        existingPin.remove();
      }
    }
  }

  function replaySmilInContainer(root) {
    const svgs = root.querySelectorAll('svg');
    let count = 0;
    for (const svg of svgs) {
      if (svg.querySelector('animate, animateTransform')) {
        const fresh = svg.cloneNode(true);
        svg.replaceWith(fresh);
        count++;
      }
    }
    return count;
  }

  $('replaySmilBtn').onclick = () => {
    const n = replaySmilInContainer($('paperCanvas'));
    toast(n ? `已重置 ${n} 处 SMIL 互动动效，可直接点击体验` : '当前画布暂无 SMIL 动效，可从左侧插入「点击展开卡」或「愿望灯塔」');
  };

  $('togglePinsBtn').onclick = () => {
    state.showPins = !state.showPins;
    $('togglePinsBtn').setAttribute('aria-pressed', String(state.showPins));
    $('paperCanvas').classList.toggle('hide-pins', !state.showPins);
  };

  // ---- Canvas Click & Text Selection (Codex Popover) ----
  $('paperCanvas').addEventListener('click', (e) => {
    const actionBtn = e.target.closest('button[data-action]');
    const blockEl = e.target.closest('.canvas-block');
    if (!blockEl) return;
    const blockId = blockEl.dataset.blockId;

    if (actionBtn) {
      e.stopPropagation();
      const action = actionBtn.dataset.action;
      if (action === 'move-up') moveBlock(blockId, -1);
      else if (action === 'move-down') moveBlock(blockId, 1);
      else if (action === 'delete') deleteBlock(blockId);
      else if (action === 'annotate') {
        selectBlock(blockId, { openTab: 'annotations', focusComposer: true });
      } else if (action === 'focus-ann') {
        const first = openAnnotationsForBlock(blockId)[0];
        state.focusedAnnotationId = first?.id || null;
        selectBlock(blockId, { openTab: 'annotations' });
      }
      return;
    }

    // Do NOT hijack clicks on SMIL interactive groups (let the user click lighthouse / reveal cards!)
    const isSmilTrigger = Boolean(e.target.closest('svg g[role="button"]'));
    selectBlock(blockId, { openTab: isSmilTrigger ? null : 'props', preserveSelection: true });
  });

  function hideSelectionPopover() {
    $('selectionPopover').hidden = true;
  }

  $('paperCanvas').addEventListener('mouseup', () => {
    setTimeout(() => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed) { hideSelectionPopover(); return; }
      const text = sel.toString().trim();
      if (text.length < 2) { hideSelectionPopover(); return; }
      const anchorNode = sel.anchorNode;
      const blockEl = anchorNode && (anchorNode.nodeType === 1 ? anchorNode : anchorNode.parentElement)?.closest('.canvas-block');
      if (!blockEl || !$('paperCanvas').contains(blockEl)) { hideSelectionPopover(); return; }
      const block = state.doc.blocks.find((b) => b.id === blockEl.dataset.blockId);
      if (!block || !['paragraph', 'heading', 'quote', 'list', 'svg-quote'].includes(block.type)) {
        hideSelectionPopover();
        return;
      }
      const rect = sel.getRangeAt(0).getBoundingClientRect();
      if (!rect.width && !rect.height) { hideSelectionPopover(); return; }
      state.selectedBlockId = block.id;
      state.selectedText = text.slice(0, 120);
      const pop = $('selectionPopover');
      pop.style.left = Math.min(window.innerWidth - 110, Math.max(110, rect.left + rect.width / 2)) + 'px';
      pop.style.top = Math.max(54, rect.top - 8) + 'px';
      pop.hidden = false;
      syncCanvasSelectionClasses();
      renderOutline();
    }, 10);
  });

  document.addEventListener('mousedown', (e) => {
    if (!e.target.closest('#selectionPopover')) hideSelectionPopover();
  });

  $('annotateSelectionBtn').onclick = () => {
    hideSelectionPopover();
    switchInspectorTab('annotations');
    setMobilePane('inspector');
    renderAnnotationComposer();
    $('annotationInput').focus();
  };

  $('boldSelectionBtn').onclick = () => {
    const block = selectedBlock();
    const sel = state.selectedText;
    hideSelectionPopover();
    if (!block || !sel) return;
    if (['paragraph', 'heading', 'quote'].includes(block.type) && (block.text || '').includes(sel)) {
      pushUndo();
      block.text = block.text.replace(sel, `**${sel}**`);
      patchSingleBlockDom(block.id);
      renderPropsInspector();
      toast('已为选中文字添加加粗');
    }
  };

  function selectBlock(blockId, opts = {}) {
    state.selectedBlockId = blockId;
    if (!opts.preserveSelection) state.selectedText = '';
    syncCanvasSelectionClasses();
    renderOutline();
    renderPropsInspector();
    renderAnnotationComposer();
    if (opts.openTab) {
      switchInspectorTab(opts.openTab);
      if (window.innerWidth <= 960) setMobilePane('inspector');
    }
    if (opts.focusComposer) {
      setTimeout(() => $('annotationInput').focus(), 40);
    }
    if (opts.scrollCanvas) {
      const el = $('paperCanvas').querySelector(`.canvas-block[data-block-id="${blockId}"]`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  // ---- Block CRUD & Ordering ----
  function createDefaultBlock(type) {
    const id = nextId('b');
    const presets = Presets;
    switch (type) {
      case 'heading': return { id, type, text: '新章节标题' };
      case 'paragraph': return { id, type, text: '在这里写下正文段落，支持用 **加粗** 或 ==高亮== 标记阅读重点。' };
      case 'quote': return { id, type, text: '用一句简短有力的引语，帮读者停顿片刻。' };
      case 'list': return { id, type, ordered: true, items: ['第一条要点说明', '第二条要点说明', '第三条要点说明'] };
      case 'image': return { id, type, src: presets[0].src, layout: 'rounded', width: '100%', caption: presets[0].caption };
      case 'diptych': return {
        id, type, style: 'staggered', rounded: true,
        leftSrc: presets[1].src, leftCaption: presets[1].caption,
        rightSrc: presets[2].src, rightCaption: presets[2].caption
      };
      case 'svg-banner': return { id, type, badge: 'NEW', title: '章节横幅标题', subtitle: '可编辑副标题与风格', style: 'ribbon' };
      case 'svg-divider': return { id, type, pattern: 'diamond', label: 'PART' };
      case 'svg-quote': return { id, type, motif: 'frame', quote: '把排版交给结构，把注意力还给文字本身。', author: state.doc.title || '纸序摘录' };
      case 'svg-stats': return {
        id, type, mode: 'steps', heading: '三步结构图解',
        items: [
          { num: '01', label: '定调', desc: '选配色与刊头' },
          { num: '02', label: '排布', desc: '插图与 SVG 块' },
          { num: '03', label: '复核', desc: '批注精修直贴' }
        ]
      };
      case 'svg-reveal': return { id, type, tag: 'SMIL 互动', prompt: '轻触展开 · 查看隐藏彩蛋 ＋', revealText: currentTheme().tip || '留一角空纸给山间的雾。' };
      case 'svg-lighthouse': return { id, type, beforeText: '轻点，点亮灯塔', afterText: '愿望灯塔已点亮' };
      default: return { id, type: 'paragraph', text: '' };
    }
  }

  function insertBlock(blockOrType, afterId = state.selectedBlockId) {
    pushUndo();
    const block = typeof blockOrType === 'string' ? createDefaultBlock(blockOrType) : blockOrType;
    const idx = afterId ? state.doc.blocks.findIndex((b) => b.id === afterId) : -1;
    if (idx >= 0) state.doc.blocks.splice(idx + 1, 0, block);
    else state.doc.blocks.push(block);
    state.selectedBlockId = block.id;
    state.selectedText = '';
    renderCanvas();
    renderOutline();
    renderPropsInspector();
    renderAnnotationComposer();
    switchInspectorTab('props');
    selectBlock(block.id, { scrollCanvas: true });
    toast(`已插入「${BLOCK_LABELS[block.type] || '积木'}」`);
  }

  function moveBlock(blockId, delta) {
    const idx = state.doc.blocks.findIndex((b) => b.id === blockId);
    const next = idx + delta;
    if (idx < 0 || next < 0 || next >= state.doc.blocks.length) return;
    pushUndo();
    const [item] = state.doc.blocks.splice(idx, 1);
    state.doc.blocks.splice(next, 0, item);
    renderCanvas();
    renderOutline();
  }

  function deleteBlock(blockId) {
    if (state.doc.blocks.length <= 1) {
      toast('至少保留一个正文区块');
      return;
    }
    pushUndo();
    const idx = state.doc.blocks.findIndex((b) => b.id === blockId);
    if (idx < 0) return;
    state.doc.blocks.splice(idx, 1);
    state.annotations = state.annotations.filter((a) => a.blockId !== blockId);
    if (state.selectedBlockId === blockId) {
      state.selectedBlockId = state.doc.blocks[Math.max(0, idx - 1)]?.id || null;
    }
    cleanupUnusedUploadedImages();
    fullSyncUI();
    toast('已删除区块');
  }

  $('blockPalette').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-add]');
    if (btn) insertBlock(btn.dataset.add);
  });

  $('clearDocBtn').onclick = () => {
    if (!confirm('清空当前正文并保留空白段落？')) return;
    pushUndo();
    const freshId = nextId('b');
    state.doc.title = '未命名推文';
    state.doc.subtitle = '';
    state.doc.blocks = [{ id: freshId, type: 'paragraph', text: '从这里开始写作，或从左侧插入图片、SVG 卡片与互动积木。' }];
    state.annotations = [];
    state.selectedBlockId = freshId;
    cleanupUnusedUploadedImages();
    fullSyncUI();
  };

  // ---- Outline & Meta Inputs ----
  function renderOutline() {
    const list = $('outlineList');
    list.replaceChildren();
    state.doc.blocks.forEach((block, i) => {
      const item = document.createElement('div');
      item.className = 'outline-item' + (block.id === state.selectedBlockId ? ' active' : '');
      const openCount = openAnnotationsForBlock(block.id).length;
      const preview = Revision.getBlockPrimaryText(block).replace(/\*\*|==/g, '').trim() || '(空区块)';

      item.innerHTML =
        `<span class="outline-tag">${BLOCK_LABELS[block.type] || block.type}</span>` +
        `<span class="outline-text">${Renderer.esc(preview)}</span>` +
        (openCount ? `<span class="outline-pin">${openCount}</span>` : '') +
        `<span class="outline-actions">` +
        `<button type="button" data-act="up" title="上移" ${i === 0 ? 'disabled' : ''}>↑</button>` +
        `<button type="button" data-act="down" title="下移" ${i === state.doc.blocks.length - 1 ? 'disabled' : ''}>↓</button>` +
        `<button type="button" data-act="del" title="删除">×</button>` +
        `</span>`;

      item.onclick = (e) => {
        const actBtn = e.target.closest('button[data-act]');
        if (actBtn) {
          e.stopPropagation();
          if (actBtn.dataset.act === 'up') moveBlock(block.id, -1);
          if (actBtn.dataset.act === 'down') moveBlock(block.id, 1);
          if (actBtn.dataset.act === 'del') deleteBlock(block.id);
          return;
        }
        selectBlock(block.id, { openTab: 'props', scrollCanvas: true });
      };
      list.appendChild(item);
    });
  }

  function syncMetaInputs() {
    $('titleInput').value = state.doc.title || '';
    $('subjectInput').value = state.doc.subject || '';
    $('subtitleInput').value = state.doc.subtitle || '';
    $('authorInput').value = state.doc.author || '';
    $('showCoverToggle').checked = state.doc.showCover !== false;
    $('fontSizeSelect').value = String(state.doc.fontSize || 16);
    $('lineHeightSelect').value = String(state.doc.lineHeight || 1.88);
    $('accentColorInput').value = activeAccent();
    $('activeThemeName').textContent = currentTheme().name;

    for (const btn of $('coverLayoutChoices').children) {
      btn.setAttribute('aria-pressed', String(Number(btn.dataset.cover) === Number(state.doc.coverLayout)));
    }
    for (const btn of $('themeGrid').children) {
      btn.setAttribute('aria-pressed', String(Number(btn.dataset.themeIndex) === Number(state.doc.themeIndex)));
    }
  }

  $('titleInput').oninput = (e) => { state.doc.title = e.target.value; updateCoverDom(); updateCanvasMeta(); };
  $('subjectInput').oninput = (e) => { state.doc.subject = e.target.value; updateCoverDom(); };
  $('subtitleInput').oninput = (e) => { state.doc.subtitle = e.target.value; updateCoverDom(); };
  $('authorInput').oninput = (e) => { state.doc.author = e.target.value; updateCanvasMeta(); };

  // ---- Themes & Typography Controls ----
  function initThemeGrid() {
    const grid = $('themeGrid');
    grid.replaceChildren();
    Themes.forEach((t, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'theme-card';
      btn.dataset.themeIndex = String(idx);
      btn.innerHTML =
        `<span class="theme-dot" style="background:linear-gradient(135deg,${t.colors[0]} 45%,${t.colors[1]} 45% 72%,${t.colors[2]} 72%)"></span>` +
        `<span>${Renderer.esc(t.name)}</span>`;
      btn.onclick = () => {
        pushUndo();
        state.doc.themeIndex = idx;
        state.doc.customAccent = '';
        syncMetaInputs();
        renderCanvas();
      };
      grid.appendChild(btn);
    });
  }

  $('coverLayoutChoices').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-cover]');
    if (!btn) return;
    pushUndo();
    state.doc.coverLayout = Number(btn.dataset.cover);
    syncMetaInputs();
    renderCanvas();
  });

  $('showCoverToggle').onchange = (e) => {
    pushUndo();
    state.doc.showCover = e.target.checked;
    updateCoverDom();
  };

  $('fontSizeSelect').onchange = (e) => {
    state.doc.fontSize = Number(e.target.value);
    $('paperCanvas').style.fontSize = state.doc.fontSize + 'px';
  };

  $('lineHeightSelect').onchange = (e) => {
    state.doc.lineHeight = Number(e.target.value);
    renderCanvas();
  };

  $('accentColorInput').oninput = (e) => {
    state.doc.customAccent = e.target.value;
    renderCanvas();
  };

  $('resetAccentBtn').onclick = () => {
    state.doc.customAccent = '';
    $('accentColorInput').value = currentTheme().colors[2];
    renderCanvas();
  };

  // ---- Image Library (Presets + JPEG q=87 Upload / Drop / Paste + Cleanup) ----
  function isImageUsedInDoc(src) {
    return state.doc.blocks.some((b) =>
      (b.type === 'image' && b.src === src) ||
      (b.type === 'diptych' && (b.leftSrc === src || b.rightSrc === src))
    );
  }

  function cleanupUnusedUploadedImages() {
    // Keep uploaded images that are referenced or the 8 most recent so user isn't surprised while editing
    if (state.uploadedImages.length <= 12) return;
    state.uploadedImages = state.uploadedImages.filter((im, idx) =>
      isImageUsedInDoc(im.src) || idx >= state.uploadedImages.length - 8
    );
    renderUploadedPhotos();
  }

  function applyPhotoToSelectionOrInsert(src, caption, forceNew = false) {
    const sel = selectedBlock();
    if (!forceNew && sel && sel.type === 'image') {
      pushUndo();
      sel.src = src;
      if (caption && !sel.caption) sel.caption = caption;
      patchSingleBlockDom(sel.id);
      renderPropsInspector();
      renderOutline();
      toast('已替换选中图片，正文与版式保持不变');
      return;
    }
    if (!forceNew && sel && sel.type === 'diptych') {
      pushUndo();
      sel.rightSrc = src;
      if (caption) sel.rightCaption = caption;
      patchSingleBlockDom(sel.id);
      renderPropsInspector();
      toast('已更新双图右图');
      return;
    }
    insertBlock({
      id: nextId('b'),
      type: 'image',
      src,
      layout: 'rounded',
      width: '100%',
      caption: caption || ''
    });
  }

  function renderPresetPhotos() {
    const grid = $('presetPhotoGrid');
    grid.replaceChildren();
    for (const p of Presets) {
      const card = document.createElement('div');
      card.className = 'photo-card';
      card.innerHTML =
        `<img src="${p.src}" alt="${Renderer.esc(p.name)}">` +
        `<div class="photo-card-info">` +
        `<strong title="${Renderer.esc(p.caption)}">${Renderer.esc(p.name)}</strong>` +
        `<div class="photo-card-btns">` +
        `<button type="button" data-op="insert">插入</button>` +
        `<button type="button" data-op="replace">替换选中</button>` +
        `</div></div>`;
      card.querySelector('[data-op="insert"]').onclick = () => applyPhotoToSelectionOrInsert(p.src, p.caption, true);
      card.querySelector('[data-op="replace"]').onclick = () => applyPhotoToSelectionOrInsert(p.src, p.caption, false);
      grid.appendChild(card);
    }
  }

  function renderUploadedPhotos() {
    const header = $('uploadedSectionHeader');
    const grid = $('uploadedPhotoGrid');
    header.hidden = state.uploadedImages.length === 0;
    $('uploadedCount').textContent = `(${state.uploadedImages.length}/12)`;
    grid.replaceChildren();
    for (const im of state.uploadedImages) {
      const card = document.createElement('div');
      card.className = 'photo-card';
      card.innerHTML =
        `<img src="${im.src}" alt="${Renderer.esc(im.name)}">` +
        `<div class="photo-card-info">` +
        `<strong title="${Renderer.esc(im.name)}">${Renderer.esc(im.name)}</strong>` +
        `<div class="photo-card-btns">` +
        `<button type="button" data-op="use">使用</button>` +
        `<button type="button" data-op="rm">移除</button>` +
        `</div></div>`;
      card.querySelector('[data-op="use"]').onclick = () => applyPhotoToSelectionOrInsert(im.src, im.name.replace(/\.[^.]+$/, ''), false);
      card.querySelector('[data-op="rm"]').onclick = () => {
        state.uploadedImages = state.uploadedImages.filter((x) => x.id !== im.id);
        renderUploadedPhotos();
      };
      grid.appendChild(card);
    }
  }

  async function processUploadedFile(file) {
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > 6 * 1024 * 1024) {
      toast('请选择 6 MB 以内的 JPG、PNG 或 WebP 图片');
      return;
    }
    cleanupUnusedUploadedImages();
    if (state.uploadedImages.length >= 12) {
      // Remove oldest unused image automatically so quota never leaks
      const unusedIdx = state.uploadedImages.findIndex((im) => !isImageUsedInDoc(im.src));
      if (unusedIdx >= 0) state.uploadedImages.splice(unusedIdx, 1);
      else {
        toast('已达 12 张本地图片上限，请先移除不需要的图片');
        return;
      }
    }
    try {
      const bitmap = await createImageBitmap(file);
      const ratio = Math.min(1, 1400 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
      canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();
      // Encode as JPEG q=87 for WeChat Official Account compatibility (NOT WebP)
      const dataUrl = canvas.toDataURL('image/jpeg', 0.87);
      const entry = {
        id: nextId('img'),
        name: file.name || '粘贴图片.jpg',
        src: dataUrl,
        w: canvas.width,
        h: canvas.height
      };
      state.uploadedImages.unshift(entry);
      renderUploadedPhotos();

      const target = state.pendingUploadTarget;
      state.pendingUploadTarget = null;
      if (target) {
        const blk = state.doc.blocks.find((b) => b.id === target.blockId);
        if (blk) {
          pushUndo();
          if (blk.type === 'image') blk.src = dataUrl;
          else if (blk.type === 'diptych' && target.slot === 'left') blk.leftSrc = dataUrl;
          else if (blk.type === 'diptych' && target.slot === 'right') blk.rightSrc = dataUrl;
          patchSingleBlockDom(blk.id);
          renderPropsInspector();
          toast('图片已按 JPEG 87 压缩并替换');
          return;
        }
      }
      applyPhotoToSelectionOrInsert(dataUrl, entry.name.replace(/\.[^.]+$/, ''), false);
    } catch {
      toast('无法解码这张图片，请换一张再试');
    }
  }

  $('uploadImageBtn').onclick = () => {
    state.pendingUploadTarget = null;
    $('fileInput').click();
  };
  $('fileInput').onchange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) processUploadedFile(file);
  };

  for (const target of [$('imageDropzone'), $('paperCanvas')]) {
    target.addEventListener('dragover', (e) => {
      e.preventDefault();
      if (target === $('imageDropzone')) target.classList.add('dragover');
    });
    target.addEventListener('dragleave', () => {
      if (target === $('imageDropzone')) target.classList.remove('dragover');
    });
    target.addEventListener('drop', (e) => {
      e.preventDefault();
      if (target === $('imageDropzone')) target.classList.remove('dragover');
      const file = e.dataTransfer?.files?.[0];
      if (file && file.type.startsWith('image/')) processUploadedFile(file);
    });
  }

  document.addEventListener('paste', (e) => {
    if ($('pasteDialog').open) return;
    const item = Array.from(e.clipboardData?.items || []).find((x) => x.type.startsWith('image/'));
    if (item) {
      e.preventDefault();
      processUploadedFile(item.getAsFile());
    }
  });

  // ---- RIGHT INSPECTOR TAB 1: Block / Image / SVG Property Editor ----
  function renderPropsInspector() {
    const box = $('propsContainer');
    const block = selectedBlock();
    if (!block) {
      box.innerHTML = '<div class="empty-threads">点击手机画布中的任意区块，即可在此微调文案、图片版式或 SVG 矢量参数。</div>';
      return;
    }

    const esc = Renderer.esc;
    const card = document.createElement('div');
    card.className = 'prop-card';

    const head = `<div class="prop-head"><h3>${BLOCK_LABELS[block.type] || block.type}</h3><span class="prop-badge">${block.id}</span></div>`;

    if (['heading', 'paragraph', 'quote'].includes(block.type)) {
      card.innerHTML = head +
        `<label class="field"><span>内容文本（支持 **加粗**、==高亮==）</span>` +
        `<textarea id="propText" rows="${block.type === 'heading' ? 2 : 5}">${esc(block.text || '')}</textarea></label>` +
        `<div class="prop-actions">` +
        `<button type="button" class="soft-btn" id="propWrapBold"><b>B</b> 加粗选中</button>` +
        `<button type="button" class="soft-btn" id="propWrapMark">== 高亮选中</button>` +
        `<button type="button" class="soft-btn" id="propToSvgQuote">转为 SVG 金句卡</button>` +
        `<button type="button" class="primary-btn small" id="propAskCodex">✦ 批注此块</button>` +
        `</div>`;
      box.replaceChildren(card);

      const ta = card.querySelector('#propText');
      ta.oninput = () => {
        block.text = ta.value;
        patchSingleBlockDom(block.id);
        renderOutline();
      };
      const wrapSel = (token) => {
        const s = ta.selectionStart, end = ta.selectionEnd;
        const inner = ta.value.slice(s, end) || '重点文字';
        pushUndo();
        ta.setRangeText(token + inner + token, s, end, 'select');
        block.text = ta.value;
        patchSingleBlockDom(block.id);
        ta.focus();
      };
      card.querySelector('#propWrapBold').onclick = () => wrapSel('**');
      card.querySelector('#propWrapMark').onclick = () => wrapSel('==');
      card.querySelector('#propToSvgQuote').onclick = () => {
        pushUndo();
        const raw = (block.text || '').replace(/\*\*|==/g, '');
        Object.assign(block, { type: 'svg-quote', motif: 'frame', quote: raw, author: state.doc.title || '纸序摘录' });
        delete block.text;
        patchSingleBlockDom(block.id);
        renderOutline();
        renderPropsInspector();
        toast('已转换为可编辑 SVG 金句卡');
      };
      card.querySelector('#propAskCodex').onclick = () => selectBlock(block.id, { openTab: 'annotations', focusComposer: true });
      return;
    }

    if (block.type === 'list') {
      card.innerHTML = head +
        `<div class="chip-row">` +
        `<button type="button" data-ord="1" aria-pressed="${block.ordered ? 'true' : 'false'}">编号清单</button>` +
        `<button type="button" data-ord="0" aria-pressed="${!block.ordered ? 'true' : 'false'}">圆点清单</button>` +
        `</div>` +
        `<label class="field"><span>每行一条清单项</span>` +
        `<textarea id="propList" rows="6">${esc((block.items || []).join('\n'))}</textarea></label>` +
        `<div class="prop-actions"><button type="button" class="primary-btn small" id="propAskCodex">✦ 批注此块</button></div>`;
      box.replaceChildren(card);
      card.querySelectorAll('[data-ord]').forEach((btn) => {
        btn.onclick = () => {
          pushUndo();
          block.ordered = btn.dataset.ord === '1';
          patchSingleBlockDom(block.id);
          renderPropsInspector();
        };
      });
      card.querySelector('#propList').oninput = (e) => {
        block.items = e.target.value.split('\n');
        patchSingleBlockDom(block.id);
        renderOutline();
      };
      card.querySelector('#propAskCodex').onclick = () => selectBlock(block.id, { openTab: 'annotations', focusComposer: true });
      return;
    }

    if (block.type === 'image') {
      const layouts = [
        ['full', '通栏'], ['rounded', '圆角'], ['inset', '留白'], ['card', '微框卡片'], ['polaroid', '拍立得']
      ];
      const widths = ['100%', '88%', '76%'];
      card.innerHTML = head +
        `<img class="prop-preview-img" src="${esc(block.src)}" alt="当前图片">` +
        `<label class="field"><span>图片版式</span></label>` +
        `<div class="chip-row" id="imgLayoutRow">${layouts.map(([k, l]) =>
          `<button type="button" data-layout="${k}" aria-pressed="${(block.layout || 'rounded') === k}">${l}</button>`
        ).join('')}</div>` +
        `<label class="field"><span>宽度比例</span></label>` +
        `<div class="chip-row" id="imgWidthRow">${widths.map((w) =>
          `<button type="button" data-w="${w}" aria-pressed="${(block.width || '100%') === w}">${w}</button>`
        ).join('')}</div>` +
        `<label class="field"><span>图注说明</span><input id="propCaption" value="${esc(block.caption || '')}" placeholder="输入图片下方说明文字"></label>` +
        `<label class="field"><span>快速切换内置配图</span></label>` +
        `<div class="chip-row" id="imgPresetRow">${Presets.map((p) =>
          `<button type="button" data-src="${esc(p.src)}" data-cap="${esc(p.caption)}" aria-pressed="${block.src === p.src}">${esc(p.name)}</button>`
        ).join('')}</div>` +
        `<div class="prop-actions">` +
        `<button type="button" class="soft-btn" id="propReplaceUpload">上传替换此图</button>` +
        `<button type="button" class="soft-btn" id="propToDiptych">升级为错落双图</button>` +
        `<button type="button" class="primary-btn small" id="propAskCodex">✦ 批注此图</button>` +
        `</div>`;
      box.replaceChildren(card);

      card.querySelector('#imgLayoutRow').onclick = (e) => {
        const b = e.target.closest('button[data-layout]');
        if (!b) return;
        pushUndo();
        block.layout = b.dataset.layout;
        patchSingleBlockDom(block.id);
        renderPropsInspector();
      };
      card.querySelector('#imgWidthRow').onclick = (e) => {
        const b = e.target.closest('button[data-w]');
        if (!b) return;
        pushUndo();
        block.width = b.dataset.w;
        patchSingleBlockDom(block.id);
        renderPropsInspector();
      };
      card.querySelector('#propCaption').oninput = (e) => {
        block.caption = e.target.value;
        patchSingleBlockDom(block.id);
        renderOutline();
      };
      card.querySelector('#imgPresetRow').onclick = (e) => {
        const b = e.target.closest('button[data-src]');
        if (!b) return;
        pushUndo();
        block.src = b.dataset.src;
        block.caption = b.dataset.cap;
        patchSingleBlockDom(block.id);
        renderPropsInspector();
      };
      card.querySelector('#propReplaceUpload').onclick = () => {
        state.pendingUploadTarget = { blockId: block.id, slot: 'main' };
        $('fileInput').click();
      };
      card.querySelector('#propToDiptych').onclick = () => {
        pushUndo();
        const partner = Presets.find((p) => p.src !== block.src) || Presets[1];
        Object.assign(block, {
          type: 'diptych',
          style: 'staggered',
          rounded: true,
          leftSrc: block.src,
          leftCaption: block.caption || '左图细节',
          rightSrc: partner.src,
          rightCaption: partner.caption
        });
        delete block.src; delete block.caption; delete block.layout; delete block.width;
        patchSingleBlockDom(block.id);
        renderOutline();
        renderPropsInspector();
        toast('已升级为错落双图并排');
      };
      card.querySelector('#propAskCodex').onclick = () => selectBlock(block.id, { openTab: 'annotations', focusComposer: true });
      return;
    }

    if (block.type === 'diptych') {
      card.innerHTML = head +
        `<div class="chip-row" id="dipStyleRow">` +
        `<button type="button" data-st="staggered" aria-pressed="${(block.style || 'staggered') === 'staggered'}">错落双图</button>` +
        `<button type="button" data-st="even" aria-pressed="${block.style === 'even'}">齐平并排</button>` +
        `<button type="button" id="dipSwapBtn">⇄ 左右互换</button>` +
        `</div>` +
        `<div class="field-row">` +
        `<label class="field"><span>左图图注</span><input id="dipLeftCap" value="${esc(block.leftCaption || '')}"></label>` +
        `<label class="field"><span>右图图注</span><input id="dipRightCap" value="${esc(block.rightCaption || '')}"></label>` +
        `</div>` +
        `<div class="prop-actions">` +
        `<button type="button" class="soft-btn" id="dipUpLeft">上传换左图</button>` +
        `<button type="button" class="soft-btn" id="dipUpRight">上传换右图</button>` +
        `<button type="button" class="primary-btn small" id="propAskCodex">✦ 批注双图</button>` +
        `</div>`;
      box.replaceChildren(card);
      card.querySelectorAll('[data-st]').forEach((btn) => {
        btn.onclick = () => {
          pushUndo();
          block.style = btn.dataset.st;
          patchSingleBlockDom(block.id);
          renderPropsInspector();
        };
      });
      card.querySelector('#dipSwapBtn').onclick = () => {
        pushUndo();
        [block.leftSrc, block.rightSrc] = [block.rightSrc, block.leftSrc];
        [block.leftCaption, block.rightCaption] = [block.rightCaption, block.leftCaption];
        patchSingleBlockDom(block.id);
        renderPropsInspector();
      };
      card.querySelector('#dipLeftCap').oninput = (e) => { block.leftCaption = e.target.value; patchSingleBlockDom(block.id); };
      card.querySelector('#dipRightCap').oninput = (e) => { block.rightCaption = e.target.value; patchSingleBlockDom(block.id); };
      card.querySelector('#dipUpLeft').onclick = () => { state.pendingUploadTarget = { blockId: block.id, slot: 'left' }; $('fileInput').click(); };
      card.querySelector('#dipUpRight').onclick = () => { state.pendingUploadTarget = { blockId: block.id, slot: 'right' }; $('fileInput').click(); };
      card.querySelector('#propAskCodex').onclick = () => selectBlock(block.id, { openTab: 'annotations', focusComposer: true });
      return;
    }

    // ---- Editable SVG Blocks ----
    const accentRowHtml =
      `<label class="field"><span>积木强调色（留空跟随主题）</span>` +
      `<div class="color-row"><input type="color" id="svgAccent" value="${esc(block.accent || activeAccent())}">` +
      `<button type="button" id="svgAccentReset" class="mini-link">跟随主题</button></div></label>`;

    if (block.type === 'svg-banner') {
      const styles = [['ribbon', '丝带标牌'], ['stamp', '印章编号'], ['editorial-rule', '居中刊线']];
      card.innerHTML = head +
        `<div class="chip-row">${styles.map(([k, l]) =>
          `<button type="button" data-st="${k}" aria-pressed="${(block.style || 'ribbon') === k}">${l}</button>`
        ).join('')}</div>` +
        `<div class="field-row">` +
        `<label class="field"><span>徽章编号</span><input id="svgBadge" maxlength="10" value="${esc(block.badge || '')}"></label>` +
        `<label class="field"><span>主标题</span><input id="svgTitle" maxlength="24" value="${esc(block.title || '')}"></label>` +
        `</div>` +
        `<label class="field"><span>副标题</span><input id="svgSub" maxlength="44" value="${esc(block.subtitle || '')}"></label>` +
        accentRowHtml;
      box.replaceChildren(card);
      card.querySelectorAll('[data-st]').forEach((b) => {
        b.onclick = () => { pushUndo(); block.style = b.dataset.st; patchSingleBlockDom(block.id); renderPropsInspector(); };
      });
      card.querySelector('#svgBadge').oninput = (e) => { block.badge = e.target.value; patchSingleBlockDom(block.id); };
      card.querySelector('#svgTitle').oninput = (e) => { block.title = e.target.value; patchSingleBlockDom(block.id); renderOutline(); };
      card.querySelector('#svgSub').oninput = (e) => { block.subtitle = e.target.value; patchSingleBlockDom(block.id); };
    } else if (block.type === 'svg-divider') {
      const pats = [['diamond', '菱形'], ['wave', '波纹'], ['stars', '星芒'], ['botanical', '枝叶']];
      card.innerHTML = head +
        `<div class="chip-row">${pats.map(([k, l]) =>
          `<button type="button" data-pat="${k}" aria-pressed="${(block.pattern || 'diamond') === k}">${l}</button>`
        ).join('')}</div>` +
        `<label class="field"><span>居中短文字（留空显示纯图形）</span><input id="svgLabel" maxlength="18" value="${esc(block.label || '')}"></label>` +
        accentRowHtml;
      box.replaceChildren(card);
      card.querySelectorAll('[data-pat]').forEach((b) => {
        b.onclick = () => { pushUndo(); block.pattern = b.dataset.pat; patchSingleBlockDom(block.id); renderPropsInspector(); };
      });
      card.querySelector('#svgLabel').oninput = (e) => { block.label = e.target.value; patchSingleBlockDom(block.id); };
    } else if (block.type === 'svg-quote') {
      const motifs = [['frame', '四角框'], ['ribbon', '引号丝带'], ['bracket', '左栏竖线']];
      card.innerHTML = head +
        `<div class="chip-row">${motifs.map(([k, l]) =>
          `<button type="button" data-m="${k}" aria-pressed="${(block.motif || 'frame') === k}">${l}</button>`
        ).join('')}</div>` +
        `<label class="field"><span>金句内容</span><textarea id="svgQuote" rows="3">${esc(block.quote || '')}</textarea></label>` +
        `<label class="field"><span>署名 / 出处</span><input id="svgAuthor" maxlength="32" value="${esc(block.author || '')}"></label>` +
        accentRowHtml;
      box.replaceChildren(card);
      card.querySelectorAll('[data-m]').forEach((b) => {
        b.onclick = () => { pushUndo(); block.motif = b.dataset.m; patchSingleBlockDom(block.id); renderPropsInspector(); };
      });
      card.querySelector('#svgQuote').oninput = (e) => { block.quote = e.target.value; patchSingleBlockDom(block.id); renderOutline(); };
      card.querySelector('#svgAuthor').oninput = (e) => { block.author = e.target.value; patchSingleBlockDom(block.id); };
    } else if (block.type === 'svg-stats') {
      const items = block.items || [];
      card.innerHTML = head +
        `<div class="chip-row">` +
        `<button type="button" data-md="metrics" aria-pressed="${(block.mode || 'metrics') === 'metrics'}">三栏指标</button>` +
        `<button type="button" data-md="steps" aria-pressed="${block.mode === 'steps'}">步骤箭头</button>` +
        `</div>` +
        `<label class="field"><span>图解标题</span><input id="svgHeading" value="${esc(block.heading || '')}"></label>` +
        items.slice(0, 3).map((it, i) =>
          `<div class="field-row" style="margin-bottom:6px">` +
          `<label class="field"><span>栏 ${i + 1} 数值</span><input data-idx="${i}" data-k="num" value="${esc(it.num)}"></label>` +
          `<label class="field"><span>栏 ${i + 1} 标签</span><input data-idx="${i}" data-k="label" value="${esc(it.label)}"></label>` +
          `</div>` +
          `<label class="field"><span>栏 ${i + 1} 短说明</span><input data-idx="${i}" data-k="desc" value="${esc(it.desc)}"></label>`
        ).join('') +
        accentRowHtml;
      box.replaceChildren(card);
      card.querySelectorAll('[data-md]').forEach((b) => {
        b.onclick = () => { pushUndo(); block.mode = b.dataset.md; patchSingleBlockDom(block.id); renderPropsInspector(); };
      });
      card.querySelector('#svgHeading').oninput = (e) => { block.heading = e.target.value; patchSingleBlockDom(block.id); };
      card.querySelectorAll('input[data-idx]').forEach((inp) => {
        inp.oninput = () => {
          const idx = Number(inp.dataset.idx);
          if (block.items[idx]) block.items[idx][inp.dataset.k] = inp.value;
          patchSingleBlockDom(block.id);
        };
      });
    } else if (block.type === 'svg-reveal') {
      card.innerHTML = head +
        `<label class="field"><span>揭晓小标签</span><input id="revTag" maxlength="24" value="${esc(block.tag || '')}"></label>` +
        `<label class="field"><span>点击前封签文案</span><input id="revPrompt" maxlength="36" value="${esc(block.prompt || '')}"></label>` +
        `<label class="field"><span>点击后展开文案</span><textarea id="revText" rows="2">${esc(block.revealText || '')}</textarea></label>` +
        accentRowHtml +
        `<div class="prop-actions"><button type="button" class="soft-btn" id="replayOneBtn">↻ 重置此卡动效</button></div>`;
      box.replaceChildren(card);
      card.querySelector('#revTag').oninput = (e) => { block.tag = e.target.value; patchSingleBlockDom(block.id); };
      card.querySelector('#revPrompt').oninput = (e) => { block.prompt = e.target.value; patchSingleBlockDom(block.id); };
      card.querySelector('#revText').oninput = (e) => { block.revealText = e.target.value; patchSingleBlockDom(block.id); renderOutline(); };
      card.querySelector('#replayOneBtn').onclick = () => patchSingleBlockDom(block.id);
    } else if (block.type === 'svg-lighthouse') {
      card.innerHTML = head +
        `<p class="modal-tip" style="margin-top:0">内置纯 SMIL 声明式点击点亮灯塔，点击画布海面即可点亮光束，复制至微信后台仍可触发。</p>` +
        `<label class="field"><span>点亮前提示文案</span><input id="lhBefore" maxlength="20" value="${esc(block.beforeText || '')}"></label>` +
        `<label class="field"><span>点亮后文案</span><input id="lhAfter" maxlength="20" value="${esc(block.afterText || '')}"></label>` +
        `<div class="prop-actions"><button type="button" class="soft-btn" id="replayOneBtn">↻ 重置灯塔动效</button></div>`;
      box.replaceChildren(card);
      card.querySelector('#lhBefore').oninput = (e) => { block.beforeText = e.target.value; patchSingleBlockDom(block.id); };
      card.querySelector('#lhAfter').oninput = (e) => { block.afterText = e.target.value; patchSingleBlockDom(block.id); };
      card.querySelector('#replayOneBtn').onclick = () => patchSingleBlockDom(block.id);
    }

    const accInp = card.querySelector('#svgAccent');
    if (accInp) {
      accInp.oninput = () => { block.accent = accInp.value; patchSingleBlockDom(block.id); };
      card.querySelector('#svgAccentReset').onclick = () => {
        delete block.accent;
        accInp.value = activeAccent();
        patchSingleBlockDom(block.id);
      };
    }
  }

  // ---- RIGHT INSPECTOR TAB 2: Codex-Style Inline Annotation & Diff Revision ----
  function getQuickIntentsForBlock(block) {
    if (!block) return [];
    if (['paragraph', 'quote', 'heading'].includes(block.type)) {
      return [
        '精简提炼',
        '克制高级语气',
        '扩写细节',
        '加粗重点短语',
        '转为 SVG 金句卡',
        '插入 SMIL 展开卡'
      ];
    }
    if (block.type === 'list') {
      return ['精简提炼', '转为 SVG 三栏图解', '插入 SMIL 展开卡'];
    }
    if (block.type === 'image') {
      return ['改为错落双图', '拍立得相框', '更换冬夜港湾图', '补齐编辑图注'];
    }
    if (block.type === 'diptych') {
      return ['改为齐平并排', '左右互换配图', '补齐双图注'];
    }
    return ['润色卡片文案', '切换图形样式', '插入 SMIL 展开卡'];
  }

  function renderAnnotationComposer() {
    const block = selectedBlock();
    const anchor = $('composerAnchor');
    const intentsBox = $('quickIntents');
    intentsBox.replaceChildren();

    if (!block) {
      anchor.textContent = '请先在手机画布点击或划选一个区块';
      $('submitAnnotationBtn').disabled = true;
      return;
    }

    $('submitAnnotationBtn').disabled = false;
    const idx = state.doc.blocks.findIndex((b) => b.id === block.id) + 1;
    const label = `${BLOCK_LABELS[block.type] || block.type} #${idx}`;
    anchor.textContent = state.selectedText
      ? `锚定 ${label} · 划选「${state.selectedText.slice(0, 26)}${state.selectedText.length > 26 ? '…' : ''}」`
      : `锚定 ${label} · 整块批注`;

    for (const intent of getQuickIntentsForBlock(block)) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = intent;
      btn.onclick = () => {
        $('annotationInput').value = intent;
        submitAnnotation();
      };
      intentsBox.appendChild(btn);
    }
  }

  async function runRevisionForAnnotation(ann) {
    const theme = currentTheme();
    if (hasByok()) {
      try {
        ann.proposal = await Revision.generateByokRevision(ann, state.doc, theme, state.byok);
        ann.status = 'suggested';
        return;
      } catch (err) {
        toast(`BYOK 接口调用失败（${err.message}），已自动回退到本地修订引擎`);
      }
    }
    ann.proposal = Revision.generateLocalRevision(ann, state.doc, theme);
    ann.status = 'suggested';
  }

  async function submitAnnotation() {
    const block = selectedBlock();
    const instruction = $('annotationInput').value.trim();
    if (!block || !instruction) {
      $('annotationInput').focus();
      return;
    }
    const ann = {
      id: nextId('ann'),
      blockId: block.id,
      selectedText: state.selectedText || '',
      instruction,
      status: 'pending',
      createdAt: Date.now(),
      proposal: null
    };
    state.annotations.unshift(ann);
    state.focusedAnnotationId = ann.id;
    state.threadFilter = 'open';
    $('annotationInput').value = '';
    $('submitAnnotationBtn').disabled = true;
    $('submitAnnotationBtn').textContent = '生成中…';
    renderAnnotationList();

    try {
      await runRevisionForAnnotation(ann);
    } catch (e) {
      toast(e.message);
      state.annotations = state.annotations.filter((a) => a.id !== ann.id);
    } finally {
      $('submitAnnotationBtn').disabled = false;
      $('submitAnnotationBtn').textContent = '生成修订 Diff ↗';
    }

    syncCanvasSelectionClasses();
    renderOutline();
    renderAnnotationList();
  }

  $('annotationForm').onsubmit = (e) => {
    e.preventDefault();
    submitAnnotation();
  };

  $('demoFlowBtn').onclick = () => {
    loadSample(state.sampleId, false);
    switchInspectorTab('annotations');
    toast('已载入示例批注与红绿 Diff，可直接点「接受修改」体验');
  };

  function applyAnnotation(annId) {
    const ann = state.annotations.find((a) => a.id === annId);
    if (!ann || !ann.proposal) return;
    const idx = state.doc.blocks.findIndex((b) => b.id === ann.blockId);
    if (idx < 0) { toast('原区块已不存在'); return; }

    pushUndo();
    const prop = ann.proposal;
    if (prop.kind === 'insert-after' && prop.insertedBlock) {
      const inserted = clone(prop.insertedBlock);
      state.doc.blocks.splice(idx + 1, 0, inserted);
      ann.appliedInsertedId = inserted.id;
      ann.status = 'applied';
      renderCanvas();
    } else if (prop.afterBlock) {
      ann.backupBeforeBlock = clone(state.doc.blocks[idx]);
      state.doc.blocks[idx] = clone(prop.afterBlock);
      ann.status = 'applied';
      patchSingleBlockDom(ann.blockId);
    }
    syncCanvasSelectionClasses();
    renderOutline();
    renderPropsInspector();
    renderAnnotationList();
    toast('已应用修订到画布');
  }

  function revertAppliedAnnotation(annId) {
    const ann = state.annotations.find((a) => a.id === annId);
    if (!ann || ann.status !== 'applied') return;
    pushUndo();
    if (ann.proposal?.kind === 'insert-after' && ann.appliedInsertedId) {
      state.doc.blocks = state.doc.blocks.filter((b) => b.id !== ann.appliedInsertedId);
      renderCanvas();
    } else if (ann.backupBeforeBlock) {
      const idx = state.doc.blocks.findIndex((b) => b.id === ann.blockId);
      if (idx >= 0) {
        state.doc.blocks[idx] = clone(ann.backupBeforeBlock);
        patchSingleBlockDom(ann.blockId);
      }
    }
    ann.status = 'suggested';
    syncCanvasSelectionClasses();
    renderOutline();
    renderPropsInspector();
    renderAnnotationList();
    toast('已撤回此条修订');
  }

  function rejectAnnotation(annId) {
    const ann = state.annotations.find((a) => a.id === annId);
    if (!ann) return;
    pushUndo();
    ann.status = 'rejected';
    syncCanvasSelectionClasses();
    renderOutline();
    renderAnnotationList();
    toast('已拒绝该修订建议');
  }

  $('applyAllBtn').onclick = () => {
    const ready = state.annotations.filter((a) => a.status === 'suggested' && a.proposal);
    if (!ready.length) return;
    pushUndo();
    for (const ann of ready) {
      const idx = state.doc.blocks.findIndex((b) => b.id === ann.blockId);
      if (idx < 0) continue;
      if (ann.proposal.kind === 'insert-after' && ann.proposal.insertedBlock) {
        const inserted = clone(ann.proposal.insertedBlock);
        state.doc.blocks.splice(idx + 1, 0, inserted);
        ann.appliedInsertedId = inserted.id;
      } else if (ann.proposal.afterBlock) {
        ann.backupBeforeBlock = clone(state.doc.blocks[idx]);
        state.doc.blocks[idx] = clone(ann.proposal.afterBlock);
      }
      ann.status = 'applied';
    }
    fullSyncUI();
    toast(`已一键应用 ${ready.length} 条批注修订`);
  };

  function renderAnnotationList() {
    const open = state.annotations.filter((a) => a.status === 'pending' || a.status === 'suggested');
    const resolved = state.annotations.filter((a) => a.status === 'applied' || a.status === 'rejected');

    $('openAnnotationCount').textContent = String(open.length);
    $('openCountSub').textContent = String(open.length);
    $('resolvedCountSub').textContent = String(resolved.length);
    $('applyAllBtn').hidden = open.filter((a) => a.status === 'suggested').length < 2;

    for (const btn of document.querySelectorAll('.thread-filter button')) {
      btn.setAttribute('aria-pressed', String(btn.dataset.filter === state.threadFilter));
    }

    const list = $('annotationList');
    list.replaceChildren();
    const visible = state.threadFilter === 'open'
      ? open
      : state.threadFilter === 'resolved'
        ? resolved
        : state.annotations;

    if (!visible.length) {
      list.innerHTML = `<div class="empty-threads">${state.threadFilter === 'open' ? '当前没有待处理批注。<br>划选正文文字或点击画布区块即可发起 Codex 批注。' : '暂无已处理的批注记录。'}</div>`;
      return;
    }

    const esc = Renderer.esc;
    const theme = currentTheme();

    for (const ann of visible) {
      const bIdx = state.doc.blocks.findIndex((b) => b.id === ann.blockId);
      const blk = bIdx >= 0 ? state.doc.blocks[bIdx] : null;
      const anchorLabel = blk ? `${BLOCK_LABELS[blk.type] || blk.type} #${bIdx + 1}` : '已移除区块';
      const card = document.createElement('div');
      card.className = `thread-card status-${ann.status}` + (ann.id === state.focusedAnnotationId ? ' focused' : '');

      const statusText = {
        pending: '生成中…',
        suggested: '待确认 Diff',
        applied: '✓ 已应用',
        rejected: '已拒绝'
      }[ann.status] || ann.status;

      let proposalHtml = '';
      if (ann.proposal) {
        const prop = ann.proposal;
        const srcBadge = prop.source === 'llm' ? 'BYOK LLM' : '本地引擎';
        let bodyHtml = '';
        if (prop.textDiff && prop.textDiff.length) {
          bodyHtml = `<div class="diff-view">${Revision.renderDiffHtml(prop.textDiff)}</div>`;
        } else if (prop.changes && prop.changes.length) {
          bodyHtml = `<ul class="change-bullets">${prop.changes.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>`;
          const previewBlock = prop.kind === 'insert-after' ? prop.insertedBlock : prop.afterBlock;
          if (previewBlock && (previewBlock.type.startsWith('svg-') || previewBlock.type === 'diptych' || previewBlock.type === 'image')) {
            bodyHtml += `<div class="mini-preview-compare" style="background:${theme.colors[0]};color:${theme.colors[1]}">${Renderer.renderBlockInnerHtml(previewBlock, theme, { accent: activeAccent(), coverLayout: state.doc.coverLayout, lineHeight: 1.7 })}</div>`;
          }
        }
        proposalHtml =
          `<div class="proposal-box">` +
          `<p class="proposal-summary"><span>${esc(prop.summary)}</span><small>${srcBadge}</small></p>` +
          bodyHtml + `</div>`;
      }

      let actionsHtml = '';
      if (ann.status === 'suggested') {
        actionsHtml =
          `<div class="thread-actions">` +
          `<button type="button" class="btn-accept" data-act="accept">✓ 接受修改</button>` +
          `<button type="button" class="btn-reject" data-act="reject">✕ 拒绝</button>` +
          `<button type="button" class="btn-reject" data-act="regen" title="重新生成">↻</button>` +
          `</div>`;
      } else if (ann.status === 'applied') {
        actionsHtml =
          `<div class="thread-actions"><button type="button" class="btn-reject" data-act="revert">↶ 撤回此修订</button></div>`;
      }

      card.innerHTML =
        `<div class="thread-head">` +
        `<button type="button" class="thread-anchor-btn" data-act="jump">${esc(anchorLabel)}</button>` +
        `<span class="thread-status ${ann.status}">${statusText}</span>` +
        `</div>` +
        (ann.selectedText ? `<p class="thread-quote">“${esc(ann.selectedText)}”</p>` : '') +
        `<p class="thread-instr">${esc(ann.instruction)}</p>` +
        proposalHtml + actionsHtml;

      card.addEventListener('click', async (e) => {
        const btn = e.target.closest('button[data-act]');
        if (!btn) return;
        const act = btn.dataset.act;
        if (act === 'jump' && blk) {
          state.focusedAnnotationId = ann.id;
          selectBlock(blk.id, { scrollCanvas: true });
          renderAnnotationList();
        } else if (act === 'accept') {
          applyAnnotation(ann.id);
        } else if (act === 'reject') {
          rejectAnnotation(ann.id);
        } else if (act === 'revert') {
          revertAppliedAnnotation(ann.id);
        } else if (act === 'regen') {
          ann.status = 'pending';
          renderAnnotationList();
          await runRevisionForAnnotation(ann);
          renderAnnotationList();
        }
      });

      list.appendChild(card);
    }
  }

  document.querySelectorAll('.thread-filter button').forEach((btn) => {
    btn.onclick = () => {
      state.threadFilter = btn.dataset.filter;
      renderAnnotationList();
    };
  });

  // ---- Tab Switching (Rail / Inspector / Mobile) ----
  document.querySelectorAll('[data-rail]').forEach((tab) => {
    tab.onclick = () => {
      const target = tab.dataset.rail;
      document.querySelectorAll('[data-rail]').forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
      document.querySelectorAll('[data-rail-panel]').forEach((p) => { p.hidden = p.dataset.railPanel !== target; });
    };
  });

  function switchInspectorTab(target) {
    document.querySelectorAll('[data-inspector]').forEach((t) => t.setAttribute('aria-selected', String(t.dataset.inspector === target)));
    document.querySelectorAll('[data-inspector-panel]').forEach((p) => { p.hidden = p.dataset.inspectorPanel !== target; });
  }
  document.querySelectorAll('[data-inspector]').forEach((tab) => {
    tab.onclick = () => switchInspectorTab(tab.dataset.inspector);
  });

  function setMobilePane(pane) {
    document.querySelector('.workspace').dataset.mobilePane = pane;
    document.querySelectorAll('#mobileTabs button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pane === pane)));
  }
  document.querySelectorAll('#mobileTabs button').forEach((btn) => {
    btn.onclick = () => setMobilePane(btn.dataset.pane);
  });

  // Phone viewport width switcher (375 / 390 / 430)
  $('widthGroup').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-width]');
    if (!btn) return;
    state.phoneWidth = Number(btn.dataset.width);
    $('phoneShell').style.width = state.phoneWidth + 'px';
    for (const b of $('widthGroup').children) b.setAttribute('aria-pressed', String(b === btn));
    setTimeout(updatePreflightBadge, 220);
  });

  // ---- WeChat Export, Pre-flight & Paste Sandbox ----
  function currentExportHtml() {
    return Renderer.buildExportHtml(state.doc, currentTheme());
  }

  function updatePreflightBadge() {
    const report = Clipboard.runWechatPreflight(currentExportHtml(), $('paperCanvas'), state.doc);
    const badge = $('preflightBadge');
    if (!report.ok) {
      badge.textContent = '微信兼容 ✕';
      badge.classList.add('has-warn');
    } else if (report.warns > 0) {
      badge.textContent = `微信预检 · ${report.warns} 提示`;
      badge.classList.add('has-warn');
    } else {
      badge.textContent = '微信兼容 ✓';
      badge.classList.remove('has-warn');
    }
    return report;
  }

  function openPasteDialog(copiedTitle) {
    const exportHtml = currentExportHtml();
    const report = Clipboard.runWechatPreflight(exportHtml, $('paperCanvas'), state.doc);
    $('pasteDialogTitle').textContent = copiedTitle || '微信兼容性预检与试粘贴沙盒';

    const list = $('preflightList');
    list.innerHTML = report.checks.map((c) => {
      const icon = c.level === 'ok' ? '✓' : c.level === 'warn' ? '!' : '✕';
      return `<div class="preflight-row ${c.level}"><span class="preflight-dot">${icon}</span><div><strong>${Renderer.esc(c.title)}</strong><div>${Renderer.esc(c.detail)}</div></div></div>`;
    }).join('');

    const dlBox = $('assetDownloadDetails');
    const dlList = $('assetDownloadList');
    dlList.replaceChildren();
    dlBox.hidden = report.images.length === 0;
    report.images.forEach((im, idx) => {
      const a = document.createElement('a');
      a.href = im.src;
      a.download = `paper-img-${idx + 1}.jpg`;
      a.textContent = `${im.label} ↓`;
      dlList.appendChild(a);
    });

    const frame = $('pasteSandboxFrame');
    frame.srcdoc =
      '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\';img-src \'self\' data:;style-src \'unsafe-inline\';form-action \'none\'"><style>body{margin:0;padding:10px;font:14px -apple-system,PingFang SC,sans-serif;background:#fff}article{min-height:240px;outline:none}article:empty::before{content:"点击此处并按 ⌘V / Ctrl+V 粘贴，实测公众号渲染与 SMIL 点击动效";color:#889}img,svg{max-width:100%}</style></head><body><article role="textbox" contenteditable="true"></article></body></html>';

    if (!$('pasteDialog').open) $('pasteDialog').showModal();
  }

  async function doCopyArticle(openModal = true) {
    const html = currentExportHtml();
    const plain = $('paperCanvas').innerText.trim();
    try {
      const mode = await Clipboard.copyRichArticle(html, plain);
      toast(mode === 'copy-event' ? '已按 SMIL 保留模式复制图文，可直接粘贴到公众号' : '已复制图文，请在目标编辑器核对');
      if (openModal) openPasteDialog('已复制公众号正文 · 可在下方试粘贴');
    } catch {
      toast('剪贴板写入受限，请尝试导出 HTML 或在沙盒内手动复制');
      if (openModal) openPasteDialog('手动复制或导出 HTML');
    }
  }

  async function doCopyTitle() {
    try {
      await Clipboard.copyPlainText(state.doc.title || '');
      toast('已复制文章标题，可直贴公众号标题栏');
    } catch {
      toast('复制标题失败，请手动复制');
    }
  }

  $('copyArticleBtn').onclick = () => doCopyArticle(true);
  $('modalCopyBodyBtn').onclick = () => doCopyArticle(false);
  $('copyTitleBtn').onclick = doCopyTitle;
  $('modalCopyTitleBtn').onclick = doCopyTitle;
  $('pasteTestBtn').onclick = () => openPasteDialog('本机富文本试粘贴沙盒');
  $('preflightBadge').onclick = () => openPasteDialog('微信兼容性预检报告');

  $('exportHtmlBtn').onclick = () => {
    const full = Clipboard.buildStandaloneHtml(state.doc.title, currentExportHtml());
    const url = URL.createObjectURL(new Blob([full], { type: 'text/html;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = (state.doc.title || '纸序图文').replace(/[\\/:*?"<>|]/g, '_') + '.html';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 25000);
    toast('已导出独立 HTML 文件');
  };

  // ---- Bulk Markdown / Text Import Modal ----
  $('openImportBtn').onclick = () => {
    $('importTextarea').value = '';
    $('importDialog').showModal();
    $('importTextarea').focus();
  };

  $('importForm').onsubmit = (e) => {
    e.preventDefault();
    const raw = $('importTextarea').value.trim();
    if (!raw) return;
    const append = $('importAppendToggle').checked;
    const lines = raw.split('\n');
    const parsed = [];
    let listBuf = null;

    const flushList = () => {
      if (listBuf && listBuf.items.length) parsed.push(listBuf);
      listBuf = null;
    };

    for (const line of lines) {
      const s = line.trim();
      if (!s) { flushList(); continue; }
      if (/^#{1,3}\s+/.test(s)) {
        flushList();
        parsed.push({ id: nextId('b'), type: 'heading', text: s.replace(/^#+\s+/, '') });
      } else if (s.startsWith('>')) {
        flushList();
        parsed.push({ id: nextId('b'), type: 'quote', text: s.replace(/^>\s*/, '') });
      } else if (/^[-*•]\s+/.test(s) || /^\d+\.\s+/.test(s)) {
        const ordered = /^\d+\./.test(s);
        if (!listBuf || listBuf.ordered !== ordered) {
          flushList();
          listBuf = { id: nextId('b'), type: 'list', ordered, items: [] };
        }
        listBuf.items.push(s.replace(/^(?:[-*•]|\d+\.)\s+/, ''));
      } else {
        flushList();
        parsed.push({ id: nextId('b'), type: 'paragraph', text: s });
      }
    }
    flushList();

    if (!parsed.length) return;
    pushUndo();
    if (append) state.doc.blocks.push(...parsed);
    else {
      state.doc.blocks = parsed;
      state.annotations = [];
    }
    state.selectedBlockId = parsed[0].id;
    $('importDialog').close();
    fullSyncUI();
    toast(`已导入 ${parsed.length} 个排版积木`);
  };

  // ---- BYOK Settings Modal ----
  function openApiDialog() {
    $('apiBaseInput').value = state.byok.baseUrl || '';
    $('apiKeyInput').value = state.byok.apiKey || '';
    $('apiModelInput').value = state.byok.model || 'gpt-4o-mini';
    $('apiPersistSession').checked = !!state.byok.persist;
    $('apiDialog').showModal();
  }

  $('apiSettingsBtn').onclick = openApiDialog;
  $('engineModePill').onclick = openApiDialog;

  $('apiForm').onsubmit = (e) => {
    e.preventDefault();
    state.byok = {
      baseUrl: $('apiBaseInput').value.trim(),
      apiKey: $('apiKeyInput').value.trim(),
      model: $('apiModelInput').value.trim() || 'gpt-4o-mini',
      persist: $('apiPersistSession').checked
    };
    try {
      if (state.byok.persist && hasByok()) sessionStorage.setItem('paper_byok_v1', JSON.stringify(state.byok));
      else sessionStorage.removeItem('paper_byok_v1');
    } catch {}
    updateEngineModeBadge();
    $('apiDialog').close();
    toast(hasByok() ? 'BYOK 接口已保存，批注修订将直连您的模型' : '未填写密钥，继续使用零配置本地修订引擎');
  };

  $('apiClearBtn').onclick = () => {
    state.byok = { baseUrl: '', apiKey: '', model: 'gpt-4o-mini', persist: false };
    try { sessionStorage.removeItem('paper_byok_v1'); } catch {}
    updateEngineModeBadge();
    $('apiDialog').close();
    toast('已清除密钥并切回本地修订引擎');
  };

  // Generic modal close buttons & backdrop click
  document.querySelectorAll('button[data-close]').forEach((btn) => {
    btn.onclick = () => $(btn.dataset.close)?.close();
  });
  document.querySelectorAll('dialog.modal').forEach((dlg) => {
    dlg.addEventListener('click', (e) => {
      if (e.target === dlg) dlg.close();
    });
  });

  // ---- Full UI Sync ----
  function fullSyncUI() {
    renderSamplePills();
    syncMetaInputs();
    renderCanvas();
    renderOutline();
    renderPropsInspector();
    renderAnnotationComposer();
    renderAnnotationList();
    syncHistoryButtons();
  }

  // ---- Bootstrap ----
  initDarkMode();
  loadByokSettings();
  initThemeGrid();
  renderPresetPhotos();
  renderUploadedPhotos();
  loadSample('christmas', false);
})();
