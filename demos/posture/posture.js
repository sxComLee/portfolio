(function () {
  'use strict';

  var DATA = window.POSTURE_DATA;
  var CONFIG = DATA.CONFIG;
  var POSTURE_STATES = DATA.POSTURE_STATES;

  /* --------------------------------------------------------------------------
     Application State
     -------------------------------------------------------------------------- */
  var state = {
    theme: document.documentElement.getAttribute('data-theme') || 'light',
    appStatus: 'observing', // 'observing' | 'sampling' | 'paused' | 'away' | 'triggered'
    monitoringEnabled: true,
    pausedUntil: null,
    obsMode: 'random', // 'random' | 'fixed'
    minMinutes: CONFIG.defaultMinMinutes,
    maxMinutes: CONFIG.defaultMaxMinutes,
    fixedMinutes: CONFIG.defaultFixedMinutes,
    minPhotos: CONFIG.defaultMinPhotos,
    triggerMode: 'personVisible', // 'personVisible' | 'timeElapsed'
    deliveryMode: 'speechAndPopup', // 'speechAndPopup' | 'speechOnly' | 'popupOnly'
    soundMode: 'speech', // 'speech' | 'audio'
    customAudio: null, // { name, path, freq?, objectUrl? }
    retentionDays: CONFIG.defaultRetentionDays,

    // Active observation window
    activeWindowMinutes: 34,
    windowStartedAt: Date.now() - 42 * 1000,
    windowEndsAt: Date.now() + (34 * 60 - 42) * 1000,
    nextSampleAt: Date.now() + 3 * 60 * 1000,
    probeEndsAt: null,
    inProgressUuid: 'a4f9c2e1',
    samplesCollected: 2,
    warmupSkipped: true,
    awaySamplesInRound: 0,
    fastForwarding: false,
    fastForwardTimer: null,

    // Vision posture state
    currentPostureId: 'normal',
    sedentarySeconds: 22 * 60,

    // Prompt template + undo stack
    promptTemplate: DATA.DEFAULT_PROMPT_TEMPLATE,
    promptUndoStack: [],

    // History records
    history: DATA.INITIAL_HISTORY.slice(),

    // Audio / TTS
    audioCtx: null,
    localAudioEl: null,
    lastAlertText: '',
    toastTimer: null
  };

  /* --------------------------------------------------------------------------
     DOM References
     -------------------------------------------------------------------------- */
  var $ = function (id) { return document.getElementById(id); };

  var dom = {
    themeToggleBtn: $('themeToggleBtn'),
    themeToggleLabel: $('themeToggleLabel'),

    // Menubar
    menubarCamLed: $('menubarCamLed'),
    menubarCamText: $('menubarCamText'),
    statusItemBtn: $('statusItemBtn'),
    statusItemDot: $('statusItemDot'),
    statusItemTitle: $('statusItemTitle'),
    statusMenuDropdown: $('statusMenuDropdown'),
    menuStateLine: $('menuStateLine'),
    menuEndLine: $('menuEndLine'),
    menuPhotoLine: $('menuPhotoLine'),
    menuCheckNow: $('menuCheckNow'),
    menuToggleMonitor: $('menuToggleMonitor'),
    menuToggleText: $('menuToggleText'),
    menuPauseHour: $('menuPauseHour'),
    menuMarkActive: $('menuMarkActive'),
    menubarClock: $('menubarClock'),

    // Window header & status strip
    windowStatusBadge: $('windowStatusBadge'),
    windowStatusBadgeText: $('windowStatusBadgeText'),
    statusPrimaryText: $('statusPrimaryText'),
    statusDetailSub: $('statusDetailSub'),
    windowEndLabel: $('windowEndLabel'),
    windowEndValue: $('windowEndValue'),
    windowEndSub: $('windowEndSub'),
    nextSampleCountdown: $('nextSampleCountdown'),
    nextSampleAtSub: $('nextSampleAtSub'),
    sedentaryTimerValue: $('sedentaryTimerValue'),
    sedentaryStatusSub: $('sedentaryStatusSub'),

    // Primary buttons
    fastForwardBtn: $('fastForwardBtn'),
    triggerNowBtn: $('triggerNowBtn'),
    singleSampleBtn: $('singleSampleBtn'),
    toggleMonitorBtn: $('toggleMonitorBtn'),
    pauseOneHourBtn: $('pauseOneHourBtn'),
    markActiveBtn: $('markActiveBtn'),

    // Timeline
    storageFlowPill: $('storageFlowPill'),
    timelineProgress: $('timelineProgress'),
    timelineNodes: $('timelineNodes'),
    timelineCounter: $('timelineCounter'),

    // Vision stage
    stateSwitcher: $('stateSwitcher'),
    vfCamBadge: $('vfCamBadge'),
    vfCamText: $('vfCamText'),
    vfFrameMeta: $('vfFrameMeta'),
    visionSvg: $('visionSvg'),
    shutterFlash: $('shutterFlash'),
    warmupOverlay: $('warmupOverlay'),
    vfActiveIssuesText: $('vfActiveIssuesText'),
    simulateReturnBtn: $('simulateReturnBtn'),

    // Telemetry
    telemetryStateTitle: $('telemetryStateTitle'),
    telemetrySeverityChip: $('telemetrySeverityChip'),
    telemetrySummary: $('telemetrySummary'),
    heuristicFormulaBox: $('heuristicFormulaBox'),
    valLowHead: $('valLowHead'),
    barLowHead: $('barLowHead'),
    valHunch: $('valHunch'),
    barHunch: $('barHunch'),
    valLean: $('valLean'),
    barLean: $('barLean'),
    valMotion: $('valMotion'),
    barMotion: $('barMotion'),
    kpiConfidence: $('kpiConfidence'),
    kpiInSeat: $('kpiInSeat'),
    kpiJoints: $('kpiJoints'),
    kpiSedentary: $('kpiSedentary'),

    // Settings
    obsRandomRow: $('obsRandomRow'),
    obsFixedRow: $('obsFixedRow'),
    minMinutesInput: $('minMinutesInput'),
    maxMinutesInput: $('maxMinutesInput'),
    fixedMinutesInput: $('fixedMinutesInput'),
    minPhotosInput: $('minPhotosInput'),
    saveObsBtn: $('saveObsBtn'),
    triggerModeHint: $('triggerModeHint'),
    retentionChips: $('retentionChips'),
    retentionDaysInput: $('retentionDaysInput'),
    saveRetentionBtn: $('saveRetentionBtn'),

    // Speech & Template
    speakingIndicator: $('speakingIndicator'),
    chooseSampleAudioBtn: $('chooseSampleAudioBtn'),
    localAudioInput: $('localAudioInput'),
    audioStatusLine: $('audioStatusLine'),
    autoResetNotice: $('autoResetNotice'),
    varChips: $('varChips'),
    promptTemplateInput: $('promptTemplateInput'),
    undoPromptBtn: $('undoPromptBtn'),
    resetPromptBtn: $('resetPromptBtn'),
    speakPreviewBtn: $('speakPreviewBtn'),
    stopSpeakBtn: $('stopSpeakBtn'),
    savePromptBtn: $('savePromptBtn'),
    previewVarMeta: $('previewVarMeta'),
    renderedPromptPreview: $('renderedPromptPreview'),

    // History & Privacy
    privacyBoundaryText: $('privacyBoundaryText'),
    historyCount: $('historyCount'),
    toggleDirTreeBtn: $('toggleDirTreeBtn'),
    clearHistoryBtn: $('clearHistoryBtn'),
    dirTreeDrawer: $('dirTreeDrawer'),
    dirTreeContent: $('dirTreeContent'),
    historyList: $('historyList'),

    // Toast & Alert Modal
    macosToast: $('macosToast'),
    alertOverlay: $('alertOverlay'),
    alertTitle: $('alertTitle'),
    alertLead: $('alertLead'),
    alertRenderedCopy: $('alertRenderedCopy'),
    alertObservationDetail: $('alertObservationDetail'),
    alertTriggerReason: $('alertTriggerReason'),
    alertReplayBtn: $('alertReplayBtn'),
    alertStartBreakBtn: $('alertStartBreakBtn'),
    alertSnoozeBtn: $('alertSnoozeBtn'),
    alertPauseHourBtn: $('alertPauseHourBtn')
  };

  /* --------------------------------------------------------------------------
     Formatting & Helpers
     -------------------------------------------------------------------------- */
  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function formatMdHms(ts) {
    var d = new Date(ts);
    return pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' +
      pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ':' + pad2(d.getSeconds());
  }

  function formatYmdHms(ts) {
    var d = new Date(ts);
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' +
      pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ':' + pad2(d.getSeconds());
  }

  function formatFolderTimestamp(ts) {
    var d = new Date(ts);
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + '_' +
      pad2(d.getHours()) + '-' + pad2(d.getMinutes()) + '-' + pad2(d.getSeconds());
  }

  function formatCountdown(ms) {
    var total = Math.max(0, Math.floor(ms / 1000));
    var h = Math.floor(total / 3600);
    var m = Math.floor((total % 3600) / 60);
    var s = total % 60;
    if (h > 0) {
      return pad2(h) + ':' + pad2(m) + ':' + pad2(s);
    }
    return pad2(m) + ':' + pad2(s);
  }

  function getPostureState(id) {
    for (var i = 0; i < POSTURE_STATES.length; i++) {
      if (POSTURE_STATES[i].id === id) return POSTURE_STATES[i];
    }
    return POSTURE_STATES[0];
  }

  function currentPosture() {
    return getPostureState(state.currentPostureId);
  }

  function randomUuid8() {
    return Math.random().toString(16).slice(2, 10);
  }

  function showToast(message) {
    dom.macosToast.textContent = message;
    dom.macosToast.hidden = false;
    if (state.toastTimer) clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(function () {
      dom.macosToast.hidden = true;
    }, 3400);
  }

  function computeEffectiveIssues(posture) {
    var issues = posture.issues.slice();
    var sedentaryMins = Math.floor(state.sedentarySeconds / 60);
    if (posture.id !== 'away' && sedentaryMins >= CONFIG.longSittingThresholdMin) {
      if (issues.indexOf('久坐') === -1) {
        issues.push('久坐');
      }
    }
    return issues;
  }

  function buildEvaluationSnapshot(reason) {
    var posture = currentPosture();
    var metrics = DATA.computeVisionMetrics(posture.joints, { faceDetected: posture.faceDetected });
    var sampleCount = Math.max(1, state.minPhotos);
    var minutes = Math.max(1, state.activeWindowMinutes);
    var isAway = posture.id === 'away';
    var bodyCount = isAway ? 0 : sampleCount;
    var presentCount = isAway ? 0 : sampleCount;
    var motionScore = posture.motionScore;
    var confidence = metrics.confidence;
    var issues = computeEffectiveIssues(posture);

    var detail = isAway
      ? '观察窗口内检测到你离开座位，本轮提醒已取消；采样 ' + CONFIG.absenceCancelSampleCount + ' 张；在位 0 张。'
      : '观察 ' + minutes + ' 分钟；采样 ' + sampleCount + ' 张；人体 ' + bodyCount + ' 张；在位 ' + presentCount + ' 张；最大姿态变化 ' + (motionScore * 100).toFixed(1) + '%；置信度 ' + Math.round(confidence * 100) + '%';

    return {
      posture: posture,
      metrics: metrics,
      issues: issues,
      issueText: issues.length ? issues.join('、') : '',
      reason: reason || '定时检查',
      minutes: minutes,
      sampleCount: sampleCount,
      bodyCount: bodyCount,
      presentCount: presentCount,
      motionScore: motionScore,
      confidence: confidence,
      detail: detail
    };
  }

  function renderPromptString(template, snapshot) {
    var issuesText = snapshot.issueText || '需要活动';
    var motionText = (snapshot.motionScore * 100).toFixed(1) + '%';
    return template
      .replace(/\{issues\}/g, issuesText)
      .replace(/\{minutes\}/g, String(snapshot.minutes))
      .replace(/\{sampleCount\}/g, String(snapshot.sampleCount))
      .replace(/\{motionScore\}/g, motionText)
      .replace(/\{detail\}/g, snapshot.detail)
      .replace(/\{reason\}/g, snapshot.reason);
  }

  /* --------------------------------------------------------------------------
     Theme Management (localStorage.theme)
     -------------------------------------------------------------------------- */
  function applyTheme(nextTheme) {
    state.theme = nextTheme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', state.theme);
    dom.themeToggleLabel.textContent = state.theme === 'dark' ? '浅色外观' : '深色外观';
    try {
      localStorage.setItem('theme', state.theme);
    } catch (e) {}
  }

  /* --------------------------------------------------------------------------
     SVG Builder: Apple Vision 2D Skeleton Viewfinder & History Thumbnail
     -------------------------------------------------------------------------- */
  function createSvgSkeletonMarkup(posture, compact) {
    var W = 560;
    var H = 350;
    var j = posture.joints;
    var metrics = DATA.computeVisionMetrics(j, { faceDetected: posture.faceDetected });

    function vx(x) { return Math.round(x * W); }
    function vy(y) { return Math.round((1 - y) * H); }

    var parts = [];
    // Background subtle grid & room desk environment
    parts.push('<defs>');
    parts.push('<linearGradient id="bgGrad_' + posture.id + (compact ? '_c' : '') + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#152438"/><stop offset="100%" stop-color="#0a121f"/></linearGradient>');
    parts.push('<linearGradient id="bodyFill_' + posture.id + (compact ? '_c' : '') + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#28677a" stop-opacity="0.72"/><stop offset="100%" stop-color="#17384d" stop-opacity="0.88"/></linearGradient>');
    parts.push('</defs>');

    var gradId = 'bgGrad_' + posture.id + (compact ? '_c' : '');
    var bodyGradId = 'bodyFill_' + posture.id + (compact ? '_c' : '');
    parts.push('<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="url(#' + gradId + ')"/>');

    // Subtle Apple Vision coordinate grid
    for (var gx = 70; gx < W; gx += 70) {
      parts.push('<line x1="' + gx + '" y1="0" x2="' + gx + '" y2="' + H + '" stroke="#38bdf8" stroke-opacity="0.06" stroke-width="1"/>');
    }
    for (var gy = 50; gy < H; gy += 50) {
      parts.push('<line x1="0" y1="' + gy + '" x2="' + W + '" y2="' + gy + '" stroke="#38bdf8" stroke-opacity="0.06" stroke-width="1"/>');
    }

    // Corner viewfinder brackets
    parts.push('<path d="M18 42 V18 H42 M518 18 H542 V42 M18 308 V332 H42 M518 332 H542 V308" fill="none" stroke="#38bdf8" stroke-opacity="0.45" stroke-width="2" stroke-linecap="round"/>');

    // Desk & Chair backrest silhouette
    parts.push('<rect x="210" y="132" width="140" height="175" rx="28" fill="#1e2d42" stroke="#334c69" stroke-width="1.5" opacity="0.65"/>');
    parts.push('<rect x="34" y="294" width="492" height="14" rx="5" fill="#1b2b3f" stroke="#2d4561" stroke-width="1"/>');
    parts.push('<rect x="34" y="308" width="492" height="42" fill="#0d1726" opacity="0.9"/>');

    if (!j || !j.present) {
      // Away state: empty chair + absence detection scanner box
      parts.push('<rect x="165" y="76" width="230" height="186" rx="14" fill="none" stroke="#9a93f5" stroke-width="2" stroke-dasharray="7 6" opacity="0.85"/>');
      if (!compact) {
        parts.push('<text x="280" y="156" text-anchor="middle" fill="#c4bfff" font-size="17" font-weight="700" font-family="system-ui, sans-serif">未检测到人体 / 人脸</text>');
        parts.push('<text x="280" y="184" text-anchor="middle" fill="#94a3b8" font-size="12.5" font-family="monospace">absentSampleStreak = 2 / 2</text>');
        parts.push('<text x="280" y="210" text-anchor="middle" fill="#a5b4fc" font-size="12" font-family="system-ui, sans-serif">已自动取消本轮提醒 · 每 60s 回席探测</text>');
      } else {
        parts.push('<text x="280" y="176" text-anchor="middle" fill="#c4bfff" font-size="22" font-weight="700">离席空帧</text>');
      }
      return parts.join('');
    }

    var noseX = vx(j.nose.x), noseY = vy(j.nose.y);
    var neckX = vx(j.neck.x), neckY = vy(j.neck.y);
    var lsX = vx(j.leftShoulder.x), lsY = vy(j.leftShoulder.y);
    var rsX = vx(j.rightShoulder.x), rsY = vy(j.rightShoulder.y);
    var baseX = vx(j.torsoBase.x), baseY = vy(j.torsoBase.y);
    var shoulderMidX = Math.round((lsX + rsX) / 2);
    var shoulderMidY = Math.round((lsY + rsY) / 2);

    var accentColor = posture.severity === 'danger'
      ? '#f47452'
      : posture.severity === 'warn'
        ? '#f59e0b'
        : '#2dd4bf';

    // Stylized human upper-body silhouette behind Vision skeleton
    var torsoPath = [
      'M', lsX - 24, lsY + 14,
      'Q', lsX - 10, lsY - 18, neckX - 16, neckY - 4,
      'L', neckX + 16, neckY - 4,
      'Q', rsX + 10, rsY - 18, rsX + 24, rsY + 14,
      'L', rsX + 18, baseY + 38,
      'L', lsX - 18, baseY + 38,
      'Z'
    ].join(' ');
    parts.push('<path d="' + torsoPath + '" fill="url(#' + bodyGradId + ')" stroke="#38bdf8" stroke-opacity="0.32" stroke-width="1.5"/>');

    // Head silhouette centered around nose (shifted slightly upward for realistic head proportions)
    var headCx = noseX;
    var headCy = noseY - 12;
    parts.push('<ellipse cx="' + headCx + '" cy="' + headCy + '" rx="35" ry="44" fill="#234f66" stroke="#38bdf8" stroke-opacity="0.35" stroke-width="1.5"/>');

    // Face rectangle detection box (VNDetectFaceRectanglesRequest)
    var faceBoxX = headCx - 42;
    var faceBoxY = headCy - 48;
    parts.push('<rect x="' + faceBoxX + '" y="' + faceBoxY + '" width="84" height="94" rx="10" fill="none" stroke="#38bdf8" stroke-width="1.6" stroke-dasharray="6 4" opacity="0.72"/>');
    if (!compact) {
      parts.push('<text x="' + (faceBoxX + 4) + '" y="' + (faceBoxY - 6) + '" fill="#7dd3fc" font-size="10.5" font-family="monospace">VNFaceRect ✓</text>');
    }

    // Motion delta trail dots around nose & shoulders (illustrating motionScore across 10 samples)
    var trail = posture.motionTrail || [];
    for (var t = 0; t < trail.length; t++) {
      var pt = trail[t];
      var tx = Math.round(noseX + pt.dx * W * 1.4);
      var ty = Math.round(noseY - pt.dy * H * 1.4);
      var op = (0.22 + (t / Math.max(1, trail.length)) * 0.55).toFixed(2);
      parts.push('<circle cx="' + tx + '" cy="' + ty + '" r="' + (compact ? 3 : 3.5) + '" fill="' + accentColor + '" opacity="' + op + '"/>');
      if (t > 0) {
        var prev = trail[t - 1];
        var ptx = Math.round(noseX + prev.dx * W * 1.4);
        var pty = Math.round(noseY - prev.dy * H * 1.4);
        parts.push('<line x1="' + ptx + '" y1="' + pty + '" x2="' + tx + '" y2="' + ty + '" stroke="' + accentColor + '" stroke-opacity="0.4" stroke-width="1.4" stroke-dasharray="3 2"/>');
      }
    }

    // Horizontal reference line for shoulder tilt comparison
    parts.push('<line x1="' + (lsX - 28) + '" y1="' + shoulderMidY + '" x2="' + (rsX + 28) + '" y2="' + shoulderMidY + '" stroke="#94a3b8" stroke-opacity="0.38" stroke-width="1.2" stroke-dasharray="5 4"/>');

    // Vision Skeleton Bones: nose -> neck, leftShoulder -> neck -> rightShoulder, torso axis
    parts.push('<line x1="' + noseX + '" y1="' + noseY + '" x2="' + neckX + '" y2="' + neckY + '" stroke="' + accentColor + '" stroke-width="3.5" stroke-linecap="round"/>');
    parts.push('<line x1="' + lsX + '" y1="' + lsY + '" x2="' + neckX + '" y2="' + neckY + '" stroke="' + accentColor + '" stroke-width="3.5" stroke-linecap="round"/>');
    parts.push('<line x1="' + rsX + '" y1="' + rsY + '" x2="' + neckX + '" y2="' + neckY + '" stroke="' + accentColor + '" stroke-width="3.5" stroke-linecap="round"/>');
    parts.push('<line x1="' + lsX + '" y1="' + lsY + '" x2="' + rsX + '" y2="' + rsY + '" stroke="#7dd3fc" stroke-opacity="0.7" stroke-width="2" stroke-dasharray="4 3"/>');
    parts.push('<line x1="' + neckX + '" y1="' + neckY + '" x2="' + baseX + '" y2="' + baseY + '" stroke="#38bdf8" stroke-opacity="0.65" stroke-width="2.5" stroke-dasharray="6 4"/>');

    // Geometric heuristic callouts on full viewfinder
    if (!compact) {
      // headRise callout bracket on right of head/neck
      var brX = Math.max(noseX, neckX) + 54;
      parts.push('<line x1="' + brX + '" y1="' + noseY + '" x2="' + brX + '" y2="' + neckY + '" stroke="' + (metrics.lowHeadScore >= 0.58 ? '#f59e0b' : '#5eead4') + '" stroke-width="1.8"/>');
      parts.push('<line x1="' + (brX - 5) + '" y1="' + noseY + '" x2="' + (brX + 5) + '" y2="' + noseY + '" stroke="' + (metrics.lowHeadScore >= 0.58 ? '#f59e0b' : '#5eead4') + '" stroke-width="1.5"/>');
      parts.push('<line x1="' + (brX - 5) + '" y1="' + neckY + '" x2="' + (brX + 5) + '" y2="' + neckY + '" stroke="' + (metrics.lowHeadScore >= 0.58 ? '#f59e0b' : '#5eead4') + '" stroke-width="1.5"/>');
      parts.push('<text x="' + (brX + 10) + '" y="' + Math.round((noseY + neckY) / 2 + 4) + '" fill="' + (metrics.lowHeadScore >= 0.58 ? '#fbbf24' : '#99f6e4') + '" font-size="11" font-family="monospace">headRise ' + metrics.headRise.toFixed(3) + '</text>');

      // neckRise callout
      var nrX = lsX - 44;
      parts.push('<line x1="' + nrX + '" y1="' + neckY + '" x2="' + nrX + '" y2="' + shoulderMidY + '" stroke="' + (metrics.hunchScore >= 0.58 ? '#f59e0b' : '#7dd3fc') + '" stroke-width="1.8"/>');
      parts.push('<text x="' + (nrX - 8) + '" y="' + Math.round((neckY + shoulderMidY) / 2 + 4) + '" text-anchor="end" fill="' + (metrics.hunchScore >= 0.58 ? '#fbbf24' : '#bae6fd') + '" font-size="11" font-family="monospace">neckRise ' + metrics.neckRise.toFixed(3) + '</text>');

      // shoulderTilt callout
      var tiltColor = metrics.leanScore >= 0.55 ? '#fbbf24' : '#94a3b8';
      parts.push('<text x="' + shoulderMidX + '" y="' + (Math.max(lsY, rsY) + 34) + '" text-anchor="middle" fill="' + tiltColor + '" font-size="11" font-family="monospace">shoulderTilt Δy = ' + metrics.shoulderTilt.toFixed(3) + '</text>');

      if (posture.id === 'sedentary') {
        parts.push('<rect x="' + (noseX - 18) + '" y="' + (noseY - 18) + '" width="36" height="36" rx="6" fill="none" stroke="#f47452" stroke-width="1.6" stroke-dasharray="3 2"/>');
        parts.push('<text x="' + (noseX - 26) + '" y="' + (noseY + 4) + '" text-anchor="end" fill="#fca5a5" font-size="11" font-family="monospace">位移 1.2% &lt; 3.5%</text>');
      }
    }

    // Core 4 Keypoint Nodes
    var nodes = [
      { label: 'nose', x: noseX, y: noseY, dx: 0, dy: -12 },
      { label: 'neck', x: neckX, y: neckY, dx: 0, dy: 18 },
      { label: 'L.shoulder', x: lsX, y: lsY, dx: -12, dy: 20 },
      { label: 'R.shoulder', x: rsX, y: rsY, dx: 12, dy: 20 }
    ];

    for (var n = 0; n < nodes.length; n++) {
      var nd = nodes[n];
      parts.push('<circle cx="' + nd.x + '" cy="' + nd.y + '" r="' + (compact ? 7 : 9) + '" fill="' + accentColor + '" opacity="0.25"/>');
      parts.push('<circle cx="' + nd.x + '" cy="' + nd.y + '" r="' + (compact ? 4 : 5) + '" fill="#ffffff" stroke="' + accentColor + '" stroke-width="2.5"/>');
      if (!compact) {
        parts.push('<text x="' + (nd.x + nd.dx) + '" y="' + (nd.y + nd.dy) + '" text-anchor="middle" fill="#e2e8f0" font-size="10.5" font-weight="600" font-family="monospace">' + nd.label + '</text>');
      }
    }

    return parts.join('');
  }

  /* --------------------------------------------------------------------------
     UI Renderers
     -------------------------------------------------------------------------- */
  function renderStateSwitcher() {
    dom.stateSwitcher.innerHTML = '';
    POSTURE_STATES.forEach(function (item) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'state-pill-btn' + (item.id === state.currentPostureId ? ' active' : '');
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', item.id === state.currentPostureId ? 'true' : 'false');
      btn.setAttribute('data-severity', item.severity);
      btn.setAttribute('data-posture-id', item.id);

      var strong = document.createElement('strong');
      strong.textContent = item.shortName;
      var span = document.createElement('span');
      span.textContent = item.badge;
      btn.appendChild(strong);
      btn.appendChild(span);

      btn.addEventListener('click', function () {
        selectPostureState(item.id);
      });
      dom.stateSwitcher.appendChild(btn);
    });
  }

  function selectPostureState(postureId) {
    state.currentPostureId = postureId;
    var posture = getPostureState(postureId);
    state.sedentarySeconds = posture.sedentaryMinutes * 60;

    if (postureId === 'away' && state.triggerMode === 'personVisible' && state.monitoringEnabled) {
      state.appStatus = 'away';
      state.probeEndsAt = Date.now() + CONFIG.presenceProbeIntervalSec * 1000;
      state.awaySamplesInRound = CONFIG.absenceCancelSampleCount;
      showToast('已检测到连续 2 帧离席：自动取消本轮提醒并切入每 60 秒回席探测');
    } else if (state.appStatus === 'away' && postureId !== 'away' && state.monitoringEnabled) {
      state.appStatus = 'observing';
      state.probeEndsAt = null;
      state.awaySamplesInRound = 0;
      resetObservationWindow(false);
    }

    renderAll();
  }

  function renderVisionStage() {
    var posture = currentPosture();
    var metrics = DATA.computeVisionMetrics(posture.joints, { faceDetected: posture.faceDetected });
    var effectiveIssues = computeEffectiveIssues(posture);

    dom.visionSvg.innerHTML = createSvgSkeletonMarkup(posture, false);
    dom.vfFrameMeta.textContent = 'Luma ' + posture.brightness.toFixed(2) + ' · .upMirrored';

    if (posture.id === 'away') {
      if (state.triggerMode === 'personVisible') {
        dom.vfActiveIssuesText.textContent = '识别结论：连续 2 帧未见人像 → 自动取消本轮提醒，进入每 60 秒回席探测';
      } else {
        dom.vfActiveIssuesText.textContent = '识别结论：当前未见人像，但触发方式为「按时间触发」，窗口结束仍将提醒';
      }
      dom.simulateReturnBtn.hidden = false;
    } else if (effectiveIssues.length > 0) {
      dom.vfActiveIssuesText.textContent = '识别结论：命中「' + effectiveIssues.join('、') + '」（将写入提醒原因与文案 {issues}）';
      dom.simulateReturnBtn.hidden = true;
    } else {
      dom.vfActiveIssuesText.textContent = '识别结论：姿态良好（观察窗口结束且人在时仍会温和提醒起身活动）';
      dom.simulateReturnBtn.hidden = true;
    }

    // Telemetry readout
    dom.telemetryStateTitle.textContent = posture.name;
    dom.telemetrySeverityChip.textContent = posture.badge;
    dom.telemetrySeverityChip.setAttribute('data-severity', posture.severity);
    dom.telemetrySummary.textContent = posture.summary;
    dom.heuristicFormulaBox.textContent = posture.heuristicNote;

    // Bars
    updateMetricBar(dom.valLowHead, dom.barLowHead, metrics.lowHeadScore, CONFIG.thresholds.lowHeadScore, false);
    updateMetricBar(dom.valHunch, dom.barHunch, metrics.hunchScore, CONFIG.thresholds.hunchScore, false);
    updateMetricBar(dom.valLean, dom.barLean, metrics.leanScore, CONFIG.thresholds.leanScore, false);

    // Motion bar (lower than 3.5% triggers unchanged when person present)
    var motionPct = (posture.motionScore * 100).toFixed(1) + '%';
    dom.valMotion.innerHTML = motionPct + ' <small>/ 低于 3.5% 判僵坐</small>';
    var motionFillPct = Math.min(100, Math.round((posture.motionScore / 0.10) * 100));
    dom.barMotion.style.width = motionFillPct + '%';
    var isStiff = posture.id !== 'away' && posture.motionScore < CONFIG.thresholds.unchangedMotion;
    dom.barMotion.className = 'bar-fill ' + (isStiff ? 'alert' : 'good');

    // KPIs
    dom.kpiConfidence.textContent = Math.round(metrics.confidence * 100) + '%';
    var inSeat = posture.id === 'away' ? 0 : state.minPhotos;
    dom.kpiInSeat.textContent = inSeat + ' / ' + state.minPhotos;
    dom.kpiJoints.textContent = metrics.visibleCount + ' / 4';
    var sedMin = Math.floor(state.sedentarySeconds / 60);
    dom.kpiSedentary.textContent = sedMin + 'm / ' + CONFIG.longSittingThresholdMin + 'm';
  }

  function updateMetricBar(valEl, barEl, score, threshold, invert) {
    valEl.innerHTML = score.toFixed(2) + ' <small>/ 阈值 ' + threshold.toFixed(2) + '</small>';
    barEl.style.width = Math.round(score * 100) + '%';
    var triggered = invert ? score < threshold : score >= threshold;
    barEl.className = 'bar-fill' + (triggered ? ' alert' : '');
  }

  function renderTimeline() {
    var total = state.minPhotos;
    var displaySlots = Math.min(total, 12);
    var collected = Math.min(state.samplesCollected, total);
    var displayCollected = Math.round((collected / total) * displaySlots);
    var intervalSec = Math.max(3, Math.round((state.activeWindowMinutes * 60) / Math.max(1, total - 1)));

    dom.timelineNodes.innerHTML = '';

    // Prepend warmup dark-frame skipped node explicitly
    var warmupBtn = document.createElement('button');
    warmupBtn.type = 'button';
    warmupBtn.className = 'timeline-node warmup';
    warmupBtn.title = '摄像头刚启动时亮度 0.008 < 0.015，跳过纯黑预热帧（不计采样、不保存）';
    warmupBtn.innerHTML = '<span class="node-dot">黑帧</span><span class="node-label">预热跳过</span>';
    warmupBtn.addEventListener('click', function () {
      flashWarmupDarkFrame();
    });
    dom.timelineNodes.appendChild(warmupBtn);

    for (var i = 1; i <= displaySlots; i++) {
      var mappedIndex = displaySlots === total
        ? i
        : Math.max(1, Math.round((i / displaySlots) * total));
      var node = document.createElement('button');
      node.type = 'button';
      var isAwaySlot = state.currentPostureId === 'away' && i <= Math.min(2, displayCollected);
      var cls = 'timeline-node';
      if (isAwaySlot) {
        cls += ' away';
      } else if (i <= displayCollected) {
        cls += ' done';
      }
      node.className = cls;
      node.setAttribute('role', 'listitem');
      node.setAttribute('data-slot', String(i));
      node.title = '点击模拟第 ' + mappedIndex + ' 张采样快门';

      var minOffset = Math.round(((mappedIndex - 1) * intervalSec) / 60);
      node.innerHTML = '<span class="node-dot">#' + pad2(mappedIndex) + '</span><span class="node-label">+' + minOffset + 'm</span>';

      (function (slotIdx) {
        node.addEventListener('click', function () {
          triggerSingleShutterSample(slotIdx);
        });
      })(mappedIndex);

      dom.timelineNodes.appendChild(node);
    }

    var pct = Math.min(100, Math.round((collected / Math.max(1, total)) * 100));
    dom.timelineProgress.style.width = pct + '%';

    dom.timelineCounter.textContent = '已采样 ' + collected + ' / ' + total + ' 张 · 间隔约 ' + intervalSec + ' 秒';

    if (state.samplesCollected >= total) {
      dom.storageFlowPill.innerHTML = '已归档至 <code>images/' + formatFolderTimestamp(Date.now()) + '/</code>';
    } else {
      dom.storageFlowPill.innerHTML = '暂存 <code>images/.in-progress/' + state.inProgressUuid + '/</code>';
    }
  }

  function renderStatusOverview() {
    var now = Date.now();
    var badgeText = '观察中';
    var badgeState = 'observing';
    var primaryText = '观察中 · 分散采集至少 ' + state.minPhotos + ' 张';
    var menuState = '状态：观察中';
    var statusTitle = 'Posture';

    if (!state.monitoringEnabled) {
      badgeText = '已暂停';
      badgeState = 'paused';
      primaryText = state.pausedUntil
        ? '已暂停至 ' + formatMdHms(state.pausedUntil)
        : '已暂停（未安排下次采样）';
      menuState = state.pausedUntil ? '状态：暂停到 ' + formatMdHms(state.pausedUntil) : '状态：已暂停';
    } else if (state.appStatus === 'sampling') {
      badgeText = '采样中';
      badgeState = 'sampling';
      primaryText = '正在快门采样（' + state.samplesCollected + ' / ' + state.minPhotos + ' 张）';
      menuState = '状态：采样中';
      statusTitle = 'Checking';
    } else if (state.appStatus === 'away') {
      badgeText = '离席探测中';
      badgeState = 'away';
      primaryText = '等待你回到电脑前（每 60 秒探测 12 秒）';
      menuState = '状态：等待回席';
    } else if (state.appStatus === 'triggered') {
      badgeText = '提醒触发';
      badgeState = 'triggered';
      primaryText = '观察窗口结束 · 已触发强提醒';
      menuState = '状态：提醒触发';
    }

    dom.windowStatusBadge.setAttribute('data-state', badgeState);
    dom.windowStatusBadgeText.textContent = badgeText;
    dom.statusPrimaryText.textContent = primaryText;

    var windowDesc = state.obsMode === 'random'
      ? '随机 ' + state.minMinutes + '–' + state.maxMinutes + ' 分钟（本轮 ' + state.activeWindowMinutes + ' 分钟）'
      : '指定固定 ' + state.fixedMinutes + ' 分钟';
    dom.statusDetailSub.textContent = '窗口设置：' + windowDesc + ' · 至少 ' + state.minPhotos + ' 张';

    // Menubar status item
    dom.statusItemTitle.textContent = statusTitle;
    dom.statusItemDot.className = 'status-item-dot' + (badgeState !== 'observing' ? ' ' + badgeState : '');
    dom.menuStateLine.textContent = menuState;
    dom.toggleMonitorBtn.textContent = state.monitoringEnabled ? '暂停提醒' : '恢复提醒';
    dom.menuToggleText.textContent = state.monitoringEnabled ? '暂停提醒' : '恢复提醒';

    // Window end / next sample countdowns
    if (!state.monitoringEnabled) {
      dom.windowEndLabel.textContent = '观察结束时间';
      dom.windowEndValue.textContent = '暂停中';
      dom.windowEndSub.textContent = state.pausedUntil ? '将在 ' + formatMdHms(state.pausedUntil) + ' 自动恢复' : '点击「恢复提醒」重启窗口';
      dom.nextSampleCountdown.textContent = '--:--';
      dom.nextSampleAtSub.textContent = '下次拍照：未观察';
      dom.menuEndLine.textContent = '下次检查：暂停中';
      dom.menuPhotoLine.textContent = '下次拍照：未观察';
    } else if (state.appStatus === 'away') {
      var probeRem = Math.max(0, (state.probeEndsAt || (now + 60000)) - now);
      dom.windowEndLabel.textContent = '下次回席探测';
      dom.windowEndValue.textContent = formatMdHms(state.probeEndsAt || (now + 60000));
      dom.windowEndSub.textContent = '剩余 ' + formatCountdown(probeRem) + ' · 探测 12 秒 / 2 张';
      dom.nextSampleCountdown.textContent = formatCountdown(probeRem);
      dom.nextSampleAtSub.textContent = '回到座位后自动重启随机窗口';
      dom.menuEndLine.textContent = '回席探测：' + formatMdHms(state.probeEndsAt || (now + 60000));
      dom.menuPhotoLine.textContent = '下次拍照：等待回席探测';
    } else {
      var endRem = Math.max(0, state.windowEndsAt - now);
      var sampleRem = Math.max(0, state.nextSampleAt - now);
      dom.windowEndLabel.textContent = '观察结束时间';
      dom.windowEndValue.textContent = formatMdHms(state.windowEndsAt);
      dom.windowEndSub.textContent = '剩余 ' + formatCountdown(endRem);
      dom.nextSampleCountdown.textContent = formatCountdown(sampleRem);
      dom.nextSampleAtSub.textContent = '下次采样：' + formatMdHms(state.nextSampleAt);
      dom.menuEndLine.textContent = '观察结束：' + formatMdHms(state.windowEndsAt);
      dom.menuPhotoLine.textContent = '下次拍照：' + formatMdHms(state.nextSampleAt);
    }

    // Sedentary timer
    var sedMins = Math.floor(state.sedentarySeconds / 60);
    var sedSecs = state.sedentarySeconds % 60;
    dom.sedentaryTimerValue.textContent = sedMins + ' 分 ' + pad2(sedSecs) + ' 秒';
    if (sedMins >= CONFIG.longSittingThresholdMin) {
      dom.sedentaryStatusSub.textContent = '已超过 35 分钟久坐阈值 · 将附加「久坐」提醒';
    } else {
      dom.sedentaryStatusSub.textContent = '阈值 35 分钟 · 距久坐提醒还剩 ' + (CONFIG.longSittingThresholdMin - sedMins) + ' 分钟';
    }

    // Menubar clock
    var d = new Date(now);
    dom.menubarClock.textContent = pad2(d.getMonth() + 1) + '月' + pad2(d.getDate()) + '日 ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  function renderSettingsControls() {
    document.querySelectorAll('[data-obs-mode]').forEach(function (btn) {
      var active = btn.getAttribute('data-obs-mode') === state.obsMode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    dom.obsRandomRow.hidden = state.obsMode !== 'random';
    dom.obsFixedRow.hidden = state.obsMode !== 'fixed';

    document.querySelectorAll('[data-trigger-mode]').forEach(function (btn) {
      var active = btn.getAttribute('data-trigger-mode') === state.triggerMode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    dom.triggerModeHint.textContent = state.triggerMode === 'personVisible'
      ? '默认模式：观察窗口内连续 2 次未检测到人像即取消本轮提醒，进入每 60 秒回席探测。'
      : '按时间触发：观察窗口结束即强制提醒，不因识别不到人像或离席而取消。';

    document.querySelectorAll('[data-delivery-mode]').forEach(function (btn) {
      var active = btn.getAttribute('data-delivery-mode') === state.deliveryMode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    document.querySelectorAll('[data-sound-mode]').forEach(function (btn) {
      var active = btn.getAttribute('data-sound-mode') === state.soundMode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    // Retention presets
    dom.retentionChips.innerHTML = '';
    DATA.RETENTION_PRESETS.forEach(function (days) {
      var chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'preset-chip' + (state.retentionDays === days ? ' active' : '');
      chip.textContent = days + '天';
      chip.addEventListener('click', function () {
        state.retentionDays = days;
        dom.retentionDaysInput.value = String(days);
        renderSettingsControls();
        renderPrivacyAndDirTree();
        showToast('已更新历史图片滚动保留天数：' + days + ' 天');
      });
      dom.retentionChips.appendChild(chip);
    });

    // Audio status line
    if (state.soundMode === 'audio' && state.customAudio) {
      dom.audioStatusLine.textContent = '当前声音：播放自定义音频 · ' + state.customAudio.name + '（不随文案动态重生成）';
    } else if (state.soundMode === 'audio') {
      dom.audioStatusLine.textContent = '当前声音：自定义音频模式（未选择文件时将自动回退至朗读文案）';
    } else {
      dom.audioStatusLine.textContent = '当前声音：朗读文案（替换变量后交给本机 AVSpeechSynthesizer 实时朗读）';
    }
  }

  function renderSpeechPreview() {
    var snapshot = buildEvaluationSnapshot('定时检查');
    dom.renderedPromptPreview.textContent = renderPromptString(state.promptTemplate, snapshot);
    dom.previewVarMeta.textContent = '当前姿态：' + snapshot.posture.shortName;
    dom.undoPromptBtn.disabled = state.promptUndoStack.length === 0;
  }

  function renderPrivacyAndDirTree() {
    dom.privacyBoundaryText.textContent =
      '仅本机 Apple Vision · 不上传网络 · 不用云端模型 · ' + state.retentionDays + ' 天滚动清理';

    var lines = [
      CONFIG.storageRoot + '/',
      '├── records.json                     # 提醒历史索引（ISO-8601 时间戳 + 原因 + 观察详情）',
      '└── images/',
      '    ├── .in-progress/',
      '    │   └── ' + state.inProgressUuid + '/            # 观察中临时目录（采样拍完即写入）',
      '    │       ├── sample-01.jpg',
      '    │       └── ...'
    ];
    state.history.slice(0, 4).forEach(function (rec, idx) {
      var branch = idx === Math.min(state.history.length, 4) - 1 ? '└── ' : '├── ';
      lines.push('    ' + branch + rec.folderName + '/      # 窗口结束自动归档（保留 ' + state.retentionDays + ' 天）');
      lines.push('        ├── representative.jpg       # 最高置信度代表帧');
      lines.push('        └── sample-01.jpg .. sample-' + pad2(rec.sampleCount) + '.jpg');
    });
    dom.dirTreeContent.textContent = lines.join('\n');
  }

  function renderHistory() {
    dom.historyCount.textContent = '(' + state.history.length + ')';
    dom.historyList.innerHTML = '';

    if (state.history.length === 0) {
      var empty = document.createElement('div');
      empty.className = 'history-empty';
      empty.textContent = '还没有提醒记录。点击上方「模拟快进一轮采样」或「立即触发提醒」即可生成本地历史。';
      dom.historyList.appendChild(empty);
      renderPrivacyAndDirTree();
      return;
    }

    state.history.forEach(function (rec) {
      var card = document.createElement('article');
      card.className = 'history-item';

      var thumb = document.createElement('div');
      thumb.className = 'history-thumb';
      var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 560 350');
      svg.setAttribute('aria-hidden', 'true');
      svg.innerHTML = createSvgSkeletonMarkup(getPostureState(rec.stateId), true);
      thumb.appendChild(svg);

      var thumbLabel = document.createElement('span');
      thumbLabel.className = 'history-thumb-label';
      thumbLabel.textContent = 'representative.jpg';
      thumb.appendChild(thumbLabel);

      var body = document.createElement('div');
      var top = document.createElement('div');
      top.className = 'history-meta-top';

      var reasonTitle = document.createElement('span');
      reasonTitle.className = 'history-reason-title';
      reasonTitle.textContent = '提醒原因：' + (rec.issues && rec.issues.length ? rec.issues.join('、') : '定时活动提醒');

      var timeEl = document.createElement('span');
      timeEl.className = 'history-time';
      timeEl.textContent = rec.createdAt;

      top.appendChild(reasonTitle);
      top.appendChild(timeEl);

      var triggerLine = document.createElement('p');
      triggerLine.className = 'history-sub';
      triggerLine.textContent = '触发方式：' + rec.reason + ' · 观察详情：' + rec.detail;

      var folderPill = document.createElement('span');
      folderPill.className = 'history-folder-pill';
      folderPill.textContent = 'images/' + rec.folderName + '/';

      body.appendChild(top);
      body.appendChild(triggerLine);
      body.appendChild(folderPill);

      card.appendChild(thumb);
      card.appendChild(body);
      dom.historyList.appendChild(card);
    });

    renderPrivacyAndDirTree();
  }

  function renderAll() {
    renderStateSwitcher();
    renderStatusOverview();
    renderTimeline();
    renderVisionStage();
    renderSettingsControls();
    renderSpeechPreview();
    renderHistory();
  }

  /* --------------------------------------------------------------------------
     Camera Shutter Simulation, Warmup Frame Skip & Fast-Forward Cycle
     -------------------------------------------------------------------------- */
  function setCameraHardwareActive(active, label) {
    dom.menubarCamLed.classList.toggle('active', active);
    dom.menubarCamText.textContent = active ? (label || '采样快门开启') : '摄像头休眠';
    dom.vfCamBadge.classList.toggle('live', active);
    dom.vfCamText.textContent = active
      ? '● AVCaptureSession 短时开启 · 拍完即关'
      : 'AVCaptureSession 待机 · 预览当前姿态样本';
  }

  function flashShutterEffect() {
    dom.shutterFlash.classList.remove('flash');
    void dom.shutterFlash.offsetWidth;
    dom.shutterFlash.classList.add('flash');
    setTimeout(function () {
      dom.shutterFlash.classList.remove('flash');
    }, 160);
  }

  function flashWarmupDarkFrame() {
    setCameraHardwareActive(true, '跳过纯黑预热帧');
    dom.warmupOverlay.hidden = false;
    setTimeout(function () {
      dom.warmupOverlay.hidden = true;
      setCameraHardwareActive(false);
    }, 680);
  }

  function triggerSingleShutterSample(slotNumber) {
    if (!state.monitoringEnabled) {
      showToast('当前已暂停提醒，请先点击「恢复提醒」');
      return;
    }
    var target = typeof slotNumber === 'number' ? slotNumber : Math.min(state.minPhotos, state.samplesCollected + 1);
    state.appStatus = 'sampling';
    setCameraHardwareActive(true, '采样 #' + pad2(target) + ' 写入 .in-progress');
    flashShutterEffect();
    state.samplesCollected = Math.max(state.samplesCollected, target);
    renderStatusOverview();
    renderTimeline();

    var activeNode = dom.timelineNodes.querySelector('[data-slot="' + Math.min(target, 12) + '"]');
    if (activeNode) activeNode.classList.add('active-pulse');

    setTimeout(function () {
      setCameraHardwareActive(false);
      if (activeNode) activeNode.classList.remove('active-pulse');
      if (state.currentPostureId === 'away' && state.triggerMode === 'personVisible' && state.samplesCollected >= CONFIG.absenceCancelSampleCount) {
        state.appStatus = 'away';
        state.probeEndsAt = Date.now() + CONFIG.presenceProbeIntervalSec * 1000;
        showToast('连续 2 帧离席：本轮采样已自动取消并切入回席探测');
      } else if (state.samplesCollected >= state.minPhotos) {
        state.appStatus = 'observing';
        triggerReminder('定时检查');
      } else {
        state.appStatus = 'observing';
      }
      renderStatusOverview();
      renderTimeline();
    }, 460);
  }

  function stopFastForward() {
    if (state.fastForwardTimer) {
      clearTimeout(state.fastForwardTimer);
      state.fastForwardTimer = null;
    }
    state.fastForwarding = false;
    dom.fastForwardBtn.disabled = false;
    dom.fastForwardBtn.innerHTML = '<span aria-hidden="true">⏩</span> 模拟快进一轮采样';
    setCameraHardwareActive(false);
    dom.warmupOverlay.hidden = true;
  }

  function runFastForwardCycle() {
    if (state.fastForwarding) return;
    if (!state.monitoringEnabled) {
      state.monitoringEnabled = true;
      state.pausedUntil = null;
    }

    state.fastForwarding = true;
    state.appStatus = 'sampling';
    state.samplesCollected = 0;
    state.inProgressUuid = randomUuid8();
    dom.fastForwardBtn.disabled = true;
    dom.fastForwardBtn.innerHTML = '<span aria-hidden="true">⏳</span> 快进采样中…';

    var total = state.minPhotos;
    var visualSteps = Math.min(total, 10);
    var isAwayCancel = state.currentPostureId === 'away' && state.triggerMode === 'personVisible';

    // Step 0: Warmup dark frame skipped
    setCameraHardwareActive(true, '预热黑帧过滤中');
    dom.warmupOverlay.hidden = false;
    renderStatusOverview();
    renderTimeline();

    var step = 0;
    function nextPulse() {
      dom.warmupOverlay.hidden = true;
      step += 1;

      var mappedCollected = Math.round((step / visualSteps) * total);
      state.samplesCollected = isAwayCancel ? Math.min(step, CONFIG.absenceCancelSampleCount) : mappedCollected;

      setCameraHardwareActive(true, '拍照 #' + pad2(state.samplesCollected) + '（拍完即关）');
      flashShutterEffect();
      renderStatusOverview();
      renderTimeline();

      var node = dom.timelineNodes.querySelector('[data-slot="' + Math.min(step, 12) + '"]');
      if (node) node.classList.add('active-pulse');

      state.fastForwardTimer = setTimeout(function () {
        setCameraHardwareActive(false);
        if (node) node.classList.remove('active-pulse');

        if (isAwayCancel && step >= CONFIG.absenceCancelSampleCount) {
          stopFastForward();
          state.appStatus = 'away';
          state.probeEndsAt = Date.now() + CONFIG.presenceProbeIntervalSec * 1000;
          renderStatusOverview();
          renderTimeline();
          showToast('观察窗口内连续 2 帧检测到离席：已自动取消本轮提醒，进入每 60 秒回席探测');
          return;
        }

        if (step >= visualSteps) {
          state.samplesCollected = total;
          stopFastForward();
          renderTimeline();
          triggerReminder('定时检查');
          return;
        }

        state.fastForwardTimer = setTimeout(nextPulse, 170);
      }, 200);
    }

    state.fastForwardTimer = setTimeout(nextPulse, 520);
  }

  /* --------------------------------------------------------------------------
     Speech Synthesis (Real Browser zh-CN TTS) & Custom Audio Playback
     -------------------------------------------------------------------------- */
  function setSpeakingUI(isSpeaking) {
    dom.speakingIndicator.hidden = !isSpeaking;
    dom.stopSpeakBtn.hidden = !isSpeaking;
  }

  function stopAllAudio() {
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {}
    }
    if (state.localAudioEl) {
      try {
        state.localAudioEl.pause();
        state.localAudioEl.currentTime = 0;
      } catch (e) {}
    }
    setSpeakingUI(false);
  }

  function playGentleChime(freqs) {
    try {
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      if (!state.audioCtx) state.audioCtx = new AudioCtx();
      var ctx = state.audioCtx;
      if (ctx.state === 'suspended') ctx.resume();

      var now = ctx.currentTime;
      var notes = freqs && freqs.length ? freqs : [523.25, 659.25, 783.99];
      notes.forEach(function (freq, idx) {
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.16);
        gain.gain.setValueAtTime(0.001, now + idx * 0.16);
        gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.16 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.16 + 0.42);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.16);
        osc.stop(now + idx * 0.16 + 0.44);
      });
      setSpeakingUI(true);
      setTimeout(function () { setSpeakingUI(false); }, 950);
      return true;
    } catch (e) {
      return false;
    }
  }

  function speakTextZh(text) {
    stopAllAudio();
    if (!('speechSynthesis' in window)) {
      playGentleChime([523.25, 659.25, 783.99]);
      showToast('当前浏览器不支持 speechSynthesis，已播放提示音');
      return;
    }

    try {
      var utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'zh-CN';
      utter.rate = 0.96;
      utter.pitch = 1.0;

      var voices = window.speechSynthesis.getVoices() || [];
      var zhVoice = voices.find(function (v) { return /zh[-_]CN/i.test(v.lang); })
        || voices.find(function (v) { return /^zh/i.test(v.lang); });
      if (zhVoice) utter.voice = zhVoice;

      utter.onstart = function () { setSpeakingUI(true); };
      utter.onend = function () { setSpeakingUI(false); };
      utter.onerror = function () { setSpeakingUI(false); };

      setSpeakingUI(true);
      window.speechSynthesis.speak(utter);
    } catch (e) {
      setSpeakingUI(false);
    }
  }

  function playReminderSound(renderedText) {
    stopAllAudio();
    if (state.soundMode === 'audio' && state.customAudio) {
      if (state.customAudio.objectUrl) {
        state.localAudioEl = new Audio(state.customAudio.objectUrl);
        setSpeakingUI(true);
        state.localAudioEl.onended = function () { setSpeakingUI(false); };
        state.localAudioEl.play().catch(function () {
          setSpeakingUI(false);
          speakTextZh(renderedText);
        });
        return;
      }
      playGentleChime(state.customAudio.freq);
      showToast('已播放自定义音频：' + state.customAudio.name);
      return;
    }
    speakTextZh(renderedText);
  }

  function clearCustomAudioForPromptChange() {
    var hadCustom = state.soundMode === 'audio' || state.customAudio !== null;
    if (state.customAudio && state.customAudio.objectUrl) {
      try { URL.revokeObjectURL(state.customAudio.objectUrl); } catch (e) {}
    }
    state.customAudio = null;
    state.soundMode = 'speech';
    stopAllAudio();
    renderSettingsControls();

    if (hadCustom) {
      dom.autoResetNotice.textContent = '已自动清除自定义音频并切回「朗读文案」：下次提醒将实时朗读新文案。';
      dom.autoResetNotice.classList.add('flash');
      setTimeout(function () {
        dom.autoResetNotice.classList.remove('flash');
      }, 2600);
    }
  }

  /* --------------------------------------------------------------------------
     Reminder Trigger & macOS Critical Alert Modal
     -------------------------------------------------------------------------- */
  function triggerReminder(reason) {
    var snapshot = buildEvaluationSnapshot(reason || '定时检查');

    // If personVisible mode and currently away, respect authentic auto-cancel rule
    if (state.triggerMode === 'personVisible' && snapshot.posture.id === 'away') {
      state.appStatus = 'away';
      state.probeEndsAt = Date.now() + CONFIG.presenceProbeIntervalSec * 1000;
      renderStatusOverview();
      showToast('当前处于「离席」且触发方式为「仅观察到人像时触发」：本轮提醒已自动取消');
      return;
    }

    var now = Date.now();
    var folderName = formatFolderTimestamp(now);
    var record = {
      id: 'rec-' + now,
      createdAt: formatYmdHms(now),
      issues: snapshot.issues,
      reason: snapshot.reason,
      stateId: snapshot.posture.id,
      minutes: snapshot.minutes,
      sampleCount: snapshot.sampleCount,
      bodyCount: snapshot.bodyCount,
      presentCount: snapshot.presentCount,
      motionScore: snapshot.motionScore,
      confidence: snapshot.confidence,
      detail: snapshot.detail,
      folderName: folderName
    };

    state.history.unshift(record);
    state.appStatus = 'triggered';
    renderHistory();
    renderStatusOverview();

    var renderedText = renderPromptString(state.promptTemplate, snapshot);
    state.lastAlertText = renderedText;

    var usesSound = state.deliveryMode === 'speechAndPopup' || state.deliveryMode === 'speechOnly';
    var usesPopup = state.deliveryMode === 'speechAndPopup' || state.deliveryMode === 'popupOnly';

    if (usesSound) {
      playReminderSound(renderedText);
    }

    if (!usesPopup) {
      showToast('【仅语音提醒】已朗读并写入本地历史（images/' + folderName + '/）');
      setTimeout(function () {
        if (state.monitoringEnabled && state.appStatus === 'triggered') {
          resetObservationWindow(false);
        }
      }, 1500);
      return;
    }

    // Populate authentic NSAlert critical dialog
    var titleText = snapshot.issueText ? '该活动一下了：' + snapshot.issueText : '该活动一下了';
    var leadText = snapshot.issueText
      ? '观察窗口内检测到 ' + snapshot.issueText + '。建议离开座位，放松肩颈和腰背 3–5 分钟。'
      : '观察窗口结束。站起来走动、放松肩颈和腰背 3–5 分钟。';

    dom.alertTitle.textContent = titleText;
    dom.alertLead.textContent = leadText;
    dom.alertRenderedCopy.textContent = renderedText;
    dom.alertObservationDetail.textContent = snapshot.detail;
    dom.alertTriggerReason.textContent = '触发原因：' + snapshot.reason + ' · 归档目录：images/' + folderName + '/';
    dom.alertOverlay.hidden = false;
  }

  function closeAlertModal() {
    dom.alertOverlay.hidden = true;
    stopAllAudio();
  }

  /* --------------------------------------------------------------------------
     Window Lifecycle Operations
     -------------------------------------------------------------------------- */
  function pickWindowMinutes() {
    if (state.obsMode === 'fixed') return state.fixedMinutes;
    var min = Math.min(state.minMinutes, state.maxMinutes);
    var max = Math.max(state.minMinutes, state.maxMinutes);
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function resetObservationWindow(announce) {
    stopFastForward();
    var mins = pickWindowMinutes();
    var now = Date.now();
    state.activeWindowMinutes = mins;
    state.windowStartedAt = now;
    state.windowEndsAt = now + mins * 60 * 1000;
    var intervalSec = Math.max(3, Math.round((mins * 60) / Math.max(1, state.minPhotos - 1)));
    state.nextSampleAt = now + intervalSec * 1000;
    state.samplesCollected = 0;
    state.inProgressUuid = randomUuid8();
    state.appStatus = state.monitoringEnabled ? 'observing' : 'paused';
    renderAll();
    if (announce) {
      showToast('已按新设置重启观察窗口：本轮 ' + mins + ' 分钟，至少采集 ' + state.minPhotos + ' 张');
    }
  }

  function toggleMonitoring() {
    stopFastForward();
    if (state.monitoringEnabled) {
      state.monitoringEnabled = false;
      state.pausedUntil = null;
      state.appStatus = 'paused';
      showToast('已暂停姿态观察与久坐提醒');
    } else {
      state.monitoringEnabled = true;
      state.pausedUntil = null;
      resetObservationWindow(false);
      showToast('已恢复姿态观察，重新开启随机观察窗口');
    }
    renderStatusOverview();
  }

  function pauseForMinutes(mins) {
    stopFastForward();
    state.monitoringEnabled = false;
    state.pausedUntil = Date.now() + mins * 60 * 1000;
    state.appStatus = 'paused';
    renderStatusOverview();
    showToast('已暂停提醒 ' + mins + ' 分钟（至 ' + formatMdHms(state.pausedUntil) + '）');
  }

  function markActiveNow(withVoice) {
    state.sedentarySeconds = 0;
    if (state.currentPostureId === 'sedentary') {
      state.currentPostureId = 'normal';
    }
    state.monitoringEnabled = true;
    state.pausedUntil = null;
    resetObservationWindow(false);
    if (withVoice) {
      speakTextZh('已记录。稍后我会继续提醒你活动。');
    }
    showToast('已标记为已活动：久坐计时已归零并重启下一轮观察');
  }

  /* --------------------------------------------------------------------------
     Event Wiring
     -------------------------------------------------------------------------- */
  function bindEvents() {
    // Theme toggle
    dom.themeToggleBtn.addEventListener('click', function () {
      applyTheme(state.theme === 'dark' ? 'light' : 'dark');
    });

    // Menubar dropdown
    dom.statusItemBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = dom.statusMenuDropdown.hidden;
      dom.statusMenuDropdown.hidden = !open;
      dom.statusItemBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('click', function (e) {
      if (!dom.statusMenuDropdown.hidden && !dom.statusMenuDropdown.contains(e.target) && e.target !== dom.statusItemBtn) {
        dom.statusMenuDropdown.hidden = true;
        dom.statusItemBtn.setAttribute('aria-expanded', 'false');
      }
    });

    dom.menuCheckNow.addEventListener('click', function () {
      dom.statusMenuDropdown.hidden = true;
      triggerReminder('手动检查');
    });
    dom.menuToggleMonitor.addEventListener('click', function () {
      dom.statusMenuDropdown.hidden = true;
      toggleMonitoring();
    });
    dom.menuPauseHour.addEventListener('click', function () {
      dom.statusMenuDropdown.hidden = true;
      pauseForMinutes(CONFIG.shortPauseMinutes);
    });
    dom.menuMarkActive.addEventListener('click', function () {
      dom.statusMenuDropdown.hidden = true;
      markActiveNow(true);
    });

    // Primary window actions
    dom.fastForwardBtn.addEventListener('click', runFastForwardCycle);
    dom.triggerNowBtn.addEventListener('click', function () {
      triggerReminder('手动检查');
    });
    dom.singleSampleBtn.addEventListener('click', function () {
      triggerSingleShutterSample();
    });
    dom.toggleMonitorBtn.addEventListener('click', toggleMonitoring);
    dom.pauseOneHourBtn.addEventListener('click', function () {
      pauseForMinutes(CONFIG.shortPauseMinutes);
    });
    dom.markActiveBtn.addEventListener('click', function () {
      markActiveNow(true);
    });
    dom.simulateReturnBtn.addEventListener('click', function () {
      selectPostureState('normal');
      showToast('回席探测检测到人像：已重新开始随机观察窗口');
    });

    // Observation mode switches
    document.querySelectorAll('[data-obs-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.obsMode = btn.getAttribute('data-obs-mode');
        renderSettingsControls();
      });
    });

    dom.saveObsBtn.addEventListener('click', function () {
      var minM = Math.max(1, Math.min(1440, parseInt(dom.minMinutesInput.value, 10) || 25));
      var maxM = Math.max(minM, Math.min(1440, parseInt(dom.maxMinutesInput.value, 10) || 45));
      var fixedM = Math.max(1, Math.min(1440, parseInt(dom.fixedMinutesInput.value, 10) || 30));
      var minP = Math.max(1, Math.min(240, parseInt(dom.minPhotosInput.value, 10) || 10));

      state.minMinutes = minM;
      state.maxMinutes = maxM;
      state.fixedMinutes = fixedM;
      state.minPhotos = minP;

      dom.minMinutesInput.value = String(minM);
      dom.maxMinutesInput.value = String(maxM);
      dom.fixedMinutesInput.value = String(fixedM);
      dom.minPhotosInput.value = String(minP);

      resetObservationWindow(true);
    });

    // Trigger & delivery mode switches
    document.querySelectorAll('[data-trigger-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.triggerMode = btn.getAttribute('data-trigger-mode');
        if (state.currentPostureId === 'away') {
          if (state.triggerMode === 'timeElapsed') {
            state.appStatus = 'observing';
            showToast('已切换为「按时间触发」：即使离席，窗口结束仍会触发提醒');
          } else {
            state.appStatus = 'away';
            state.probeEndsAt = Date.now() + CONFIG.presenceProbeIntervalSec * 1000;
            showToast('已切换为「仅观察到人像时触发」：当前离席将自动取消并探测回席');
          }
        }
        renderAll();
      });
    });

    document.querySelectorAll('[data-delivery-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.deliveryMode = btn.getAttribute('data-delivery-mode');
        renderSettingsControls();
      });
    });

    // Retention days custom save
    dom.saveRetentionBtn.addEventListener('click', function () {
      var days = Math.max(1, Math.min(3650, parseInt(dom.retentionDaysInput.value, 10) || 7));
      state.retentionDays = days;
      dom.retentionDaysInput.value = String(days);
      renderSettingsControls();
      renderPrivacyAndDirTree();
      showToast('历史图片保留天数已保存为 ' + days + ' 天');
    });

    // Sound mode & custom audio
    document.querySelectorAll('[data-sound-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.soundMode = btn.getAttribute('data-sound-mode');
        if (state.soundMode === 'audio' && !state.customAudio) {
          state.customAudio = DATA.CUSTOM_AUDIO_SAMPLES[0];
        }
        renderSettingsControls();
      });
    });

    var sampleAudioIdx = 0;
    dom.chooseSampleAudioBtn.addEventListener('click', function () {
      sampleAudioIdx = (sampleAudioIdx + 1) % DATA.CUSTOM_AUDIO_SAMPLES.length;
      state.customAudio = DATA.CUSTOM_AUDIO_SAMPLES[sampleAudioIdx];
      state.soundMode = 'audio';
      renderSettingsControls();
      showToast('已选择自定义音频：' + state.customAudio.name);
    });

    dom.localAudioInput.addEventListener('change', function () {
      var file = dom.localAudioInput.files && dom.localAudioInput.files[0];
      if (!file) return;
      if (state.customAudio && state.customAudio.objectUrl) {
        try { URL.revokeObjectURL(state.customAudio.objectUrl); } catch (e) {}
      }
      state.customAudio = {
        name: file.name,
        path: file.name,
        objectUrl: URL.createObjectURL(file)
      };
      state.soundMode = 'audio';
      renderSettingsControls();
      showToast('已载入本地音频：' + file.name);
    });

    // Template variable chips
    dom.varChips.innerHTML = '';
    DATA.TEMPLATE_VARS.forEach(function (v) {
      var chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'var-chip';
      chip.textContent = v.token;
      chip.title = '插入变量：' + v.label;
      chip.addEventListener('click', function () {
        pushPromptUndo(state.promptTemplate);
        var el = dom.promptTemplateInput;
        var start = el.selectionStart || el.value.length;
        var end = el.selectionEnd || el.value.length;
        var nextVal = el.value.slice(0, start) + v.token + el.value.slice(end);
        el.value = nextVal;
        state.promptTemplate = nextVal;
        clearCustomAudioForPromptChange();
        renderSpeechPreview();
        el.focus();
        el.setSelectionRange(start + v.token.length, start + v.token.length);
      });
      dom.varChips.appendChild(chip);
    });

    // Template textarea editing + Undo + Reset + Save + Speak
    dom.promptTemplateInput.value = state.promptTemplate;
    dom.promptTemplateInput.addEventListener('input', function () {
      pushPromptUndo(state.promptTemplate);
      state.promptTemplate = dom.promptTemplateInput.value;
      clearCustomAudioForPromptChange();
      renderSpeechPreview();
    });

    dom.undoPromptBtn.addEventListener('click', function () {
      if (state.promptUndoStack.length === 0) return;
      state.promptTemplate = state.promptUndoStack.pop();
      dom.promptTemplateInput.value = state.promptTemplate;
      clearCustomAudioForPromptChange();
      renderSpeechPreview();
      showToast('已撤销上一步文案修改');
    });

    dom.resetPromptBtn.addEventListener('click', function () {
      pushPromptUndo(state.promptTemplate);
      state.promptTemplate = DATA.DEFAULT_PROMPT_TEMPLATE;
      dom.promptTemplateInput.value = state.promptTemplate;
      clearCustomAudioForPromptChange();
      renderSpeechPreview();
      showToast('已恢复默认文案并切回「朗读文案」');
    });

    dom.savePromptBtn.addEventListener('click', function () {
      var trimmed = dom.promptTemplateInput.value.trim();
      state.promptTemplate = trimmed ? dom.promptTemplateInput.value : DATA.DEFAULT_PROMPT_TEMPLATE;
      dom.promptTemplateInput.value = state.promptTemplate;
      clearCustomAudioForPromptChange();
      renderSpeechPreview();
      showToast('提醒文案已保存');
    });

    dom.speakPreviewBtn.addEventListener('click', function () {
      var snapshot = buildEvaluationSnapshot('测试提醒');
      var rendered = renderPromptString(state.promptTemplate, snapshot);
      playReminderSound(rendered);
    });

    dom.stopSpeakBtn.addEventListener('click', stopAllAudio);

    // Directory tree & Clear history
    dom.toggleDirTreeBtn.addEventListener('click', function () {
      dom.dirTreeDrawer.hidden = !dom.dirTreeDrawer.hidden;
      dom.toggleDirTreeBtn.textContent = dom.dirTreeDrawer.hidden ? '查看本地目录结构' : '收起目录结构';
    });

    dom.clearHistoryBtn.addEventListener('click', function () {
      if (state.history.length === 0) {
        showToast('本地提醒历史已为空');
        return;
      }
      state.history = [];
      renderHistory();
      showToast('已清空本地提醒历史与截图记录');
    });

    // Alert Modal actions (exact 3 buttons from main.swift)
    dom.alertReplayBtn.addEventListener('click', function () {
      if (state.lastAlertText) playReminderSound(state.lastAlertText);
    });

    dom.alertStartBreakBtn.addEventListener('click', function () {
      closeAlertModal();
      markActiveNow(false);
    });

    dom.alertSnoozeBtn.addEventListener('click', function () {
      closeAlertModal();
      var now = Date.now();
      state.monitoringEnabled = true;
      state.pausedUntil = null;
      state.appStatus = 'observing';
      state.activeWindowMinutes = CONFIG.snoozeMinutes;
      state.windowStartedAt = now;
      state.windowEndsAt = now + CONFIG.snoozeMinutes * 60 * 1000;
      state.nextSampleAt = now + 30 * 1000;
      state.samplesCollected = 0;
      renderAll();
      showToast('已推迟 5 分钟后再次提醒');
    });

    dom.alertPauseHourBtn.addEventListener('click', function () {
      closeAlertModal();
      pauseForMinutes(CONFIG.shortPauseMinutes);
    });

    dom.alertOverlay.addEventListener('click', function (e) {
      if (e.target === dom.alertOverlay) {
        closeAlertModal();
        if (state.monitoringEnabled) {
          state.appStatus = 'observing';
          renderStatusOverview();
        }
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !dom.alertOverlay.hidden) {
        closeAlertModal();
        if (state.monitoringEnabled) {
          state.appStatus = 'observing';
          renderStatusOverview();
        }
      }
    });
  }

  function pushPromptUndo(prevText) {
    if (state.promptUndoStack[state.promptUndoStack.length - 1] !== prevText) {
      state.promptUndoStack.push(prevText);
      if (state.promptUndoStack.length > 30) state.promptUndoStack.shift();
    }
  }

  /* --------------------------------------------------------------------------
     1-Second Live Ticker
     -------------------------------------------------------------------------- */
  function startTicker() {
    setInterval(function () {
      var now = Date.now();
      if (state.monitoringEnabled && state.currentPostureId !== 'away') {
        state.sedentarySeconds += 1;
      }
      if (!state.monitoringEnabled && state.pausedUntil && now >= state.pausedUntil) {
        state.monitoringEnabled = true;
        state.pausedUntil = null;
        resetObservationWindow(false);
      }
      if (state.monitoringEnabled && state.appStatus === 'away' && state.probeEndsAt && now >= state.probeEndsAt) {
        state.probeEndsAt = now + CONFIG.presenceProbeIntervalSec * 1000;
      }
      if (state.monitoringEnabled && state.appStatus === 'observing' && now >= state.nextSampleAt) {
        var intervalSec = Math.max(3, Math.round((state.activeWindowMinutes * 60) / Math.max(1, state.minPhotos - 1)));
        state.nextSampleAt = now + intervalSec * 1000;
      }
      renderStatusOverview();
      dom.kpiSedentary.textContent = Math.floor(state.sedentarySeconds / 60) + 'm / ' + CONFIG.longSittingThresholdMin + 'm';
    }, 1000);
  }

  /* --------------------------------------------------------------------------
     Init
     -------------------------------------------------------------------------- */
  function init() {
    applyTheme(state.theme);
    bindEvents();
    renderAll();
    startTicker();
  }

  init();
})();
