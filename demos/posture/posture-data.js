(function (global) {
  'use strict';

  var CONFIG = {
    defaultMinMinutes: 25,
    defaultMaxMinutes: 45,
    defaultFixedMinutes: 30,
    defaultMinPhotos: 10,
    defaultRetentionDays: 7,
    longSittingThresholdMin: 35,
    minimumUsableFrameBrightness: 0.015,
    presenceProbeIntervalSec: 60,
    presenceProbeDurationSec: 12,
    presenceProbeMinPhotos: 2,
    absenceCancelSampleCount: 2,
    snoozeMinutes: 5,
    shortPauseMinutes: 60,
    thresholds: {
      lowHeadScore: 0.58,
      hunchScore: 0.58,
      leanScore: 0.55,
      issueProportion: 0.45,
      unchangedMotion: 0.035,
      minJointConfidence: 0.35
    },
    storageRoot: '~/Library/Application Support/PostureBreakReminder',
    repoUrl: 'https://github.com/sxComLee/posture-break-reminder'
  };

  var DEFAULT_PROMPT_TEMPLATE = [
    '检测到：{issues}。',
    '触发方式：{reason}。',
    '本轮观察约 {minutes} 分钟，采样 {sampleCount} 张，姿态变化 {motionScore}。',
    '观察详情：{detail}',
    '现在站起来活动 3 分钟，放松肩颈和腰背。'
  ].join('\n');

  var TEMPLATE_VARS = [
    { token: '{issues}', label: '识别到的问题' },
    { token: '{minutes}', label: '本轮观察分钟数' },
    { token: '{sampleCount}', label: '本轮采样张数' },
    { token: '{motionScore}', label: '姿态变化幅度' },
    { token: '{detail}', label: '观察详情' },
    { token: '{reason}', label: '触发方式' }
  ];

  var RETENTION_PRESETS = [3, 7, 14, 30, 60, 90];

  var CUSTOM_AUDIO_SAMPLES = [
    { name: '起身活动提醒_自录.m4a', path: '~/Music/PostureAlerts/起身活动提醒_自录.m4a', freq: [523.25, 659.25, 783.99] },
    { name: '木鱼轻敲_温和提醒.wav', path: '~/Music/PostureAlerts/木鱼轻敲_温和提醒.wav', freq: [392.0, 493.88, 587.33] },
    { name: '工位拉伸提示音.caf', path: '~/Music/PostureAlerts/工位拉伸提示音.caf', freq: [440.0, 554.37, 659.25] }
  ];

  function clamp01(value) {
    return Math.min(1, Math.max(0, value));
  }

  /**
   * Exact Apple Vision 2D posture heuristics mirrored from Sources/main.swift:
   * - lowHeadScore = clamp((0.16 - (nose.y - neck.y)) / 0.16)
   * - hunchScore   = clamp((0.075 - (neck.y - shoulderMidY)) / 0.075)
   * - leanScore    = clamp((abs(leftShoulder.y - rightShoulder.y) - 0.055) / 0.11)
   * Note: Vision normalized coordinates have origin at bottom-left (y increases upward).
   */
  function computeVisionMetrics(joints, options) {
    if (!joints || !joints.present) {
      return {
        personPresent: false,
        bodyDetected: false,
        faceDetected: false,
        visibleCount: 0,
        headRise: 0,
        neckRise: 0,
        shoulderTilt: 0,
        lowHeadScore: 0,
        hunchScore: 0,
        leanScore: 0,
        confidence: 0
      };
    }

    var nose = joints.nose;
    var neck = joints.neck;
    var ls = joints.leftShoulder;
    var rs = joints.rightShoulder;
    var visibleCount = [nose, neck, ls, rs].filter(Boolean).length;
    var bodyDetected = visibleCount >= 2;
    var faceDetected = options && typeof options.faceDetected === 'boolean' ? options.faceDetected : true;

    var headRise = nose && neck ? nose.y - neck.y : 0;
    var lowHeadScore = nose && neck
      ? clamp01((0.16 - headRise) / 0.16)
      : (bodyDetected && !faceDetected ? 0.55 : 0);

    var shoulderMidY = ls && rs ? (ls.y + rs.y) / 2 : 0;
    var neckRise = neck && ls && rs ? neck.y - shoulderMidY : 0;
    var hunchScore = neck && ls && rs ? clamp01((0.075 - neckRise) / 0.075) : 0;

    var shoulderTilt = ls && rs ? Math.abs(ls.y - rs.y) : 0;
    var leanScore = ls && rs ? clamp01((shoulderTilt - 0.055) / 0.11) : 0;

    var confidence = visibleCount === 0 ? 0.2 : Math.min(1.0, 0.45 + visibleCount * 0.12);

    return {
      personPresent: bodyDetected || faceDetected,
      bodyDetected: bodyDetected,
      faceDetected: faceDetected,
      visibleCount: visibleCount,
      headRise: headRise,
      neckRise: neckRise,
      shoulderTilt: shoulderTilt,
      lowHeadScore: lowHeadScore,
      hunchScore: hunchScore,
      leanScore: leanScore,
      confidence: confidence
    };
  }

  /**
   * 6 Interactive Posture States matching real heuristics in Sources/main.swift.
   * Vision coords: x in [0, 1] left->right, y in [0, 1] bottom->top.
   */
  var POSTURE_STATES = [
    {
      id: 'normal',
      name: '正常坐姿',
      shortName: '正常坐姿',
      badge: '姿态良好',
      severity: 'good',
      issues: [],
      summary: '头部自然居中，双肩水平舒展，观察窗口内存在正常微动；到达窗口结束仍会温和提醒起身活动。',
      heuristicNote: 'nose.y - neck.y = 0.174，neckRise = 0.092，shoulderTilt = 0.014，均低于告警阈值；最大姿态变化 6.8% ≥ 3.5%。',
      sedentaryMinutes: 22,
      motionScore: 0.068,
      brightness: 0.42,
      faceDetected: true,
      absentStreak: 0,
      joints: {
        present: true,
        nose: { x: 0.50, y: 0.78 },
        neck: { x: 0.50, y: 0.606 },
        leftShoulder: { x: 0.35, y: 0.521 },
        rightShoulder: { x: 0.65, y: 0.507 },
        torsoBase: { x: 0.50, y: 0.22 }
      },
      motionTrail: [
        { dx: -0.024, dy: 0.012 },
        { dx: 0.018, dy: -0.008 },
        { dx: 0.032, dy: 0.015 },
        { dx: -0.012, dy: -0.014 },
        { dx: 0.000, dy: 0.000 }
      ]
    },
    {
      id: 'lowHead',
      name: '低头',
      shortName: '低头',
      badge: '低头告警',
      severity: 'warn',
      issues: ['低头'],
      summary: '鼻子相对颈部高度明显下沉（headRise 骤降），持续超过 45% 采样帧命中低头阈值 ≥ 0.58。',
      heuristicNote: 'headRise = nose.y - neck.y = 0.044 → lowHeadScore = (0.16 - 0.044) / 0.16 = 0.725 ≥ 0.58。',
      sedentaryMinutes: 28,
      motionScore: 0.052,
      brightness: 0.39,
      faceDetected: true,
      absentStreak: 0,
      joints: {
        present: true,
        nose: { x: 0.51, y: 0.630 },
        neck: { x: 0.50, y: 0.586 },
        leftShoulder: { x: 0.35, y: 0.504 },
        rightShoulder: { x: 0.65, y: 0.496 },
        torsoBase: { x: 0.50, y: 0.21 }
      },
      motionTrail: [
        { dx: -0.014, dy: 0.018 },
        { dx: -0.008, dy: 0.006 },
        { dx: 0.010, dy: -0.010 },
        { dx: 0.004, dy: -0.004 },
        { dx: 0.000, dy: 0.000 }
      ]
    },
    {
      id: 'hunchedBack',
      name: '含胸 / 驼背',
      shortName: '含胸/驼背',
      badge: '含胸告警',
      severity: 'warn',
      issues: ['含胸/驼背'],
      summary: '颈部向双肩连线塌陷且肩线前扣（neckRise 压缩），超过 45% 采样帧命中 hunchScore ≥ 0.58。',
      heuristicNote: 'neckRise = neck.y - shoulderMidY = 0.020 → hunchScore = (0.075 - 0.020) / 0.075 = 0.733 ≥ 0.58。',
      sedentaryMinutes: 31,
      motionScore: 0.044,
      brightness: 0.37,
      faceDetected: true,
      absentStreak: 0,
      joints: {
        present: true,
        nose: { x: 0.51, y: 0.688 },
        neck: { x: 0.50, y: 0.556 },
        leftShoulder: { x: 0.37, y: 0.540 },
        rightShoulder: { x: 0.63, y: 0.532 },
        torsoBase: { x: 0.48, y: 0.20 }
      },
      motionTrail: [
        { dx: -0.012, dy: 0.012 },
        { dx: 0.006, dy: 0.004 },
        { dx: 0.014, dy: -0.008 },
        { dx: -0.004, dy: -0.005 },
        { dx: 0.000, dy: 0.000 }
      ]
    },
    {
      id: 'leaning',
      name: '身体左右歪斜',
      shortName: '左右歪斜',
      badge: '歪斜告警',
      severity: 'warn',
      issues: ['身体左右歪斜'],
      summary: '单侧倚靠扶手或托腮导致双肩高度差过大（shoulderTilt 超标），超过 45% 采样帧命中 leanScore ≥ 0.55。',
      heuristicNote: 'shoulderTilt = |leftShoulder.y - rightShoulder.y| = 0.134 → leanScore = (0.134 - 0.055) / 0.11 = 0.718 ≥ 0.55。',
      sedentaryMinutes: 26,
      motionScore: 0.049,
      brightness: 0.41,
      faceDetected: true,
      absentStreak: 0,
      joints: {
        present: true,
        nose: { x: 0.43, y: 0.755 },
        neck: { x: 0.46, y: 0.592 },
        leftShoulder: { x: 0.33, y: 0.438 },
        rightShoulder: { x: 0.63, y: 0.572 },
        torsoBase: { x: 0.51, y: 0.21 }
      },
      motionTrail: [
        { dx: 0.016, dy: 0.008 },
        { dx: 0.008, dy: -0.006 },
        { dx: -0.012, dy: 0.005 },
        { dx: -0.005, dy: -0.004 },
        { dx: 0.000, dy: 0.000 }
      ]
    },
    {
      id: 'sedentary',
      name: '长时间僵坐 / 久坐超 35 分钟',
      shortName: '僵坐久坐',
      badge: '强提醒触发',
      severity: 'danger',
      issues: ['姿势长时间无变化', '久坐'],
      summary: '连续 10 张样本关键点几乎无位移（motionScore = 1.2% < 3.5%），且距离上次「标记为已活动」已达 38 分钟（≥ 35 分钟阈值）。',
      heuristicNote: 'maxPoseMotion = 0.012 < 0.035（姿势长时间无变化）且 sedentary = 38m ≥ 35m（久坐）。',
      sedentaryMinutes: 38,
      motionScore: 0.012,
      brightness: 0.40,
      faceDetected: true,
      absentStreak: 0,
      joints: {
        present: true,
        nose: { x: 0.50, y: 0.728 },
        neck: { x: 0.50, y: 0.590 },
        leftShoulder: { x: 0.36, y: 0.516 },
        rightShoulder: { x: 0.64, y: 0.512 },
        torsoBase: { x: 0.50, y: 0.22 }
      },
      motionTrail: [
        { dx: 0.004, dy: 0.003 },
        { dx: -0.003, dy: 0.002 },
        { dx: 0.002, dy: -0.004 },
        { dx: -0.002, dy: -0.002 },
        { dx: 0.000, dy: 0.000 }
      ]
    },
    {
      id: 'away',
      name: '离席自动取消',
      shortName: '离席取消',
      badge: '离席探测中',
      severity: 'away',
      issues: [],
      summary: '连续 2 次采样均未检测到人体或人脸（absentSampleStreak = 2），自动取消本轮提醒并切入每 60 秒回席探测。',
      heuristicNote: 'bodyDetected = false, faceDetected = false → cancelledBecauseAway = true；若触发方式设为「按时间触发」则不会取消。',
      sedentaryMinutes: 19,
      motionScore: 0.0,
      brightness: 0.36,
      faceDetected: false,
      absentStreak: 2,
      joints: {
        present: false
      },
      motionTrail: []
    }
  ];

  var INITIAL_HISTORY = [
    {
      id: 'seed-1',
      createdAt: '2026-12-25 09:42:18',
      issues: ['低头', '久坐'],
      reason: '定时检查',
      stateId: 'lowHead',
      minutes: 34,
      sampleCount: 10,
      bodyCount: 10,
      presentCount: 10,
      motionScore: 0.052,
      confidence: 0.93,
      detail: '观察 34 分钟；采样 10 张；人体 10 张；在位 10 张；最大姿态变化 5.2%；置信度 93%',
      folderName: '2026-12-25_09-42-18'
    },
    {
      id: 'seed-2',
      createdAt: '2026-12-25 08:58:04',
      issues: ['姿势长时间无变化', '久坐'],
      reason: '定时检查',
      stateId: 'sedentary',
      minutes: 39,
      sampleCount: 10,
      bodyCount: 10,
      presentCount: 10,
      motionScore: 0.012,
      confidence: 0.93,
      detail: '观察 39 分钟；采样 10 张；人体 10 张；在位 10 张；最大姿态变化 1.2%；置信度 93%',
      folderName: '2026-12-25_08-58-04'
    }
  ];

  global.POSTURE_DATA = {
    CONFIG: CONFIG,
    DEFAULT_PROMPT_TEMPLATE: DEFAULT_PROMPT_TEMPLATE,
    TEMPLATE_VARS: TEMPLATE_VARS,
    RETENTION_PRESETS: RETENTION_PRESETS,
    CUSTOM_AUDIO_SAMPLES: CUSTOM_AUDIO_SAMPLES,
    POSTURE_STATES: POSTURE_STATES,
    INITIAL_HISTORY: INITIAL_HISTORY,
    computeVisionMetrics: computeVisionMetrics,
    clamp01: clamp01
  };
})(window);
