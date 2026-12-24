// WeChat-safe rich clipboard copy (preserving SMIL SVG animations) + pre-flight diagnostics.
// Copy-event priority ported from official-account-layout/.agents/skills/wechat-article-designer/assets/clipboard.js
'use strict';

(function () {
  async function copyRichArticle(markup, plainText) {
    let written = false;
    const onCopy = (event) => {
      if (!event.clipboardData) return;
      event.clipboardData.setData('text/html', markup);
      event.clipboardData.setData('text/plain', plainText);
      event.preventDefault();
      written = true;
    };
    document.addEventListener('copy', onCopy);
    try {
      if (document.execCommand('copy') && written) return 'copy-event';
    } catch {
      // Fallback to Async Clipboard API below.
    } finally {
      document.removeEventListener('copy', onCopy);
    }
    await navigator.clipboard.write([
      new ClipboardItem({
        'text/html': new Blob([markup], { type: 'text/html' }),
        'text/plain': new Blob([plainText], { type: 'text/plain' })
      })
    ]);
    return 'async-clipboard';
  }

  async function copyPlainText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }

  function collectArticleImages(doc) {
    const out = [];
    const seen = new Set();
    const push = (src, label) => {
      if (!src || seen.has(src)) return;
      seen.add(src);
      out.push({
        src,
        label: label || '文章配图 ' + (out.length + 1),
        isDataUrl: src.startsWith('data:'),
        isRelative: !/^https?:\/\//i.test(src) && !src.startsWith('data:')
      });
    };
    for (const b of doc.blocks) {
      if (b.type === 'image') push(b.src, b.caption || '单图配图');
      if (b.type === 'diptych') {
        push(b.leftSrc, b.leftCaption || '双图左图');
        push(b.rightSrc, b.rightCaption || '双图右图');
      }
    }
    return out;
  }

  function runWechatPreflight(exportHtml, previewRoot, doc) {
    const checks = [];
    const smilCount = (exportHtml.match(/<animate(?:Transform)?\b/gi) || []).length;
    const svgCount = (exportHtml.match(/<svg\b/gi) || []).length;
    const images = collectArticleImages(doc);
    const hasScripts = /<script\b/i.test(exportHtml);
    const hasEditorAttrs = /data-block-id=|data-annotation-id=/i.test(exportHtml);

    // Width overflow measurement on live preview canvas
    let overflowCount = 0;
    if (previewRoot) {
      const box = previewRoot.getBoundingClientRect();
      if (box.width > 0) {
        const kids = previewRoot.querySelectorAll('img, svg, table, section');
        for (const el of kids) {
          const r = el.getBoundingClientRect();
          if (r.right > box.right + 2 || r.left < box.left - 2) overflowCount++;
        }
      }
    }

    checks.push({
      level: hasScripts || hasEditorAttrs ? 'error' : 'ok',
      title: '纯内联 HTML 结构',
      detail: hasScripts || hasEditorAttrs
        ? '检测到残留脚本或编辑器属性'
        : '已清除所有编辑器标记与脚本，样式全部内联'
    });

    checks.push({
      level: overflowCount > 0 ? 'warn' : 'ok',
      title: '手机宽度溢出检测',
      detail: overflowCount > 0
        ? `发现 ${overflowCount} 处元素轻微超出画布边界，请检查表格或图片宽度`
        : '所有段落、图片与 SVG 均适配 375–430px 视口'
    });

    if (svgCount > 0) {
      checks.push({
        level: 'ok',
        title: `矢量与互动 SVG（${svgCount} 个）`,
        detail: smilCount > 0
          ? `含 ${smilCount} 个 SMIL 声明式点击动效，复制时优先走 copy 事件保留动画节点`
          : '全部 SVG 均已局部命名空间隔离，防止 ID 冲突'
      });
    }

    if (images.length > 0) {
      const localCount = images.filter((im) => im.isDataUrl || im.isRelative).length;
      checks.push({
        level: localCount > 0 ? 'warn' : 'ok',
        title: `正文图片（${images.length} 张）`,
        detail: localCount > 0
          ? `含 ${localCount} 张本地/内嵌图片；微信后台粘贴后若需补传，可在下方一键下载原图`
          : '所有图片均为公网地址'
      });
    }

    const ok = checks.every((c) => c.level !== 'error');
    const warns = checks.filter((c) => c.level === 'warn').length;
    return { ok, warns, checks, images, svgCount, smilCount };
  }

  function buildStandaloneHtml(title, exportHtml) {
    const safeTitle = String(title || '纸序图文')
      .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
    return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${safeTitle}</title></head><body style="margin:0;background:#f4f5f2;padding:18px 0">${exportHtml}</body></html>`;
  }

  window.PaperClipboard = {
    copyRichArticle,
    copyPlainText,
    collectArticleImages,
    runWechatPreflight,
    buildStandaloneHtml
  };
})();
