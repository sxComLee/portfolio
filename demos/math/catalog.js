'use strict';

window.TEXTBOOK_BOOKS = [
  {
    id: 'daishu-1',
    title: '代数第一册（甲种本）',
    subject: 'math',
    subjectLabel: '数学',
    summary: '集合与函数、幂指对函数、任意角三角函数与和差恒等式。',
    playableLessons: [
      { id: 'sets', label: '1.1 集合与运算' },
      { id: 'trig', label: '2.3 任意角三角函数' }
    ],
    chapters: [
      { title: '第一章 幂函数、指数函数和对数函数', sections: '1.1 集合 · 1.2 子集交并补 · 1.5 函数概念 · 1.12 指数函数 · 1.13 对数函数' },
      { title: '第二章 三角函数', sections: '2.1 角的推广 · 2.2 弧度制 · 2.3 任意角三角函数 · 2.5 诱导公式 · 2.8 正弦余弦图像' },
      { title: '第三章 两角和与差的三角函数', sections: '3.1 角度拆解 · 3.2 和差公式 · 3.3 正切和差 · 3.4 倍角与半角推导' }
    ]
  },
  {
    id: 'daishu-2',
    title: '代数第二册（甲种本）',
    subject: 'math',
    subjectLabel: '数学',
    summary: '反三角函数、数列与数学归纳法、不等式证明与复数平面。',
    playableLessons: [],
    recommendedLesson: 'sets',
    chapters: [
      { title: '第一章 反三角函数与简单三角方程', sections: 'arcsin / arccos / arctan 定义域与主值区间' },
      { title: '第二章 数列与数学归纳法', sections: '等差与等比数列求和 · 递推增长 · 数学归纳法结构' },
      { title: '第三章 不等式与复数', sections: '均值不等式 · 复平面几何意义 · 复数三角形式与乘除旋转' }
    ]
  },
  {
    id: 'daishu-3',
    title: '代数第三册（甲种本）',
    subject: 'math',
    subjectLabel: '数学',
    summary: '排列组合、二项式定理、随机事件概率与抽样统计分布。',
    playableLessons: [],
    recommendedLesson: 'calculus',
    chapters: [
      { title: '第一章 排列、组合与二项式定理', sections: '乘法原理与加法原理 · 组合恒等式 · 杨辉三角展开' },
      { title: '第二章 概率初步', sections: '古典概型 · 互斥与独立事件 · 频率稳定性仿真' },
      { title: '第三章 数理统计基础', sections: '样本均值与方差 · 频率分布直方图与正态逼近' }
    ]
  },
  {
    id: 'jiexi-jihe',
    title: '平面解析几何（甲种本）',
    subject: 'math',
    subjectLabel: '数学',
    summary: '用代数方程刻画直线、圆、椭圆、双曲线、抛物线与极坐标。',
    playableLessons: [],
    recommendedLesson: 'trig',
    chapters: [
      { title: '第一章 直线与圆', sections: '斜率与倾斜角 · 点斜式与一般式 · 点到直线距离与圆的切线' },
      { title: '第二章 圆锥曲线', sections: '椭圆、双曲线、抛物线的焦点准线与离心率参数联动' },
      { title: '第三章 坐标变换与参数方程', sections: '移轴转轴 · 二次曲线判别式 · 极坐标方程' }
    ]
  },
  {
    id: 'liti-jihe',
    title: '立体几何（甲种本）',
    subject: 'math',
    subjectLabel: '数学',
    summary: '空间点线面位置关系、二面角、多面体与旋转体体积截面。',
    playableLessons: [],
    recommendedLesson: 'calculus',
    chapters: [
      { title: '第一章 直线和平面', sections: '平行与垂直判定定理 · 三垂线定理 · 二面角平面角' },
      { title: '第二章 多面体与旋转体', sections: '棱柱棱锥截面 · 圆柱圆锥圆台展开 · 祖暅原理与球体体积' }
    ]
  },
  {
    id: 'weijifen',
    title: '微积分初步（甲种本）',
    subject: 'math',
    subjectLabel: '数学',
    summary: '数列与函数极限、导数与瞬时变化率、定积分的黎曼和本质。',
    playableLessons: [
      { id: 'calculus', label: '定积分与黎曼和' }
    ],
    chapters: [
      { title: '第一章 极限与连续', sections: 'ε-N 逼近直观 · 两个重要极限 · 闭区间连续函数性质' },
      { title: '第二章 导数与微分', sections: '切线斜率与瞬时速度 · 求导法则 · 极值与函数单调性' },
      { title: '第三章 不定积分与定积分', sections: '曲边梯形面积 · 黎曼和收敛 · 牛顿-莱布尼茨公式' }
    ]
  },
  {
    id: 'wuli-1',
    title: '物理第一册（甲种本）',
    subject: 'physics',
    subjectLabel: '物理',
    summary: '静力学受力分解、匀变速直线运动图像、牛顿定律与抛体运动。',
    playableLessons: [
      { id: 'physics', label: '斜面受力与运动图像' }
    ],
    chapters: [
      { title: '第一章 力与物体的平衡', sections: '重力弹力摩擦力 · 正交分解 · 斜面受力平衡与临界角' },
      { title: '第二章 直线运动与图像', sections: '位移与速度 · s-t 与 v-t 图像读法 · 匀变速运动规律' },
      { title: '第三章 牛顿运动定律', sections: '惯性参考系 · F = ma 动力学连接 · 斜面加速仿真' }
    ]
  },
  {
    id: 'wuli-2',
    title: '物理第二册（甲种本）',
    subject: 'physics',
    subjectLabel: '物理',
    summary: '功与机械能守恒、动量碰撞、机械振动与波、分子动理论。',
    playableLessons: [],
    recommendedLesson: 'physics',
    chapters: [
      { title: '第一章 机械能与动量', sections: '动能定理 · 弹性与非弹性碰撞 · 守恒条件辨析' },
      { title: '第二章 机械振动与机械波', sections: '简谐振动相位 · 波形传播与干涉衍射' },
      { title: '第三章 热学与理想气体', sections: '分子热运动 · 等温等压状态变化 · 热力学第一定律' }
    ]
  },
  {
    id: 'wuli-3',
    title: '物理第三册（甲种本）',
    subject: 'physics',
    subjectLabel: '物理',
    summary: '静电场与电势、恒定电流电路、磁场电磁感应与几何/波动光学。',
    playableLessons: [],
    recommendedLesson: 'physics',
    chapters: [
      { title: '第一章 电场与电路', sections: '电场线与等势面 · 闭合电路欧姆定律与分压测量' },
      { title: '第二章 磁场与电磁感应', sections: '洛伦兹力圆周轨迹 · 法拉第电磁感应与楞次定律' },
      { title: '第三章 光学与近代物理', sections: '折射全反射 · 双缝干涉条纹 · 光电效应与能级跃迁' }
    ]
  },
  {
    id: 'huaxue-1',
    title: '化学第一册（甲种本）',
    subject: 'chemistry',
    subjectLabel: '化学',
    summary: '卤素、碱金属、摩尔与气体定律、原子结构与元素周期律。',
    playableLessons: [],
    recommendedLesson: 'sets',
    chapters: [
      { title: '第一章 卤素与碱金属', sections: '氧化还原电子转移 · 典型单质与化合物递变规律' },
      { title: '第二章 物质结构与元素周期律', sections: '核外电子排布 · 原子半径与金属性周期变化' }
    ]
  },
  {
    id: 'huaxue-2',
    title: '化学第二册（甲种本）',
    subject: 'chemistry',
    subjectLabel: '化学',
    summary: '化学反应速率、化学平衡移动、电解质电离与原电池电化学。',
    playableLessons: [],
    recommendedLesson: 'calculus',
    chapters: [
      { title: '第一章 反应速率与化学平衡', sections: '浓度温度压强扰动 · 勒夏特列原理 · 合成氨条件选择' },
      { title: '第二章 电解质溶液与电化学', sections: '弱电解质电离 · 盐类水解 · 原电池与金属防护' }
    ]
  },
  {
    id: 'huaxue-3',
    title: '化学第三册（甲种本）',
    subject: 'chemistry',
    subjectLabel: '化学',
    summary: '烃类同系物、官能团衍生物、糖类蛋白质与加聚缩聚高分子。',
    playableLessons: [],
    recommendedLesson: 'physics',
    chapters: [
      { title: '第一章 烃与同分异构', sections: '烷烃烯烃炔烃苯环结构 · 空间构型与加成取代特征' },
      { title: '第二章 烃的衍生物与高分子', sections: '醇醛羧酸酯转化链 · 加聚与缩聚反应机理' }
    ]
  }
];

