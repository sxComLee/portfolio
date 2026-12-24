'use strict';

window.FUSHENG_WORLDS = (function () {
  const TRAITS = ['掌舵', '观察', '即兴', '守护'];
  const LIMITS = ['可以提问', '不向我提问', '只做旁白'];
  const OBJECTS = [
    { name: '怀表', glyph: '◷', tag: '时间', vibe: '倒转与留驻' },
    { name: '磁带', glyph: '◉', tag: '声音', vibe: '未说出口的旧话' },
    { name: '车票', glyph: '▭', tag: '去向', vibe: '临时改道的契机' },
    { name: '提灯', glyph: '◈', tag: '微光', vibe: '照见暗处的人' },
    { name: '旧信', glyph: '✉', tag: '字迹', vibe: '迟来的解释' },
    { name: '钥匙', glyph: '⚷', tag: '边界', vibe: '一扇还没打开的门' }
  ];
  const OBJECT_MAP = Object.fromEntries(OBJECTS.map((o) => [o.name, o]));

  const PRESET_CASTS = [
    {
      id: 'old-friends',
      label: '深夜旧友组',
      hint: '怀旧 · 慢热 · 容易走心',
      seats: [
        { alias: '阿湛', trait: '掌舵', object: '怀表', voice: '这趟车并没有晚点，只是我们在等同一个人。', limit: '可以提问', source: '示例阵容' },
        { alias: '小鹿', trait: '观察', object: '磁带', voice: '刚才广播里，好像混进了十年前的声音。', limit: '可以提问', source: '示例阵容' },
        { alias: '阿澈', trait: '即兴', object: '车票', voice: '万一我才是那个偷偷改了站牌的人呢？', limit: '可以提问', source: '示例阵容' },
        { alias: '知夏', trait: '守护', object: '提灯', voice: '只要这盏灯还没灭，谁都来得及回头。', limit: '不向我提问', source: '示例阵容' }
      ]
    },
    {
      id: 'rainy-bookworms',
      label: '雨夜慢聊局',
      hint: '克制 · 敏锐 · 偏好轻声对话',
      seats: [
        { alias: '林晚', trait: '观察', object: '旧信', voice: '夹在第 47 页的那张便签，字迹其实很眼熟。', limit: '可以提问', source: '示例阵容' },
        { alias: '沉舟', trait: '守护', object: '提灯', voice: '外面雨太大了，先把窗台上的书收进来吧。', limit: '不向我提问', source: '示例阵容' },
        { alias: '南乔', trait: '掌舵', object: '钥匙', voice: '打烊前我们把这四页信拼完，再决定锁不锁门。', limit: '可以提问', source: '示例阵容' },
        { alias: '言序', trait: '即兴', object: '磁带', voice: '如果今晚停雨失败，我就把书店改造成电台。', limit: '只做旁白', source: '示例阵容' }
      ]
    },
    {
      id: 'rooftop-spark',
      label: '周末破冰局',
      hint: '即兴 · 脑洞 · 适合熟人加新友',
      seats: [
        { alias: '周燃', trait: '即兴', object: '车票', voice: '全城停电反而像老天给我们批了一张逃班通行证。', limit: '可以提问', source: '示例阵容' },
        { alias: '麦冬', trait: '掌舵', object: '钥匙', voice: '天台水箱后面那把备锁，我知道该怎么接通信号灯。', limit: '可以提问', source: '示例阵容' },
        { alias: '可可', trait: '观察', object: '怀表', voice: '对面楼每三分钟闪一次手电，不是巧合。', limit: '可以提问', source: '示例阵容' },
        { alias: '阿屿', trait: '守护', object: '旧信', voice: '冰汽水还剩四罐，先把大家的话都听完再发信号。', limit: '可以提问', source: '示例阵容' }
      ]
    }
  ];

  const WORLDS = [
    {
      id: 'night-train',
      vol: 'VOL. 01',
      title: '不存在的夜车',
      shortTitle: '不存在的夜车',
      genre: '悬疑怀旧',
      duration: '约 5 分钟',
      tagline: '你们拿着同一张座位的票，车窗外亮起了十年前拆掉的站台。',
      premise: '23:57，一列不在时刻表上的绿皮夜车停在山谷之间。四位乘客的票面印着同一个座位号，各自随身的信物却在同时发出异常回响。',
      hook: '当过去的站台和未知的海岸同时出现，这一车人会选择留住哪一分钟？',
      timeBadge: '23:57 · 今夜 → 未知站',
      palette: {
        bgTop: '#1d1c31',
        bgMid: '#58293c',
        bgLow: '#141321',
        accent: '#f6a07b',
        gold: '#e4be7e',
        glow: '#ec784f'
      },
      // Used by the Central Director to score cast affinity
      affinity: {
        traits: { '掌舵': 18, '观察': 16, '即兴': 14, '守护': 16 },
        objects: { '怀表': 14, '车票': 14, '磁带': 10, '提灯': 10, '旧信': 7, '钥匙': 6 },
        quietBonus: 8,
        talkBonus: 6,
        why: '你们带的信物与「时间、车程与重逢」高度呼应，适合在夜行列车里用轻微悬疑打开彼此的故事。'
      },
      roles: {
        '掌舵': {
          title: '失忆的列车调度员',
          angle: '擅长在混乱里定下方向，却最怕承认自己也会犹豫',
          clue: (ctx) => `仪表盘下压着一张手写时刻表，笔迹和你一模一样。最末一行写着：「只要还有人记得这里，本站就不会消失。」你的${ctx.object}${ctx.propEffect}。`,
          optA: { label: '给旧站台多留一分钟', axis: 'remember', effect: (p) => `${p.alias}按下停靠阀，${p.object}折射出一片暖光，十年前的月台钟声重新响起。` },
          optB: { label: '把发车时间拨向明天', axis: 'forward', effect: (p) => `${p.alias}合上时刻表，${p.object}轻震三下，前方的山谷豁然展开一条通往海边的铁轨。` }
        },
        '观察': {
          title: '来自未来的证词收藏家',
          angle: '总能注意到别人忽略的细节，替大家记着没说完的话',
          clue: (ctx) => `车窗反射出不属于今晚的画面：你们四个人在某个明天的午后放声大笑。你手里的${ctx.object}${ctx.propEffect}，像一段尚未寄出的证词。`,
          optA: { label: '把这段未来的证据公之于众', axis: 'reveal', effect: (p) => `${p.alias}把${p.object}放到小桌中央，车厢里沉默了一秒，每个人都认出了自己的笑声。` },
          optB: { label: '先替大家收好，等下车再拆', axis: 'protect', effect: (p) => `${p.alias}悄悄合拢${p.object}，把最尖锐的那段真相先留在了温柔的阴影里。` }
        },
        '即兴': {
          title: '最后一站的逃票诗人',
          angle: '习惯用玩笑把沉重的话说轻，却在关键时刻敢打破规则',
          clue: (ctx) => `检票孔里慢慢浮出两句诗。念出上半句，列车会停在回忆里；念出下半句，车厢会穿过无名隧道。你的${ctx.object}${ctx.propEffect}。`,
          optA: { label: '即兴念出上半句：停在这里等故人', axis: 'remember', effect: (p) => `${p.alias}举起${p.object}笑着念完上半句，车轮放慢，窗外飘起旧夏天的晚风。` },
          optB: { label: '改写下半句：去地图上没有的新站', axis: 'forward', effect: (p) => `${p.alias}用${p.object}敲了敲窗框，把诗尾改成一句冒险邀约，铁轨随之改道。` }
        },
        '守护': {
          title: '掌管重逢的站台灯长',
          angle: '总是默默替大家兜底，在意每个人今晚是否安稳',
          clue: (ctx) => `车厢忽然熄灯三秒。你掌心的火种只够点亮两处之一：照亮身后快要褪色的站牌，或照亮车头通往远方的路轨。你的${ctx.object}${ctx.propEffect}。`,
          optA: { label: '把光留给旧站牌与同行的人', axis: 'protect', effect: (p) => `${p.alias}护住${p.object}发出的暖光，整节车厢像客厅一样亮了起来。` },
          optB: { label: '把光借给车头灯，照亮未知隧道', axis: 'reveal', effect: (p) => `${p.alias}将${p.object}举到窗边，一道光束穿透雾气，露出了隧道尽头的海岸线。` }
        }
      },
      propEffects: {
        '怀表': '的秒针正在倒着走，每退一格，站牌上的字就更清晰一分',
        '磁带': '自动开始转动，倒出了刚才车厢里没说出口的那句话',
        '车票': '背面悄悄多出了第五个人的签名与座位号',
        '提灯': '照出了车窗玻璃里另一节并行前进的温暖车厢',
        '旧信': '封口自己松开，露出一张写着今晚日期的乘车便条',
        '钥匙': '轻轻发烫，正好对得上列车长室那扇半掩的铜门'
      },
      twists: [
        '广播突然沙沙作响，列车员报出的竟不是站名，而是你们刚才留下的关键词。',
        '车厢连接处的时钟停在 23:59，整列夜车把最后一次道岔切换权交到了小桌中央。',
        '窗外同时出现了两座月台：左边亮着熟悉的橙色旧灯，右边吹来带盐味的海风。'
      ],
      act2Options: {
        remember: [
          { id: 'old-photo', label: '一起走下旧站台，补拍那张迟到的合照', endingTitle: '迟到的合照', story: '相机在月台长椅上自己按下快门。十年后的你们，终于并肩出现在当年那张空白相纸里。' },
          { id: 'tea-note', label: '在时刻表夹一张约好明天的字条，然后上车', endingTitle: '明天老地方见', story: '字条滑进铜质时刻表。第二天醒来，四个人几乎同时想起同一家街角老茶馆。' },
          { id: 'stay-lantern', label: '把今晚的秘密留在月台灯下，轻装返程', endingTitle: '月台余温', story: '列车缓缓倒出山谷，旧站台的灯亮了一整夜，像替你们守住了一个不用解释的默契。' }
        ],
        forward: [
          { id: 'dawn-sea', label: '穿过隧道直奔海边，等天光第一班车', endingTitle: '天光第一班', story: '海水把铁轨洗成银白色。你们在晨雾里脱下鞋，决定天亮前谁也不再看表。' },
          { id: 'fifth-ticket', label: '把第五张空白车票寄给一年后的彼此', endingTitle: '第五位乘客', story: '一年后的某个雨夜，一封没有落款的信落在桌上，里面是一张写着你们新暗号的车票。' },
          { id: 'pocket-star', label: '请司机为旧站留一盏灯，继续驶向远方', endingTitle: '口袋里的星光', story: '远处的站台灯越缩越小，最后化作四个人口袋里温热的星点，陪你们回到清晨。' }
        ],
        reveal: [
          { id: 'echo-platform', label: '打开车窗，把没说完的那句话喊给回声听', endingTitle: '月台上的回声', story: '你们一起向山谷挥手，远方月台也伸出四只手。那些来不及说出口的话，今晚终于有了回音。' },
          { id: 'open-archive', label: '把所有信物摆成一排，封存成今夜的共同证词', endingTitle: '夜车证词', story: '四件信物在车灯下排成一条时间线。原来这趟车不是为了逃离现实，而是为了确认彼此还在。' },
          { id: 'new-timetable', label: '一起重画一张只属于四人的新时刻表', endingTitle: '私人时刻表', story: '列车员收起旧表，把你们手画的新路线贴在车门上。下一站的名字，由你们下一次相聚决定。' }
        ],
        protect: [
          { id: 'warm-cabin', label: '不急着下车，在暖黄车厢里多聊十分钟', endingTitle: '暖光车厢', story: '没有人催促你们做决定。车轮匀速轻响，窗外流星掠过，整节车厢成了一间漂浮的客厅。' },
          { id: 'quiet-keep', label: '把彼此的秘密各藏一半，留待下次重逢揭晓', endingTitle: '半枚暗号', story: '你们各自带走半句伏笔。下一次围坐一桌时，只要提起今夜的信物，故事就会自动续写。' },
          { id: 'dawn-return', label: '护送每位乘客稳稳回到天亮前的路口', endingTitle: '无名晨站', story: '车轮转完最后一圈，天光刚好漫过山脊。大家笑着各自回家，心里比昨晚更松弛。' }
        ]
      }
    },
    {
      id: 'rain-bookstore',
      vol: 'VOL. 02',
      title: '雨夜旧书店',
      shortTitle: '雨夜旧书店',
      genre: '克制治愈',
      duration: '约 5 分钟',
      tagline: '暴雨封住了老街，阁楼旧书店里藏着四页夹错书本的旧信。',
      premise: '22:15，台风外围的暴雨让四个人困在同一家即将搬迁的阁楼旧书店。店主留下一张纸条：「停雨前，你们要把四页散落的信归位，或者一起重写结局。」',
      hook: '有些话当年没寄出去，今晚该原封不动地还给过去，还是当面读给现在的人？',
      timeBadge: '22:15 · 停雨前 · 阁楼书屋',
      palette: {
        bgTop: '#162426',
        bgMid: '#2f4b48',
        bgLow: '#11191a',
        accent: '#e29e6c',
        gold: '#e7cf98',
        glow: '#6db59c'
      },
      affinity: {
        traits: { '观察': 20, '守护': 20, '掌舵': 13, '即兴': 11 },
        objects: { '旧信': 16, '提灯': 14, '磁带': 12, '钥匙': 10, '怀表': 7, '车票': 5 },
        quietBonus: 14,
        talkBonus: 5,
        why: '阵容里「观察 / 守护」气场与克制边界占优，最适合节奏舒缓、重视留白与细节共鸣的雨夜旧书店。'
      },
      roles: {
        '掌舵': {
          title: '临时代理店长',
          angle: '习惯先把场面稳住，暗地里其实最舍不得这家店关门',
          clue: (ctx) => `柜台账本最后一页记录着四个借书人的名字，借期正好在今晚到期。你的${ctx.object}${ctx.propEffect}，提醒你必须在停雨前决定书店的去留。`,
          optA: { label: '把书店钥匙和旧账一起交给今晚的人', axis: 'reveal', effect: (p) => `${p.alias}把${p.object}放在木柜台上，像把一家店的记忆正式托付给在座各位。` },
          optB: { label: '按书脊编号重新整理，留给下一任读者', axis: 'remember', effect: (p) => `${p.alias}用${p.object}压住账页，雨声敲在窗棂上，整个阁楼安静得像被时间折叠。` }
        },
        '观察': {
          title: '夹页笺的拾荒者',
          angle: '总能从一行批注里读出别人的心事，懂得适可而止',
          clue: (ctx) => `你在绝版诗集里翻出一张折了三次的纸笺，上面写着一句只对今晚有效的话。你随身的${ctx.object}${ctx.propEffect}。`,
          optA: { label: '把这页批注放进书桌灯下分享', axis: 'reveal', effect: (p) => `${p.alias}展开${p.object}旁的纸笺，柔黄台灯把每个人的影子都拉近了一点。` },
          optB: { label: '折回原页，只转述最温柔的那半句', axis: 'protect', effect: (p) => `${p.alias}借着${p.object}护住纸页，给了房间里每个人最舒服的距离。` }
        },
        '即兴': {
          title: '躲雨的深夜电台主播',
          angle: '能把尴尬的冷场变成有趣的故事，总带着点不按常理的浪漫',
          clue: (ctx) => `角落的老式收音机忽然响起电流声，似乎能把今晚的对话播给整条雨夜老街。你的${ctx.object}${ctx.propEffect}。`,
          optA: { label: '即兴开一档 3 分钟书店雨夜广播', axis: 'forward', effect: (p) => `${p.alias}拿着${p.object}当麦克风，阁楼里第一次响起轻松的笑声。` },
          optB: { label: '只录给在座四个人听的私人彩蛋', axis: 'protect', effect: (p) => `${p.alias}调低音量，用${p.object}把这一小段即兴只留在了屋檐之下。` }
        },
        '守护': {
          title: '替书修补书脊的装帧师',
          angle: '习惯用细致的方式照顾大家的情绪，不爱喧哗',
          clue: (ctx) => `窗缝渗进雨水，最靠窗那摞旧信马上要被打湿。你只能先抢救一捆：写满遗憾的旧信，还是留着大片空白的新笔记。你的${ctx.object}${ctx.propEffect}。`,
          optA: { label: '先擦干旧信，守住过去的字迹', axis: 'remember', effect: (p) => `${p.alias}把${p.object}放在窗边挡风，旧墨迹在热茶雾气里慢慢稳住了。` },
          optB: { label: '护住空白笔记，留给今晚写新页', axis: 'forward', effect: (p) => `${p.alias}捧着${p.object}递出新本子，邀请大家翻开雨后的第一页。` }
        }
      },
      propEffects: {
        '怀表': '在木桌面上滴答走慢，像把停雨的时间拉长了半小时',
        '磁带': '刚好能放进柜台后的旧卡座，传出雨滴与翻书声',
        '车票': '夹在书页里当书签，背面的目的地被雨水晕开成了新地名',
        '提灯': '把阁楼斜顶照出一圈暖橘色光晕，盖过了窗外的雷声',
        '旧信': '纸角沾着淡淡松木香，落款处留着一块等你补齐的空白',
        '钥匙': '恰好能打开书架最底层那只尘封已久的铁皮信箱'
      },
      twists: [
        '雨势忽然变小，门铃自己响了一声——四页散落的信刚好拼成了一封寄给「今夜同屋人」的信。',
        '阁楼顶灯闪了两下，热红茶刚好泡好。店主留下的最后一行字显了出来：「选一本书，把今晚夹进去。」',
        '窗外积水映出路灯光，雨快停了。离开前，书店只允许你们共同留下一句不署名的扉页题词。'
      ],
      act2Options: {
        remember: [
          { id: 'shelve-letter', label: '把四页旧信合订成册，放回书架最显眼的位置', endingTitle: '第 47 页的雨夜', story: '雨停时门外飘起桂花味。那本新装订的小书静静立在窗边，像为旧日留了一盏不灭的小灯。' },
          { id: 'tea-pact', label: '在书店留言簿画下暗号，约好下一次雨夜再来', endingTitle: '屋檐下的约定', story: '留言簿翻过新的一页。没人写下真名，但四个人都知道下次下雨该往哪条巷子拐。' },
          { id: 'keep-book', label: '每人挑一本最像彼此的旧书交换带走', endingTitle: '互换书签', story: '走出书店时天空已泛起青色。每本书里都多了一枚只属于今晚的折角。' }
        ],
        forward: [
          { id: 'open-night-radio', label: '把今晚的故事录成书店告别广播，推门走进晴夜', endingTitle: '停雨后的电台', story: '老街路灯倒映在水洼里。告别一家旧书店最好的方式，是带着新的笑声走出门口。' },
          { id: 'blank-chapter', label: '在空白笔记里合写一则明天才会发生的预言', endingTitle: '未完的扉页', story: '纸页合上时雨刚好停。四个人踩着湿漉漉的石板路散步，仿佛刚刚共同出版了一本短篇集。' },
          { id: 'new-key', label: '把铁皮信箱改成四人专属的「慢递树洞」', endingTitle: '巷口树洞', story: '钥匙被放回门楣暗格。以后谁有想轻声说的话，都可以挑个雨夜来投一页纸。' }
        ],
        reveal: [
          { id: 'read-aloud', label: '就着台灯轮流读出信里最动人的一句', endingTitle: '灯下朗读会', story: '雨水顺着玻璃滑落，四段声音交替响起。原来被认真听见的感觉，比晴天更暖。' },
          { id: 'honest-margin', label: '在书页空白处各自留下一句坦诚批注', endingTitle: '页边真话', story: '批注没有署名，却让每个人都笑着认出了彼此的语气。阁楼一下子成了最安心的角落。' },
          { id: 'unlock-box', label: '打开铁皮信箱，看看店主藏了十年的回信', endingTitle: '十年前的回信', story: '铁盒里只有一张手绘街区地图，标着四家宵夜小馆——店主早就猜到你们聊完会饿。' }
        ],
        protect: [
          { id: 'quiet-tea', label: '不拆穿任何人的心事，安安静静喝完这壶热茶', endingTitle: '一壶听雨茶', story: '有时最好的陪伴是不必把话说透。茶凉时雨也停了，每个人心里都多了一份轻盈。' },
          { id: 'bookmark-gift', label: '把各自的信物意象画成一枚共享书签', endingTitle: '雨夜书签', story: '四道简单线条拼成一幅小画。不需要长篇大论，就能记住今晚屋檐下的温度。' },
          { id: 'walk-home', label: '撑起两把大伞，慢慢护送彼此走出老街', endingTitle: '同伞归途', story: '巷口灯光亮得正好。一场本来会被淋湿的意外，变成了一整年里最温柔的夜晚。' }
        ]
      }
    },
    {
      id: 'blackout-roof',
      vol: 'VOL. 03',
      title: '停电的顶楼天台',
      shortTitle: '停电的顶楼天台',
      genre: '轻松即兴',
      duration: '约 5 分钟',
      tagline: '城市大停电 30 分钟，四位邻居带着各自的小物件逃上了天台。',
      premise: '21:30，整个街区突然跳闸停电。电梯停摆、手机信号飘忽，四位平时只点头打招呼的人抱着各自的随身物件爬上顶楼天台，意外撞见对面高楼发来的神秘摩斯灯光。',
      hook: '恢复供电前还有三十分钟，你们要回一条怎样的城市暗号？',
      timeBadge: '21:30 · 复电倒计时 · 顶楼天台',
      palette: {
        bgTop: '#141a34',
        bgMid: '#2a3769',
        bgLow: '#0e1120',
        accent: '#f7c56b',
        gold: '#8ce0d8',
        glow: '#6284f5'
      },
      affinity: {
        traits: { '即兴': 22, '掌舵': 18, '观察': 14, '守护': 12 },
        objects: { '钥匙': 14, '车票': 12, '提灯': 12, '怀表': 10, '磁带': 10, '旧信': 7 },
        quietBonus: 4,
        talkBonus: 14,
        why: '当前阵容「即兴 / 掌舵」能量饱满且互动开放，最适合脑洞大开、节奏明快的停电天台破冰剧场。'
      },
      roles: {
        '掌舵': {
          title: '天台临时指挥官',
          angle: '天然自带组织力，停电五分钟就能把野餐垫和手电筒安排明白',
          clue: (ctx) => `配电室备用闸盒的倒计时显示还有 28 分钟复电。对面楼的闪光似乎在问：「这栋楼有人醒着吗？」你的${ctx.object}${ctx.propEffect}。`,
          optA: { label: '组织大家排练一组超帅的灯光回复', axis: 'forward', effect: (p) => `${p.alias}举起${p.object}打起节拍，天台瞬间变成了临时信号塔。` },
          optB: { label: '先清点手头补给，把天台布置成星空客厅', axis: 'protect', effect: (p) => `${p.alias}用${p.object}划出一块舒适区，紧张的停电夜一下松弛了下来。` }
        },
        '观察': {
          title: '对面楼信号的破译员',
          angle: '眼尖心细，总能从别人当成噪音的细节里发现有趣规律',
          clue: (ctx) => `你数了三轮闪光频率：短-短-长，居然和你们刚才聊到的小秘密对上了节拍。你的${ctx.object}${ctx.propEffect}。`,
          optA: { label: '破译并公开这份「街区彩蛋信号」', axis: 'reveal', effect: (p) => `${p.alias}对照${p.object}念出破译结果，天台上响起一阵「居然真的有人回应」的欢呼。` },
          optB: { label: '故意加一点幽默暗号，看看对面怎么接', axis: 'forward', effect: (p) => `${p.alias}借着${p.object}回了一串俏皮的节奏，对面果然立刻多闪了两下。` }
        },
        '即兴': {
          title: '带汽水上楼的破冰玩家',
          angle: '冷场终结者，最擅长把突发事故变成大家哈哈大笑的派对',
          clue: (ctx) => `既然今晚不用回消息也不用赶方案，你提议玩一轮「复电前必须说一件离谱但可爱的小事」。你的${ctx.object}${ctx.propEffect}。`,
          optA: { label: '用随身信物起头，抛一个脑洞大开的都市传说', axis: 'forward', effect: (p) => `${p.alias}晃了晃${p.object}开了个头，整片星空下的笑声盖过了远处的车流。` },
          optB: { label: '把话筒交给最安静的人，替他/她撑场', axis: 'protect', effect: (p) => `${p.alias}把${p.object}轻轻递过去，让平时话不多的人也舒舒服服接上了话茬。` }
        },
        '守护': {
          title: '备好驱蚊水与毛毯的夜风守望者',
          angle: '总能注意到谁冷了、谁还没插上话，是聚会里最让人安心的存在',
          clue: (ctx) => `楼顶晚风忽然转凉，城市霓虹全灭后，竟露出了平日看不见的夏季银河。你的${ctx.object}${ctx.propEffect}。`,
          optA: { label: '提醒大家抬头看三分钟真正的星空', axis: 'remember', effect: (p) => `${p.alias}放轻声音指着天际，${p.object}映出星光，四个人难得一起安静地仰起头。` },
          optB: { label: '把大家的愿望折进今晚的屋顶胶囊', axis: 'protect', effect: (p) => `${p.alias}借着${p.object}收拢起四份零碎心愿，像给这栋楼藏下一份温柔备份。` }
        }
      },
      propEffects: {
        '怀表': '的夜光指针正好可以当做摩斯灯的节拍器',
        '磁带': '被你用来敲出一段复古 BGM 节奏，自带天台电影氛围',
        '车票': '成了今晚「逃离 996 三十分钟」的头等舱入场券',
        '提灯': '一亮起来就成了整个街区最显眼的温柔灯塔',
        '旧信': '背面的空白页正好拿来记录对面楼的闪光密码',
        '钥匙': '叮当一响，顺手帮大家打开了天台储物箱里的折叠椅'
      },
      twists: [
        '距离复电只剩 3 分钟！对面楼突然齐刷刷亮起五扇手电窗，像在等你们发最后一条信号。',
        '晚风吹过水箱，整个街区难得没有一点广告牌光污染。复电前，你们打算怎么收尾这 30 分钟？',
        '楼下传来保安大哥的喇叭声：「马上合闸啦！」但在灯光重新刺眼之前，天台还属于你们最后一分钟。'
      ],
      act2Options: {
        forward: [
          { id: 'signal-party', label: '合力向对面楼打出「下周五楼下宵夜」的灯光暗号', endingTitle: '跨楼暗号', story: '全城灯光轰然亮起的一瞬，对面楼也齐齐比了个耶。平时互不相识的城市，今晚多了一群同伙。' },
          { id: 'roof-club', label: '宣布成立「停电才开会」天台俱乐部', endingTitle: '停电俱乐部', story: '电梯恢复运行的提示音响起。四个人约定下次不用等停电，有空就带汽水上楼吹风。' },
          { id: 'remix-night', label: '把今晚的即兴笑话编成一句楼栋暗号', endingTitle: '天台热梗', story: '后来每次在电梯里偶遇，只要提起今晚的那件信物，四个人都会忍不住同时笑出声。' }
        ],
        remember: [
          { id: 'star-silence', label: '关掉所有光源，在最后六十秒安静看银河', endingTitle: '城市银河', story: '复电的瞬间城市重新喧闹，但那一分钟头顶真正的星空，留在了四个人的共同记忆里。' },
          { id: 'sky-postcard', label: '在天台栏杆记下今晚的星座和日期', endingTitle: '天台星图', story: '不需要昂贵的门票，一片停电的屋顶和四个刚好聊得来的人，就足够写进今年的最好夜晚。' },
          { id: 'slow-descent', label: '复电后不坐电梯，边聊天边走下楼梯', endingTitle: '慢走十七层', story: '声控灯一层一层为你们亮起。本来只想躲个停电，却意外收获了一段舍不得结束的聊天。' }
        ],
        reveal: [
          { id: 'decode-win', label: '把破译的摩斯信号和四件信物拼成屋顶彩蛋', endingTitle: '街区彩蛋', story: '对面楼发来的原来只是「有人带扑克吗」。四个人在屋顶笑到直不起腰，夜风都变甜了。' },
          { id: 'truth-soda', label: '碰一下手里的汽水罐，敬今晚所有诚实的瞬间', endingTitle: '汽水碰杯', story: '塑料罐碰不出玻璃的脆响，却碰出了最轻松的默契。灯光亮起时，陌生感已经彻底消失。' },
          { id: 'next-signal', label: '约好下个月满月夜，在同一块水箱旁对暗号', endingTitle: '满月复诊', story: '街区重新恢复霓虹，但你们已经悄悄在忙碌的生活里，预留了一个随时可逃的屋顶。' }
        ],
        protect: [
          { id: 'gentle-landing', label: '互相确认都安全下楼，给今夜留一张无压力纪念票', endingTitle: '温柔复电', story: '灯光没有突然刺眼，而是像幕布缓缓拉开。每个人都带着刚刚好的电量回到自己的房间。' },
          { id: 'roof-capsule', label: '把四个人的小愿望封进储物箱，明年再拆', endingTitle: '天台胶囊', story: '铁盒锁上时刚好来电。那 30 分钟像生活特意剪出来的一段彩蛋，谁也没有觉得浪费。' },
          { id: 'night-snack', label: '顺路去楼下便利店买热关东煮，再各自道晚安', endingTitle: '复电后的关东煮', story: '便利店冷柜重新发出嗡嗡声。四碗冒热气的汤，让一个普通的停电夜有了电影结尾的味道。' }
        ]
      }
    }
  ];

  // Analyze the 4 Agent cards and score all 3 worlds dynamically
  function analyzeCast(seats) {
    const traitCounts = {};
    const objectCounts = {};
    let quietCount = 0;
    let talkCount = 0;
    let voiceCount = 0;

    seats.forEach((s) => {
      traitCounts[s.trait] = (traitCounts[s.trait] || 0) + 1;
      objectCounts[s.object] = (objectCounts[s.object] || 0) + 1;
      if (s.limit === '可以提问') talkCount++;
      else quietCount++;
      if (s.voice && s.voice.trim()) voiceCount++;
    });

    const scores = WORLDS.map((w) => {
      let raw = 34;
      seats.forEach((s, idx) => {
        const anchorBoost = idx < 2 ? 0.34 : 0.16;
        raw += (w.affinity.traits[s.trait] || 12) * anchorBoost;
        raw += (w.affinity.objects[s.object] || 6) * 0.62;
      });
      if (quietCount >= 2) raw += w.affinity.quietBonus;
      if (talkCount >= 3) raw += w.affinity.talkBonus;
      if (talkCount === 4) raw += w.id === 'blackout-roof' ? 9 : w.id === 'night-train' ? 1 : -3;
      if (quietCount === 1 && talkCount === 3) raw += w.id === 'night-train' ? 8 : -2;
      const pct = Math.max(66, Math.min(97, Math.round(raw)));
      return { worldId: w.id, pct, world: w };
    }).sort((a, b) => b.pct - a.pct);

    const top = scores[0];
    const leadSeat = seats.find((s) => s.trait === '掌舵') || seats[0];
    const sparkSeat = seats.find((s) => s.trait === '即兴') || seats[2];
    const calmSeat = seats.find((s) => s.trait === '守护' || s.trait === '观察') || seats[1];

    let chemistryTitle = '默契平衡型群像';
    if (quietCount >= 2) chemistryTitle = '克制留白型群像';
    else if (talkCount === 4 && voiceCount >= 3) chemistryTitle = '高能即兴型群像';
    else if ((objectCounts['怀表'] || 0) + (objectCounts['车票'] || 0) >= 2) chemistryTitle = '怀旧故事型群像';

    const rationale = `${leadSeat.alias}（${leadSeat.trait}·${leadSeat.object}）与${sparkSeat.alias}（${sparkSeat.trait}·${sparkSeat.object}）形成主轴张力，${calmSeat.alias}稳住情绪安全感。${top.world.affinity.why}`;

    // Build 4-seat relationship tension edges for the SVG web
    const edges = [
      { from: 0, to: 1, label: '线索互证', strength: 0.9 },
      { from: 1, to: 2, label: '节奏反差', strength: 0.85 },
      { from: 2, to: 3, label: '冒险与兜底', strength: 0.92 },
      { from: 3, to: 0, label: '信任共振', strength: 0.8 },
      { from: 0, to: 2, label: '方向分歧', strength: 0.72 }
    ];

    return {
      recommendedId: top.worldId,
      scores,
      scoreMap: Object.fromEntries(scores.map((s) => [s.worldId, s.pct])),
      chemistryTitle,
      rationale,
      quietCount,
      talkCount,
      edges
    };
  }

  function getWorld(id) {
    return WORLDS.find((w) => w.id === id) || WORLDS[0];
  }

  // Dynamically weave a personalized 3-act script from the 4 Agent cards + selected world + variation seed
  function generateScript(worldId, seats, seed = 0) {
    const world = getWorld(worldId);
    const analysis = analyzeCast(seats);
    const twistIndex = Math.abs(seed) % world.twists.length;

    const castRoles = seats.map((seat, idx) => {
      const archetype = world.roles[seat.trait] || world.roles['观察'];
      const propEffect = world.propEffects[seat.object] || '发出了一点只属于今夜的微弱回响';
      const partner = seats[(idx + 1) % seats.length];
      return {
        seatIndex: idx,
        alias: seat.alias,
        trait: seat.trait,
        object: seat.object,
        voice: seat.voice,
        limit: seat.limit,
        roleTitle: archetype.title,
        roleAngle: archetype.angle,
        whyCast: `因为入场卡选择了「${seat.trait}」气场并携带「${seat.object}」，中控导演安排 ${seat.alias} 担任「${archetype.title}」，与 ${partner.alias} 构成叙事牵引。`,
        clue: archetype.clue({ object: seat.object, propEffect, alias: seat.alias, partner: partner.alias }),
        optA: {
          label: archetype.optA.label,
          axis: archetype.optA.axis,
          effectText: archetype.optA.effect(seat)
        },
        optB: {
          label: archetype.optB.label,
          axis: archetype.optB.axis,
          effectText: archetype.optB.effect(seat)
        }
      };
    });

    const castSignature = seats.map((s) => `${s.alias}的${s.object}`).join('、');
    const draftNote = `已基于 ${seats.map((s) => s.alias).join(' / ')} 的 4 张入场卡动态编排：融入 ${castSignature}，并按边界配置了 ${analysis.quietCount} 席静默/旁白护栏。`;

    return {
      worldId: world.id,
      vol: world.vol,
      title: world.title,
      genre: world.genre,
      timeBadge: world.timeBadge,
      premise: world.premise,
      hook: world.hook,
      seed,
      source: 'local-director',
      draftNote,
      twist: world.twists[twistIndex],
      castRoles,
      buildOpeningForTurn(turnIndex, history) {
        const current = castRoles[turnIndex];
        if (turnIndex === 0) {
          return `${world.premise} 聚光灯先落在 ${current.alias}（${current.roleTitle}）身上。`;
        }
        const prev = history[history.length - 1];
        if (!prev || prev.skipped) {
          return `上一席选择了留白，空气安静了两秒。轮到 ${current.alias} 接过这节节奏。`;
        }
        const voiceEcho = prev.voice ? `耳边还回荡着 ${prev.alias} 刚才那句「${prev.voice}」。` : '';
        return `${prev.effectText}${voiceEcho} 视线顺着光线移到 ${current.alias} 手里的${current.object}。`;
      },
      buildAct2(history) {
        const axisCount = { remember: 0, forward: 0, reveal: 0, protect: 0 };
        const activatedProps = [];
        const activePlayers = [];
        history.forEach((h) => {
          if (h.axis) axisCount[h.axis] = (axisCount[h.axis] || 0) + 1;
          if (!h.skipped) {
            activatedProps.push(`${h.alias}的${h.object}`);
            activePlayers.push(h.alias);
          }
        });
        const sortedAxes = Object.entries(axisCount).sort((a, b) => b[1] - a[1]);
        const dominantAxis = sortedAxes[0][1] > 0 ? sortedAxes[0][0] : 'protect';
        const axisNames = { remember: '怀旧留驻', forward: '破界前行', reveal: '坦诚揭秘', protect: '温柔守护' };
        const propLine = activatedProps.length
          ? `前四席依次唤醒了 ${activatedProps.join('、')}，整场氛围偏向「${axisNames[dominantAxis]}」。`
          : '前四席选择了默契的留白，让空气自己说完了开场。';

        const options = world.act2Options[dominantAxis] || world.act2Options.protect;
        return {
          dominantAxis,
          axisName: axisNames[dominantAxis],
          headline: `${world.shortTitle} · ${axisNames[dominantAxis]}时刻`,
          broadcast: `${propLine} ${world.twists[twistIndex]}`,
          options
        };
      },
      buildFinale(act2Data, chosenOption, history) {
        const isSkip = !chosenOption;
        const endingTitle = isSkip ? '留白终章' : chosenOption.endingTitle;
        const baseStory = isSkip
          ? '没有人催促你们做最终决定。时钟走过零点，这一晚最珍贵的部分，就是大家安稳坐在一起的这五分钟。'
          : chosenOption.story;

        const chosenVoice = history.find((h) => h.voice && !h.skipped);
        const activatedProps = history.filter((h) => !h.skipped).map((h) => h.object);
        const uniqueProps = [...new Set(activatedProps)];
        const epilogueFull = chosenVoice
          ? `散场前，有人重新念起 ${chosenVoice.alias} 的那句「${chosenVoice.voice}」，${uniqueProps.join('、') || '今夜微光'}成了你们独有的暗号。`
          : `四件随身信物（${uniqueProps.join('、') || '静默留白'}）在灯光下各归原位，成为下一次相聚的伏笔。`;
        const epilogueRedacted = `四席共同完成了「${act2Data.axisName}」走向的《${world.shortTitle}》。本纪念票已隐藏全部化名、个人台词与私人信物，仅保留共同决定的故事余响。`;

        return {
          endingTitle,
          choiceLabel: isSkip ? '让故事在留白中自然落幕' : chosenOption.label,
          axisName: act2Data.axisName,
          story: baseStory,
          epilogueFull,
          epilogueRedacted,
          beatsSummary: history.map((h, i) => ({
            seatNo: '0' + (i + 1),
            alias: h.alias,
            role: h.roleTitle,
            object: h.object,
            action: h.skipped ? '静默留白' : h.choiceLabel,
            redactedAction: h.skipped ? '留白' : (h.axis === 'remember' ? '留住一刻' : h.axis === 'forward' ? '驶向新程' : h.axis === 'reveal' ? '敞开真相' : '守护同行')
          }))
        };
      }
    };
  }

  return {
    TRAITS,
    LIMITS,
    OBJECTS,
    OBJECT_MAP,
    PRESET_CASTS,
    WORLDS,
    getWorld,
    analyzeCast,
    generateScript
  };
})();
