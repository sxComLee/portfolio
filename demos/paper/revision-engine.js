// Codex-style Inline Annotation & Diff Revision Engine
// Supports: (1) Zero-config deterministic local revision engine, (2) Optional BYOK OpenAI-compatible LLM.
'use strict';

(function () {
  // Tokenize CJK characters individually, Latin words / numbers / punctuation as units
  function tokenize(str) {
    return String(str || '').match(/[\u4e00-\u9fff]|[^\u4e00-\u9fff\s]+|\s+/g) || [];
  }

  // Classic LCS diff returning merged segments: [{ type: 'eq' | 'del' | 'ins', text }]
  function computeDiff(oldText, newText) {
    const a = tokenize(oldText);
    const b = tokenize(newText);
    const m = a.length;
    const n = b.length;

    // Guard for huge paragraphs to keep UI 60fps
    if (m * n > 90000) {
      const segs = [];
      if (oldText) segs.push({ type: 'del', text: oldText });
      if (newText) segs.push({ type: 'ins', text: newText });
      return segs;
    }

    const dp = Array.from({ length: m + 1 }, () => new Uint16Array(n + 1));
    for (let i = m - 1; i >= 0; i--) {
      for (let j = n - 1; j >= 0; j--) {
        dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }

    const raw = [];
    let i = 0, j = 0;
    while (i < m && j < n) {
      if (a[i] === b[j]) {
        raw.push({ type: 'eq', text: a[i] });
        i++; j++;
      } else if (dp[i + 1][j] >= dp[i][j + 1]) {
        raw.push({ type: 'del', text: a[i] });
        i++;
      } else {
        raw.push({ type: 'ins', text: b[j] });
        j++;
      }
    }
    while (i < m) raw.push({ type: 'del', text: a[i++] });
    while (j < n) raw.push({ type: 'ins', text: b[j++] });

    // Coalesce adjacent tokens of the same type
    const merged = [];
    for (const seg of raw) {
      const last = merged[merged.length - 1];
      if (last && last.type === seg.type) last.text += seg.text;
      else merged.push({ ...seg });
    }
    return merged;
  }

  function renderDiffHtml(segments) {
    const esc = window.PaperRenderer.esc;
    return segments.map((s) => {
      if (s.type === 'del') return `<del class="diff-del">${esc(s.text)}</del>`;
      if (s.type === 'ins') return `<ins class="diff-ins">${esc(s.text)}</ins>`;
      return `<span class="diff-eq">${esc(s.text)}</span>`;
    }).join('');
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function getBlockPrimaryText(block) {
    if (!block) return '';
    if (block.type === 'heading' || block.type === 'paragraph' || block.type === 'quote') return block.text || '';
    if (block.type === 'list') return (block.items || []).join('\n');
    if (block.type === 'svg-quote') return block.quote || '';
    if (block.type === 'svg-banner') return [block.title, block.subtitle].filter(Boolean).join(' · ');
    if (block.type === 'svg-reveal') return `${block.prompt || ''} → ${block.revealText || ''}`;
    if (block.type === 'svg-lighthouse') return `${block.beforeText || ''} → ${block.afterText || ''}`;
    if (block.type === 'svg-divider') return block.label || '装饰分隔线';
    if (block.type === 'svg-stats') return (block.heading || '') + '：' + (block.items || []).map((x) => `${x.num} ${x.label}`).join(' / ');
    if (block.type === 'image') return `[单图 · ${block.layout || 'rounded'}] ${block.caption || block.src}`;
    if (block.type === 'diptych') return `[双图 · ${block.style || 'staggered'}] ${block.leftCaption || '左图'} / ${block.rightCaption || '右图'}`;
    return '';
  }

  // Smart deterministic Chinese text editor transforms
  function condenseText(text) {
    let out = text
      .replace(/非常|特别|真的|其实|某种程度上|可以说|基本上|大概|稍微|一下子|好一会儿|认真包好的/g, '')
      .replace(/，让人觉得[^，。！？]+/g, '')
      .replace(/，陪你记住这个夜晚/g, '，留住今夜的温度')
      .replace(/在红杯、松枝与烛光之间，挑一件想带回家的冬日礼物。/g, '在红杯与松枝间，挑一件带回家的冬日礼物。')
      .replace(/，，+/g, '，')
      .replace(/\s+/g, ' ')
      .trim();
    if (out === text) {
      const parts = text.split(/(?<=[。！？])/).filter((x) => x.trim());
      if (parts.length > 1) {
        out = parts[0] + parts[parts.length - 1].replace(/^.{0,3}，/, '');
      } else if (text.length > 26) {
        out = text.replace(/，[^，。！？]{4,12}，/, '，');
      }
    }
    if (out === text) out = text.replace(/。$/, '') + '（精简版）。';
    return out;
  }

  function refineEditorialTone(text) {
    let out = text
      .replace(/循着热可可的香气走进市集，在红杯、松枝与烛光之间，挑一件想带回家的冬日礼物。/g,
        '循着热可可的暖香步入冬日市集。红杯、松枝与微光之间，**挑一件值得带回家的冬夜纪念**。')
      .replace(/把祝福系上丝带，挂到树旁。让一张小卡片和一只认真包好的礼盒，陪你记住这个夜晚。/g,
        '将手写祝福系上丝带，挂于松枝一侧。**一纸卡片、一只礼盒**，便足以收存整个冬夜。')
      .replace(/清晨六点，第一班车把我放在山脚。路边的茶摊刚刚生火，老板递给我一杯热茶，指了指远处的石阶。/g,
        '清晨六点，首班车停在山脚。茶摊初起炭火，一盏热茶落手，远处石阶正没入薄雾。')
      .replace(/很好看|很不错|超棒|非常棒/g, '克制而耐看')
      .replace(/大家/g, '读者')
      .replace(/然后/g, '继而')
      .replace(/但是/g, '然而');
    if (out === text) {
      const stripped = text.replace(/\*\*/g, '');
      const idx = stripped.indexOf('，');
      if (idx > 4 && idx < stripped.length - 6) {
        out = stripped.slice(0, idx) + '；' + stripped.slice(idx + 1).replace(/([^，。；！]{4,10})(?=[。！？]?$)/, '**$1**');
      } else {
        out = stripped.replace(/。$/, '') + '，留白处自有回响。';
      }
    }
    return out;
  }

  function expandDetail(text) {
    if (/可可|市集|礼物/.test(text)) {
      return text.replace(/。$/, '') + '——空气里浮着肉桂与烤橙皮的焦甜，木棚檐下垂着一串暖黄小灯，刚好照亮手心的温度。';
    }
    if (/灯塔|海边|海岸/.test(text)) {
      return text.replace(/。$/, '') + '海风穿过防波堤，潮声退去的一瞬，光束缓缓扫过暗青色水面，把远处的礁石勾出一道金边。';
    }
    if (/山|竹林|泉水|茶/.test(text)) {
      return text.replace(/。$/, '') + '山风掠过竹梢，石阶上还留着昨夜未干的微潮，每走一步都能听见衣角与水声的呼应。';
    }
    return text.replace(/。$/, '') + '。放慢节奏细看，光线、材质与留白的比例，正悄悄决定了整段文字的呼吸感。';
  }

  function addEmphasis(text, selectedText) {
    if (selectedText && text.includes(selectedText) && !text.includes('**' + selectedText + '**')) {
      return text.replace(selectedText, '**' + selectedText + '**');
    }
    if (text.includes('**')) return text.replace(/\*\*([^*]+)\*\*/, '==$1==');
    const clauses = text.split(/([，。！？；])/);
    if (clauses.length >= 3) {
      const targetIdx = clauses.length >= 5 ? clauses.length - 3 : 0;
      if (clauses[targetIdx] && clauses[targetIdx].trim().length >= 3) {
        clauses[targetIdx] = '**' + clauses[targetIdx] + '**';
        return clauses.join('');
      }
    }
    return '**' + text + '**';
  }

  // Main deterministic local revision generator
  function generateLocalRevision(annotation, doc, theme) {
    const block = doc.blocks.find((b) => b.id === annotation.blockId);
    if (!block) throw new Error('未找到对应的批注区块');
    const instr = (annotation.instruction || '').trim();
    const sel = (annotation.selectedText || '').trim();
    const beforeBlock = clone(block);
    const presets = window.PAPER_PRESET_PHOTOS || [];

    // 1. Direct "把 A 改成 B" / "将 A 替换为 B"
    const swapMatch = instr.match(/(?:把|将)[“"「]?([^”"」]+)[”"」]?(?:改成|改为|换成|替换为)[“"「]?([^”"」]+)[”"」]?/);
    if (swapMatch && (block.type === 'paragraph' || block.type === 'heading' || block.type === 'quote')) {
      const [, fromStr, toStr] = swapMatch;
      const oldText = block.text || '';
      const newText = oldText.includes(fromStr) ? oldText.replace(fromStr, toStr) : oldText + ' ' + toStr;
      const afterBlock = { ...beforeBlock, text: newText };
      return {
        source: 'local',
        summary: `已将「${fromStr}」替换为「${toStr}」`,
        kind: 'update-block',
        beforeBlock,
        afterBlock,
        textDiff: computeDiff(oldText, newText)
      };
    }

    // 2. Insert SMIL interactive reveal / lighthouse card after block
    if (/SMIL|展开卡|彩蛋|互动卡|点亮|灯塔/.test(instr) && block.type !== 'svg-reveal' && block.type !== 'svg-lighthouse') {
      const isLighthouse = /灯塔/.test(instr);
      const insertedBlock = isLighthouse
        ? {
            id: 'blk-' + Math.random().toString(36).slice(2, 8),
            type: 'svg-lighthouse',
            beforeText: '轻点，点亮海港灯塔',
            afterText: '愿今夜所盼皆有回响'
          }
        : {
            id: 'blk-' + Math.random().toString(36).slice(2, 8),
            type: 'svg-reveal',
            tag: '点击揭晓',
            prompt: '轻触展开 · 纸序编辑彩蛋 ＋',
            revealText: theme.tip || '把最想留住的一句话，折进今天的留白里。'
          };
      return {
        source: 'local',
        summary: isLighthouse ? '在当前区块后插入 SMIL 互动灯塔' : '在当前区块后插入 SMIL 点击展开互动卡',
        kind: 'insert-after',
        beforeBlock,
        afterBlock: beforeBlock,
        insertedBlock,
        changes: [
          `新增区块：${isLighthouse ? 'SVG 愿望灯塔（点击点亮）' : 'SVG 互动展开卡（点击淡出封签）'}`,
          '采用纯声明式 SVG SMIL 动画，复制到公众号后台仍可触发'
        ]
      };
    }

    // 3. Convert text/quote block -> SVG Quote Card
    if ((/金句|SVG.*卡|卡片|向量|装饰框/.test(instr)) && ['paragraph', 'quote', 'heading'].includes(block.type)) {
      const raw = (sel || block.text || '').replace(/\*\*|==/g, '').trim();
      const afterBlock = {
        id: block.id,
        type: 'svg-quote',
        motif: /缎带|丝带/.test(instr) ? 'ribbon' : /左栏|竖线/.test(instr) ? 'bracket' : 'frame',
        quote: raw,
        author: doc.title || '纸序摘录'
      };
      return {
        source: 'local',
        summary: '将纯文本段落升格为可编辑的 SVG 金句卡片',
        kind: 'transform-block',
        beforeBlock,
        afterBlock,
        changes: [
          `区块类型：${block.type === 'quote' ? '普通引用' : '正文段落'} → SVG 金句卡片`,
          `边框样式：四角装饰框（配主题强调色）`,
          `卡片文案：「${raw.slice(0, 28)}${raw.length > 28 ? '…' : ''}」`
        ]
      };
    }

    // 4. Convert text/list -> SVG 3-col Stats/Steps Diagram
    if ((/三栏|步骤|图解|数据卡/.test(instr)) && ['paragraph', 'list', 'heading'].includes(block.type)) {
      const parts = (block.items ? block.items : (block.text || '').split(/[。！？；\n]/)).map((s) => s.trim()).filter(Boolean);
      const makeItem = (i, fallbackLabel, fallbackDesc) => {
        const s = (parts[i] || '').replace(/\*\*/g, '');
        return {
          num: '0' + (i + 1),
          label: s ? s.slice(0, 5) : fallbackLabel,
          desc: s && s.length > 5 ? s.slice(5, 13) : fallbackDesc
        };
      };
      const afterBlock = {
        id: block.id,
        type: 'svg-stats',
        mode: /步骤|流程/.test(instr) ? 'steps' : 'metrics',
        heading: doc.title ? doc.title + ' · 要点拆解' : '三步要点图解',
        items: [
          makeItem(0, '起笔定调', '确立主题配色'),
          makeItem(1, '图文混排', '穿插矢量积木'),
          makeItem(2, '批注精修', '核对后一键复制')
        ]
      };
      return {
        source: 'local',
        summary: '将文字内容重组为三栏 SVG 图解卡片',
        kind: 'transform-block',
        beforeBlock,
        afterBlock,
        changes: ['区块类型 → SVG 三栏图解卡', '可在右侧属性面板逐项微调数字、标题与副文']
      };
    }

    // 5. Image / Diptych revisions
    if (block.type === 'image') {
      if (/双图|并排|错落|拼排|拼图/.test(instr)) {
        const partner = presets.find((p) => p.src !== block.src) || presets[1] || { src: 'assets/gift.jpg', caption: '配对场景图' };
        const afterBlock = {
          id: block.id,
          type: 'diptych',
          style: /齐平|对齐/.test(instr) ? 'even' : 'staggered',
          rounded: true,
          leftSrc: block.src,
          leftCaption: block.caption || '左图细节',
          rightSrc: partner.src,
          rightCaption: partner.caption
        };
        return {
          source: 'local',
          summary: '将单图升级为微信兼容的双栏错落拼排',
          kind: 'transform-block',
          beforeBlock,
          afterBlock,
          changes: [
            '布局：单图 → 错落双图（Table 双列定宽结构）',
            `自动搭配精选素材：${partner.name || partner.caption}`
          ]
        };
      }
      const afterBlock = clone(block);
      const changes = [];
      if (/拍立得|相框|白边/.test(instr)) {
        afterBlock.layout = 'polaroid';
        changes.push('图片版式：→ 拍立得白边相框');
      } else if (/留白|缩进|窄/.test(instr)) {
        afterBlock.layout = 'inset';
        afterBlock.width = '88%';
        changes.push('图片版式：→ 居中留白（88% 宽度）');
      } else if (/通栏|铺满/.test(instr)) {
        afterBlock.layout = 'full';
        afterBlock.width = '100%';
        changes.push('图片版式：→ 通栏铺满');
      } else if (/圆角|卡片/.test(instr)) {
        afterBlock.layout = 'card';
        changes.push('图片版式：→ 主题色微框圆角卡片');
      }
      if (/换图|更换|冷色|港湾|礼盒|挂球|热可可|暖灯/.test(instr)) {
        let pick = presets.find((p) =>
          (/冷|港湾|海/.test(instr) && p.id === 'article-cover') ||
          (/礼盒|丝带/.test(instr) && p.id === 'gift') ||
          (/挂球|圣诞球/.test(instr) && p.id === 'ornament') ||
          (/可可|热饮/.test(instr) && p.id === 'cocoa')
        );
        if (!pick || pick.src === block.src) {
          pick = presets.find((p) => p.src !== block.src) || presets[0];
        }
        if (pick) {
          afterBlock.src = pick.src;
          afterBlock.caption = pick.caption;
          changes.push(`更换素材：→ ${pick.name}（保留正文与上下文）`);
        }
      }
      if (/图注|说明|文案/.test(instr) || !changes.length) {
        afterBlock.caption = afterBlock.caption
          ? afterBlock.caption.replace(/。$/, '') + ' · 局部特写'
          : '纸序编辑配图 · 暖调光影细节';
        if (afterBlock.layout === block.layout && changes.length === 0) {
          afterBlock.layout = block.layout === 'polaroid' ? 'card' : 'polaroid';
          changes.push(`图片版式：→ ${afterBlock.layout === 'polaroid' ? '拍立得相框' : '微框卡片'}`);
        }
        changes.push(`更新图注：「${afterBlock.caption}」`);
      }
      return {
        source: 'local',
        summary: changes.join('；'),
        kind: 'update-block',
        beforeBlock,
        afterBlock,
        changes
      };
    }

    if (block.type === 'diptych') {
      const afterBlock = clone(block);
      const changes = [];
      if (/齐平|对齐/.test(instr)) {
        afterBlock.style = 'even';
        changes.push('排版对齐：错落 → 齐平并排');
      } else if (/错落/.test(instr)) {
        afterBlock.style = 'staggered';
        changes.push('排版对齐：齐平 → 错落双图');
      } else if (/互换|交换|左右/.test(instr)) {
        [afterBlock.leftSrc, afterBlock.rightSrc] = [afterBlock.rightSrc, afterBlock.leftSrc];
        [afterBlock.leftCaption, afterBlock.rightCaption] = [afterBlock.rightCaption, afterBlock.leftCaption];
        changes.push('左右配图与图注已互换');
      } else {
        afterBlock.style = block.style === 'staggered' ? 'even' : 'staggered';
        afterBlock.leftCaption = afterBlock.leftCaption || '暖灯挂球';
        afterBlock.rightCaption = afterBlock.rightCaption || '丝带礼盒';
        changes.push(`切换为${afterBlock.style === 'even' ? '齐平双图' : '错落双图'}并补齐双图注`);
      }
      return { source: 'local', summary: changes.join('；'), kind: 'update-block', beforeBlock, afterBlock, changes };
    }

    // 6. SVG block revisions
    if (block.type.startsWith('svg-')) {
      const afterBlock = clone(block);
      const changes = [];
      if (block.type === 'svg-banner') {
        const styles = ['ribbon', 'stamp', 'editorial-rule'];
        if (/样式|风格|换/.test(instr)) {
          afterBlock.style = styles[(styles.indexOf(block.style || 'ribbon') + 1) % styles.length];
          changes.push(`横幅样式 → ${afterBlock.style}`);
        }
        if (/精简|短|改/.test(instr) || !changes.length) {
          afterBlock.subtitle = afterBlock.subtitle ? condenseText(afterBlock.subtitle) : '精选章节 · 纸序排版';
          changes.push(`优化副标题：「${afterBlock.subtitle}」`);
        }
      } else if (block.type === 'svg-quote') {
        const oldQ = block.quote || '';
        const newQ = /精简|短/.test(instr) ? condenseText(oldQ) : refineEditorialTone(oldQ).replace(/\*\*/g, '');
        afterBlock.quote = newQ;
        if (/样式|换|丝带|框/.test(instr)) {
          afterBlock.motif = block.motif === 'frame' ? 'ribbon' : block.motif === 'ribbon' ? 'bracket' : 'frame';
        }
        return {
          source: 'local',
          summary: '润色 SVG 金句卡片文案并调整视觉节奏',
          kind: 'update-block',
          beforeBlock,
          afterBlock,
          textDiff: computeDiff(oldQ, newQ)
        };
      } else if (block.type === 'svg-reveal') {
        const oldR = block.revealText || '';
        const newR = /扩写|丰富/.test(instr) ? expandDetail(oldR) : refineEditorialTone(oldR).replace(/\*\*/g, '');
        afterBlock.revealText = newR;
        return {
          source: 'local',
          summary: '优化 SMIL 点击展开卡的揭晓文案',
          kind: 'update-block',
          beforeBlock,
          afterBlock,
          textDiff: computeDiff(oldR, newR)
        };
      } else if (block.type === 'svg-lighthouse') {
        afterBlock.beforeText = '轻触海面，点亮愿望灯塔';
        afterBlock.afterText = '海港灯塔已为你亮起';
        changes.push('润色灯塔点亮前后的互动提示文案');
      } else if (block.type === 'svg-divider') {
        const patterns = ['diamond', 'wave', 'stars', 'botanical'];
        afterBlock.pattern = patterns[(patterns.indexOf(block.pattern || 'diamond') + 1) % patterns.length];
        changes.push(`切换分隔纹样 → ${afterBlock.pattern}`);
      } else if (block.type === 'svg-stats') {
        afterBlock.mode = block.mode === 'steps' ? 'metrics' : 'steps';
        changes.push(`切换图解模式 → ${afterBlock.mode === 'steps' ? '步骤箭头流' : '三栏指标卡'}`);
      }
      return { source: 'local', summary: changes.join('；') || '已更新 SVG 积木参数', kind: 'update-block', beforeBlock, afterBlock, changes };
    }

    // 7. Text block (heading / paragraph / quote / list) revisions with surgical selection support
    const oldText = block.type === 'list' ? (block.items || []).join('\n') : (block.text || '');
    const transformSlice = (txt) => {
      if (/精简|缩短|凝练|两句|太长|去冗余/.test(instr)) return condenseText(txt);
      if (/扩写|细节|画面|丰富|具体/.test(instr)) return expandDetail(txt);
      if (/加粗|重点|高亮|强调/.test(instr)) return addEmphasis(txt, sel);
      if (/标题|吸睛|有力/.test(instr) && block.type === 'heading') {
        return txt.includes('·') ? txt : txt + ' · 现场笔记';
      }
      return refineEditorialTone(txt);
    };

    let newText;
    if (sel && oldText.includes(sel)) {
      const revisedSlice = transformSlice(sel);
      newText = oldText.replace(sel, revisedSlice);
    } else {
      newText = transformSlice(oldText);
    }

    const afterBlock = clone(block);
    if (block.type === 'list') {
      afterBlock.items = newText.split('\n').map((x) => x.trim()).filter(Boolean);
    } else {
      afterBlock.text = newText;
    }

    const summary = /精简|缩短|凝练/.test(instr)
      ? '删去冗余修饰，压缩句式节奏'
      : /扩写|细节|画面/.test(instr)
        ? '补充感官与场景细节，增强可读性'
        : /加粗|重点|高亮/.test(instr)
          ? '为关键短语加入阅读视觉锚点'
          : '润色措辞与断句，提升杂志编辑质感';

    return {
      source: 'local',
      summary,
      kind: 'update-block',
      beforeBlock,
      afterBlock,
      textDiff: computeDiff(oldText, newText)
    };
  }

  // Optional BYOK OpenAI-compatible Chat Completions call
  async function generateByokRevision(annotation, doc, theme, settings) {
    const block = doc.blocks.find((b) => b.id === annotation.blockId);
    if (!block) throw new Error('未找到目标区块');
    const baseUrl = String(settings.baseUrl || '').replace(/\/+$/, '');
    const apiKey = String(settings.apiKey || '').trim();
    const model = String(settings.model || 'gpt-4o-mini').trim();
    if (!baseUrl || !apiKey) throw new Error('未配置 BYOK API');

    const systemPrompt =
      '你是公众号排版编辑助手「纸序」。请根据主编对指定文章区块的批注意见，返回严格合法的 JSON 对象（不要输出 Markdown 代码块）：' +
      '{"summary":"一句话说明改动要点","updatedText":"修改后的完整中文文本（仅当原区块是文本/标题/引用/SVG文案时提供）","updatedCaption":"修改后的图注（仅图片区块）","suggestedLayout":"可选 full|inset|rounded|polaroid|card"}。' +
      '保持事实准确，语言克制、适合手机阅读，支持 **加粗** 标记。';

    const userPrompt = JSON.stringify({
      articleTitle: doc.title,
      theme: theme.name,
      blockType: block.type,
      blockData: block,
      selectedText: annotation.selectedText || '',
      instruction: annotation.instruction
    }, null, 2);

    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        temperature: 0.4,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ]
      })
    });

    if (!res.ok) {
      throw new Error(`API 返回 HTTP ${res.status}`);
    }
    const payload = await res.json();
    const raw = payload?.choices?.[0]?.message?.content || '';
    const cleaned = raw.trim().replace(/^```(?:json)?\s*|\s*```$/g, '');
    const parsed = JSON.parse(cleaned);

    const beforeBlock = clone(block);
    const afterBlock = clone(block);
    const oldText = getBlockPrimaryText(block);
    let textDiff = null;
    const changes = [];

    if (typeof parsed.updatedText === 'string' && parsed.updatedText.trim()) {
      if (['paragraph', 'heading', 'quote'].includes(block.type)) {
        afterBlock.text = parsed.updatedText.trim();
        textDiff = computeDiff(block.text || '', afterBlock.text);
      } else if (block.type === 'svg-quote') {
        afterBlock.quote = parsed.updatedText.trim();
        textDiff = computeDiff(block.quote || '', afterBlock.quote);
      } else if (block.type === 'svg-reveal') {
        afterBlock.revealText = parsed.updatedText.trim();
        textDiff = computeDiff(block.revealText || '', afterBlock.revealText);
      } else if (block.type === 'list') {
        afterBlock.items = parsed.updatedText.split('\n').map((s) => s.trim()).filter(Boolean);
        textDiff = computeDiff(oldText, afterBlock.items.join('\n'));
      }
    }
    if (block.type === 'image') {
      if (parsed.updatedCaption) {
        afterBlock.caption = parsed.updatedCaption;
        changes.push(`图注：${parsed.updatedCaption}`);
      }
      if (['full', 'inset', 'rounded', 'polaroid', 'card'].includes(parsed.suggestedLayout)) {
        afterBlock.layout = parsed.suggestedLayout;
        changes.push(`图片样式：${parsed.suggestedLayout}`);
      }
    }

    return {
      source: 'llm',
      summary: parsed.summary || `由 ${model} 生成修订建议`,
      kind: 'update-block',
      beforeBlock,
      afterBlock,
      textDiff,
      changes: changes.length ? changes : undefined
    };
  }

  window.PaperRevision = {
    computeDiff,
    renderDiffHtml,
    getBlockPrimaryText,
    generateLocalRevision,
    generateByokRevision
  };
})();
