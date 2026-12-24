'use strict';

(function () {
  const books = window.TEXTBOOK_BOOKS || [];
  const lessons = window.TEXTBOOK_LESSONS || [];
  const labs = window.TEXTBOOK_LABS;

  const $ = id => document.getElementById(id);

  const state = {
    lessonId: lessons[0].id,
    activeSegmentId: lessons[0].segments[0].id,
    visitedByLesson: {},
    quizAnswers: {},
    shelfFilter: 'all',
    selectedSyllabusBookId: null,
    labStates: { sets: {}, trig: {}, riemann: {}, physics: {} },
    destroyRightLab: null,
    destroyModalLab: null,
    observer: null,
    clickLockUntil: 0
  };

  function esc(str) {
    return String(str)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');
  }

  function currentLesson() {
    return lessons.find(l => l.id === state.lessonId) || lessons[0];
  }

  function currentSegment() {
    const lesson = currentLesson();
    return lesson.segments.find(s => s.id === state.activeSegmentId) || lesson.segments[0];
  }

  function getVisitedSet(lessonId) {
    if (!state.visitedByLesson[lessonId]) {
      state.visitedByLesson[lessonId] = new Set();
    }
    return state.visitedByLesson[lessonId];
  }

  /* ---- Theme Sync (localStorage.theme <-> html.theme-dark) ---- */
  function syncThemeUI() {
    const dark = document.documentElement.classList.contains('theme-dark');
    const btn = $('theme-toggle');
    const label = $('theme-label');
    if (btn) btn.setAttribute('aria-pressed', String(dark));
    if (label) label.textContent = dark ? '暖纸' : '墨夜';
  }

  function toggleTheme() {
    const dark = !document.documentElement.classList.contains('theme-dark');
    document.documentElement.classList.toggle('theme-dark', dark);
    try {
      localStorage.setItem('theme', dark ? 'dark' : 'light');
    } catch (e) {}
    syncThemeUI();
  }

  /* ---- Top Lesson Switcher ---- */
  function renderLessonTabs() {
    const wrap = $('lesson-tabs');
    wrap.innerHTML = lessons.map(l => `
      <button
        type="button"
        class="lesson-tab"
        role="tab"
        data-lesson-id="${l.id}"
        aria-selected="${l.id === state.lessonId}"
      >
        <span class="tab-dot" aria-hidden="true"></span>
        <span>${esc(l.shortLabel)}</span>
      </button>
    `).join('');

    wrap.querySelectorAll('[data-lesson-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        selectLesson(btn.dataset.lessonId);
      });
    });
  }

  /* ---- 12-Book Bookshelf Drawer ---- */
  function toggleShelf(forceOpen) {
    const drawer = $('bookshelf-drawer');
    const btn = $('shelf-toggle');
    const open = typeof forceOpen === 'boolean' ? forceOpen : drawer.hidden;
    drawer.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    if (open) renderBookshelf();
  }

  function renderBookshelf() {
    const grid = $('bookshelf-grid');
    const filtered = state.shelfFilter === 'all' ? books : books.filter(b => b.subject === state.shelfFilter);
    const activeLesson = currentLesson();

    grid.innerHTML = filtered.map(b => {
      const hasPlayable = b.playableLessons && b.playableLessons.length > 0;
      const isCurrentBook = activeLesson.bookId === b.id;
      return `
        <article class="book-card ${hasPlayable ? 'is-playable' : ''} ${isCurrentBook ? 'is-current' : ''}">
          <div class="book-card-top">
            <span class="subject-tag ${b.subject}">${esc(b.subjectLabel)}</span>
            <span class="status-pill ${hasPlayable ? 'playable' : ''}">
              ${hasPlayable ? `★ ${b.playableLessons.length} 节交互样章` : '书-章-节大纲'}
            </span>
          </div>
          <h3>${esc(b.title)}</h3>
          <p>${esc(b.summary)}</p>
          <div class="book-card-actions">
            ${hasPlayable
              ? b.playableLessons.map(pl => `
                  <button type="button" class="book-action-btn primary" data-open-lesson="${pl.id}">
                    进入 ${esc(pl.label)}
                  </button>
                `).join('')
              : `<button type="button" class="book-action-btn" data-preview-book="${b.id}">浏览章节大纲</button>`
            }
          </div>
        </article>
      `;
    }).join('');

    grid.querySelectorAll('[data-open-lesson]').forEach(btn => {
      btn.addEventListener('click', () => {
        selectLesson(btn.dataset.openLesson);
        toggleShelf(false);
      });
    });

    grid.querySelectorAll('[data-preview-book]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.selectedSyllabusBookId = btn.dataset.previewBook;
        renderSyllabusPreview();
      });
    });

    renderSyllabusPreview();
  }

  function renderSyllabusPreview() {
    const box = $('syllabus-preview');
    const book = books.find(b => b.id === state.selectedSyllabusBookId);
    if (!book) {
      box.hidden = true;
      return;
    }
    const rec = lessons.find(l => l.id === book.recommendedLesson) || lessons[0];
    box.hidden = false;
    box.innerHTML = `
      <div class="syllabus-head">
        <div>
          <div class="eyebrow">结构化教材大纲 · ${esc(book.subjectLabel)}</div>
          <h3>${esc(book.title)}</h3>
        </div>
        <button type="button" class="icon-close" id="syllabus-close" aria-label="收起大纲">✕</button>
      </div>
      <div class="syllabus-chapters">
        ${book.chapters.map(ch => `
          <div class="syllabus-chapter">
            <strong>${esc(ch.title)}</strong>
            <span>${esc(ch.sections)}</span>
          </div>
        `).join('')}
      </div>
      <div class="syllabus-note">
        <span>公开作品集精选 4 节跨学科原创交互样章（数学代数 / 三角 / 微积分 / 物理力学）；本地完整流水线覆盖全部 12 册。</span>
        <button type="button" class="book-action-btn primary" id="syllabus-jump">体验关联交互课：${esc(rec.shortLabel)} →</button>
      </div>
    `;
    $('syllabus-close')?.addEventListener('click', () => {
      state.selectedSyllabusBookId = null;
      box.hidden = true;
    });
    $('syllabus-jump')?.addEventListener('click', () => {
      selectLesson(rec.id);
      toggleShelf(false);
    });
  }

  /* ---- Banner & Rail ---- */
  function renderBanner(lesson) {
    $('breadcrumbs').innerHTML = `
      <button type="button" id="crumb-shelf">甲种本 12 册书架</button>
      <span class="sep">/</span>
      <span>${esc(lesson.bookTitle)}</span>
      <span class="sep">/</span>
      <span>${esc(lesson.chapterTitle)}</span>
      <span class="sep">/</span>
      <strong>${esc(lesson.shortLabel)}</strong>
    `;
    $('crumb-shelf')?.addEventListener('click', () => toggleShelf(true));

    $('lesson-kicker').textContent = `${lesson.subjectLabel} · ${lesson.bookTitle}`;
    $('lesson-title').textContent = lesson.title;
    $('lesson-goal').textContent = lesson.goal;

    const quizSeg = lesson.segments[lesson.segments.length - 1];
    const qCount = quizSeg.blocks.find(b => b.type === 'quiz')?.questions.length || 0;
    const visited = getVisitedSet(lesson.id).size;

    $('lesson-meta').innerHTML = `
      <span class="meta-pill">主线 <b>${lesson.segments.length}</b> 段</span>
      <span class="meta-pill">交互实验 <b>1</b> 套</span>
      <span class="meta-pill">互动自测 <b>${qCount}</b> 题</span>
      <span class="meta-pill" id="meta-progress">已读 <b>${visited}/${lesson.segments.length}</b></span>
    `;
  }

  function renderRail(lesson) {
    $('rail-heading').textContent = `${lesson.segments.length} 段主线`;
    const list = $('rail-nav-list');
    const visited = getVisitedSet(lesson.id);

    list.innerHTML = lesson.segments.map((seg, i) => {
      const idx = String(i + 1).padStart(2, '0');
      const active = seg.id === state.activeSegmentId;
      return `
        <button
          type="button"
          class="study-nav-item"
          data-visual-nav="${seg.id}"
          data-active="${active}"
          data-visited="${visited.has(seg.id)}"
          aria-pressed="${active}"
        >
          <span class="study-nav-index">${idx}</span>
          <span class="study-nav-copy">
            <strong>${esc(seg.title)}</strong>
            <small>${esc(seg.lead)}</small>
          </span>
        </button>
      `;
    }).join('');

    list.querySelectorAll('[data-visual-nav]').forEach(btn => {
      btn.addEventListener('click', () => {
        const targetId = btn.dataset.visualNav;
        state.clickLockUntil = Date.now() + 750;
        activateSegment(targetId);
        closeMobileRail();
        document.getElementById(`study-${targetId}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    updateProgressUI();
  }

  function updateProgressUI() {
    const lesson = currentLesson();
    const total = lesson.segments.length;
    const count = getVisitedSet(lesson.id).size;
    $('rail-progress-text').textContent = `${count} / ${total}`;
    $('rail-progress-fill').style.width = `${Math.round((count / total) * 100)}%`;
    const metaProg = $('meta-progress');
    if (metaProg) metaProg.innerHTML = `已读 <b>${count}/${total}</b>`;
  }

  /* ---- Center Textbook Reading Cards ---- */
  function renderBlock(block, lessonId) {
    if (block.type === 'prose') {
      return `<p>${esc(block.text)}</p>`;
    }
    if (block.type === 'definition' || block.type === 'pitfall') {
      return `
        <div class="block-callout ${block.type}">
          <div class="block-tag">${esc(block.tag)}</div>
          <p>${esc(block.text)}</p>
        </div>
      `;
    }
    if (block.type === 'formula') {
      return `
        <div class="block-callout formula">
          <div class="block-tag">${esc(block.tag)}</div>
          <div class="formula-display">${esc(block.formula)}</div>
          <p>${esc(block.text)}</p>
        </div>
      `;
    }
    if (block.type === 'example') {
      return `
        <div class="example-box">
          <div class="block-tag">${esc(block.tag)}</div>
          <div class="example-problem">${esc(block.problem)}</div>
          <details class="example-steps">
            <summary>▸ 查看分步推导解析</summary>
            <ol>${block.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
          </details>
        </div>
      `;
    }
    if (block.type === 'quiz') {
      return renderQuizMarkup(block.questions, lessonId);
    }
    return '';
  }

  function renderQuizMarkup(questions, lessonId) {
    const answers = state.quizAnswers[lessonId] || {};
    let answered = 0;
    let correctCount = 0;
    questions.forEach((q, qi) => {
      if (answers[qi] !== undefined) {
        answered++;
        if (answers[qi] === q.answer) correctCount++;
      }
    });

    return `
      <div class="quiz-stack" data-quiz-root="${lessonId}">
        <div class="quiz-summary-bar">
          <span>已完成 <strong>${answered} / ${questions.length}</strong> 题 · 正确 <strong>${correctCount}</strong> 题</span>
          <button type="button" class="quiz-reset-btn" data-quiz-reset="${lessonId}">重做本节自测</button>
        </div>
        ${questions.map((q, qi) => {
          const picked = answers[qi];
          const isDone = picked !== undefined;
          const isRight = picked === q.answer;
          return `
            <div class="quiz-item">
              <div class="quiz-item-q">${esc(q.q)}</div>
              <div class="quiz-options">
                ${q.options.map((opt, oi) => {
                  let cls = 'quiz-opt';
                  if (isDone) {
                    if (oi === q.answer) cls += ' correct';
                    else if (oi === picked) cls += ' wrong';
                  }
                  return `<button type="button" class="${cls}" data-quiz-q="${qi}" data-quiz-opt="${oi}" ${isDone ? 'disabled' : ''}>${String.fromCharCode(65 + oi)}. ${esc(opt)}</button>`;
                }).join('')}
              </div>
              ${isDone ? `<div class="quiz-feedback ${isRight ? 'correct' : 'wrong'}"><strong>${isRight ? '回答正确：' : '思路提示：'}</strong>${esc(q.explain)}</div>` : ''}
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function bindQuizHandlers(lesson) {
    const root = document.querySelector(`[data-quiz-root="${lesson.id}"]`);
    if (!root) return;
    const quizBlock = lesson.segments[lesson.segments.length - 1].blocks.find(b => b.type === 'quiz');
    if (!quizBlock) return;

    root.querySelectorAll('[data-quiz-q]').forEach(btn => {
      btn.addEventListener('click', () => {
        const qi = Number(btn.dataset.quizQ);
        const oi = Number(btn.dataset.quizOpt);
        if (!state.quizAnswers[lesson.id]) state.quizAnswers[lesson.id] = {};
        state.quizAnswers[lesson.id][qi] = oi;
        const parent = root.parentElement;
        if (parent) {
          parent.innerHTML = renderQuizMarkup(quizBlock.questions, lesson.id);
          bindQuizHandlers(lesson);
        }
      });
    });

    root.querySelector('[data-quiz-reset]')?.addEventListener('click', () => {
      state.quizAnswers[lesson.id] = {};
      const parent = root.parentElement;
      if (parent) {
        parent.innerHTML = renderQuizMarkup(quizBlock.questions, lesson.id);
        bindQuizHandlers(lesson);
      }
    });
  }

  function renderStudyCards(lesson) {
    const stack = $('study-card-stack');
    stack.innerHTML = lesson.segments.map((seg, i) => {
      const idx = String(i + 1).padStart(2, '0');
      const active = seg.id === state.activeSegmentId;
      return `
        <article class="study-card" id="study-${seg.id}" data-study-section-id="${seg.id}" data-active="${active}">
          <header class="study-card-header">
            <div class="study-card-index">${idx}</div>
            <div>
              <button type="button" class="study-card-trigger" data-study-trigger="${seg.id}">${esc(seg.title)}</button>
              <p class="study-card-lead">${esc(seg.lead)}</p>
            </div>
          </header>
          <div class="study-card-body">
            ${seg.blocks.map(b => renderBlock(b, lesson.id)).join('')}
          </div>
        </article>
      `;
    }).join('');

    stack.querySelectorAll('[data-study-trigger]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.clickLockUntil = Date.now() + 500;
        activateSegment(btn.dataset.studyTrigger);
      });
    });

    bindQuizHandlers(lesson);
    setupScrollObserver();
  }

  function renderPageNav(lesson) {
    const idx = lessons.findIndex(l => l.id === lesson.id);
    const prev = idx > 0 ? lessons[idx - 1] : null;
    const next = idx < lessons.length - 1 ? lessons[idx + 1] : null;
    const nav = $('lesson-page-nav');
    nav.innerHTML = `
      <button type="button" class="page-nav-btn" id="nav-prev" ${prev ? '' : 'disabled'}>
        <span class="page-nav-kicker">上一节</span>
        <strong>${prev ? esc(prev.shortLabel) : '已是第一节样章'}</strong>
        <small>${prev ? esc(prev.bookTitle) : '可从书架切换其他学科'}</small>
      </button>
      <button type="button" class="page-nav-btn" id="nav-shelf">
        <span class="page-nav-kicker">回到总书架</span>
        <strong>甲种本 12 册体系</strong>
        <small>查看全套数学 / 物理 / 化学目录</small>
      </button>
      <button type="button" class="page-nav-btn" id="nav-next" ${next ? '' : 'disabled'}>
        <span class="page-nav-kicker">下一节</span>
        <strong>${next ? esc(next.shortLabel) : '已是最后一节样章'}</strong>
        <small>${next ? esc(next.bookTitle) : '返回顶部或重做自测'}</small>
      </button>
    `;
    if (prev) $('nav-prev').addEventListener('click', () => selectLesson(prev.id));
    $('nav-shelf').addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      toggleShelf(true);
    });
    if (next) $('nav-next').addEventListener('click', () => selectLesson(next.id));
  }

  /* ---- Right Column: Synced Visual + Interactive Lab ---- */
  function labHooks() {
    return {
      onSetTrigAngle(deg) {
        if (state.labStates.trig) {
          state.labStates.trig.angle = deg;
          if (typeof state.labStates.trig._rerender === 'function') state.labStates.trig._rerender();
        }
      },
      onSetTrigSym(sym) {
        if (state.labStates.trig) {
          state.labStates.trig.sym = sym;
          if (typeof state.labStates.trig._rerender === 'function') state.labStates.trig._rerender();
        }
      }
    };
  }

  function renderActiveVisual() {
    const lesson = currentLesson();
    const seg = currentSegment();
    const segIndex = lesson.segments.findIndex(s => s.id === seg.id) + 1;
    $('visual-eyebrow').textContent = `视觉联动 · 第 0${segIndex} 段`;
    $('visual-title').textContent = seg.visual.title;
    $('visual-caption').textContent = seg.visual.caption;
    labs.renderVisual($('visual-stage'), seg.visual, labHooks());
  }

  function mountRightLab(lesson) {
    if (typeof state.destroyRightLab === 'function') {
      state.destroyRightLab();
      state.destroyRightLab = null;
    }
    $('lab-eyebrow').textContent = lesson.labEyebrow;
    $('lab-title').textContent = lesson.labTitle;
    $('lab-caption').textContent = lesson.labCaption;
    state.destroyRightLab = labs.mountLab($('lab-stage'), lesson.labType, state.labStates[lesson.labType]);
  }

  function activateSegment(segmentId) {
    const lesson = currentLesson();
    if (!lesson.segments.some(s => s.id === segmentId)) return;
    state.activeSegmentId = segmentId;
    const visited = getVisitedSet(lesson.id);
    visited.add(segmentId);

    document.querySelectorAll('[data-study-section-id]').forEach(card => {
      card.dataset.active = String(card.dataset.studySectionId === segmentId);
    });
    document.querySelectorAll('[data-visual-nav]').forEach(btn => {
      const active = btn.dataset.visualNav === segmentId;
      btn.dataset.active = String(active);
      btn.dataset.visited = String(visited.has(btn.dataset.visualNav));
      btn.setAttribute('aria-pressed', String(active));
    });

    updateProgressUI();
    renderActiveVisual();
  }

  function setupScrollObserver() {
    if (state.observer) {
      state.observer.disconnect();
      state.observer = null;
    }
    if (typeof IntersectionObserver !== 'function') return;
    const cards = Array.from(document.querySelectorAll('[data-study-section-id]'));
    if (!cards.length) return;

    const ratios = new Map(cards.map(c => [c.dataset.studySectionId, 0]));
    state.observer = new IntersectionObserver(entries => {
      if (Date.now() < state.clickLockUntil) return;
      entries.forEach(entry => {
        ratios.set(entry.target.dataset.studySectionId, entry.isIntersecting ? entry.intersectionRatio : 0);
      });
      let bestId = null;
      let bestRatio = 0;
      ratios.forEach((ratio, id) => {
        if (ratio > bestRatio) {
          bestRatio = ratio;
          bestId = id;
        }
      });
      if (bestId && bestId !== state.activeSegmentId) {
        activateSegment(bestId);
      }
    }, {
      threshold: [0.25, 0.5, 0.75],
      rootMargin: '-14% 0px -46% 0px'
    });

    cards.forEach(c => state.observer.observe(c));
  }

  /* ---- Focus Modal ("单独观察") ---- */
  function openFocusModal(kind) {
    const modal = $('focus-modal');
    const stage = $('focus-modal-stage');
    const lesson = currentLesson();
    const seg = currentSegment();

    if (typeof state.destroyModalLab === 'function') {
      state.destroyModalLab();
      state.destroyModalLab = null;
    }
    stage.innerHTML = '';

    if (kind === 'visual') {
      $('focus-modal-eyebrow').textContent = `单独观察 · ${lesson.shortLabel}`;
      $('focus-modal-title').textContent = seg.visual.title;
      $('focus-modal-caption').textContent = seg.visual.caption;
      labs.renderVisual(stage, seg.visual, labHooks());
    } else {
      $('focus-modal-eyebrow').textContent = `单独观察 · ${lesson.labEyebrow}`;
      $('focus-modal-title').textContent = lesson.labTitle;
      $('focus-modal-caption').textContent = lesson.labCaption;
      state.destroyModalLab = labs.mountLab(stage, lesson.labType, state.labStates[lesson.labType]);
    }

    modal.hidden = false;
    document.body.dataset.modalOpen = 'true';
  }

  function closeFocusModal() {
    const modal = $('focus-modal');
    if (modal.hidden) return;
    if (typeof state.destroyModalLab === 'function') {
      state.destroyModalLab();
      state.destroyModalLab = null;
    }
    $('focus-modal-stage').innerHTML = '';
    modal.hidden = true;
    delete document.body.dataset.modalOpen;
    // Refresh right-column lab so any changes made inside Focus Modal immediately sync back
    mountRightLab(currentLesson());
  }

  /* ---- Collapsible Left Rail & Mobile Drawer ---- */
  function toggleRailCollapse() {
    const rail = $('learning-rail');
    const shell = $('study-shell');
    const btn = $('rail-toggle');
    const collapsed = rail.dataset.learningRailCollapsed !== 'true';
    rail.dataset.learningRailCollapsed = String(collapsed);
    shell.dataset.learningRailCollapsed = String(collapsed);
    btn.setAttribute('aria-expanded', String(!collapsed));
  }

  function openMobileRail() {
    $('learning-rail').classList.add('mobile-open');
    $('rail-backdrop').hidden = false;
  }

  function closeMobileRail() {
    $('learning-rail').classList.remove('mobile-open');
    $('rail-backdrop').hidden = true;
  }

  /* ---- Switch Lesson ---- */
  function selectLesson(lessonId) {
    const found = lessons.find(l => l.id === lessonId);
    if (!found) return;
    state.lessonId = found.id;
    state.activeSegmentId = found.segments[0].id;
    getVisitedSet(found.id).add(found.segments[0].id);

    renderLessonTabs();
    renderBanner(found);
    renderRail(found);
    renderStudyCards(found);
    renderPageNav(found);
    renderActiveVisual();
    mountRightLab(found);
    const stickyRight = document.querySelector('.study-context-sticky');
    if (stickyRight) stickyRight.scrollTop = 0;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ---- Wire Global Events ---- */
  $('theme-toggle').addEventListener('click', toggleTheme);
  $('shelf-toggle').addEventListener('click', () => toggleShelf());
  $('shelf-close').addEventListener('click', () => toggleShelf(false));
  $('rail-toggle').addEventListener('click', toggleRailCollapse);
  $('mobile-rail-btn').addEventListener('click', openMobileRail);
  $('rail-backdrop').addEventListener('click', closeMobileRail);
  $('mobile-lab-btn').addEventListener('click', () => openFocusModal('lab'));

  $('shelf-filters').querySelectorAll('[data-subject]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.shelfFilter = btn.dataset.subject;
      $('shelf-filters').querySelectorAll('[data-subject]').forEach(b => {
        b.setAttribute('aria-pressed', String(b === btn));
      });
      renderBookshelf();
    });
  });

  document.querySelectorAll('[data-focus-open]').forEach(btn => {
    btn.addEventListener('click', () => openFocusModal(btn.dataset.focusOpen));
  });
  document.querySelectorAll('[data-focus-close]').forEach(el => {
    el.addEventListener('click', closeFocusModal);
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      closeFocusModal();
      closeMobileRail();
      if (!$('bookshelf-drawer').hidden) toggleShelf(false);
    }
  });

  /* ---- Initial Mount ---- */
  syncThemeUI();
  selectLesson(lessons[0].id);
})();
