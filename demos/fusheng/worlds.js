'use strict';

window.FUSHENG_WORLDS = (function () {
  const TRAITS = [
    { name: '果断破局', desc: '魄力直行 · 危机时刻敢先拍板', color: '#e88b72' },
    { name: '深谋远虑', desc: '隐忍蓄势 · 擅长长线推演与留后手', color: '#86c8bc' },
    { name: '直谏守正', desc: '坚守原则 · 不畏正面交锋与说真话', color: '#d89fe3' },
    { name: '圆融共情', desc: '善察人心 · 能稳住情绪并化解僵局', color: '#9db4ec' },
    { name: '孤勇求真', desc: '执着实证 · 敢挑战共识与既定权威', color: '#f0c56e' },
    { name: '审时度势', desc: '沉稳控盘 · 在复杂变量里权衡取舍', color: '#78d2a9' }
  ];
  const TRAIT_NAMES = TRAITS.map((t) => t.name);
  const TRAIT_MAP = Object.fromEntries(TRAITS.map((t) => [t.name, t]));

  const PRESSURES = [
    { name: '先定局势', desc: '立刻接管节奏，明确分工与底线' },
    { name: '据理力争', desc: '当场摊开证据与立场，正面辩清' },
    { name: '暗中寻隙', desc: '不动声色观察破绽，另辟生路' },
    { name: '稳住人心', desc: '先护住情绪与退路，再图下一步' }
  ];
  const PRESSURE_NAMES = PRESSURES.map((p) => p.name);
  const PRESSURE_MAP = Object.fromEntries(PRESSURES.map((p) => [p.name, p]));

  const LIMITS = ['可以追问', '不揭私人底牌', '仅做史官旁白'];

  // 4 distinct 1-click friend groups — each engineered to recommend a different real historical scene!
  const PRESET_CASTS = [
    {
      id: 'sharp-gambit',
      label: '锋芒博弈组',
      hint: '强魄力 + 谋略暗涌 → 匹配公元前 206 年鸿门宴',
      seats: [
        { alias: '阿湛', trait: '果断破局', pressure: '先定局势', voice: '话不多说，先把桌面上的筹码摊平。', limit: '可以追问', source: '示例阵容' },
        { alias: '阿澈', trait: '深谋远虑', pressure: '暗中寻隙', voice: '一时退一步，是为了走出这间大帐。', limit: '可以追问', source: '示例阵容' },
        { alias: '老周', trait: '直谏守正', pressure: '据理力争', voice: '机会只亮这一回，错过便再无下次。', limit: '可以追问', source: '示例阵容' },
        { alias: '林晚', trait: '审时度势', pressure: '暗中寻隙', voice: '杀机越重，越要把礼数做足。', limit: '不揭私人底牌', source: '示例阵容' }
      ]
    },
    {
      id: 'reform-debate',
      label: '理想改革组',
      hint: '理想执拗 + 守正谏言 → 匹配 1070 年熙宁廷议',
      seats: [
        { alias: '南乔', trait: '孤勇求真', pressure: '据理力争', voice: '旧账已经算不平了，不改才是最大的险。', limit: '可以追问', source: '示例阵容' },
        { alias: '沉舟', trait: '直谏守正', pressure: '据理力争', voice: '变法不是纸上算术，落在百姓头上要见真章。', limit: '可以追问', source: '示例阵容' },
        { alias: '麦冬', trait: '审时度势', pressure: '先定局势', voice: '朕要听的是可行之策，不是情绪之争。', limit: '可以追问', source: '示例阵容' },
        { alias: '知夏', trait: '圆融共情', pressure: '稳住人心', voice: '两边的道理都在，能不能先缓一步看实效？', limit: '不揭私人底牌', source: '示例阵容' }
      ]
    },
    {
      id: 'rational-clash',
      label: '理性思辨组',
      hint: '深究真理 + 逻辑交锋 → 匹配 1927 年索尔维会议',
      seats: [
        { alias: '言序', trait: '孤勇求真', pressure: '据理力争', voice: '如果底层逻辑有缺口，再漂亮的公式我也要追问。', limit: '可以追问', source: '示例阵容' },
        { alias: '小鹿', trait: '深谋远虑', pressure: '据理力争', voice: '或许不是理论不完备，而是自然本来就不按旧剧本走。', limit: '可以追问', source: '示例阵容' },
        { alias: '可可', trait: '圆融共情', pressure: '稳住人心', voice: '先别急着下判词，让实验数据和黑板自己说话。', limit: '可以追问', source: '示例阵容' },
        { alias: '周燃', trait: '果断破局', pressure: '据理力争', voice: '扔掉看不见的轨道，只保留能测出来的量！', limit: '可以追问', source: '示例阵容' }
      ]
    },
    {
      id: 'crisis-crew',
      label: '危机协作组',
      hint: '临危控盘 + 极限协同 → 匹配 1970 年阿波罗 13 号',
      seats: [
        { alias: '陈默', trait: '果断破局', pressure: '先定局势', voice: '别报坏消息的情绪，只报我们还剩多少电力和氧气。', limit: '可以追问', source: '示例阵容' },
        { alias: '阿屿', trait: '圆融共情', pressure: '稳住人心', voice: '舱里很冷，但只要大家声音稳，我们就能回家。', limit: '可以追问', source: '示例阵容' },
        { alias: '白露', trait: '审时度势', pressure: '先定局势', voice: '12 安培是死线，每一瓦都要算到小数点后。', limit: '可以追问', source: '示例阵容' },
        { alias: '松风', trait: '深谋远虑', pressure: '稳住人心', voice: '给我两小时进模拟器，我把开机顺序跑通再传上去。', limit: '仅做史官旁白', source: '示例阵容' }
      ]
    }
  ];

  // 5 Authentic Real Historical Turning-Point Scenes
  const WORLDS = [
    {
      id: 'hongmen-banquet',
      era: '公元前 206 年',
      yearLabel: 'BC 206',
      title: '鸿门宴',
      venue: '咸阳灞上 · 项羽军帐',
      genre: '权力博弈',
      duration: '约 6 分钟',
      tagline: '四十万大军压境，一张酒席决定楚汉四年走向。',
      premise: '公元前 206 年冬，刘邦先入关中却兵力悬殊，亲赴灞上军帐谢罪。席间铜灯摇曳，范增三次举起玉玦示意动手，项庄即将舞剑，帐外樊哙手按盾牌。',
      hook: '当胜负似乎触手可及，每个人都在用自己的性格底色赌下一刻的生死与名声。',
      timeBadge: '公元前 206 年冬 · 咸阳鸿门军帐',
      palette: { bgTop: '#241218', bgMid: '#632227', bgLow: '#140c10', accent: '#ef8f5c', gold: '#e7c17a', glow: '#d94d3b' },
      sceneAffinity: {
        traits: { '果断破局': 15, '深谋远虑': 16, '直谏守正': 13, '审时度势': 15, '圆融共情': 7, '孤勇求真': 6 },
        pressures: { '暗中寻隙': 14, '先定局势': 11, '据理力争': 9, '稳住人心': 5 },
        why: '你们的性格底色兼具「直面博弈的果决」与「于悬崖边寻隙的沉潜」，与公元前 206 年鸿门军帐里的瞬息权谋高度同频。'
      },
      edgeLabels: ['鸿门试探', '玉玦暗催', '谋划脱身', '帐外破局', '主帅与军师'],
      realHistory: {
        title: '真实历史结局（公元前 206 年）',
        summary: '项羽顾念旧谊与霸主声名，对范增三次举玦默然不应；张良召樊哙闯帐陈词稳住项羽，刘邦借如厕由郦山小道逃回霸上，留下白璧一双。范增击碎玉斗叹道：「竖子不足与谋！」四年后楚汉易势。'
      },
      figures: [
        {
          id: 'xiangyu',
          name: '项羽',
          title: '西楚霸王 · 帐中主帅',
          preferTraits: ['果断破局', '孤勇求真'],
          preferPressures: ['先定局势', '据理力争'],
          toneNote: '重豪情与脸面，手握绝对兵力却不屑趁宴行刺',
          clue: (ctx) => `四十万楚军就在帐外，刘邦低头谢罪、辞色谦卑。军师正频频举起玉玦催你发难，你的「${ctx.trait}」底色让你必须在「绝后患」与「留霸王气度」之间立刻表态。`,
          optA: { label: '顺势默许项庄舞剑，逼刘邦交出关中兵符', axis: 'strike', effect: (p) => `${p.alias}（饰项羽）眼神一沉，铜爵重重顿在案上，帐内剑气骤起。` },
          optB: { label: '按住酒樽公开受降，以豪气赐座震慑全场', axis: 'alliance', effect: (p) => `${p.alias}（饰项羽）大笑举爵，暂压杀机，反把道义高地揽在自己手里。` }
        },
        {
          id: 'liubang',
          name: '刘邦',
          title: '沛公 · 赴宴孤客',
          preferTraits: ['深谋远虑', '圆融共情', '审时度势'],
          preferPressures: ['暗中寻隙', '稳住人心'],
          toneNote: '能屈能伸，表面卑辞谢罪，暗中盯着每一条生路',
          clue: (ctx) => `曹无伤泄密在前，席间杀气已至眉睫。你仅带百余骑入虎穴，凭借「${ctx.trait}」底色与「${ctx.pressure}」本能，此刻你手里只有言辞与退路两张牌。`,
          optA: { label: '放低身段追忆并肩破秦旧情，拖住项羽心神', axis: 'save', effect: (p) => `${p.alias}（饰刘邦）言辞恳切、句句捧高楚王，项羽眉间杀气果然松动半分。` },
          optB: { label: '暗向张良递眼色，借故离席抢先布置脱身路线', axis: 'truth', effect: (p) => `${p.alias}（饰刘邦）不动声色放下酒盏，借更衣之隙把主动权悄悄攥回手中。` }
        },
        {
          id: 'fanzeng',
          name: '范增',
          title: '亚父 · 楚营谋主',
          preferTraits: ['直谏守正', '深谋远虑'],
          preferPressures: ['据理力争', '先定局势'],
          toneNote: '洞察大势最深，急于趁今夜永绝后患',
          clue: (ctx) => `你一眼看穿刘邦入关秋毫无犯、其志不小。两次举玉玦主帅皆不应，你的「${ctx.trait}」底色让你坐立难安——若今夜放虎归山，天下恐将易主。`,
          optA: { label: '径直召项庄入帐舞剑，不待请示强行逼局', axis: 'strike', effect: (p) => `${p.alias}（饰范增）冷峻起身传令，寒光入帐，把犹豫彻底推向摊牌边缘。` },
          optB: { label: '当席直言关中王气之患，公开逼项羽立下盟约', axis: 'truth', effect: (p) => `${p.alias}（饰范增）拂袖进谏，字字如刀，令满座宾客呼吸一滞。` }
        },
        {
          id: 'zhangliang',
          name: '张良',
          title: '留侯谋士 · 破局支点',
          preferTraits: ['审时度势', '深谋远虑', '圆融共情'],
          preferPressures: ['暗中寻隙', '稳住人心'],
          toneNote: '临危不乱，善用礼数、人心与外援拆解死局',
          clue: (ctx) => `项伯虽肯暗护，但项庄剑锋步步逼近沛公。你的「${ctx.trait}」与「${ctx.pressure}」正是破局钥匙：既要保主公脱险，又不能激怒楚军全线截杀。`,
          optA: { label: '急召樊哙带剑闯帐，以义理豪情折服项羽', axis: 'save', effect: (p) => `${p.alias}（饰张良）步出营门片刻，勇将持盾闯入，反赢得项羽一声赞叹。` },
          optB: { label: '留身献白璧拖延半柱香，护送刘邦由小道先撤', axis: 'alliance', effect: (p) => `${p.alias}（饰张良）从容留席代辞，把生死危机化作一场体面的外交收尾。` }
        }
      ],
      twists: [
        '军帐外马蹄骤响！项庄剑锋距席不过三尺，樊哙手按铜盾站在帘外，全场目光齐刷刷投向案前最后一只未满的酒爵。',
        '灯花爆响，斥候密报汉军主力尚在二十里外。此刻一念之差，是血溅军帐，还是约法分疆？',
        '范增第三次举起玉玦，玉石在火光下泛冷。离席与留席之间，只剩最后十息。'
      ],
      act2Options: {
        strike: [
          { id: 'hm-treaty', label: '剑拔弩张之际强行划定关中盟约，刘邦留质子保命', endingTitle: '鸿门血盟', story: '剑锋停在半寸之外。刘邦被迫交出半数兵符，关中改由楚汉共守，历史提前进入了漫长的双雄冷战。' },
          { id: 'hm-duel', label: '项羽挥退暗刺，约刘邦三日后光明正大战于函谷关', endingTitle: '函谷明约', story: '霸王不屑席间用计，撤剑放客。一场本该暗藏杀机的酒宴，化作乱世里罕见的君子战书。' },
          { id: 'hm-break', label: '范增摔杯离席，楚营内部裂痕当场公开', endingTitle: '玉斗先碎', story: '酒未饮尽，楚营君臣之隙已不可弥合。刘邦安然退去，而项羽第一次意识到最大的对手不在帐外。' }
        ],
        alliance: [
          { id: 'hm-coexist', label: '两军当席共饮合卺酒，约定先安关中百姓再议封赏', endingTitle: '灞上休兵', story: '剑收鞘中，礼乐复起。饱经秦末战火的关中获得了整整三年的喘息，楚汉之争改道成了治国竞赛。' },
          { id: 'hm-share', label: '采纳张良折中案：咸阳宫室封存，共推怀王裁决', endingTitle: '封宫待议', story: '阿房与咸阳未付一炬，秦府图籍完整保留。四人各自带走半份筹码，也保住了无数城池。' },
          { id: 'hm-respect', label: '项羽以礼送客至营门，留下一段互不偷袭的暗契', endingTitle: '营门送客', story: '寒风吹过灞上灯笼。虽然终有一战，但今夜军帐里没有暗箭，只有彼此看透底色后的敬畏。' }
        ],
        truth: [
          { id: 'hm-expose', label: '当场揭穿曹无伤密告，把暗流摆上桌面谈清条件', endingTitle: '明牌鸿门', story: '所有试探瞬间失效。刘邦坦承野心却献出关中地图，项羽赏其直率，两人立下了罕见的明牌分界。' },
          { id: 'hm-escape', label: '依历史暗线护送刘邦脱身，张良独留席间周旋', endingTitle: '暗度灞上', story: '白璧留在案上，骏马已出郦山。与正史不同的是，范增临别竟与张良对饮了一杯，叹一声「各为其主」。' },
          { id: 'hm-archive', label: '由史官当场记下各方誓词，以天下舆论锁住杀机', endingTitle: '青史证盟', story: '刀剑畏惧竹简。誓词刻入军志的那一刻，谁先背盟谁失天下，四人用制度暂时锁住了战火。' }
        ],
        save: [
          { id: 'hm-fankui', label: '樊哙豪饮彘肩震动全帐，顺势把杀宴变成庆功宴', endingTitle: '盾前豪饮', story: '紧张到极点的气氛竟被豪气冲散。刘邦全身而退，项羽也保住了霸王气度，历史在笑声里拐了个弯。' },
          { id: 'hm-retreat', label: '刘邦主动让出咸阳退守汉中，换取三年和平休养', endingTitle: '退守汉中', story: '不费一兵一卒完成权力交接。汉中栈道灯火通明，一场更长远的较量才刚刚开始。' },
          { id: 'hm-mercy', label: '四方默契留白收场，各带未尽之言返回本阵', endingTitle: '灯下留白', story: '没有人拔剑，也没有人低头。冬夜寒风里，四个性格迥异的人各自看清了自己的命运坐标。' }
        ]
      }
    },
    {
      id: 'xining-court',
      era: '1070 年',
      yearLabel: 'AD 1070',
      title: '熙宁变法御前廷议',
      venue: '北宋汴京 · 垂拱殿',
      genre: '理念交锋',
      duration: '约 6 分钟',
      tagline: '青苗法推行在即，北宋最顶尖的四颗头脑在御前正面辩论。',
      premise: '北宋熙宁三年（1070 年），国库积贫积弱，王安石力推青苗、募役新法；司马光忧心基层强行摊派伤民，苏轼从地方实务提出折中警示，年轻的宋神宗端坐垂拱殿上等待最终决断。',
      hook: '当「不得不改的远见」撞上「不容试错的民生」，你会站在哪一侧？',
      timeBadge: '1070 年春 · 北宋汴京垂拱殿',
      palette: { bgTop: '#16232a', bgMid: '#2f4e52', bgLow: '#10181d', accent: '#e39a5d', gold: '#e9d097', glow: '#66a89c' },
      sceneAffinity: {
        traits: { '直谏守正': 16, '孤勇求真': 15, '圆融共情': 15, '审时度势': 15, '果断破局': 9, '深谋远虑': 9 },
        pressures: { '据理力争': 14, '稳住人心': 12, '先定局势': 9, '暗中寻隙': 5 },
        why: '你们同时拥有「敢于直言的理想坚持」与「顾全大局的共情平衡」，像极了熙宁三年垂拱殿上王安石、司马光与苏轼那场千古留名的君子之争。'
      },
      edgeLabels: ['新旧之辩', '君臣互信', '地方实情', '民本底线', '奏章交锋'],
      realHistory: {
        title: '真实历史结局（1070 年）',
        summary: '宋神宗坚定支持王安石全面推行青苗、募役等新法；司马光拒任枢密副使，请辞退居洛阳潜心编纂《资治通鉴》；苏轼因上书直陈新法执行流弊，自请外放杭州通判。新旧党争自此影响北宋后半程。'
      },
      figures: [
        {
          id: 'wanganshi',
          name: '王安石',
          title: '参知政事 · 变法主帅',
          preferTraits: ['孤勇求真', '果断破局'],
          preferPressures: ['据理力争', '先定局势'],
          toneNote: '拗相公本色：目光长远、不惧非议，认准大方向绝不妥协',
          clue: (ctx) => `三冗积弊已让国库见底，若再因循旧例，北宋必困于边患。你的「${ctx.trait}」底色驱使你在满朝质疑中亮出青苗法账册：改革注定有阵痛，敢不敢顶住压力？`,
          optA: { label: '力主全国推行，强调「人言不足恤」以打破既得利益', axis: 'strike', effect: (p) => `${p.alias}（饰王安石）展开户部账簿掷地有声，满殿顿时鸦雀无声。` },
          optB: { label: '同意先立三路试点并严查贪吏，换取群臣试行空间', axis: 'alliance', effect: (p) => `${p.alias}（饰王安石）罕见放缓语气，提出以实绩考成，殿上紧绷的气氛略松一分。` }
        },
        {
          id: 'simaguang',
          name: '司马光',
          title: '翰林学士 · 守正名臣',
          preferTraits: ['直谏守正', '深谋远虑'],
          preferPressures: ['据理力争', '稳住人心'],
          toneNote: '温润而刚直，把「不扰民、守制度底线」看得比官位更重',
          clue: (ctx) => `你敬重介甫人品，却深知好政策落到基层官吏手里常变成强借强派。你的「${ctx.trait}」与「${ctx.pressure}」让你决定不计去留，当殿说出最逆耳的真话。`,
          optA: { label: '逐条呈上陕西青苗扰民实证，请求即刻叫停', axis: 'truth', effect: (p) => `${p.alias}（饰司马光）捧出州县实录逐句诵读，字字皆是百姓苦衷。` },
          optB: { label: '提议节流开源并行，留住新法良意但废除强制摊派', axis: 'save', effect: (p) => `${p.alias}（饰司马光）不再意气相争，转而拿出一份温和修补之策。` }
        },
        {
          id: 'shenzong',
          name: '宋神宗',
          title: '年轻天子 · 最终拍板者',
          preferTraits: ['审时度势', '果断破局'],
          preferPressures: ['先定局势', '暗中寻隙'],
          toneNote: '锐意中兴，既渴望强国富民，又要在两位名臣间平衡朝局',
          clue: (ctx) => `左边是能为你筹出强军钱粮的变法主将，右边是天下士林仰望的道德楷模。你的「${ctx.trait}」底色决定着：今天是要一场雷厉风行的豪赌，还是稳中求变的共识？`,
          optA: { label: '御批先择三省试点一年，由中立御史台实地核验', axis: 'alliance', effect: (p) => `${p.alias}（饰宋神宗）提笔圈出试点州府，既护住了变法火种，也留住了纠偏阀。` },
          optB: { label: '当殿定调全面变法，同时御笔慰留守旧名臣勿轻言去职', axis: 'strike', effect: (p) => `${p.alias}（饰宋神宗）声音沉稳有力，宣布大局已定，但绝不容新旧相轧。` }
        },
        {
          id: 'sushi',
          name: '苏轼',
          title: '直史馆 · 务实谏官',
          preferTraits: ['圆融共情', '孤勇求真', '深谋远虑'],
          preferPressures: ['稳住人心', '暗中寻隙'],
          toneNote: '不站死党派，只关心真实的人间烟火与政策落地温度',
          clue: (ctx) => `你既看见旧制的腐朽，也看见急进的伤人。你的「${ctx.trait}」底色让你跳出非黑即白：真正该问的，是普通百姓在秋收后手里到底多了还是少了粮。`,
          optA: { label: '上《万言书》恳请「结人心、厚风俗」，给变法装上刹车', axis: 'save', effect: (p) => `${p.alias}（饰苏轼）以诗人的清澈写实务，几句民间比喻听得殿上众人齐齐点头。` },
          optB: { label: '主动请缨赴杭州实地督办，用一线账本回答朝堂争论', axis: 'truth', effect: (p) => `${p.alias}（饰苏轼）拱手出列请命外放，把空谈拉回到了可检验的现实。` }
        }
      ],
      twists: [
        '殿外春雨落阶，河北路加急奏报刚好送到御前：一州丰收、一州生怨。垂拱殿内必须立刻敲定最终诏书！',
        '香炉青烟将尽，宋神宗放下朱笔看向殿下三人：「今日之后，新旧两派是并肩试错，还是各奔东西？」',
        '史官已研好墨等待落笔。这份熙宁诏书，会写下激进的加速键，还是前所未有的试点契约？'
      ],
      act2Options: {
        strike: [
          { id: 'xn-fast', label: '全速推行新法，但设独立「百姓申诉驿」直通御前', endingTitle: '带刹车的变法', story: '新法如期落地，但直通京师的申诉驿拦下了大半基层摊派。王安石与司马光竟在次年共修考成细则。' },
          { id: 'xn-decree', label: '照原案雷厉施行，约定三年后凭国库与民情公开复盘', endingTitle: '三年之约', story: '君臣立下三年考成之约，不以言辞定忠奸，只看田间实效。北宋朝堂第一次有了清晰的复盘规矩。' },
          { id: 'xn-split', label: '顺应各自秉性：新派留朝锐进，旧派留京修史监督', endingTitle: '各守其志', story: '司马光未离汴京，在史馆直言记录每一笔得失；王安石坦然受评，一场君子之争成了千古佳话。' }
        ],
        alliance: [
          { id: 'xn-pilot', label: '颁行「三路试点诏」，苏轼赴江南督查实效后再推全国', endingTitle: '熙宁试点制', story: '变法没有一刀切。半年后苏轼寄回厚厚一册实证账本，修正了青苗利息与自愿条款，新法竟赢得民心。' },
          { id: 'xn-cochair', label: '设「政事合议堂」，王安石主草案、司马光主风控', endingTitle: '双贤共治', story: '最懂进取的人与最懂边界的人坐在了同一张桌前。历史上最撕裂的党争，在今夜变成了相互成全。' },
          { id: 'xn-gradual', label: '先推募役法与农田水利，青苗法改为民间自愿互助社', endingTitle: '温润新政', story: '挑出共识最高的两项先行，争议最大的留给民间自愿试水。汴京春雨停歇，市井安然如常。' }
        ],
        truth: [
          { id: 'xn-audit', label: '先派钦差与百姓代表同查实账，拿到真数据再启变法', endingTitle: '实证朝议', story: '朝堂争吵暂停三月，换来十二路翔实的民生调查册。许多意气之争在真实数字面前不攻自破。' },
          { id: 'xn-hangzhou', label: '采纳苏轼方案：先修水利救荒，以看得见的实惠赢取信任', endingTitle: '先惠后改', story: '西湖长堤与农田沟渠先修通，百姓切身尝到朝廷善意后，后续税制改革阻力锐减大半。' },
          { id: 'xn-record', label: '将正反两方辩词全文刻板公开，留给天下士人公议', endingTitle: '垂拱公开录', story: '争论不再藏于暗室。正反奏章并列印发，北宋文人第一次学会了在分歧中保持尊重。' }
        ],
        save: [
          { id: 'xn-gentle', label: '以「不扰民」为第一铁律，先减宫廷冗费再议加税', endingTitle: '先己后民', story: '神宗带头缩减内帑开支，群臣心服。原本针锋相对的廷议，在共同的体恤里找到了最大公约数。' },
          { id: 'xn-truce', label: '御前赐茶和解：允许政见不同，严禁借党派互相倾轧', endingTitle: '君子和而不同', story: '那杯垂拱殿的热茶留住了三位大儒。后来无论谁主政，北宋再未出现过以言获罪的乌台风波。' },
          { id: 'xn-local', label: '把选择权还给州县：丰年试新法、荒年守旧制', endingTitle: '因地制宜', story: '一纸弹性诏书保住了各地烟火。没有哪一条法能适配天下所有村庄，这正是今夜四人的共同答案。' }
        ]
      }
    },
    {
      id: 'venice-1610',
      era: '1610 年',
      yearLabel: 'AD 1610',
      title: '威尼斯望远镜之夜',
      venue: '意大利威尼斯 · 圣马可观星露台',
      genre: '真理与权威',
      duration: '约 6 分钟',
      tagline: '一支二十倍望远镜照见了木星的卫星，也撼动了千年的天球秩序。',
      premise: '1610 年春，伽利略刚印出《星际信使》，邀人登上圣马可钟楼露台亲眼观看木星四颗卫星与月球环形山。开普勒远道致信声援，威尼斯共和国顾问权衡利弊，罗马教廷的贝拉明枢机则在思考神学与秩序的边界。',
      hook: '当肉眼可见的新事实撞上维系千年的旧世界观，你会立刻宣告真相，还是先为它找一条活路？',
      timeBadge: '1610 年春夜 · 威尼斯圣马可露台',
      palette: { bgTop: '#0f1730', bgMid: '#233463', bgLow: '#0b1020', accent: '#f3be6d', gold: '#9fd8f0', glow: '#5386e4' },
      sceneAffinity: {
        traits: { '孤勇求真': 18, '深谋远虑': 15, '直谏守正': 14, '审时度势': 13, '圆融共情': 9, '果断破局': 8 },
        pressures: { '据理力争': 13, '暗中寻隙': 13, '稳住人心': 8, '先定局势': 7 },
        why: '你们带有强烈的「孤勇求真」与「在权威缝隙中保护火种」的底色，完美契合 1610 年伽利略举起望远镜那夜的惊艳与暗涌。'
      },
      edgeLabels: ['实证声援', '教廷审视', '城邦庇护', '假说还是真理', '星图共鉴'],
      realHistory: {
        title: '真实历史结局（1610—1633 年）',
        summary: '伽利略凭借《星际信使》轰动全欧，开普勒率先发表长信公开支持；但伽利略随后离开相对自由的威尼斯前往佛罗伦萨，最终于 1616 年遭贝拉明正式告诫「仅可作数学假说」，并于 1633 年受审软禁。'
      },
      figures: [
        {
          id: 'galileo',
          name: '伽利略',
          title: '帕多瓦教授 · 望远镜观测者',
          preferTraits: ['孤勇求真', '果断破局'],
          preferPressures: ['据理力争', '先定局势'],
          toneNote: '锋芒毕露、迷恋亲眼所见的证据，不甘把真理藏成暗语',
          clue: (ctx) => `镜筒正对木星，四颗小光点清清楚楚绕着它旋转。你的「${ctx.trait}」底色让你按捺不住：只要别人肯凑近目镜看一眼，千年教条就会自己崩塌。`,
          optA: { label: '直接用通俗意大利语公开出版，让普通市民都看懂新宇宙', axis: 'truth', effect: (p) => `${p.alias}（饰伽利略）拍着铜质镜筒高声宣告，海风把他的笑声吹向整座泻湖。` },
          optB: { label: '先赠望远镜给各国天文台复现观测，用共同证据筑起护城河', axis: 'alliance', effect: (p) => `${p.alias}（饰伽利略）收起锋芒，连夜装盒十二支镜筒，让真理先在全欧长出见证人。` }
        },
        {
          id: 'bellarmine',
          name: '贝拉明枢机',
          title: '罗马教廷首席神学家',
          preferTraits: ['直谏守正', '审时度势'],
          preferPressures: ['稳住人心', '先定局势'],
          toneNote: '博学审慎，并非愚昧盲从，而是担忧世界观崩塌引发社会动荡',
          clue: (ctx) => `你也曾亲自借望远镜看过星空，明白镜中并非幻影。但作为秩序守门人，你的「${ctx.trait}」底色提醒你：在拿出无可辩驳的视差证明前，贸然改写经典会撕裂欧洲。`,
          optA: { label: '提出折中底线：允许以「数学计算模型」发表，暂不宣称物理实在', axis: 'save', effect: (p) => `${p.alias}（饰贝拉明）语气温和却寸步不让，为双方划出了一条脆弱的安全线。` },
          optB: { label: '坚持组织罗马学院天文学家独立复核，以实测结果重新释经', axis: 'truth', effect: (p) => `${p.alias}（饰贝拉明）罕见点头应允公开复核，让神学与科学第一次坐上了同一张谈判桌。` }
        },
        {
          id: 'sarpi',
          name: '保罗·萨尔皮',
          title: '威尼斯共和国神学顾问',
          preferTraits: ['深谋远虑', '审时度势'],
          preferPressures: ['暗中寻隙', '稳住人心'],
          toneNote: '深谙城邦政治，懂得如何用威尼斯的独立地位保护科学自由',
          clue: (ctx) => `你知道罗马的风向正在收紧，而美第奇家族正高薪挖伽利略去佛罗伦萨。你的「${ctx.trait}」与「${ctx.pressure}」发出强烈警报：离开威尼斯，就没人能护住他了。`,
          optA: { label: '竭力劝留威尼斯，以共和国终身教席与出版自由作保', axis: 'save', effect: (p) => `${p.alias}（饰萨尔皮）压低声音分析欧陆局势，点破了高薪头衔背后隐藏的政治暗礁。` },
          optB: { label: '先把望远镜的航海军事价值呈给总督，借现实利益换学术庇护', axis: 'alliance', effect: (p) => `${p.alias}（饰萨尔皮）巧借商船望远之利打动元老院，为观测台争取到全城资助。` }
        },
        {
          id: 'kepler',
          name: '开普勒',
          title: '帝国数学家 · 远方声援者',
          preferTraits: ['圆融共情', '孤勇求真'],
          preferPressures: ['据理力争', '稳住人心'],
          toneNote: '毫无门户之见的纯粹科学家，第一时间公开替同行作证',
          clue: (ctx) => `你手头甚至还没有一支高倍望远镜，却已从几何与光学原理深信伽利略没有说谎。你的「${ctx.trait}」底色让你决定把自己的声誉压上去，为新科学点燃第一盏跨国灯塔。`,
          optA: { label: '立刻发表公开长信力挺《星际信使》，并献上椭圆轨道拼图', axis: 'strike', effect: (p) => `${p.alias}（饰开普勒）的长信如惊雷落入布拉格与威尼斯，新天文学终于不再孤军奋战。` },
          optB: { label: '提议两人合著《双星观测志》，用严谨数学消解教廷猜疑', axis: 'alliance', effect: (p) => `${p.alias}（饰开普勒）把激情化作无可挑剔的星表，邀请所有质疑者共同校验。` }
        }
      ],
      twists: [
        '圣马可钟楼敲响午夜，罗马急信与佛罗伦萨的聘书同时递到露台石桌上。星光清冷，四个人必须为这支望远镜选定明天的去向。',
        '云层散开，木星的四颗卫星在目镜里排成一条亮线。围观的元老们屏息等待你们共同给出的一句定论。',
        '东方海面微白，威尼斯印刷坊的老板正等着最终清样：是高调宣言，还是智谋护火？'
      ],
      act2Options: {
        truth: [
          { id: 'vn-open-sky', label: '在圣马可广场举办公开观星夜，让事实自己赢得威尼斯', endingTitle: '圣马可观星夜', story: '排成长队的市民轮流凑近目镜，惊叹声传遍运河。当真理变成公共体验，再也没有禁令能把它关回抽屉。' },
          { id: 'vn-joint-verify', label: '促成罗马学院与布拉格联合复核，正式发布跨国观测公报', endingTitle: '星际公报', story: '教廷天文学家亲眼确认了木星卫星。科学与信仰虽然仍有争辩，却避开了长达三百年的流血撕裂。' },
          { id: 'vn-manifesto', label: '以意大利语和拉丁语双语出版《星际信使》增订本', endingTitle: '双语星图', story: '书页很快传遍欧洲书市。伽利略与开普勒的名字并列在扉页上，近代科学提前十年合流。' }
        ],
        save: [
          { id: 'vn-stay', label: '伽利略听从萨尔皮劝告留在威尼斯，避开日后罗马审判', endingTitle: '留守泻湖', story: '他婉拒了佛罗伦萨的虚衔，在威尼斯安稳写完《两门新科学》。晚年虽目盲，却从未失去自由。' },
          { id: 'vn-model', label: '暂以「双系统对话」形式出版，用智慧给真理争取二十年时间', endingTitle: '星夜缓兵', story: '看似温和的措辞躲过了审查，但每一个读完星表的人都已心知肚明：地球正在悄然转动。' },
          { id: 'vn-safe-copy', label: '将全部手稿抄送三座大学图书馆备份，确保火种永不熄灭', endingTitle: '三城火种', story: '哪怕最严厉的风暴吹来，真理已在威尼斯、布拉格与莱顿同时生根发芽。' }
        ],
        alliance: [
          { id: 'vn-guild', label: '成立欧洲首个「跨城邦光学与天文学会」，共享镜片工艺', endingTitle: '欧洲观星社', story: '不再是孤胆英雄对抗世界，而是一群彼此照亮的同行。望远镜在三年内传遍了半个地球。' },
          { id: 'vn-doge', label: '借航海定位计划获得威尼斯国库赞助，建起公共天文台', endingTitle: '泻湖天文台', story: '商船靠木星卫星校准经度，学者靠钟楼观测宇宙——实用与理想在威尼斯达成了绝妙和解。' },
          { id: 'vn-letters', label: '开启伽利略—开普勒—贝拉明三方公开通信录', endingTitle: '星空通信录', story: '最犀利的怀疑者与最热烈的发现者以书信对谈，留下了人类理性史上最体面的辩论范本。' }
        ],
        strike: [
          { id: 'vn-break', label: '联合开普勒直接宣告日心说物理实在，点燃思想风暴', endingTitle: '破晓钟声', story: '争论瞬间席卷欧陆，压力如山压来，但无数年轻学者在那一夜买下了人生第一片透镜。' },
          { id: 'vn-lens', label: '免费公开磨制望远镜的全部图纸，让质疑者自己造镜看天', endingTitle: '开源透镜', story: '与其争辩一万句，不如送世界一双新眼睛。不到半年，质疑声在数千支自制望远镜前彻底消散。' },
          { id: 'vn-voyage', label: '连夜乘船前往荷兰印刷无删节全本，抢先一步传遍欧洲', endingTitle: '运河快帆', story: '清晨薄雾里快帆离岸，装着新宇宙秘密的木箱已经驶向更辽阔的海岸。' }
        ]
      }
    },
    {
      id: 'solvay-1927',
      era: '1927 年',
      yearLabel: 'AD 1927',
      title: '第五届索尔维会议',
      venue: '比利时布鲁塞尔 · 大都会酒店',
      genre: '巅峰思辨',
      duration: '约 6 分钟',
      tagline: '29 位物理学巨匠齐聚一堂，「上帝是否掷骰子」的世纪交锋在此打响。',
      premise: '1927 年 10 月布鲁塞尔，大都会酒店的餐厅与会议室彻夜灯火通明。年轻的量子力学刚宣布微观世界本质上是概率的，爱因斯坦每天早餐抛出精妙思想实验，玻尔与海森堡连夜反击，居里夫人以实验大家之姿居中定调。',
      hook: '当宇宙底层不再有确定轨道，你们是捍卫优雅的因果律，还是拥抱颠覆常识的新范式？',
      timeBadge: '1927 年 10 月 · 布鲁塞尔大都会酒店',
      palette: { bgTop: '#171929', bgMid: '#313756', bgLow: '#0f101a', accent: '#f1c26b', gold: '#94d5df', glow: '#6c87e8' },
      sceneAffinity: {
        traits: { '孤勇求真': 17, '深谋远虑': 16, '圆融共情': 14, '果断破局': 14, '直谏守正': 10, '审时度势': 10 },
        pressures: { '据理力争': 16, '稳住人心': 10, '暗中寻隙': 8, '先定局势': 7 },
        why: '你们的底色集中在「追问底层逻辑」「正面思想交锋」与「实验求证」，简直就是 1927 年布鲁塞尔黑板前那场史上最豪华智识碰撞的翻版。'
      },
      edgeLabels: ['决定论 vs 概率', '思想实验攻防', '实验精神仲裁', '青年破局', '黑板推演'],
      realHistory: {
        title: '真实历史结局（1927 年）',
        summary: '爱因斯坦提出双缝狭缝反冲与光子盒思想实验，玻尔彻夜演算甚至用爱因斯坦自己的广义相对论予以回击。会议后哥本哈根诠释成为量子力学主流，但爱因斯坦的追问在 1935 年催生了 EPR 佯谬与后来的量子纠缠实验。'
      },
      figures: [
        {
          id: 'einstein',
          name: '爱因斯坦',
          title: '相对论缔造者 · 决定论守望者',
          preferTraits: ['孤勇求真', '直谏守正'],
          preferPressures: ['据理力争', '暗中寻隙'],
          toneNote: '温和却无比固执，坚信物理实在独立于观测之外',
          clue: (ctx) => `早餐桌的餐巾纸上，你刚画出一个双缝狭缝反冲装置，试图同时测出光子路径与干涉条纹。你的「${ctx.trait}」底色让你忍不住发问：如果理论只给概率，它怎么可能已经完备？`,
          optA: { label: '走上黑板抛出「上帝不掷骰子」思想实验，直击理论漏洞', axis: 'truth', effect: (p) => `${p.alias}（饰爱因斯坦）粉笔落处，整个会场响起一阵低低的惊叹，玻尔立刻皱起眉头。` },
          optB: { label: '提议保留量子计算工具，但联合设立「隐变量」检验议题', axis: 'alliance', effect: (p) => `${p.alias}（饰爱因斯坦）放下烟斗微笑提议，把分歧写成了一份留给下一代实验的悬赏单。` }
        },
        {
          id: 'bohr',
          name: '尼尔斯·玻尔',
          title: '哥本哈根学派主帅',
          preferTraits: ['深谋远虑', '审时度势'],
          preferPressures: ['据理力争', '稳住人心'],
          toneNote: '声音低沉、思维缜密，擅长把看似矛盾的两面融成互补原理',
          clue: (ctx) => `爱因斯坦的攻击总能戳到最痛处。你和助手们推演到深夜，发现必须把测量仪器本身也算进量子规律里。你的「${ctx.trait}」底色正是哥本哈根最后的盾牌。`,
          optA: { label: '连夜推演反击：指出狭缝本身也受不确定性制约，守住互补原理', axis: 'strike', effect: (p) => `${p.alias}（饰玻尔）轻声念完推导，连对面阵营的德布罗意都忍不住暗暗颔首。` },
          optB: { label: '承认「别教上帝怎么做」只是玩笑，邀爱因斯坦共写开放问题清单', axis: 'alliance', effect: (p) => `${p.alias}（饰玻尔）推开窗让布鲁塞尔的晚风进来，把胜负之争升格成了挚友共探。` }
        },
        {
          id: 'curie',
          name: '玛丽·居里',
          title: '两届诺奖得主 · 会议定调者',
          preferTraits: ['圆融共情', '审时度势'],
          preferPressures: ['稳住人心', '先定局势'],
          toneNote: '克制而极具分量，用严谨的实验底色稳住整场天才争鸣',
          clue: (ctx) => `会议室里两派大佬寸步不让，火药味越来越浓。作为全场唯一横跨物理与化学的实验权威，你的「${ctx.trait}」与「${ctx.pressure}」决定着这场争论能否留下建设性的共识。`,
          optA: { label: '提醒全场回归可观测实验，提议把分歧转化为可检验的实验预言', axis: 'save', effect: (p) => `${p.alias}（饰居里夫人）只讲了三分钟，沸腾的会场便在实验精神面前安静下来。` },
          optB: { label: '公开声援青年一代的新勇气，同时要求保留经典直觉的检验权', axis: 'truth', effect: (p) => `${p.alias}（饰居里夫人）不偏不倚的话语，让两代物理学家同时感到了被尊重。` }
        },
        {
          id: 'heisenberg',
          name: '海森堡',
          title: '26 岁新锐 · 不确定性原理提出者',
          preferTraits: ['果断破局', '孤勇求真'],
          preferPressures: ['先定局势', '据理力争'],
          toneNote: '锐气逼人，敢于亲手掀翻经典物理的旧桌子',
          clue: (ctx) => `你只有二十六岁，坐在满屋泰斗中间，却笃定旧轨道概念已经彻底过时。你的「${ctx.trait}」底色让你摩拳擦掌：科学从来不是靠投票，而是靠新语言赢下未来。`,
          optA: { label: '斩钉截铁宣称「量子力学已完备」，不再回头修补经典轨道', axis: 'strike', effect: (p) => `${p.alias}（饰海森堡）少年锋芒毕露，一席话点燃了全场最激烈的掌声与反驳。` },
          optB: { label: '用矩阵与波函数的等价推导架桥，帮前辈们直观理解新图像', axis: 'save', effect: (p) => `${p.alias}（饰海森堡）收起锐气细致板书，让原本晦涩的公式第一次有了清晰画面。` }
        }
      ],
      twists: [
        '闭幕合影前最后一小时！酒店长廊的黑板已经写满三层公式，爱因斯坦与玻尔并肩走来——会议公报的最后一句话该怎么落笔？',
        '摄影师正在大都会酒店花园架起大画幅相机。在定格那张「史上最聪明合影」前，四个人决定给后世物理学留下一句怎样的注脚？',
        '晚宴钟声响起，咖啡杯旁堆满了写满公式的餐巾纸。确定性与概率之间，你们准备怎样收束这场世纪交锋？'
      ],
      act2Options: {
        truth: [
          { id: 'sv-epr', label: '当场把爱因斯坦的追问写进《布鲁塞尔未解清单》，提前八年点亮量子纠缠', endingTitle: '提前八年的纠缠', story: '没有人急着宣布对方出局。那份清单让纠缠与非定域性在 1927 年就成了全员共同攻关的前沿课题。' },
          { id: 'sv-blackboard', label: '完整保留黑板上的全部攻防草图，随会议录公开出版', endingTitle: '黑板上的真理', story: '后世学生读到的不是冷冰冰的定论，而是四颗顶级头脑如何在分歧中彼此磨亮刀锋。' },
          { id: 'sv-experiment', label: '采纳居里夫人建议，联合设计单光子干涉实验作为最终裁判', endingTitle: '实验裁决', story: '哲学争吵化作精密仪器的蓝图。合影快门按下时，每个人的眼里都闪着纯粹的好奇。' }
        ],
        strike: [
          { id: 'sv-copenhagen', label: '正式宣告哥本哈根新纪元开启，拥抱概率与互补的微观世界', endingTitle: '哥本哈根黎明', story: '年轻的量子力学彻底走出经典阴影。爱因斯坦笑着摇摇头，却依然在晚宴上举杯祝贺海森堡。' },
          { id: 'sv-challenge', label: '约定每年办一次「布鲁塞尔思想擂台」，谁找到反例谁请喝咖啡', endingTitle: '百年思想擂台', story: '史上最硬核的赌约由此诞生。物理学界多了一条传统：最珍贵的礼敬，就是认真反驳你。' },
          { id: 'sv-new-lang', label: '以全新数学公理重写会议摘要，彻底告别经典直觉包袱', endingTitle: '新语言宣言', story: '旧词汇退场，新范式登场。那张合影成了二十世纪科学转折的最好注脚。' }
        ],
        alliance: [
          { id: 'sv-bridge', label: '爱因斯坦与玻尔联合署名序言：赞颂分歧本身就是科学的引擎', endingTitle: '挚友序言', story: '两位立场相反的大师并肩签名。整个学术界明白了一件事：真正的权威不是压服异见，而是欢迎追问。' },
          { id: 'sv-dual', label: '决议同时资助「量子应用」与「基础诠释」两条并行路线', endingTitle: '双轨并行', story: '既没有因为争论耽误半导体与激光的诞生，也没有冷落对宇宙本质的追问。' },
          { id: 'sv-salon', label: '把闭幕夜变成跨代咖啡沙龙，让年轻学者自由向泰斗发问', endingTitle: '大都会夜谈', story: '没有头衔高下，只有粉笔和咖啡香。布鲁塞尔的秋夜亮到凌晨三点。' }
        ],
        save: [
          { id: 'sv-curie', label: '以居里夫人的实验准则收官：一切理论终须接受自然的温柔检验', endingTitle: '自然的尺度', story: '喧嚣散尽，实验室的微光重新成为主角。四个人并肩走下酒店台阶，在秋风里拍下世纪合影。' },
          { id: 'sv-gentle', label: '保留双方各自备注，把最终答案慷慨交给五十年后的实验物理', endingTitle: '写给五十年后', story: '这份坦诚的留白成了最酷的科学预言——五十年后贝尔不等式实验成功时，人们再次翻开了这一页。' },
          { id: 'sv-photo', label: '暂放公式走出大厅，在花园阳光下拍下彼此微笑的合影', endingTitle: '史上最聪明合影', story: '原来最动人的历史瞬间，不是谁赢了辩论，而是这群人曾如此热烈地一起追问宇宙。' }
        ]
      }
    },
    {
      id: 'apollo-13',
      era: '1970 年',
      yearLabel: 'AD 1970',
      title: '阿波罗 13 号休斯敦控制室',
      venue: '美国休斯敦 · 距地球 32 万公里',
      genre: '极限救援',
      duration: '约 6 分钟',
      tagline: '液氧罐在深空爆炸，12 安培电力上限下，四个角色联手把飞船带回家。',
      premise: '1970 年 4 月 13 日，阿波罗 13 号飞船服务舱二号液氧罐剧烈爆炸，氧气外泄、指令舱电力濒临归零，三名宇航员正飞向月球背面。休斯敦控制室与深空飞船之间，必须在极端寒冷与 12 安培极限功率下完成生死救援。',
      hook: '当登月梦想在一秒内碎裂，只剩下「把所有人活着带回地球」这唯一目标，你们如何协作？',
      timeBadge: '1970 年 4 月 · 休斯敦控制中心 × 深空',
      palette: { bgTop: '#0d1a24', bgMid: '#1a3845', bgLow: '#081016', accent: '#f3a15c', gold: '#7fe2ce', glow: '#4db8b0' },
      sceneAffinity: {
        traits: { '果断破局': 16, '审时度势': 17, '圆融共情': 16, '深谋远虑': 15, '直谏守正': 8, '孤勇求真': 8 },
        pressures: { '先定局势': 16, '稳住人心': 16, '暗中寻隙': 7, '据理力争': 5 },
        why: '你们的性格底色以「临危定盘」「稳住人心」与「精准分工」为核心，与 1970 年阿波罗 13 号人类史上最伟大的太空协同救援天作之合。'
      },
      edgeLabels: ['天地通话', '12安培生死线', '模拟器实测', '稳住舱内人心', '绕月返航'],
      realHistory: {
        title: '真实历史结局（1970 年 4 月 17 日）',
        summary: '吉恩·克兰茨率休斯敦团队果断放弃登月，改用登月舱作「救生艇」绕月自由返回；约翰·阿伦与肯·马丁利在地面将指令舱功耗压至惊人的 12 安培，用胶带与纸板拼出二氧化碳过滤器。最终飞船于 4 月 17 日安全溅落南太平洋，被称为「最成功的失败」。'
      },
      figures: [
        {
          id: 'kranz',
          name: '吉恩·克兰茨',
          title: '白色班飞行主管 · 控制室总指挥',
          preferTraits: ['果断破局', '审时度势'],
          preferPressures: ['先定局势', '据理力争'],
          toneNote: '白背心指挥官：锁上门冷静清点剩余资源，「放弃绝不是选项」',
          clue: (ctx) => `大屏幕上遥测数据成片飘红，二号氧气罐归零，整个大厅嘈杂起来。你的「${ctx.trait}」与「${ctx.pressure}」立刻上线：此刻不需要猜测谁的错，只需要最稳的指挥链。`,
          optA: { label: '立刻下令锁闭控制室大门，清点全部剩余资源并放弃登月', axis: 'strike', effect: (p) => `${p.alias}（饰克兰茨）敲响控制台，一句「先搞清我们还剩什么」让嘈杂的大厅瞬间归于冰冷高效。` },
          optB: { label: '授权各岗位直接向飞船汇报最优方案，压平一切官僚层级', axis: 'alliance', effect: (p) => `${p.alias}（饰克兰茨）打破常规流程，把整个休斯敦连成了一台精密运转的救援大脑。` }
        },
        {
          id: 'lovell',
          name: '吉姆·洛弗尔',
          title: '阿波罗 13 号指令长 · 深空掌舵者',
          preferTraits: ['圆融共情', '果断破局'],
          preferPressures: ['稳住人心', '先定局势'],
          toneNote: '深空里最稳的声音：舱温跌近冰点，仍用幽默与沉着撑住队友',
          clue: (ctx) => `透过舷窗你亲眼看见气体正喷入太空，这意味着你期盼一生的登月彻底泡汤，而且你们离地球三十二万公里。你的「${ctx.trait}」底色是冰冷飞船里唯一的暖源。`,
          optA: { label: '果断关闭指令舱全部电源，率队员迁入登月舱救生艇', axis: 'save', effect: (p) => `${p.alias}（饰洛弗尔）在失重寒气里稳稳掰下开关，用平静语调让地面控制室也松了口气。` },
          optB: { label: '在手动点火修正轨道时亲自盯死地球准星，稳定全舱士气', axis: 'strike', effect: (p) => `${p.alias}（饰洛弗尔）盯着舷窗里的蓝色地球完成 39 秒精准手动点火，全舱爆发低呼。` }
        },
        {
          id: 'aaron',
          name: '约翰·阿伦',
          title: 'EECOM 电力工程师 · 12 安培铁腕算师',
          preferTraits: ['审时度势', '孤勇求真', '直谏守正'],
          preferPressures: ['先定局势', '据理力争'],
          toneNote: '人称「钢铁神经」，敢在极限条件下把耗电砍到不可思议的底线',
          clue: (ctx) => `普通一台吹风机就要 15 安培，而指令舱返回大气层前只允许用 12 安培总电力！你的「${ctx.trait}」底色让你死盯每一根电路：哪怕多开一盏灯，电池都会撑不到溅落。`,
          optA: { label: '铁腕砍掉全部非必需仪表，硬生生把整艘飞船压进 12 安培红线', axis: 'truth', effect: (p) => `${p.alias}（饰阿伦）划掉最后三项取暖负荷，拿出了看似不可能的极限功耗清单。` },
          optB: { label: '逆向从登月舱向指令舱倒充蓄电池，硬挤出宝贵的安全冗余', axis: 'alliance', effect: (p) => `${p.alias}（饰阿伦）灵光一闪提出反向充电方案，硬是替宇航员多抢出了两小时余量。` }
        },
        {
          id: 'mattingly',
          name: '肯·马丁利',
          title: '留守宇航员 · 地面模拟器试错者',
          preferTraits: ['深谋远虑', '圆融共情'],
          preferPressures: ['稳住人心', '暗中寻隙'],
          toneNote: '因麻疹暴露临行被换下，却在地面模拟器里替兄弟们趟平每一条雷',
          clue: (ctx) => `三天前你被迫目送战友升空，如今却成了地面最懂指令舱重启顺序的人。你的「${ctx.trait}」底色让你一头扎进冰冷的模拟器：绝不能把没验证过的步骤念给天上的兄弟。`,
          optA: { label: '不眠不休在模拟器实测七遍开机序列，确认零超载再上传', axis: 'save', effect: (p) => `${p.alias}（饰马丁利）揉红双眼终于跑通了第 7 套序列，把精确到秒的清单念进话筒。` },
          optB: { label: '连同二氧化碳方盒改圆管方案一并模拟，帮舱内把操作压到最简', axis: 'alliance', effect: (p) => `${p.alias}（饰马丁利）抓起胶带和塑料袋亲手试装，把生死抢修写成了傻瓜式步骤。` }
        }
      ],
      twists: [
        '距离再入大气层只剩 15 分钟！飞船进入长达 4 分钟的无线电黑障期，隔热罩是否受损无人知晓。控制室所有耳机里只剩白噪音……',
        '二氧化碳报警灯亮起，同时再入角度偏浅 0.5 度！控制室与飞船必须立刻敲定最后一次轨道微调与再入方案。',
        '登月舱「水瓶座」即将分离告别。在按下分离按钮、冲入大气层火海前，休斯敦与深空之间传来了最后一句共同确认。'
      ],
      act2Options: {
        save: [
          { id: 'ap-splashdown', label: '严守 12 安培清单执行手动再入，静候黑障结束后的第一声呼叫', endingTitle: '最成功的失败', story: '四分二十七秒令人窒息的沉默后，耳机里终于传出洛弗尔沉稳的「收到」。三顶橙白降落伞绽放在太平洋晴空。' },
          { id: 'ap-warmth', label: '在最后一段轨道多留 1 安培给通信与导航，稳稳护航返程', endingTitle: '守望三十二万公里', story: '天地的声音始终未断。走出救援直升机时，洛弗尔第一个拥抱了彻夜守在模拟器里的马丁利。' },
          { id: 'ap-manual', label: '完全信任地面清单与舱内手感，合力完成教科书级无故障溅落', endingTitle: '平安归港', story: '休斯敦控制室第一次破例响起欢呼与泪水——人类没有踏上那片月海，却证明了自己能一起跨越任何深空。' }
        ],
        strike: [
          { id: 'ap-fast-burn', label: '果断采用高速绕月加速方案，提前 12 小时冲回地球怀抱', endingTitle: '全速归航', story: '冒险的加速点火把氧气消耗压到最低。虽然过载更强，但三名宇航员比原计划早半天看见了蔚蓝海面。' },
          { id: 'ap-zero-margin', label: '按极限方案一次性重启指令舱，把全部信任交给团队纪律', endingTitle: '零容错凯旋', story: '每一道指令都像钟表齿轮般严丝合缝。控制室黑板上写下的那句「放弃不是选项」，成了航天史永恒徽章。' },
          { id: 'ap-command', label: '指挥链一锤定音放弃次要实验，100% 算力只保生命通道', endingTitle: '生命第一', story: '没有任何侥幸与犹豫。当所有人只盯着同一个目标时，奇迹就变成了一道可以算出来的题。' }
        ],
        alliance: [
          { id: 'ap-tape', label: '用塑料袋、纸板与胶带完成「方塞圆」奇迹，全队击掌倒数再入', endingTitle: '方塞圆奇迹', story: '那只土法拼出的空气滤芯后来走进了航天博物馆——最尖端的科技，终究靠人的协作与巧思托底。' },
          { id: 'ap-crosscharge', label: '靠登月舱反向充电多出安全电力，从容穿越黑障区', endingTitle: '余电归途', story: '没有被逼到最后一毫安。两艘飞船的接力救生，后来改写了全球载人航天的应急设计规范。' },
          { id: 'ap-team', label: '把每个关键步骤拆给四席接力确认，用默契跑赢深空倒计时', endingTitle: '天地同频', story: '三十二万公里听起来很远，但在那一晚的耳机里，休斯敦和月球背面近得就像坐在同一张桌旁。' }
        ],
        truth: [
          { id: 'ap-data', label: '把所有异常遥测与极限计算实时留档，既保今夜归航也护未来飞船', endingTitle: '深空黑匣子', story: '不仅全员平安归来，这份精确到秒的实时记录也让阿波罗 14 号彻底排除了氧罐隐患。' },
          { id: 'ap-verify', label: '逐项核对隔热罩与轨迹参数，宁可延迟十秒也不赌任何未知数', endingTitle: '冷静到底', story: '在最容易慌乱的时刻选择相信验证与计算。降落伞打开的那一瞬，控制室里爆发出经久不息的掌声。' },
          { id: 'ap-record', label: '在再入前向全人类播报真实数据，让亿万守候者一起见证归来', endingTitle: '地球在等你', story: '当晚全球数亿人守在收音机前听着黑障倒数。平安着陆那一刻，整颗星球一起松了一口气。' }
        ]
      }
    }
  ];

  // Generate all 24 permutations of [0, 1, 2, 3] for optimal 4-to-4 historical figure casting
  function permutations4() {
    const res = [];
    const arr = [0, 1, 2, 3];
    function perm(start) {
      if (start === 4) { res.push(arr.slice()); return; }
      for (let i = start; i < 4; i++) {
        [arr[start], arr[i]] = [arr[i], arr[start]];
        perm(start + 1);
        [arr[start], arr[i]] = [arr[i], arr[start]];
      }
    }
    perm(0);
    return res;
  }
  const PERMS_4 = permutations4();

  function figureFitScore(seat, fig) {
    let score = 40;
    const tIdx = fig.preferTraits.indexOf(seat.trait);
    if (tIdx === 0) score += 36;
    else if (tIdx > 0) score += 24;
    else score += 6;

    const pIdx = fig.preferPressures.indexOf(seat.pressure);
    if (pIdx === 0) score += 22;
    else if (pIdx > 0) score += 14;
    else score += 4;
    return score;
  }

  // Optimal assignment: assigns seats[0..3] to world.figures[perm[0..3]] maximizing fit
  function assignCastToWorld(world, seats) {
    let bestPerm = [0, 1, 2, 3];
    let bestTotal = -1;
    for (const perm of PERMS_4) {
      let total = 0;
      for (let i = 0; i < 4; i++) {
        total += figureFitScore(seats[i], world.figures[perm[i]]);
      }
      if (total > bestTotal) {
        bestTotal = total;
        bestPerm = perm;
      }
    }
    return {
      perm: bestPerm,
      avgFit: Math.round(bestTotal / 4),
      assignments: seats.map((seat, i) => {
        const fig = world.figures[bestPerm[i]];
        const fit = Math.min(99, figureFitScore(seat, fig));
        return { seatIndex: i, seat, figure: fig, fit };
      })
    };
  }

  // Analyze all 4 Personal Agent cards and rank ALL 5 real historical scenes
  function analyzeCast(seats) {
    let quietCount = 0;
    let talkCount = 0;
    const traitSet = new Set();
    seats.forEach((s) => {
      traitSet.add(s.trait);
      if (s.limit === '可以追问') talkCount++;
      else quietCount++;
    });

    const scores = WORLDS.map((w) => {
      const castMatch = assignCastToWorld(w, seats);
      let sceneRaw = 24;
      seats.forEach((s) => {
        sceneRaw += (w.sceneAffinity.traits[s.trait] || 8) * 0.55;
        sceneRaw += (w.sceneAffinity.pressures[s.pressure] || 7) * 0.52;
      });
      // Combine cast-figure optimal fit + overall scene affinity
      const combined = Math.round(sceneRaw * 0.62 + castMatch.avgFit * 0.48);
      const pct = Math.max(66, Math.min(98, combined));
      return { worldId: w.id, pct, world: w, castMatch };
    }).sort((a, b) => b.pct - a.pct);

    const top = scores[0];
    const leadA = top.castMatch.assignments[0];
    const leadB = top.castMatch.assignments[1];

    let chemistryTitle = '多锋张力型群像';
    const hasCrisis = seats.filter((s) => s.pressure === '先定局势' || s.pressure === '稳住人心').length >= 3;
    const hasDebate = seats.filter((s) => s.pressure === '据理力争').length >= 2;
    const hasScheme = seats.filter((s) => s.pressure === '暗中寻隙').length >= 2;
    if (hasCrisis && top.worldId === 'apollo-13') chemistryTitle = '极限协同型群像';
    else if (hasScheme) chemistryTitle = '暗涌谋略型群像';
    else if (hasDebate && top.worldId === 'solvay-1927') chemistryTitle = '巅峰思辨型群像';
    else if (hasDebate) chemistryTitle = '理想交锋型群像';

    const rationale = `${leadA.seat.alias}（${leadA.seat.trait} → 饰${leadA.figure.name}）与 ${leadB.seat.alias}（${leadB.seat.trait} → 饰${leadB.figure.name}）构成核心戏剧张力。${top.world.sceneAffinity.why}`;

    return {
      recommendedId: top.worldId,
      scores,
      scoreMap: Object.fromEntries(scores.map((s) => [s.worldId, s.pct])),
      castMap: Object.fromEntries(scores.map((s) => [s.worldId, s.castMatch])),
      chemistryTitle,
      rationale,
      quietCount,
      talkCount
    };
  }

  function getWorld(id) {
    return WORLDS.find((w) => w.id === id) || WORLDS[0];
  }

  // Dynamically weave a 3-act historical script from the 4 Personal Agent cards + chosen historical scene
  function generateScript(worldId, seats, seed = 0) {
    const world = getWorld(worldId);
    const analysis = analyzeCast(seats);
    const castMatch = analysis.castMap[world.id] || assignCastToWorld(world, seats);
    const twistIndex = Math.abs(seed) % world.twists.length;

    const castRoles = castMatch.assignments.map((a, idx) => {
      const { seat, figure, fit } = a;
      const partner = castMatch.assignments[(idx + 1) % 4];
      const matchTraitHit = figure.preferTraits.includes(seat.trait);
      const matchPressHit = figure.preferPressures.includes(seat.pressure);
      const shortMap = `${seat.trait}×${seat.pressure} → ${figure.name}`;
      const whyCast =
        `你的性格底色为「${seat.trait}」、高压下习惯「${seat.pressure}」，` +
        (matchTraitHit || matchPressHit
          ? `与历史上「${figure.name}」（${figure.toneNote}）高度契合（匹配度 ${fit}%），并与 ${partner.seat.alias} 饰的${partner.figure.name}正面交锋。`
          : `导演为你安排了颇具反差感的「${figure.name}」（${figure.toneNote}），借你的真实底色改写他在 ${world.era} 的关键选择。`);

      return {
        seatIndex: idx,
        alias: seat.alias,
        trait: seat.trait,
        pressure: seat.pressure,
        voice: seat.voice,
        limit: seat.limit,
        figureId: figure.id,
        figureName: figure.name,
        roleTitle: `${figure.name} · ${figure.title}`,
        shortMap,
        fit,
        whyCast,
        clue: figure.clue({ trait: seat.trait, pressure: seat.pressure, alias: seat.alias }),
        optA: {
          label: figure.optA.label,
          axis: figure.optA.axis,
          effectText: figure.optA.effect(seat)
        },
        optB: {
          label: figure.optB.label,
          axis: figure.optB.axis,
          effectText: figure.optB.effect(seat)
        }
      };
    });

    const castLine = castRoles.map((r) => `${r.alias}饰${r.figureName}`).join('、');
    const draftNote = `导演已按四人性格底色完成历史选角：${castLine}；并按个人边界配置了 ${analysis.quietCount} 席保护护栏。`;

    return {
      worldId: world.id,
      era: world.era,
      yearLabel: world.yearLabel,
      title: world.title,
      venue: world.venue,
      genre: world.genre,
      timeBadge: world.timeBadge,
      premise: world.premise,
      hook: world.hook,
      realHistory: world.realHistory,
      edgeLabels: world.edgeLabels,
      seed,
      source: 'local-director',
      draftNote,
      twist: world.twists[twistIndex],
      castRoles,
      buildOpeningForTurn(turnIndex, history) {
        const cur = castRoles[turnIndex];
        if (turnIndex === 0) {
          return `${world.premise} 镜头首先切向 ${cur.alias}（饰 ${cur.figureName}）。`;
        }
        const prev = history[history.length - 1];
        if (!prev || prev.skipped) {
          return `上一席以史官留白收住节奏，历史现场沉默两秒。接下来轮到 ${cur.alias}（饰 ${cur.figureName}）表态。`;
        }
        const voiceEcho = prev.voice ? `耳边还回荡着 ${prev.alias} 的口头禅：「${prev.voice}」。` : '';
        return `${prev.effectText}${voiceEcho} 全场视线顺势移向 ${cur.alias}（饰 ${cur.figureName}）。`;
      },
      buildAct2(history) {
        const axisCount = { strike: 0, alliance: 0, truth: 0, save: 0 };
        const activeMoves = [];
        history.forEach((h) => {
          if (h.axis) axisCount[h.axis] = (axisCount[h.axis] || 0) + 1;
          if (!h.skipped) activeMoves.push(`${h.alias}（${h.figureName}）`);
        });
        const sorted = Object.entries(axisCount).sort((a, b) => b[1] - a[1]);
        const dominantAxis = sorted[0][1] > 0 ? sorted[0][0] : 'save';
        const axisNames = { strike: '破局亮剑', alliance: '折中结盟', truth: '实证直谏', save: '稳局保人' };
        const moveLine = activeMoves.length
          ? `${activeMoves.join('、')}依次落子，让 ${world.era}《${world.title}》的走向明显偏向「${axisNames[dominantAxis]}」。`
          : `四席皆以克制留白应对高压，历史时钟正滴答走向临界点。`;

        const options = world.act2Options[dominantAxis] || world.act2Options.save;
        return {
          dominantAxis,
          axisName: axisNames[dominantAxis],
          headline: `${world.era} · ${world.title}（${axisNames[dominantAxis]}分叉）`,
          broadcast: `${moveLine} ${world.twists[twistIndex]}`,
          options
        };
      },
      buildFinale(act2Data, chosenOption, history) {
        const isSkip = !chosenOption;
        const endingTitle = isSkip ? '史页留白' : chosenOption.endingTitle;
        const baseStory = isSkip
          ? `你们选择不强行改写 ${world.era} 的那一刻。历史保持了片刻安静，而四个人在代入彼此的处境里，看清了真实的性格底色。`
          : chosenOption.story;

        const chosenVoice = history.find((h) => h.voice && !h.skipped);
        const epilogueFull = chosenVoice
          ? `散场复盘时，大家仍记得 ${chosenVoice.alias}（饰${chosenVoice.figureName}）那句「${chosenVoice.voice}」——原来真实性格遇上历史名场面，会擦出全新的分支。`
          : `四位好友带着各自的性格底色走进 ${world.era}《${world.title}》，共同写出了区别于正史的「${endingTitle}」。`;
        const epilogueRedacted = `四席在 ${world.era}《${world.title}》中共同触发「${act2Data.axisName}」分叉。本脱敏纪念票已隐藏个人化名与口头禅，仅保留角色映射与平行历史结局。`;

        return {
          endingTitle,
          choiceLabel: isSkip ? '在史页临界点保留留白' : chosenOption.label,
          axisName: act2Data.axisName,
          story: baseStory,
          realHistoryTitle: world.realHistory.title,
          realHistorySummary: world.realHistory.summary,
          epilogueFull,
          epilogueRedacted,
          beatsSummary: history.map((h, i) => ({
            seatNo: '0' + (i + 1),
            alias: h.alias,
            figureName: h.figureName,
            trait: h.trait,
            action: h.skipped ? '史官留白' : h.choiceLabel,
            redactedAction: h.skipped ? '留白' : (h.axis === 'strike' ? '破局亮剑' : h.axis === 'alliance' ? '折中结盟' : h.axis === 'truth' ? '坚持实证' : '稳局保人')
          }))
        };
      }
    };
  }

  return {
    TRAITS,
    TRAIT_NAMES,
    TRAIT_MAP,
    PRESSURES,
    PRESSURE_NAMES,
    PRESSURE_MAP,
    LIMITS,
    PRESET_CASTS,
    WORLDS,
    getWorld,
    assignCastToWorld,
    analyzeCast,
    generateScript
  };
})();
