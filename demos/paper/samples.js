// Built-in switchable rich samples for 纸序 · 公众号排版工作室
'use strict';

window.PAPER_SAMPLES = {
  christmas: {
    id: 'christmas',
    label: '圣诞礼遇季',
    badge: '图文 + SMIL 互动',
    doc: {
      title: '圣诞礼遇季',
      subject: 'MERRY CHRISTMAS',
      subtitle: '冬日市集 · 愿望灯塔 · 灯下礼物',
      author: '纸序生活志',
      themeIndex: 9, // 冬日礼遇
      coverLayout: 3, // 雪景插画刊头
      showCover: true,
      fontSize: 16,
      lineHeight: 1.88,
      customAccent: '',
      blocks: [
        {
          id: 'b-c1',
          type: 'svg-banner',
          badge: '01',
          title: '冬日市集',
          subtitle: 'WINTER MARKET · 12.20 – 12.31',
          style: 'ribbon'
        },
        {
          id: 'b-c2',
          type: 'paragraph',
          text: '循着热可可的香气走进市集，在红杯、松枝与烛光之间，挑一件想带回家的冬日礼物。'
        },
        {
          id: 'b-c3',
          type: 'image',
          src: 'assets/cocoa.jpg',
          layout: 'card',
          width: '100%',
          caption: '海港冬日市集 · 红杯热可可与松枝烛光'
        },
        {
          id: 'b-c4',
          type: 'svg-banner',
          badge: '02',
          title: '愿望灯塔',
          subtitle: '轻触下方海面 · 体验 SVG 点击点亮',
          style: 'stamp'
        },
        {
          id: 'b-c5',
          type: 'paragraph',
          text: '沿海岸的小路走到灯塔前。轻触下方的灯塔画面，点亮海边的夜色，也为今年留下一份心愿。'
        },
        {
          id: 'b-c6',
          type: 'svg-lighthouse',
          beforeText: '轻点，点亮灯塔',
          afterText: '愿望灯塔已点亮'
        },
        {
          id: 'b-c7',
          type: 'svg-divider',
          pattern: 'stars',
          label: 'GIFT'
        },
        {
          id: 'b-c8',
          type: 'heading',
          text: '灯下礼物'
        },
        {
          id: 'b-c9',
          type: 'paragraph',
          text: '把祝福系上丝带，挂到树旁。让一张小卡片和一只认真包好的礼盒，陪你记住这个夜晚。'
        },
        {
          id: 'b-c10',
          type: 'diptych',
          style: 'staggered',
          rounded: true,
          leftSrc: 'assets/ornament.jpg',
          leftCaption: '松枝间的暖灯挂球',
          rightSrc: 'assets/gift.jpg',
          rightCaption: '红缎带冬日礼盒'
        },
        {
          id: 'b-c11',
          type: 'svg-reveal',
          tag: '冬日彩蛋 · SMIL 互动',
          prompt: '轻触揭晓 · 今夜入场礼遇 ＋',
          revealText: '凭本篇推文至海港服务台，领取热可可兑换券 1 张'
        }
      ]
    },
    seedAnnotations: [
      {
        blockId: 'b-c2',
        selectedText: '',
        instruction: '语气再克制一点，提升杂志编辑质感与冬夜留白'
      },
      {
        blockId: 'b-c9',
        selectedText: '',
        instruction: '把这段冬夜祝福转成一张 SVG 金句卡片，增加节庆仪式感'
      }
    ]
  },

  mountain: {
    id: 'mountain',
    label: '山间有信',
    badge: '水墨散文',
    doc: {
      title: '山间有信',
      subject: '山居笔记',
      subtitle: '入山 · 听泉 · 留白',
      author: '纸序副刊',
      themeIndex: 0, // 水墨
      coverLayout: 0, // 主题特写
      showCover: true,
      fontSize: 16,
      lineHeight: 1.92,
      customAccent: '',
      blocks: [
        { id: 'b-m1', type: 'heading', text: '入山' },
        {
          id: 'b-m2',
          type: 'paragraph',
          text: '清晨六点，第一班车把我放在山脚。路边的茶摊刚刚生火，老板递给我一杯热茶，指了指远处的石阶。'
        },
        {
          id: 'b-m3',
          type: 'svg-quote',
          motif: 'frame',
          quote: '雨停以后，先听见山，再看见山。',
          author: '山居手记'
        },
        { id: 'b-m4', type: 'heading', text: '听泉' },
        {
          id: 'b-m5',
          type: 'paragraph',
          text: '拐过一片竹林，泉水沿着青石往下走。我关掉耳机，站在桥头等了好一会儿，才听出流水里还藏着一声鸟鸣。'
        },
        {
          id: 'b-m6',
          type: 'image',
          src: 'assets/article-cover.jpg',
          layout: 'polaroid',
          width: '92%',
          caption: '薄暮时分，远处的山影与微光'
        },
        { id: 'b-m7', type: 'svg-divider', pattern: 'botanical', label: '' },
        { id: 'b-m8', type: 'heading', text: '留白' },
        {
          id: 'b-m9',
          type: 'paragraph',
          text: '回来的路上，我把手机收进口袋。今天最想带回去的，是**这一小段安静**。'
        },
        {
          id: 'b-m10',
          type: 'svg-reveal',
          tag: '一页小笺',
          prompt: '轻触展开 · 留给明天的句子 ＋',
          revealText: '留一角空纸给山间的雾。'
        }
      ]
    },
    seedAnnotations: [
      {
        blockId: 'b-m2',
        selectedText: '',
        instruction: '用更克制有杂志感的散文笔法润色这段入山开场'
      }
    ]
  },

  quarterly: {
    id: 'quarterly',
    label: '季度复盘',
    badge: '商务图解',
    doc: {
      title: 'Q4 内容增长复盘',
      subject: '项目进展',
      subtitle: '进度摘要 · 关键节点 · 下一步',
      author: '内容工作室',
      themeIndex: 4, // 商务
      coverLayout: 1, // 分步手册
      showCover: true,
      fontSize: 16,
      lineHeight: 1.86,
      customAccent: '',
      blocks: [
        {
          id: 'b-q1',
          type: 'svg-stats',
          mode: 'metrics',
          heading: '本季度关键指标一览',
          items: [
            { num: '28 篇', label: '稳定交付', desc: '全量通过微信校验' },
            { num: '-62%', label: '排版耗时', desc: '积木复用 + 批注改稿' },
            { num: '4.6%', label: '互动点击', desc: 'SMIL 展开卡拉动' }
          ]
        },
        { id: 'b-q2', type: 'heading', text: '进度摘要' },
        {
          id: 'b-q3',
          type: 'paragraph',
          text: '本季度我们把写稿、插图与版式验收收拢到同一条工作流。团队不再在文档、排版器和后台之间反复粘贴，**单篇图文交付周期缩短了一半以上**。'
        },
        {
          id: 'b-q4',
          type: 'svg-banner',
          badge: 'STEP',
          title: '标准化出稿三步法',
          subtitle: '从初稿到微信草稿箱的零损耗链路',
          style: 'editorial-rule'
        },
        {
          id: 'b-q5',
          type: 'list',
          ordered: true,
          items: [
            '**选定视觉主题与刊头**：按文章调性匹配 22 套原创色盘与 SVG 刊头。',
            '**穿插图文与矢量模块**：用单图、错落双图与三栏图解打断长文疲劳。',
            '**行内批注精修并复制**：用红绿 Diff 逐条确认改动，保留 SMIL 动效直贴后台。'
          ]
        },
        {
          id: 'b-q6',
          type: 'quote',
          text: '好的排版工具不是让编辑多操心 100 个滑块，而是让每一次局部改稿都精准落回原位。'
        },
        {
          id: 'b-q7',
          type: 'svg-reveal',
          tag: '下季度行动清单',
          prompt: '轻触展开 · Q1 优先事项 ＋',
          revealText: '上线团队共享主题包，支持品牌色一键锁定与合规预检'
        }
      ]
    },
    seedAnnotations: [
      {
        blockId: 'b-q6',
        selectedText: '',
        instruction: '转为 SVG 金句卡片，作为复盘收束亮点'
      }
    ]
  }
};