window.TEXTBOOK_LESSONS = [
  {
    id: 'sets',
    bookId: 'daishu-1',
    bookTitle: '代数第一册（甲种本）',
    chapterTitle: '第一章 幂函数、指数函数和对数函数',
    shortLabel: '1.1 集合与运算',
    title: '1.1 集合的概念、表示与基本运算',
    subject: 'math',
    subjectLabel: '数学 · 代数',
    goal: '从“把确定对象看作整体”出发，打通元素归属、列举/描述表示法、数集层级与文氏图动态运算。',
    labType: 'sets',
    labEyebrow: '动态文氏图实验室',
    labTitle: '集合运算与空间关系联动',
    labCaption: '自由改写全集 U、集合 A 与 B，观察相交、真子集、互斥与补集时图形如何自适应变化。',
    segments: [
      {
        id: 'sets-objects',
        title: '把确定的对象看作一个整体',
        lead: '集合并不只装数字；只要判定标准明确，点、图形、式子或具体事物都能归成一组。',
        visual: { kind: 'sets-objects', title: '五类对象归组板', caption: '点击不同类别，观察“共同标准”如何把离散对象收拢成一个集合。' },
        blocks: [
          {
            type: 'prose',
            text: '在进入函数与方程之前，数学先要做一件更底层的整理工作：把满足某种共同条件的对象整体装进一个边界里，作为一个独立的研究单位来看待。'
          },
          {
            type: 'definition',
            tag: '核心定义 · 集合与对象',
            text: '由某些确定的、彼此可以区分的对象汇集而成的整体称为集合（简称集）；组成集合的每一个个体称为这个集合的元素。'
          },
          {
            type: 'example',
            tag: '典型例题 · 识别能否构成集合',
            problem: '判断下列描述中，哪些能构成严格的数学集合：① 小于 10 的所有正偶数；② 班里“个子较高”的同学；③ 平面内到定点 O 距离等于 3 cm 的所有点。',
            steps: [
              '① 标准清晰：2, 4, 6, 8 明确满足条件，其余数均不满足，可以构成有限集合。',
              '② “较高”没有统一量化界线，同一个人在不同参照下判定不同，不满足确定性，不能构成集合。',
              '③ 到定点 O 距离为 3 cm 的点的全体恰好构成以 O 为圆心、半径 3 cm 的圆，判定标准唯一，构成无限集合。'
            ]
          }
        ]
      },
      {
        id: 'sets-membership',
        title: '确定性、互异性、无序性与 ∈ / ∉',
        lead: '元素与集合属于不同层级；重复写出的相同对象在集合里只占一个名额。',
        visual: { kind: 'sets-membership', title: '元素归属与自动去重演示', caption: '切换元素检测 ∈ / ∉，并观察重复项在集合中为何自动合并。' },
        blocks: [
          {
            type: 'definition',
            tag: '核心定义 · 三大性质与记号',
            text: '集合习惯用大写字母 A, B, C 表示，元素用小写字母 a, b, c 表示。若 a 是集合 A 的成员，记作 a ∈ A（读作 a 属于 A）；否则记作 a ∉ A。任何集合同时满足确定性、互异性（元素互不重复）与无序性（排列次序不影响集合相等）。'
          },
          {
            type: 'pitfall',
            tag: '易错辨析 · a 与 {a}、∅ 与 {0}',
            text: 'a 表示单个元素，而 {a} 表示“只装有元素 a 的集合”，二者层级不同，应写 a ∈ {a} 而非 a = {a}。同理，空集 ∅ 不含任何元素，而 {0} 含有一个元素 0，因此 ∅ ≠ {0}。'
          }
        ]
      },
      {
        id: 'sets-notation',
        title: '列举法与描述法 {x | P(x)}',
        lead: '元素较少时逐一写出，元素很多或无限时用“代表元素 | 公共条件”精准刻画。',
        visual: { kind: 'sets-notation', title: '列举法 ↔ 描述法转换板', caption: '切换不同描述表达式，拆解“竖线左侧看对象形式，竖线右侧看限制条件”。' },
        blocks: [
          {
            type: 'formula',
            tag: '两种基本写法',
            formula: '列举法：{ 2, 4, 6, 8 }    |    描述法：{ x ∈ N | x 为偶数且 0 < x < 10 }',
            text: '列举法把全部元素用逗号隔开写在大括号内；描述法先写出代表元素的一般形式（如 x 或坐标点 (x, y)），再在竖线右侧写明它必须满足的条件。'
          },
          {
            type: 'example',
            tag: '典型例题 · 看清代表元素',
            problem: '比较三个集合的本质区别：A = {x | y = x² + 1}，B = {y | y = x² + 1}，C = {(x, y) | y = x² + 1}。',
            steps: [
              '看竖线左侧：A 的代表元素是自变量 x，实数 x 可任意取值，故 A = R。',
              'B 的代表元素是函数值 y，因为 x² ≥ 0，所以 y ≥ 1，故 B = {y | y ≥ 1}。',
              'C 的代表元素是有序实数对 (x, y)，它表示抛物线 y = x² + 1 上全体点的集合，与数集 A、B 完全不同。'
            ]
          }
        ]
      },
      {
        id: 'sets-numbers',
        title: '常见数集层级：N ⊂ Z ⊂ Q ⊂ R',
        lead: '从计数自然数一路扩充到数轴上的全体实数，每一次扩张都在解决新的运算封闭问题。',
        visual: { kind: 'sets-numbers', title: '数集嵌套分类器', caption: '点选不同测试数字，观察它落入 N、Z、Q、R 的哪一层圆环。' },
        blocks: [
          {
            type: 'definition',
            tag: '标准记号体系',
            text: '数学中约定用专门字母记常见数集：自然数集 N（含非负整数，正整数常记 N* 或 N₊）、整数集 Z、有理数集 Q（可写成既约分数 p/q 的数）、实数集 R（有理数与无理数的全体）。它们形成严格包含链 N ⊂ Z ⊂ Q ⊂ R。'
          },
          {
            type: 'pitfall',
            tag: '易错辨析 · 分数、无限循环小数与无理数',
            text: '有限小数和无限循环小数都可以化成分数，因此属于有理数集 Q；只有无限不循环小数（如 √2、π）才属于 R − Q。'
          }
        ]
      },
      {
        id: 'sets-operations',
        title: '交集、并集、差集与补集',
        lead: '把集合放入全集 U 的画框中，交、并、差、补就对应着清晰的区域筛选规则。',
        visual: { kind: 'sets-relations', title: '运算逻辑与容斥恒等式', caption: '对照四种集合运算的符号定义与元素个数关系，再在下方实验室亲手改写数据。' },
        blocks: [
          {
            type: 'formula',
            tag: '四大核心运算',
            formula: 'A ∩ B = {x | x ∈ A 且 x ∈ B}　·　A ∪ B = {x | x ∈ A 或 x ∈ B}　·　∁_U A = {x ∈ U | x ∉ A}',
            text: '若 A 的所有元素都属于 B，则称 A 是 B 的子集（A ⊆ B）；当 A 与 B 既有公共部分又有各自独有元素时，元素总数满足容斥关系 |A ∪ B| = |A| + |B| − |A ∩ B|。'
          },
          {
            type: 'example',
            tag: '典型例题 · 补集与交集联动',
            problem: '设全集 U = {1, 2, 3, 4, 5, 6, 7}，A = {1, 2, 3, 4}，B = {3, 4, 5, 6}，求 (∁_U A) ∩ B。',
            steps: [
              '先在全集 U 中剔除 A 的元素，得到补集 ∁_U A = {5, 6, 7}。',
              '再取 {5, 6, 7} 与 B = {3, 4, 5, 6} 的公共元素，得到结果 {5, 6}。',
              '在右侧实验室中点击「差集」或「补集」，即可直接验证这一结果恰好等于 B − A。'
            ]
          }
        ]
      },
      {
        id: 'sets-quiz',
        title: '随堂互动自测',
        lead: '用 4 道概念辨析题检验你对归属记号、互异性、描述法与补集的理解。',
        visual: { kind: 'sets-summary', title: '本节知识图谱速览', caption: '做题遇到卡点时，可随时回看左侧任意主线段或放大下方文氏图验证。' },
        blocks: [
          {
            type: 'quiz',
            questions: [
              {
                q: '1. 已知集合 M = {1, 2, 3}，下列表示中完全正确的是？',
                options: ['{1} ∈ M', '1 ⊆ M', '{1, 2} ⊆ M', '∅ ∈ M'],
                answer: 2,
                explain: '元素与集合之间用 ∈ / ∉，集合与集合之间用 ⊆ / ⊂。{1, 2} 是 M 的子集，故 {1, 2} ⊆ M 正确；∅ 是任何集合的子集（∅ ⊆ M），而非 M 的元素。'
              },
              {
                q: '2. 把单词 "MATHS" 与 "STATS" 中的字母分别构成集合 A 和 B，则并集 |A ∪ B| 等于多少？',
                options: ['10', '7', '6', '5'],
                answer: 3,
                explain: '由集合元素的互异性，A = {M, A, T, H, S}（5 个元素），B = {S, T, A}（3 个元素）。因为 B ⊆ A，所以 A ∪ B = A，共有 5 个互不相同的字母。'
              },
              {
                q: '3. 用列举法写出集合 { x ∈ Z | −2 < x ≤ 2 }，其元素共有几个？',
                options: ['3 个（−1, 0, 1）', '4 个（−1, 0, 1, 2）', '5 个（−2, −1, 0, 1, 2）', '无限个'],
                answer: 1,
                explain: '注意左侧严格小于 −2（不含 −2），右侧小于等于 2（包含 2），且限定在整数集 Z 中，因此元素为 −1, 0, 1, 2，共 4 个。'
              },
              {
                q: '4. 已知 |A| = 6，|B| = 5，且 |A ∩ B| = 2，则并集 |A ∪ B| 与差集 |A − B| 分别是？',
                options: ['9 和 4', '11 和 4', '9 和 3', '8 和 4'],
                answer: 0,
                explain: '由容斥公式 |A ∪ B| = 6 + 5 − 2 = 9；属于 A 且不属于 B 的元素个数为 |A − B| = |A| − |A ∩ B| = 6 − 2 = 4。'
              }
            ]
          }
        ]
      }
    ]
  },

  {
    id: 'trig',
    bookId: 'daishu-1',
    bookTitle: '代数第一册（甲种本）',
    chapterTitle: '第二章 三角函数',
    shortLabel: '2.3 任意角三角函数',
    title: '2.3 任意角的三角函数与单位圆几何意义',
    subject: 'math',
    subjectLabel: '数学 · 三角',
    goal: '把锐角直角三角形里的比值解放到整个平面，用单位圆坐标、有向线段与对称性统一理解任意角三角函数。',
    labType: 'trig',
    labEyebrow: '单位圆交互实验室',
    labTitle: '拖动终边观察 sin / cos / tan 与诱导对称',
    labCaption: '直接在圆周上拖拽端点 P 或滑动角度条（−360° 到 720°），可叠加诱导公式对称射线实时对比。',
    segments: [
      {
        id: 'trig-angle',
        title: '角的推广：旋转方向与同终边角',
        lead: '当角被看成射线绕端点旋转的结果，它就可以为负，也可以超过一周。',
        visual: { kind: 'trig-rotation', title: '旋转方向与同终边通式', caption: '逆时针旋转记正角，顺时针旋转记负角；每增减 360°，终边回到同一位置。' },
        blocks: [
          {
            type: 'definition',
            tag: '核心定义 · 任意角与同终边角',
            text: '将始边固定在 x 轴正半轴，逆时针旋转形成正角，顺时针旋转形成负角，不旋转为零角。所有与角 α 终边重合的角组成集合 S = { β | β = α + k·360°, k ∈ Z }。'
          },
          {
            type: 'example',
            tag: '典型例题 · 化归到 [0°, 360°) 判象限',
            problem: '判断 −405° 与 750° 分别位于第几象限，并写出它们的最小正同终边角。',
            steps: [
              '对 −405° 加两圈（+720°）：−405° + 720° = 315°，位于第四象限。',
              '对 750° 减两圈（−720°）：750° − 720° = 30°，位于第一象限。',
              '在右侧单位圆实验室把角度滑到 750° 或 −405°，可以直接看到螺旋弧线绕圈后落回对应象限。'
            ]
          }
        ]
      },
      {
        id: 'trig-radian',
        title: '弧度制与单位圆坐标定义',
        lead: '让半径等于 1，终边与圆的交点坐标 (x, y) 就直接给出 cos θ 与 sin θ。',
        visual: { kind: 'trig-radian', title: '常用特殊角：角度 ↔ 弧度速查', caption: '点击任意特殊角，观察 π 弧度表示与单位圆精确坐标。' },
        blocks: [
          {
            type: 'formula',
            tag: '单位圆定义（r = 1）',
            formula: 'sin θ = y　·　cos θ = x　·　tan θ = y / x（x ≠ 0）',
            text: '用弧长与半径的比值定义弧度（180° = π rad）后，三角函数变成了实数到实数的函数。终边与单位圆交点 P(x, y) 的纵坐标即 sin θ，横坐标即 cos θ，由此立刻推出同角恒等式 sin²θ + cos²θ = 1。'
          },
          {
            type: 'pitfall',
            tag: '易错辨析 · 正切的定义域缺口',
            text: '当终边落在 y 轴上（θ = 90° + k·180°）时，交点横坐标 x = 0，比值 y/x 分母为零，因此 tan θ 在这些角处无定义。'
          }
        ]
      },
      {
        id: 'trig-lines',
        title: '三角函数线与四象限符号规律',
        lead: '有向线段的长度代表绝对值，方向决定正负号，四象限符号不必死记硬背。',
        visual: { kind: 'trig-signs', title: '四象限符号口诀与坐标对应', caption: '由交点 (x, y) 正负直接推出：一全正、二正弦、三正切、四余弦。' },
        blocks: [
          {
            type: 'prose',
            text: '从圆周交点 P 向 x 轴作垂线得到垂足 M，有向线段 MP 的方向和长度直观代表 sin θ，OM 代表 cos θ；过点 A(1, 0) 作单位圆切线与终边（或其反向延长线）交于 T，有向线段 AT 即为正切线 tan θ。'
          },
          {
            type: 'example',
            tag: '典型例题 · 已知一个值求其余函数值',
            problem: '已知 sin θ = 3/5，且 θ 为第二象限角，求 cos θ 与 tan θ。',
            steps: [
              '由 sin²θ + cos²θ = 1 得 cos²θ = 1 − 9/25 = 16/25，故 |cos θ| = 4/5。',
              '因 θ 在第二象限，交点横坐标 x < 0，所以 cos θ = −4/5。',
              '进而 tan θ = sin θ / cos θ = (3/5) ÷ (−4/5) = −3/4。'
            ]
          }
        ]
      },
      {
        id: 'trig-induction',
        title: '诱导公式的几何本质：圆的对称性',
        lead: '与其背诵几十条符号表，不如看终边关于 x 轴、y 轴、原点或直线 y = x 的对称。',
        visual: { kind: 'trig-symmetry', title: '四大对称变换速览', caption: '在下方单位圆实验室切换「诱导对比」按钮，可在图上同时看到原角与对称角的虚线终边。' },
        blocks: [
          {
            type: 'formula',
            tag: '对称与诱导对应',
            formula: '−α（关于 x 轴） · π − α（关于 y 轴） · π + α（关于原点） · π/2 − α（关于 y = x）',
            text: '关于 x 轴对称横坐标不变、纵坐标变号 → cos(−α) = cos α, sin(−α) = −sin α；关于直线 y = x 对称横纵坐标互换 → sin(π/2 − α) = cos α。'
          }
        ]
      },
      {
        id: 'trig-quiz',
        title: '随堂互动自测',
        lead: '用 3 道精选题检查你对同终边角、象限符号和诱导公式对称性的掌握。',
        visual: { kind: 'trig-signs', title: '复盘：象限与单位圆坐标', caption: '不确定符号时，把右侧单位圆拖动到对应角度验证一下。' },
        blocks: [
          {
            type: 'quiz',
            questions: [
              {
                q: '1. 若 sin θ < 0 且 tan θ > 0，则角 θ 的终边落在第几象限？',
                options: ['第一象限', '第二象限', '第三象限', '第四象限'],
                answer: 2,
                explain: 'sin θ < 0 说明 y < 0（第三或第四象限）；tan θ = y/x > 0 说明 x 与 y 同号，故 x < 0, y < 0，位于第三象限。'
              },
              {
                q: '2. 计算 cos(150°) 的精确值（可结合 π − 30° 对称性判断）：',
                options: ['√3 / 2', '−√3 / 2', '1 / 2', '−1 / 2'],
                answer: 1,
                explain: '150° = 180° − 30°，终边与 30° 关于 y 轴对称，横坐标取反，所以 cos 150° = −cos 30° = −√3 / 2。'
              },
              {
                q: '3. 下列各角中，与 60° 终边相同的是？',
                options: ['−300°', '−60°', '240°', '480°'],
                answer: 0,
                explain: '−300° + 360° = 60°，与 60° 相差整圈 360°，终边完全重合。'
              }
            ]
          }
        ]
      }
    ]
  },

  {
    id: 'calculus',
    bookId: 'weijifen',
    bookTitle: '微积分初步（甲种本）',
    chapterTitle: '第三章 定积分初步',
    shortLabel: '微积分 · 定积分与黎曼和',
    title: '定积分的几何本质：从黎曼和到牛顿-莱布尼茨公式',
    subject: 'math',
    subjectLabel: '数学 · 微积分',
    goal: '亲手把曲边梯形切成 2 到 60 个细矩形，观察左/中/右端点逼近误差如何趋近于零，理解积分符号 ∫ 的来历。',
    labType: 'riemann',
    labEyebrow: '黎曼和收敛实验室',
    labTitle: '细分矩形逼近曲线下面积',
    labCaption: '切换被积曲线、采样方式（左/中/右/梯形）并拖动分割数 n 或开启细化动画，观察近似值向精确积分收敛。',
    segments: [
      {
        id: 'calc-area',
        title: '曲边梯形：为什么需要“以直代曲”',
        lead: '直边图形的面积有现成公式，面对弯曲边界，唯一的突破口是先切碎、再近似。',
        visual: { kind: 'calc-steps', title: '定积分四步构造链', caption: '分割 → 近似 → 求和 → 取极限，是微积分处理一切连续累积量的通用模板。' },
        blocks: [
          {
            type: 'prose',
            text: '求变速直线运动的路程、变力做的功或抛物线围成的面积，本质上是同一个问题：在区间 [a, b] 上，量不再恒定，无法直接用“高 × 宽”一步算完。'
          },
          {
            type: 'definition',
            tag: '核心思想 · 局部常量化',
            text: '把区间 [a, b] 细分成 n 个极窄的小区间，每个小区间宽度 Δx = (b − a) / n。当小区间足够窄时，连续函数在其中的变化微乎其微，可以用矩形面积 f(ξᵢ)·Δx 近似代替这一窄条的真实面积。'
          }
        ]
      },
      {
        id: 'calc-riemann',
        title: '黎曼和：左端点、中点与右端点的差异',
        lead: '在同一分割数 n 下，取样点 ξᵢ 的位置决定了矩形是“偏高”还是“偏低”，而中点取样往往误差小得多。',
        visual: { kind: 'calc-sampling', title: '三种取样方式误差对比', caption: '对于单调递增函数（如 x²），左端点必偏小、右端点必偏大，真实积分被稳稳夹在中间。' },
        blocks: [
          {
            type: 'formula',
            tag: '黎曼和与定积分定义',
            formula: '∫ₐᵇ f(x) dx = lim (n → ∞) ∑ᵢ₌₁ⁿ f(ξᵢ) · Δx',
            text: '无论每个小区间取左端点、右端点还是中点，只要在分点无限加密（max Δxᵢ → 0）时，和式 Sₙ 都趋向同一个确定常数，这个极限就定义为 f(x) 在 [a, b] 上的定积分。'
          },
          {
            type: 'example',
            tag: '典型例题 · 用黎曼和估算 ∫₀² x² dx',
            problem: '将 [0, 2] 均匀分成 n = 4 份（Δx = 0.5），分别计算左端点和与右端点和，并与精确值 8/3 ≈ 2.6667 比较。',
            steps: [
              '分点为 x = 0, 0.5, 1.0, 1.5, 2.0，每份宽度 Δx = 0.5。',
              '左端点和 S_左 = 0.5 × (0² + 0.5² + 1² + 1.5²) = 0.5 × 3.5 = 1.75（偏小 0.9167）。',
              '右端点和 S_右 = 0.5 × (0.5² + 1² + 1.5² + 2²) = 0.5 × 7.5 = 3.75（偏大 1.0833）。',
              '在右侧实验室将 n 拉到 60，误差立刻缩小到 0.07 以内；切换到「中点」则误差更小至千分之一量级。'
            ]
          }
        ]
      },
      {
        id: 'calc-convergence',
        title: '误差如何随分割数 n 衰减',
        lead: '左/右端点法的误差大致按 1/n 下降，而中点法与梯形法的误差按 1/n² 急速收敛。',
        visual: { kind: 'calc-order', title: '收敛阶直观对比', caption: '同样分成 n = 10 份，中点矩形多余的角与缺掉的角在局部几乎相互抵消。' },
        blocks: [
          {
            type: 'pitfall',
            tag: '易错辨析 · 积分值是“带符号的面积”',
            text: '定积分并不总是正值。当函数曲线落在 x 轴下方（f(x) < 0）时，f(ξᵢ)·Δx 为负，对应区域的贡献取负号；因此定积分计算的是 x 轴上方与下方面积的代数差。'
          }
        ]
      },
      {
        id: 'calc-ftc',
        title: '牛顿-莱布尼茨公式：从无穷求和到原函数相减',
        lead: '微积分最震撼的桥梁在于：无数个矩形求和的极限，竟然只需要求一次原函数端点差 F(b) − F(a)。',
        visual: { kind: 'calc-ftc', title: '微积分基本定理桥梁图', caption: '左侧是“切碎求和”的几何定义，右侧是“原函数求差”的代数捷径。' },
        blocks: [
          {
            type: 'formula',
            tag: '微积分基本定理',
            formula: '若 F′(x) = f(x)，则 ∫ₐᵇ f(x) dx = F(b) − F(a)',
            text: '以 f(x) = x² 为例，其原函数为 F(x) = x³/3，因此在 [0, 2] 上的精确积分无需极限求和，直接得出 F(2) − F(0) = 8/3 ≈ 2.6667。'
          }
        ]
      },
      {
        id: 'calc-quiz',
        title: '随堂互动自测',
        lead: '用 3 道题确认你真正看懂了黎曼和的几何逼近与定积分基本性质。',
        visual: { kind: 'calc-steps', title: '复盘：从有限矩形到精确积分', caption: '可以随时在下方切换曲线和采样模式核对直觉。' },
        blocks: [
          {
            type: 'quiz',
            questions: [
              {
                q: '1. 函数 f(x) = x² 在区间 [0, 2] 上严格单调递增，则对任意正整数 n，左端点黎曼和 Lₙ 与精确积分 I 的大小关系必为？',
                options: ['Lₙ < I', 'Lₙ > I', 'Lₙ = I', '不确定，随 n 奇偶变化'],
                answer: 0,
                explain: '因为 f(x) 单调递增，每个小区间左端点处函数值都是该段最小值，所有矩形都完全落在曲线下方，所以必有 Lₙ < I。'
              },
              {
                q: '2. 为什么对于同一曲线和同一分割数 n，中点黎曼和通常比左/右端点法更精确？',
                options: ['因为中点法使用了更多矩形', '因为小区间内曲线近似直线，中点矩形左右两端超出与不足部分近乎抵消', '因为中点法改变了区间宽度 Δx', '因为中点法不依赖函数连续性'],
                answer: 1,
                explain: '在足够窄的小区间上，光滑曲线接近一段切线；取中点高度时，矩形一侧多出的三角形与另一侧缺少的三角形面积几乎相等，一次误差相互抵消。'
              },
              {
                q: '3. 利用几何意义直接判断：∫₀² √(4 − x²) dx 的精确值等于？',
                options: ['2', '4', 'π', '2π'],
                answer: 2,
                explain: 'y = √(4 − x²)（0 ≤ x ≤ 2）是半径为 2 的圆在第一象限的四分之一圆弧，其面积为 (1/4)·π·2² = π ≈ 3.1416。在右侧实验室选「四分之一圆」即可验证！'
              }
            ]
          }
        ]
      }
    ]
  },

  {
    id: 'physics',
    bookId: 'wuli-1',
    bookTitle: '物理第一册（甲种本）',
    chapterTitle: '第一至三章 力学基础与运动图像',
    shortLabel: '物理 · 斜面受力与运动',
    title: '斜面受力正交分解与匀变速运动图像仿真',
    subject: 'physics',
    subjectLabel: '物理 · 力学',
    goal: '把重力的矢量正交分解、静/滑动摩擦临界角与 v-t / s-t 实时运动图像放到同一张实验台里联动观察。',
    labType: 'physics',
    labEyebrow: '斜面动力学仿真实验室',
    labTitle: '受力矢量分解与滑行 v-t / s-t 实时联动',
    labCaption: '调节斜面倾角 θ、物块质量 m 与摩擦因数 μ，点击「开始滑行」观察加速度、速度与位移曲线同步推进。',
    segments: [
      {
        id: 'phys-decompose',
        title: '为什么要沿斜面建立正交坐标系',
        lead: '斜面上物块只沿斜面方向加速，把重力拆成沿斜面与垂直斜面两个分量，方程立刻化繁为简。',
        visual: { kind: 'phys-axes', title: '正交坐标旋转对照', caption: '让 x 轴平行斜面、y 轴垂直斜面：只需分解重力 G 一个力，支持力 N 和摩擦力 f 恰好落在坐标轴上。' },
        blocks: [
          {
            type: 'formula',
            tag: '重力沿斜面与垂直斜面的两个分效果',
            formula: 'G₁ = m·g·sin θ（下滑趋势）　·　G₂ = m·g·cos θ（压紧斜面）',
            text: '垂直斜面方向物块没有跳离也没有陷进斜面，受力平衡给出支持力 N = G₂ = m·g·cos θ。沿斜面方向则由下滑分力 G₁ 与摩擦力 f 共同决定是否启动以及加速度大小。'
          },
          {
            type: 'pitfall',
            tag: '易错辨析 · 分力 G₁、G₂ 不是额外多出来的力',
            text: '做受力分析时，画出重力 G 后，G₁ 与 G₂ 只是它的等效替代分量，不能把 G、G₁、G₂ 三个力同时算进合力里重复计数。'
          }
        ]
      },
      {
        id: 'phys-friction',
        title: '静摩擦与临界倾角：何时恰好开始滑动？',
        lead: '倾角较小时物块稳稳停住；一旦 tan θ 跨过摩擦因数 μ，静摩擦到达上限，物块立刻转入匀加速下滑。',
        visual: { kind: 'phys-threshold', title: '静止 vs 下滑判据卡', caption: '比较下滑趋势 m·g·sin θ 与最大静摩擦 μ·m·g·cos θ，质量 m 与 g 同时消去，只取决于 tan θ 与 μ。' },
        blocks: [
          {
            type: 'definition',
            tag: '核心判据 · 临界倾角条件',
            text: '当 tan θ ≤ μ 时，最大静摩擦力足以抵消下滑趋势，物块保持静止（a = 0），此时静摩擦力 f = G₁ = m·g·sin θ（注意不是 μN！）。当 tan θ > μ 时，物块沿斜面向下做匀加速直线运动，滑动摩擦力 f = μN = μ·m·g·cos θ。'
          },
          {
            type: 'example',
            tag: '典型例题 · 计算斜面加速度与是否与质量有关',
            problem: '倾角 θ = 30° 的斜面上放置质量 m = 4 kg 的木块，动摩擦因数 μ = 0.20（取 g = 9.8 m/s²），求木块下滑加速度 a；若换用 8 kg 同材质木块，加速度会变大吗？',
            steps: [
              '检验临界条件：tan 30° ≈ 0.577 > μ = 0.20，木块会下滑。',
              '由牛顿第二定律：m·a = m·g·sin 30° − μ·m·g·cos 30°。',
              '两边约去质量 m，得 a = g(sin 30° − μ cos 30°) ≈ 9.8 × (0.5 − 0.2 × 0.866) ≈ 3.20 m/s²。',
              '加速度与质量 m 无关！在右侧实验室拖动质量滑块 m 从 1 kg 到 10 kg，观察所有力箭头等比例拉长，但加速度 a 保持恒定。'
            ]
          }
        ]
      },
      {
        id: 'phys-dynamics',
        title: '从受力到运动：牛顿第二定律的桥梁',
        lead: '合力恒定意味着加速度恒定——力决定了 v-t 图像的斜率，进而决定任意时刻的速度与位移。',
        visual: { kind: 'phys-bridge', title: '动力学两段式链路', caption: '受力分析（G, N, f）→ 合力 F_合 → 加速度 a = F_合 / m → 运动方程 v(t), s(t)。' },
        blocks: [
          {
            type: 'formula',
            tag: '初速度为零的匀加速下滑规律',
            formula: 'a = g(sin θ − μ cos θ)　·　v(t) = a·t　·　s(t) = ½·a·t²',
            text: '在下方实验室点击「开始滑行」，可以同步观察木块沿 10 m 斜面加速下滑的过程，以及右侧实时描出的直线 v-t 图与抛物线 s-t 图。'
          }
        ]
      },
      {
        id: 'phys-graphs',
        title: '运动学图像读法：斜率看变化率，面积看累积位移',
        lead: 'v-t 图像是一座微型微积分课堂：斜率是导数（加速度），图线下面积正是定积分（位移）。',
        visual: { kind: 'phys-graph-guide', title: 's-t 与 v-t 图像几何意义对照', caption: '把上一节《微积分初步》的定积分概念迁移过来：v-t 曲线下三角形面积 ½·t·(at) = ½at² 正是位移 s！' },
        blocks: [
          {
            type: 'prose',
            text: '对于匀加速运动，v-t 图像是一条过原点的倾斜直线，斜率恒等于加速度 a；而 s-t 图像是一条开口向上的抛物线，切线越来越陡，正对应瞬时速度随时间线性增加。'
          }
        ]
      },
      {
        id: 'phys-quiz',
        title: '随堂互动自测',
        lead: '用 3 道力学核心辨析题巩固斜面受力与运动图像的联系。',
        visual: { kind: 'phys-threshold', title: '复盘：受力与临界条件', caption: '用下方仿真台调节 θ、m、μ 直接做一次实验验证。' },
        blocks: [
          {
            type: 'quiz',
            questions: [
              {
                q: '1. 物块静止在倾角为 θ 的粗糙斜面上，此时斜面给物块的摩擦力大小等于？',
                options: ['μ·m·g', 'μ·m·g·cos θ', 'm·g·sin θ', 'm·g·cos θ'],
                answer: 2,
                explain: '静止时受到的是静摩擦力，由沿斜面方向二力平衡直接决定，f_静 = G₁ = m·g·sin θ；只有滑动或即将滑动临界瞬间才等于 μ·m·g·cos θ。'
              },
              {
                q: '2. 当斜面倾角 θ 逐渐增大（物块仍未脱离斜面）时，斜面对物块的支持力 N = m·g·cos θ 如何变化？',
                options: ['逐渐增大', '逐渐减小', '保持不变', '先增大后减小'],
                answer: 1,
                explain: '在 0° < θ < 90° 内，cos θ 随 θ 增大而单调递减，因此物块对斜面的正压力与支持力 N = m·g·cos θ 逐渐减小。'
              },
              {
                q: '3. 在同一粗糙斜面上（tan θ > μ），把木块质量从 2 kg 换成同材质的 6 kg，自由下滑的加速度 a 将？',
                options: ['变为原来的 3 倍', '变为原来的 1/3', '保持不变', '取决于斜面长度'],
                answer: 2,
                explain: '下滑分力与滑动摩擦力都正比于质量 m，代入牛顿第二定律后 m 恰好约去：a = g(sin θ − μ cos θ)，与质量无关。'
              }
            ]
          }
        ]
      }
    ]
  }
];
