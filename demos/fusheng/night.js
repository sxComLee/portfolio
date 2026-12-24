'use strict';

(function () {
  const W = window.FUSHENG_WORLDS;
  const D = window.FUSHENG_DIRECTOR;
  const $ = (id) => document.getElementById(id);

  const PROMPT_TEXT =
    '请作为我的个人 Agent，为《浮生新戏》（历史名场面同台扮演游戏）提炼一张「性格底色授权卡」。只根据我对你已知的沟通风格与偏好进行抽象总结，绝不要泄露任何聊天记录、真实姓名、工作单位、联系方式或他人隐私。请拟一个虚构化名和一句像我平时说话风格的处事口头禅。只返回一段合法 JSON，格式为 {"化名":"林晚","性格底色":"深谋远虑","高压反应":"暗中寻隙","台词":"先把局面看清，再亮最后一张牌。","边界":"不揭私人底牌"}。化名限 10 字，台词限 48 字。性格底色只选：果断破局、深谋远虑、直谏守正、圆融共情、孤勇求真、审时度势之一。高压反应只选：先定局势、据理力争、暗中寻隙、稳住人心之一。边界只选：可以追问、不揭私人底牌、仅做史官旁白之一。';

  const LIMIT_META = {
    '可以追问': '同伴可围绕角色立场发问，交锋最充分',
    '不揭私人底牌': '只谈剧中局势，不触碰现实个人话题',
    '仅做史官旁白': '以史官视角宣读本席线索，无需艰难站队'
  };

  const VOICE_IDEAS = [
    '先把桌面上的筹码与事实摊平再谈。',
    '退一步不是认输，是为了看清全局。',
    '道理要讲透，但落到人身上得有温度。',
    '先稳住眼前的底线，剩下的交给证据。'
  ];

  const RANDOM_NAMES = ['河灯', '白露', '松风', '青川', '晚晴', '木棉', '星野', '沉墨', '小满', '知遥', '山岚', '归舟'];

  // App state
  let presetId = W.PRESET_CASTS[0].id;
  let seats = [];
  let selectedWorldId = W.WORLDS[0].id;
  let worldLockedByUser = false;
  let scriptSeed = 0;
  let activeScript = null;
  let analysis = null;

  // Play state
  let phase = 'lobby'; // lobby | act1 | act2 | finale
  let turn = 0;
  let history = [];
  let act2Data = null;
  let finaleData = null;
  let consents = [false, false, false, false];
  let ticketRedacted = true;
  let stageView = 'scene'; // scene | web

  // Modal state
  let editingSeat = 0;
  let wizStep = 1;
  let wizDraft = { alias: '', trait: '果断破局', pressure: '先定局势', voice: '', limit: '可以追问' };

  // Optional BYOK LLM config (in-memory only)
  const byok = {
    enabled: false,
    freeHistory: false,
    endpoint: 'https://api.openai.com/v1/chat/completions',
    model: 'gpt-4o-mini',
    apiKey: ''
  };

  function el(tag, text, cls) {
    const node = document.createElement(tag);
    if (text !== undefined && text !== null) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  }

  function cloneSeats(list) {
    return list.map((s) => ({ ...s }));
  }

  function initTheme() {
    const saved = (() => {
      try { return localStorage.getItem('theme'); } catch { return null; }
    })();
    const isLight = saved === 'light';
    document.documentElement.classList.toggle('theme-light', isLight);
    $('themeBtn').textContent = isLight ? '纸本浅色' : '剧场暗色';
  }

  $('themeBtn').onclick = () => {
    const nextLight = !document.documentElement.classList.contains('theme-light');
    document.documentElement.classList.toggle('theme-light', nextLight);
    $('themeBtn').textContent = nextLight ? '纸本浅色' : '剧场暗色';
    try { localStorage.setItem('theme', nextLight ? 'light' : 'dark'); } catch {}
  };

  function initStaticSelects() {
    $('prompt').value = PROMPT_TEXT;
    $('trait').replaceChildren(...W.TRAIT_NAMES.map((t) => el('option', t)));
    $('pressure').replaceChildren(...W.PRESSURE_NAMES.map((p) => el('option', p)));
    $('limit').replaceChildren(...W.LIMITS.map((l) => el('option', l)));

    $('presetBtns').replaceChildren(
      ...W.PRESET_CASTS.map((preset) => {
        const b = el('button', preset.label, 'preset-chip');
        b.type = 'button';
        b.dataset.preset = preset.id;
        b.title = preset.hint;
        b.onclick = () => loadPreset(preset.id);
        return b;
      })
    );
  }

  function loadPreset(id) {
    const found = W.PRESET_CASTS.find((p) => p.id === id) || W.PRESET_CASTS[0];
    presetId = found.id;
    seats = cloneSeats(found.seats);
    worldLockedByUser = false;
    scriptSeed = 0;
    resetPlayState();
    recomputeDirector();
    renderAll();
  }

  function randomizeCast() {
    const pool = [...RANDOM_NAMES].sort(() => Math.random() - 0.5).slice(0, 4);
    const traits = [...W.TRAIT_NAMES].sort(() => Math.random() - 0.5).slice(0, 4);
    const pressures = [...W.PRESSURE_NAMES].sort(() => Math.random() - 0.5);
    const lims = ['可以追问', '可以追问', '不揭私人底牌', Math.random() > 0.55 ? '可以追问' : '仅做史官旁白'].sort(() => Math.random() - 0.5);
    presetId = 'custom';
    seats = pool.map((alias, i) => ({
      alias,
      trait: traits[i],
      pressure: pressures[i],
      voice: VOICE_IDEAS[i],
      limit: lims[i],
      source: '随机性格'
    }));
    worldLockedByUser = false;
    scriptSeed++;
    resetPlayState();
    recomputeDirector();
    renderAll();
  }

  function resetPlayState() {
    phase = 'lobby';
    turn = 0;
    history = [];
    act2Data = null;
    finaleData = null;
    consents = [false, false, false, false];
    ticketRedacted = true;
    $('play').replaceChildren();
    $('play').hidden = true;
    $('lobby').hidden = false;
  }

  function recomputeDirector() {
    analysis = W.analyzeCast(seats);
    if (!worldLockedByUser) {
      selectedWorldId = analysis.recommendedId;
    }
    analysis.currentWorldId = selectedWorldId;
    activeScript = W.generateScript(selectedWorldId, seats, scriptSeed);
  }

  function renderTimeline() {
    const steps = [
      { id: 'lobby', label: '00 性格选史' },
      { id: 't0', label: '01 席' },
      { id: 't1', label: '02 席' },
      { id: 't2', label: '03 席' },
      { id: 't3', label: '04 席' },
      { id: 'act2', label: '第二幕 转折' },
      { id: 'finale', label: '终幕 平行史' }
    ];
    const currentIdx =
      phase === 'lobby' ? 0 : phase === 'act1' ? 1 + turn : phase === 'act2' ? 5 : 6;

    $('stageTimeline').replaceChildren(
      ...steps.map((s, idx) => {
        const cls = idx < currentIdx ? 'tl-step done' : idx === currentIdx ? 'tl-step active' : 'tl-step';
        return el('span', s.label, cls);
      })
    );
  }

  function renderStage() {
    const world = W.getWorld(selectedWorldId);
    const activeTurn = phase === 'act1' ? turn : -1;
    analysis.currentWorldId = selectedWorldId;

    $('stageEra').textContent = activeScript.era;
    $('stageGenre').textContent = world.genre;
    $('stageBadge').textContent = `${activeScript.era} · ${activeScript.venue}`;
    $('stageArt').innerHTML = D.renderStageSVG(world, phase, { step: turn });
    $('stageWeb').innerHTML = D.renderRelationWebSVG(seats, activeScript.castRoles, analysis, activeTurn);

    const isScene = stageView === 'scene';
    $('stageArt').hidden = !isScene;
    $('stageOverlay').hidden = !isScene;
    $('stageWeb').hidden = isScene;
    $('tabScene').classList.toggle('active', isScene);
    $('tabScene').setAttribute('aria-selected', String(isScene));
    $('tabWeb').classList.toggle('active', !isScene);
    $('tabWeb').setAttribute('aria-selected', String(!isScene));

    if (phase === 'lobby') {
      const isRec = world.id === analysis.recommendedId;
      $('stageKicker').textContent = isRec
        ? `导演 Agent #1 推荐历史名场面（契合度 ${analysis.scoreMap[world.id]}%）`
        : `已切换历史场景（契合度 ${analysis.scoreMap[world.id]}%）`;
      $('stageTitle').textContent = activeScript.title;
      $('stageTagline').textContent = world.tagline;
    } else if (phase === 'act1') {
      const role = activeScript.castRoles[turn];
      $('stageKicker').textContent = `第一幕 · 第 0${turn + 1} 席入戏`;
      $('stageTitle').textContent = `${role.alias} 饰 ${role.figureName}`;
      $('stageTagline').textContent = `${role.trait} · ${role.pressure}（人物契合 ${role.fit}%）`;
    } else if (phase === 'act2') {
      $('stageKicker').textContent = `第二幕 · 历史临界点（${act2Data.axisName}）`;
      $('stageTitle').textContent = act2Data.headline;
      $('stageTagline').textContent = activeScript.twist;
    } else {
      $('stageKicker').textContent = `终幕 · 平行历史对照与记忆票根`;
      $('stageTitle').textContent = finaleData.endingTitle;
      $('stageTagline').textContent = `${activeScript.era}《${activeScript.title}》新分支`;
    }

    renderTimeline();
  }

  function renderLobby() {
    $('presetBtns').querySelectorAll('.preset-chip').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.preset === presetId);
    });

    $('seats').replaceChildren(
      ...seats.map((person, i) => {
        const castRole = activeScript.castRoles[i];
        const btn = el('button', '', 'seat-card');
        btn.type = 'button';
        btn.onclick = () => openEditModal(i, 'wizard');

        const top = el('div', '', 'seat-top');
        top.append(
          el('span', '0' + (i + 1), 'seat-no'),
          el('span', person.alias, 'seat-name'),
          el('span', '编辑底色 ↗', 'seat-edit-hint')
        );

        const mapBadge = el('div', '', 'seat-map-badge');
        mapBadge.textContent = `饰 ${castRole.figureName}`;
        mapBadge.append(el('span', `(${castRole.shortMap} · ${castRole.fit}%)`));

        const tags = el('div', '', 'seat-tags');
        tags.append(
          el('span', person.trait, 'mini-tag'),
          el('span', person.pressure, 'mini-tag'),
          el('span', person.limit, 'mini-tag limit')
        );
        if (person.source && person.source !== '示例阵容') {
          tags.append(el('span', `✓ ${person.source}`, 'mini-tag agent'));
        }
        btn.append(top, mapBadge, tags);
        return btn;
      })
    );

    $('chemistryTitle').textContent = `${analysis.chemistryTitle} · 为何选这段历史`;
    $('directorRationale').textContent = analysis.rationale;
    $('draftNote').textContent = activeScript.draftNote;

    const isLLM = activeScript.source === 'byok-llm';
    $('engineBadge').textContent = isLLM ? `在线 LLM 导演 · ${byok.model}` : '本地历史导演引擎（5 大真实史实）';
    $('engineBadge').classList.toggle('llm', isLLM);

    $('worldPicker').replaceChildren(
      ...W.WORLDS.map((w) => {
        const pct = analysis.scoreMap[w.id];
        const isRec = w.id === analysis.recommendedId;
        const isSel = w.id === selectedWorldId;
        const card = el('button', '', `world-card${isSel ? ' selected' : ''}`);
        card.type = 'button';
        card.setAttribute('role', 'radio');
        card.setAttribute('aria-checked', String(isSel));
        card.onclick = () => {
          selectedWorldId = w.id;
          worldLockedByUser = true;
          analysis.currentWorldId = w.id;
          activeScript = W.generateScript(selectedWorldId, seats, scriptSeed);
          renderAll();
        };

        const top = el('div', '', 'world-card-top');
        top.append(el('span', `${pct}%`, 'world-score'));
        if (isRec) top.append(el('span', '导演推荐', 'rec-badge'));
        const figs = w.figures.map((f) => f.name.split('·').pop()).join('/');
        card.append(top, el('strong', w.title), el('small', `${w.era} · ${figs}`));
        return card;
      })
    );
  }

  async function regenerateScript() {
    const btn = $('recastBtn');
    scriptSeed++;
    const world = W.getWorld(selectedWorldId);
    const localNext = W.generateScript(selectedWorldId, seats, scriptSeed);

    if (byok.enabled && byok.apiKey) {
      btn.disabled = true;
      btn.textContent = byok.freeHistory ? '大模型全史检索中…' : '在线导演选角中…';
      try {
        activeScript = await D.generateWithBYOK(byok, world, seats, localNext);
        renderAll();
      } catch (err) {
        activeScript = {
          ...localNext,
          draftNote: `在线模型未接通（${err.message}），已自动回退本地历史导演完成第 ${scriptSeed + 1} 版编排。`
        };
        renderAll();
      } finally {
        btn.disabled = false;
        btn.textContent = '按四人性格底色重新选角编排';
      }
      return;
    }

    activeScript = {
      ...localNext,
      draftNote: `已按四人性格底色重新编排（第 ${scriptSeed + 1} 版转折）：${localNext.draftNote}`
    };
    renderAll();
  }

  function renderAll() {
    renderStage();
    if (phase === 'lobby') {
      $('lobby').hidden = false;
      $('play').hidden = true;
      renderLobby();
    } else if (phase === 'act1') {
      renderAct1();
    } else if (phase === 'act2') {
      renderAct2();
    } else {
      renderFinale();
    }
  }

  // ===== PLAY ENGINE =====
  function startPlay() {
    phase = 'act1';
    turn = 0;
    history = [];
    act2Data = null;
    finaleData = null;
    $('lobby').hidden = true;
    $('play').hidden = false;
    renderAll();
    if (window.innerWidth < 961) $('panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function goBackBeat() {
    if (phase === 'finale') {
      phase = 'act2';
      finaleData = null;
      renderAll();
      return;
    }
    if (phase === 'act2') {
      phase = 'act1';
      turn = 3;
      history.pop();
      act2Data = null;
      renderAll();
      return;
    }
    if (phase === 'act1' && turn > 0) {
      turn--;
      history.pop();
      renderAll();
      return;
    }
    resetPlayState();
    renderAll();
  }

  function renderAct1() {
    const role = activeScript.castRoles[turn];
    const box = $('play');
    box.replaceChildren();

    const top = el('div', '', 'play-top');
    top.append(
      el('small', `第一幕 · 0${turn + 1} / 04 席 · ${activeScript.era} ${activeScript.title}`, 'eyebrow'),
      (() => {
        const back = el('button', turn === 0 ? '← 返回选史' : '← 回退上一席', 'quiet-btn');
        back.type = 'button';
        back.onclick = goBackBeat;
        return back;
      })()
    );

    const head = el('div', '', 'play-head');
    head.append(
      el('h2', `${role.alias} 饰 ${role.roleTitle}`),
      el('p', activeScript.buildOpeningForTurn(turn, history), 'opening-text'),
      el('div', `导演选角映射：${role.whyCast}`, 'casting-note')
    );

    const pass = el('div', '', 'pass');
    pass.append(
      el('h3', `历史现场抉择（性格底色：${role.trait} · ${role.pressure}）`),
      el('p', role.clue)
    );
    if (role.voice && role.limit !== '仅做史官旁白') {
      pass.append(el('p', `你的处事口头禅：「${role.voice}」`, 'voice-quote'));
    }

    box.append(top, head, pass);

    if (role.limit === '仅做史官旁白') {
      box.append(
        el('div', '🛡 边界已生效：本席设定为「仅做史官旁白」，宣读这段历史线索后直接推进，无需站队表态。', 'boundary-banner')
      );
      const nextBtn = el('button', '宣读史官旁白，交给下一席　→', 'primary');
      nextBtn.type = 'button';
      nextBtn.onclick = () => recordTurnChoice(role, null);
      box.append(nextBtn);
      return;
    }

    if (role.limit === '不揭私人底牌') {
      box.append(el('div', '🛡 边界已生效：本席设定为「不揭私人底牌」，请同伴仅就历史局势交流，不追问现实私事。', 'boundary-banner'));
    } else {
      box.append(el('p', '同台提示：可以请其他历史人物当面劝说或追问，最终由本席落子。', 'muted'));
    }

    const choices = el('div', '', 'choice-stack');
    [role.optA, role.optB].forEach((opt) => {
      const b = el('button', opt.label, 'choice-btn');
      b.type = 'button';
      b.onclick = () => recordTurnChoice(role, opt);
      choices.append(b);
    });

    const sub = el('div', '', 'play-subactions');
    const skip = el('button', '跳过这一席（保留史官留白）', 'quiet');
    skip.type = 'button';
    skip.onclick = () => recordTurnChoice(role, null);
    sub.append(skip);

    box.append(choices, sub);
  }

  function recordTurnChoice(role, opt) {
    history.push({
      seatIndex: role.seatIndex,
      alias: role.alias,
      figureName: role.figureName,
      trait: role.trait,
      pressure: role.pressure,
      voice: role.limit === '仅做史官旁白' ? '' : role.voice,
      skipped: !opt,
      axis: opt ? opt.axis : null,
      choiceLabel: opt ? opt.label : '史官留白',
      effectText: opt ? opt.effectText : ''
    });

    if (turn < 3) {
      turn++;
      renderAll();
    } else {
      act2Data = activeScript.buildAct2(history);
      phase = 'act2';
      renderAll();
    }
  }

  function renderAct2() {
    const box = $('play');
    box.replaceChildren();

    const top = el('div', '', 'play-top');
    top.append(
      el('small', `第二幕 · 历史临界点共同抉择 · ${act2Data.axisName}`, 'eyebrow'),
      (() => {
        const back = el('button', '← 回退第四席', 'quiet-btn');
        back.type = 'button';
        back.onclick = goBackBeat;
        return back;
      })()
    );

    const head = el('div', '', 'play-head');
    head.append(el('h2', act2Data.headline));

    const pass = el('div', '', 'pass');
    pass.append(el('h3', '导演 Agent 历史转折播报'), el('p', act2Data.broadcast));

    const choices = el('div', '', 'choice-stack');
    act2Data.options.forEach((opt) => {
      const b = el('button', opt.label, 'choice-btn');
      b.type = 'button';
      b.onclick = () => enterFinale(opt);
      choices.append(b);
    });

    const sub = el('div', '', 'play-subactions');
    const skip = el('button', '不作表决，让史页在此留白', 'quiet');
    skip.type = 'button';
    skip.onclick = () => enterFinale(null);
    sub.append(skip);

    box.append(
      top,
      head,
      pass,
      el('p', '四位历史人物最后碰头商量一句：今晚你们要把这段真实历史推向哪一条新分支？', 'muted'),
      choices,
      sub
    );
  }

  function enterFinale(chosenOption) {
    finaleData = activeScript.buildFinale(act2Data, chosenOption, history);
    consents = [false, false, false, false];
    ticketRedacted = true;
    phase = 'finale';
    renderAll();
  }

  function renderFinale() {
    const world = W.getWorld(selectedWorldId);
    const box = $('play');
    box.replaceChildren();
    const today = new Date().toISOString().slice(0, 10);

    const top = el('div', '', 'play-top');
    top.append(
      el('small', `终幕 · 平行历史对照与同台票根`, 'eyebrow'),
      (() => {
        const back = el('button', '← 重选历史分支', 'quiet-btn');
        back.type = 'button';
        back.onclick = goBackBeat;
        return back;
      })()
    );

    const head = el('div', '', 'play-head');
    head.append(el('h2', `平行历史：${finaleData.endingTitle}`));

    // Parallel History Comparison Card (Tonight's rewritten branch vs Real History!)
    const parallel = el('div', '', 'parallel-grid');
    const altCard = el('article', '', 'parallel-card alt');
    altCard.append(
      el('span', `✦ 今晚你们改写的新走向（${finaleData.axisName}）`, 'p-label'),
      el('strong', finaleData.endingTitle),
      el('p', finaleData.story)
    );
    const realCard = el('article', '', 'parallel-card real');
    realCard.append(
      el('span', `📜 ${finaleData.realHistoryTitle}`, 'p-label'),
      el('strong', `${activeScript.era} · ${activeScript.title}`),
      el('p', finaleData.realHistorySummary)
    );
    parallel.append(altCard, realCard);

    // Visual Memory Capsule SVG Ticket
    const ticketWrap = el('div', '', 'ticket-wrap');
    const updateTicket = () => {
      const svgStr = D.renderTicketSVG({
        world: { ...world, era: activeScript.era, title: activeScript.title },
        finale: finaleData,
        consents,
        redacted: ticketRedacted,
        dateStr: today
      });
      ticketWrap.innerHTML = svgStr;
      return svgStr;
    };
    updateTicket();

    const pBar = el('div', '', 'privacy-bar');
    pBar.append(el('span', '票根隐私脱敏预览：对比留存内容与隐藏项'));
    const seg = el('div', '', 'seg-toggle');
    const btnRedacted = el('button', '脱敏纪念版（推荐）', ticketRedacted ? 'active' : '');
    const btnFull = el('button', '完整对照版', !ticketRedacted ? 'active' : '');
    btnRedacted.type = btnFull.type = 'button';
    btnRedacted.onclick = () => {
      ticketRedacted = true;
      btnRedacted.classList.add('active');
      btnFull.classList.remove('active');
      updateTicket();
    };
    btnFull.onclick = () => {
      ticketRedacted = false;
      btnFull.classList.add('active');
      btnRedacted.classList.remove('active');
      updateTicket();
    };
    seg.append(btnRedacted, btnFull);
    pBar.append(seg);

    const consentHint = el('p', '个人性格档案默认即用即焚。四席同屏勾选确认后，红章落印并解锁 PNG / HTML 票根下载：', 'muted');
    const consentGrid = el('div', '', 'consents');

    const pngBtn = el('button', '下载高清 PNG 票根', 'ghost');
    const htmlBtn = el('button', '下载独立 HTML 纪念卡', 'ghost');
    pngBtn.type = htmlBtn.type = 'button';
    pngBtn.disabled = htmlBtn.disabled = true;

    const refreshExportState = () => {
      const ok = consents.every(Boolean);
      pngBtn.disabled = !ok;
      htmlBtn.disabled = !ok;
    };

    seats.forEach((s, idx) => {
      const fig = activeScript.castRoles[idx].figureName;
      const label = el('label', '', 'consent-item');
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = consents[idx];
      cb.onchange = () => {
        consents[idx] = cb.checked;
        updateTicket();
        refreshExportState();
      };
      label.append(cb, el('span', `0${idx + 1} 席（${s.alias} 饰 ${fig}）同意留存`));
      consentGrid.append(label);
    });

    pngBtn.onclick = async () => {
      if (!consents.every(Boolean)) return;
      const safeSvg = updateTicket();
      try {
        await D.exportTicketPNG(safeSvg, `浮生新戏-${activeScript.title}-${finaleData.endingTitle}.png`);
      } catch {
        D.exportTicketHTML(safeSvg, finaleData.endingTitle, `浮生新戏-${activeScript.title}.html`);
      }
    };

    htmlBtn.onclick = () => {
      if (!consents.every(Boolean)) return;
      const safeSvg = updateTicket();
      D.exportTicketHTML(safeSvg, finaleData.endingTitle, `浮生新戏-${activeScript.title}-${finaleData.endingTitle}.html`);
    };

    const exportRow = el('div', '', 'export-row');
    exportRow.append(pngBtn, htmlBtn);

    const endBtn = el('button', '散场并清空本局，再赴下一段历史', 'primary');
    endBtn.type = 'button';
    endBtn.onclick = () => loadPreset(W.PRESET_CASTS[0].id);

    box.append(top, head, parallel, ticketWrap, pBar, consentHint, consentGrid, exportRow, endBtn);
  }

  // ===== MODAL: PERSONAL AGENT PERSONALITY UNDERTONE ONBOARDING =====
  function openEditModal(seatIndex, tab = 'wizard') {
    editingSeat = seatIndex;
    wizStep = 1;
    loadSeatIntoEditors(seatIndex);
    renderSeatSwitcher();
    switchModalTab(tab);
    $('alert').textContent = '';
    $('auditReport').hidden = true;
    $('importJson').value = '';
    $('edit').showModal();
  }

  function loadSeatIntoEditors(idx) {
    const p = seats[idx];
    $('editTitle').textContent = `0${idx + 1} 号席 · 个人 Agent 性格底色卡`;
    wizDraft = { alias: p.alias, trait: p.trait, pressure: p.pressure, voice: p.voice || '', limit: p.limit };
    $('wAlias').value = wizDraft.alias;
    $('wVoice').value = wizDraft.voice;
    $('alias').value = p.alias;
    $('trait').value = p.trait;
    $('pressure').value = p.pressure;
    $('voice').value = p.voice || '';
    $('limit').value = p.limit;
    renderWizardStep();
    updateDirectMatch();
  }

  function renderSeatSwitcher() {
    $('seatSwitcher').replaceChildren(
      ...seats.map((s, i) => {
        const b = el('button', `0${i + 1} ${s.alias}`, `seat-tab${i === editingSeat ? ' active' : ''}`);
        b.type = 'button';
        b.onclick = () => {
          editingSeat = i;
          wizStep = 1;
          loadSeatIntoEditors(i);
          renderSeatSwitcher();
          $('alert').textContent = '';
        };
        return b;
      })
    );
  }

  function switchModalTab(tab) {
    const map = [
      ['wizard', 'tabWizard', 'paneWizard'],
      ['external', 'tabExternal', 'paneExternal'],
      ['direct', 'tabDirect', 'paneDirect']
    ];
    map.forEach(([key, tabId, paneId]) => {
      const on = key === tab;
      $(tabId).classList.toggle('active', on);
      $(tabId).setAttribute('aria-selected', String(on));
      $(paneId).hidden = !on;
    });
  }

  function renderWizardStep() {
    $('wizardSteps').querySelectorAll('.w-step').forEach((s) => {
      const n = Number(s.dataset.step);
      s.classList.toggle('active', n === wizStep);
      s.classList.toggle('done', n < wizStep);
    });
    $('wizStep1').hidden = wizStep !== 1;
    $('wizStep2').hidden = wizStep !== 2;
    $('wizStep3').hidden = wizStep !== 3;
    $('wizPrev').hidden = wizStep === 1;
    $('wizNext').hidden = wizStep === 3;
    $('wizFinish').hidden = wizStep !== 3;

    $('wTraitGrid').replaceChildren(
      ...W.TRAITS.map((t) => {
        const b = el('button', '', `chip-btn${wizDraft.trait === t.name ? ' active' : ''}`);
        b.type = 'button';
        b.append(el('strong', t.name), el('small', t.desc));
        b.onclick = () => { wizDraft.trait = t.name; renderWizardStep(); };
        return b;
      })
    );

    $('wPressureGrid').replaceChildren(
      ...W.PRESSURES.map((pr) => {
        const b = el('button', '', `chip-btn${wizDraft.pressure === pr.name ? ' active' : ''}`);
        b.type = 'button';
        b.append(el('strong', pr.name), el('small', pr.desc));
        b.onclick = () => { wizDraft.pressure = pr.name; renderWizardStep(); };
        return b;
      })
    );

    $('wVoiceChips').replaceChildren(
      ...VOICE_IDEAS.map((line) => {
        const b = el('button', line, 'voice-chip');
        b.type = 'button';
        b.onclick = () => { wizDraft.voice = line; $('wVoice').value = line; };
        return b;
      })
    );

    $('wLimitGrid').replaceChildren(
      ...W.LIMITS.map((l) => {
        const b = el('button', '', `chip-btn${wizDraft.limit === l ? ' active' : ''}`);
        b.type = 'button';
        b.append(el('strong', l), el('small', LIMIT_META[l]));
        b.onclick = () => { wizDraft.limit = l; renderWizardStep(); };
        return b;
      })
    );

    const previewObj = {
      '化名': wizDraft.alias.trim() || seats[editingSeat].alias,
      '性格底色': wizDraft.trait,
      '高压反应': wizDraft.pressure,
      '台词': wizDraft.voice.trim(),
      '边界': wizDraft.limit
    };
    $('wJsonPreview').textContent = JSON.stringify(previewObj, null, 2);
  }

  function commitSeatUpdate(nextData, sourceLabel) {
    const cleanAlias = nextData.alias.trim();
    if (!cleanAlias) {
      $('alert').textContent = '请填写一个虚构化名（1—10 字）。';
      return false;
    }
    if (seats.some((p, j) => j !== editingSeat && p.alias === cleanAlias)) {
      $('alert').textContent = `化名「${cleanAlias}」已被其他席位使用，请换一个化名。`;
      return false;
    }

    seats[editingSeat] = {
      alias: cleanAlias.slice(0, 10),
      trait: nextData.trait,
      pressure: nextData.pressure,
      voice: (nextData.voice || '').trim().slice(0, 48),
      limit: nextData.limit,
      source: sourceLabel
    };

    presetId = 'custom';
    worldLockedByUser = false; // Trigger Director Agent to re-evaluate all 5 real historical scenes!
    recomputeDirector();
    $('edit').close();
    renderAll();
    return true;
  }

  function updateDirectMatch() {
    const tempSeats = cloneSeats(seats);
    tempSeats[editingSeat] = {
      ...tempSeats[editingSeat],
      trait: $('trait').value,
      pressure: $('pressure').value
    };
    const nextAnalysis = W.analyzeCast(tempSeats);
    const recWorld = W.getWorld(nextAnalysis.recommendedId);
    const assigned = nextAnalysis.castMap[recWorld.id].assignments[editingSeat];
    $('match').textContent =
      `预览：确认后导演最推荐 ${recWorld.era}《${recWorld.title}》（契合度 ${nextAnalysis.scoreMap[recWorld.id]}%），` +
      `你的「${$('trait').value} × ${$('pressure').value}」底色将最契合出演「${assigned.figure.name}」（匹配度 ${assigned.fit}%）。`;
  }

  function parseExternalAgentJson() {
    const raw = $('importJson').value.trim();
    const report = $('auditReport');
    if (!raw) {
      $('alert').textContent = '请先粘贴外部个人 Agent 返回的 JSON 文本。';
      return;
    }
    try {
      const stripped = raw.replace(/```(?:json)?/gi, '').replace(/```/g, '').trim();
      const match = stripped.match(/\{[\s\S]*\}/);
      if (!match) throw new Error('未检测到 JSON 对象');
      const parsed = JSON.parse(match[0]);

      const allowedKeys = ['化名', '性格底色', '高压反应', '台词', '边界'];
      const extraKeys = Object.keys(parsed).filter((k) => !allowedKeys.includes(k));

      const alias = typeof parsed['化名'] === 'string' ? parsed['化名'].replace(/[\n\r<>]/g, '').trim().slice(0, 10) : '';
      const trait = W.TRAIT_NAMES.includes(parsed['性格底色']) ? parsed['性格底色'] : seats[editingSeat].trait;
      const pressure = W.PRESSURE_NAMES.includes(parsed['高压反应']) ? parsed['高压反应'] : seats[editingSeat].pressure;
      const voice = typeof parsed['台词'] === 'string' ? parsed['台词'].replace(/[\n\r<>]/g, '').trim().slice(0, 48) : '';
      const limit = W.LIMITS.includes(parsed['边界']) ? parsed['边界'] : '可以追问';

      if (!alias) throw new Error('缺少有效的「化名」字段');

      $('alias').value = alias;
      $('trait').value = trait;
      $('pressure').value = pressure;
      $('voice').value = voice;
      $('limit').value = limit;
      updateDirectMatch();

      report.hidden = false;
      report.classList.toggle('warn', extraKeys.length > 0);
      report.innerHTML = '';
      const title = el(
        'strong',
        extraKeys.length
          ? `🛡 隐私护栏已拦截并剥离 ${extraKeys.length} 项非授权字段（${extraKeys.join('、')}）`
          : '✓ 隐私护栏审查通过：仅包含 5 项标准性格底色线索'
      );
      const detail = el(
        'div',
        `已解析：化名「${alias}」· 性格底色「${trait}」· 高压反应「${pressure}」· 边界「${limit}」。请本人核对后入座。`
      );
      const confirmBtn = el('button', '确认入座并由导演重选历史场景', 'primary');
      confirmBtn.type = 'button';
      confirmBtn.style.marginTop = '8px';
      confirmBtn.onclick = () => commitSeatUpdate({ alias, trait, pressure, voice, limit }, '外部 Agent');
      report.append(title, detail, confirmBtn);
      $('alert').textContent = '';
    } catch (err) {
      report.hidden = true;
      $('alert').textContent = `解析失败（${err.message}）。请确认内容包含合法 JSON 且带有「化名」字段，也可使用「页内 3 步向导」。`;
    }
  }

  // ===== EVENT WIRING =====
  $('tabScene').onclick = () => { stageView = 'scene'; renderStage(); };
  $('tabWeb').onclick = () => { stageView = 'web'; renderStage(); };

  $('invite').onclick = () => openEditModal(0, 'wizard');
  $('randomCast').onclick = randomizeCast;
  $('recastBtn').onclick = regenerateScript;
  $('start').onclick = startPlay;
  $('erase').onclick = () => loadPreset(W.PRESET_CASTS[0].id);

  $('closeEdit').onclick = () => $('edit').close();
  $('tabWizard').onclick = () => switchModalTab('wizard');
  $('tabExternal').onclick = () => switchModalTab('external');
  $('tabDirect').onclick = () => switchModalTab('direct');

  $('wAlias').oninput = (e) => { wizDraft.alias = e.target.value; };
  $('wVoice').oninput = (e) => { wizDraft.voice = e.target.value; };
  $('wizPrev').onclick = () => { if (wizStep > 1) { wizStep--; renderWizardStep(); } };
  $('wizNext').onclick = () => {
    $('alert').textContent = '';
    if (wizStep === 1 && !wizDraft.alias.trim()) {
      $('alert').textContent = '请先填一个虚构化名，再进入下一步。';
      $('wAlias').focus();
      return;
    }
    if (wizStep < 3) { wizStep++; renderWizardStep(); }
  };
  $('wizFinish').onclick = () => commitSeatUpdate(wizDraft, '页内向导');

  $('copyPrompt').onclick = async () => {
    try {
      await navigator.clipboard.writeText(PROMPT_TEXT);
      $('alert').textContent = '已复制通用提示词（不含任何个人隐私信息）。';
    } catch {
      $('prompt').focus();
      $('prompt').select();
      $('alert').textContent = '请手动复制选中的提示词。';
    }
  };

  $('fillDemoJson').onclick = () => {
    $('importJson').value =
      '这是我为你提炼的性格底色卡：\n```json\n{"化名":"阿川","性格底色":"孤勇求真","高压反应":"据理力争","台词":"把证据摆在黑板上，让事实替我们说话。","边界":"不揭私人底牌","真实姓名":"张三","近期聊天记录":"应被隐私护栏拦截"}\n```';
    $('alert').textContent = '已填入含 2 项隐私字段的示例返回，请点击下方按钮测试护栏拦截。';
  };
  $('applyJson').onclick = parseExternalAgentJson;

  $('trait').onchange = updateDirectMatch;
  $('pressure').onchange = updateDirectMatch;
  $('approve').onclick = () => {
    commitSeatUpdate(
      {
        alias: $('alias').value,
        trait: $('trait').value,
        pressure: $('pressure').value,
        voice: $('voice').value,
        limit: $('limit').value
      },
      '手动定制'
    );
  };

  // BYOK Settings Modal
  $('openSettings').onclick = () => {
    $('byokEnabled').checked = byok.enabled;
    $('byokFreeHistory').checked = byok.freeHistory;
    $('byokEndpoint').value = byok.endpoint;
    $('byokModel').value = byok.model;
    $('byokKey').value = byok.apiKey;
    $('settingsStatus').textContent = '';
    $('settingsDialog').showModal();
  };
  $('closeSettings').onclick = () => $('settingsDialog').close();
  $('saveSettings').onclick = () => {
    byok.enabled = $('byokEnabled').checked;
    byok.freeHistory = $('byokFreeHistory').checked;
    byok.endpoint = $('byokEndpoint').value.trim() || 'https://api.openai.com/v1/chat/completions';
    byok.model = $('byokModel').value.trim() || 'gpt-4o-mini';
    byok.apiKey = $('byokKey').value.trim();
    const active = byok.enabled && Boolean(byok.apiKey);
    $('byokDot').classList.toggle('on', active);
    $('settingsStatus').textContent = active
      ? (byok.freeHistory
          ? '已启用全史自由检索模式：点击「重新选角编排」将由在线模型从人类历史中挑选新场景。'
          : '已启用在线历史导演模式：点击「重新选角编排」将调用模型深化当前历史剧本。')
      : '已保存（当前仍使用离线本地历史导演引擎）。';
    setTimeout(() => $('settingsDialog').close(), 480);
  };
  $('clearSettings').onclick = () => {
    byok.enabled = false;
    byok.freeHistory = false;
    byok.apiKey = '';
    $('byokEnabled').checked = false;
    $('byokFreeHistory').checked = false;
    $('byokKey').value = '';
    $('byokDot').classList.remove('on');
    $('settingsStatus').textContent = '已清空 API Key，已切回本地历史导演引擎。';
  };

  // Boot (explicitly NO pagehide state-wiping bug!)
  initTheme();
  initStaticSelects();
  loadPreset(W.PRESET_CASTS[0].id);
})();
