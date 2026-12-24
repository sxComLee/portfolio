'use strict';

(function () {
  const G_ACCEL = 9.8;

  function esc(str) {
    return String(str)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');
  }

  function fmt(num, digits = 3) {
    if (!Number.isFinite(num)) return '无定义';
    const v = Math.abs(num) < 1e-9 ? 0 : num;
    return Number(v.toFixed(digits)).toString();
  }

  function deg2rad(d) {
    return (d * Math.PI) / 180;
  }

  function normDeg(d) {
    return ((d % 360) + 360) % 360;
  }

  function gcd(a, b) {
    let x = Math.abs(Math.round(a));
    let y = Math.abs(Math.round(b));
    while (y) {
      const t = x % y;
      x = y;
      y = t;
    }
    return x || 1;
  }

  function formatPiFraction(deg) {
    if (deg === 0) return '0';
    const sign = deg < 0 ? '−' : '';
    const abs = Math.abs(deg);
    if (abs % 15 !== 0) return fmt(deg2rad(deg), 3) + ' rad';
    const g = gcd(abs, 180);
    const num = abs / g;
    const den = 180 / g;
    if (den === 1) return sign + (num === 1 ? 'π' : num + 'π');
    return sign + (num === 1 ? 'π' : num + 'π') + '/' + den;
  }

  function parseSetList(raw) {
    const tokens = String(raw || '')
      .trim()
      .split(/[\s,，、;；]+/)
      .filter(Boolean);
    const out = [];
    const seen = new Set();
    for (const t of tokens) {
      if (!seen.has(t)) {
        seen.add(t);
        out.push(t);
      }
    }
    return out;
  }

  function formatSet(arr) {
    return arr.length ? '{ ' + arr.join(', ') + ' }' : '∅';
  }

  /* =========================================================================
   * 1. Contextual Segment Visual Boards (Synced with Center Reading Flow)
   * ========================================================================= */
  function renderVisual(container, visual, hooks) {
    const kind = visual.kind;

    if (kind === 'sets-objects') {
      const groups = [
        { label: '数', rule: '小于 6 的正整数', items: ['1', '2', '3', '4', '5'] },
        { label: '点', rule: '到角两边距离相等的点（角平分线）', items: ['P₁', 'P₂', 'P₃', '…'] },
        { label: '图形', rule: '有一个角是 90° 的三角形', items: ['Rt△₁', 'Rt△₂', 'Rt△₃'] },
        { label: '代数式', rule: '指定的四个整式', items: ['x²', '3x+2', '5y³−x', 'x²+y²'] },
        { label: '现实对象', rule: '太阳系八大行星', items: ['水星', '金星', '地球', '…'] }
      ];
      let activeIdx = 0;
      const draw = () => {
        const g = groups[activeIdx];
        container.innerHTML = `
          <div class="visual-grid">
            ${groups.map((item, i) => `
              <button type="button" class="visual-chip-card" data-idx="${i}" data-active="${i === activeIdx}">
                <div class="label">${esc(item.label)}</div>
                <div class="chip-row">${item.items.map(x => `<span class="chip">${esc(x)}</span>`).join('')}</div>
              </button>
            `).join('')}
          </div>
          <div class="mini-board" style="margin-top:10px">
            <div class="note-line"><strong>判定标准：</strong>${esc(g.rule)}</div>
            <div class="note-line">只要对象满足这一清晰标准，就确定属于该集合；不满足就不属于。</div>
          </div>
        `;
        container.querySelectorAll('[data-idx]').forEach(btn => {
          btn.addEventListener('click', () => {
            activeIdx = Number(btn.dataset.idx);
            draw();
          });
        });
      };
      draw();
      return;
    }

    if (kind === 'sets-membership') {
      const members = ['2', '4', '6', '8'];
      const candidates = ['2', '3', '4', '7', '8', '{2}'];
      let picked = '4';
      const draw = () => {
        const isIn = members.includes(picked);
        container.innerHTML = `
          <div class="mini-board">
            <div class="formula-banner">A = { 2, 4, 6, 8 }</div>
            <div>
              <div class="note-line" style="margin-bottom:6px">点选测试对象，判断它与 A 的归属关系：</div>
              <div class="mini-btn-row">
                ${candidates.map(c => `<button type="button" class="mini-btn" data-cand="${esc(c)}" aria-pressed="${c === picked}">${esc(c)}</button>`).join('')}
              </div>
            </div>
            <div class="formula-banner" style="color:${isIn ? 'var(--emerald)' : 'var(--danger)'}">
              ${esc(picked)} ${isIn ? '∈' : '∉'} A
            </div>
            <div class="note-line">
              ${picked === '{2}' ? '注意：{2} 是集合而非数字元素，与 A 之间应写成 {2} ⊆ A，而不是 {2} ∈ A。' : isIn ? `对象 ${esc(picked)} 在集合 A 的成员名单内，因此记作 ${esc(picked)} ∈ A。` : `对象 ${esc(picked)} 不在成员名单内，因此记作 ${esc(picked)} ∉ A。`}
            </div>
            <div class="note-line" style="border-top:1px dashed var(--line);padding-top:8px">
              <strong>互异性自动去重：</strong>输入 { 1, 2, 2, 3, 1 } → 集合只计 3 个元素 { 1, 2, 3 }。
            </div>
          </div>
        `;
        container.querySelectorAll('[data-cand]').forEach(btn => {
          btn.addEventListener('click', () => {
            picked = btn.dataset.cand;
            draw();
          });
        });
      };
      draw();
      return;
    }

    if (kind === 'sets-notation') {
      const presets = [
        { name: '区间自然数', rep: 'x ∈ N', cond: '2 < x < 8', roster: '{ 3, 4, 5, 6, 7 }', note: '先看代表元素 x ∈ N，再筛选大于 2 且小于 8 的整数。' },
        { name: '平方不等式', rep: 'x ∈ Z', cond: 'x² ≤ 4', roster: '{ −2, −1, 0, 1, 2 }', note: '整数范围中平方不超过 4 的数共有 5 个，别漏掉负整数和 0。' },
        { name: '偶数通式', rep: 'x', cond: 'x = 2k, k ∈ {1,2,3,4}', roster: '{ 2, 4, 6, 8 }', note: '用参数 k 生成全部元素，这是高阶数学最常见的描述法模板。' },
        { name: '点集表示', rep: '(x, y)', cond: 'x + y = 3, x,y ∈ N*', roster: '{ (1,2), (2,1) }', note: '竖线左侧是坐标点 (x, y)，因此每个元素都是一个有序数对。' }
      ];
      let idx = 0;
      const draw = () => {
        const p = presets[idx];
        container.innerHTML = `
          <div class="mini-board">
            <div class="mini-btn-row">
              ${presets.map((item, i) => `<button type="button" class="mini-btn" data-pre="${i}" aria-pressed="${i === idx}">${esc(item.name)}</button>`).join('')}
            </div>
            <div class="formula-banner">
              { <span style="color:var(--accent)">${esc(p.rep)}</span> <span style="opacity:.45">|</span> <span style="color:var(--blue)">${esc(p.cond)}</span> }
            </div>
            <div class="lab-metrics">
              <div class="metric-card accent"><span>竖线左侧 · 代表元素</span><strong>${esc(p.rep)}</strong></div>
              <div class="metric-card blue"><span>竖线右侧 · 公共条件</span><strong>${esc(p.cond)}</strong></div>
            </div>
            <div class="metric-card emerald"><span>等价列举法结果</span><strong>${esc(p.roster)}</strong></div>
            <div class="note-line">${esc(p.note)}</div>
          </div>
        `;
        container.querySelectorAll('[data-pre]').forEach(btn => {
          btn.addEventListener('click', () => {
            idx = Number(btn.dataset.pre);
            draw();
          });
        });
      };
      draw();
      return;
    }

    if (kind === 'sets-numbers') {
      const samples = [
        { text: '5', level: 0, desc: '非负整数：同时属于 N、Z、Q、R。' },
        { text: '0', level: 0, desc: '现行标准将 0 归入自然数集 N，故 0 ∈ N ⊂ Z ⊂ Q ⊂ R。' },
        { text: '−7', level: 1, desc: '负整数：不属于 N，但属于 Z、Q、R。' },
        { text: '3/4', level: 2, desc: '既约分数（有限小数 0.75）：属于 Q、R，不属于 Z。' },
        { text: '0.333…', level: 2, desc: '无限循环小数可化为 1/3：属于有理数集 Q。' },
        { text: '√2', level: 3, desc: '无限不循环小数：属于实数集 R，但 ∉ Q。' },
        { text: 'π', level: 3, desc: '经典无理数（圆周率）：属于 R − Q。' }
      ];
      let idx = 0;
      const rings = [
        { code: 'R', name: '实数集', level: 3 },
        { code: 'Q', name: '有理数集', level: 2 },
        { code: 'Z', name: '整数集', level: 1 },
        { code: 'N', name: '自然数集', level: 0 }
      ];
      const draw = () => {
        const s = samples[idx];
        container.innerHTML = `
          <div class="mini-board">
            <div class="mini-btn-row">
              ${samples.map((item, i) => `<button type="button" class="mini-btn" data-num="${i}" aria-pressed="${i === idx}">${esc(item.text)}</button>`).join('')}
            </div>
            <svg viewBox="0 0 360 170" role="img" aria-label="数集嵌套图 N ⊂ Z ⊂ Q ⊂ R">
              ${rings.map((r, ri) => {
                const hit = s.level <= r.level;
                const rx = 165 - ri * 34;
                const ry = 74 - ri * 14;
                const cx = 180 - ri * 18;
                const fill = hit ? (s.level === r.level ? 'rgba(157, 63, 20, 0.24)' : 'rgba(41, 92, 138, 0.12)') : 'rgba(128,128,128,0.06)';
                const stroke = hit ? (s.level === r.level ? 'var(--accent)' : 'var(--blue)') : 'var(--line-strong)';
                return `
                  <ellipse cx="${cx}" cy="86" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${s.level === r.level ? 2.4 : 1.3}"></ellipse>
                  <text x="${cx + rx - 24}" y="90" font-size="13" font-weight="700" fill="${hit ? 'var(--ink)' : 'var(--muted)'}">${r.code}</text>
                `;
              }).join('')}
              <circle cx="${126 + s.level * 52}" cy="86" r="16" fill="var(--accent)"></circle>
              <text x="${126 + s.level * 52}" y="90" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">${esc(s.text)}</text>
            </svg>
            <div class="note-line"><strong>${esc(s.text)}：</strong>${esc(s.desc)}</div>
          </div>
        `;
        container.querySelectorAll('[data-num]').forEach(btn => {
          btn.addEventListener('click', () => {
            idx = Number(btn.dataset.num);
            draw();
          });
        });
      };
      draw();
      return;
    }

    if (kind === 'sets-relations' || kind === 'sets-summary') {
      container.innerHTML = `
        <div class="mini-board">
          <div class="lab-metrics">
            <div class="metric-card accent"><span>交集 A ∩ B</span><strong>两集共有元素</strong></div>
            <div class="metric-card blue"><span>并集 A ∪ B</span><strong>至少属其一</strong></div>
            <div class="metric-card emerald"><span>差集 A − B</span><strong>仅属 A 不属 B</strong></div>
            <div class="metric-card"><span>补集 ∁_U A</span><strong>全集 U 中剔除 A</strong></div>
          </div>
          <div class="formula-banner" style="font-size:14.5px">|A ∪ B| = |A| + |B| − |A ∩ B|</div>
          <div class="note-line">在下方「动态文氏图实验室」中切换真子集、互斥与补集，观察圆的位置如何自动重构。</div>
        </div>
      `;
      return;
    }

    if (kind === 'trig-rotation') {
      const demos = [
        { deg: 30, label: '+30°（标准锐角）', note: '逆时针旋转 30°，落于第一象限。' },
        { deg: -330, label: '−330°（顺时针一圈差 30°）', note: '−330° + 360° = 30°，终边与 30° 完全重合。' },
        { deg: 390, label: '+390°（转满一圈再多 30°）', note: '390° − 360° = 30°，同终边角三角函数值完全一致。' }
      ];
      let idx = 0;
      const draw = () => {
        const d = demos[idx];
        container.innerHTML = `
          <div class="mini-board">
            <div class="mini-btn-row">
              ${demos.map((item, i) => `<button type="button" class="mini-btn" data-rot="${i}" aria-pressed="${i === idx}">${esc(item.label)}</button>`).join('')}
            </div>
            <div class="formula-banner">${d.deg}° = 30° + (${(d.deg - 30) / 360}) × 360°</div>
            <div class="note-line">${esc(d.note)}</div>
          </div>
        `;
        container.querySelectorAll('[data-rot]').forEach(btn => {
          btn.addEventListener('click', () => {
            idx = Number(btn.dataset.rot);
            draw();
            if (hooks && hooks.onSetTrigAngle) hooks.onSetTrigAngle(demos[idx].deg);
          });
        });
      };
      draw();
      return;
    }

    if (kind === 'trig-radian') {
      const angles = [
        { deg: 0, rad: '0', cos: '1', sin: '0' },
        { deg: 30, rad: 'π/6', cos: '√3/2', sin: '1/2' },
        { deg: 45, rad: 'π/4', cos: '√2/2', sin: '√2/2' },
        { deg: 60, rad: 'π/3', cos: '1/2', sin: '√3/2' },
        { deg: 90, rad: 'π/2', cos: '0', sin: '1' },
        { deg: 120, rad: '2π/3', cos: '−1/2', sin: '√3/2' },
        { deg: 135, rad: '3π/4', cos: '−√2/2', sin: '√2/2' },
        { deg: 150, rad: '5π/6', cos: '−√3/2', sin: '1/2' },
        { deg: 180, rad: 'π', cos: '−1', sin: '0' }
      ];
      let idx = 1;
      const draw = () => {
        const a = angles[idx];
        container.innerHTML = `
          <div class="mini-board">
            <div class="mini-btn-row">
              ${angles.map((item, i) => `<button type="button" class="mini-btn" data-ang="${i}" aria-pressed="${i === idx}">${item.deg}°</button>`).join('')}
            </div>
            <div class="lab-metrics three">
              <div class="metric-card accent"><span>弧度制</span><strong>${a.rad}</strong></div>
              <div class="metric-card blue"><span>cos θ = x</span><strong>${a.cos}</strong></div>
              <div class="metric-card emerald"><span>sin θ = y</span><strong>${a.sin}</strong></div>
            </div>
            <div class="note-line">点选上方特殊角时，下方单位圆终边会自动同步转到对应角度。</div>
          </div>
        `;
        container.querySelectorAll('[data-ang]').forEach(btn => {
          btn.addEventListener('click', () => {
            idx = Number(btn.dataset.ang);
            draw();
            if (hooks && hooks.onSetTrigAngle) hooks.onSetTrigAngle(angles[idx].deg);
          });
        });
      };
      draw();
      return;
    }

    if (kind === 'trig-signs') {
      container.innerHTML = `
        <div class="mini-board">
          <div class="lab-metrics">
            <div class="metric-card emerald"><span>第二象限 (x&lt;0, y&gt;0)</span><strong>sin + · cos − · tan −</strong></div>
            <div class="metric-card accent"><span>第一象限 (x&gt;0, y&gt;0)</span><strong>sin + · cos + · tan +</strong></div>
            <div class="metric-card blue"><span>第三象限 (x&lt;0, y&lt;0)</span><strong>sin − · cos − · tan +</strong></div>
            <div class="metric-card"><span>第四象限 (x&gt;0, y&lt;0)</span><strong>sin − · cos + · tan −</strong></div>
          </div>
          <div class="note-line">口诀「一全正、二正弦、三正切、四余弦」完全由点 P(cos θ, sin θ) 所在象限的正负号决定。</div>
        </div>
      `;
      return;
    }

    if (kind === 'trig-symmetry') {
      const syms = [
        { key: 'neg', label: '−α', axis: '关于 x 轴对称', rule: 'sin(−α) = −sin α,  cos(−α) = cos α' },
        { key: 'pi-minus', label: 'π − α', axis: '关于 y 轴对称', rule: 'sin(π−α) = sin α,  cos(π−α) = −cos α' },
        { key: 'pi-plus', label: 'π + α', axis: '关于原点对称', rule: 'sin(π+α) = −sin α,  cos(π+α) = −cos α' },
        { key: 'half-pi', label: 'π/2 − α', axis: '关于 y = x 对称', rule: 'sin(π/2−α) = cos α,  cos(π/2−α) = sin α' }
      ];
      let idx = 1;
      const draw = () => {
        const s = syms[idx];
        container.innerHTML = `
          <div class="mini-board">
            <div class="mini-btn-row">
              ${syms.map((item, i) => `<button type="button" class="mini-btn" data-sym="${i}" aria-pressed="${i === idx}">${esc(item.label)}</button>`).join('')}
            </div>
            <div class="formula-banner" style="font-size:14px">${esc(s.rule)}</div>
            <div class="note-line"><strong>几何本质：</strong>${esc(s.axis)}。点击按钮已同步在下方单位圆中开启虚线对称终边！</div>
          </div>
        `;
        container.querySelectorAll('[data-sym]').forEach(btn => {
          btn.addEventListener('click', () => {
            idx = Number(btn.dataset.sym);
            draw();
            if (hooks && hooks.onSetTrigSym) hooks.onSetTrigSym(syms[idx].key);
          });
        });
      };
      draw();
      return;
    }

    if (kind === 'calc-steps') {
      container.innerHTML = `
        <div class="mini-board">
          <div class="lab-metrics">
            <div class="metric-card accent"><span>01 分割</span><strong>切为 n 份，Δx = (b−a)/n</strong></div>
            <div class="metric-card blue"><span>02 近似</span><strong>窄条 ≈ 矩形 f(ξᵢ)·Δx</strong></div>
            <div class="metric-card emerald"><span>03 求和</span><strong>黎曼和 Sₙ = ∑ f(ξᵢ)Δx</strong></div>
            <div class="metric-card"><span>04 取极限</span><strong>n → ∞ 时逼近精确面积</strong></div>
          </div>
        </div>
      `;
      return;
    }

    if (kind === 'calc-sampling') {
      container.innerHTML = `
        <div class="mini-board">
          <div class="lab-metrics three">
            <div class="metric-card accent"><span>左端点 Lₙ</span><strong>递增函数必偏小</strong></div>
            <div class="metric-card emerald"><span>中点法 Mₙ</span><strong>两端误差近似抵消</strong></div>
            <div class="metric-card blue"><span>右端点 Rₙ</span><strong>递增函数必偏大</strong></div>
          </div>
          <div class="note-line">在下方实验室把 n 调小至 4，依次切换「左端点 / 中点 / 右端点」，肉眼即可看出中点法为何最接近精确积分。</div>
        </div>
      `;
      return;
    }

    if (kind === 'calc-order') {
      container.innerHTML = `
        <div class="mini-board">
          <div class="lab-metrics">
            <div class="metric-card accent"><span>左 / 右端点法</span><strong>误差 ∝ 1 / n</strong></div>
            <div class="metric-card emerald"><span>中点 / 梯形法</span><strong>误差 ∝ 1 / n²</strong></div>
          </div>
          <div class="note-line">当分割数 n 翻倍时，左右端点误差减半，而中点法误差骤降为原来的 1/4。</div>
        </div>
      `;
      return;
    }

    if (kind === 'calc-ftc') {
      container.innerHTML = `
        <div class="mini-board">
          <div class="formula-banner" style="font-size:15px">lim ∑ f(ξᵢ)Δx  =  ∫ₐᵇ f(x) dx  =  F(b) − F(a)</div>
          <div class="lab-metrics">
            <div class="metric-card blue"><span>例：f(x) = x²</span><strong>原函数 F(x) = x³ / 3</strong></div>
            <div class="metric-card emerald"><span>[0, 2] 精确值</span><strong>8/3 − 0 ≈ 2.6667</strong></div>
          </div>
        </div>
      `;
      return;
    }

    if (kind === 'phys-axes') {
      container.innerHTML = `
        <div class="mini-board">
          <div class="lab-metrics">
            <div class="metric-card accent"><span>沿斜面 x 轴</span><strong>G₁ = mg sin θ，f 沿轴</strong></div>
            <div class="metric-card blue"><span>垂直斜面 y 轴</span><strong>N = G₂ = mg cos θ</strong></div>
          </div>
          <div class="note-line">把坐标系顺着斜面倾斜 θ 后，只有重力 G 需要分解，其余所有力都天然对齐坐标轴。</div>
        </div>
      `;
      return;
    }

    if (kind === 'phys-threshold') {
      container.innerHTML = `
        <div class="mini-board">
          <div class="lab-metrics">
            <div class="metric-card emerald"><span>tan θ ≤ μ（静止）</span><strong>a = 0，f_静 = mg sin θ</strong></div>
            <div class="metric-card accent"><span>tan θ &gt; μ（下滑）</span><strong>a = g(sin θ − μ cos θ)</strong></div>
          </div>
          <div class="note-line">临界倾角 θ_c = arctan(μ) 只取决于接触面粗糙程度 μ，与物块轻重无关。</div>
        </div>
      `;
      return;
    }

    if (kind === 'phys-bridge') {
      container.innerHTML = `
        <div class="mini-board">
          <div class="formula-banner" style="font-size:14.5px">受力分析 → F_合 → a = F_合 / m → v(t), s(t)</div>
          <div class="note-line">牛顿第二定律像一座桥梁：左边是受力矢量，右边是运动图像；加速度 a 是连接两端的唯一枢纽。</div>
        </div>
      `;
      return;
    }

    if (kind === 'phys-graph-guide') {
      container.innerHTML = `
        <div class="mini-board">
          <div class="lab-metrics three">
            <div class="metric-card blue"><span>s-t 图像斜率</span><strong>瞬时速度 v</strong></div>
            <div class="metric-card accent"><span>v-t 图像斜率</span><strong>加速度 a</strong></div>
            <div class="metric-card emerald"><span>v-t 图像面积</span><strong>位移 s = ∫ v dt</strong></div>
          </div>
          <div class="note-line">点击下方实验室「开始滑行」，观察两个同步图像如何实时描绘直线与抛物线。</div>
        </div>
      `;
      return;
    }
  }

  /* =========================================================================
   * 2. Lab 1 — Dynamic Adaptive Venn & Set Operations Lab
   * ========================================================================= */
  function mountSetsLab(container, state) {
    if (!state.init) {
      state.init = true;
      state.uText = '1, 2, 3, 4, 5, 6, 7, 8';
      state.aText = '1, 2, 3, 4';
      state.bText = '3, 4, 5, 6';
      state.op = 'inter';
    }

    const presets = [
      { label: '一般相交', u: '1, 2, 3, 4, 5, 6, 7, 8', a: '1, 2, 3, 4', b: '3, 4, 5, 6' },
      { label: '真子集 A ⊂ B', u: '1, 2, 3, 4, 5, 6', a: '2, 4', b: '1, 2, 3, 4, 5' },
      { label: '互斥无交', u: '1, 2, 3, 4, 5, 6, 7', a: '1, 2, 3', b: '5, 6, 7' },
      { label: '相等 A = B', u: '1, 2, 3, 4, 5', a: '2, 3, 4', b: '4, 2, 3' },
      { label: '含空集 A = ∅', u: '1, 2, 3, 4', a: '', b: '2, 3' }
    ];

    const ops = [
      { id: 'inter', label: '交集 A ∩ B' },
      { id: 'union', label: '并集 A ∪ B' },
      { id: 'diff', label: '差集 A − B' },
      { id: 'compA', label: '补集 ∁_U A' },
      { id: 'sym', label: '对称差 A △ B' }
    ];

    function chipSummary(arr, maxLen = 11) {
      if (!arr.length) return '∅';
      const joined = arr.join(', ');
      if (joined.length <= maxLen) return joined;
      return arr.slice(0, 2).join(', ') + ' … (' + arr.length + ')';
    }

    function compute() {
      const a = parseSetList(state.aText);
      const b = parseSetList(state.bText);
      const uRaw = parseSetList(state.uText);
      const u = parseSetList([...uRaw, ...a, ...b].join(','));

      const onlyA = a.filter(x => !b.includes(x));
      const both = a.filter(x => b.includes(x));
      const onlyB = b.filter(x => !a.includes(x));
      const union = [...a, ...onlyB];
      const outside = u.filter(x => !union.includes(x));

      let relation = '一般相交';
      let geom = 'overlap';
      if (a.length === 0 && b.length === 0) {
        relation = 'A = B = ∅';
        geom = 'equal';
      } else if (onlyA.length === 0 && onlyB.length === 0) {
        relation = '集合相等 A = B';
        geom = 'equal';
      } else if (a.length === 0 || (onlyA.length === 0 && onlyB.length > 0)) {
        relation = '真子集 A ⊂ B';
        geom = 'a-in-b';
      } else if (b.length === 0 || (onlyB.length === 0 && onlyA.length > 0)) {
        relation = '真子集 B ⊂ A';
        geom = 'b-in-a';
      } else if (both.length === 0) {
        relation = '互不相交 A ∩ B = ∅';
        geom = 'disjoint';
      }

      const opMap = {
        inter: { name: 'A ∩ B', items: both, lit: { onlyA: false, both: true, onlyB: false, out: false } },
        union: { name: 'A ∪ B', items: union, lit: { onlyA: true, both: true, onlyB: true, out: false } },
        diff: { name: 'A − B', items: onlyA, lit: { onlyA: true, both: false, onlyB: false, out: false } },
        compA: { name: '∁_U A', items: [...onlyB, ...outside], lit: { onlyA: false, both: false, onlyB: true, out: true } },
        sym: { name: 'A △ B', items: [...onlyA, ...onlyB], lit: { onlyA: true, both: false, onlyB: true, out: false } }
      };

      return { a, b, u, onlyA, both, onlyB, union, outside, relation, geom, current: opMap[state.op] || opMap.inter };
    }

    function buildVennSvg(data) {
      const litFill = 'rgba(41, 92, 138, 0.30)';
      const baseFill = 'rgba(157, 63, 20, 0.06)';
      const outFill = data.current.lit.out ? 'rgba(41, 92, 138, 0.16)' : 'rgba(128, 110, 90, 0.05)';
      const strokeA = 'var(--accent)';
      const strokeB = 'var(--blue)';
      const lit = data.current.lit;

      let inner = '';
      if (data.geom === 'disjoint') {
        inner = `
          <circle cx="122" cy="112" r="56" fill="${lit.onlyA ? litFill : baseFill}" stroke="${strokeA}" stroke-width="2"></circle>
          <circle cx="278" cy="112" r="56" fill="${lit.onlyB ? litFill : baseFill}" stroke="${strokeB}" stroke-width="2"></circle>
          <text x="122" y="76" text-anchor="middle" font-size="13" font-weight="700" fill="${strokeA}">A</text>
          <text x="278" y="76" text-anchor="middle" font-size="13" font-weight="700" fill="${strokeB}">B</text>
          <text x="122" y="118" text-anchor="middle" font-size="12.5" font-weight="600" fill="var(--ink)">${esc(chipSummary(data.onlyA))}</text>
          <text x="278" y="118" text-anchor="middle" font-size="12.5" font-weight="600" fill="var(--ink)">${esc(chipSummary(data.onlyB))}</text>
          <text x="200" y="115" text-anchor="middle" font-size="11.5" fill="var(--muted)">A ∩ B = ∅</text>
        `;
      } else if (data.geom === 'a-in-b') {
        inner = `
          <circle cx="200" cy="112" r="76" fill="${lit.onlyB ? litFill : baseFill}" stroke="${strokeB}" stroke-width="2"></circle>
          <circle cx="184" cy="116" r="40" fill="${lit.both ? litFill : 'var(--surface-strong)'}" stroke="${strokeA}" stroke-width="2"></circle>
          <text x="242" y="74" text-anchor="middle" font-size="13" font-weight="700" fill="${strokeB}">B</text>
          <text x="184" y="96" text-anchor="middle" font-size="13" font-weight="700" fill="${strokeA}">A</text>
          <text x="184" y="122" text-anchor="middle" font-size="12" font-weight="600" fill="var(--ink)">${esc(chipSummary(data.both, 9))}</text>
          <text x="248" y="122" text-anchor="middle" font-size="12" font-weight="600" fill="var(--ink)">${esc(chipSummary(data.onlyB, 9))}</text>
        `;
      } else if (data.geom === 'b-in-a') {
        inner = `
          <circle cx="200" cy="112" r="76" fill="${lit.onlyA ? litFill : baseFill}" stroke="${strokeA}" stroke-width="2"></circle>
          <circle cx="216" cy="116" r="40" fill="${lit.both ? litFill : 'var(--surface-strong)'}" stroke="${strokeB}" stroke-width="2"></circle>
          <text x="158" y="74" text-anchor="middle" font-size="13" font-weight="700" fill="${strokeA}">A</text>
          <text x="216" y="96" text-anchor="middle" font-size="13" font-weight="700" fill="${strokeB}">B</text>
          <text x="216" y="122" text-anchor="middle" font-size="12" font-weight="600" fill="var(--ink)">${esc(chipSummary(data.both, 9))}</text>
          <text x="152" y="122" text-anchor="middle" font-size="12" font-weight="600" fill="var(--ink)">${esc(chipSummary(data.onlyA, 9))}</text>
        `;
      } else if (data.geom === 'equal') {
        inner = `
          <circle cx="200" cy="112" r="66" fill="${lit.both ? litFill : baseFill}" stroke="${strokeA}" stroke-width="2.4"></circle>
          <circle cx="200" cy="112" r="60" fill="none" stroke="${strokeB}" stroke-width="1.6" stroke-dasharray="5 4"></circle>
          <text x="200" y="88" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">A = B</text>
          <text x="200" y="118" text-anchor="middle" font-size="13" font-weight="600" fill="var(--ink)">${esc(chipSummary(data.both, 18))}</text>
        `;
      } else {
        // General overlap: two circles r=68 centered at (156, 112) and (244, 112), intersection at x=200, y=112±51.846
        const pOnlyA = 'M 200 60.15 A 68 68 0 1 0 200 163.85 A 68 68 0 0 1 200 60.15 Z';
        const pBoth = 'M 200 60.15 A 68 68 0 0 0 200 163.85 A 68 68 0 0 0 200 60.15 Z';
        const pOnlyB = 'M 200 60.15 A 68 68 0 1 1 200 163.85 A 68 68 0 0 0 200 60.15 Z';
        inner = `
          <path d="${pOnlyA}" fill="${lit.onlyA ? litFill : baseFill}" stroke="${strokeA}" stroke-width="1.9"></path>
          <path d="${pBoth}" fill="${lit.both ? litFill : baseFill}" stroke="var(--line-strong)" stroke-width="1.4"></path>
          <path d="${pOnlyB}" fill="${lit.onlyB ? litFill : baseFill}" stroke="${strokeB}" stroke-width="1.9"></path>
          <text x="116" y="76" text-anchor="middle" font-size="13" font-weight="700" fill="${strokeA}">A</text>
          <text x="284" y="76" text-anchor="middle" font-size="13" font-weight="700" fill="${strokeB}">B</text>
          <text x="128" y="117" text-anchor="middle" font-size="12" font-weight="600" fill="var(--ink)">${esc(chipSummary(data.onlyA, 10))}</text>
          <text x="200" y="117" text-anchor="middle" font-size="12" font-weight="700" fill="var(--ink)">${esc(chipSummary(data.both, 8))}</text>
          <text x="272" y="117" text-anchor="middle" font-size="12" font-weight="600" fill="var(--ink)">${esc(chipSummary(data.onlyB, 10))}</text>
        `;
      }

      return `
        <svg viewBox="0 0 400 218" role="img" aria-label="自适应文氏图">
          <rect x="10" y="10" width="380" height="198" rx="16" fill="${outFill}" stroke="var(--line-strong)" stroke-width="1.4"></rect>
          <text x="24" y="31" font-size="12" font-weight="700" fill="var(--muted)">全集 U</text>
          <text x="376" y="31" text-anchor="end" font-size="11.5" font-weight="600" fill="var(--accent)">${esc(data.relation)}</text>
          ${inner}
          <text x="24" y="196" font-size="11.5" fill="var(--muted)">外部 U − (A ∪ B)：${esc(chipSummary(data.outside, 26))}</text>
        </svg>
      `;
    }

    function render() {
      const data = compute();
      const lit = data.current.lit;
      container.innerHTML = `
        <div class="lab-shell">
          <div class="lab-controls">
            <div class="mini-btn-row">
              ${presets.map((p, i) => `<button type="button" class="mini-btn" data-set-pre="${i}">${esc(p.label)}</button>`).join('')}
              <button type="button" class="mini-btn" data-set-swap>⇄ 交换 A/B</button>
            </div>
            <div class="lab-input-grid">
              <label class="lab-input-field"><span>集合 A</span><input type="text" data-set-input="aText" value="${esc(state.aText)}" maxlength="80" placeholder="留空表示空集 ∅" /></label>
              <label class="lab-input-field"><span>集合 B</span><input type="text" data-set-input="bText" value="${esc(state.bText)}" maxlength="80" placeholder="留空表示空集 ∅" /></label>
              <label class="lab-input-field full"><span>全集 U（自动并入 A ∪ B）</span><input type="text" data-set-input="uText" value="${esc(state.uText)}" maxlength="100" /></label>
            </div>
            <div class="mini-btn-row">
              ${ops.map(o => `<button type="button" class="mini-btn blue-active" data-set-op="${o.id}" aria-pressed="${o.id === state.op}">${esc(o.label)}</button>`).join('')}
            </div>
          </div>

          <div class="lab-svg-frame">${buildVennSvg(data)}</div>

          <div class="lab-metrics">
            <div class="metric-card blue"><span>当前运算 ${esc(data.current.name)}</span><strong>${esc(formatSet(data.current.items))}</strong></div>
            <div class="metric-card accent"><span>容斥校验 |A∪B| = |A|+|B|−|A∩B|</span><strong>${data.union.length} = ${data.a.length} + ${data.b.length} − ${data.both.length}</strong></div>
          </div>

          <div class="region-inspector" aria-label="四个区域完整元素清单">
            <div class="region-pill ${lit.onlyA ? 'lit' : ''}"><strong>仅属 A (A − B)</strong><span>${esc(formatSet(data.onlyA))}</span></div>
            <div class="region-pill ${lit.both ? 'lit' : ''}"><strong>交集 (A ∩ B)</strong><span>${esc(formatSet(data.both))}</span></div>
            <div class="region-pill ${lit.onlyB ? 'lit' : ''}"><strong>仅属 B (B − A)</strong><span>${esc(formatSet(data.onlyB))}</span></div>
            <div class="region-pill ${lit.out ? 'lit' : ''}"><strong>外部 U − (A ∪ B)</strong><span>${esc(formatSet(data.outside))}</span></div>
          </div>
        </div>
      `;

      container.querySelectorAll('[data-set-pre]').forEach(btn => {
        btn.addEventListener('click', () => {
          const p = presets[Number(btn.dataset.setPre)];
          state.uText = p.u;
          state.aText = p.a;
          state.bText = p.b;
          render();
        });
      });

      container.querySelector('[data-set-swap]')?.addEventListener('click', () => {
        const tmp = state.aText;
        state.aText = state.bText;
        state.bText = tmp;
        render();
      });

      container.querySelectorAll('[data-set-op]').forEach(btn => {
        btn.addEventListener('click', () => {
          state.op = btn.dataset.setOp;
          render();
        });
      });

      container.querySelectorAll('[data-set-input]').forEach(input => {
        input.addEventListener('input', () => {
          const key = input.dataset.setInput;
          const pos = input.selectionStart;
          state[key] = input.value;
          render();
          const nextInput = container.querySelector(`[data-set-input="${key}"]`);
          if (nextInput) {
            nextInput.focus();
            if (typeof pos === 'number') nextInput.setSelectionRange(pos, pos);
          }
        });
      });
    }

    render();
    return () => {};
  }

  /* =========================================================================
   * 3. Lab 2 — Interactive Draggable Unit Circle & Trig Projections Lab
   * ========================================================================= */
  function mountTrigLab(container, state) {
    if (!state.init) {
      state.init = true;
      state.angle = 35;
      state.sym = 'none';
      state.snap = true;
    }

    const symModes = [
      { id: 'none', label: '无对比' },
      { id: 'neg', label: '−α' },
      { id: 'pi-minus', label: 'π−α' },
      { id: 'pi-plus', label: 'π+α' },
      { id: 'half-pi', label: 'π/2−α' }
    ];

    const specials = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330, 360];

    function symAngle(deg, mode) {
      if (mode === 'neg') return -deg;
      if (mode === 'pi-minus') return 180 - deg;
      if (mode === 'pi-plus') return 180 + deg;
      if (mode === 'half-pi') return 90 - deg;
      return null;
    }

    function quadrantInfo(deg) {
      const n = normDeg(deg);
      if (n === 0 || n === 180) return { label: 'x 轴上', q: 0, ref: 0 };
      if (n === 90 || n === 270) return { label: 'y 轴上', q: 0, ref: 90 };
      if (n < 90) return { label: '第一象限', q: 1, ref: n };
      if (n < 180) return { label: '第二象限', q: 2, ref: 180 - n };
      if (n < 270) return { label: '第三象限', q: 3, ref: n - 180 };
      return { label: '第四象限', q: 4, ref: 360 - n };
    }

    function spiralArcPath(cx, cy, deg) {
      if (deg === 0) return '';
      const steps = Math.max(16, Math.min(120, Math.round(Math.abs(deg) / 6)));
      const pts = [];
      for (let i = 0; i <= steps; i++) {
        const a = (deg * i) / steps;
        const r = 18 + (Math.abs(a) / 720) * 26;
        const rad = deg2rad(a);
        pts.push(`${(cx + r * Math.cos(rad)).toFixed(1)} ${(cy - r * Math.sin(rad)).toFixed(1)}`);
      }
      return 'M ' + pts.join(' L ');
    }

    const cx = 148;
    const cy = 136;
    const R = 92;
    let dragging = false;

    function updateFromPointer(svg, clientX, clientY) {
      const rect = svg.getBoundingClientRect();
      const sx = ((clientX - rect.left) / rect.width) * 360;
      const sy = ((clientY - rect.top) / rect.height) * 272;
      let rawDeg = Math.round((Math.atan2(cy - sy, sx - cx) * 180) / Math.PI);
      if (rawDeg < 0) rawDeg += 360;
      const turns = Math.floor(state.angle / 360);
      let next = turns * 360 + rawDeg;
      if (next > 720) next -= 360;
      if (next < -360) next += 360;
      if (state.snap) {
        const mod = normDeg(next);
        for (const sp of specials) {
          if (Math.abs(mod - sp) <= 4) {
            next = next - mod + sp;
            break;
          }
        }
      }
      state.angle = Math.max(-360, Math.min(720, next));
      render();
    }

    function render() {
      const rad = deg2rad(state.angle);
      const cosV = Math.cos(rad);
      const sinV = Math.sin(rad);
      const tanDef = Math.abs(cosV) > 1e-6;
      const tanV = tanDef ? sinV / cosV : Number.NaN;
      const px = cx + R * cosV;
      const py = cy - R * sinV;
      const tanX = cx + R;
      const tanY = tanDef ? cy - R * Math.max(-1.25, Math.min(1.25, tanV)) : cy;
      const qInfo = quadrantInfo(state.angle);

      const sDeg = symAngle(state.angle, state.sym);
      let symSvg = '';
      let symNote = '';
      if (sDeg !== null) {
        const sRad = deg2rad(sDeg);
        const sx = cx + R * Math.cos(sRad);
        const sy = cy - R * Math.sin(sRad);
        symSvg = `
          <line x1="${cx}" y1="${cy}" x2="${sx.toFixed(1)}" y2="${sy.toFixed(1)}" stroke="var(--amber)" stroke-width="2" stroke-dasharray="5 4"></line>
          <circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="5" fill="var(--amber)"></circle>
          <text x="${(sx + 8).toFixed(1)}" y="${(sy - 6).toFixed(1)}" font-size="11" font-weight="700" fill="var(--amber)">P′</text>
        `;
        symNote = `对称角 ${sDeg}°：sin = ${fmt(Math.sin(sRad), 3)}，cos = ${fmt(Math.cos(sRad), 3)}`;
      }

      container.innerHTML = `
        <div class="lab-shell">
          <div class="lab-controls">
            <div class="lab-slider">
              <div class="lab-slider-head">
                <span>旋转角 θ（支持圆周拖拽）</span>
                <strong>${state.angle}° = ${esc(formatPiFraction(state.angle))}</strong>
              </div>
              <input type="range" min="-360" max="720" step="1" value="${state.angle}" data-trig-range />
            </div>
            <div class="mini-btn-row">
              ${[-120, 30, 45, 135, 210, 330, 420].map(a => `<button type="button" class="mini-btn" data-trig-preset="${a}" aria-pressed="${state.angle === a}">${a}°</button>`).join('')}
            </div>
            <div class="mini-btn-row" aria-label="诱导公式对称叠加">
              <span class="note-line" style="align-self:center;margin-right:2px">诱导对称：</span>
              ${symModes.map(m => `<button type="button" class="mini-btn blue-active" data-trig-sym="${m.id}" aria-pressed="${state.sym === m.id}">${esc(m.label)}</button>`).join('')}
            </div>
          </div>

          <div class="lab-svg-frame">
            <svg viewBox="0 0 360 272" data-trig-svg role="img" aria-label="交互单位圆">
              <line x1="22" y1="${cy}" x2="338" y2="${cy}" stroke="var(--line-strong)" stroke-width="1.2"></line>
              <line x1="${cx}" y1="16" x2="${cx}" y2="256" stroke="var(--line-strong)" stroke-width="1.2"></line>
              <line x1="${tanX}" y1="22" x2="${tanX}" y2="250" stroke="var(--emerald)" stroke-width="1" stroke-dasharray="3 3" opacity="0.55"></line>
              <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="var(--line-strong)" stroke-width="1.8"></circle>
              <path d="${spiralArcPath(cx, cy, state.angle)}" fill="none" stroke="var(--accent)" stroke-width="1.6" opacity="0.65"></path>
              ${symSvg}
              <line x1="${cx}" y1="${cy}" x2="${px.toFixed(1)}" y2="${cy}" stroke="var(--blue)" stroke-width="3.2" stroke-linecap="round"></line>
              <line x1="${px.toFixed(1)}" y1="${cy}" x2="${px.toFixed(1)}" y2="${py.toFixed(1)}" stroke="var(--accent)" stroke-width="3.2" stroke-linecap="round"></line>
              ${tanDef ? `<line x1="${tanX}" y1="${cy}" x2="${tanX}" y2="${tanY.toFixed(1)}" stroke="var(--emerald)" stroke-width="3.2" stroke-linecap="round"></line>` : ''}
              ${tanDef && Math.abs(tanV) <= 1.3 ? `<line x1="${cx}" y1="${cy}" x2="${tanX}" y2="${tanY.toFixed(1)}" stroke="var(--emerald)" stroke-width="1" stroke-dasharray="3 3" opacity="0.65"></line>` : ''}
              <line x1="${cx}" y1="${cy}" x2="${px.toFixed(1)}" y2="${py.toFixed(1)}" stroke="var(--ink)" stroke-width="2"></line>
              <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="8" fill="var(--accent)" stroke="#fff" stroke-width="2" style="cursor:grab"></circle>
              <text x="${(px + (cosV >= 0 ? 10 : -76)).toFixed(1)}" y="${(py + (sinV >= 0 ? -10 : 18)).toFixed(1)}" font-size="11.5" font-weight="700" fill="var(--ink)">P(${fmt(cosV, 2)}, ${fmt(sinV, 2)})</text>
              <text x="328" y="${cy - 8}" font-size="11" fill="var(--muted)">x</text>
              <text x="${cx + 8}" y="26" font-size="11" fill="var(--muted)">y</text>
              <text x="${tanX + 6}" y="28" font-size="11" font-weight="700" fill="var(--emerald)">tan 切线</text>
            </svg>
          </div>

          <div class="lab-metrics three">
            <div class="metric-card accent"><span>正弦 sin θ（红线）</span><strong>${fmt(sinV, 4)}</strong></div>
            <div class="metric-card blue"><span>余弦 cos θ（蓝线）</span><strong>${fmt(cosV, 4)}</strong></div>
            <div class="metric-card emerald"><span>正切 tan θ（绿线）</span><strong>${fmt(tanV, 4)}</strong></div>
          </div>

          <div class="lab-metrics">
            <div class="metric-card"><span>位置与参考角</span><strong>${qInfo.label} · 参考角 ${qInfo.ref}°</strong></div>
            <div class="metric-card"><span>${symNote ? '诱导公式实时对比' : '同角恒等检验'}</span><strong>${symNote || 'sin²θ + cos²θ = ' + fmt(sinV * sinV + cosV * cosV, 4)}</strong></div>
          </div>

          <div class="sign-matrix" aria-label="四象限符号矩阵">
            ${[
              { q: 1, name: 'Ⅰ 象限', s: '+ + +' },
              { q: 2, name: 'Ⅱ 象限', s: '+ − −' },
              { q: 3, name: 'Ⅲ 象限', s: '− − +' },
              { q: 4, name: 'Ⅳ 象限', s: '− + −' }
            ].map(item => `
              <div class="sign-cell ${qInfo.q === item.q ? 'active' : ''}">
                <strong>${item.name}</strong>
                <span>${item.s}</span>
              </div>
            `).join('')}
          </div>
        </div>
      `;

      const svg = container.querySelector('[data-trig-svg]');
      if (svg) {
        svg.addEventListener('pointerdown', e => {
          dragging = true;
          if (svg.setPointerCapture) svg.setPointerCapture(e.pointerId);
          updateFromPointer(svg, e.clientX, e.clientY);
        });
        svg.addEventListener('pointermove', e => {
          if (!dragging) return;
          updateFromPointer(svg, e.clientX, e.clientY);
        });
        svg.addEventListener('pointerup', () => { dragging = false; });
        svg.addEventListener('pointercancel', () => { dragging = false; });
      }

      container.querySelector('[data-trig-range]')?.addEventListener('input', e => {
        state.angle = Number(e.target.value);
        render();
      });

      container.querySelectorAll('[data-trig-preset]').forEach(btn => {
        btn.addEventListener('click', () => {
          state.angle = Number(btn.dataset.trigPreset);
          render();
        });
      });

      container.querySelectorAll('[data-trig-sym]').forEach(btn => {
        btn.addEventListener('click', () => {
          state.sym = btn.dataset.trigSym;
          render();
        });
      });
    }

    state._rerender = render;
    render();
    return () => {
      if (state._rerender === render) state._rerender = null;
    };
  }

  /* =========================================================================
   * 4. Lab 3 — Interactive Riemann Sum & Area Convergence Lab
   * ========================================================================= */
  function mountRiemannLab(container, state) {
    if (!state.init) {
      state.init = true;
      state.curveId = 'quad';
      state.method = 'left';
      state.n = 8;
    }

    const curves = {
      quad: {
        label: 'f(x) = x²',
        interval: [0, 2],
        fn: x => x * x,
        exact: 8 / 3,
        exactLabel: '8/3 ≈ 2.6667',
        yMax: 4.4
      },
      sine: {
        label: 'sin(x) + 1.2',
        interval: [0, Math.PI],
        fn: x => Math.sin(x) + 1.2,
        exact: 2 + 1.2 * Math.PI,
        exactLabel: '2 + 1.2π ≈ 5.7699',
        yMax: 2.5
      },
      cubic: {
        label: '0.4x³ − x + 2',
        interval: [0, 2],
        fn: x => 0.4 * x * x * x - x + 2,
        exact: 3.6,
        exactLabel: '3.6000',
        yMax: 3.6
      },
      circle: {
        label: '√(4 − x²) 四分之一圆',
        interval: [0, 2],
        fn: x => Math.sqrt(Math.max(0, 4 - x * x)),
        exact: Math.PI,
        exactLabel: 'π ≈ 3.1416',
        yMax: 2.3
      }
    };

    const methods = [
      { id: 'left', label: '左端点' },
      { id: 'mid', label: '中点法' },
      { id: 'right', label: '右端点' },
      { id: 'trap', label: '梯形法' }
    ];

    let animTimer = null;
    let playing = false;

    function stopAnim() {
      playing = false;
      if (animTimer) {
        clearInterval(animTimer);
        animTimer = null;
      }
    }

    function render() {
      const c = curves[state.curveId] || curves.quad;
      const [a, b] = c.interval;
      const n = state.n;
      const dx = (b - a) / n;

      const W = 360;
      const H = 220;
      const pad = { top: 18, right: 18, bottom: 28, left: 36 };
      const sx = x => pad.left + ((x - a) / (b - a)) * (W - pad.left - pad.right);
      const sy = y => pad.top + (1 - y / c.yMax) * (H - pad.top - pad.bottom);
      const axisY = sy(0);

      let approx = 0;
      const shapes = [];
      for (let i = 0; i < n; i++) {
        const xl = a + i * dx;
        const xr = xl + dx;
        if (state.method === 'trap') {
          const yl = c.fn(xl);
          const yr = c.fn(xr);
          approx += 0.5 * (yl + yr) * dx;
          shapes.push(`<polygon points="${sx(xl).toFixed(1)},${axisY.toFixed(1)} ${sx(xl).toFixed(1)},${sy(yl).toFixed(1)} ${sx(xr).toFixed(1)},${sy(yr).toFixed(1)} ${sx(xr).toFixed(1)},${axisY.toFixed(1)}" fill="rgba(41,92,138,0.24)" stroke="var(--blue)" stroke-width="${n > 35 ? 0.6 : 1.1}"></polygon>`);
        } else {
          const xi = state.method === 'left' ? xl : state.method === 'right' ? xr : (xl + xr) / 2;
          const yi = c.fn(xi);
          approx += yi * dx;
          const topY = sy(yi);
          const rectH = Math.max(0, axisY - topY);
          shapes.push(`<rect x="${sx(xl).toFixed(1)}" y="${topY.toFixed(1)}" width="${Math.max(0.8, sx(xr) - sx(xl)).toFixed(1)}" height="${rectH.toFixed(1)}" fill="rgba(41,92,138,0.24)" stroke="var(--blue)" stroke-width="${n > 35 ? 0.6 : 1.1}"></rect>`);
          if (n <= 24) {
            shapes.push(`<circle cx="${sx(xi).toFixed(1)}" cy="${topY.toFixed(1)}" r="2.6" fill="var(--accent)"></circle>`);
          }
        }
      }

      const curvePts = [];
      for (let k = 0; k <= 90; k++) {
        const x = a + ((b - a) * k) / 90;
        curvePts.push(`${sx(x).toFixed(1)} ${sy(c.fn(x)).toFixed(1)}`);
      }

      const absErr = Math.abs(approx - c.exact);
      const relErr = (absErr / c.exact) * 100;
      const accuracy = Math.max(0, Math.min(100, 100 - relErr));

      container.innerHTML = `
        <div class="lab-shell">
          <div class="lab-controls">
            <div class="mini-btn-row">
              ${Object.entries(curves).map(([id, item]) => `<button type="button" class="mini-btn" data-rcurve="${id}" aria-pressed="${id === state.curveId}">${esc(item.label)}</button>`).join('')}
            </div>
            <div class="mini-btn-row">
              ${methods.map(m => `<button type="button" class="mini-btn blue-active" data-rmethod="${m.id}" aria-pressed="${m.id === state.method}">${esc(m.label)}</button>`).join('')}
              <button type="button" class="mini-btn" data-ranim>${playing ? '⏸ 暂停细化' : '▶ 自动细化'}</button>
            </div>
            <div class="lab-slider">
              <div class="lab-slider-head">
                <span>分割数 n（区间 [${fmt(a, 2)}, ${fmt(b, 2)}]）</span>
                <strong>n = ${n} · Δx = ${fmt(dx, 4)}</strong>
              </div>
              <input type="range" min="2" max="60" step="1" value="${n}" data-rn />
            </div>
            <div class="mini-btn-row">
              ${[4, 8, 16, 32, 60].map(val => `<button type="button" class="mini-btn" data-rn-quick="${val}" aria-pressed="${n === val}">n = ${val}</button>`).join('')}
            </div>
          </div>

          <div class="lab-svg-frame">
            <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="黎曼和面积逼近图像">
              <line x1="${pad.left}" y1="${axisY.toFixed(1)}" x2="${W - pad.right}" y2="${axisY.toFixed(1)}" stroke="var(--line-strong)" stroke-width="1.3"></line>
              <line x1="${pad.left}" y1="${pad.top}" x2="${pad.left}" y2="${axisY.toFixed(1)}" stroke="var(--line-strong)" stroke-width="1.3"></line>
              ${shapes.join('')}
              <path d="M ${curvePts.join(' L ')}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round"></path>
              <text x="${pad.left}" y="${H - 8}" font-size="11" fill="var(--muted)">${fmt(a, 1)}</text>
              <text x="${W - pad.right}" y="${H - 8}" text-anchor="end" font-size="11" fill="var(--muted)">${b === Math.PI ? 'π' : fmt(b, 1)}</text>
              <text x="${pad.left - 6}" y="${pad.top + 8}" text-anchor="end" font-size="10.5" fill="var(--muted)">${fmt(c.yMax, 1)}</text>
            </svg>
          </div>

          <div class="lab-metrics three">
            <div class="metric-card blue"><span>黎曼和 Sₙ</span><strong>${fmt(approx, 4)}</strong></div>
            <div class="metric-card emerald"><span>精确积分 I</span><strong>${esc(c.exactLabel)}</strong></div>
            <div class="metric-card accent"><span>绝对误差 |Sₙ−I|</span><strong>${fmt(absErr, 4)}</strong></div>
          </div>

          <div class="accuracy-bar-wrap">
            <div class="accuracy-bar-head">
              <span>逼近收敛度（相对误差 ${fmt(relErr, 2)}%）</span>
              <strong>${fmt(accuracy, 2)}%</strong>
            </div>
            <div class="accuracy-track"><div class="accuracy-fill" style="width:${accuracy.toFixed(1)}%"></div></div>
          </div>
        </div>
      `;

      container.querySelectorAll('[data-rcurve]').forEach(btn => {
        btn.addEventListener('click', () => {
          state.curveId = btn.dataset.rcurve;
          render();
        });
      });

      container.querySelectorAll('[data-rmethod]').forEach(btn => {
        btn.addEventListener('click', () => {
          state.method = btn.dataset.rmethod;
          render();
        });
      });

      container.querySelector('[data-rn]')?.addEventListener('input', e => {
        stopAnim();
        state.n = Number(e.target.value);
        render();
      });

      container.querySelectorAll('[data-rn-quick]').forEach(btn => {
        btn.addEventListener('click', () => {
          stopAnim();
          state.n = Number(btn.dataset.rnQuick);
          render();
        });
      });

      container.querySelector('[data-ranim]')?.addEventListener('click', () => {
        if (playing) {
          stopAnim();
          render();
        } else {
          playing = true;
          if (state.n >= 60) state.n = 2;
          render();
          animTimer = setInterval(() => {
            if (state.n >= 60) {
              stopAnim();
              render();
              return;
            }
            state.n += state.n < 12 ? 1 : 2;
            if (state.n > 60) state.n = 60;
            render();
          }, 210);
        }
      });
    }

    render();
    return stopAnim;
  }

  /* =========================================================================
   * 5. Lab 4 — Interactive Inclined Plane Force Decomposition & Kinematics Lab
   * ========================================================================= */
  function mountPhysicsLab(container, state) {
    if (!state.init) {
      state.init = true;
      state.angle = 30;
      state.mass = 4;
      state.mu = 0.2;
      state.showDecomp = true;
      state.t = 0;
    }

    const SLOPE_LEN = 10; // meters
    let rafId = null;
    let playing = false;
    let lastTs = 0;

    function calcPhysics() {
      const rad = deg2rad(state.angle);
      const G = state.mass * G_ACCEL;
      const G1 = G * Math.sin(rad);
      const G2 = G * Math.cos(rad);
      const N = G2;
      const fMax = state.mu * N;
      const sliding = G1 > fMax + 1e-6;
      const f = sliding ? fMax : G1;
      const netF = sliding ? G1 - f : 0;
      const a = netF / state.mass;
      const tEnd = sliding ? Math.sqrt((2 * SLOPE_LEN) / a) : 3.0;
      const tClamped = Math.min(state.t, tEnd);
      const v = a * tClamped;
      const s = 0.5 * a * tClamped * tClamped;
      const tanTheta = Math.tan(rad);
      return { rad, G, G1, G2, N, fMax, f, netF, a, sliding, tEnd, t: tClamped, v, s, tanTheta };
    }

    function stopSim() {
      playing = false;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    function buildMiniChart(kind, phys) {
      const W = 164;
      const H = 96;
      const pad = { l: 24, r: 10, t: 10, b: 18 };
      const T = Math.max(phys.tEnd, 1.5);
      const maxVal = kind === 'v' ? Math.max(phys.a * T, 4) : Math.max(SLOPE_LEN, 10);
      const sx = t => pad.l + (t / T) * (W - pad.l - pad.r);
      const sy = val => pad.t + (1 - val / maxVal) * (H - pad.t - pad.b);

      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const ti = (T * i) / 24;
        const val = kind === 'v' ? phys.a * ti : 0.5 * phys.a * ti * ti;
        pts.push(`${sx(ti).toFixed(1)} ${sy(val).toFixed(1)}`);
      }
      const curVal = kind === 'v' ? phys.v : phys.s;
      const curX = sx(phys.t);
      const curY = sy(curVal);
      const strokeColor = kind === 'v' ? 'var(--blue)' : 'var(--accent)';

      return `
        <div class="mini-chart-box">
          <div class="mini-chart-title">${kind === 'v' ? 'v-t 速度图 (m/s)' : 's-t 位移图 (m)'}</div>
          <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${kind}-t 图像">
            <line x1="${pad.l}" y1="${H - pad.b}" x2="${W - pad.r}" y2="${H - pad.b}" stroke="var(--line-strong)" stroke-width="1"></line>
            <line x1="${pad.l}" y1="${pad.t}" x2="${pad.l}" y2="${H - pad.b}" stroke="var(--line-strong)" stroke-width="1"></line>
            ${kind === 'v' && phys.sliding ? `<polygon points="${sx(0).toFixed(1)},${sy(0).toFixed(1)} ${curX.toFixed(1)},${curY.toFixed(1)} ${curX.toFixed(1)},${sy(0).toFixed(1)}" fill="rgba(41,92,138,0.16)"></polygon>` : ''}
            <path d="M ${pts.join(' L ')}" fill="none" stroke="${strokeColor}" stroke-width="2"></path>
            <circle cx="${curX.toFixed(1)}" cy="${curY.toFixed(1)}" r="3.6" fill="${strokeColor}"></circle>
            <text x="${W - pad.r}" y="${H - 4}" text-anchor="end" font-size="9.5" fill="var(--muted)">t=${fmt(T, 1)}s</text>
            <text x="${pad.l - 3}" y="${pad.t + 6}" text-anchor="end" font-size="9" fill="var(--muted)">${fmt(maxVal, 0)}</text>
          </svg>
        </div>
      `;
    }

    function buildRampSvg(phys) {
      const W = 360;
      const H = 220;
      const baseY = 192;
      const leftX = 48;
      const rampPx = 235;
      const rad = phys.rad;
      const topX = leftX + rampPx * Math.cos(rad);
      const topY = baseY - rampPx * Math.sin(rad);

      // Block position along ramp (0 at upper section, 1 near bottom)
      const frac = 0.18 + (phys.s / SLOPE_LEN) * 0.64;
      const bx = topX + (leftX - topX) * frac;
      const by = topY + (baseY - topY) * frac;

      // Unit vectors: down-slope (dx, dy), outward-normal (nx, ny)
      const dx = -Math.cos(rad);
      const dy = Math.sin(rad);
      const nx = -Math.sin(rad);
      const ny = -Math.cos(rad);

      // Block center lifted half-height along normal
      const cx = bx + nx * 15;
      const cy = by + ny * 15;

      const scale = 1.55;
      const cap = len => Math.min(76, Math.max(28, len));
      const gLen = cap(phys.G * scale);
      const g1Len = cap(phys.G1 * scale);
      const g2Len = cap(phys.G2 * scale);
      const nLen = cap(phys.N * scale);
      const fLen = phys.f > 0.1 ? cap(phys.f * scale) : 0;

      const arrow = (x2, y2, color, markerId, dashed = false) =>
        `<line x1="${cx.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${color}" stroke-width="${dashed ? 1.9 : 2.6}" ${dashed ? 'stroke-dasharray="4 3"' : ''} marker-end="url(#${markerId})"></line>`;

      const gx = cx;
      const gy = Math.min(baseY - 6, cy + gLen);
      const g1x = cx + dx * g1Len;
      const g1y = cy + dy * g1Len;
      const g2x = cx - nx * g2Len;
      const g2y = cy - ny * g2Len;
      const normX = cx + nx * nLen;
      const normY = cy + ny * nLen;
      const fricX = cx - dx * fLen;
      const fricY = cy - dy * fLen;

      return `
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="斜面受力分解与滑行仿真图">
          <defs>
            <marker id="arr-ink" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ink)"></path></marker>
            <marker id="arr-acc" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)"></path></marker>
            <marker id="arr-blue" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M 0 1 L 10 5 L 0 9 z" fill="var(--blue)"></path></marker>
            <marker id="arr-amb" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M 0 1 L 10 5 L 0 9 z" fill="var(--amber)"></path></marker>
            <marker id="arr-mut" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M 0 1 L 10 5 L 0 9 z" fill="var(--muted)"></path></marker>
          </defs>
          <polygon points="${leftX},${baseY} ${topX.toFixed(1)},${baseY} ${topX.toFixed(1)},${topY.toFixed(1)}" fill="var(--accent-soft)" stroke="var(--line-strong)" stroke-width="1.6"></polygon>
          <line x1="20" y1="${baseY}" x2="340" y2="${baseY}" stroke="var(--line-strong)" stroke-width="1.6"></line>
          <text x="${leftX + 26}" y="${baseY - 7}" font-size="11.5" font-weight="700" fill="var(--accent)">θ=${state.angle}°</text>

          <g transform="translate(${bx.toFixed(1)} ${by.toFixed(1)}) rotate(${-state.angle})">
            <rect x="-22" y="-30" width="44" height="30" rx="5" fill="var(--surface-strong)" stroke="var(--ink)" stroke-width="1.8"></rect>
            <text x="-16" y="-17" font-size="9.5" font-weight="700" fill="var(--muted)">${state.mass}kg</text>
          </g>

          ${arrow(gx, gy, 'var(--ink)', 'arr-ink')}
          <text x="${(gx - 14).toFixed(1)}" y="${(gy + 4).toFixed(1)}" font-size="11.5" font-weight="700" fill="var(--ink)">G</text>

          ${arrow(normX, normY, 'var(--blue)', 'arr-blue')}
          <text x="${(normX + nx * 10 - 4).toFixed(1)}" y="${(normY + ny * 10 + 2).toFixed(1)}" font-size="11.5" font-weight="700" fill="var(--blue)">N</text>

          ${fLen > 0 ? arrow(fricX, fricY, 'var(--amber)', 'arr-amb') + `<text x="${(fricX - dx * 10 + 2).toFixed(1)}" y="${(fricY - dy * 10 - 2).toFixed(1)}" font-size="11.5" font-weight="700" fill="var(--amber)">f</text>` : ''}

          ${state.showDecomp ? `
            ${arrow(g1x, g1y, 'var(--accent)', 'arr-acc', true)}
            <text x="${(g1x + dx * 12 - 6).toFixed(1)}" y="${(g1y + dy * 12 + 4).toFixed(1)}" font-size="11" font-weight="700" fill="var(--accent)">G₁</text>
            ${arrow(g2x, g2y, 'var(--muted)', 'arr-mut', true)}
            <text x="${(g2x - nx * 11 + 2).toFixed(1)}" y="${(g2y - ny * 11 + 4).toFixed(1)}" font-size="11" font-weight="700" fill="var(--muted)">G₂</text>
          ` : ''}

          <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="3.2" fill="var(--accent)"></circle>

          <text x="16" y="22" font-size="11.5" font-weight="700" fill="${phys.sliding ? 'var(--accent)' : 'var(--emerald)'}">
            ${phys.sliding ? `匀加速下滑 · a = ${fmt(phys.a, 2)} m/s²` : '静摩擦平衡 · a = 0（tan θ ≤ μ）'}
          </text>
        </svg>
      `;
    }

    function render() {
      const phys = calcPhysics();
      container.innerHTML = `
        <div class="lab-shell">
          <div class="lab-controls">
            <div class="mini-btn-row">
              <button type="button" class="mini-btn" data-phys-play>${playing ? '⏸ 暂停' : '▶ 开始滑行'}</button>
              <button type="button" class="mini-btn" data-phys-reset>↺ 复位 t=0</button>
              <button type="button" class="mini-btn" data-phys-preset="smooth">光滑斜面</button>
              <button type="button" class="mini-btn" data-phys-preset="wood">标准木块</button>
              <button type="button" class="mini-btn" data-phys-preset="static">临界静止</button>
              <button type="button" class="mini-btn blue-active" data-phys-decomp aria-pressed="${state.showDecomp}">分解 G₁/G₂</button>
            </div>
            <div class="lab-slider-grid">
              <label class="lab-slider">
                <div class="lab-slider-head"><span>倾角 θ</span><strong>${state.angle}°</strong></div>
                <input type="range" min="5" max="60" step="1" value="${state.angle}" data-phys-range="angle" />
              </label>
              <label class="lab-slider">
                <div class="lab-slider-head"><span>质量 m</span><strong>${state.mass} kg</strong></div>
                <input type="range" min="1" max="10" step="1" value="${state.mass}" data-phys-range="mass" />
              </label>
              <label class="lab-slider">
                <div class="lab-slider-head"><span>摩擦因数 μ</span><strong>${fmt(state.mu, 2)}</strong></div>
                <input type="range" min="0" max="0.8" step="0.05" value="${state.mu}" data-phys-range="mu" />
              </label>
            </div>
          </div>

          <div class="lab-svg-frame">${buildRampSvg(phys)}</div>

          <div class="lab-metrics three">
            <div class="metric-card accent"><span>下滑分力 G₁</span><strong>${fmt(phys.G1, 1)} N</strong></div>
            <div class="metric-card blue"><span>支持力 N = G₂</span><strong>${fmt(phys.N, 1)} N</strong></div>
            <div class="metric-card"><span>${phys.sliding ? '滑动摩擦 f' : '静摩擦 f'}</span><strong>${fmt(phys.f, 1)} N</strong></div>
          </div>

          <div class="lab-metrics three">
            <div class="metric-card emerald"><span>加速度 a</span><strong>${fmt(phys.a, 2)} m/s²</strong></div>
            <div class="metric-card"><span>实时速度 v(${fmt(phys.t, 1)}s)</span><strong>${fmt(phys.v, 2)} m/s</strong></div>
            <div class="metric-card"><span>已滑位移 s</span><strong>${fmt(phys.s, 2)} / ${SLOPE_LEN} m</strong></div>
          </div>

          <div class="kinematics-charts">
            ${buildMiniChart('v', phys)}
            ${buildMiniChart('s', phys)}
          </div>
        </div>
      `;

      container.querySelector('[data-phys-play]')?.addEventListener('click', () => {
        const cur = calcPhysics();
        if (!cur.sliding) {
          stopSim();
          render();
          return;
        }
        if (playing) {
          stopSim();
          render();
        } else {
          if (state.t >= cur.tEnd - 0.02) state.t = 0;
          playing = true;
          lastTs = performance.now();
          const tick = now => {
            if (!playing) return;
            const dt = Math.min(0.05, (now - lastTs) / 1000);
            lastTs = now;
            const p = calcPhysics();
            state.t = Math.min(p.tEnd, state.t + dt);
            render();
            if (state.t >= p.tEnd) {
              stopSim();
              render();
              return;
            }
            rafId = requestAnimationFrame(tick);
          };
          render();
          rafId = requestAnimationFrame(tick);
        }
      });

      container.querySelector('[data-phys-reset]')?.addEventListener('click', () => {
        stopSim();
        state.t = 0;
        render();
      });

      container.querySelector('[data-phys-decomp]')?.addEventListener('click', () => {
        state.showDecomp = !state.showDecomp;
        render();
      });

      container.querySelectorAll('[data-phys-preset]').forEach(btn => {
        btn.addEventListener('click', () => {
          stopSim();
          state.t = 0;
          const p = btn.dataset.physPreset;
          if (p === 'smooth') { state.angle = 30; state.mu = 0; }
          else if (p === 'wood') { state.angle = 35; state.mu = 0.25; }
          else { state.angle = 20; state.mu = 0.45; }
          render();
        });
      });

      container.querySelectorAll('[data-phys-range]').forEach(input => {
        input.addEventListener('input', () => {
          stopSim();
          state.t = 0;
          state[input.dataset.physRange] = Number(input.value);
          render();
        });
      });
    }

    render();
    return stopSim;
  }

  function mountLab(container, labType, sharedState) {
    if (labType === 'sets') return mountSetsLab(container, sharedState);
    if (labType === 'trig') return mountTrigLab(container, sharedState);
    if (labType === 'riemann') return mountRiemannLab(container, sharedState);
    if (labType === 'physics') return mountPhysicsLab(container, sharedState);
    return () => {};
  }

  window.TEXTBOOK_LABS = { renderVisual, mountLab };
})();
