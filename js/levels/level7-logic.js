// Level 7: Logic Gate Builder (Hacker, 200 pts)
window.CQLevels = window.CQLevels || {};

window.CQLevels[7] = {
  mount(container, { onComplete, setHint, registerWrong, mode = 'beginner' }) {
    function evalGate(type, x, y) {
      if (type === 'AND') return x & y;
      if (type === 'OR') return x | y;
      if (type === 'NOT') return x ^ 1;
      if (type === 'XOR') return x ^ y;
      if (type === 'NAND') return (x & y) ^ 1;
      return 0;
    }

    if (mode === 'beginner') {
      const circuits = [
        {
          title: 'Circuit 1 of 3: Twin-Key Locker (AND Gate)',
          desc: 'The locker opens (ON = 1) ONLY when BOTH Switch A AND Switch B are ON!',
          hasNot: false,
          defaultGate: 'OR',
          target(a, b) {
            return a & b;
          },
          hint: 'Think: BOTH switches must be ON → choose `AND`!'
        },
        {
          title: 'Circuit 2 of 3: Hallway Light (OR Gate)',
          desc: 'The hallway light turns ON (1) if Switch A OR Switch B (or both!) is ON!',
          hasNot: false,
          defaultGate: 'AND',
          target(a, b) {
            return a | b;
          },
          hint: 'Think: EITHER switch ON lights the hallway → choose `OR`!'
        },
        {
          title: 'Circuit 3 of 3: Eco Sleep Lamp (OR + NOT Gate)',
          desc: 'Switch A and B feed Gate 1, and a NOT gate flips the result! Make the lamp turn ON (1) ONLY when BOTH switches are OFF (0).',
          hasNot: true,
          defaultGate: 'AND',
          target(a, b) {
            return (a | b) ^ 1;
          },
          hint: 'When A OR B is ON, OR gives 1 — then the NOT gate flips it to 0! So only (0,0) becomes 1. Choose `OR` for Gate 1!'
        }
      ];

      let cIdx = 0;
      let inputs = [1, 0];
      let chosenGate = circuits[0].defaultGate;

      function computeOut(cir, gate, a, b) {
        const w1 = evalGate(gate, a, b);
        return cir.hasNot ? { w1, out: evalGate('NOT', w1, 0) } : { w1, out: w1 };
      }

      function renderBeginner() {
        const cir = circuits[cIdx];
        setHint(cir.hint);

        const live = computeOut(cir, chosenGate, inputs[0], inputs[1]);
        const rows = [];
        let allMatch = true;
        for (let a = 0; a <= 1; a++) {
          for (let b = 0; b <= 1; b++) {
            const yours = computeOut(cir, chosenGate, a, b).out;
            const target = cir.target(a, b);
            const ok = yours === target;
            if (!ok) allMatch = false;
            rows.push({ a, b, yours, target, ok });
          }
        }

        const svgHtml = cir.hasNot
          ? `
            <svg class="circuit-svg" viewBox="0 0 520 180">
              <path class="wire-path ${inputs[0] ? 'active' : ''}" d="M 65 45 L 155 45 L 155 72 L 185 72" />
              <path class="wire-path ${inputs[1] ? 'active' : ''}" d="M 65 135 L 155 135 L 155 104 L 185 104" />
              <path class="wire-path ${live.w1 ? 'active' : ''}" d="M 275 88 L 325 88" />
              <path class="wire-path ${live.out ? 'active' : ''}" d="M 405 88 L 465 88" />

              <text x="14" y="50" fill="${inputs[0] ? '#00f0ff' : '#8ea3c7'}" font-family="JetBrains Mono" font-size="14" font-weight="700">A=${inputs[0] ? 'ON' : 'OFF'}</text>
              <text x="14" y="140" fill="${inputs[1] ? '#00f0ff' : '#8ea3c7'}" font-family="JetBrains Mono" font-size="14" font-weight="700">B=${inputs[1] ? 'ON' : 'OFF'}</text>

              <rect x="185" y="60" width="90" height="56" rx="10" fill="#111a30" stroke="#00f0ff" stroke-width="2" />
              <text x="230" y="81" text-anchor="middle" fill="#8ea3c7" font-family="JetBrains Mono" font-size="10">GATE 1</text>
              <text x="230" y="102" text-anchor="middle" fill="#ffb800" font-family="JetBrains Mono" font-size="16" font-weight="800">${chosenGate}</text>

              <rect x="325" y="64" width="80" height="48" rx="10" fill="#1b1530" stroke="#a855f7" stroke-width="2" />
              <text x="365" y="83" text-anchor="middle" fill="#d8b4fe" font-family="JetBrains Mono" font-size="10">FLIPS IT</text>
              <text x="365" y="101" text-anchor="middle" fill="#e9d5ff" font-family="JetBrains Mono" font-size="14" font-weight="800">NOT</text>

              <circle cx="482" cy="88" r="18" fill="${live.out ? '#00ff9d' : '#1b243b'}" stroke="${live.out ? '#00ff9d' : '#5c7099'}" stroke-width="2.5" />
              <text x="482" y="93" text-anchor="middle" fill="${live.out ? '#041019' : '#8ea3c7'}" font-family="JetBrains Mono" font-size="13" font-weight="800">${live.out}</text>
            </svg>
          `
          : `
            <svg class="circuit-svg" viewBox="0 0 460 180">
              <path class="wire-path ${inputs[0] ? 'active' : ''}" d="M 70 45 L 165 45 L 165 72 L 195 72" />
              <path class="wire-path ${inputs[1] ? 'active' : ''}" d="M 70 135 L 165 135 L 165 104 L 195 104" />
              <path class="wire-path ${live.out ? 'active' : ''}" d="M 295 88 L 395 88" />

              <text x="14" y="50" fill="${inputs[0] ? '#00f0ff' : '#8ea3c7'}" font-family="JetBrains Mono" font-size="14" font-weight="700">A=${inputs[0] ? 'ON' : 'OFF'}</text>
              <text x="14" y="140" fill="${inputs[1] ? '#00f0ff' : '#8ea3c7'}" font-family="JetBrains Mono" font-size="14" font-weight="700">B=${inputs[1] ? 'ON' : 'OFF'}</text>

              <rect x="195" y="58" width="100" height="60" rx="10" fill="#111a30" stroke="#00f0ff" stroke-width="2" />
              <text x="245" y="80" text-anchor="middle" fill="#8ea3c7" font-family="JetBrains Mono" font-size="10">PICK GATE</text>
              <text x="245" y="103" text-anchor="middle" fill="#ffb800" font-family="JetBrains Mono" font-size="17" font-weight="800">${chosenGate}</text>

              <circle cx="415" cy="88" r="18" fill="${live.out ? '#00ff9d' : '#1b243b'}" stroke="${live.out ? '#00ff9d' : '#5c7099'}" stroke-width="2.5" />
              <text x="415" y="93" text-anchor="middle" fill="${live.out ? '#041019' : '#8ea3c7'}" font-family="JetBrains Mono" font-size="13" font-weight="800">${live.out}</text>
            </svg>
          `;

        container.innerHTML = `
          <div class="stage-progress">
            <span>CIRCUITS SOLVED: <strong>${cIdx} / ${circuits.length}</strong></span>
            <div class="pip-row">
              ${circuits.map((_, i) => `<span class="pip ${i < cIdx ? 'done' : i === cIdx ? 'current' : ''}"></span>`).join('')}
            </div>
          </div>

          <div class="analogy-strip">
            <div class="analogy-pill"><strong>AND</strong> = Both switches must be ON</div>
            <div class="analogy-pill"><strong>OR</strong> = Either switch ON works</div>
            <div class="analogy-pill"><strong>NOT</strong> = Flips ON ↔ OFF</div>
          </div>

          <div class="logic-layout">
            <div class="circuit-board">
              <h3 style="margin:0 0 6px;">${cir.title}</h3>
              <p style="margin:0 0 12px; color:var(--text-dim); font-size:0.9rem;">${cir.desc}</p>

              ${svgHtml}

              <div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap; margin-top:12px; padding-top:12px; border-top:1px solid rgba(255,255,255,0.08);">
                <span style="font-size:0.84rem; color:var(--text-dim);">Test Switches:</span>
                ${['A', 'B']
                  .map(
                    (lbl, i) => `
                    <button type="button" class="mini-btn tap-btn" data-btoggle="${i}" style="font-family:var(--font-mono); border-color:${inputs[i] ? 'var(--cyan)' : 'rgba(255,255,255,0.2)'}; color:${inputs[i] ? 'var(--cyan)' : 'var(--text-dim)'};">
                      Switch ${lbl}: ${inputs[i] ? 'ON (1)' : 'OFF (0)'}
                    </button>`
                  )
                  .join('')}
              </div>

              <div class="gate-controls">
                ${['AND', 'OR']
                  .map(
                    (g) => `
                    <button type="button" class="gate-slot-btn tap-btn ${chosenGate === g ? 'selected-gate' : ''}" data-pick-gate="${g}">
                      <span style="font-size:0.7rem; color:var(--text-dim);">USE GATE</span>
                      <span class="g-name">${g}</span>
                    </button>`
                  )
                  .join('')}
                <button type="button" class="btn btn-primary tap-btn" id="l7b-check" style="margin-left:auto;">
                  ⚡ CHECK CIRCUIT
                </button>
              </div>
              <div id="l7-fb"></div>
            </div>

            <div class="panel-box">
              <div style="font-family:var(--font-mono); font-size:0.78rem; color:var(--cyan); margin-bottom:8px;">
                LIVE TRUTH TABLE (${rows.filter((r) => r.ok).length} / 4 MATCH)
              </div>
              <table class="truth-table">
                <thead>
                  <tr><th>A</th><th>B</th><th>YOURS</th><th>GOAL</th><th>OK?</th></tr>
                </thead>
                <tbody>
                  ${rows
                    .map(
                      (r) => `
                      <tr class="${r.ok ? 'row-ok' : 'row-bad'}">
                        <td>${r.a ? 'ON (1)' : 'OFF (0)'}</td>
                        <td>${r.b ? 'ON (1)' : 'OFF (0)'}</td>
                        <td><strong>${r.yours}</strong></td>
                        <td><strong>${r.target}</strong></td>
                        <td>${r.ok ? '✅' : '❌'}</td>
                      </tr>`
                    )
                    .join('')}
                </tbody>
              </table>
            </div>
          </div>
        `;

        container.querySelectorAll('[data-btoggle]').forEach((btn) => {
          btn.addEventListener('click', () => {
            window.CQAudio.click();
            const i = Number(btn.dataset.btoggle);
            inputs[i] = inputs[i] ? 0 : 1;
            renderBeginner();
          });
        });

        container.querySelectorAll('[data-pick-gate]').forEach((btn) => {
          btn.addEventListener('click', () => {
            window.CQAudio.click();
            chosenGate = btn.dataset.pickGate;
            renderBeginner();
          });
        });

        container.querySelector('#l7b-check').addEventListener('click', () => {
          const fb = container.querySelector('#l7-fb');
          if (allMatch) {
            window.CQAudio.good();
            fb.innerHTML = `<div class="feedback-msg ok">✅ 4/4 rows match! Great logic!</div>`;
            setTimeout(() => {
              cIdx++;
              if (cIdx >= circuits.length) {
                onComplete('All 3 AND / OR / NOT switch circuits wired cleanly! Only the Boss Server Room left!');
              } else {
                chosenGate = circuits[cIdx].defaultGate;
                renderBeginner();
              }
            }, 800);
          } else {
            window.CQAudio.bad();
            const pen = registerWrong ? registerWrong() : { deducted: 0 };
            const note = pen.deducted > 0 ? ` (-${pen.deducted} pts)` : '';
            fb.innerHTML = `<div class="feedback-msg err">Almost! Try again — tap the other gate (AND vs OR) until all 4 table rows turn green.${note}</div>`;
          }
        });
      }

      renderBeginner();
      return { unmount() {} };
    }

    // PRO MODE: Original 3-input AND/OR/XOR/NAND circuits
    const GATE_TYPES = ['AND', 'OR', 'XOR', 'NAND'];

    const circuits = [
      {
        title: 'Circuit 1 of 2: Parity Lock ((A ? B) ? C)',
        desc: 'Configure Gate 1 and Gate 2 so OUT = 1 ONLY when A and B are DIFFERENT, AND C is 1.',
        slots: ['AND', 'AND'],
        compute(g, a, b, c) {
          const w1 = evalGate(g[0], a, b);
          const out = evalGate(g[1], w1, c);
          return { w1, out };
        },
        target(a, b, c) {
          return (a ^ b) & c;
        },
        hint: 'Different inputs = XOR! So Gate 1 is `XOR`, and both conditions must hold -> Gate 2 is `AND`.'
      },
      {
        title: 'Circuit 2 of 2: Core Relay ((A ? B) ? (B ? C))',
        desc: 'Wire all 3 gates (G1, G2, G3) so your circuit matches every single row of the Target Truth Table!',
        slots: ['OR', 'AND', 'AND'],
        compute(g, a, b, c) {
          const w1 = evalGate(g[0], a, b);
          const w2 = evalGate(g[1], b, c);
          const out = evalGate(g[2], w1, w2);
          return { w1, w2, out };
        },
        target(a, b, c) {
          return (a & b) | (b ^ c);
        },
        hint: 'Try G1 = `AND` (detects A & B both 1), G2 = `XOR` (detects B != C), and G3 = `OR`!'
      }
    ];

    let cIdx = 0;
    let inputs = [1, 0, 1];
    let gateChoices = [...circuits[0].slots];

    function render() {
      const cir = circuits[cIdx];
      setHint(cir.hint);

      const live = cir.compute(gateChoices, inputs[0], inputs[1], inputs[2]);

      const rows = [];
      let allMatch = true;
      for (let a = 0; a <= 1; a++) {
        for (let b = 0; b <= 1; b++) {
          for (let c = 0; c <= 1; c++) {
            const yours = cir.compute(gateChoices, a, b, c).out;
            const target = cir.target(a, b, c);
            const ok = yours === target;
            if (!ok) allMatch = false;
            rows.push({ a, b, c, yours, target, ok });
          }
        }
      }

      const svgHtml =
        cIdx === 0
          ? `
            <svg class="circuit-svg" viewBox="0 0 520 220">
              <path class="wire-path ${inputs[0] ? 'active' : ''}" d="M 55 45 L 155 45 L 155 70 L 185 70" />
              <path class="wire-path ${inputs[1] ? 'active' : ''}" d="M 55 110 L 155 110 L 155 92 L 185 92" />
              <path class="wire-path ${live.w1 ? 'active' : ''}" d="M 275 81 L 330 81 L 330 112 L 355 112" />
              <path class="wire-path ${inputs[2] ? 'active' : ''}" d="M 55 175 L 330 175 L 330 138 L 355 138" />
              <path class="wire-path ${live.out ? 'active' : ''}" d="M 445 125 L 485 125" />

              <text x="20" y="50" fill="${inputs[0] ? '#00f0ff' : '#8ea3c7'}" font-family="JetBrains Mono" font-size="14" font-weight="700">A=${inputs[0]}</text>
              <text x="20" y="115" fill="${inputs[1] ? '#00f0ff' : '#8ea3c7'}" font-family="JetBrains Mono" font-size="14" font-weight="700">B=${inputs[1]}</text>
              <text x="20" y="180" fill="${inputs[2] ? '#00f0ff' : '#8ea3c7'}" font-family="JetBrains Mono" font-size="14" font-weight="700">C=${inputs[2]}</text>

              <rect x="185" y="54" width="90" height="54" rx="10" fill="#111a30" stroke="#00f0ff" stroke-width="2" />
              <text x="230" y="76" text-anchor="middle" fill="#8ea3c7" font-family="JetBrains Mono" font-size="10">GATE 1</text>
              <text x="230" y="96" text-anchor="middle" fill="#ffb800" font-family="JetBrains Mono" font-size="15" font-weight="800">${gateChoices[0]}</text>

              <rect x="355" y="98" width="90" height="54" rx="10" fill="#111a30" stroke="#00f0ff" stroke-width="2" />
              <text x="400" y="120" text-anchor="middle" fill="#8ea3c7" font-family="JetBrains Mono" font-size="10">GATE 2</text>
              <text x="400" y="140" text-anchor="middle" fill="#ffb800" font-family="JetBrains Mono" font-size="15" font-weight="800">${gateChoices[1]}</text>

              <circle cx="497" cy="125" r="15" fill="${live.out ? '#00ff9d' : '#1b243b'}" stroke="${live.out ? '#00ff9d' : '#5c7099'}" stroke-width="2.5" />
              <text x="497" y="130" text-anchor="middle" fill="${live.out ? '#041019' : '#8ea3c7'}" font-family="JetBrains Mono" font-size="12" font-weight="800">${live.out}</text>
            </svg>
          `
          : `
            <svg class="circuit-svg" viewBox="0 0 540 240">
              <path class="wire-path ${inputs[0] ? 'active' : ''}" d="M 55 45 L 175 45 L 175 58" />
              <path class="wire-path ${inputs[1] ? 'active' : ''}" d="M 55 120 L 145 120 L 145 80 L 175 80" />
              <path class="wire-path ${inputs[1] ? 'active' : ''}" d="M 55 120 L 145 120 L 145 152 L 175 152" />
              <path class="wire-path ${inputs[2] ? 'active' : ''}" d="M 55 195 L 175 195 L 175 178" />

              <path class="wire-path ${live.w1 ? 'active' : ''}" d="M 265 69 L 315 69 L 315 106 L 345 106" />
              <path class="wire-path ${live.w2 ? 'active' : ''}" d="M 265 165 L 315 165 L 315 132 L 345 132" />
              <path class="wire-path ${live.out ? 'active' : ''}" d="M 435 119 L 485 119" />

              <text x="16" y="50" fill="${inputs[0] ? '#00f0ff' : '#8ea3c7'}" font-family="JetBrains Mono" font-size="14" font-weight="700">A=${inputs[0]}</text>
              <text x="16" y="125" fill="${inputs[1] ? '#00f0ff' : '#8ea3c7'}" font-family="JetBrains Mono" font-size="14" font-weight="700">B=${inputs[1]}</text>
              <text x="16" y="200" fill="${inputs[2] ? '#00f0ff' : '#8ea3c7'}" font-family="JetBrains Mono" font-size="14" font-weight="700">C=${inputs[2]}</text>

              <rect x="175" y="42" width="90" height="54" rx="10" fill="#111a30" stroke="#00f0ff" stroke-width="2" />
              <text x="220" y="64" text-anchor="middle" fill="#8ea3c7" font-family="JetBrains Mono" font-size="10">G1 (A,B)</text>
              <text x="220" y="84" text-anchor="middle" fill="#ffb800" font-family="JetBrains Mono" font-size="15" font-weight="800">${gateChoices[0]}</text>

              <rect x="175" y="138" width="90" height="54" rx="10" fill="#111a30" stroke="#00f0ff" stroke-width="2" />
              <text x="220" y="160" text-anchor="middle" fill="#8ea3c7" font-family="JetBrains Mono" font-size="10">G2 (B,C)</text>
              <text x="220" y="180" text-anchor="middle" fill="#ffb800" font-family="JetBrains Mono" font-size="15" font-weight="800">${gateChoices[1]}</text>

              <rect x="345" y="92" width="90" height="54" rx="10" fill="#111a30" stroke="#00f0ff" stroke-width="2" />
              <text x="390" y="114" text-anchor="middle" fill="#8ea3c7" font-family="JetBrains Mono" font-size="10">G3 (OUT)</text>
              <text x="390" y="134" text-anchor="middle" fill="#ffb800" font-family="JetBrains Mono" font-size="15" font-weight="800">${gateChoices[2]}</text>

              <circle cx="500" cy="119" r="16" fill="${live.out ? '#00ff9d' : '#1b243b'}" stroke="${live.out ? '#00ff9d' : '#5c7099'}" stroke-width="2.5" />
              <text x="500" y="124" text-anchor="middle" fill="${live.out ? '#041019' : '#8ea3c7'}" font-family="JetBrains Mono" font-size="12" font-weight="800">${live.out}</text>
            </svg>
          `;

      container.innerHTML = `
        <div class="stage-progress">
          <span>CIRCUITS VERIFIED: <strong>${cIdx} / ${circuits.length}</strong></span>
          <div class="pip-row">
            ${circuits.map((_, i) => `<span class="pip ${i < cIdx ? 'done' : i === cIdx ? 'current' : ''}"></span>`).join('')}
          </div>
        </div>

        <div class="logic-layout">
          <div class="circuit-board">
            <h3 style="margin:0 0 6px;">${cir.title}</h3>
            <p style="margin:0 0 12px; color:var(--text-dim); font-size:0.88rem;">${cir.desc}</p>

            ${svgHtml}

            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-top:12px; padding-top:12px; border-top:1px solid rgba(255,255,255,0.08);">
              <div style="display:flex; gap:8px; align-items:center;">
                <span style="font-family:var(--font-mono); font-size:0.74rem; color:var(--text-dim);">TEST INPUTS:</span>
                ${['A', 'B', 'C']
                  .map(
                    (lbl, i) => `
                    <button type="button" class="mini-btn tap-btn-sm" data-toggle-in="${i}" style="padding:6px 10px; font-family:var(--font-mono); border-color:${inputs[i] ? 'var(--cyan)' : 'rgba(255,255,255,0.16)'}; color:${inputs[i] ? 'var(--cyan)' : 'var(--text-dim)'};">
                      ${lbl}=${inputs[i]}
                    </button>`
                  )
                  .join('')}
              </div>
              <div style="font-family:var(--font-mono); font-size:0.75rem; color:var(--text-dim);">
                Click gates below to cycle: AND / OR / XOR / NAND
              </div>
            </div>

            <div class="gate-controls">
              ${gateChoices
                .map(
                  (g, gi) => `
                  <button type="button" class="gate-slot-btn tap-btn" data-cycle-gate="${gi}">
                    <span style="font-size:0.7rem; color:var(--text-dim);">GATE ${gi + 1} (CLICK)</span>
                    <span class="g-name">${g}</span>
                  </button>`
                )
                .join('')}
              <button type="button" class="btn btn-primary tap-btn" id="l7-verify" style="margin-left:auto;">
                ⚡ VERIFY TRUTH TABLE
              </button>
            </div>
            <div id="l7-fb"></div>
          </div>

          <div class="panel-box">
            <div style="font-family:var(--font-mono); font-size:0.78rem; color:var(--cyan); margin-bottom:8px;">
              LIVE TRUTH TABLE (${rows.filter((r) => r.ok).length} / 8 MATCHING)
            </div>
            <table class="truth-table">
              <thead>
                <tr><th>A</th><th>B</th><th>C</th><th>YOURS</th><th>TARGET</th><th>OK?</th></tr>
              </thead>
              <tbody>
                ${rows
                  .map(
                    (r) => `
                    <tr class="${r.ok ? 'row-ok' : 'row-bad'}">
                      <td>${r.a}</td><td>${r.b}</td><td>${r.c}</td>
                      <td><strong>${r.yours}</strong></td>
                      <td><strong>${r.target}</strong></td>
                      <td>${r.ok ? '✅' : '❌'}</td>
                    </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;

      container.querySelectorAll('[data-toggle-in]').forEach((btn) => {
        btn.addEventListener('click', () => {
          window.CQAudio.click();
          const i = Number(btn.dataset.toggleIn);
          inputs[i] = inputs[i] ? 0 : 1;
          render();
        });
      });

      container.querySelectorAll('[data-cycle-gate]').forEach((btn) => {
        btn.addEventListener('click', () => {
          window.CQAudio.click();
          const gi = Number(btn.dataset.cycleGate);
          const nextIdx = (GATE_TYPES.indexOf(gateChoices[gi]) + 1) % GATE_TYPES.length;
          gateChoices[gi] = GATE_TYPES[nextIdx];
          render();
        });
      });

      container.querySelector('#l7-verify').addEventListener('click', () => {
        const fb = container.querySelector('#l7-fb');
        if (allMatch) {
          window.CQAudio.good();
          fb.innerHTML = `<div class="feedback-msg ok">✅ 8/8 Truth Table Rows Verified! Circuit Locked!</div>`;
          setTimeout(() => {
            cIdx++;
            if (cIdx >= circuits.length) {
              onComplete('Digital logic circuits verified! Only the Boss Server Room remains!');
            } else {
              gateChoices = [...circuits[cIdx].slots];
              render();
            }
          }, 800);
        } else {
          window.CQAudio.bad();
          if (registerWrong) registerWrong();
          const matched = rows.filter((r) => r.ok).length;
          fb.innerHTML = `<div class="feedback-msg err">Almost! Try again — ${matched}/8 rows match. Cycle the gates until all 8 rows turn green!</div>`;
        }
      });
    }

    render();
    return { unmount() {} };
  }
};
