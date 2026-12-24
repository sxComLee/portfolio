// SVG Cover compositions, editable vector blocks & WeChat-safe inline HTML renderer.
'use strict';

(function () {
  function esc(s) {
    return String(s ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  function hexToRgba(hex, alpha) {
    const clean = String(hex || '#223631').replace('#', '');
    if (clean.length !== 6) return 'rgba(128,128,128,' + alpha + ')';
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r},${g},${b},${alpha})`;
  }

  function isDarkHex(hex) {
    const clean = String(hex || '#ffffff').replace('#', '');
    if (clean.length !== 6) return false;
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return (r * 299 + g * 587 + b * 114) / 1000 < 128;
  }

  function formatInline(text, accent, ink) {
    return esc(text)
      .replace(/\*\*([^*]+)\*\*/g, `<strong style="font-weight:700;color:${ink}">$1</strong>`)
      .replace(/==([^=]+)==/g, `<span style="background:${hexToRgba(accent, 0.22)};padding:1px 5px;border-radius:3px">$1</span>`)
      .replace(/\n/g, '<br/>');
  }

  // Wrap SVG with unique gradient IDs so multiple blocks never collide in WeChat DOM.
  function scopeSvgIds(svgContent, prefix) {
    const ids = new Set();
    svgContent.replace(/\bid="([^"]+)"/g, (_, id) => { ids.add(id); return _; });
    if (!ids.size) return svgContent;
    let out = svgContent;
    for (const id of ids) {
      const next = prefix + '-' + id;
      out = out.replaceAll(`id="${id}"`, `id="${next}"`);
      out = out.replaceAll(`url(#${id})`, `url(#${next})`);
      out = out.replaceAll(`href="#${id}"`, `href="#${next}"`);
    }
    return out;
  }

  // Ported from style_library.py cover() + festive snow header variant.
  function renderCoverSvg(theme, opts) {
    const [paper, ink, defaultAccent] = theme.colors;
    const accent = opts.accent || defaultAccent;
    const title = (opts.title || '未命名文章').trim();
    const subject = (opts.subject || theme.subject || '纸序特刊').trim();
    const subtitle = (opts.subtitle || '').trim();
    const variant = Number(opts.coverLayout || 0);
    const art = scopeSvgIds(theme.art, 'cov-' + (opts.seed || '0'));

    const textEl = (x, y, size, words, color = ink, face = 'sans-serif', extra = '') =>
      `<text x="${x}" y="${y}" fill="${color}" font-family="${face}" font-size="${size}" ${extra}>${esc(words)}</text>`;

    // Variant 3: Editable Festive Snow Header (inspired by official-account-layout/web/examples/header.svg)
    if (variant === 3) {
      const darkBg = isDarkHex(paper);
      const bgFill = darkBg ? paper : '#a82d39';
      const cloudFill = '#fff8e6';
      const cloudBack = '#d4e5d8';
      const titleColor = '#a52731';
      const subColor = '#174d40';
      const starColor = '#ffe1a2';
      const stars = [
        [36, 32, 1], [74, 58, 0.7], [118, 22, 0.9], [162, 46, 0.6], [238, 28, 0.8],
        [288, 34, 1], [336, 52, 0.8], [362, 22, 0.6], [26, 152, 0.7], [364, 158, 0.9]
      ].map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${starColor}" opacity="0.82"/>`).join('');
      const fontSize = Math.min(40, Math.max(24, Math.floor(310 / Math.max(1, title.length))));
      const subLine = subtitle || subject;
      const content =
        `<rect width="390" height="186" fill="${bgFill}"/>` +
        stars +
        `<g stroke="${accent}" stroke-width="1" fill="none" opacity="0.9"><path d="M42 0v28 M346 0v32"/><circle cx="42" cy="37" r="7.5"/><path d="M35 37h14m-7-7q-6 7 0 14 6-7 0-14"/><path d="M346 32l5 7-5 7-5-7z"/></g>` +
        `<text x="195" y="40" text-anchor="middle" font-size="11.5" fill="${starColor}" font-family="Georgia,serif" letter-spacing="3">${esc(subject.toUpperCase())}</text>` +
        `<path d="M26 112Q36 94 60 94q10-22 36-18 28-18 52-6 28-16 52-6 30-13 54 4 28-8 48 10 26-2 32 16 26-1 30 16l-4 24q-15-6-26 6-10 14-24 2-12-8-22 7-12 18-28 6-16-12-32 6-12 16-26 1-12-11-24 2-16 17-28-4-14-21-26-8-16 14-26-5-10-14-24-2-12 11-22-8-10-14-22-5z" fill="${cloudBack}"/>` +
        `<path d="M25 106q8-18 34-18 11-22 36-17 25-15 51-6 27-16 50-6 29-12 58 4 30-8 52 10 24-1 31 16 26 0 30 19l-4 21q-15-6-26 6-10 14-23 3-13-8-23 7-11 19-28 6-17-12-32 6-12 17-26 1-12-11-23 2-17 18-29-4-13-22-26-8-17 15-27-6-10-14-23-2-13 11-23-8-9-14-22-5z" fill="${cloudFill}"/>` +
        `<text x="195" y="114" text-anchor="middle" font-size="${fontSize}" fill="${titleColor}" font-family="PingFang SC,Microsoft YaHei,serif" font-weight="900" letter-spacing="1.5">${esc(title)}</text>` +
        `<text x="195" y="139" text-anchor="middle" font-size="13" fill="${subColor}" font-weight="600" letter-spacing="2">${esc(subLine)}</text>` +
        `<path fill="${accent}" d="M58 58q1 3 4 4q-3 1 -4 4q-1 -3 -4 -4q3 -1 4 -4Z M333 63q1 4 5 5q-4 1 -5 5q-1 -4 -5 -5q4 -1 5 -5Z"/>`;
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 390 186" width="100%" style="display:block;width:100%;height:auto" role="img" aria-label="${esc(title)}">${content}</svg>`;
    }

    const head = `<rect width="360" height="244" fill="${paper}"/>`;
    const label =
      textEl(19, 23, 10, subject, ink, 'sans-serif', 'letter-spacing="2" opacity="0.85"') +
      textEl(341, 23, 9, theme.slug.toUpperCase(), ink, 'sans-serif', 'text-anchor="end" letter-spacing="2" opacity="0.7"') +
      `<path d="M19 32h322" stroke="${ink}" opacity=".45"/>`;

    let inside = '';
    if (variant === 0) {
      const fz = Math.min(34, Math.max(20, Math.floor(315 / Math.max(1, title.length))));
      const subLine = subtitle || (opts.sectionLabels && opts.sectionLabels.length ? opts.sectionLabels.slice(0, 3).join(' / ') : theme.name + ' · 纸序特写');
      inside =
        `<g transform="translate(178 36) scale(0.96)">${art}</g>` +
        `<rect x="19" y="156" width="28" height="3" rx="1.5" fill="${accent}"/>` +
        textEl(19, 202, fz, title, ink, '"Songti SC",serif', 'font-weight="bold"') +
        textEl(19, 226, 10.5, subLine, ink, 'sans-serif', 'letter-spacing="1.4" opacity="0.78"');
    } else if (variant === 1) {
      const mid = Math.ceil(title.length / 2);
      const parts = title.length > 4 ? [title.slice(0, mid), title.slice(mid)] : [title];
      const subLine = subtitle || (opts.sectionLabels && opts.sectionLabels.length >= 2
        ? opts.sectionLabels[0] + ' → ' + opts.sectionLabels[opts.sectionLabels.length - 1]
        : '分步手册 · ' + theme.name);
      inside =
        `<path d="M164 42v184" stroke="${ink}" opacity=".32"/>` +
        `<g transform="translate(178 62)">${art}</g>` +
        `<rect x="19" y="54" width="66" height="20" rx="10" fill="${accent}"/>` +
        textEl(52, 68, 10, '分步手册', paper, 'sans-serif', 'text-anchor="middle" font-weight="600" letter-spacing="1"');
      parts.forEach((part, idx) => {
        const fz = Math.min(31, Math.max(18, Math.floor(134 / Math.max(1, part.length))));
        inside += textEl(19, 122 + idx * 42, fz, part, ink, '"Songti SC",serif', 'font-weight="bold"');
      });
      inside += textEl(19, 220, 10.5, subLine, ink, 'sans-serif', 'opacity="0.78"');
    } else {
      const fz = Math.min(31, Math.max(19, Math.floor(285 / Math.max(1, title.length))));
      const subLine = subtitle || '互动折页 · ' + theme.name;
      inside =
        `<rect x="20" y="44" width="320" height="184" rx="4" fill="none" stroke="${ink}" opacity=".55"/>` +
        `<rect x="25" y="49" width="310" height="174" rx="2" fill="none" stroke="${accent}" opacity=".45" stroke-dasharray="3 3"/>` +
        `<g transform="translate(118 50) scale(.76)">${art}</g>` +
        textEl(180, 188, fz, title, ink, '"Songti SC",serif', 'text-anchor="middle" font-weight="bold"') +
        textEl(180, 212, 10, subLine, ink, 'sans-serif', 'text-anchor="middle" letter-spacing="3.2" opacity="0.8"');
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 244" width="100%" style="display:block;width:100%;height:auto" role="img" aria-label="${esc(title)}">${head}${label}${inside}</svg>`;
  }

  // Interactive SMIL Click-to-Light Lighthouse SVG (ported from official-account-layout/web/examples/lighthouse.svg)
  function renderLighthouseSvg(block) {
    const beforeText = esc(block.beforeText || '轻点，点亮灯塔');
    const afterText = esc(block.afterText || '愿望灯塔已点亮');
    const stars = [
      [34, 12, 1], [69, 32, 1], [84, 39, 0.8], [120, 38, 0.6], [149, 73, 0.8],
      [175, 18, 0.6], [198, 11, 1], [224, 52, 1], [266, 68, 0.8], [307, 61, 0.6],
      [325, 59, 1], [343, 77, 0.8], [41, 5, 1], [99, 52, 1], [151, 84, 1], [279, 14, 1]
    ].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffdead" opacity="0.72"/>`).join('');

    const sceneBase =
      `<rect width="350" height="203" fill="#163f42"/>${stars}` +
      `<circle cx="276" cy="40" r="19" fill="#f5d99e"/>` +
      `<path d="M0 123q50-19 105-1t109-2 136 0v83H0" fill="#306765"/>` +
      `<path d="M0 147q62-21 117-6t116-3q75-17 117-2v67H0" fill="#245451"/>` +
      `<path d="M9 159q7-2 14 0M83 160q7-2 14 0M166 177q7-2 14 0M249 194q7-2 14 0M110 156q7-2 14 0M193 173q7-2 14 0M285 154q7-2 14 0" fill="none" stroke="#89aba0" stroke-width="1" opacity=".65"/>`;

    const tower = (lit) =>
      (lit
        ? `<path d="M136 57L0 38v52zM146 56l204-40v90z" fill="#f8d985" opacity=".42"/><path d="M146 57l204-23v51z" fill="#ffe6a1" opacity=".46"/>`
        : '') +
      `<path d="M51 167q22-17 50-21l35-5 55 14 38 11z" fill="#202f32"/>` +
      `<path d="M119 145l12-76h20l12 76z" fill="#f7e6bc"/>` +
      `<path d="M126 100l27-10 3 16-33 11zm-6 35 40-15 2 14-43 16z" fill="#b74b42"/>` +
      `<path d="M126 67h30v5h-30z" fill="#d9b57a"/>` +
      `<path d="M129 66V50h24v16z" fill="${lit ? '#ffdd86' : '#547477'}"/>` +
      `<path d="M128 50l13-13 14 13z" fill="#c65345"/>` +
      `<path d="M141 38v-8m-11 22v14m10-15v15m11-15v15" stroke="#563f31" stroke-width="2" fill="none"/>` +
      `<path d="M136 146v-10q5-7 10 0v10z" fill="#334447"/>` +
      `<g transform="translate(74 142)"><path d="M-10 0L0-23 10 0H6l7 7h-26l7-7z" fill="#1d493d"/><path d="M-5-11l5-12 5 12-5-3z" fill="#ccddc9"/></g>` +
      `<g transform="translate(181 147) scale(0.8)"><path d="M-10 0L0-23 10 0H6l7 7h-26l7-7z" fill="#1d493d"/><path d="M-5-11l5-12 5 12-5-3z" fill="#ccddc9"/></g>` +
      `<g transform="translate(200 153) scale(0.6)"><path d="M-10 0L0-23 10 0H6l7 7h-26l7-7z" fill="#1d493d"/><path d="M-5-11l5-12 5 12-5-3z" fill="#ccddc9"/></g>`;

    const litLayer = sceneBase + tower(true) +
      `<text x="236" y="169" text-anchor="middle" font-size="13" fill="#fff4db" font-weight="600" letter-spacing="1">${afterText}</text>`;
    const unlitLayer =
      `<g role="button" aria-label="${beforeText}" style="cursor:pointer">` +
      sceneBase + tower(false) +
      `<rect x="174" y="152" width="126" height="24" rx="12" fill="#0d292b" opacity="0.72"/>` +
      `<text x="237" y="168" text-anchor="middle" font-size="12.5" fill="#fff4db" font-weight="600" letter-spacing="1">${beforeText}</text>` +
      `<animate attributeName="opacity" begin="click" from="1" to="0" dur=".65s" fill="freeze" restart="never"/>` +
      `</g>`;

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 350 203" width="100%" role="img" aria-label="${beforeText}" style="display:block;width:100%;height:auto;border-radius:8px;overflow:hidden">${litLayer}${unlitLayer}</svg>`;
  }

  // Render editable SVG blocks
  function renderSvgBlock(block, theme, globalAccent) {
    const [paper, ink, defaultAccent] = theme.colors;
    const accent = block.accent || globalAccent || defaultAccent;
    const dark = isDarkHex(paper);
    const softTint = dark ? 'rgba(255,255,255,0.1)' : hexToRgba(accent, 0.11);

    if (block.type === 'svg-banner') {
      const badge = esc(block.badge || '01');
      const title = esc(block.title || '章节标题');
      const subtitle = esc(block.subtitle || '');
      const style = block.style || 'ribbon';
      let svg = '';
      if (style === 'stamp') {
        svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 62" width="100%" style="display:block;width:100%;height:auto" role="img" aria-label="${title}">` +
          `<rect x="2" y="8" width="44" height="44" rx="8" fill="${accent}"/>` +
          `<text x="24" y="36" text-anchor="middle" fill="${paper}" font-size="16" font-weight="700" font-family="Georgia,serif">${badge}</text>` +
          `<text x="60" y="${subtitle ? 29 : 36}" fill="${ink}" font-size="18" font-weight="700" font-family="Songti SC,serif" letter-spacing="1">${title}</text>` +
          (subtitle ? `<text x="60" y="48" fill="${ink}" opacity="0.68" font-size="11.5" letter-spacing="1">${subtitle}</text>` : '') +
          `<path d="M60 56h274" stroke="${accent}" stroke-width="1.2" opacity="0.45"/>` +
          `</svg>`;
      } else if (style === 'editorial-rule') {
        svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 58" width="100%" style="display:block;width:100%;height:auto" role="img" aria-label="${title}">` +
          `<path d="M0 16h122 M218 16h122" stroke="${accent}" stroke-width="1.2" opacity="0.6"/>` +
          `<rect x="130" y="6" width="80" height="20" rx="10" fill="${accent}"/>` +
          `<text x="170" y="19.5" text-anchor="middle" fill="${paper}" font-size="10.5" font-weight="600" letter-spacing="1.5">${badge}</text>` +
          `<text x="170" y="48" text-anchor="middle" fill="${ink}" font-size="19" font-weight="700" font-family="Songti SC,serif" letter-spacing="1.8">${title}</text>` +
          `</svg>`;
      } else {
        // ribbon
        svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 56" width="100%" style="display:block;width:100%;height:auto" role="img" aria-label="${title}">` +
          `<rect x="0" y="6" width="340" height="44" rx="8" fill="${softTint}" stroke="${accent}" stroke-width="1.2"/>` +
          `<path d="M0 14a8 8 0 0 1 8 -8h6v44h-6a8 8 0 0 1 -8 -8z" fill="${accent}"/>` +
          `<text x="26" y="${subtitle ? 26 : 34}" fill="${ink}" font-size="17" font-weight="700" font-family="Songti SC,serif" letter-spacing="1.2">${title}</text>` +
          (subtitle ? `<text x="26" y="42" fill="${ink}" opacity="0.72" font-size="11" letter-spacing="0.8">${subtitle}</text>` : '') +
          `<rect x="282" y="17" width="44" height="22" rx="11" fill="${accent}"/>` +
          `<text x="304" y="32" text-anchor="middle" fill="${paper}" font-size="11" font-weight="700" font-family="Georgia,serif">${badge}</text>` +
          `</svg>`;
      }
      return `<section style="margin:22px 0 12px">${svg}</section>`;
    }

    if (block.type === 'svg-divider') {
      const label = esc(block.label || '');
      const pattern = block.pattern || 'diamond';
      let inner = '';
      if (pattern === 'wave') {
        inner = `<path d="M10 18q16-10 32 0t32 0t32 0t32 0t32 0t32 0t32 0t32 0t32 0t32 0" fill="none" stroke="${accent}" stroke-width="1.8" stroke-linecap="round" opacity="0.8"/>`;
      } else if (pattern === 'stars') {
        inner = `<path d="M12 18h108 M220 18h108" stroke="${accent}" stroke-width="1" opacity="0.55"/>` +
          `<path d="M146 18l4-5 4 5-4 5z M170 10l5 8-5 8-5-8z M194 18l4-5 4 5-4 5z" fill="${accent}"/>`;
      } else if (pattern === 'botanical') {
        inner = `<path d="M14 18h118 M208 18h118" stroke="${ink}" stroke-width="1" opacity="0.35"/>` +
          `<path d="M150 18q10-12 20 0q-10 12-20 0z M170 18q10-12 20 0q-10 12-20 0z" fill="${accent}" opacity="0.85"/>` +
          `<circle cx="170" cy="18" r="2.5" fill="${paper}"/>`;
      } else {
        inner = `<path d="M12 18h128 M200 18h128" stroke="${accent}" stroke-width="1" opacity="0.55"/>` +
          (label
            ? `<text x="170" y="22" text-anchor="middle" fill="${accent}" font-size="11" letter-spacing="2.5" font-weight="600">${label}</text>`
            : `<path d="M170 11l7 7-7 7-7-7z" fill="${accent}"/><circle cx="152" cy="18" r="2.2" fill="${accent}" opacity=".6"/><circle cx="188" cy="18" r="2.2" fill="${accent}" opacity=".6"/>`);
      }
      if (label && pattern !== 'diamond') {
        inner = `<path d="M12 18h102 M226 18h102" stroke="${accent}" stroke-width="1" opacity="0.5"/>` +
          `<text x="170" y="22" text-anchor="middle" fill="${accent}" font-size="11" letter-spacing="2" font-weight="600">${label}</text>`;
      }
      return `<section style="margin:18px 0"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 36" width="100%" style="display:block;width:100%;height:auto" role="img" aria-label="${label || '装饰分隔线'}">${inner}</svg></section>`;
    }

    if (block.type === 'svg-quote') {
      const quote = block.quote || '雨停以后，先听见山，再看见山。';
      const author = block.author || '';
      const motif = block.motif || 'frame';
      const bg = dark ? 'rgba(255,255,255,0.08)' : hexToRgba(accent, 0.08);
      if (motif === 'ribbon') {
        return `<section style="margin:20px 0;background:${bg};border-radius:10px;padding:16px 18px;border:1px solid ${hexToRgba(accent, 0.35)}">` +
          `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 22" width="100%" style="display:block;height:20px;margin-bottom:8px" aria-hidden="true">` +
          `<path d="M0 11h116 M184 11h116" stroke="${accent}" stroke-width="1" opacity="0.55"/>` +
          `<text x="150" y="17" text-anchor="middle" fill="${accent}" font-size="19" font-family="Georgia,serif">“ ”</text></svg>` +
          `<p style="margin:0;font:600 1.04em/1.85 'Songti SC',serif;color:${ink};text-align:center">${formatInline(quote, accent, ink)}</p>` +
          (author ? `<p style="margin:10px 0 0;font-size:12px;letter-spacing:1.4px;text-align:center;color:${accent}">—— ${esc(author)}</p>` : '') +
          `</section>`;
      }
      if (motif === 'bracket') {
        return `<section style="margin:20px 0;padding:14px 18px;background:${bg};border-left:4px solid ${accent};border-radius:0 8px 8px 0">` +
          `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 22" width="28" height="17" style="display:block;margin-bottom:6px" aria-hidden="true">` +
          `<text x="0" y="21" fill="${accent}" font-size="30" font-family="Georgia,serif" opacity="0.75">“</text></svg>` +
          `<p style="margin:0;font:600 1.02em/1.85 'Songti SC',serif;color:${ink}">${formatInline(quote, accent, ink)}</p>` +
          (author ? `<p style="margin:8px 0 0;font-size:12px;text-align:right;color:${accent}">— ${esc(author)}</p>` : '') +
          `</section>`;
      }
      // frame
      return `<section style="margin:20px 0;padding:18px 18px 16px;border:1px solid ${hexToRgba(ink, 0.3)};border-radius:8px;background:${bg};position:relative">` +
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 14" width="100%" style="display:block;height:14px;margin-bottom:8px" aria-hidden="true">` +
        `<path d="M0 12V2h14 M300 12V2h-14" fill="none" stroke="${accent}" stroke-width="2"/><circle cx="150" cy="7" r="3" fill="${accent}"/></svg>` +
        `<p style="margin:0;font:600 1.04em/1.85 'Songti SC',serif;color:${ink};text-align:center">${formatInline(quote, accent, ink)}</p>` +
        (author ? `<p style="margin:10px 0 0;font-size:12px;letter-spacing:1.2px;text-align:center;color:${ink};opacity:0.72">${esc(author)}</p>` : '') +
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 14" width="100%" style="display:block;height:14px;margin-top:8px" aria-hidden="true">` +
        `<path d="M0 2v10h14 M300 2v10h-14" fill="none" stroke="${accent}" stroke-width="2"/></svg>` +
        `</section>`;
    }

    if (block.type === 'svg-stats') {
      const heading = esc(block.heading || '核心要点');
      const items = (block.items && block.items.length ? block.items : [
        { num: '01', label: '观察', desc: '先看结构' },
        { num: '02', label: '编排', desc: '图文成章' },
        { num: '03', label: '交付', desc: '一键复制' }
      ]).slice(0, 3);
      const mode = block.mode || 'metrics';
      const cardBg = dark ? 'rgba(255,255,255,0.09)' : 'rgba(255,255,255,0.62)';
      const borderCol = hexToRgba(accent, 0.45);
      const colW = 104;
      const gap = 12;
      const boxes = items.map((it, idx) => {
        const x = 6 + idx * (colW + gap);
        const arrow = (mode === 'steps' && idx < items.length - 1)
          ? `<path d="M${x + colW + 2} 66h7m-3-3 3 3-3 3" fill="none" stroke="${accent}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`
          : '';
        return `<rect x="${x}" y="34" width="${colW}" height="78" rx="8" fill="${cardBg}" stroke="${borderCol}" stroke-width="1.2"/>` +
          `<text x="${x + colW / 2}" y="61" text-anchor="middle" fill="${accent}" font-size="21" font-weight="700" font-family="Georgia,serif">${esc(it.num)}</text>` +
          `<text x="${x + colW / 2}" y="81" text-anchor="middle" fill="${ink}" font-size="12.5" font-weight="700">${esc(it.label)}</text>` +
          `<text x="${x + colW / 2}" y="99" text-anchor="middle" fill="${ink}" opacity="0.72" font-size="10.5">${esc(it.desc)}</text>` +
          arrow;
      }).join('');
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 348 122" width="100%" style="display:block;width:100%;height:auto" role="img" aria-label="${heading}">` +
        `<rect x="6" y="8" width="4" height="16" rx="2" fill="${accent}"/>` +
        `<text x="16" y="21" fill="${ink}" font-size="13.5" font-weight="700" letter-spacing="1">${heading}</text>` +
        boxes + `</svg>`;
      return `<section style="margin:20px 0">${svg}</section>`;
    }

    if (block.type === 'svg-reveal') {
      const prompt = esc(block.prompt || '轻触展开 · 查看隐藏彩蛋 ＋');
      const revealText = esc(block.revealText || theme.tip || '留一角空纸给山间的雾。');
      const tag = esc(block.tag || 'SMIL 互动');
      const svg =
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 330 68" width="100%" style="display:block;width:100%;height:auto" role="img" aria-label="${prompt}">` +
        `<rect width="330" height="68" rx="8" fill="${ink}"/>` +
        `<text x="165" y="25" text-anchor="middle" fill="${accent}" font-size="10" letter-spacing="2" font-weight="600">${tag}</text>` +
        `<text x="165" y="47" text-anchor="middle" fill="${paper}" font-size="14.5" font-weight="600">${revealText}</text>` +
        `<g style="cursor:pointer" role="button" aria-label="${prompt}">` +
        `<rect width="330" height="68" rx="8" fill="${accent}"/>` +
        `<rect x="4" y="4" width="322" height="60" rx="6" fill="${paper}" stroke="${ink}" stroke-width="1.2"/>` +
        `<text x="165" y="39" text-anchor="middle" fill="${ink}" font-size="14.5" font-weight="600" letter-spacing="0.6">${prompt}</text>` +
        `<animate attributeName="opacity" begin="click" from="1" to="0" dur=".32s" fill="freeze" restart="never"/>` +
        `</g></svg>`;
      return `<section style="margin:20px 0">${svg}</section>`;
    }

    if (block.type === 'svg-lighthouse') {
      return `<section style="margin:18px 0">${renderLighthouseSvg(block)}</section>`;
    }

    return '';
  }

  function renderImageFigure(src, caption, layout, widthPct, theme, globalAccent) {
    const [paper, ink, defaultAccent] = theme.colors;
    const accent = globalAccent || defaultAccent;
    const dark = isDarkHex(paper);
    const safeSrc = esc(src || 'assets/cocoa.jpg');
    const safeCap = esc(caption || '');
    const w = widthPct || '100%';

    let wrapStyle = `margin:18px auto;width:${w};`;
    let imgStyle = 'display:block;width:100%;height:auto;';

    if (layout === 'rounded') {
      imgStyle += 'border-radius:10px;';
    } else if (layout === 'inset') {
      wrapStyle = `margin:18px auto;width:${w === '100%' ? '90%' : w};`;
      imgStyle += 'border-radius:6px;';
    } else if (layout === 'polaroid') {
      const frameBg = dark ? 'rgba(255,255,255,0.94)' : '#ffffff';
      const frameInk = '#3a423e';
      return `<section style="margin:20px auto;width:${w};background:${frameBg};padding:10px 10px 14px;border-radius:6px;box-shadow:0 4px 16px rgba(0,0,0,0.12);border:1px solid rgba(0,0,0,0.06)">` +
        `<img src="${safeSrc}" alt="${safeCap || '插图'}" style="display:block;width:100%;height:auto;border-radius:2px"/>` +
        (safeCap ? `<p style="margin:10px 0 0;font-size:12px;line-height:1.5;text-align:center;color:${frameInk};letter-spacing:0.6px">${safeCap}</p>` : '') +
        `</section>`;
    } else if (layout === 'card') {
      const cardBg = dark ? 'rgba(255,255,255,0.08)' : hexToRgba(accent, 0.08);
      return `<section style="margin:18px auto;width:${w};background:${cardBg};padding:8px;border-radius:12px;border:1px solid ${hexToRgba(accent, 0.3)}">` +
        `<img src="${safeSrc}" alt="${safeCap || '插图'}" style="display:block;width:100%;height:auto;border-radius:8px"/>` +
        (safeCap ? `<p style="margin:8px 4px 2px;font-size:12px;line-height:1.5;text-align:center;color:${ink};opacity:0.78">${safeCap}</p>` : '') +
        `</section>`;
    }

    return `<section style="${wrapStyle}">` +
      `<img src="${safeSrc}" alt="${safeCap || '插图'}" style="${imgStyle}"/>` +
      (safeCap ? `<p style="margin:8px 0 0;font-size:12px;line-height:1.5;text-align:center;color:${ink};opacity:0.72">${safeCap}</p>` : '') +
      `</section>`;
  }

  function renderBlockInnerHtml(block, theme, ctx) {
    const [paper, ink, defaultAccent] = theme.colors;
    const accent = ctx.accent || defaultAccent;
    const variant = Number(ctx.coverLayout || 0) % 3;
    const dark = isDarkHex(paper);
    const lh = ctx.lineHeight || 1.88;

    if (block.type === 'heading') {
      const num = String(ctx.headingIndex || 1).padStart(2, '0');
      const dec = [
        `border-top:2px solid ${accent};padding-top:12px;`,
        `border-left:4px solid ${accent};padding-left:12px;`,
        `border:1px solid ${hexToRgba(ink, 0.45)};padding:8px 12px;text-align:center;border-radius:6px;`
      ][variant];
      const prefix = variant === 1 ? `${num}　` : '';
      return `<h2 style="margin:24px 0 12px;font:700 1.24em/1.55 'Songti SC',serif;color:${ink};${dec}">${prefix}${formatInline(block.text || '', accent, ink)}</h2>`;
    }

    if (block.type === 'paragraph') {
      return `<p style="margin:12px 0;line-height:${lh};text-align:justify;letter-spacing:0.4px;color:${ink}">${formatInline(block.text || '', accent, ink)}</p>`;
    }

    if (block.type === 'quote') {
      const bg = dark ? 'rgba(255,255,255,0.08)' : 'rgba(128,128,128,0.09)';
      return `<section style="border-left:3px solid ${accent};padding:8px 15px;margin:18px 0;background:${bg};border-radius:0 6px 6px 0;font-family:'Songti SC',serif;line-height:${lh};color:${ink}">${formatInline(block.text || '', accent, ink)}</section>`;
    }

    if (block.type === 'list') {
      const items = (block.items || []).filter(Boolean);
      const ordered = !!block.ordered;
      const rows = items.map((item, idx) => {
        const marker = ordered
          ? `<span style="display:inline-block;min-width:20px;color:${accent};font-weight:700;font-family:Georgia,serif">${String(idx + 1).padStart(2, '0')}.</span>`
          : `<span style="display:inline-block;min-width:14px;color:${accent};font-weight:700">•</span>`;
        return `<p style="margin:7px 0;line-height:${lh};color:${ink}">${marker}${formatInline(item, accent, ink)}</p>`;
      }).join('');
      return `<section style="margin:14px 0;padding:10px 14px;border-radius:8px;background:${dark ? 'rgba(255,255,255,0.06)' : hexToRgba(accent, 0.06)}">${rows}</section>`;
    }

    if (block.type === 'image') {
      return renderImageFigure(block.src, block.caption, block.layout || 'rounded', block.width || '100%', theme, accent);
    }

    if (block.type === 'diptych') {
      const staggered = (block.style || 'staggered') === 'staggered';
      const padL = staggered ? '22px 5px 0 0' : '0 5px 0 0';
      const padR = staggered ? '0 0 22px 5px' : '0 0 0 5px';
      const radius = block.rounded === false ? '0' : '8px';
      const capStyle = `margin:6px 0 0;font-size:11.5px;line-height:1.45;text-align:center;color:${ink};opacity:0.74`;
      return `<section style="margin:18px 0"><table style="width:100%;table-layout:fixed;border-collapse:collapse"><tbody><tr>` +
        `<td style="width:50%;padding:${padL};vertical-align:top"><img src="${esc(block.leftSrc || 'assets/ornament.jpg')}" alt="${esc(block.leftCaption || '左图')}" style="display:block;width:100%;height:auto;border-radius:${radius}"/>` +
        (block.leftCaption ? `<p style="${capStyle}">${esc(block.leftCaption)}</p>` : '') + `</td>` +
        `<td style="width:50%;padding:${padR};vertical-align:top"><img src="${esc(block.rightSrc || 'assets/gift.jpg')}" alt="${esc(block.rightCaption || '右图')}" style="display:block;width:100%;height:auto;border-radius:${radius}"/>` +
        (block.rightCaption ? `<p style="${capStyle}">${esc(block.rightCaption)}</p>` : '') + `</td>` +
        `</tr></tbody></table></section>`;
    }

    if (block.type && block.type.startsWith('svg-')) {
      return renderSvgBlock(block, theme, accent);
    }

    return '';
  }

  // Build pure WeChat-ready HTML string (zero editor chrome, zero data-block-id)
  function buildExportHtml(doc, theme) {
    const [paper, ink, defaultAccent] = theme.colors;
    const accent = doc.customAccent || defaultAccent;
    const fontSize = Number(doc.fontSize || 16);
    const lineHeight = Number(doc.lineHeight || 1.88);
    const sectionLabels = doc.blocks
      .filter((b) => b.type === 'heading' || b.type === 'svg-banner')
      .map((b) => b.text || b.title)
      .filter(Boolean);

    const parts = [];
    if (doc.showCover !== false) {
      parts.push(
        `<section style="margin:0 0 18px">${renderCoverSvg(theme, {
          title: doc.title,
          subject: doc.subject,
          subtitle: doc.subtitle,
          coverLayout: doc.coverLayout,
          accent,
          sectionLabels,
          seed: 'exp'
        })}</section>`
      );
    }

    let headingIndex = 0;
    for (const block of doc.blocks) {
      if (block.type === 'heading') headingIndex++;
      parts.push(renderBlockInnerHtml(block, theme, {
        accent,
        coverLayout: doc.coverLayout,
        lineHeight,
        headingIndex
      }));
    }

    return `<section style="box-sizing:border-box;width:100%;max-width:640px;margin:0 auto;overflow-wrap:anywhere;background:${paper};color:${ink};font-size:${fontSize}px;line-height:${lineHeight};padding:${doc.showCover !== false ? '0 0 24px' : '24px 0'};font-family:-apple-system,BlinkMacSystemFont,'PingFang SC','Hiragino Sans GB','Microsoft YaHei',sans-serif">` +
      (doc.showCover !== false ? parts[0] : '') +
      `<section style="padding:0 20px">` +
      (doc.showCover !== false ? parts.slice(1) : parts).join('') +
      `</section></section>`;
  }

  window.PaperRenderer = {
    esc,
    hexToRgba,
    isDarkHex,
    formatInline,
    renderCoverSvg,
    renderBlockInnerHtml,
    buildExportHtml
  };
})();
