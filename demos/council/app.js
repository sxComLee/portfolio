const input = document.querySelector("#caseInput");
const board = document.querySelector("#board");
const example = "领导让我负责项目，但关键数据和预算审批都在别人手里，结果却算我的。我怕问多了显得不配合。";

const setText = (id, text) => { document.querySelector(`#${id}`).textContent = text; };

function detectFlow(text) {
  if (/不想活|伤害自己|家暴|威胁.*伤害/.test(text)) return "安全优先";
  if (/复盘|上周|上次|失败|没有达到/.test(text)) return "复盘立规";
  if (/怎么说|拒绝|沟通|边界|让着/.test(text)) return "边界沟通";
  if (/选择|取舍|要不要|两个|犹豫|负责/.test(text)) return "决策议事";
  return "案情厘清";
}

function renderCase() {
  const text = input.value.trim();
  if (!text) { input.focus(); return; }
  const flow = detectFlow(text);
  document.querySelector('#choice').value='';
  document.querySelector('.choice').hidden=flow==='安全优先';
  setText('choiceNote','');
  board.classList.remove("hidden");
  setText("flowBadge", flow);

  if (flow === "安全优先") {
    setText("facts", "你提到了可能存在即时人身危险。这比分析关系或做决定更优先。");
    setText("boundary", "先保证你此刻的安全，不独自承担。\n");
    setText("unknown", "你现在是否处于即时危险？身边是否有可信任的人能陪你？");
    setText("next", "请优先联系当地紧急服务、危机支持或一位能立刻到场的可信任的人。这个原型不能提供危机干预。\n");
    document.querySelector("#council").innerHTML = "<div><strong>现在</strong>离开危险环境或让可信任的人陪伴。</div><div><strong>支持</strong>联系当地紧急服务或专业机构。</div><div><strong>不做</strong>不在这里继续普通议事，也不独自等待。</div>";
    return;
  }

  setText("facts", `你正在处理的是：${text}\n\n这是你的叙述；其中对他人动机的部分仍需和事实分开确认。`);
  const prompts={
    "边界沟通":["把请求和关系分开。只承诺自己有时间、有权限完成的事。","对方想要的具体结果是什么？你能接受的最晚时间和最大投入分别是什么？","试着写一句回复。我可以先做哪一部分？剩下的工作需要谁确认？"],
    "复盘立规":["先区分当时知道的事与后来才知道的事。","如果回到当时，哪一条信息会让你改变决定？","写下原来的预期、实际发生的事和一个最早能发现偏差的信号。"],
    "案情厘清":["先记录可观察到的行为，把对动机的猜想单独留下。","最让你为难的是哪次具体对话？如果只改变一件事，你希望哪一件不同？","写下事件时间、参与者和一句原话，再向对方确认你的理解。"]
  };
  if(prompts[flow]){
    ['boundary','unknown','next'].forEach((name,i)=>setText(name,prompts[flow][i]));
    document.querySelector("#council").innerHTML='<div><strong>执事</strong>你今天能找谁补全一个事实？</div><div><strong>军师</strong>你能接受的最小改变是什么？</div><div><strong>反方</strong>还有什么可能的解释？</div>';
    return;
  }
  setText("boundary", "先守住两件事：你对结果承担的范围，要与相应的权限和信息匹配；关系可以被照顾，但不靠牺牲必要边界维持。\n");
  setText("unknown", "哪些信息、权限、时间或承诺会改变你的选择？对方是否已经明确了优先级、责任人和处理期限？");
  setText("next", "先用一段中性的文字确认事实与下一步：我可以推进 A；为了对结果负责，还需要确认 B、C。请在 X 前明确优先级和责任边界。\n");
  document.querySelector("#council").innerHTML = `
    <div><strong>执事</strong>把“谁做什么、何时完成、谁拍板”写成一句可确认的信息。</div>
    <div><strong>军师</strong>把目标从“所有人满意”改为“结果、关系和边界三者的可承受取舍”。</div>
    <div><strong>反方</strong>先验证一次小动作是否能得到权限；若没有，再考虑升级，而不是一开始对抗。</div>`;
}

document.querySelector("#analyzeButton").addEventListener("click", renderCase);
document.querySelector("#exampleButton").addEventListener("click", () => { input.value = example; input.focus(); });
document.querySelector("#choice").addEventListener("change", (event) => {
  const notes = {
    A: "很好。先确认边界属于低风险、信息增益高的动作；确认后再决定是否接下后续责任。",
    B: "可以。把请求写成事实、需求和后续安排，避免把对方的人格或动机变成争论焦点。",
    C: "可以。把尝试限制在一个可逆范围，并提前约定复盘时间和判断信号。"
  };
  setText("choiceNote", notes[event.target.value] || "不急着选。补齐一条会改变选择的事实后，再回来比较。\n");
});
