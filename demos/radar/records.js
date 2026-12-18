const records=[
  [
    "2026-12-18",
    "What Matters Right Now?",
    "https://arxiv.org/abs/2612.11568",
    "研究用户多轮对话中关注回答的哪部分。作者用 40,375 轮对话构建评测，发现模型对中间关注点的预测仍困难。产品可把关键结果放在回答前部，工程可记录追问指向。注意力依据后续文字推断，无法直接测量阅读行为。作者代码。"
  ],
  [
    "2026-12-18",
    "BOXBOX",
    "https://arxiv.org/abs/2611.09218",
    "让长时间优化任务中的 Agent 根据反馈修改执行框架并热加载。作者在 PerfRace 上报告四小时加速比 1.70 倍，对照为 1.54 倍。可用于研究持续优化流程，动态修改执行逻辑会增加安全和回归风险。17 日上榜，原文 12 月 14 日更新，未确认官方实现。"
  ],
  [
    "2026-12-18",
    "JevAgent",
    "https://arxiv.org/abs/2612.26255",
    "用一次模型前向计算给候选动作打分，面向交互任务降低决策延迟。适合研究实时操作体验，工程可比较动作选择耗时与成功率。作者报告在部分游戏和 Android 基准上取得优势，训练与环境依赖较重。作者代码。"
  ],
  [
    "2026-12-18",
    "RADA",
    "https://arxiv.org/abs/2612.07094",
    "按推理步骤风险决定由小模型直接回答、局部修订或交给大模型。可用于设计成本与质量分级，工程需校准风险信号。作者报告数学任务平均准确率最高提升 4.33 个百分点，真实业务效果未知。未确认官方代码。"
  ],
  [
    "2026-12-18",
    "AuraWorld",
    "https://arxiv.org/abs/2612.26709",
    "让编码和审查 Agent 生成世界程序，迭代修复视频渲染训练数据。可供交互视频产品设计参考，工程可借鉴反馈闭环。作者指出渲染微调可能损失画质，完整流程成本较高。未确认官方代码。"
  ],
  [
    "2026-12-18",
    "TrueForge",
    "https://github.com/truefoundry/trueforge",
    "提供模型调用、MCP、审批与会话运行环境。产品可规划审批体验，工程可参考 API 和嵌入界面。MIT，12/17 有提交，README 有入口和版本记录。问题提到审批栏缺参数，需关注可见性。"
  ],
  [
    "2026-12-18",
    "Mastra",
    "https://github.com/mastra-ai/mastra",
    "提供 TypeScript Agent、工作流和模型接口。适合规划流程与服务端集成。主要代码 Apache-2.0，企业目录另有许可。12/18 有提交，README 有文档及示例。问题涉及工具接口导出。"
  ],
  [
    "2026-12-18",
    "MemPalace",
    "https://github.com/MemPalace/mempalace",
    "保存对话原文并检索，可用于设计记忆召回与来源展示。MIT，12/16 有提交，README 有使用说明及版本记录。作者声称召回率较高，业务数据表现未知。问题涉及写入锁。"
  ],
  [
    "2026-12-18",
    "Gemini Skills",
    "https://github.com/google-gemini/gemini-skills",
    "提供 Gemini API 和 SDK 的技能说明。产品可参考能力说明方式，工程可减少接口使用偏差。Apache-2.0，12/17 有提交，README 有评估与使用说明。问题涉及技能审查反馈，效果依赖模型版本。"
  ],
  [
    "2026-12-18",
    "Cloudflare OS",
    "https://github.com/cloudflare/cloudflare-os",
    "提供企业 Agent 工作界面和沙箱应用。可参考组织内工作入口及隔离架构。Apache-2.0，12/17 有提交，README 描述部署组件。问题报告空闲资源计费，部署成本需核算。"
  ],
  [
    "2026-12-18",
    "Production Agentic RAG Course",
    "https://github.com/jamwithai/production-agentic-rag-course",
    "用论文研究助手讲解检索系统。产品可参考问答流程，工程可学习关键词与向量混合检索。MIT，最近可见提交 4/05，README 有课程与版本标签。问题报告接口文档不一致。"
  ],
  [
    "2026-12-18",
    "Cinetic",
    "https://github.com/Leonxlnx/cinetic",
    "为编码 Agent 提供视频动效技能。适合产品演示制作，工程可参考脚本与导出流程。MIT，12/16 有提交，README 有演示与版本。可见问题记录制作体验，实际渲染未验证。"
  ],
  [
    "2026-12-18",
    "AiToEarn",
    "https://github.com/yikart/AiToEarn",
    "面向内容创作和渠道分发。产品可参考发布计划，工程需处理 MCP 和授权。MIT，12/14 有提交，README 有接入说明与版本。问题提出预约状态和防重需求，渠道权限各异。"
  ],
  [
    "2026-12-18",
    "Mermaid",
    "https://github.com/mermaid-js/mermaid",
    "把文本转为图表。适合 Agent 输出流程图，工程可用渲染组件。MIT，12/18 有提交，README 提供在线编辑器和版本说明。v13 目录调整较大，问题区可见迁移相关讨论。"
  ],
  [
    "2026-12-18",
    "Wan2.1",
    "https://github.com/Wan-Video/Wan2.1",
    "提供视频生成模型，可作为视频 Agent 的候选工具。Apache-2.0，最近可见提交 3/05，README 链接技术报告与模型。GPU 资源是主要限制，问题区噪声较多，维护状态未知。"
  ],
  [
    "2026-12-17",
    "SkillRefiner",
    "https://arxiv.org/abs/2612.22969",
    "16 日上榜，原文页面列首次提交为 9 月 30 日。用历史成功与失败轨迹归纳行为，再依据证据修改 Skill。作者报告在电子表格、数学和代码审查任务中改善效果，优化过程的 token 用量为对照方法的约 1/1.4 至 1/42。产品上可用于把线上失败沉淀为流程改进，工程上可参考轨迹聚类和修改审查。结论依赖历史样本与反馈质量。已有作者实现，未复现实验。"
  ],
  [
    "2026-12-17",
    "CertMem",
    "https://arxiv.org/abs/2612.24625",
    "16 日上榜，15 日提交。针对事实时间不明、来源冲突和依赖失效，保留多个版本，仅在所有优先修复结果一致时回答。适合产品定义何时追问用户，工程上可借鉴事实来源与有效时间字段。抽取错误仍可能污染判断，保守回答也可能降低覆盖率。作者实现可见，未运行。"
  ],
  [
    "2026-12-17",
    "More Agents, More Echo",
    "https://arxiv.org/abs/2612.24280",
    "16 日上榜，15 日提交。研究多智能体反复转述共享事实、忽视独有事实的问题，提出用事实指纹识别接收方缺失的信息。可用于评估协作是否真正增加信息，工程上可借鉴去重机制。依赖事实单元可识别及参与者合作，开放文本下效果仍需验证。作者实现可见。"
  ],
  [
    "2026-12-17",
    "AS1Bench",
    "https://arxiv.org/abs/2612.22634",
    "16 日上榜，14 日提交。覆盖技能选择、记忆相关性和验证等局部决策，含 8 个领域、80 类任务、15,696 条文本。作者报告 18 个模型综合准确率为 44.3%–76.2%。产品可用其任务划分设计验收，工程可借鉴统一接口。局部判断得分不能代替端到端成功率，未确认官方仓库。"
  ],
  [
    "2026-12-17",
    "PreMortem",
    "https://arxiv.org/abs/2612.21234",
    "15 日上榜，13 日提交。用 448 项代码变更研究执行前能否预测收益。作者报告基于计划的任务内 AUROC 为 0.602–0.728。产品可用于讨论哪些实验值得优先投入，工程可把预测作为筛选信号。排序能力有限，不能替代真实测试，未确认官方实现。"
  ],
  [
    "2026-12-17",
    "Promptfoo",
    "https://github.com/promptfoo/promptfoo",
    "LLM 评测与红队测试。产品可定义回归用例，工程可接入 CI。MIT，README 有快速开始，12/16 有提交。问题记录涉及目标报错被错误评分，评审时需区分基础设施失败和模型结果。未核实所有评测插件表现。"
  ],
  [
    "2026-12-17",
    "wshobson/agents",
    "https://github.com/wshobson/agents",
    "面向编码工具的角色、技能和工作流集合。产品可参考职责拆分，工程可检查技能组织方式。MIT，README 有使用说明，12/14 有提交。问题提出固定依赖版本和执行前审查。插件质量与权限需分别核对。"
  ],
  [
    "2026-12-17",
    "Knowledge Work Plugins",
    "https://github.com/anthropics/knowledge-work-plugins",
    "Anthropic 的知识工作插件集。产品可参考业务场景划分，工程可查看 MCP 配置。根目录 Apache-2.0，12/14 有提交，README 提供插件入口。问题涉及设计无障碍标准。各插件依赖与服务权限仍需核对。"
  ],
  [
    "2026-12-17",
    "vLLM Ascend",
    "https://github.com/vllm-project/vllm-ascend",
    "为昇腾设备提供 vLLM 插件。产品可评估国产硬件部署路径，工程可参考支持矩阵。Apache-2.0，12/16 有提交，README 链接部署文档及版本。 问题记录每日测试失败。依赖具体硬件和版本组合。"
  ],
  [
    "2026-12-17",
    "TimesFM",
    "https://github.com/google-research/timesfm",
    "时间序列预测基础模型。可用于产品运营趋势辅助判断，工程可参考预测接口。代码 Apache-2.0，最近可见提交 11/13，README 链接 ICML 论文和示例。许可问题涉及模型权重使用范围，权重许可需另核对。"
  ],
  [
    "2026-12-17",
    "Apache Superset",
    "https://github.com/apache/superset",
    "数据探索与 BI 仪表板。产品可构建 Agent 运营视图，工程可参考数据连接和嵌入机制。Apache-2.0，12/16 有提交，README 有文档入口。问题报告嵌入式透视表权限错误，接入需验证租户隔离。"
  ],
  [
    "2026-12-17",
    "Jitsi Meet",
    "https://github.com/jitsi/jitsi-meet",
    "视频会议应用。可作为语音 Agent 会议场景参考，工程可研究会议前端与服务边界。Apache-2.0，12/17 有提交，README 提供部署入口。问题涉及字幕按钮行为，实时音视频部署复杂。"
  ],
  [
    "2026-12-17",
    "Nuxt",
    "https://github.com/nuxt/nuxt",
    "Vue 全栈框架。产品可快速搭建 Agent 控制台，工程可使用服务端路由与渲染能力。MIT，12/15 可见 5.0 alpha 提交，README 有起步指南。问题报告服务端路由类型生成问题，预览版本需谨慎。"
  ],
  [
    "2026-12-17",
    "Konva",
    "https://github.com/konvajs/konva",
    "二维画布交互库。产品可设计 Agent 辅助编辑画布，工程可参考图形事件和导出。MIT，12/09 有版本提交，README 有示例入口。问题请求原生 SVG 导出，格式支持需单独确认。"
  ],
  [
    "2026-12-17",
    "Motion",
    "https://github.com/motiondivision/motion",
    "网页动画库。产品可用动画表达 Agent 执行状态，工程可参考 React、Vue 动画接口。MIT，README 有示例与安装说明，12/15 的提交 feed 仅显示通用标题，具体变更未核实。问题报告退出动画组件未移除。动画状态仍需与真实任务状态同步。"
  ],
  [
    "2026-12-16",
    "Finding scientific opportunities for artificial intelligence",
    "https://arxiv.org/abs/2612.23625",
    "（首发12月15日）提出AI Science Navigator：从24,349个问题、24个领域整理任务相关证据，再评估数据、目标、反馈、AI优势和证据质量。作者报告，带有任务证据的研究计划获得更高可行性与可执行性评价。对产品经理可借鉴为“先证明问题可量化、反馈可获得，再决定做模型还是先补数据/评测”；对全栈可借鉴证据检索与计划生成分层。边界：四个后续案例只是初步验证；作者承认就绪等级未对真实研究成功率校准，跨领域效果和大规模前瞻对照未知。作者代码MIT，12月14日有提交；代码/数据版本需与论文版本对应。"
  ],
  [
    "2026-12-16",
    "Sage Evolve",
    "https://arxiv.org/abs/2612.24800",
    "（首发12月15日）把训练优化和动态能力观察放在双环里；评测题库独立于训练反馈演化，另以固定锚点、版本归档和数据门禁降低泄漏。作者报告35B MoE（3B active）在长上下文、指令遵循与编码等测试有提升。适合借鉴Agent技能/提示词迭代：冻结任务执行，另建不泄漏的滚动评测与回归记录。边界：当前以35B规模SFT为主；更大模型、更多领域和RL属于后续方向，不能据此声称普通Harness已能持续自我进化。实现Apache-2.0，最近可见提交12月10日，开放Issue #1要求核验评测记录。"
  ],
  [
    "2026-12-16",
    "AV-DuplexBench",
    "https://arxiv.org/abs/2612.11004",
    "（首发12月7日，v2于12月15日修订）用“助手正在说/静默、音频/视频线索、行为改变/保持”构成九项全双工任务，覆盖845段音视频。作者报告现有受测系统最高Overall Interaction Score为51.8，视频线索尤其难在助手说话时参与决策。适合给语音/视频Agent定义何时打断、继续、忽略噪声及何时保持动作的验收标准。边界：固定片段基准不等同长时间真实部署；交互分数也不代表答复内容正确。代码与数据说明Apache-2.0，12月15日更新README，暂未见开放Issue或GitHub Release。"
  ],
  [
    "2026-12-16",
    "Delta-Softmax Attention",
    "https://arxiv.org/abs/2612.20844",
    "（首发12月13日，v2于12月15日修订）让注意力页按信息写入/淘汰，目标是减少长上下文KV内存。作者在Qwen3.5-9B上报告以0.38%参数适配，并在固定内存测试中将262K状态压缩12倍。可作为Agent长期记忆的模型侧研究方向：保留重要事实、淘汰过期状态，避免只堆会话历史。边界：论文明确承认固定内存无法无损保存无限多个同时有效的独立事实；4K预训练的文档内部稀疏性不足，16K拥塞训练仍在进行。不是可直接安装的记忆插件。实现Apache-2.0，12月16日有提交；issue状态本次未核实。"
  ],
  [
    "2026-12-16",
    "JiT-World",
    "https://arxiv.org/abs/2612.22951",
    "（首发12月14日）让构建Agent维护显式3D物件框、NPC行为程序和视野外状态，再投影为2D框控制流式视频模型生成画面。作者展示物件离开视野后状态仍能持续。对游戏、仿真Agent有启发：让Agent维护可检查的世界状态，把视觉细节交给生成器。边界：视频训练资源有限，作者指出外观和细动作仍有瑕疵；不能直接推广为通用网页/桌面Agent模式。官方代码Apache-2.0，仓库仅1次提交、无开放Issue或Release，复现成熟度未知。"
  ],
  [
    "2026-12-16",
    "OpenClaw",
    "https://github.com/openclaw/openclaw",
    "（TypeScript，MIT）：跨渠道个人Agent运行时，适合研究会话、工具配置、技能发现与调度。12月16日有提交，稳定版v2026.12.12，最新v2026.12.15-beta.2是预发布。#223803报告桌面无坐标滚动反复遇到过期画面；#223795报告大型技能文件哈希拖慢状态查询和Cron启动。功能覆盖大，需关注最小权限与任务状态信号。"
  ],
  [
    "2026-12-16",
    "Serena",
    "https://github.com/oraios/serena",
    "（Python，主体GPL-3.0-or-later，SolidLSP子组件MIT）：MCP符号级代码检索、编辑与重构，可给全栈编码Agent补语义上下文。v2.1.0；12月15日提交。#2366报告编码异常前文件被截断；#2367报告CRLF重复转换。高风险编辑应先在隔离副本检查，且许可需按组件核对。"
  ],
  [
    "2026-12-16",
    "Claude Plugins Official",
    "https://github.com/anthropics/claude-plugins-official",
    "（Python榜，仓库Apache-2.0，插件自身许可另查）：官方Claude Code插件目录，涵盖技能、Hook、命令及MCP集成，可参考可复用能力分发。12月16日有提交；无GitHub Release。README说明第三方插件已转产品目录，此仓库只留Anthropic自有插件。#7378报告安全扫描恢复时重复执行已完成的验证步骤。"
  ],
  [
    "2026-12-16",
    "AiSOC",
    "https://github.com/beenuar/AiSOC",
    "（Python，AGPL-3.0）：自托管安全运营台，聚合告警、Agent调查并保留可回放决策账本，适合借鉴人工审批与审计。v24.4.0，12月16日有提交；演示需Docker资源，作者注明样例不是实际攻击事件。开放Issue #1518的自动态势报告注明“3个来源只有2个可读”，可参考其如实呈现证据缺口。Issue AGPL商业分发/托管影响需单独评估。"
  ],
  [
    "2026-12-16",
    "MarkItDown",
    "https://github.com/microsoft/markitdown",
    "（Python，MIT）：将PDF、Office等转成Markdown，适合作为文档Agent的输入层。v0.1.10，最近提交12月14日。README提醒它以当前进程权限访问文件和网络；#3044报告损坏文档可能看似成功转换但只返回原始字节。下游需核验页数、文本覆盖和错误状态。"
  ],
  [
    "2026-12-16",
    "Decepticon",
    "https://github.com/BitterSecurity/Decepticon",
    "（Python，Apache-2.0）：红队渗透测试Agent，可借鉴授权安全测试和MCP接入方式。v2.2.2，12月16日有提交；作者说明仍在移植Rust并建设桌面端，实际运行还需LLM与沙箱服务。近期开放Issue多为SARIF/MCP传输等功能请求，未据此推断无缺陷。只适用于系统所有者书面授权范围。"
  ],
  [
    "2026-12-16",
    "VoiceStudio",
    "https://github.com/debpalash/VoiceStudio",
    "（Python，AGPL-3.0）：本地语音转写、TTS、配音和声音设计，可接入内容制作Agent。v0.6.1，最近提交12月13日；项目宣称支持646种语言，覆盖未实测。#4827报告Windows AMD ROCm侧车引擎最终落到CPU；本地运行仍受模型大小、硬件和各声音资产许可影响。"
  ],
  [
    "2026-12-16",
    "Kronos",
    "https://github.com/shiyu-coder/Kronos",
    "（Python，代码MIT）：金融市场时序模型，可作为财经研究Agent的候选特征/预测器对照，不是交易策略。最近可见提交为4月13日；无GitHub Release。开放Issue #427报告key_padding_mask语义可能反向或无效，#422报告预测向近期价格均值收缩。权重、数据、收益与商用条款需另核。Issues"
  ],
  [
    "2026-12-16",
    "React Three Fiber",
    "https://github.com/pmndrs/react-three-fiber",
    "（TypeScript，MIT）：React中的Three.js渲染器，可用于Agent生成空间可视化或3D原型；不是Agent框架。最近可见提交12月3日，包版本9.8.2；#3915报告与React 19.3依赖范围冲突，集成前需配对版本。"
  ],
  [
    "2026-12-16",
    "Motion Canvas",
    "https://github.com/motion-canvas/motion-canvas",
    "（TypeScript，MIT）：用TypeScript场景脚本构建说明动画，可作为内容Agent的渲染后端候选。最新Release含3.18.0-alpha.0，主分支最近可见提交7月2日；#1244报告跨域视频会污染Canvas并阻止帧导出。它提供渲染框架，不提供模型或Agent编排。"
  ]
];
