'use strict';

window.FUSHENG_DIRECTOR = (function () {
  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Bespoke historically atmospheric SVG artwork per era & per act (lobby | act1 | act2 | finale)
  function renderStageSVG(world, phase, opts = {}) {
    const p = world.palette;
    const step = opts.step ?? 0;
    const boost = phase === 'finale' ? 1.24 : phase === 'act2' ? 1.12 : phase === 'act1' ? 1.06 : 1;
    const glowOp = Math.min(0.84, 0.46 * boost).toFixed(2);

    // 1. 公元前 206 年 · 鸿门宴（军帐、铜灯、玉玦、交错剑影）
    if (world.id === 'hongmen-banquet') {
      const swordAngle = phase === 'act2' ? 22 : phase === 'act1' ? 8 + step * 3 : 0;
      const fireR = phase === 'finale' ? 190 : 155 + step * 8;
      return `<svg viewBox="0 0 560 540" role="img" aria-label="公元前 206 年 鸿门宴舞台画面">
        <defs>
          <linearGradient id="hm-bg" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${p.bgTop}"/><stop offset=".68" stop-color="${p.bgMid}"/><stop offset="1" stop-color="${p.bgLow}"/></linearGradient>
          <radialGradient id="hm-fire"><stop stop-color="#ffcf82" stop-opacity="${glowOp}"/><stop offset=".55" stop-color="${p.glow}" stop-opacity=".26"/><stop offset="1" stop-color="${p.bgLow}" stop-opacity="0"/></radialGradient>
        </defs>
        <rect width="560" height="540" fill="url(#hm-bg)"/>
        <!-- Military tent canopy -->
        <path d="M0 0H560V126Q420 74 280 110Q140 74 0 126Z" fill="#1b0d12"/>
        <path d="M0 126Q140 74 280 110Q420 74 560 126" fill="none" stroke="${p.gold}" stroke-opacity=".45" stroke-width="2"/>
        <path d="M90 0L46 420M470 0L514 420" stroke="#3a161c" stroke-width="10"/>
        <circle cx="280" cy="240" r="${fireR}" fill="url(#hm-fire)"/>
        <!-- Jade Jue (玉玦 — open ring signal) -->
        <g transform="translate(280 198)">
          <circle r="78" fill="none" stroke="${p.gold}" stroke-opacity=".28" stroke-width="1.2" stroke-dasharray="6 5"/>
          <path d="M 38 -34 A 51 51 0 1 0 47 -16" fill="none" stroke="#e9d29c" stroke-width="14" stroke-linecap="round"/>
          <path d="M 38 -34 A 51 51 0 1 0 47 -16" fill="none" stroke="#fff4d2" stroke-width="3" stroke-linecap="round" opacity=".6"/>
        </g>
        <!-- Crossed Qin/Han sword shadows -->
        <g transform="translate(280 265)" opacity=".76">
          <g transform="rotate(${-28 - swordAngle * 0.4})">
            <path d="M-4 -120L0 -138L4 -120L5 58H-5Z" fill="#d9c6b0" opacity=".42"/>
            <rect x="-18" y="56" width="36" height="6" rx="2" fill="${p.gold}"/>
            <rect x="-4" y="62" width="8" height="28" rx="2" fill="#462024"/>
          </g>
          <g transform="rotate(${28 + swordAngle * 0.4})">
            <path d="M-4 -120L0 -138L4 -120L5 58H-5Z" fill="#f3b184" opacity=".36"/>
            <rect x="-18" y="56" width="36" height="6" rx="2" fill="${p.gold}"/>
            <rect x="-4" y="62" width="8" height="28" rx="2" fill="#462024"/>
          </g>
        </g>
        <!-- Low banquet tables & bronze cups -->
        <rect x="64" y="362" width="164" height="16" rx="4" fill="#2e161a" stroke="${p.gold}" stroke-opacity=".35"/>
        <rect x="332" y="362" width="164" height="16" rx="4" fill="#2e161a" stroke="${p.gold}" stroke-opacity=".35"/>
        <path d="M130 362L136 334H156L162 362Z M402 362L408 334H428L434 362Z" fill="${p.gold}" opacity=".75"/>
        <rect x="0" y="400" width="560" height="140" fill="#120b0f"/>
      </svg>`;
    }

    // 2. 1070 年 · 熙宁变法御前廷议（垂拱殿朱柱、屏风山水、奏章青烟）
    if (world.id === 'xining-court') {
      const scrollLift = phase === 'act1' ? step * 5 : phase === 'act2' ? 20 : 0;
      return `<svg viewBox="0 0 560 540" role="img" aria-label="1070 年 熙宁变法御前廷议舞台画面">
        <defs>
          <linearGradient id="xn-bg" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${p.bgTop}"/><stop offset=".68" stop-color="${p.bgMid}"/><stop offset="1" stop-color="${p.bgLow}"/></linearGradient>
          <radialGradient id="xn-sun"><stop stop-color="#f7dca3" stop-opacity="${glowOp}"/><stop offset="1" stop-color="${p.bgLow}" stop-opacity="0"/></radialGradient>
        </defs>
        <rect width="560" height="540" fill="url(#xn-bg)"/>
        <circle cx="280" cy="210" r="200" fill="url(#xn-sun)"/>
        <!-- Song imperial palace screen (屏风) -->
        <g stroke="${p.gold}" stroke-opacity=".42" fill="#182a2e">
          <rect x="128" y="96" width="96" height="256" rx="4"/>
          <rect x="232" y="84" width="96" height="268" rx="4"/>
          <rect x="336" y="96" width="96" height="256" rx="4"/>
        </g>
        <!-- Ink wash mountain silhouette inside screen -->
        <path d="M132 320L178 242L218 286L278 206L324 274L374 226L428 320V350H132Z" fill="#2c5354" opacity=".78"/>
        <path d="M132 332L194 276L252 308L306 254L384 304L428 286V350H132Z" fill="#1f3b3e"/>
        <!-- Vermilion palace columns -->
        <rect x="44" y="0" width="38" height="440" fill="#6b2a2a"/>
        <rect x="478" y="0" width="38" height="440" fill="#6b2a2a"/>
        <rect x="0" y="0" width="560" height="36" fill="#211c20"/>
        <!-- Memorial scrolls (奏章) -->
        <g transform="translate(0 ${-scrollLift})">
          <rect x="156" y="294" width="106" height="62" rx="4" fill="#f3e6cb" stroke="#b6935f"/>
          <path d="M172 308H246M172 320H234M172 332H242" stroke="#6f533c" stroke-width="2" stroke-linecap="round"/>
          <rect x="298" y="294" width="106" height="62" rx="4" fill="#e8dcc4" stroke="#b6935f"/>
          <path d="M314 308H388M314 320H374M314 332H382" stroke="#425e5c" stroke-width="2" stroke-linecap="round"/>
        </g>
        <!-- Imperial steps -->
        <rect x="0" y="380" width="560" height="160" fill="#10181d"/>
        <path d="M90 380H470M60 404H500" stroke="${p.gold}" stroke-opacity=".34" stroke-width="2"/>
      </svg>`;
    }

    // 3. 1610 年 · 威尼斯望远镜之夜（木星四颗伽利略卫星、铜望远镜、圣马可钟楼）
    if (world.id === 'venice-1610') {
      const moonShift = phase === 'act1' ? step * 7 : phase === 'act2' ? 28 : 0;
      return `<svg viewBox="0 0 560 540" role="img" aria-label="1610 年 威尼斯望远镜之夜舞台画面">
        <defs>
          <linearGradient id="vn-bg" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${p.bgTop}"/><stop offset=".68" stop-color="${p.bgMid}"/><stop offset="1" stop-color="${p.bgLow}"/></linearGradient>
          <radialGradient id="vn-glow"><stop stop-color="#ffe5a3" stop-opacity="${glowOp}"/><stop offset="1" stop-color="${p.bgLow}" stop-opacity="0"/></radialGradient>
          <pattern id="vn-stars" width="96" height="96" patternUnits="userSpaceOnUse"><g fill="#dce9ff"><circle cx="16" cy="20" r=".9"/><circle cx="72" cy="40" r="1.2"/><circle cx="44" cy="76" r=".8"/></g></pattern>
        </defs>
        <rect width="560" height="540" fill="url(#vn-bg)"/>
        <rect width="560" height="360" fill="url(#vn-stars)"/>
        <!-- Jupiter & 4 Galilean Moons orbital view -->
        <circle cx="370" cy="166" r="150" fill="url(#vn-glow)"/>
        <circle cx="370" cy="166" r="118" fill="none" stroke="#9fd8f0" stroke-opacity=".35" stroke-dasharray="4 5"/>
        <line x1="226" y1="204" x2="514" y2="128" stroke="#f3be6d" stroke-opacity=".45" stroke-width="1.3"/>
        <circle cx="370" cy="166" r="24" fill="#f3be6d"/>
        <path d="M348 160H392M350 171H390" stroke="#c27a3e" stroke-width="3" opacity=".6"/>
        <!-- 4 Galilean satellites -->
        <circle cx="${278 + moonShift * 0.4}" cy="190" r="4.5" fill="#fff5d6"/>
        <circle cx="${320 + moonShift * 0.3}" cy="179" r="5.5" fill="#d3f0ff"/>
        <circle cx="${428 - moonShift * 0.3}" cy="151" r="5" fill="#fff5d6"/>
        <circle cx="${474 - moonShift * 0.4}" cy="139" r="4" fill="#ffd999"/>
        <!-- Venice Campanile & domes silhouette -->
        <g fill="#0e1428">
          <path d="M40 398V230L56 176L72 230V398Z"/>
          <path d="M98 398V324Q132 280 166 324V398Z"/>
          <path d="M176 398V344Q202 314 228 344V398Z"/>
          <rect x="0" y="388" width="560" height="152"/>
        </g>
        <!-- Brass Galilean telescope on balcony -->
        <g transform="translate(150 328) rotate(-25)">
          <rect x="0" y="-11" width="168" height="22" rx="4" fill="#c98e49" stroke="#f7dca0" stroke-width="1.4"/>
          <rect x="164" y="-15" width="26" height="30" rx="4" fill="#e4b36a"/>
          <rect x="-22" y="-7" width="24" height="14" rx="3" fill="#8b5b2a"/>
        </g>
        <path d="M196 322L166 410M212 318L244 410" stroke="#9f7748" stroke-width="4" stroke-linecap="round"/>
      </svg>`;
    }

    // 4. 1927 年 · 第五届索尔维会议（布鲁塞尔黑板、双缝干涉波纹、金色沙龙吊灯）
    if (world.id === 'solvay-1927') {
      const wavePhase = phase === 'act1' ? step * 10 : phase === 'act2' ? 36 : 0;
      return `<svg viewBox="0 0 560 540" role="img" aria-label="1927 年 第五届索尔维会议舞台画面">
        <defs>
          <linearGradient id="sv-bg" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${p.bgTop}"/><stop offset=".68" stop-color="${p.bgMid}"/><stop offset="1" stop-color="${p.bgLow}"/></linearGradient>
          <radialGradient id="sv-lamp"><stop stop-color="#ffe2a6" stop-opacity="${glowOp}"/><stop offset="1" stop-color="${p.bgLow}" stop-opacity="0"/></radialGradient>
        </defs>
        <rect width="560" height="540" fill="url(#sv-bg)"/>
        <!-- Salon chalkboard frame -->
        <rect x="44" y="76" width="472" height="292" rx="10" fill="#141a24" stroke="#9b7b4f" stroke-width="4"/>
        <circle cx="280" cy="210" r="190" fill="url(#sv-lamp)"/>
        <!-- Double-slit interference arcs -->
        <g fill="none" stroke="#94d5df" stroke-opacity=".46" stroke-width="1.4">
          <circle cx="176" cy="186" r="${36 + (wavePhase % 16)}"/>
          <circle cx="176" cy="186" r="${70 + (wavePhase % 16)}"/>
          <circle cx="176" cy="186" r="${106 + (wavePhase % 16)}"/>
          <circle cx="176" cy="258" r="${36 + (wavePhase % 16)}"/>
          <circle cx="176" cy="258" r="${70 + (wavePhase % 16)}"/>
          <circle cx="176" cy="258" r="${106 + (wavePhase % 16)}"/>
        </g>
        <!-- Slit barrier -->
        <path d="M176 112V170M176 202V242M176 274V334" stroke="#f1c26b" stroke-width="4" stroke-linecap="round"/>
        <!-- Probability bell curve on right of blackboard -->
        <path d="M350 320Q392 316 408 260Q424 176 440 260Q456 316 492 320" fill="none" stroke="#f1c26b" stroke-width="2.6"/>
        <!-- Chalk equations -->
        <text x="348" y="138" fill="#dce7f5" font-size="18" font-family="Georgia, serif" opacity=".82">Δx · Δp ≥ ħ / 2</text>
        <text x="348" y="168" fill="#94d5df" font-size="14" font-family="Georgia, serif" opacity=".72">E = hν   ·   ψ(x, t)</text>
        <text x="72" y="114" fill="#f1c26b" font-size="11" letter-spacing="2" opacity=".78">SOLVAY V · BRUXELLES 1927</text>
        <rect x="0" y="392" width="560" height="148" fill="#0f101a"/>
      </svg>`;
    }

    // 5. 1970 年 · 阿波罗 13 号休斯敦控制室（地月自由返回 8 字轨迹、12A 电力表、任务大屏）
    const ampFill = phase === 'finale' ? 11.4 : phase === 'act2' ? 11.8 : 10.6 + step * 0.3;
    const barW = Math.round((ampFill / 15) * 160);
    return `<svg viewBox="0 0 560 540" role="img" aria-label="1970 年 阿波罗 13 号休斯敦控制室舞台画面">
      <defs>
        <linearGradient id="ap-bg" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${p.bgTop}"/><stop offset=".68" stop-color="${p.bgMid}"/><stop offset="1" stop-color="${p.bgLow}"/></linearGradient>
        <radialGradient id="ap-glow"><stop stop-color="#7fe2ce" stop-opacity="${glowOp}"/><stop offset="1" stop-color="${p.bgLow}" stop-opacity="0"/></radialGradient>
        <pattern id="ap-grid" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0V28" fill="none" stroke="#7fe2ce" stroke-opacity=".09" stroke-width="1"/></pattern>
      </defs>
      <rect width="560" height="540" fill="url(#ap-bg)"/>
      <rect x="36" y="72" width="488" height="296" rx="10" fill="#09151d" stroke="#4db8b0" stroke-opacity=".48" stroke-width="2"/>
      <rect x="42" y="78" width="476" height="284" rx="6" fill="url(#ap-grid)"/>
      <circle cx="160" cy="218" r="120" fill="url(#ap-glow)"/>
      <!-- Earth-Moon free-return figure-8 trajectory -->
      <path d="M162 218 C 218 114, 344 128, 404 196 C 434 230, 412 276, 378 264 C 314 242, 240 296, 162 218 Z" fill="none" stroke="#7fe2ce" stroke-width="2.4" stroke-dasharray="7 5"/>
      <!-- Earth -->
      <circle cx="154" cy="218" r="34" fill="#2d74b3" stroke="#9cd6ff" stroke-width="2"/>
      <path d="M138 206Q154 196 168 208Q162 228 144 232Z" fill="#63be8c" opacity=".82"/>
      <!-- Moon -->
      <circle cx="404" cy="214" r="18" fill="#d9d5c8" stroke="#fff7e2" stroke-width="1.5"/>
      <!-- Spacecraft blip -->
      <circle cx="${phase === 'finale' ? 196 : phase === 'act2' ? 276 : 368 - step * 24}" cy="${phase === 'finale' ? 242 : 254}" r="6" fill="#f3a15c"/>
      <!-- 12A Telemetry Gauge -->
      <text x="64" y="114" fill="#7fe2ce" font-size="11" font-family="ui-monospace, Menlo, monospace" letter-spacing="1.5">HOUSTON FLIGHT CONTROL · APOLLO 13</text>
      <text x="64" y="334" fill="#f3a15c" font-size="11" font-family="ui-monospace, Menlo, monospace">POWER LIMIT: ${ampFill.toFixed(1)}A / 12.0A MAX</text>
      <rect x="64" y="342" width="160" height="8" rx="4" fill="#172c36"/>
      <rect x="64" y="342" width="${barW}" height="8" rx="4" fill="#f3a15c"/>
      <text x="494" y="348" text-anchor="end" fill="#9cd6ff" font-size="11" font-family="ui-monospace, Menlo, monospace">FREE-RETURN TRAJECTORY</text>
      <rect x="0" y="394" width="560" height="146" fill="#081016"/>
    </svg>`;
  }

  // Interactive 4-seat historical character tension web SVG
  function renderRelationWebSVG(seats, castRoles, analysis, activeTurn = -1) {
    const coords = [
      { x: 112, y: 118 },
      { x: 328, y: 118 },
      { x: 328, y: 294 },
      { x: 112, y: 294 }
    ];
    const W = window.FUSHENG_WORLDS;
    const world = W.getWorld(analysis.currentWorldId || analysis.recommendedId);
    const labels = world.edgeLabels || ['线索互证', '理念交锋', '暗中试探', '信任共振', '主轴张力'];
    const pairs = [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [0, 2]
    ];

    const edgesSvg = pairs
      .map(([from, to], idx) => {
        const a = coords[from];
        const b = coords[to];
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;
        const hot = activeTurn === from || activeTurn === to;
        const lbl = labels[idx] || '张力牵引';
        return `<g>
          <line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${hot ? '#f3c677' : '#d8c5ae'}" stroke-opacity="${hot ? '0.88' : '0.32'}" stroke-width="${hot ? '2.2' : '1.3'}" stroke-dasharray="${idx === 4 ? '4 4' : ''}"/>
          <rect x="${mx - 36}" y="${my - 10}" width="72" height="20" rx="10" fill="#171623" stroke="${hot ? '#f3c677' : '#ffffff26'}"/>
          <text x="${mx}" y="${my + 4}" text-anchor="middle" fill="${hot ? '#ffe0a3' : '#c6bcc4'}" font-size="10">${esc(lbl)}</text>
        </g>`;
      })
      .join('');

    const nodesSvg = castRoles
      .map((r, i) => {
        const c = coords[i];
        const tInfo = W.TRAIT_MAP[r.trait];
        const color = tInfo ? tInfo.color : '#e4be7e';
        const isHot = activeTurn === i;
        return `<g>
          ${isHot ? `<circle cx="${c.x}" cy="${c.y}" r="45" fill="${color}" opacity=".18"/>` : ''}
          <circle cx="${c.x}" cy="${c.y}" r="33" fill="#1c1a28" stroke="${color}" stroke-width="${isHot ? '3' : '2'}"/>
          <text x="${c.x}" y="${c.y - 5}" text-anchor="middle" fill="#f7f0e6" font-size="12.5" font-weight="700">${esc(r.figureName)}</text>
          <text x="${c.x}" y="${c.y + 11}" text-anchor="middle" fill="${color}" font-size="10">${esc(r.alias)} 饰</text>
          <text x="${c.x}" y="${c.y + 49}" text-anchor="middle" fill="#d3c8c0" font-size="10">${esc(r.trait)} · ${esc(r.pressure)}</text>
        </g>`;
      })
      .join('');

    return `<svg viewBox="0 0 440 390" role="img" aria-label="导演 Agent 四人历史人物关系张力图">
      <rect width="440" height="390" rx="14" fill="#13121e" fill-opacity=".9" stroke="#e4be7e33"/>
      <text x="220" y="32" text-anchor="middle" fill="#e4be7e" font-size="11" letter-spacing="1.8">DIRECTOR CASTING · 历史人物张力图</text>
      <text x="220" y="52" text-anchor="middle" fill="#d5cac3" font-size="12">${esc(world.era)} · ${esc(world.title)}（${esc(analysis.chemistryTitle)}）</text>
      ${edgesSvg}
      ${nodesSvg}
      <text x="220" y="372" text-anchor="middle" fill="#9e95a3" font-size="10.2">仅基于 4 张个人 Agent 性格底色卡完成选角，不触碰聊天记录</text>
    </svg>`;
  }

  // Illustrated Parallel-History Memory Capsule SVG Ticket
  function renderTicketSVG({ world, finale, consents, redacted, dateStr }) {
    const p = world.palette;
    const epilogue = redacted ? finale.epilogueRedacted : finale.epilogueFull;
    const wrapLine = (text, maxLen, maxLines = 3) => {
      const lines = [];
      let cur = '';
      for (const ch of text) {
        cur += ch;
        if (cur.length >= maxLen) {
          lines.push(cur);
          cur = '';
        }
      }
      if (cur) lines.push(cur);
      return lines.slice(0, maxLines);
    };
    const storyLines = wrapLine(finale.story, 28, 3);
    const epiLines = wrapLine(epilogue, 31, 2);

    const beatsRows = finale.beatsSummary
      .map((b, i) => {
        const y = 248 + i * 25;
        const leftTxt = redacted
          ? `${b.seatNo} 席 · [已脱敏] 饰 ${b.figureName}`
          : `${b.seatNo} 席 · ${b.alias} 饰 ${b.figureName}（${b.trait}）`;
        const rightTxt = redacted ? b.redactedAction : b.action.slice(0, 12);
        const agreed = consents[i];
        return `<g>
          <text x="34" y="${y}" fill="${redacted ? '#b8b0be' : '#f5ece0'}" font-size="11.5">${esc(leftTxt)}</text>
          <text x="362" y="${y}" text-anchor="end" fill="${p.gold}" font-size="11.5">${esc(rightTxt)}</text>
          <rect x="374" y="${y - 12}" width="62" height="17" rx="8.5" fill="${agreed ? '#274c3e' : '#2a2433'}" stroke="${agreed ? '#78d2a9' : '#ffffff26'}"/>
          <text x="405" y="${y}" text-anchor="middle" fill="${agreed ? '#b5f3d5' : '#968d9b'}" font-size="10">${agreed ? '✓ 已确认' : '待确认'}</text>
        </g>`;
      })
      .join('');

    const allAgreed = consents.every(Boolean);

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420" width="640" height="420" role="img" aria-label="浮生新戏历史同台纪念票">
      <defs>
        <linearGradient id="tk-bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${p.bgTop}"/><stop offset=".6" stop-color="${p.bgMid}"/><stop offset="1" stop-color="${p.bgLow}"/></linearGradient>
        <linearGradient id="tk-stub" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f7ebd5"/><stop offset="1" stop-color="#ead5b2"/></linearGradient>
      </defs>
      <rect width="640" height="420" rx="20" fill="url(#tk-bg)"/>
      <rect x="12" y="12" width="616" height="396" rx="14" fill="none" stroke="${p.gold}" stroke-opacity=".44"/>
      <path d="M462 12H614A14 14 0 0 1 628 26V394A14 14 0 0 1 614 408H462Z" fill="url(#tk-stub)"/>
      <line x1="462" y1="22" x2="462" y2="398" stroke="${p.bgLow}" stroke-width="2" stroke-dasharray="6 6" opacity=".5"/>
      <circle cx="462" cy="12" r="10" fill="#11111a"/>
      <circle cx="462" cy="408" r="10" fill="#11111a"/>
      <text x="34" y="42" fill="${p.gold}" font-size="11" font-weight="700" letter-spacing="1.8">FUSHENG NEW PLAY · 历史同台票根</text>
      <text x="436" y="42" text-anchor="end" fill="#e9dac3" font-size="11">${esc(world.era)} · ${esc(world.title)}</text>
      <text x="34" y="86" fill="#fbf4e8" font-size="29" font-weight="700" font-family="Songti SC, STSong, Georgia, serif">${esc(finale.endingTitle)}</text>
      <rect x="34" y="100" width="122" height="22" rx="11" fill="${p.accent}" fill-opacity=".24" stroke="${p.accent}" stroke-opacity=".62"/>
      <text x="95" y="115" text-anchor="middle" fill="#ffe6d0" font-size="11">分叉 · ${esc(finale.axisName)}</text>
      <rect x="166" y="100" width="148" height="22" rx="11" fill="#ffffff12" stroke="#ffffff33"/>
      <text x="240" y="115" text-anchor="middle" fill="#e6dccd" font-size="11">${redacted ? '隐私脱敏版 · 无个人化名' : '完整对照版 · 含化名底色'}</text>
      ${storyLines.map((ln, idx) => `<text x="34" y="${150 + idx * 21}" fill="#f1e6d8" font-size="13.5" font-family="Songti SC, STSong, serif">${esc(ln)}</text>`).join('')}
      <line x1="34" y1="220" x2="436" y2="220" stroke="${p.gold}" stroke-opacity=".3"/>
      ${beatsRows}
      <line x1="34" y1="344" x2="436" y2="344" stroke="${p.gold}" stroke-opacity=".3"/>
      ${epiLines.map((ln, idx) => `<text x="34" y="${364 + idx * 16}" fill="#cfc4bc" font-size="11">${esc(ln)}</text>`).join('')}
      <!-- Right stub -->
      <text x="545" y="52" text-anchor="middle" fill="#4f3328" font-size="10.5" font-weight="700" letter-spacing="1.6">${esc(world.yearLabel)} · HISTORY</text>
      <text x="545" y="80" text-anchor="middle" fill="#2a1b18" font-size="22" font-weight="700" font-family="Songti SC, STSong, serif">浮生新戏</text>
      <text x="545" y="102" text-anchor="middle" fill="#6d4c3d" font-size="11">${esc(dateStr)}</text>
      <line x1="484" y1="118" x2="606" y2="118" stroke="#8a6850" stroke-opacity=".4"/>
      <text x="545" y="142" text-anchor="middle" fill="#5e4135" font-size="11">平行历史抉择</text>
      <text x="545" y="164" text-anchor="middle" fill="#261714" font-size="12" font-weight="700">${esc(finale.choiceLabel.slice(0, 10))}</text>
      <text x="545" y="182" text-anchor="middle" fill="#261714" font-size="12" font-weight="700">${esc(finale.choiceLabel.slice(10, 20))}</text>
      <g transform="translate(545 268) rotate(-10)">
        <circle r="44" fill="none" stroke="${allAgreed ? '#9b2e3b' : '#9c8b78'}" stroke-width="2.5" stroke-dasharray="${allAgreed ? '' : '4 4'}"/>
        <circle r="36" fill="none" stroke="${allAgreed ? '#9b2e3b' : '#9c8b78'}" stroke-width="1"/>
        <text y="-6" text-anchor="middle" fill="${allAgreed ? '#9b2e3b' : '#8a7a68'}" font-size="12" font-weight="700">${allAgreed ? '四席共签' : '待全员同意'}</text>
        <text y="13" text-anchor="middle" fill="${allAgreed ? '#9b2e3b' : '#8a7a68'}" font-size="10">${consents.filter(Boolean).length} / 4 SEATS</text>
      </g>
      <text x="545" y="362" text-anchor="middle" fill="#6b4f41" font-size="10">默认不保存个人性格档案</text>
      <text x="545" y="378" text-anchor="middle" fill="#6b4f41" font-size="10">仅存经同意的同台纪念</text>
    </svg>`;
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  function exportTicketPNG(svgString, filename) {
    return new Promise((resolve, reject) => {
      const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 1280;
        canvas.height = 840;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, 1280, 840);
        URL.revokeObjectURL(url);
        canvas.toBlob((blob) => {
          if (!blob) return reject(new Error('PNG export failed'));
          downloadBlob(blob, filename);
          resolve();
        }, 'image/png');
      };
      img.onerror = (err) => {
        URL.revokeObjectURL(url);
        reject(err);
      };
      img.src = url;
    });
  }

  function exportTicketHTML(svgString, title, filename) {
    const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} · 浮生新戏历史同台票根</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;background:#11111a;color:#f5f0e6;font:14px/1.6 system-ui,sans-serif}figure{margin:0;max-width:760px;width:100%;text-align:center}svg{width:100%;height:auto;border-radius:18px;box-shadow:0 24px 60px #0008}figcaption{margin-top:14px;color:#b8aeb9}</style>
</head>
<body><figure>${svgString}<figcaption>浮生新戏 · 历史同台记忆票根（离线可永久收藏）</figcaption></figure></body>
</html>`;
    downloadBlob(new Blob([html], { type: 'text/html;charset=utf-8' }), filename);
  }

  // Optional BYOK OpenAI-compatible LLM Director (supports rewriting current historical scene OR freely picking ANY event in human history!)
  async function generateWithBYOK(config, world, seats, baseScript) {
    const endpoint = (config.endpoint || 'https://api.openai.com/v1/chat/completions').trim();
    const model = (config.model || 'gpt-4o-mini').trim();
    const apiKey = (config.apiKey || '').trim();
    if (!apiKey) throw new Error('未填写 API Key');

    const castDesc = seats
      .map((s, i) => `0${i + 1}席：化名=${s.alias}，性格底色=${s.trait}，高压反应=${s.pressure}，口头禅=${s.voice || '无'}，扮演边界=${s.limit}`)
      .join('\n');

    const freePick = Boolean(config.freeHistory);
    const systemPrompt = '你是《浮生新戏》的导演 Agent。你必须严格返回一段合法 JSON，不要输出任何解释或 Markdown。所有历史事件与历史人物必须是真实存在的历史事实。';
    const taskPrompt = freePick
      ? `请根据以下四位参与者的「性格底色」与「高压反应」，从整部真实人类历史中挑选一个最契合他们化学反应的真实历史名场面（可以是中外古今任意真实历史事件），并为每人分配一位真实在场的历史人物：`
      : `请以真实历史场景《${world.era} · ${world.title}》（${world.venue}：${world.premise}）为舞台，根据以下四位参与者的性格底色即时深化选角与剧本：`;

    const userPrompt = `${taskPrompt}\n${castDesc}\n\n请只返回 JSON，结构为：{"era":"年份（如 1600年）","title":"历史事件名（12字内）","venue":"真实地点","premise":"背景设定（75字内）","draftNote":"一句导演选史与选角说明（45字内）","twist":"第二幕历史转折广播（60字内）","realHistorySummary":"真实历史上的结局（75字内）","roles":[{"figureName":"真实历史人物名","roleTitle":"人物与身份（14字内）","whyCast":"性格底色→人物映射理由（45字内）","clue":"第一幕专属历史困境线索（80字内）","optALabel":"选择A（18字内）","optBLabel":"选择B（18字内）"}]}。roles 数组必须正好 4 项，与 01-04 席一一对应。`;

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        temperature: 0.78,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ]
      })
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const raw = data?.choices?.[0]?.message?.content || '';
    const match = raw.match(/\{[\s\S]*\}/);
    if (!match) throw new Error('模型未返回有效 JSON');
    const parsed = JSON.parse(match[0]);
    if (!Array.isArray(parsed.roles) || parsed.roles.length !== 4) {
      throw new Error('角色数组不足 4 项');
    }

    return {
      ...baseScript,
      source: 'byok-llm',
      era: freePick && parsed.era ? String(parsed.era).slice(0, 16) : baseScript.era,
      title: freePick && parsed.title ? String(parsed.title).slice(0, 18) : baseScript.title,
      venue: freePick && parsed.venue ? String(parsed.venue).slice(0, 24) : baseScript.venue,
      premise: freePick && parsed.premise ? String(parsed.premise).slice(0, 120) : baseScript.premise,
      realHistory: freePick && parsed.realHistorySummary
        ? { title: `真实历史结局（${parsed.era || baseScript.era}）`, summary: String(parsed.realHistorySummary).slice(0, 140) }
        : baseScript.realHistory,
      draftNote: String(parsed.draftNote || baseScript.draftNote).slice(0, 96),
      twist: String(parsed.twist || baseScript.twist).slice(0, 120),
      castRoles: baseScript.castRoles.map((r, i) => {
        const llm = parsed.roles[i] || {};
        const figName = String(llm.figureName || r.figureName).slice(0, 12);
        return {
          ...r,
          figureName: figName,
          roleTitle: String(llm.roleTitle || r.roleTitle).slice(0, 20),
          shortMap: `${r.trait}×${r.pressure} → ${figName}`,
          whyCast: String(llm.whyCast || r.whyCast).slice(0, 96),
          clue: String(llm.clue || r.clue).slice(0, 150),
          optA: { ...r.optA, label: String(llm.optALabel || r.optA.label).slice(0, 30) },
          optB: { ...r.optB, label: String(llm.optBLabel || r.optB.label).slice(0, 30) }
        };
      })
    };
  }

  return {
    renderStageSVG,
    renderRelationWebSVG,
    renderTicketSVG,
    exportTicketPNG,
    exportTicketHTML,
    generateWithBYOK
  };
})();
