'use strict';

window.FUSHENG_DIRECTOR = (function () {
  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Dynamic atmospheric stage SVG per world & per act (lobby | act1 | act2 | finale)
  function renderStageSVG(world, phase, opts = {}) {
    const p = world.palette;
    const step = opts.step ?? 0;
    const axis = opts.axis || '';
    const moodBoost = phase === 'finale' ? 1.25 : phase === 'act2' ? 1.12 : phase === 'act1' ? 1.05 : 1;
    const glowOpacity = Math.min(0.82, 0.42 * moodBoost).toFixed(2);
    const accent = axis === 'forward' ? '#8ce0d8' : axis === 'reveal' ? '#ffd98e' : axis === 'protect' ? '#f6b385' : p.accent;

    if (world.id === 'night-train') {
      const trainShift = phase === 'lobby' ? 0 : phase === 'act1' ? 12 + step * 10 : phase === 'act2' ? 54 : 84;
      const moonY = phase === 'finale' ? 156 : phase === 'act2' ? 174 : 196;
      const beamOpacity = phase === 'lobby' ? '0.18' : phase === 'finale' ? '0.42' : '0.28';
      return `<svg viewBox="0 0 560 540" role="img" aria-label="${esc(world.title)}舞台画面">
        <defs>
          <linearGradient id="fs-sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${p.bgTop}"/><stop offset=".72" stop-color="${p.bgMid}"/><stop offset="1" stop-color="${p.bgLow}"/></linearGradient>
          <linearGradient id="fs-moon" x1="0" y1="0" x2=".4" y2="1"><stop stop-color="#ffe7b8"/><stop offset="1" stop-color="${accent}"/></linearGradient>
          <radialGradient id="fs-aura"><stop stop-color="${p.glow}" stop-opacity="${glowOpacity}"/><stop offset="1" stop-color="${p.glow}" stop-opacity="0"/></radialGradient>
          <linearGradient id="fs-train" x2=".2" y2="1"><stop stop-color="#bd5a46"/><stop offset="1" stop-color="#3f1d30"/></linearGradient>
          <pattern id="fs-win" width="29" height="69" patternUnits="userSpaceOnUse"><rect width="19" height="28" x="4" y="7" rx="3" fill="#f3bd72"/><path d="M5 10H22" stroke="#fff3c7" stroke-width="3"/></pattern>
          <pattern id="fs-stars" width="110" height="120" patternUnits="userSpaceOnUse"><g fill="#ffe9bd"><circle cx="12" cy="18" r=".8"/><circle cx="72" cy="58" r="1.2"/><circle cx="33" cy="96" r="1"/><circle cx="96" cy="92" r=".7"/></g></pattern>
        </defs>
        <rect width="560" height="540" fill="url(#fs-sky)"/>
        <rect width="560" height="360" fill="url(#fs-stars)"/>
        <circle cx="395" cy="${moonY}" r="225" fill="url(#fs-aura)"/>
        <g stroke="#f0c48a" stroke-width=".9" opacity=".36" fill="none"><circle cx="395" cy="${moonY}" r="172"/><circle cx="395" cy="${moonY}" r="138"/><path d="M24 316L556 64"/></g>
        <circle cx="395" cy="${moonY}" r="106" fill="url(#fs-moon)"/>
        <g fill="#ffefc2"><path d="M236 158l3 13 13 3-13 3-3 13-3-13-13-3 13-3z"/><circle cx="468" cy="64" r="3.2"/><circle cx="328" cy="36" r="2.6"/></g>
        <path d="M0 326L114 274 164 294 244 246 278 258 364 214 390 228 432 198 480 222 544 190 560 198V540H0" fill="#8b4649"/>
        <path d="M0 282L76 244 220 318 286 294 362 254 414 264 510 218 560 244V540H0" fill="#523146"/>
        <path d="M0 328L130 305 251 366 348 302 418 326 516 266 560 286V540H0" fill="#2a2137"/>
        <g transform="translate(${trainShift - 24} 280) rotate(9)">
          <path fill="#130f21" d="M-20 50L390 50Q418 50 430 96L-18 106Z"/>
          <path d="M-20 33H386Q406 33 409 54L414 86Q415 106 393 108H-20" fill="url(#fs-train)"/>
          <path fill="#1c1827" d="M-20 37V27H388Q413 27 415 56L419 98H401L393 46Q391 37 370 37Z"/>
          <rect x="-15" y="43" width="366" height="52" fill="#251931"/>
          <rect x="-12" y="47" width="356" height="40" fill="url(#fs-win)" transform="translate(0 -20)"/>
          <rect x="364" y="50" width="28" height="28" rx="5" fill="#ffd891"/><path d="M-12 92H396" stroke="#fbb86b" stroke-width="3"/>
          <circle cx="412" cy="83" r="8" fill="#fff0c0"/>
        </g>
        <path d="M0 392L420 468 560 456V540H0" fill="#131220"/>
        <path d="M0 392Q320 456 560 470" fill="none" stroke="#f6b17b" stroke-width="3"/>
        <path d="M${370 + trainShift * 0.5} 438L560 390V458Z" fill="#ffd385" opacity="${beamOpacity}"/>
      </svg>`;
    }

    if (world.id === 'rain-bookstore') {
      const lampR = phase === 'finale' ? 195 : phase === 'act2' ? 168 : 148;
      const rainOpacity = phase === 'finale' ? '0.16' : '0.42';
      return `<svg viewBox="0 0 560 540" role="img" aria-label="${esc(world.title)}舞台画面">
        <defs>
          <linearGradient id="bs-sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${p.bgTop}"/><stop offset=".65" stop-color="${p.bgMid}"/><stop offset="1" stop-color="${p.bgLow}"/></linearGradient>
          <radialGradient id="bs-lamp"><stop stop-color="#ffdca0" stop-opacity="${glowOpacity}"/><stop offset=".55" stop-color="${accent}" stop-opacity=".22"/><stop offset="1" stop-color="${p.bgLow}" stop-opacity="0"/></radialGradient>
          <pattern id="bs-rain" width="34" height="48" patternUnits="userSpaceOnUse"><path d="M24 2L14 26M8 22L2 38" stroke="#b9e2d8" stroke-width="1.1" stroke-linecap="round" opacity="${rainOpacity}"/></pattern>
        </defs>
        <rect width="560" height="540" fill="url(#bs-sky)"/>
        <rect x="46" y="72" width="468" height="270" rx="14" fill="#17282b" stroke="#5c847d" stroke-opacity=".45" stroke-width="2"/>
        <rect x="54" y="80" width="452" height="254" rx="10" fill="url(#bs-rain)"/>
        <path d="M280 80V334M54 206H506" stroke="#42635f" stroke-width="3"/>
        <circle cx="280" cy="285" r="${lampR}" fill="url(#bs-lamp)"/>
        <g opacity=".9">
          <rect x="40" y="348" width="480" height="192" fill="#141e20"/>
          <rect x="64" y="328" width="34" height="118" rx="3" fill="#6f4339"/>
          <rect x="102" y="344" width="26" height="102" rx="3" fill="#3a605b"/>
          <rect x="132" y="318" width="32" height="128" rx="3" fill="#9c6a43"/>
          <rect x="168" y="352" width="28" height="94" rx="3" fill="#46556b"/>
          <rect x="372" y="334" width="30" height="112" rx="3" fill="#7d4a44"/>
          <rect x="406" y="316" width="36" height="130" rx="3" fill="#3b5b58"/>
          <rect x="446" y="346" width="28" height="100" rx="3" fill="#a87c4f"/>
          <rect x="478" y="330" width="22" height="116" rx="3" fill="#52465e"/>
        </g>
        <path d="M280 72V188" stroke="#d9bc86" stroke-width="2.5"/>
        <path d="M242 214Q280 182 318 214Z" fill="#d9975b" stroke="#f5d89e" stroke-width="1.5"/>
        <ellipse cx="280" cy="216" rx="22" ry="7" fill="#fff0c6"/>
        <rect x="206" y="388" width="148" height="58" rx="6" fill="#233134" stroke="#85a69c" stroke-opacity=".35"/>
        <rect x="228" y="370" width="104" height="24" rx="3" fill="#f3e6cc" transform="rotate(-3 280 382)"/>
        <path d="M244 378H314M244 385H296" stroke="#9b7b58" stroke-width="2" stroke-linecap="round"/>
        <path d="M38 446H522" stroke="#d8b680" stroke-opacity=".45" stroke-width="3"/>
      </svg>`;
    }

    // Vol.03 blackout-roof
    const signalPulse = phase === 'lobby' ? 1 : phase === 'act1' ? 2 + step : phase === 'act2' ? 5 : 6;
    const windows = [];
    for (let i = 0; i < 6; i++) {
      const lit = i < signalPulse;
      const wx = 342 + (i % 3) * 46;
      const wy = 232 + Math.floor(i / 3) * 44;
      windows.push(`<rect x="${wx}" y="${wy}" width="24" height="26" rx="3" fill="${lit ? '#ffd978' : '#1b2340'}" opacity="${lit ? '0.92' : '0.7'}"/>`);
    }
    return `<svg viewBox="0 0 560 540" role="img" aria-label="${esc(world.title)}舞台画面">
      <defs>
        <linearGradient id="rf-sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${p.bgTop}"/><stop offset=".68" stop-color="${p.bgMid}"/><stop offset="1" stop-color="${p.bgLow}"/></linearGradient>
        <radialGradient id="rf-glow"><stop stop-color="${accent}" stop-opacity="${glowOpacity}"/><stop offset="1" stop-color="${p.bgLow}" stop-opacity="0"/></radialGradient>
        <pattern id="rf-stars" width="90" height="90" patternUnits="userSpaceOnUse"><g fill="#dce9ff"><circle cx="14" cy="18" r=".9"/><circle cx="62" cy="34" r="1.3"/><circle cx="38" cy="72" r=".8"/><circle cx="80" cy="64" r="1.1"/></g></pattern>
      </defs>
      <rect width="560" height="540" fill="url(#rf-sky)"/>
      <rect width="560" height="330" fill="url(#rf-stars)"/>
      <path d="M50 130Q250 40 520 112" stroke="#8ce0d8" stroke-opacity=".22" stroke-width="26" fill="none" stroke-linecap="round"/>
      <circle cx="150" cy="326" r="158" fill="url(#rf-glow)"/>
      <g fill="#121830">
        <rect x="28" y="238" width="94" height="220"/>
        <rect x="136" y="276" width="84" height="182"/>
        <rect x="234" y="252" width="72" height="206"/>
        <rect x="322" y="204" width="166" height="254" rx="4"/>
        <rect x="496" y="264" width="54" height="194"/>
      </g>
      ${windows.join('')}
      <path d="M168 338L350 246" stroke="#ffd978" stroke-width="2" stroke-dasharray="6 7" opacity="${phase === 'lobby' ? '0.35' : '0.85'}"/>
      <path d="M0 398H560V540H0Z" fill="#0d1120"/>
      <path d="M0 398H560" stroke="#8ce0d8" stroke-opacity=".45" stroke-width="2.5"/>
      <g stroke="#5b70a8" stroke-width="2" opacity=".7">
        <path d="M40 398V358M120 398V358M200 398V358M280 398V358M360 398V358M440 398V358M520 398V358M0 364H560"/>
      </g>
      <circle cx="150" cy="346" r="11" fill="#ffe49e"/>
      <rect x="142" y="357" width="16" height="26" rx="4" fill="#2d3b66" stroke="#ffd978" stroke-width="1.5"/>
    </svg>`;
  }

  // Interactive 4-seat relationship tension web SVG
  function renderRelationWebSVG(seats, castRoles, analysis, activeTurn = -1) {
    const coords = [
      { x: 118, y: 116 },
      { x: 322, y: 116 },
      { x: 322, y: 296 },
      { x: 118, y: 296 }
    ];
    const traitColors = { '掌舵': '#e88b72', '观察': '#86c8bc', '即兴': '#e8c468', '守护': '#9db4ec' };
    const edgesSvg = analysis.edges
      .map((e) => {
        const a = coords[e.from];
        const b = coords[e.to];
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;
        const hot = activeTurn === e.from || activeTurn === e.to;
        return `<g>
          <line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${hot ? '#f3c677' : '#d8c5ae'}" stroke-opacity="${hot ? '0.85' : '0.32'}" stroke-width="${hot ? '2.2' : '1.3'}" stroke-dasharray="${e.from === 0 && e.to === 2 ? '4 4' : ''}"/>
          <rect x="${mx - 30}" y="${my - 10}" width="60" height="20" rx="10" fill="#181724" stroke="${hot ? '#f3c677' : '#ffffff26'}"/>
          <text x="${mx}" y="${my + 4}" text-anchor="middle" fill="${hot ? '#ffe0a3' : '#c6bcc4'}" font-size="10">${esc(e.label)}</text>
        </g>`;
      })
      .join('');

    const nodesSvg = seats
      .map((s, i) => {
        const c = coords[i];
        const color = traitColors[s.trait] || '#e4be7e';
        const roleName = castRoles[i] ? castRoles[i].roleTitle : s.trait;
        const isHot = activeTurn === i;
        return `<g>
          ${isHot ? `<circle cx="${c.x}" cy="${c.y}" r="42" fill="${color}" opacity=".18"/>` : ''}
          <circle cx="${c.x}" cy="${c.y}" r="30" fill="#1d1b29" stroke="${color}" stroke-width="${isHot ? '3' : '2'}"/>
          <text x="${c.x}" y="${c.y - 4}" text-anchor="middle" fill="#f7f0e6" font-size="13" font-weight="700">${esc(s.alias)}</text>
          <text x="${c.x}" y="${c.y + 13}" text-anchor="middle" fill="${color}" font-size="10">${esc(s.trait)} · ${esc(s.object)}</text>
          <text x="${c.x}" y="${c.y + 46}" text-anchor="middle" fill="#d3c8c0" font-size="10.5">${esc(roleName.slice(0, 9))}</text>
        </g>`;
      })
      .join('');

    return `<svg viewBox="0 0 440 390" role="img" aria-label="中控导演四人关系张力图">
      <rect width="440" height="390" rx="14" fill="#141320" fill-opacity=".86" stroke="#e4be7e33"/>
      <text x="220" y="34" text-anchor="middle" fill="#e4be7e" font-size="11" letter-spacing="2">CENTRAL DIRECTOR · 群像关系张力图</text>
      <text x="220" y="54" text-anchor="middle" fill="#d5cac3" font-size="12">${esc(analysis.chemistryTitle)}</text>
      ${edgesSvg}
      ${nodesSvg}
      <text x="220" y="370" text-anchor="middle" fill="#9e95a3" font-size="10.5">只读取授权叙事卡的 5 项创作线索，不触碰私人聊天记录</text>
    </svg>`;
  }

  // Illustrated Memory Capsule SVG Ticket (with live consent stamps & privacy redaction preview)
  function renderTicketSVG({ world, finale, consents, redacted, dateStr }) {
    const p = world.palette;
    const epilogue = redacted ? finale.epilogueRedacted : finale.epilogueFull;
    const wrapLine = (text, maxLen) => {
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
      return lines.slice(0, 3);
    };
    const storyLines = wrapLine(finale.story, 28);
    const epiLines = wrapLine(epilogue, 31);

    const beatsRows = finale.beatsSummary
      .map((b, i) => {
        const y = 248 + i * 25;
        const leftTxt = redacted ? `${b.seatNo} 席 · [已脱敏化名]` : `${b.seatNo} 席 · ${b.alias}（${b.object}）`;
        const rightTxt = redacted ? b.redactedAction : b.action.slice(0, 14);
        const agreed = consents[i];
        return `<g>
          <text x="34" y="${y}" fill="${redacted ? '#b8b0be' : '#f5ece0'}" font-size="12">${esc(leftTxt)}</text>
          <text x="358" y="${y}" text-anchor="end" fill="${p.gold}" font-size="12">${esc(rightTxt)}</text>
          <rect x="374" y="${y - 12}" width="62" height="17" rx="8.5" fill="${agreed ? '#274c3e' : '#2a2433'}" stroke="${agreed ? '#78d2a9' : '#ffffff26'}"/>
          <text x="405" y="${y}" text-anchor="middle" fill="${agreed ? '#b5f3d5' : '#968d9b'}" font-size="10">${agreed ? '✓ 已确认' : '待确认'}</text>
        </g>`;
      })
      .join('');

    const allAgreed = consents.every(Boolean);

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420" width="640" height="420" role="img" aria-label="浮生新戏纪念票">
      <defs>
        <linearGradient id="tk-bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${p.bgTop}"/><stop offset=".6" stop-color="${p.bgMid}"/><stop offset="1" stop-color="${p.bgLow}"/></linearGradient>
        <linearGradient id="tk-stub" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f7ebd5"/><stop offset="1" stop-color="#ead5b2"/></linearGradient>
      </defs>
      <rect width="640" height="420" rx="20" fill="url(#tk-bg)"/>
      <rect x="12" y="12" width="616" height="396" rx="14" fill="none" stroke="${p.gold}" stroke-opacity=".42"/>
      <!-- Stub right -->
      <path d="M462 12H614A14 14 0 0 1 628 26V394A14 14 0 0 1 614 408H462Z" fill="url(#tk-stub)"/>
      <line x1="462" y1="22" x2="462" y2="398" stroke="${p.bgLow}" stroke-width="2" stroke-dasharray="6 6" opacity=".5"/>
      <circle cx="462" cy="12" r="10" fill="#12121b"/>
      <circle cx="462" cy="408" r="10" fill="#12121b"/>
      <!-- Header -->
      <text x="34" y="44" fill="${p.gold}" font-size="11" font-weight="700" letter-spacing="2.2">FUSHENG NEW PLAY · 共同记忆胶囊</text>
      <text x="436" y="44" text-anchor="end" fill="#e9dac3" font-size="11">${esc(world.vol)} · ${esc(world.shortTitle)}</text>
      <text x="34" y="88" fill="#fbf4e8" font-size="30" font-weight="700" font-family="Songti SC, STSong, Georgia, serif">${esc(finale.endingTitle)}</text>
      <rect x="34" y="102" width="110" height="22" rx="11" fill="${p.accent}" fill-opacity=".22" stroke="${p.accent}" stroke-opacity=".6"/>
      <text x="89" y="117" text-anchor="middle" fill="#ffe6d0" font-size="11">走向 · ${esc(finale.axisName)}</text>
      <rect x="154" y="102" width="144" height="22" rx="11" fill="#ffffff12" stroke="#ffffff33"/>
      <text x="226" y="117" text-anchor="middle" fill="#e6dccd" font-size="11">${redacted ? '隐私脱敏版 · 无个人档案' : '预览对比 · 含本局化名'}</text>
      <!-- Story -->
      ${storyLines.map((ln, idx) => `<text x="34" y="${152 + idx * 21}" fill="#f1e6d8" font-size="13.5" font-family="Songti SC, STSong, serif">${esc(ln)}</text>`).join('')}
      <line x1="34" y1="222" x2="436" y2="222" stroke="${p.gold}" stroke-opacity=".3"/>
      <!-- Beats -->
      ${beatsRows}
      <line x1="34" y1="344" x2="436" y2="344" stroke="${p.gold}" stroke-opacity=".3"/>
      ${epiLines.map((ln, idx) => `<text x="34" y="${364 + idx * 16}" fill="#cfc4bc" font-size="11">${esc(ln)}</text>`).join('')}
      <!-- Right stub content -->
      <text x="545" y="54" text-anchor="middle" fill="#4f3328" font-size="11" font-weight="700" letter-spacing="2">MEMORY TICKET</text>
      <text x="545" y="82" text-anchor="middle" fill="#2a1b18" font-size="22" font-weight="700" font-family="Songti SC, STSong, serif">浮生新戏</text>
      <text x="545" y="104" text-anchor="middle" fill="#6d4c3d" font-size="11">${esc(dateStr)}</text>
      <line x1="484" y1="122" x2="606" y2="122" stroke="#8a6850" stroke-opacity=".4"/>
      <text x="545" y="146" text-anchor="middle" fill="#5e4135" font-size="11">共同决定</text>
      <text x="545" y="168" text-anchor="middle" fill="#261714" font-size="12.5" font-weight="700">${esc(finale.choiceLabel.slice(0, 10))}</text>
      <text x="545" y="186" text-anchor="middle" fill="#261714" font-size="12.5" font-weight="700">${esc(finale.choiceLabel.slice(10, 20))}</text>
      <!-- Consent stamp -->
      <g transform="translate(545 268) rotate(-10)">
        <circle r="44" fill="none" stroke="${allAgreed ? '#9b2e3b' : '#9c8b78'}" stroke-width="2.5" stroke-dasharray="${allAgreed ? '' : '4 4'}"/>
        <circle r="36" fill="none" stroke="${allAgreed ? '#9b2e3b' : '#9c8b78'}" stroke-width="1"/>
        <text y="-6" text-anchor="middle" fill="${allAgreed ? '#9b2e3b' : '#8a7a68'}" font-size="12" font-weight="700">${allAgreed ? '四席共签' : '待全员同意'}</text>
        <text y="13" text-anchor="middle" fill="${allAgreed ? '#9b2e3b' : '#8a7a68'}" font-size="10">${consents.filter(Boolean).length} / 4 SEATS</text>
      </g>
      <text x="545" y="362" text-anchor="middle" fill="#6b4f41" font-size="10">默认不留存私人档案</text>
      <text x="545" y="378" text-anchor="middle" fill="#6b4f41" font-size="10">仅保存经同意的共同记忆</text>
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
<title>${esc(title)} · 浮生新戏纪念票</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;background:#12121b;color:#f5f0e6;font:14px/1.6 system-ui,sans-serif}figure{margin:0;max-width:760px;width:100%;text-align:center}svg{width:100%;height:auto;border-radius:18px;box-shadow:0 24px 60px #0008}figcaption{margin-top:14px;color:#b8aeb9}</style>
</head>
<body><figure>${svgString}<figcaption>浮生新戏 · 共同记忆胶囊（离线可永久收藏）</figcaption></figure></body>
</html>`;
    downloadBlob(new Blob([html], { type: 'text/html;charset=utf-8' }), filename);
  }

  // Optional BYOK OpenAI-compatible LLM Director
  async function generateWithBYOK(config, world, seats, baseScript) {
    const endpoint = (config.endpoint || 'https://api.openai.com/v1/chat/completions').trim();
    const model = (config.model || 'gpt-4o-mini').trim();
    const apiKey = (config.apiKey || '').trim();
    if (!apiKey) throw new Error('未填写 API Key');

    const castDesc = seats
      .map((s, i) => `0${i + 1}席：化名=${s.alias}，气质=${s.trait}，信物=${s.object}，台词=${s.voice || '无'}，边界=${s.limit}`)
      .join('\n');

    const systemPrompt = '你是《浮生新戏》的中控导演 Agent。你必须严格输出一段合法 JSON，不要输出任何解释或 Markdown。遵循最小授权与情绪安全原则，不编造真实隐私。';
    const userPrompt = `请为世界观《${world.title}》（${world.genre}：${world.premise}）根据以下四张入场卡，即时重写一版更具针对性的本局编排：\n${castDesc}\n\n请只返回 JSON，结构为：{"draftNote":"一句导演编排说明（40字内）","twist":"第二幕共同转折广播（55字内）","roles":[{"roleTitle":"角色名（10字内）","whyCast":"匹配理由（36字内）","clue":"第一幕专属线索，需自然融入该席信物（75字内）","optALabel":"选项A（16字内）","optBLabel":"选项B（16字内）"}]}。roles 数组必须正好 4 项，与 01-04 席一一对应。`;

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        temperature: 0.8,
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

    // Merge safely into baseScript schema so gameplay never breaks
    const merged = {
      ...baseScript,
      source: 'byok-llm',
      draftNote: String(parsed.draftNote || baseScript.draftNote).slice(0, 90),
      twist: String(parsed.twist || baseScript.twist).slice(0, 120),
      castRoles: baseScript.castRoles.map((r, i) => {
        const llm = parsed.roles[i] || {};
        return {
          ...r,
          roleTitle: String(llm.roleTitle || r.roleTitle).slice(0, 16),
          whyCast: String(llm.whyCast || r.whyCast).slice(0, 90),
          clue: String(llm.clue || r.clue).slice(0, 140),
          optA: { ...r.optA, label: String(llm.optALabel || r.optA.label).slice(0, 28) },
          optB: { ...r.optB, label: String(llm.optBLabel || r.optB.label).slice(0, 28) }
        };
      })
    };
    return merged;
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
