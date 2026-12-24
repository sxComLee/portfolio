(() => {
  'use strict';

  const STORAGE_KEY = 'luyou.workbench.v3';
  const MEDIA = Array.isArray(window.LUYOU_MEDIA) ? window.LUYOU_MEDIA : [];
  const mediaMap = Object.fromEntries(MEDIA.map(m => [m.id, m]));
  const mediaSrc = id => (mediaMap[id] || MEDIA[0] || { src: '' }).src;

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  const DEFAULT_STATE = {
    heroSlides: [
      { routeId: 'jilin', photo: 'rime', area: '吉林 · 雾凇岛', title: '江岸晨雾里的松花江雾凇' },
      { routeId: 'jianmen', photo: 'pass', area: '四川 · 剑门关', title: '踏上千年古蜀道石板路' },
      { routeId: 'guangwu', photo: 'autumn', area: '川陕 · 光雾山', title: '米仓山谷的秋日红叶长廊' }
    ],
    routes: [
      {
        id: 'jilin',
        name: '吉林 · 春城电车与冰海雪原',
        area: '吉林',
        theme: '冰雪',
        stops: '长春 · 吉林 · 长白山 · 延吉',
        price: 3680,
        active: true,
        views: 148,
        saves: 42,
        photos: ['tram', 'rime', 'yanji'],
        intro: '从长春 54 路复古电车出发，沿松花江看晨间雾凇，再从长白山北坡一路走到延吉的霓虹夜色。',
        tip: '雾凇和天池能见度受天气影响，出发前请确认景区当日开放情况。',
        plan: [
          ['长春', '伪满皇宫博物院、54 路复古电车、长影博物馆', '长春'],
          ['长春 → 吉林 → 长白山', '松花江雾凇岛晨拍、二道白河镇休整', '二道白河'],
          ['长白山北坡', '天池主峰、长白瀑布、雾凇漂流体验', '二道白河'],
          ['长白山 → 延吉', '雪岭林海、朝鲜民俗园、延大网红墙夜景', '延吉'],
          ['延吉返程', '水上市场早市体验，按航班/车次送站返程', '']
        ]
      },
      {
        id: 'jianmen',
        name: '剑门关 · 蜀道古柏徒步',
        area: '四川',
        theme: '徒步',
        stops: '拦马墙 · 剑门关 · 昭化古城 · 明月峡',
        price: 2580,
        active: true,
        views: 126,
        saves: 38,
        photos: ['pass', 'road', 'town'],
        intro: '从古柏夹道的青石板路走到剑门雄关，等昭化古城亮起灯笼，再沿古驿道寻访嘉陵江明月峡。',
        tip: '请提前确认第三天徒步起止点和接驳车次。猿猱道、鸟道为自选自费体验项目。',
        plan: [
          ['拦马墙 → 抄手铺', '古蜀道轻徒步约 2 小时，近观千年皇柏与石板路', '剑阁县城'],
          ['剑门关 → 翠云廊 → 昭化古城', '登关楼远眺、漫步翠云廊，夜宿昭化古城', '昭化古城'],
          ['昭化古城 → 大朝驿', '经高庙、忘夫桥走古驿道，参考徒步约 10 公里', '大朝驿'],
          ['明月峡返程', '探访先秦古栈道遗迹，午餐后集合返程', '']
        ]
      },
      {
        id: 'guangwu',
        name: '光雾山 · 红叶秘境',
        area: '川陕',
        theme: '赏秋',
        stops: '汉中 · 黎坪 · 光雾山镇 · 米仓山',
        price: 2980,
        active: true,
        views: 94,
        saves: 31,
        photos: ['autumn', 'micang', 'liping'],
        intro: '在汉中住两晚，再到光雾山镇住两晚。先游黎坪秋林，再留一整天慢慢走完米仓山红叶长廊。',
        tip: '每年红叶变色周期受气温降水影响，出发前请核对当周叶色与索道交通安排。',
        plan: [
          ['汉中集合', '各地抵达汉中，入住休整并召开行前说明会', '汉中'],
          ['汉中 → 黎坪 → 汉中', '全天游览黎坪彩林步道与红尘峡，傍晚回汉中', '汉中'],
          ['汉中 → 光雾山镇', '沿川陕红叶溪谷慢行赏秋，傍晚抵达光雾山镇', '光雾山镇'],
          ['米仓山大坝', '全天深入米仓山核心红叶区、香炉山与黑熊沟', '光雾山镇'],
          ['桃园景区 → 汉中', '晨游桃园景区山谷秋色，午后返回汉中散团', '']
        ]
      }
    ],
    posts: [
      {
        id: 'p_snow',
        routeId: 'jilin',
        userName: '小满',
        sight: '吉林 · 雾凇岛',
        text: '江边的树枝挂满了白霜，凑近看，每一根小枝丫都像一片羽毛。早起虽然冷，但阳光透出来的那一刻值了。',
        photos: ['rime', 'tram'],
        status: 'approved',
        pinned: true,
        likes: 28,
        created: '12-16 09:12'
      },
      {
        id: 'p_trail',
        routeId: 'jianmen',
        userName: '山野来信',
        sight: '四川 · 剑门关',
        text: '走过石阶再回头看一眼，关楼正好被两边的山崖框在中间。下午下关住昭化古城，晚饭后逛老街特别松弛。',
        photos: ['pass', 'road', 'town'],
        status: 'approved',
        pinned: false,
        likes: 19,
        created: '12-17 18:40'
      },
      {
        id: 'p_autumn',
        routeId: 'guangwu',
        userName: '秋山客',
        sight: '川陕 · 米仓山',
        text: '在汉中连住两晚不折腾行李太舒服了，第四天一整天留给米仓山，顺着木栈道拍红叶完全不赶路。',
        photos: ['autumn', 'micang'],
        status: 'pending',
        pinned: false,
        likes: 7,
        created: '12-18 11:25'
      },
      {
        id: 'p_tram',
        routeId: 'jilin',
        userName: '林知远',
        sight: '吉林 · 长春 54 路',
        text: '傍晚坐上黄绿配色的复古电车穿过红旗街，窗外落着小雪，车厢暖气很足，很像老电影里的开场镜头。',
        photos: ['tram', 'yanji'],
        status: 'pending',
        pinned: false,
        likes: 11,
        created: '12-18 15:08'
      }
    ],
    reviews: { jilin: { article: true, video: false }, jianmen: { article: true, video: true }, guangwu: { article: false, video: false } },
    savedRoutes: ['jilin'],
    likedPosts: ['p_snow']
  };

  function clone(v) { return JSON.parse(JSON.stringify(v)); }
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return clone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed.routes) || !parsed.routes.length) return clone(DEFAULT_STATE);
      return { ...clone(DEFAULT_STATE), ...parsed };
    } catch {
      return clone(DEFAULT_STATE);
    }
  }

  let state = loadState();
  let viewMode = window.innerWidth >= 1080 ? 'split' : 'mobile';
  let adminModule = 'dashboard';
  let selectedRouteId = state.routes[0].id;
  let mediaFilter = 'all';
  let channelPlatform = 'article';
  let channelTopic = '';
  let postFilter = 'all';
  let chartDays = 7;
  let phoneSource = 'live';
  let mpTab = 'home'; // home | routes | posts
  let mpDetailRouteId = null;
  let mpHeroIdx = 0;
  let posterStyle = 'forest';
  let posterRouteId = state.routes[0].id;

  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));
  const workspace = $('#workspace');
  const adminContent = $('#adminContent');
  const livePreviewScreen = $('#livePreviewScreen');
  const h5Frame = $('#h5Frame');

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
  }

  let toastTimer;
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 2400);
  }

  function durationLabel(r) {
    const days = Math.max(1, r.plan.length);
    return `${days}天${Math.max(0, days - 1)}晚`;
  }

  function routeById(id) {
    return state.routes.find(r => r.id === id) || state.routes[0];
  }

  function activeRoutes() {
    return state.routes.filter(r => r.active);
  }

  function copyText(text, label = '已复制到剪贴板') {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => toast(label)).catch(() => fallbackCopy(text, label));
    } else {
      fallbackCopy(text, label);
    }
  }
  function fallbackCopy(text, label) {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); toast(label); } catch { toast('请手动选中复制'); }
    ta.remove();
  }

  /* Theme Sync (matches portfolio MainHead.astro localStorage.theme + theme-dark) */
  function initTheme() {
    const pref = (() => {
      try {
        const saved = localStorage.getItem('theme');
        if (saved) return saved;
      } catch {}
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    })();
    document.documentElement.classList.toggle('theme-dark', pref === 'dark');
  }
  initTheme();
  $('#themeToggle').addEventListener('click', () => {
    const isDark = !document.documentElement.classList.contains('theme-dark');
    document.documentElement.classList.toggle('theme-dark', isDark);
    try { localStorage.setItem('theme', isDark ? 'dark' : 'light'); } catch {}
  });
  window.addEventListener('storage', e => {
    if (e.key === 'theme') {
      document.documentElement.classList.toggle('theme-dark', e.newValue === 'dark');
    }
  });

  /* View Mode Switcher */
  function setViewMode(mode) {
    viewMode = mode;
    workspace.dataset.view = mode;
    $$('.mode-switch button').forEach(btn => {
      btn.setAttribute('aria-selected', String(btn.dataset.view === mode));
    });
    if (mode === 'mobile') {
      setPhoneSource('h5');
    } else if (mode === 'split') {
      setPhoneSource('live');
    }
  }

  function setPhoneSource(src) {
    phoneSource = src;
    $$('#phoneSourceSwitch button').forEach(b => b.classList.toggle('active', b.dataset.phoneSrc === src));
    const isH5 = src === 'h5';
    livePreviewScreen.classList.toggle('hidden', isH5);
    h5Frame.classList.toggle('hidden', !isH5);
  }

  $$('.mode-switch button').forEach(btn => btn.addEventListener('click', () => setViewMode(btn.dataset.view)));
  $$('#phoneSourceSwitch button').forEach(btn => btn.addEventListener('click', () => setPhoneSource(btn.dataset.phoneSrc)));
  $('#switchToSplitBtn').addEventListener('click', () => setViewMode('split'));

  /* Content Generation (adapted from luyou-mini/local/copy.mjs) */
  function generateChannelCopy(r, topic) {
    const dur = durationLabel(r);
    const cleanTopic = (topic || '').trim();
    const stopsText = r.stops.split(/\s*[·、→]\s*/).join('、');
    const daysText = r.plan.map(([t, d, stay], i) =>
      `D${i + 1} ${t}：${d}${stay ? `（宿${stay}）` : ''}`
    ).join('\n');

    const titleMap = {
      jilin: `从长春到延吉，${dur}看雪，为什么在二道白河连住两晚？`,
      jianmen: `走剑门蜀道，先看第三天这段约十公里的古道`,
      guangwu: `光雾山赏秋${dur}，黎坪彩林和米仓山怎么排最从容？`
    };
    const articleTitle = cleanTopic || titleMap[r.id] || `${r.name}｜${dur}逐日行程怎么走？`;
    const articleBody = [
      cleanTopic ? `【选题切口】${cleanTopic}` : `【开篇导语】${r.intro}`,
      `【逐日拆解 · ${dur}】\n${daysText}`,
      `【出发前先核对】\n${r.tip}`,
      `【小程序直达入口】\n点击下方卡片打开「${r.name}」详情页（路径：pages/teamInfor/teamInfor?id=${r.id}），核对当期安排与旅友实拍动态。`
    ].join('\n\n');

    const videoTitle = cleanTopic || `${r.name}，${dur}看懂核心亮点`;
    const shots = [
      `00–04s  开场钩子：${r.area}实景空镜 + 字幕「${videoTitle}」`,
      `04–11s  行程总览：地图串联 ${stopsText}（${dur}）`,
      `11–20s  核心亮点：聚焦「${r.plan[1]?.[0] || r.plan[0]?.[0]}」— ${r.plan[1]?.[1] || r.plan[0]?.[1]}`,
      `20–27s  住宿与节奏：展示沿途住宿落点与行前提示`,
      `27–32s  尾帧落款：引导点击评论区/左下角进入「路友旅行」小程序查看逐日行程`
    ].join('\n');
    const voice = `打算去${r.area}走「${r.name}」的旅友，先把这${r.plan.length}天节奏看清楚。${r.intro}${r.tip}路友旅行，青山依旧在，只待故人来。`;
    const caption = `${videoTitle}\n途经：${stopsText}（${dur}）\n${r.tip}\n#路友旅行 #${r.area}旅行 #${r.theme}`;

    return {
      article: { title: articleTitle, body: articleBody },
      video: { title: videoTitle, shots, voice, caption }
    };
  }

  /* Update Sidebar Badges */
  function syncBadges() {
    $('#navRouteCount').textContent = state.routes.length;
    const pending = state.posts.filter(p => p.status === 'pending').length;
    const badge = $('#navPendingCount');
    badge.textContent = pending;
    badge.classList.toggle('hidden', pending === 0);
  }

  /* Render Admin Modules */
  function renderAdmin() {
    syncBadges();
    $$('#adminNav button').forEach(b => b.classList.toggle('active', b.dataset.module === adminModule));
    if (adminModule === 'dashboard') renderDashboard();
    else if (adminModule === 'routes') renderRoutesEditor();
    else if (adminModule === 'content') renderContentCenter();
    else if (adminModule === 'posts') renderPostsModeration();
  }

  function renderDashboard() {
    const live = activeRoutes();
    const totalSlots = state.routes.reduce((n, r) => n + r.plan.length, 0);
    const pending = state.posts.filter(p => p.status === 'pending').length;
    const totalSaves = state.routes.reduce((n, r) => n + r.saves, 0);
    const series = chartDays === 7
      ? [
          { d: '12/12', v: 42, u: 19 }, { d: '12/13', v: 58, u: 25 }, { d: '12/14', v: 51, u: 22 },
          { d: '12/15', v: 74, u: 31 }, { d: '12/16', v: 89, u: 38 }, { d: '12/17', v: 102, u: 44 },
          { d: '12/18', v: 118, u: 49 }
        ]
      : [
          { d: '11/20', v: 26, u: 12 }, { d: '11/25', v: 39, u: 18 }, { d: '11/30', v: 48, u: 21 },
          { d: '12/05', v: 64, u: 29 }, { d: '12/10', v: 83, u: 35 }, { d: '12/14', v: 95, u: 41 },
          { d: '12/18', v: 118, u: 49 }
        ];
    const peak = Math.max(...series.map(x => x.v), 120);
    const pts = (key) => series.map((x, i) => {
      const px = (i / (series.length - 1)) * 320;
      const py = 132 - (x[key] / peak) * 116;
      return `${px.toFixed(1)},${py.toFixed(1)}`;
    }).join(' ');
    const areaPts = `0,132 ${pts('v')} 320,132`;
    const ranked = [...state.routes].sort((a, b) => b.views - a.views);

    adminContent.innerHTML = `
      <div class="hero-banner">
        <div>
          <h2>路友旅行 · 电脑运营工作台</h2>
          <p>同一条线路在后台编排照片、行程与公众号/视频号内容，修改即时同步到旅友小程序端。</p>
        </div>
        <span class="hero-badge">已上架 ${live.length} / ${state.routes.length} 条线路 · 待审动态 ${pending} 条</span>
      </div>

      <div class="metrics-grid">
        <div class="metric-card">
          <div class="metric-label">在架线路</div>
          <div class="metric-value">${live.length}<small style="font-size:14px;color:var(--muted)"> / ${state.routes.length}</small></div>
          <div class="metric-note">含吉林 / 剑门蜀道 / 光雾山</div>
        </div>
        <div class="metric-card">
          <div class="metric-label">逐日行程节点</div>
          <div class="metric-value">${totalSlots}</div>
          <div class="metric-note">支持增删日程与住宿落点</div>
        </div>
        <div class="metric-card">
          <div class="metric-label">核验素材资产</div>
          <div class="metric-value">${MEDIA.length}</div>
          <div class="metric-note">6 张 CC BY-SA 实拍 + 3 幅矢量示意</div>
        </div>
        <div class="metric-card">
          <div class="metric-label">待审旅友动态</div>
          <div class="metric-value" style="color:${pending ? 'var(--amber)' : 'var(--brand)'}">${pending}</div>
          <div class="metric-note">总收藏 ${totalSaves} 次 · 已公开 ${state.posts.filter(p => p.status === 'approved').length} 条</div>
        </div>
      </div>

      <div class="dash-panels">
        <div class="card">
          <div class="card-head">
            <div>
              <h2>访问与旅友趋势</h2>
              <small>模拟演示指标 · 对应原后台数据看板</small>
            </div>
            <div class="filter-pills">
              <button type="button" class="pill-btn ${chartDays === 7 ? 'active' : ''}" data-days="7">近 7 天</button>
              <button type="button" class="pill-btn ${chartDays === 30 ? 'active' : ''}" data-days="30">近 30 天</button>
            </div>
          </div>
          <div class="chart-legend">
            <span><i style="background:#008676"></i>页面访问量</span>
            <span><i style="background:#e3a04c"></i>去重旅友数</span>
          </div>
          <div class="chart-wrap">
            <svg viewBox="0 0 320 154" preserveAspectRatio="none">
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="#008676" stop-opacity="0.25"/>
                  <stop offset="100%" stop-color="#008676" stop-opacity="0.01"/>
                </linearGradient>
              </defs>
              <line x1="0" y1="16" x2="320" y2="16" stroke="var(--line)" stroke-dasharray="3 3"/>
              <line x1="0" y1="74" x2="320" y2="74" stroke="var(--line)" stroke-dasharray="3 3"/>
              <line x1="0" y1="132" x2="320" y2="132" stroke="var(--line)"/>
              <polygon points="${areaPts}" fill="url(#areaGrad)"/>
              <polyline points="${pts('v')}" fill="none" stroke="#008676" stroke-width="2.5"/>
              <polyline points="${pts('u')}" fill="none" stroke="#e3a04c" stroke-width="2.2" stroke-dasharray="5 4"/>
              ${series.map((x, i) => {
                const px = (i / (series.length - 1)) * 320;
                return `<text x="${px}" y="150" text-anchor="${i === 0 ? 'start' : i === series.length - 1 ? 'end' : 'middle'}" font-size="10" fill="var(--muted)">${x.d}</text>`;
              }).join('')}
            </svg>
          </div>
        </div>

        <div class="card">
          <div class="card-head">
            <h2>热门线路排行</h2>
            <button type="button" class="btn-sm" data-jump="routes">去编排 →</button>
          </div>
          <div class="rank-list">
            ${ranked.map((r, i) => `
              <button type="button" class="rank-item" data-edit-route="${esc(r.id)}">
                <span class="rank-num">${i + 1}</span>
                <img class="rank-thumb" src="${esc(mediaSrc(r.photos[0]))}" alt="" />
                <div class="rank-info">
                  <b>${esc(r.name)}</b>
                  <small>${esc(durationLabel(r))} · ${r.active ? '已上架' : '未上架'}</small>
                </div>
                <div class="rank-stat"><strong>${r.views}</strong>浏览 · ${r.saves} 藏</div>
              </button>
            `).join('')}
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-head"><h2>快捷工作流</h2><small>点击立即进入对应协作环节</small></div>
        <div class="filter-pills">
          <button type="button" class="btn-primary" data-jump="routes">编排线路与逐日行程</button>
          <button type="button" class="btn-outline" data-jump="content">素材选片与公众号/视频号联动</button>
          <button type="button" class="btn-outline" data-jump="posts">审核旅友动态（${pending} 条待办）</button>
          <button type="button" class="btn-outline" id="dashPosterBtn">生成路线分享海报</button>
        </div>
      </div>
    `;

    $$('[data-days]').forEach(b => b.addEventListener('click', () => {
      chartDays = Number(b.dataset.days);
      renderDashboard();
    }));
    $$('[data-jump]').forEach(b => b.addEventListener('click', () => {
      adminModule = b.dataset.jump;
      renderAdmin();
    }));
    $$('[data-edit-route]').forEach(b => b.addEventListener('click', () => {
      selectedRouteId = b.dataset.editRoute;
      adminModule = 'routes';
      renderAdmin();
    }));
    $('#dashPosterBtn')?.addEventListener('click', () => openPosterModal(selectedRouteId));
  }

  function renderRoutesEditor() {
    const r = routeById(selectedRouteId);
    selectedRouteId = r.id;

    adminContent.innerHTML = `
      <div class="page-head">
        <div>
          <h1>线路与逐日行程编排</h1>
          <p>调整标题、封面、排序、上下架状态或逐日行程，右侧旅友端卡片与详情页同步更新。</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="btn-outline" id="previewRouteInPhone">在手机端查看本线详情</button>
          <button type="button" class="btn-primary" id="routePosterBtn">生成本线分享海报</button>
        </div>
      </div>

      <div class="routes-layout">
        <div class="route-selector">
          ${state.routes.map((item, idx) => `
            <div class="route-item-card ${item.id === r.id ? 'selected' : ''}" data-select-route="${esc(item.id)}">
              <div class="route-item-top">
                <img src="${esc(mediaSrc(item.photos[0]))}" alt="" />
                <div class="route-item-meta">
                  <b>${esc(item.name)}</b>
                  <small>${esc(durationLabel(item))} · ${esc(item.theme)} · ¥${item.price}</small>
                </div>
              </div>
              <div class="route-item-bar">
                <span class="tag ${item.active ? '' : 'grey'}">${item.active ? '已上架' : '未上架'}</span>
                <div style="display:flex;gap:4px">
                  <button type="button" class="btn-sm" data-move-up="${idx}" ${idx === 0 ? 'disabled' : ''} title="上移">↑</button>
                  <button type="button" class="btn-sm" data-move-down="${idx}" ${idx === state.routes.length - 1 ? 'disabled' : ''} title="下移">↓</button>
                  <button type="button" class="btn-sm ${item.active ? '' : 'primary'}" data-toggle-active="${esc(item.id)}">${item.active ? '下架' : '上架'}</button>
                </div>
              </div>
            </div>
          `).join('')}
        </div>

        <div class="card">
          <div class="card-head">
            <div>
              <h2>编辑：${esc(r.name)}</h2>
              <small>页面路径：pages/teamInfor/teamInfor?id=${esc(r.id)}</small>
            </div>
            <span class="tag">${esc(durationLabel(r))}</span>
          </div>

          <div class="form-grid">
            <div class="field-group full">
              <label for="fName">线路名称</label>
              <input id="fName" value="${esc(r.name)}" maxlength="40" />
            </div>
            <div class="field-group">
              <label for="fStops">途经地点</label>
              <input id="fStops" value="${esc(r.stops)}" maxlength="60" />
            </div>
            <div class="field-group">
              <label for="fTheme">玩法标签</label>
              <input id="fTheme" value="${esc(r.theme)}" maxlength="12" />
            </div>
            <div class="field-group">
              <label for="fArea">所属地区</label>
              <input id="fArea" value="${esc(r.area)}" maxlength="12" />
            </div>
            <div class="field-group">
              <label for="fPrice">参考价（元 / 人）</label>
              <input id="fPrice" type="number" min="0" step="100" value="${r.price}" />
            </div>
            <div class="field-group full">
              <label for="fIntro">线路简介</label>
              <textarea id="fIntro" rows="2">${esc(r.intro)}</textarea>
            </div>
            <div class="field-group full">
              <label>封面照片（点击切换，避免与首页轮播重复）</label>
              <div class="cover-picker">
                ${MEDIA.map(m => `
                  <button type="button" class="cover-opt ${r.photos[0] === m.id ? 'chosen' : ''}" data-pick-cover="${esc(m.id)}" title="${esc(m.label)}">
                    <img src="${esc(m.src)}" alt="" />
                    <span>${esc(m.label.split(' · ').pop())}</span>
                  </button>
                `).join('')}
              </div>
            </div>
          </div>

          <div class="card-head" style="margin-top:20px">
            <div>
              <h2>逐日行程（${r.plan.length} 天）</h2>
              <small>修改即时反映到旅友端详情页与海报摘要</small>
            </div>
            <button type="button" class="btn-sm primary" id="addDayBtn">+ 新增一日</button>
          </div>

          <div class="day-list">
            ${r.plan.map(([title, detail, stay], i) => `
              <div class="day-card">
                <div class="day-card-head">
                  <span class="day-badge">D${i + 1}</span>
                  <div style="display:flex;gap:5px">
                    <button type="button" class="btn-sm danger" data-del-day="${i}" ${r.plan.length <= 1 ? 'disabled' : ''}>删除</button>
                  </div>
                </div>
                <div class="day-inputs">
                  <input data-day="${i}" data-col="0" placeholder="当日站点标题" value="${esc(title)}" />
                  <input data-day="${i}" data-col="2" placeholder="住宿地（选填）" value="${esc(stay || '')}" />
                  <input class="full" data-day="${i}" data-col="1" placeholder="当日游玩亮点与交通说明" value="${esc(detail)}" />
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    $$('[data-select-route]').forEach(el => el.addEventListener('click', e => {
      if (e.target.closest('button')) return;
      selectedRouteId = el.dataset.selectRoute;
      renderRoutesEditor();
      if (mpDetailRouteId) { mpDetailRouteId = selectedRouteId; renderLiveMobile(); }
    }));

    $$('[data-move-up]').forEach(btn => btn.addEventListener('click', () => {
      const i = Number(btn.dataset.moveUp);
      if (i > 0) {
        [state.routes[i - 1], state.routes[i]] = [state.routes[i], state.routes[i - 1]];
        saveState(); renderRoutesEditor(); renderLiveMobile(); toast('已上移线路展示顺序');
      }
    }));

    $$('[data-move-down]').forEach(btn => btn.addEventListener('click', () => {
      const i = Number(btn.dataset.moveDown);
      if (i < state.routes.length - 1) {
        [state.routes[i + 1], state.routes[i]] = [state.routes[i], state.routes[i + 1]];
        saveState(); renderRoutesEditor(); renderLiveMobile(); toast('已下移线路展示顺序');
      }
    }));

    $$('[data-toggle-active]').forEach(btn => btn.addEventListener('click', () => {
      const item = routeById(btn.dataset.toggleActive);
      item.active = !item.active;
      saveState(); syncBadges(); renderRoutesEditor(); renderLiveMobile();
      toast(item.active ? `已上架「${item.name}」` : `已下架「${item.name}」，旅友端同步隐藏`);
    }));

    const bindField = (id, key, numeric = false) => {
      const el = $(id);
      if (!el) return;
      el.addEventListener('input', () => {
        r[key] = numeric ? (Number(el.value) || 0) : el.value;
        saveState();
        renderLiveMobile();
      });
    };
    bindField('#fName', 'name');
    bindField('#fStops', 'stops');
    bindField('#fTheme', 'theme');
    bindField('#fArea', 'area');
    bindField('#fPrice', 'price', true);
    bindField('#fIntro', 'intro');

    $$('[data-pick-cover]').forEach(btn => btn.addEventListener('click', () => {
      const pid = btn.dataset.pickCover;
      r.photos = [pid, ...r.photos.filter(x => x !== pid)].slice(0, 3);
      saveState(); renderRoutesEditor(); renderLiveMobile();
      toast('已切换线路封面并同步手机预览');
    }));

    $$('[data-day]').forEach(inp => inp.addEventListener('input', () => {
      const di = Number(inp.dataset.day);
      const col = Number(inp.dataset.col);
      r.plan[di][col] = inp.value;
      saveState();
      renderLiveMobile();
    }));

    $('#addDayBtn').addEventListener('click', () => {
      r.plan.push([`第 ${r.plan.length + 1} 天自由探索`, '深度慢游当地古街与特色风味', r.area]);
      saveState(); renderRoutesEditor(); renderLiveMobile();
      toast('已新增一日行程');
    });

    $$('[data-del-day]').forEach(btn => btn.addEventListener('click', () => {
      const di = Number(btn.dataset.delDay);
      if (r.plan.length > 1) {
        r.plan.splice(di, 1);
        saveState(); renderRoutesEditor(); renderLiveMobile();
        toast(`已移除第 ${di + 1} 天行程`);
      }
    }));

    $('#previewRouteInPhone').addEventListener('click', () => {
      mpDetailRouteId = r.id;
      setPhoneSource('live');
      if (viewMode === 'admin') setViewMode('split');
      renderLiveMobile();
      toast('右侧已定位到该线路每日行程');
    });
    $('#routePosterBtn').addEventListener('click', () => openPosterModal(r.id));
  }

  function renderContentCenter() {
    const r = routeById(selectedRouteId);
    const copy = generateChannelCopy(r, channelTopic);
    const reviewed = !!(state.reviews[r.id] && state.reviews[r.id][channelPlatform]);
    const filteredMedia = mediaFilter === 'all' ? MEDIA : MEDIA.filter(m => m.route === mediaFilter);
    const routePath = `pages/teamInfor/teamInfor?id=${r.id}`;

    adminContent.innerHTML = `
      <div class="page-head">
        <div>
          <h1>素材库 & 内容联动中心</h1>
          <p>同一条线路自动联动公众号图文与视频号分镜脚本，统一管理版权核验素材。</p>
        </div>
      </div>

      <div class="card">
        <div class="card-head">
          <div>
            <h2>一鱼多吃 · 公众号与视频号联动</h2>
            <small>自动读取当前线路编辑后的逐日行程，一键生成双平台发布稿</small>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
            <select id="channelRouteSel" aria-label="选择联动线路" style="padding:5px 10px;border-radius:8px;border:1px solid var(--line);background:var(--surface-2);font-size:13px">
              ${state.routes.map(x => `<option value="${esc(x.id)}" ${x.id === r.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}
            </select>
            <div class="channel-tabs">
              <button type="button" data-platform="article" class="${channelPlatform === 'article' ? 'active' : ''}">公众号推文</button>
              <button type="button" data-platform="video" class="${channelPlatform === 'video' ? 'active' : ''}">视频号脚本</button>
            </div>
          </div>
        </div>

        <div class="path-box">
          <div><small style="color:var(--muted);display:block;font-size:11px">小程序直达路径（可嵌入公众号文章卡片或视频号扩展链接）</small><code>${esc(routePath)}</code></div>
          <button type="button" class="btn-sm" id="copyPathBtn">复制路径</button>
        </div>

        <div class="form-grid" style="margin-bottom:12px">
          <div class="field-group full">
            <label for="topicInput">自定义切入选题（留空使用线路默认高转化选题）</label>
            <input id="topicInput" value="${esc(channelTopic)}" placeholder="例如：带父母去吉林看雪，二道白河连住两晚怎么安排最省心？" />
          </div>
        </div>

        <div class="script-preview">
          ${channelPlatform === 'article' ? `
            <div class="script-box">
              <label>推文标题</label>
              <pre>${esc(copy.article.title)}</pre>
            </div>
            <div class="script-box">
              <label>公众号正文初稿（已对齐当前 ${r.plan.length} 天行程）</label>
              <pre>${esc(copy.article.body)}</pre>
            </div>
          ` : `
            <div class="script-box">
              <label>视频号标题</label>
              <pre>${esc(copy.video.title)}</pre>
            </div>
            <div class="script-box">
              <label>分镜时间线脚本（约 32 秒）</label>
              <pre>${esc(copy.video.shots)}</pre>
            </div>
            <div class="script-box">
              <label>配音口播稿</label>
              <pre>${esc(copy.video.voice)}</pre>
            </div>
            <div class="script-box">
              <label>发布文案与话题标签</label>
              <pre>${esc(copy.video.caption)}</pre>
            </div>
          `}
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:14px;flex-wrap:wrap">
          <span class="tag ${reviewed ? '' : 'amber'}">${reviewed ? '✓ 已人工审稿确认' : '待人工审稿核对'}</span>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="btn-outline" id="copyScriptBtn">复制当前平台全文</button>
            <button type="button" class="btn-primary" id="toggleReviewBtn">${reviewed ? '撤销审稿标记' : '确认人工审稿'}</button>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-head">
          <div>
            <h2>版权核验素材库（${filteredMedia.length}）</h2>
            <small>直接一键设为线路封面或首页轮播头图，避免头图与首卡撞图</small>
          </div>
          <div class="filter-pills">
            ${[['all', '全部'], ['jilin', '吉林'], ['jianmen', '剑门蜀道'], ['guangwu', '光雾山']].map(([id, label]) => `
              <button type="button" class="pill-btn ${mediaFilter === id ? 'active' : ''}" data-mfilter="${id}">${label}</button>
            `).join('')}
          </div>
        </div>

        <div class="media-grid">
          ${filteredMedia.map(m => `
            <div class="media-card">
              <img src="${esc(m.src)}" alt="${esc(m.label)}" />
              <div class="media-body">
                <b>${esc(m.label)}</b>
                <small>${esc(m.source)} · ${esc(m.license)} · ${esc(m.author)}</small>
                <div class="media-actions">
                  <button type="button" class="btn-sm" data-set-cover="${esc(m.id)}">设为当前线路封面</button>
                  <button type="button" class="btn-sm" data-set-hero="${esc(m.id)}">设为首页首屏</button>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    $('#channelRouteSel').addEventListener('change', e => {
      selectedRouteId = e.target.value;
      renderContentCenter();
    });
    $$('[data-platform]').forEach(b => b.addEventListener('click', () => {
      channelPlatform = b.dataset.platform;
      renderContentCenter();
    }));
    $('#topicInput').addEventListener('input', e => {
      channelTopic = e.target.value;
      renderContentCenter();
      const inp = $('#topicInput');
      inp.focus();
      inp.setSelectionRange(inp.value.length, inp.value.length);
    });
    $('#copyPathBtn').addEventListener('click', () => copyText(routePath, '已复制小程序页面路径'));
    $('#copyScriptBtn').addEventListener('click', () => {
      const full = channelPlatform === 'article'
        ? `${copy.article.title}\n\n${copy.article.body}`
        : `${copy.video.title}\n\n【分镜】\n${copy.video.shots}\n\n【口播】\n${copy.video.voice}\n\n【文案】\n${copy.video.caption}`;
      copyText(full, channelPlatform === 'article' ? '已复制公众号推文全文' : '已复制视频号分镜与文案');
    });
    $('#toggleReviewBtn').addEventListener('click', () => {
      if (!state.reviews[r.id]) state.reviews[r.id] = { article: false, video: false };
      state.reviews[r.id][channelPlatform] = !state.reviews[r.id][channelPlatform];
      saveState();
      renderContentCenter();
      toast(state.reviews[r.id][channelPlatform] ? '已标记人工审稿通过' : '已重置为待审稿');
    });
    $$('[data-mfilter]').forEach(b => b.addEventListener('click', () => {
      mediaFilter = b.dataset.mfilter;
      renderContentCenter();
    }));
    $$('[data-set-cover]').forEach(b => b.addEventListener('click', () => {
      const pid = b.dataset.setCover;
      r.photos = [pid, ...r.photos.filter(x => x !== pid)].slice(0, 3);
      saveState(); renderLiveMobile();
      toast(`已将素材设为「${r.name}」封面`);
    }));
    $$('[data-set-hero]').forEach(b => b.addEventListener('click', () => {
      const pid = b.dataset.setHero;
      const asset = mediaMap[pid];
      state.heroSlides[0] = {
        routeId: asset.route || r.id,
        photo: pid,
        area: asset.label.split(' · ')[0] || r.area,
        title: asset.label
      };
      mpHeroIdx = 0;
      mpDetailRouteId = null;
      mpTab = 'home';
      saveState(); renderLiveMobile();
      toast('已更新旅友端首页轮播首屏');
    }));
  }

  function renderPostsModeration() {
    const counts = {
      all: state.posts.length,
      pending: state.posts.filter(p => p.status === 'pending').length,
      approved: state.posts.filter(p => p.status === 'approved').length,
      pinned: state.posts.filter(p => p.pinned && p.status === 'approved').length,
      rejected: state.posts.filter(p => p.status === 'rejected').length
    };
    const filtered = state.posts.filter(p => {
      if (postFilter === 'all') return true;
      if (postFilter === 'pinned') return p.pinned && p.status === 'approved';
      return p.status === postFilter;
    });
    const statusMap = { pending: ['待审核', 'amber'], approved: ['已公开', ''], rejected: ['已退回', 'danger'] };

    adminContent.innerHTML = `
      <div class="page-head">
        <div>
          <h1>社区动态审核</h1>
          <p>通过或置顶精选旅友实拍投稿，右侧旅友端「首页」与「动态」列表立即刷新。</p>
        </div>
        <div class="filter-pills">
          ${[['all', '全部'], ['pending', '待审核'], ['approved', '已公开'], ['pinned', '精选置顶'], ['rejected', '已退回']].map(([k, lbl]) => `
            <button type="button" class="pill-btn ${postFilter === k ? 'active' : ''}" data-pfilter="${k}">${lbl} ${counts[k]}</button>
          `).join('')}
        </div>
      </div>

      <div class="post-mod-list">
        ${filtered.length ? filtered.map(p => {
          const [stLabel, stCls] = statusMap[p.status] || ['已公开', ''];
          const rt = routeById(p.routeId);
          return `
            <article class="post-mod-card">
              <div class="post-mod-head">
                <div class="post-author">
                  <span class="avatar-circle">${esc(p.userName.slice(0, 1))}</span>
                  <div>
                    <b>${esc(p.userName)}</b>
                    <div style="font-size:12px;color:var(--muted)">${esc(p.sight)} · 关联：${esc(rt.name)} · ${esc(p.created)}</div>
                  </div>
                </div>
                <div style="display:flex;gap:6px;align-items:center">
                  ${p.pinned && p.status === 'approved' ? '<span class="tag amber">★ 首页精选置顶</span>' : ''}
                  <span class="tag ${stCls}">${stLabel}</span>
                </div>
              </div>
              <p class="post-mod-text">${esc(p.text)}</p>
              <div class="post-mod-thumbs">
                ${p.photos.map(pid => `<img src="${esc(mediaSrc(pid))}" alt="" />`).join('')}
              </div>
              <div class="post-mod-actions">
                ${p.status !== 'approved' ? `<button type="button" class="btn-sm primary" data-post-act="approve" data-pid="${esc(p.id)}">通过并公开</button>` : ''}
                ${p.status === 'approved' ? `<button type="button" class="btn-sm" data-post-act="pin" data-pid="${esc(p.id)}">${p.pinned ? '取消精选置顶' : '设为精选置顶'}</button>` : ''}
                ${p.status !== 'rejected' ? `<button type="button" class="btn-sm danger" data-post-act="reject" data-pid="${esc(p.id)}">退回</button>` : ''}
              </div>
            </article>
          `;
        }).join('') : '<div class="card" style="text-align:center;color:var(--muted);padding:38px">该筛选条件下暂无旅友动态</div>'}
      </div>
    `;

    $$('[data-pfilter]').forEach(b => b.addEventListener('click', () => {
      postFilter = b.dataset.pfilter;
      renderPostsModeration();
    }));

    $$('[data-post-act]').forEach(b => b.addEventListener('click', () => {
      const p = state.posts.find(x => x.id === b.dataset.pid);
      if (!p) return;
      const act = b.dataset.postAct;
      if (act === 'approve') { p.status = 'approved'; toast(`已公开「${p.userName}」的动态`); }
      else if (act === 'pin') { p.pinned = !p.pinned; toast(p.pinned ? '已设为精选置顶并同步旅友端' : '已取消精选置顶'); }
      else if (act === 'reject') { p.status = 'rejected'; p.pinned = false; toast('已退回该动态，旅友端已隐藏'); }
      saveState(); syncBadges(); renderPostsModeration(); renderLiveMobile();
    }));
  }

  /* Render Live Sync Mobile Preview */
  function renderLiveMobile() {
    const live = activeRoutes();
    const visiblePosts = state.posts
      .filter(p => p.status === 'approved')
      .sort((a, b) => Number(b.pinned) - Number(a.pinned));

    if (mpDetailRouteId) {
      const r = routeById(mpDetailRouteId);
      const isSaved = state.savedRoutes.includes(r.id);
      livePreviewScreen.innerHTML = `
        <div class="mp-nav-bar">
          <button type="button" id="mpBackBtn">‹ 返回</button>
          <b>线路详情</b>
          <button type="button" id="mpDetailShareBtn">分享</button>
        </div>
        <div class="mp-scroll">
          <img class="mp-detail-hero" src="${esc(mediaSrc(r.photos[0]))}" alt="${esc(r.name)}" />
          <div class="mp-detail-pad">
            <div class="mp-detail-title">
              <h2>${esc(r.name)}</h2>
              <span>${esc(durationLabel(r))}</span>
            </div>
            <div style="font-size:11.5px;color:#007969;margin-top:3px">${esc(r.stops)} · 参考价 ¥${r.price}</div>
            <p class="mp-detail-intro">${esc(r.intro)}</p>
            <h3 style="margin:0 0 10px;font-size:14px">每日行程</h3>
            <div>
              ${r.plan.map(([t, d, stay], i) => `
                <div class="mp-step">
                  <span class="mp-step-day">D${i + 1}</span>
                  <b>${esc(t)}</b>
                  <p>${esc(d)}</p>
                  ${stay ? `<small>宿 · ${esc(stay)}</small>` : ''}
                </div>
              `).join('')}
            </div>
            <div style="margin-top:8px;padding:10px;border-radius:9px;background:#f4f7f6;font-size:11.5px;color:#556b67">
              行前提示：${esc(r.tip)}
            </div>
          </div>
        </div>
        <div class="mp-detail-cta">
          <button type="button" class="soft" id="mpSaveBtn">${isSaved ? '♥ 已收藏' : '♡ 收藏线路'}</button>
          <button type="button" class="solid" id="mpShareCtaBtn">生成路线海报</button>
        </div>
      `;
      $('#mpBackBtn').addEventListener('click', () => { mpDetailRouteId = null; renderLiveMobile(); });
      $('#mpSaveBtn').addEventListener('click', () => {
        if (state.savedRoutes.includes(r.id)) {
          state.savedRoutes = state.savedRoutes.filter(x => x !== r.id);
          r.saves = Math.max(0, r.saves - 1);
          toast('已取消收藏');
        } else {
          state.savedRoutes.push(r.id);
          r.saves += 1;
          toast('已收藏该线路');
        }
        saveState(); renderLiveMobile(); if (adminModule === 'dashboard') renderDashboard();
      });
      $('#mpDetailShareBtn').addEventListener('click', () => openPosterModal(r.id));
      $('#mpShareCtaBtn').addEventListener('click', () => openPosterModal(r.id));
      return;
    }

    const slide = state.heroSlides[mpHeroIdx % state.heroSlides.length] || state.heroSlides[0];
    let bodyHtml = '';
    if (mpTab === 'home') {
      bodyHtml = `
        <div class="mp-hero">
          <img src="${esc(mediaSrc(slide.photo))}" alt="${esc(slide.title)}" />
          <div class="mp-hero-shade"></div>
          <div class="mp-hero-brand">▲ 路友旅行</div>
          <div class="mp-hero-copy">
            <div class="mp-hero-loc">📍 ${esc(slide.area)}</div>
            <div class="mp-hero-title">${esc(slide.title)}</div>
          </div>
          <div class="mp-hero-dots">
            ${state.heroSlides.map((_, i) => `<button type="button" data-slide="${i}" class="${i === mpHeroIdx % state.heroSlides.length ? 'active' : ''}" aria-label="轮播 ${i + 1}"></button>`).join('')}
          </div>
        </div>
        <div class="mp-sheet">
          <div class="mp-sec-head">
            <h3>精选线路 (${live.length})</h3>
            <button type="button" data-mp-tab="routes">全部线路 ›</button>
          </div>
          ${live.length ? `
            <div class="mp-cards-grid">
              ${live.map(r => `
                <button type="button" class="mp-route-card" data-open-route="${esc(r.id)}">
                  <div class="mp-route-thumb">
                    <img src="${esc(mediaSrc(r.photos[0]))}" alt="${esc(r.name)}" />
                    <span class="mp-route-badge">${esc(durationLabel(r))}</span>
                  </div>
                  <b>${esc(r.name)}</b>
                  <small>${esc(r.stops)}</small>
                </button>
              `).join('')}
            </div>
          ` : '<p style="font-size:12px;color:#738884;text-align:center;padding:18px 0">暂无上架线路，请在左侧后台上架</p>'}
          <div class="mp-sec-head">
            <h3>旅友动态</h3>
            <button type="button" data-mp-tab="posts">更多动态 ›</button>
          </div>
          ${visiblePosts.slice(0, 2).map(p => renderMpPost(p)).join('') || '<p style="font-size:12px;color:#738884">暂无已公开动态</p>'}
        </div>
      `;
    } else if (mpTab === 'routes') {
      bodyHtml = `
        <div style="padding:14px">
          <div class="mp-sec-head"><h3>全部在架线路</h3><span style="font-size:11.5px;color:#007969">${live.length} 条</span></div>
          ${live.map(r => `
            <button type="button" class="mp-route-card" data-open-route="${esc(r.id)}" style="width:100%;margin-bottom:14px">
              <div class="mp-route-thumb" style="aspect-ratio:16/9">
                <img src="${esc(mediaSrc(r.photos[0]))}" alt="${esc(r.name)}" />
                <span class="mp-route-badge">${esc(durationLabel(r))} · ${esc(r.theme)}</span>
              </div>
              <b style="font-size:14.5px;margin-top:7px">${esc(r.name)}</b>
              <small style="color:#007969">${esc(r.stops)} · ¥${r.price}</small>
              <p style="margin:4px 0 0;font-size:12px;color:#5d736e;line-height:1.5">${esc(r.intro)}</p>
            </button>
          `).join('') || '<p style="text-align:center;color:#738884;padding:40px 0">暂无上架线路</p>'}
        </div>
      `;
    } else {
      bodyHtml = `
        <div style="padding:14px">
          <div class="mp-sec-head"><h3>旅友实拍动态</h3><span style="font-size:11.5px;color:#007969">已公开 ${visiblePosts.length} 条</span></div>
          ${visiblePosts.map(p => renderMpPost(p)).join('') || '<p style="text-align:center;color:#738884;padding:40px 0">暂无已审核公开的动态</p>'}
        </div>
      `;
    }

    livePreviewScreen.innerHTML = `
      <div class="mp-scroll">${bodyHtml}</div>
      <nav class="mp-tabbar" aria-label="小程序底部导航">
        <button type="button" data-mp-tab="home" class="${mpTab === 'home' ? 'active' : ''}"><span>⌂</span>首页</button>
        <button type="button" data-mp-tab="routes" class="${mpTab === 'routes' ? 'active' : ''}"><span>🗺</span>线路</button>
        <button type="button" data-mp-tab="posts" class="${mpTab === 'posts' ? 'active' : ''}"><span>💬</span>动态</button>
      </nav>
    `;

    $$('#livePreviewScreen [data-mp-tab]').forEach(b => b.addEventListener('click', () => {
      mpTab = b.dataset.mpTab;
      renderLiveMobile();
    }));
    $$('#livePreviewScreen [data-slide]').forEach(b => b.addEventListener('click', () => {
      mpHeroIdx = Number(b.dataset.slide);
      renderLiveMobile();
    }));
    $$('#livePreviewScreen [data-open-route]').forEach(b => b.addEventListener('click', () => {
      mpDetailRouteId = b.dataset.openRoute;
      selectedRouteId = mpDetailRouteId;
      if (adminModule === 'routes') renderRoutesEditor();
      renderLiveMobile();
    }));
    $$('#livePreviewScreen [data-like-post]').forEach(b => b.addEventListener('click', () => {
      const pid = b.dataset.likePost;
      const p = state.posts.find(x => x.id === pid);
      if (!p) return;
      if (state.likedPosts.includes(pid)) {
        state.likedPosts = state.likedPosts.filter(x => x !== pid);
        p.likes = Math.max(0, p.likes - 1);
      } else {
        state.likedPosts.push(pid);
        p.likes += 1;
      }
      saveState(); renderLiveMobile();
    }));
  }

  function renderMpPost(p) {
    const liked = state.likedPosts.includes(p.id);
    return `
      <div class="mp-post">
        <div class="mp-post-head">
          <span class="mp-post-avatar">${esc(p.userName.slice(0, 1))}</span>
          <div class="mp-post-meta" style="flex:1;min-width:0">
            <div><b>${esc(p.userName)}</b>${p.pinned ? '<span class="mp-pin-tag">精选置顶</span>' : ''}</div>
            <small>📍 ${esc(p.sight)}</small>
          </div>
          <button type="button" data-like-post="${esc(p.id)}" style="border:0;background:none;font-size:11.5px;color:${liked ? '#d24d3e' : '#647a76'}">${liked ? '♥' : '♡'} ${p.likes}</button>
        </div>
        <p class="mp-post-body">${esc(p.text)}</p>
        <div class="mp-post-imgs">${p.photos.slice(0, 3).map(pid => `<img src="${esc(mediaSrc(pid))}" alt="" />`).join('')}</div>
      </div>
    `;
  }

  /* Share Route Poster Modal + Canvas Renderer */
  const posterModal = $('#posterModal');
  const posterCanvas = $('#posterCanvas');
  const posterRouteSelect = $('#posterRouteSelect');
  const posterShareText = $('#posterShareText');

  function openPosterModal(routeId) {
    posterRouteId = routeId || selectedRouteId || state.routes[0].id;
    posterRouteSelect.innerHTML = state.routes.map(r =>
      `<option value="${esc(r.id)}" ${r.id === posterRouteId ? 'selected' : ''}>${esc(r.name)}（${esc(durationLabel(r))}）</option>`
    ).join('');
    posterModal.classList.remove('hidden');
    renderPoster();
  }

  function closePosterModal() {
    posterModal.classList.add('hidden');
  }

  function wrapLines(ctx, text, maxWidth, maxLines = 3) {
    const chars = Array.from(text || '');
    const lines = [];
    let cur = '';
    for (const ch of chars) {
      if (ctx.measureText(cur + ch).width > maxWidth && cur) {
        lines.push(cur);
        cur = ch;
        if (lines.length === maxLines) {
          lines[maxLines - 1] = lines[maxLines - 1].slice(0, -1) + '…';
          return lines;
        }
      } else {
        cur += ch;
      }
    }
    if (cur && lines.length < maxLines) lines.push(cur);
    return lines;
  }

  function renderPoster() {
    const r = routeById(posterRouteId);
    const dur = durationLabel(r);
    const path = `pages/teamInfor/teamInfor?id=${r.id}`;
    posterShareText.value = [
      `【路友旅行 · 路线推荐】${r.name}（${dur}）`,
      `途经：${r.stops}`,
      `亮点：${r.intro}`,
      `小程序直达路径：${path}`
    ].join('\n');

    const ctx = posterCanvas.getContext('2d');
    const W = 750, H = 1080;
    const themes = {
      forest: { bg: '#f4f7f5', card: '#ffffff', ink: '#14332e', muted: '#5a726d', accent: '#007969', pillBg: '#e1f4ed', border: '#dce7e3' },
      postcard: { bg: '#fcfaf4', card: '#ffffff', ink: '#252420', muted: '#6e6a61', accent: '#9c4c27', pillBg: '#f6eadb', border: '#e8e2d5' },
      film: { bg: '#131d1e', card: '#1b292b', ink: '#edf4f2', muted: '#99b0ac', accent: '#3ac4ac', pillBg: 'rgba(58,196,172,0.18)', border: '#293d3f' }
    };
    const th = themes[posterStyle] || themes.forest;

    const paint = (img) => {
      ctx.fillStyle = th.bg;
      ctx.fillRect(0, 0, W, H);

      // Cover photo area
      const pad = posterStyle === 'postcard' ? 36 : 0;
      const imgW = W - pad * 2;
      const imgH = 490;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(pad, pad, imgW, imgH, posterStyle === 'postcard' ? 20 : 0);
      ctx.clip();
      if (img) {
        const scale = Math.max(imgW / img.width, imgH / img.height);
        const dw = img.width * scale, dh = img.height * scale;
        ctx.drawImage(img, pad + (imgW - dw) / 2, pad + (imgH - dh) / 2, dw, dh);
      } else {
        ctx.fillStyle = '#20554c';
        ctx.fillRect(pad, pad, imgW, imgH);
      }
      const grad = ctx.createLinearGradient(0, pad, 0, pad + imgH);
      grad.addColorStop(0, 'rgba(8,28,28,0.42)');
      grad.addColorStop(0.5, 'rgba(8,28,28,0.06)');
      grad.addColorStop(1, 'rgba(8,28,28,0.72)');
      ctx.fillStyle = grad;
      ctx.fillRect(pad, pad, imgW, imgH);

      // Top brand tag
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.font = '700 24px -apple-system, "PingFang SC", sans-serif';
      ctx.fillText('▲ 路友旅行 · 路线分享卡', pad + 34, pad + 52);

      // Duration pill
      const badge = `${dur} · ${r.theme} · ${r.area}`;
      ctx.font = '600 22px -apple-system, "PingFang SC", sans-serif';
      const bw = ctx.measureText(badge).width + 34;
      ctx.fillStyle = 'rgba(13,44,41,0.72)';
      ctx.beginPath();
      ctx.roundRect(pad + 34, pad + imgH - 134, bw, 40, 20);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.fillText(badge, pad + 51, pad + imgH - 107);

      // Route Title over photo
      ctx.font = '700 42px "Songti SC", Georgia, serif';
      ctx.fillStyle = '#fff';
      ctx.fillText(r.name, pad + 34, pad + imgH - 46, imgW - 68);
      ctx.restore();

      // Main Card Body
      const cardY = pad + imgH + (posterStyle === 'postcard' ? 24 : -24);
      const cardX = 32;
      const cardW = W - 64;
      const cardH = H - cardY - 32;
      ctx.fillStyle = th.card;
      ctx.strokeStyle = th.border;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(cardX, cardY, cardW, cardH, 24);
      ctx.fill();
      ctx.stroke();

      let y = cardY + 46;
      ctx.fillStyle = th.accent;
      ctx.font = '600 22px -apple-system, "PingFang SC", sans-serif';
      ctx.fillText(`途经 · ${r.stops}`, cardX + 34, y, cardW - 68);

      y += 38;
      ctx.fillStyle = th.muted;
      ctx.font = '400 22px -apple-system, "PingFang SC", sans-serif';
      for (const ln of wrapLines(ctx, r.intro, cardW - 68, 2)) {
        ctx.fillText(ln, cardX + 34, y);
        y += 33;
      }

      y += 18;
      ctx.strokeStyle = th.border;
      ctx.beginPath();
      ctx.moveTo(cardX + 34, y);
      ctx.lineTo(cardX + cardW - 34, y);
      ctx.stroke();

      y += 40;
      ctx.fillStyle = th.ink;
      ctx.font = '700 23px -apple-system, "PingFang SC", sans-serif';
      ctx.fillText('逐日行程速览', cardX + 34, y);

      y += 38;
      r.plan.slice(0, 4).forEach(([t, d], idx) => {
        ctx.fillStyle = th.pillBg;
        ctx.beginPath();
        ctx.roundRect(cardX + 34, y - 22, 54, 30, 8);
        ctx.fill();
        ctx.fillStyle = th.accent;
        ctx.font = '700 18px -apple-system, "PingFang SC", sans-serif';
        ctx.fillText(`D${idx + 1}`, cardX + 49, y - 1);

        ctx.fillStyle = th.ink;
        ctx.font = '600 21px -apple-system, "PingFang SC", sans-serif';
        ctx.fillText(t, cardX + 102, y - 1, cardW - 140);

        ctx.fillStyle = th.muted;
        ctx.font = '400 18px -apple-system, "PingFang SC", sans-serif';
        ctx.fillText(d, cardX + 102, y + 25, cardW - 140);
        y += 62;
      });

      // Footer strip with stylized QR mark
      const footY = cardY + cardH - 96;
      ctx.strokeStyle = th.border;
      ctx.beginPath();
      ctx.moveTo(cardX + 34, footY - 14);
      ctx.lineTo(cardX + cardW - 34, footY - 14);
      ctx.stroke();

      ctx.fillStyle = th.ink;
      ctx.font = '600 21px -apple-system, "PingFang SC", sans-serif';
      ctx.fillText('路友旅行小程序 · 扫码查看逐日行程', cardX + 34, footY + 24);
      ctx.fillStyle = th.muted;
      ctx.font = '400 17px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText(path, cardX + 34, footY + 54);

      // Decorative QR-like geometric badge
      const qx = cardX + cardW - 106, qy = footY - 2, qs = 70;
      ctx.fillStyle = th.pillBg;
      ctx.beginPath();
      ctx.roundRect(qx, qy, qs, qs, 12);
      ctx.fill();
      ctx.fillStyle = th.accent;
      const pattern = [
        [1,1,1,0,1,1,1],
        [1,0,1,0,1,0,1],
        [1,1,1,0,1,1,1],
        [0,0,0,1,0,1,0],
        [1,1,0,1,1,0,1],
        [1,0,1,0,0,1,0],
        [1,1,1,0,1,0,1]
      ];
      pattern.forEach((row, ry) => row.forEach((cell, rx) => {
        if (cell) ctx.fillRect(qx + 10 + rx * 7, qy + 10 + ry * 7, 5.5, 5.5);
      }));
    };

    const img = new Image();
    img.onload = () => paint(img);
    img.onerror = () => paint(null);
    img.src = mediaSrc(r.photos[0]);
  }

  /* Bind Global Controls */
  $$('#adminNav button').forEach(b => b.addEventListener('click', () => {
    adminModule = b.dataset.module;
    renderAdmin();
  }));

  $('#resetDemoBtn').addEventListener('click', () => {
    state = clone(DEFAULT_STATE);
    selectedRouteId = state.routes[0].id;
    channelTopic = '';
    mpDetailRouteId = null;
    mpTab = 'home';
    mpHeroIdx = 0;
    try { localStorage.removeItem(STORAGE_KEY); } catch {}
    renderAdmin();
    renderLiveMobile();
    toast('已恢复三条参考线路与默认演示数据');
  });

  $('#openPosterBtn').addEventListener('click', () => openPosterModal(mpDetailRouteId || selectedRouteId));
  $('#phonePosterBtn').addEventListener('click', () => openPosterModal(mpDetailRouteId || selectedRouteId));
  $('#introPosterBtn').addEventListener('click', () => openPosterModal(selectedRouteId));
  $('#closePosterBtn').addEventListener('click', closePosterModal);
  posterModal.addEventListener('click', e => { if (e.target === posterModal) closePosterModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !posterModal.classList.contains('hidden')) closePosterModal(); });

  posterRouteSelect.addEventListener('change', () => {
    posterRouteId = posterRouteSelect.value;
    renderPoster();
  });
  $$('#posterStylePills button').forEach(b => b.addEventListener('click', () => {
    posterStyle = b.dataset.style;
    $$('#posterStylePills button').forEach(x => x.classList.toggle('active', x === b));
    renderPoster();
  }));
  $('#copyShareBtn').addEventListener('click', () => copyText(posterShareText.value, '已复制路线分享文案与路径'));
  $('#downloadPosterBtn').addEventListener('click', () => {
    const r = routeById(posterRouteId);
    const link = document.createElement('a');
    link.download = `路友旅行-${r.id}-路线海报.png`;
    link.href = posterCanvas.toDataURL('image/png');
    link.click();
    toast('已开始下载路线 PNG 海报');
  });

  /* Initial Render */
  setViewMode(viewMode);
  renderAdmin();
  renderLiveMobile();
})();
