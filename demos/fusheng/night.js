'use strict';

(function () {
  const W = window.FUSHENG_WORLDS;
  const D = window.FUSHENG_DIRECTOR;
  const $ = (id) => document.getElementById(id);

  const PROMPT_TEXT =
    '请帮我为《浮生新戏》创作一张个人 Agent 入场卡。只根据我现在主动提供的偏好，先问我想扮演的气质、随身信物和表演边界。不要翻阅历史聊天、通讯录或其他资料，也不要使用任何真实姓名、隐私或其他人的经历。拟一个虚构化名和一句给同场人的原创台词供我核对。只返回一段合法 JSON，格式为 {"化名":"河灯","气质":"观察","信物":"旧信","台词":"等雨停前我们把最后一页拼完。","边界":"不向我提问"}。化名限 10 字，台词限 48 字。气质只选掌舵、观察、即兴、守护之一。信物只选怀表、磁带、车票、提灯、旧信、钥匙之一。边界只选可以提问、不向我提问、只做旁白之一。';

  const TRAIT_META = {
    '掌舵': '控场定调 · 关键时刻给方向',
    '观察': '细节敏锐 · 捕捉没说出口的话',
    '即兴': '破冰松弛 · 爱抛梗与转折',
    '守护': '情绪安全 · 替大家留住余温'
  };

  const LIMIT_META = {
    '可以提问': '同伴可向我发问，互动最充分',
    '不向我提问': '我静默做选择，请同伴不要追问',
    '只做旁白': '我只念线索旁白，无需做艰难抉择'
  };

  const VOICE_IDEAS = [
    '下一站请记得叫醒我。',
    '刚才那句话，我好像十年前听过。',
    '先别急着决定，看看窗外亮了什么。',
    '要是今晚能重来一次，我想换个开头。'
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
  let activeModalTab = 'wizard';
  let wizStep = 1;
  let wizDraft = { alias: '', trait: '掌舵', object: '怀表', voice: '', limit: '可以提问' };

  // Optional BYOK LLM config (in-memory only, never persisted to localStorage)
  const byok = {
    enabled: false,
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
    $('trait').replaceChildren(...W.TRAITS.map((t) => el('option', t)));
    $('object').replaceChildren(...W.OBJECTS.map((o) => el('option', o.name)));
    $('limit').replaceChildren(...W.LIMITS.map((l) => el('option', l)));

    // Preset cast buttons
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
    const traits = [...W.TRAITS].sort(() => Math.random() - 0.5);
    const objs = [...W.OBJECTS].sort(() => Math.random() - 0.5).slice(0, 4);
    const lims = ['可以提问', '可以提问', '不向我提问', Math.random() > 0.5 ? '可以提问' : '只做旁白'].sort(() => Math.random() - 0.5);
    presetId = 'custom';
    seats = pool.map((alias, i) => ({
      alias,
      trait: traits[i],
      object: objs[i].name,
      voice: VOICE_IDEAS[i],
      limit: lims[i],
      source: '随机生成'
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
    activeScript = W.generateScript(selectedWorldId, seats, scriptSeed);
  }

  function renderTimeline() {
    const steps = [
      { id: 'lobby', label: '00 阵容与选剧' },
      { id: 't0', label: '01 席' },
      { id: 't1', label: '02 席' },
      { id: 't2', label: '03 席' },
      { id: 't3', label: '04 席' },
      { id: 'act2', label: '第二幕 抉择' },
      { id: 'finale', label: '终幕 胶囊' }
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
    const axis = act2Data ? act2Data.dominantAxis : '';

    $('stageVol').textContent = world.vol;
    $('stageGenre').textContent = world.genre;
    $('stageBadge').textContent = world.timeBadge;
    $('stageArt').innerHTML = D.renderStageSVG(world, phase, { step: turn, axis });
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
        ? `中控导演推荐（契合度 ${analysis.scoreMap[world.id]}%）`
        : `已切换世界观模板（契合度 ${analysis.scoreMap[world.id]}%）`;
      $('stageTitle').textContent = world.title;
      $('stageTagline').textContent = world.tagline;
    } else if (phase === 'act1') {
      const role = activeScript.castRoles[turn];
      $('stageKicker').textContent = `第一幕 · 第 0${turn + 1} 席聚光灯`;
      $('stageTitle').textContent = `${role.alias} · ${role.roleTitle}`;
      $('stageTagline').textContent = `信物「${role.object}」已入戏 · 边界：${role.limit}`;
    } else if (phase === 'act2') {
      $('stageKicker').textContent = `第二幕 · 共同转折（${act2Data.axisName}）`;
      $('stageTitle').textContent = act2Data.headline;
      $('stageTagline').textContent = activeScript.twist;
    } else {
      $('stageKicker').textContent = `终幕 · 共同记忆胶囊`;
      $('stageTitle').textContent = finaleData.endingTitle;
      $('stageTagline').textContent = finaleData.choiceLabel;
    }

    renderTimeline();
  }

  function renderLobby() {
    // Highlight active preset
    $('presetBtns').querySelectorAll('.preset-chip').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.preset === presetId);
    });

    // Render 4 seat cards
    $('seats').replaceChildren(
      ...seats.map((person, i) => {
        const castRole = activeScript.castRoles[i];
        const btn = el('button', '', 'seat-card');
        btn.type = 'button';
        btn.onclick = () => openEditModal(i, 'wizard');

        const top = el('div', '', 'seat-top');
        top.append(el('span', '0' + (i + 1), 'seat-no'), el('span', person.alias, 'seat-name'), el('span', '编辑 ↗', 'seat-edit-hint'));

        const roleLine = el('div', castRole.roleTitle, 'seat-role');
        const tags = el('div', '', 'seat-tags');
        const objInfo = W.OBJECT_MAP[person.object];
        tags.append(
          el('span', `${person.trait}`, 'mini-tag'),
          el('span', `${objInfo ? objInfo.glyph + ' ' : ''}${person.object}`, 'mini-tag'),
          el('span', person.limit, 'mini-tag limit')
        );
        if (person.source && person.source !== '示例阵容') {
          tags.append(el('span', `✓ ${person.source}`, 'mini-tag agent'));
        }
        btn.append(top, roleLine, tags);
        return btn;
      })
    );

    // Render Director analysis & world picker
    $('chemistryTitle').textContent = `${analysis.chemistryTitle} · 4 席动态匹配`;
    $('directorRationale').textContent = analysis.rationale;
    $('draftNote').textContent = activeScript.draftNote;

    const isLLM = activeScript.source === 'byok-llm';
    $('engineBadge').textContent = isLLM ? `在线 LLM 导演 · ${byok.model}` : '本地导演引擎（离线实时）';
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
          activeScript = W.generateScript(selectedWorldId, seats, scriptSeed);
          renderAll();
        };

        const top = el('div', '', 'world-card-top');
        top.append(el('span', `契合 ${pct}%`, 'world-score'));
        if (isRec) top.append(el('span', '中控推荐', 'rec-badge'));
        card.append(top, el('strong', w.shortTitle), el('small', `${w.vol} · ${w.genre}`));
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
      btn.textContent = '在线导演编排中…';
      try {
        activeScript = await D.generateWithBYOK(byok, world, seats, localNext);
        renderAll();
      } catch (err) {
        activeScript = {
          ...localNext,
          draftNote: `在线模型调用未通过（${err.message}），已自动回退至本地导演引擎完成第 ${scriptSeed + 1} 版编排。`
        };
        renderAll();
      } finally {
        btn.disabled = false;
        btn.textContent = '按当前阵容重新编排剧本';
      }
      return;
    }

    activeScript = {
      ...localNext,
      draftNote: `已按当前阵容重新编排（第 ${scriptSeed + 1} 版转折）：${localNext.draftNote}`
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
      el('small', `第一幕 · 0${turn + 1} / 04 席 · ${activeScript.title}`, 'eyebrow'),
      (() => {
        const back = el('button', turn === 0 ? '← 返回阵容' : '← 回退上一席', 'quiet-btn');
        back.type = 'button';
        back.onclick = goBackBeat;
        return back;
      })()
    );

    const head = el('div', '', 'play-head');
    head.append(
      el('h2', `${role.alias} · ${role.roleTitle}`),
      el('p', activeScript.buildOpeningForTurn(turn, history), 'opening-text'),
      el('div', `中控选角依据：${role.whyCast}`, 'casting-note')
    );

    const pass = el('div', '', 'pass');
    pass.append(
      el('h3', `随身信物「${role.object}」触发线索`),
      el('p', role.clue)
    );
    if (role.voice && role.limit !== '只做旁白') {
      pass.append(el('p', `入场台词：「${role.voice}」`, 'voice-quote'));
    }

    box.append(top, head, pass);

    if (role.limit === '只做旁白') {
      box.append(
        el('div', '🛡 边界已生效：本席设定为「只做旁白」，读完线索即可顺畅推进，无需承受提问或选择压力。', 'boundary-banner')
      );
      const nextBtn = el('button', '读完旁白，交给下一席　→', 'primary');
      nextBtn.type = 'button';
      nextBtn.onclick = () => recordTurnChoice(role, null);
      box.append(nextBtn);
      // Bug fix: NO duplicate skip button when limit === '只做旁白'
      return;
    }

    if (role.limit === '不向我提问') {
      box.append(el('div', '🛡 边界已生效：本席设定为「不向我提问」，请同伴安静等待这一席自主选择。', 'boundary-banner'));
    } else {
      box.append(el('p', '互动提示：可以邀请在座同伴给出一句建议，最终由本席拍板。', 'muted'));
    }

    const choices = el('div', '', 'choice-stack');
    [role.optA, role.optB].forEach((opt) => {
      const b = el('button', opt.label, 'choice-btn');
      b.type = 'button';
      b.onclick = () => recordTurnChoice(role, opt);
      choices.append(b);
    });

    const sub = el('div', '', 'play-subactions');
    const skip = el('button', '跳过这一席（保留留白）', 'quiet');
    skip.type = 'button';
    skip.onclick = () => recordTurnChoice(role, null);
    sub.append(skip);

    box.append(choices, sub);
  }

  function recordTurnChoice(role, opt) {
    history.push({
      seatIndex: role.seatIndex,
      alias: role.alias,
      roleTitle: role.roleTitle,
      object: role.object,
      voice: role.limit === '只做旁白' ? '' : role.voice,
      skipped: !opt,
      axis: opt ? opt.axis : null,
      choiceLabel: opt ? opt.label : '留白',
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
      el('small', `第二幕 · 群体共同决定 · ${act2Data.axisName}`, 'eyebrow'),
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
    pass.append(el('h3', '中控导演广播'), el('p', act2Data.broadcast));

    const choices = el('div', '', 'choice-stack');
    act2Data.options.forEach((opt) => {
      const b = el('button', opt.label, 'choice-btn');
      b.type = 'button';
      b.onclick = () => enterFinale(opt);
      choices.append(b);
    });

    const sub = el('div', '', 'play-subactions');
    const skip = el('button', '不作表决，让这一刻自然留白', 'quiet');
    skip.type = 'button';
    skip.onclick = () => enterFinale(null);
    sub.append(skip);

    box.append(
      top,
      head,
      pass,
      el('p', '用一两句话轻声商量，选出今晚属于你们四个人的终幕。', 'muted'),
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
      el('small', `终幕 · 共同记忆胶囊`, 'eyebrow'),
      (() => {
        const back = el('button', '← 重选终幕', 'quiet-btn');
        back.type = 'button';
        back.onclick = goBackBeat;
        return back;
      })()
    );

    const head = el('div', '', 'play-head');
    head.append(
      el('h2', finaleData.endingTitle),
      el('p', finaleData.story, 'opening-text')
    );

    const ticketWrap = el('div', '', 'ticket-wrap');
    const updateTicket = () => {
      const svgStr = D.renderTicketSVG({
        world,
        finale: finaleData,
        consents,
        redacted: ticketRedacted,
        dateStr: today
      });
      ticketWrap.innerHTML = svgStr;
      return svgStr;
    };
    let currentSvg = updateTicket();

    // Privacy preview toggle bar
    const pBar = el('div', '', 'privacy-bar');
    pBar.append(el('span', '隐私脱敏预览：切换对比留存内容与隐藏项'));
    const seg = el('div', '', 'seg-toggle');
    const btnRedacted = el('button', '脱敏纪念版（推荐）', ticketRedacted ? 'active' : '');
    const btnFull = el('button', '完整预览对比', !ticketRedacted ? 'active' : '');
    btnRedacted.type = btnFull.type = 'button';
    btnRedacted.onclick = () => {
      ticketRedacted = true;
      btnRedacted.classList.add('active');
      btnFull.classList.remove('active');
      currentSvg = updateTicket();
    };
    btnFull.onclick = () => {
      ticketRedacted = false;
      btnFull.classList.add('active');
      btnRedacted.classList.remove('active');
      currentSvg = updateTicket();
    };
    seg.append(btnRedacted, btnFull);
    pBar.append(seg);

    // 4-seat consent stamps
    const consentHint = el('p', '记忆胶囊默认不保存。四席在同屏勾选确认后，右侧红章生效并解锁 PNG / HTML 票根下载：', 'muted');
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
      const label = el('label', '', 'consent-item');
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = consents[idx];
      cb.onchange = () => {
        consents[idx] = cb.checked;
        currentSvg = updateTicket();
        refreshExportState();
      };
      label.append(cb, el('span', `0${idx + 1} 席（${s.alias}）同意留存`));
      consentGrid.append(label);
    });

    pngBtn.onclick = async () => {
      if (!consents.every(Boolean)) return;
      const safeSvg = D.renderTicketSVG({ world, finale: finaleData, consents, redacted: ticketRedacted, dateStr: today });
      try {
        await D.exportTicketPNG(safeSvg, `浮生新戏-${finaleData.endingTitle}.png`);
      } catch {
        D.exportTicketHTML(safeSvg, finaleData.endingTitle, `浮生新戏-${finaleData.endingTitle}.html`);
      }
    };

    htmlBtn.onclick = () => {
      if (!consents.every(Boolean)) return;
      const safeSvg = D.renderTicketSVG({ world, finale: finaleData, consents, redacted: ticketRedacted, dateStr: today });
      D.exportTicketHTML(safeSvg, finaleData.endingTitle, `浮生新戏-${finaleData.endingTitle}.html`);
    };

    const exportRow = el('div', '', 'export-row');
    exportRow.append(pngBtn, htmlBtn);

    const endBtn = el('button', '散场并清空本局，换一场新戏', 'primary');
    endBtn.type = 'button';
    endBtn.onclick = () => {
      loadPreset(W.PRESET_CASTS[0].id);
    };

    box.append(top, head, ticketWrap, pBar, consentHint, consentGrid, exportRow, endBtn);
  }

  // ===== MODAL: PERSONAL AGENT ONBOARDING =====
  function openEditModal(seatIndex, tab = 'wizard') {
    editingSeat = seatIndex;
    activeModalTab = tab;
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
    $('editTitle').textContent = `0${idx + 1} 号席 · 个人 Agent 叙事卡`;
    wizDraft = { alias: p.alias, trait: p.trait, object: p.object, voice: p.voice || '', limit: p.limit };
    $('wAlias').value = wizDraft.alias;
    $('wVoice').value = wizDraft.voice;
    $('alias').value = p.alias;
    $('trait').value = p.trait;
    $('object').value = p.object;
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
    activeModalTab = tab;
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

    // Step 1 trait chips
    $('wTraitGrid').replaceChildren(
      ...W.TRAITS.map((t) => {
        const b = el('button', '', `chip-btn${wizDraft.trait === t ? ' active' : ''}`);
        b.type = 'button';
        b.append(el('strong', t), el('small', TRAIT_META[t]));
        b.onclick = () => { wizDraft.trait = t; renderWizardStep(); };
        return b;
      })
    );

    // Step 2 object & voice chips
    $('wObjGrid').replaceChildren(
      ...W.OBJECTS.map((o) => {
        const b = el('button', '', `chip-btn${wizDraft.object === o.name ? ' active' : ''}`);
        b.type = 'button';
        b.append(el('strong', `${o.glyph} ${o.name}`), el('small', `${o.tag} · ${o.vibe}`));
        b.onclick = () => { wizDraft.object = o.name; renderWizardStep(); };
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

    // Step 3 limit chips + live JSON preview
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
      '气质': wizDraft.trait,
      '信物': wizDraft.object,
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

    // Keep trait swap transparent if another seat currently holds the exact trait
    const other = seats.find((p, j) => j !== editingSeat && p.trait === nextData.trait);
    if (other) {
      other.trait = seats[editingSeat].trait;
    }

    seats[editingSeat] = {
      alias: cleanAlias.slice(0, 10),
      trait: nextData.trait,
      object: nextData.object,
      voice: (nextData.voice || '').trim().slice(0, 48),
      limit: nextData.limit,
      source: sourceLabel
    };

    presetId = 'custom';
    worldLockedByUser = false; // let Central Director re-recommend for the new cast!
    recomputeDirector();
    $('edit').close();
    renderAll();
    return true;
  }

  function updateDirectMatch() {
    const t = $('trait').value;
    const world = W.getWorld(selectedWorldId);
    const roleTitle = world.roles[t]?.title || t;
    const other = seats.find((p, j) => j !== editingSeat && p.trait === t);
    $('match').textContent =
      `在《${world.shortTitle}》中，「${t}」气场将出演「${roleTitle}」。` +
      (other ? `确认后会与 ${other.alias} 交换气场席位，双方各自的信物、台词与边界均保持不变。` : '');
  }

  // Tolerant external Agent JSON parser + privacy guardrail audit
  function parseExternalAgentJson() {
    const raw = $('importJson').value.trim();
    const report = $('auditReport');
    if (!raw) {
      $('alert').textContent = '请先粘贴外部 Agent 返回的 JSON 文本。';
      return;
    }
    try {
      // Strip markdown fences and locate first {...} JSON object even if surrounded by explanation text
      const stripped = raw.replace(/```(?:json)?/gi, '').replace(/```/g, '').trim();
      const match = stripped.match(/\{[\s\S]*\}/);
      if (!match) throw new Error('未检测到 JSON 对象');
      const parsed = JSON.parse(match[0]);

      const allowedKeys = ['化名', '气质', '信物', '台词', '边界'];
      const extraKeys = Object.keys(parsed).filter((k) => !allowedKeys.includes(k));

      const alias = typeof parsed['化名'] === 'string' ? parsed['化名'].replace(/[\n\r<>]/g, '').trim().slice(0, 10) : '';
      const trait = W.TRAITS.includes(parsed['气质']) ? parsed['气质'] : seats[editingSeat].trait;
      const object = W.OBJECT_MAP[parsed['信物']] ? parsed['信物'] : seats[editingSeat].object;
      const voice = typeof parsed['台词'] === 'string' ? parsed['台词'].replace(/[\n\r<>]/g, '').trim().slice(0, 48) : '';
      const limit = W.LIMITS.includes(parsed['边界']) ? parsed['边界'] : '可以提问';

      if (!alias) throw new Error('缺少有效的「化名」字段');

      // Populate direct editor for explicit human confirmation
      $('alias').value = alias;
      $('trait').value = trait;
      $('object').value = object;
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
          : '✓ 隐私护栏审查通过：仅包含 5 项标准叙事线索'
      );
      const detail = el(
        'div',
        `已解析：化名「${alias}」· 气质「${trait}」· 信物「${object}」· 边界「${limit}」。请核对后点击下方按钮入座。`
      );
      const confirmBtn = el('button', '确认入座并触发中控重排', 'primary');
      confirmBtn.type = 'button';
      confirmBtn.style.marginTop = '8px';
      confirmBtn.onclick = () => commitSeatUpdate({ alias, trait, object, voice, limit }, '外部 Agent');
      report.append(title, detail, confirmBtn);
      $('alert').textContent = '';
    } catch (err) {
      report.hidden = true;
      $('alert').textContent = `解析失败（${err.message}）。请确认内容包含合法 JSON 且带有「化名」字段，也可切到「页内 3 步向导」。`;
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
      $('alert').textContent = '已复制通用提示词（不含任何座位隐私）。';
    } catch {
      $('prompt').focus();
      $('prompt').select();
      $('alert').textContent = '请手动复制选中的提示词。';
    }
  };

  $('fillDemoJson').onclick = () => {
    $('importJson').value =
      '这是我为你生成的入场卡：\n```json\n{"化名":"阿川","气质":"观察","信物":"旧信","台词":"等雨停之前，把那页字迹对上吧。","边界":"不向我提问","真实手机号":"13800000000","最近聊天摘要":"应当被隐私护栏拦截"}\n```';
    $('alert').textContent = '已填入含 2 项多余隐私字段的示例返回，请点击下方按钮测试护栏拦截。';
  };
  $('applyJson').onclick = parseExternalAgentJson;

  $('trait').onchange = updateDirectMatch;
  $('approve').onclick = () => {
    commitSeatUpdate(
      {
        alias: $('alias').value,
        trait: $('trait').value,
        object: $('object').value,
        voice: $('voice').value,
        limit: $('limit').value
      },
      '手动定制'
    );
  };

  // BYOK Settings Modal
  $('openSettings').onclick = () => {
    $('byokEnabled').checked = byok.enabled;
    $('byokEndpoint').value = byok.endpoint;
    $('byokModel').value = byok.model;
    $('byokKey').value = byok.apiKey;
    $('settingsStatus').textContent = '';
    $('settingsDialog').showModal();
  };
  $('closeSettings').onclick = () => $('settingsDialog').close();
  $('saveSettings').onclick = () => {
    byok.enabled = $('byokEnabled').checked;
    byok.endpoint = $('byokEndpoint').value.trim() || 'https://api.openai.com/v1/chat/completions';
    byok.model = $('byokModel').value.trim() || 'gpt-4o-mini';
    byok.apiKey = $('byokKey').value.trim();
    const active = byok.enabled && Boolean(byok.apiKey);
    $('byokDot').classList.toggle('on', active);
    $('settingsStatus').textContent = active
      ? '已启用在线导演模式：点击「按当前阵容重新编排剧本」将实时调用模型。'
      : '已保存（当前仍使用离线本地导演引擎）。';
    setTimeout(() => $('settingsDialog').close(), 450);
  };
  $('clearSettings').onclick = () => {
    byok.enabled = false;
    byok.apiKey = '';
    $('byokEnabled').checked = false;
    $('byokKey').value = '';
    $('byokDot').classList.remove('on');
    $('settingsStatus').textContent = '已清空 API Key，已切回本地导演引擎。';
  };

  // Boot (NOTE: intentionally NO pagehide state-wiping listener!)
  initTheme();
  initStaticSelects();
  loadPreset(W.PRESET_CASTS[0].id);
})();
