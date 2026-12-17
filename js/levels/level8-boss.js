// Level 8: Escape the Server Room (Boss, 400 pts) — Fusion of Levels 1–7!
window.CQLevels = window.CQLevels || {};

window.CQLevels[8] = {
  mount(container, { onComplete, setHint, registerWrong, mode = 'beginner' }) {
    const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const { matchesAnswer } = window.CQState;

    if (mode === 'beginner') {
      const LOCKS = [
        { name: 'Emoji Wakeup', icon: '🧩' },
        { name: 'Door PIN', icon: '🔢' },
        { name: 'Fix & Order', icon: '🐛🔀' },
        { name: 'Floor Bot', icon: '🤖' },
        { name: 'Final Escape', icon: '⚡⌨️' }
      ];

      let lockIdx = 0;
      let timers = [];
      let typingTicker = null;

      // Stage 2 state
      let pinWrongCount = 0;
      let pinVal = '';

      // Stage 3 state
      let bBugFixed = false;
      let bJumble = ['Check green power light', 'Unlock server hallway', 'Turn cooling fans ON'];
      const bJumbleTarget = ['Turn cooling fans ON', 'Check green power light', 'Unlock server hallway'];

      // Stage 4 state (4x4 maze)
      const bWalls = ['0,0', '1,0', '2,2', '3,2'];
      const bPathCells = ['3,0', '3,1', '2,1', '1,1', '1,2', '1,3', '0,3'];
      const bGoal = { r: 0, c: 3 };
      let bQueue = [];
      let bBot = { r: 3, c: 0 };
      let bVisited = new Set(['3,0']);
      let bMazeRun = false;
      let bShowPath = false;
      let bMazeMsg = '';

      // Stage 5 state
      let bGate = 'OR';
      let bGateVerified = false;
      const FINAL_CMD = 'open("door")';
      let bTyped = '';
      let bStartMs = null;
      let bTimeLeft = 60;
      let bKeys = 0;
      let bErrs = 0;
      let bTypingDone = false;

      function cleanup() {
        timers.forEach((id) => clearTimeout(id));
        timers = [];
        if (typingTicker) {
          clearInterval(typingTicker);
          typingTicker = null;
        }
      }

      function headerHtml() {
        return `
          <div class="boss-locks">
            ${LOCKS.map(
              (l, i) => `
              <div class="boss-lock-card ${i < lockIdx ? 'unlocked' : i === lockIdx ? 'active' : ''}">
                <div style="font-size:1.1rem; margin-bottom:2px;">${i < lockIdx ? '🔓' : l.icon}</div>
                <div>STEP ${i + 1}/5</div>
                <div style="font-size:0.68rem; opacity:0.85;">${l.name}</div>
              </div>`
            ).join('')}
          </div>
        `;
      }

      function storyBox(text) {
        return `<div class="story-banner">📖 <span>${text}</span></div>`;
      }

      function renderBeginner() {
        if (lockIdx === 0) renderStep1();
        else if (lockIdx === 1) renderStep2();
        else if (lockIdx === 2) renderStep3();
        else if (lockIdx === 3) renderStep4();
        else renderStep5();
      }

      // STEP 1: Emoji Decoder
      function renderStep1() {
        setHint('A secret word or PIN that locks your phone or account is a Password!');
        const opts = ['Password', 'Bluetooth', 'Speaker', 'Screenshot'];
        container.innerHTML = `
          ${headerHtml()}
          ${storyBox('You step into the dark Server Room. The main screen flashes three icons — decode the everyday word to wake up the console!')}
          <div class="panel-box">
            <div class="emoji-display" style="margin-bottom:14px;">
              <div class="emoji-glyphs">🔒  🔑  📱</div>
              <div class="emoji-clue">A secret word or PIN that keeps your account safe from strangers.</div>
            </div>
            <div class="mc-grid">
              ${opts.map((o) => `<button type="button" class="mc-btn tap-btn" data-s1="${o}">${o}</button>`).join('')}
            </div>
            <div id="b8-fb"></div>
          </div>
        `;
        const fb = container.querySelector('#b8-fb');
        container.querySelectorAll('[data-s1]').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (btn.dataset.s1 === 'Password') {
              btn.classList.add('correct');
              window.CQAudio.good();
              fb.innerHTML = `<div class="feedback-msg ok">✅ Console awake! "Password" unlocked Step 1/5!</div>`;
              timers.push(setTimeout(() => { lockIdx = 1; renderBeginner(); }, 750));
            } else {
              btn.classList.add('wrong');
              window.CQAudio.bad();
              const pen = registerWrong ? registerWrong() : { deducted: 0 };
              const note = pen.deducted > 0 ? ` (-${pen.deducted} pts)` : '';
              fb.innerHTML = `<div class="feedback-msg err">Almost! Try again — think of the secret word you type to log in.${note}</div>`;
            }
          });
        });
      }

      // STEP 2: Password Cracker (3-digit PIN)
      function renderStep2() {
        setHint('A weekend has 2 days (Saturday + Sunday) and one day has 24 hours → 224!');
        const autoHint = 'Free Clue (after 2 tries): 2 days in a weekend + 24 hours in a day = 224!';
        container.innerHTML = `
          ${headerHtml()}
          ${storyBox('A glowing keypad blocks the backup server rack. Solve this quick daily-life clue to enter the 3-digit PIN!')}
          <div class="lock-card">
            <h3 style="margin:0 0 8px;">🔢 Step 2/5: Server Rack 3-Digit PIN</h3>
            <div class="clue-list">
              <div class="clue-pill">📌 Digit 1 = <strong>Days in a weekend</strong></div>
              <div class="clue-pill">📌 Digits 2 & 3 = <strong>Hours in one full day</strong></div>
            </div>
            <div class="pin-display">
              ${[0, 1, 2].map((i) => `<span class="pin-slot ${pinVal[i] ? 'filled' : ''}">${pinVal[i] || '•'}</span>`).join('')}
            </div>
            <form class="decoder-input-row" id="b8-p2-form" style="margin-bottom:12px;">
              <input type="text" inputmode="numeric" maxlength="6" class="terminal-input" id="b8-p2-in" value="${pinVal}" placeholder="3-digit PIN..." autocomplete="off" />
              <button type="submit" class="btn btn-primary tap-btn">UNLOCK 2/5 →</button>
            </form>
            <div class="keypad-grid">
              ${['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', 'CLR']
                .map((k) => `<button type="button" class="keypad-btn tap-btn" data-b8k="${k}">${k}</button>`)
                .join('')}
            </div>
            <div id="b8-p2-auto">${pinWrongCount >= 2 ? `<div class="feedback-msg info">💡 ${autoHint}</div>` : ''}</div>
            <div id="b8-fb"></div>
          </div>
        `;
        const input = container.querySelector('#b8-p2-in');
        const fb = container.querySelector('#b8-fb');

        function syncPin(v) {
          pinVal = v.replace(/\s+/g, '').slice(0, 3);
          input.value = pinVal;
          container.querySelectorAll('.pin-slot').forEach((s, i) => {
            s.textContent = pinVal[i] || '•';
            s.classList.toggle('filled', Boolean(pinVal[i]));
          });
        }

        input.addEventListener('input', () => syncPin(input.value));
        container.querySelectorAll('[data-b8k]').forEach((btn) => {
          btn.addEventListener('click', () => {
            window.CQAudio.click();
            const k = btn.dataset.b8k;
            if (k === 'CLR') syncPin('');
            else if (k === '⌫') syncPin(pinVal.slice(0, -1));
            else if (pinVal.length < 3) syncPin(pinVal + k);
          });
        });

        container.querySelector('#b8-p2-form').addEventListener('submit', (e) => {
          e.preventDefault();
          if (matchesAnswer(input.value, ['224'])) {
            window.CQAudio.good();
            fb.innerHTML = `<div class="feedback-msg ok">✅ Keypad Open! PIN 224 accepted!</div>`;
            timers.push(setTimeout(() => { lockIdx = 2; renderBeginner(); }, 750));
          } else {
            window.CQAudio.bad();
            pinWrongCount++;
            const pen = registerWrong ? registerWrong() : { deducted: 0 };
            const note = pen.deducted > 0 ? ` (-${pen.deducted} pts)` : '';
            if (pinWrongCount >= 2) {
              container.querySelector('#b8-p2-auto').innerHTML = `<div class="feedback-msg info">💡 ${autoHint}</div>`;
            }
            fb.innerHTML = `<div class="feedback-msg err">Almost! Try again — think: Saturday & Sunday (2), and 24 hours in a day.${note}</div>`;
          }
        });
      }

      // STEP 3: Bug Hunt + Code Jumble
      function renderStep3() {
        setHint('Part A: Tap line 2 (`prnit`) and change it to `print("Fans ON")`. Part B: Turn fans ON → Check green light → Unlock hallway!');
        container.innerHTML = `
          ${headerHtml()}
          ${storyBox('The cooling fan alarm is beeping! Fix the spelling typo in the short script, then put the 3 restart steps in order.')}
          <div class="jumble-grid">
            <div class="panel-box">
              <h3 style="margin:0 0 6px;">🐛 Part A: Fix the Typo</h3>
              <p style="color:var(--text-dim); font-size:0.88rem; margin:0 0 10px;">Tap the line with the misspelled command:</p>
              <div class="code-lines">
                <button type="button" class="code-line-btn tap-btn" data-b3line="0"><span class="ln">1</span><span>temp = "WARM"</span></button>
                <button type="button" class="code-line-btn tap-btn ${bBugFixed ? 'patched' : ''}" data-b3line="1"><span class="ln">2</span><span>${bBugFixed ? 'print("Fans ON")' : 'prnit("Fans ON")'}</span></button>
                <button type="button" class="code-line-btn tap-btn" data-b3line="2"><span class="ln">3</span><span>print("Cooling...")</span></button>
              </div>
              <div id="b3-bug-area" style="margin-top:10px;">
                ${
                  bBugFixed
                    ? `<div class="feedback-msg ok">✅ Fixed! "print" is now spelled right so the fans can start.</div>`
                    : `<div class="feedback-msg info">Tap the misspelled line above!</div>`
                }
              </div>
            </div>

            <div class="panel-box">
              <h3 style="margin:0 0 6px;">🔀 Part B: Put 3 Steps in Order</h3>
              <p style="color:var(--text-dim); font-size:0.88rem; margin:0 0 10px;">Tap ▲ / ▼ so the cooling restart runs in order:</p>
              <div class="jumble-list" style="min-height:auto;">
                ${bJumble
                  .map(
                    (line, i) => `
                    <div class="jumble-item">
                      <span><strong style="color:#5c7099; margin-right:6px;">Step ${i + 1}:</strong>${esc(line)}</span>
                      <div class="jumble-controls">
                        <button type="button" class="mini-btn tap-btn-sm" data-b3up="${i}" ${i === 0 ? 'disabled' : ''}>▲</button>
                        <button type="button" class="mini-btn tap-btn-sm" data-b3dn="${i}" ${i === bJumble.length - 1 ? 'disabled' : ''}>▼</button>
                      </div>
                    </div>`
                  )
                  .join('')}
              </div>
              <button type="button" class="btn btn-primary tap-btn" id="b3-check" style="margin-top:14px; width:100%;">
                UNLOCK 3/5 →
              </button>
              <div id="b3-fb"></div>
            </div>
          </div>
        `;

        container.querySelectorAll('[data-b3line]').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (bBugFixed) return;
            const ln = Number(btn.dataset.b3line);
            const area = container.querySelector('#b3-bug-area');
            if (ln === 1) {
              window.CQAudio.good();
              area.innerHTML = `
                <div style="font-family:var(--font-mono); font-size:0.75rem; color:var(--amber); margin-bottom:6px;">PICK THE FIXED LINE:</div>
                <div class="patch-options">
                  <button type="button" class="patch-btn tap-btn" data-b3fix="no">prnt("Fans ON")</button>
                  <button type="button" class="patch-btn tap-btn" data-b3fix="ok">print("Fans ON")</button>
                </div>
              `;
              area.querySelectorAll('[data-b3fix]').forEach((pb) => {
                pb.addEventListener('click', () => {
                  if (pb.dataset.b3fix === 'ok') {
                    window.CQAudio.good();
                    bBugFixed = true;
                    renderStep3();
                  } else {
                    window.CQAudio.bad();
                    if (registerWrong) registerWrong();
                  }
                });
              });
            } else {
              window.CQAudio.bad();
              if (registerWrong) registerWrong();
              area.innerHTML = `<div class="feedback-msg err">Almost! Try again — Line ${ln + 1} is spelled fine. Look at Line 2!</div>`;
            }
          });
        });

        container.querySelectorAll('[data-b3up]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const i = Number(btn.dataset.b3up);
            if (i > 0) {
              window.CQAudio.click();
              [bJumble[i - 1], bJumble[i]] = [bJumble[i], bJumble[i - 1]];
              renderStep3();
            }
          });
        });

        container.querySelectorAll('[data-b3dn]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const i = Number(btn.dataset.b3dn);
            if (i < bJumble.length - 1) {
              window.CQAudio.click();
              [bJumble[i + 1], bJumble[i]] = [bJumble[i], bJumble[i + 1]];
              renderStep3();
            }
          });
        });

        container.querySelector('#b3-check').addEventListener('click', () => {
          const fb = container.querySelector('#b3-fb');
          const okOrder = bJumble.every((l, i) => l === bJumbleTarget[i]);
          if (bBugFixed && okOrder) {
            window.CQAudio.good();
            fb.innerHTML = `<div class="feedback-msg ok">✅ Fans humming cleanly! Step 3/5 Unlocked!</div>`;
            timers.push(setTimeout(() => { lockIdx = 3; renderBeginner(); }, 750));
          } else {
            window.CQAudio.bad();
            const pen = registerWrong ? registerWrong() : { deducted: 0 };
            const note = pen.deducted > 0 ? ` (-${pen.deducted} pts)` : '';
            fb.innerHTML = `<div class="feedback-msg err">Almost! Try again — finish Part A (fix the typo) AND put Part B in order.${note}</div>`;
          }
        });
      }

      // STEP 4: Robot Maze (4x4, arrows only)
      function renderStep4() {
        setHint('Try: Right → Up → Up → Right → Right → Up (or click Show Path!).', { resetCharge: true, keepOpen: bShowPath });
        const ARROWS = [
          { id: 'U', dr: -1, dc: 0, label: '⬆️ Up', short: '⬆️' },
          { id: 'D', dr: 1, dc: 0, label: '⬇️ Down', short: '⬇️' },
          { id: 'L', dr: 0, dc: -1, label: '⬅️ Left', short: '⬅️' },
          { id: 'R', dr: 0, dc: 1, label: '➡️ Right', short: '➡️' }
        ];

        let cells = '';
        for (let r = 0; r < 4; r++) {
          for (let c = 0; c < 4; c++) {
            const ks = `${r},${c}`;
            const isW = bWalls.includes(ks);
            const isB = bBot.r === r && bBot.c === c;
            const isG = r === bGoal.r && c === bGoal.c;
            const isHP = bShowPath && bPathCells.includes(ks) && !isB && !isG;
            let cls = 'maze-cell';
            if (isW) cls += ' wall';
            else if (isG) cls += ' goal';
            else if (isHP) cls += ' hint-path';
            else if (bVisited.has(ks)) cls += ' visited';
            let content = '';
            if (isB) content = `<div class="bot-avatar">🤖</div>`;
            else if (isW) content = '🖥️';
            else if (isG) content = '🔌';
            else if (isHP) content = '✨';
            cells += `<div class="${cls}">${content}</div>`;
          }
        }

        container.innerHTML = `
          ${headerHtml()}
          ${storyBox('The emergency power switch is across the room! Use the arrow buttons to send your helper robot to the 🔌 plug.')}
          <div class="maze-layout">
            <div class="maze-board" style="grid-template-columns: repeat(4, minmax(48px, 56px));">${cells}</div>
            <div class="panel-box">
              <h3 style="margin:0 0 6px;">🤖 Step 4/5: Helper Robot</h3>
              <p style="margin:0 0 10px; color:var(--text-dim); font-size:0.88rem;">
                Tap arrows to reach 🔌. Unlimited retries — hitting a server rack resets the robot right away!
              </p>
              <div class="dpad-grid">
                ${ARROWS.map((a) => `<button type="button" class="cmd-btn tap-btn" data-b4a="${a.id}" ${bMazeRun ? 'disabled' : ''}>${a.label}</button>`).join('')}
              </div>
              <div class="program-queue" style="margin-top:12px;">
                ${
                  bQueue.length === 0
                    ? `<span style="color:var(--text-dim); font-size:0.84rem;">Tap arrow buttons above...</span>`
                    : bQueue.map((a, i) => `<span class="prog-pill"><span>${i + 1}. ${a.short}</span>${bMazeRun ? '' : `<button type="button" data-b4x="${i}">✕</button>`}</span>`).join('')
                }
              </div>
              <div style="display:flex; gap:10px; flex-wrap:wrap;">
                <button type="button" class="btn btn-primary tap-btn" id="b4b-run" ${bMazeRun || bQueue.length === 0 ? 'disabled' : ''}>▶ MOVE ROBOT</button>
                <button type="button" class="btn btn-outline tap-btn" id="b4b-path">${bShowPath ? '🧭 Path Shown' : '🧭 Show Path (-10 pts)'}</button>
                <button type="button" class="btn btn-ghost tap-btn" id="b4b-clear" ${bMazeRun || bQueue.length === 0 ? 'disabled' : ''}>🗑 Clear</button>
              </div>
              <div id="b4b-fb">${bMazeMsg}</div>
            </div>
          </div>
        `;

        container.querySelectorAll('[data-b4a]').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (bMazeRun) return;
            window.CQAudio.click();
            bQueue.push(ARROWS.find((a) => a.id === btn.dataset.b4a));
            bMazeMsg = '';
            renderStep4();
          });
        });

        container.querySelectorAll('[data-b4x]').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (bMazeRun) return;
            window.CQAudio.click();
            bQueue.splice(Number(btn.dataset.b4x), 1);
            renderStep4();
          });
        });

        container.querySelector('#b4b-clear').addEventListener('click', () => {
          if (bMazeRun) return;
          bQueue = [];
          bBot = { r: 3, c: 0 };
          bVisited = new Set(['3,0']);
          bMazeMsg = '';
          renderStep4();
        });

        container.querySelector('#b4b-path').addEventListener('click', () => {
          window.CQAudio.click();
          if (!bShowPath) {
            bShowPath = true;
            const hintBtn = document.getElementById('btn-hint');
            const banner = document.getElementById('hint-banner');
            if (hintBtn && banner && banner.hidden) hintBtn.click();
          } else {
            bShowPath = false;
          }
          renderStep4();
        });

        container.querySelector('#b4b-run').addEventListener('click', () => {
          cleanup();
          bBot = { r: 3, c: 0 };
          bVisited = new Set(['3,0']);
          bMazeRun = true;
          bMazeMsg = `<div class="feedback-msg info">🤖 Robot moving...</div>`;
          renderStep4();

          let sp = 0;
          function tick() {
            if (sp >= bQueue.length) {
              bMazeRun = false;
              if (bBot.r === bGoal.r && bBot.c === bGoal.c) {
                window.CQAudio.good();
                bMazeMsg = `<div class="feedback-msg ok">✅ Power switch flipped! One final door left!</div>`;
                renderStep4();
                timers.push(setTimeout(() => { lockIdx = 4; renderBeginner(); }, 750));
              } else {
                window.CQAudio.bad();
                if (registerWrong) registerWrong();
                bBot = { r: 3, c: 0 };
                bVisited = new Set(['3,0']);
                bMazeMsg = `<div class="feedback-msg err">Almost! Try again — didn't reach 🔌 yet. Robot reset at Start.</div>`;
                renderStep4();
              }
              return;
            }
            const arrow = bQueue[sp++];
            const nr = bBot.r + arrow.dr;
            const nc = bBot.c + arrow.dc;
            const ks = `${nr},${nc}`;
            if (nr < 0 || nr >= 4 || nc < 0 || nc >= 4 || bWalls.includes(ks)) {
              window.CQAudio.bad();
              if (registerWrong) registerWrong();
              bMazeRun = false;
              bBot = { r: 3, c: 0 };
              bVisited = new Set(['3,0']);
              bMazeMsg = `<div class="feedback-msg err">Almost! Try again — bumped a server rack and reset at Start.</div>`;
              renderStep4();
              return;
            }
            bBot.r = nr;
            bBot.c = nc;
            bVisited.add(ks);
            window.CQAudio.step();
            if (nr === bGoal.r && nc === bGoal.c) sp = bQueue.length;
            renderStep4();
            timers.push(setTimeout(tick, 240));
          }
          timers.push(setTimeout(tick, 180));
        });
      }

      // STEP 5: Easy Logic Gate + Short Typing Escape
      function renderStep5() {
        cleanup();
        setHint('First pick `AND` (both keys must be ON), then type `open("door")` carefully without pasting!');

        function stats() {
          if (!bStartMs) return { wpm: 0, acc: 100 };
          const mins = Math.max((Date.now() - bStartMs) / 60000, 1 / 60);
          let ok = 0;
          for (let i = 0; i < bTyped.length; i++) if (bTyped[i] === FINAL_CMD[i]) ok++;
          return {
            wpm: Math.round(ok / 5 / mins),
            acc: bKeys === 0 ? 100 : Math.max(0, Math.round(((bKeys - bErrs) / bKeys) * 100))
          };
        }

        function codeHtml() {
          let h = '';
          for (let i = 0; i < FINAL_CMD.length; i++) {
            const ch = esc(FINAL_CMD[i]);
            if (i < bTyped.length) h += `<span class="${bTyped[i] === FINAL_CMD[i] ? 'ch-done' : 'ch-err'}">${ch}</span>`;
            else if (i === bTyped.length) h += `<span class="ch-curr">${ch}</span>`;
            else h += `<span class="ch-todo">${ch}</span>`;
          }
          return h;
        }

        container.innerHTML = `
          ${headerHtml()}
          ${storyBox('You reached the Blast Door! Set the safety switch so BOTH keys are needed (AND), then type the short exit command to escape!')}
          <div class="panel-box">
            <h3 style="margin:0 0 8px;">⚡ Step 5A: Blast Door Safety Switch</h3>
            <p style="color:var(--text-dim); margin:0 0 10px; font-size:0.9rem;">
              The heavy door should ONLY open when <strong>BOTH</strong> Key A AND Key B are ON:
            </p>
            <div style="display:flex; gap:10px; flex-wrap:wrap; align-items:center; margin-bottom:14px;">
              ${['AND', 'OR', 'NOT']
                .map(
                  (g) => `
                  <button type="button" class="gate-slot-btn tap-btn ${bGate === g ? 'selected-gate' : ''}" data-b5g="${g}" ${bGateVerified ? 'disabled' : ''}>
                    <span class="g-name">${g}</span>
                  </button>`
                )
                .join('')}
              <button type="button" class="btn btn-outline tap-btn" id="b5-gate-btn" ${bGateVerified ? 'disabled' : ''}>
                ${bGateVerified ? '✅ Switch Ready!' : 'Check Switch'}
              </button>
            </div>
            <div id="b5-gate-fb">${bGateVerified ? `<div class="feedback-msg ok">✅ AND selected — both keys required! Now type the escape command below!</div>` : ''}</div>

            <div style="margin-top:16px; opacity:${bGateVerified ? '1' : '0.45'};">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
                <h3 style="margin:0;">⌨️ Step 5B: Type the Exit Command</h3>
                <span style="font-family:var(--font-mono); font-size:0.78rem; color:var(--emerald);">≥ 90% ACCURACY IN 60s</span>
              </div>
              <div class="typing-hud">
                <div class="t-stat"><span class="t-stat-label">SPEED</span><span class="t-stat-val" id="b5b-wpm">0 WPM</span></div>
                <div class="t-stat"><span class="t-stat-label">ACCURACY</span><span class="t-stat-val" id="b5b-acc">100%</span></div>
                <div class="t-stat"><span class="t-stat-label">TIME LEFT</span><span class="t-stat-val" id="b5b-time" style="color:var(--amber);">${bTimeLeft}s</span></div>
                <div class="t-stat"><span class="t-stat-label">LOCKS</span><span class="t-stat-val" style="color:var(--emerald);">4 / 5</span></div>
              </div>
              <div class="typing-box" id="b5b-box" tabindex="0">
                <div id="b5b-code">${codeHtml()}</div>
                <input type="text" class="typing-hidden-input" id="b5b-in" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" ${bGateVerified ? '' : 'disabled'} />
              </div>
              <div style="margin-top:10px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                <span style="font-size:0.84rem; color:var(--text-dim);">Tap the box and type <code>open("door")</code> (no copy-paste).</span>
                <button type="button" class="btn btn-sm btn-outline tap-btn" id="b5b-reset" ${bGateVerified ? '' : 'disabled'}>↺ Restart</button>
              </div>
              <div id="b5b-fb"></div>
            </div>
          </div>
        `;

        container.querySelectorAll('[data-b5g]').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (bGateVerified) return;
            window.CQAudio.click();
            bGate = btn.dataset.b5g;
            renderStep5();
          });
        });

        container.querySelector('#b5-gate-btn').addEventListener('click', () => {
          const gfb = container.querySelector('#b5-gate-fb');
          if (bGate === 'AND') {
            window.CQAudio.good();
            bGateVerified = true;
            renderStep5();
          } else {
            window.CQAudio.bad();
            if (registerWrong) registerWrong();
            gfb.innerHTML = `<div class="feedback-msg err">Almost! Try again — which gate needs BOTH switches ON?</div>`;
          }
        });

        if (!bGateVerified) return;

        const box = container.querySelector('#b5b-box');
        const input = container.querySelector('#b5b-in');
        const fb = container.querySelector('#b5b-fb');

        box.addEventListener('click', () => input.focus());
        input.focus();

        input.addEventListener('paste', (e) => {
          e.preventDefault();
          window.CQAudio.bad();
          fb.innerHTML = `<div class="feedback-msg err">No copy-pasting! Please type the short command yourself.</div>`;
        });

        function refresh() {
          const { wpm, acc } = stats();
          const w = container.querySelector('#b5b-wpm');
          const a = container.querySelector('#b5b-acc');
          const t = container.querySelector('#b5b-time');
          const c = container.querySelector('#b5b-code');
          if (w) w.textContent = `${wpm} WPM`;
          if (a) a.textContent = `${acc}%`;
          if (t) t.textContent = `${bTimeLeft}s`;
          if (c) c.innerHTML = codeHtml();
        }

        container.querySelector('#b5b-reset').addEventListener('click', () => {
          cleanup();
          bTyped = '';
          bStartMs = null;
          bTimeLeft = 60;
          bKeys = 0;
          bErrs = 0;
          bTypingDone = false;
          renderStep5();
        });

        input.addEventListener('input', () => {
          if (bTypingDone) return;
          const val = input.value;
          if (!bStartMs && val.length > 0) {
            bStartMs = Date.now();
            typingTicker = setInterval(() => {
              bTimeLeft = Math.max(0, 60 - Math.floor((Date.now() - bStartMs) / 1000));
              refresh();
              if (bTimeLeft <= 0) {
                cleanup();
                bTypingDone = true;
                input.disabled = true;
                window.CQAudio.bad();
                if (registerWrong) registerWrong();
                fb.innerHTML = `<div class="feedback-msg err">Almost! Time's up — hit Restart to try again!</div>`;
              }
            }, 250);
          }

          if (val.length > bTyped.length) {
            bKeys++;
            if (val[val.length - 1] === FINAL_CMD[val.length - 1]) window.CQAudio.type();
            else {
              bErrs++;
              window.CQAudio.bad();
            }
          }

          bTyped = val.slice(0, FINAL_CMD.length);
          input.value = bTyped;
          refresh();

          if (bTyped === FINAL_CMD) {
            cleanup();
            bTypingDone = true;
            input.disabled = true;
            const { wpm, acc } = stats();
            if (acc >= 90) {
              window.CQAudio.victory();
              fb.innerHTML = `
                <div class="success-anim-card">
                  <span class="anim-pop">🔓</span>
                  <div>
                    <strong>BLAST DOORS OPEN! FREEDOM!</strong>
                    <div>Escaped at ${wpm} WPM with ${acc}% accuracy! Opening your Trophy Report...</div>
                  </div>
                </div>
              `;
              timers.push(setTimeout(() => onComplete(`You escaped the Server Room (${wpm} WPM, ${acc}% accuracy)!`), 1300));
            } else {
              window.CQAudio.bad();
              if (registerWrong) registerWrong();
              fb.innerHTML = `<div class="feedback-msg err">Almost! Accuracy was ${acc}% (need ≥ 90%). Hit Restart and take your time!</div>`;
            }
          }
        });
      }

      renderBeginner();
      return {
        unmount() {
          cleanup();
        },
        nextHint() {
          if (lockIdx === 3) {
            bShowPath = true;
            renderStep4();
          }
          return true;
        }
      };
    }

    // PRO MODE: Original 5 Boss Server Room Fusion Locks
    const LOCKS = [
      { name: 'Emoji + Passkey', icon: '🧩🔐' },
      { name: 'Bug + Jumble', icon: '🐛🔀' },
      { name: 'Logic Circuit', icon: '⚡' },
      { name: 'Server Drone', icon: '🤖' },
      { name: 'Overload Typer', icon: '⌨️' }
    ];

    let lockIdx = 0;
    let timers = [];
    let typingInterval = null;

    let bugPatched = false;
    let jumbleLines = ['  doorOpen = true;', 'let doorOpen = false;', 'return doorOpen;', '}', 'if (auth === 200) {'];
    const jumbleTarget = ['let doorOpen = false;', 'if (auth === 200) {', '  doorOpen = true;', '}', 'return doorOpen;'];

    let gateChoices = ['AND', 'OR'];
    let testIn = [1, 1, 0];

    const DIRS = [
      { dr: -1, dc: 0, arrow: '⬆️' },
      { dr: 0, dc: 1, arrow: '➡️' },
      { dr: 1, dc: 0, arrow: '⬇️' },
      { dr: 0, dc: -1, arrow: '⬅️' }
    ];
    let queue = [];
    let bot = { r: 4, c: 4, dir: 0 };
    let hasKey = false;
    let visited = new Set(['4,4']);
    let mazeRunning = false;
    let mazeMsg = '';

    const BOSS_PAYLOAD = 'mainframe.override({ locks: [1,2,3,4,5], escape: true });';
    let typed = '';
    let tStart = null;
    let totalKeys = 0;
    let errKeys = 0;

    function cleanupTimers() {
      timers.forEach((id) => clearTimeout(id));
      timers = [];
      if (typingInterval) {
        clearInterval(typingInterval);
        typingInterval = null;
      }
    }

    function evalGate(type, x, y) {
      if (type === 'AND') return x & y;
      if (type === 'OR') return x | y;
      if (type === 'XOR') return x ^ y;
      if (type === 'NAND') return (x & y) ^ 1;
      return 0;
    }

    function renderLockHeader() {
      return `
        <div class="boss-locks">
          ${LOCKS.map(
            (l, i) => `
            <div class="boss-lock-card ${i < lockIdx ? 'unlocked' : i === lockIdx ? 'active' : ''}">
              <div style="font-size:1.1rem; margin-bottom:2px;">${i < lockIdx ? '🔓' : l.icon}</div>
              <div>LOCK ${i + 1}/5</div>
              <div style="font-size:0.68rem; opacity:0.85;">${l.name}</div>
            </div>`
          ).join('')}
        </div>
      `;
    }

    function render() {
      if (lockIdx === 0) renderLock1();
      else if (lockIdx === 1) renderLock2();
      else if (lockIdx === 2) renderLock3();
      else if (lockIdx === 3) renderLock4();
      else renderLock5();
    }

    function renderLock1() {
      setHint('Index 2 in [🍎, 🍌, 🍒, 🍇] is CHERRY! Binary 1010 = 8 + 2 = 10. Combine: `CHERRY10!`');
      container.innerHTML = `
        ${renderLockHeader()}
        <div class="panel-box">
          <h3 style="margin:0 0 6px;">🧩🔐 Blast Lock 1/5: Emoji Array + Passkey Forge</h3>
          <p style="color:var(--text-dim); margin:0 0 12px;">
            Decode the emoji array index AND binary value, then forge a passkey matching all live assertions:
          </p>
          <div class="emoji-display" style="padding:14px; margin-bottom:12px;">
            <div class="emoji-glyphs" style="font-size:2rem;">🍎 &nbsp; 🍌 &nbsp; 🍒 &nbsp; 🍇</div>
            <pre class="code-block" style="text-align:left; margin-top:8px;">fruits = ["APPLE", "BANANA", "CHERRY", "GRAPE"]
token = fruits[2] + str(0b1010) + "!"</pre>
          </div>
          <div class="decoder-input-row" style="margin:12px 0;">
            <input type="text" class="terminal-input" id="b1-in" placeholder="Enter decoded root passkey..." autocomplete="off" />
            <button type="button" class="btn btn-primary tap-btn" id="b1-btn">UNLOCK 1/5 →</button>
          </div>
          <div class="rule-checklist" id="b1-rules"></div>
          <div id="b1-fb"></div>
        </div>
      `;

      const input = container.querySelector('#b1-in');
      const rulesEl = container.querySelector('#b1-rules');
      const fb = container.querySelector('#b1-fb');
      const checks = [
        { label: 'Starts with fruits[2] ("CHERRY")', fn: (s) => s.toUpperCase().startsWith('CHERRY') },
        { label: 'Contains decimal value of 0b1010 ("10")', fn: (s) => s.includes('10') },
        { label: 'Ends with "!" and exact length is 9', fn: (s) => s.endsWith('!') && s.length === 9 }
      ];

      function update() {
        const v = input.value.trim().replace(/\s+/g, '');
        rulesEl.innerHTML = checks
          .map((c) => {
            const ok = c.fn(v);
            return `<div class="rule-check ${ok ? 'pass' : ''}"><span>${ok ? '✅' : '⬜'}</span><span>${c.label}</span></div>`;
          })
          .join('');
        return checks.every((c) => c.fn(v));
      }

      input.addEventListener('input', () => {
        window.CQAudio.type();
        update();
      });

      container.querySelector('#b1-btn').addEventListener('click', () => {
        if (matchesAnswer(input.value, ['cherry10!'])) {
          window.CQAudio.good();
          fb.innerHTML = `<div class="feedback-msg ok">✅ Lock 1/5 Breached!</div>`;
          timers.push(setTimeout(() => { lockIdx = 1; render(); }, 650));
        } else {
          window.CQAudio.bad();
          if (registerWrong) registerWrong();
          fb.innerHTML = `<div class="feedback-msg err">Almost! Try again — check fruits[2] ("CHERRY") + 0b1010 (10) + "!".</div>`;
        }
      });

      update();
      input.focus();
    }

    function renderLock2() {
      setHint('Part A: Click line 2 (`if (overheat = true)`) and fix to `===`. Part B: `let doorOpen = false;` -> `if (auth === 200) {` -> `  doorOpen = true;` -> `}` -> `return doorOpen;`');
      container.innerHTML = `
        ${renderLockHeader()}
        <div class="jumble-grid">
          <div class="panel-box">
            <h3 style="margin:0 0 6px;">🐛 Part A: Patch Thermal Bug</h3>
            <p style="color:var(--text-dim); font-size:0.86rem; margin:0 0 10px;">
              Server cooling is stuck! Click the buggy line and apply the patch:
            </p>
            <div class="code-lines">
              <button type="button" class="code-line-btn tap-btn" data-b2-line="0"><span class="ln">1</span><span>function coolCore(overheat) {</span></button>
              <button type="button" class="code-line-btn tap-btn ${bugPatched ? 'patched' : ''}" data-b2-line="1"><span class="ln">2</span><span>${bugPatched ? '  if (overheat === true) {' : '  if (overheat = true) {'}</span></button>
              <button type="button" class="code-line-btn tap-btn" data-b2-line="2"><span class="ln">3</span><span>    return "FANS_MAX";</span></button>
              <button type="button" class="code-line-btn tap-btn" data-b2-line="3"><span class="ln">4</span><span>  } return "IDLE";</span></button>
              <button type="button" class="code-line-btn tap-btn" data-b2-line="4"><span class="ln">5</span><span>}</span></button>
            </div>
            <div id="b2-bug-area" style="margin-top:10px;">
              ${
                bugPatched
                  ? `<div class="feedback-msg ok">✅ Thermal sensor bug patched! Now finish Part B →</div>`
                  : `<div class="feedback-msg info">Click the assignment-instead-of-comparison bug above!</div>`
              }
            </div>
          </div>

          <div class="panel-box">
            <h3 style="margin:0 0 6px;">🔀 Part B: Unjumble Door Script</h3>
            <p style="color:var(--text-dim); font-size:0.86rem; margin:0 0 10px;">
              Arrange the 5 override lines in valid execution order:
            </p>
            <div class="jumble-list">
              ${jumbleLines
                .map(
                  (line, i) => `
                  <div class="jumble-item">
                    <span><strong style="color:#5c7099; margin-right:6px;">${i + 1}.</strong>${esc(line)}</span>
                    <div class="jumble-controls">
                      <button type="button" class="mini-btn tap-btn-sm" data-jup="${i}" ${i === 0 ? 'disabled' : ''}>▲</button>
                      <button type="button" class="mini-btn tap-btn-sm" data-jdn="${i}" ${i === jumbleLines.length - 1 ? 'disabled' : ''}>▼</button>
                    </div>
                  </div>`
                )
                .join('')}
            </div>
            <button type="button" class="btn btn-primary tap-btn" id="b2-verify" style="margin-top:14px; width:100%;">
              UNLOCK 2/5 →
            </button>
            <div id="b2-fb"></div>
          </div>
        </div>
      `;

      container.querySelectorAll('[data-b2-line]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (bugPatched) return;
          const l = Number(btn.dataset.b2Line);
          const area = container.querySelector('#b2-bug-area');
          if (l === 1) {
            window.CQAudio.good();
            area.innerHTML = `
              <div style="font-family:var(--font-mono); font-size:0.76rem; color:var(--amber); margin-bottom:6px;">SELECT PATCH FOR LINE 2:</div>
              <div class="patch-options">
                <button type="button" class="patch-btn tap-btn" data-b2-fix="no">  if (overheat = false) {</button>
                <button type="button" class="patch-btn tap-btn" data-b2-fix="ok">  if (overheat === true) {</button>
                <button type="button" class="patch-btn tap-btn" data-b2-fix="no">  if (overheat !== true) {</button>
              </div>
            `;
            area.querySelectorAll('[data-b2-fix]').forEach((pBtn) => {
              pBtn.addEventListener('click', () => {
                if (pBtn.dataset.b2Fix === 'ok') {
                  window.CQAudio.good();
                  bugPatched = true;
                  renderLock2();
                } else {
                  window.CQAudio.bad();
                  if (registerWrong) registerWrong();
                }
              });
            });
          } else {
            window.CQAudio.bad();
            if (registerWrong) registerWrong();
            area.innerHTML = `<div class="feedback-msg err">Almost! Try again — Line ${l + 1} is fine. Look for single \`=\` inside an \`if\`.</div>`;
          }
        });
      });

      container.querySelectorAll('[data-jup]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const i = Number(btn.dataset.jup);
          if (i > 0) {
            window.CQAudio.click();
            [jumbleLines[i - 1], jumbleLines[i]] = [jumbleLines[i], jumbleLines[i - 1]];
            renderLock2();
          }
        });
      });

      container.querySelectorAll('[data-jdn]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const i = Number(btn.dataset.jdn);
          if (i < jumbleLines.length - 1) {
            window.CQAudio.click();
            [jumbleLines[i + 1], jumbleLines[i]] = [jumbleLines[i], jumbleLines[i + 1]];
            renderLock2();
          }
        });
      });

      container.querySelector('#b2-verify').addEventListener('click', () => {
        const fb = container.querySelector('#b2-fb');
        const jumbleOk = jumbleLines.every((l, i) => l === jumbleTarget[i]);
        if (bugPatched && jumbleOk) {
          window.CQAudio.good();
          fb.innerHTML = `<div class="feedback-msg ok">✅ Lock 2/5 Breached! Cooling & Override restored!</div>`;
          timers.push(setTimeout(() => { lockIdx = 2; render(); }, 700));
        } else {
          window.CQAudio.bad();
          if (registerWrong) registerWrong();
          fb.innerHTML = `<div class="feedback-msg err">Almost! Try again — make sure BOTH Part A is patched AND Part B lines are in order!</div>`;
        }
      });
    }

    function renderLock3() {
      setHint('Wire Gate 1 = `NAND` and Gate 2 = `XOR` so OUT = (A NAND B) XOR C.');
      const GATE_TYPES = ['AND', 'OR', 'XOR', 'NAND'];
      const targetFn = (a, b, c) => ((a & b) ^ 1) ^ c;
      const w1Live = evalGate(gateChoices[0], testIn[0], testIn[1]);
      const outLive = evalGate(gateChoices[1], w1Live, testIn[2]);

      const rows = [];
      let allMatch = true;
      for (let a = 0; a <= 1; a++) {
        for (let b = 0; b <= 1; b++) {
          for (let c = 0; c <= 1; c++) {
            const w1 = evalGate(gateChoices[0], a, b);
            const yours = evalGate(gateChoices[1], w1, c);
            const target = targetFn(a, b, c);
            const ok = yours === target;
            if (!ok) allMatch = false;
            rows.push({ a, b, c, yours, target, ok });
          }
        }
      }

      container.innerHTML = `
        ${renderLockHeader()}
        <div class="logic-layout">
          <div class="circuit-board">
            <h3 style="margin:0 0 6px;">⚡ Blast Lock 3/5: Server Relay Circuit</h3>
            <p style="margin:0 0 10px; color:var(--text-dim); font-size:0.88rem;">
              Match the target Blast Door truth table: <code>OUT = (A ? B) ? C</code>
            </p>
            <svg class="circuit-svg" viewBox="0 0 520 210">
              <path class="wire-path ${testIn[0] ? 'active' : ''}" d="M 55 45 L 155 45 L 155 70 L 185 70" />
              <path class="wire-path ${testIn[1] ? 'active' : ''}" d="M 55 105 L 155 105 L 155 90 L 185 90" />
              <path class="wire-path ${w1Live ? 'active' : ''}" d="M 275 80 L 330 80 L 330 110 L 355 110" />
              <path class="wire-path ${testIn[2] ? 'active' : ''}" d="M 55 170 L 330 170 L 330 135 L 355 135" />
              <path class="wire-path ${outLive ? 'active' : ''}" d="M 445 122 L 485 122" />
              <text x="18" y="50" fill="${testIn[0] ? '#00f0ff' : '#8ea3c7'}" font-family="JetBrains Mono" font-size="14" font-weight="700">A=${testIn[0]}</text>
              <text x="18" y="110" fill="${testIn[1] ? '#00f0ff' : '#8ea3c7'}" font-family="JetBrains Mono" font-size="14" font-weight="700">B=${testIn[1]}</text>
              <text x="18" y="175" fill="${testIn[2] ? '#00f0ff' : '#8ea3c7'}" font-family="JetBrains Mono" font-size="14" font-weight="700">C=${testIn[2]}</text>
              <rect x="185" y="54" width="90" height="52" rx="10" fill="#111a30" stroke="#00f0ff" stroke-width="2" />
              <text x="230" y="75" text-anchor="middle" fill="#8ea3c7" font-family="JetBrains Mono" font-size="10">GATE 1</text>
              <text x="230" y="95" text-anchor="middle" fill="#ffb800" font-family="JetBrains Mono" font-size="15" font-weight="800">${gateChoices[0]}</text>
              <rect x="355" y="96" width="90" height="52" rx="10" fill="#111a30" stroke="#00f0ff" stroke-width="2" />
              <text x="400" y="117" text-anchor="middle" fill="#8ea3c7" font-family="JetBrains Mono" font-size="10">GATE 2</text>
              <text x="400" y="137" text-anchor="middle" fill="#ffb800" font-family="JetBrains Mono" font-size="15" font-weight="800">${gateChoices[1]}</text>
              <circle cx="497" cy="122" r="15" fill="${outLive ? '#00ff9d' : '#1b243b'}" stroke="${outLive ? '#00ff9d' : '#5c7099'}" stroke-width="2.5" />
              <text x="497" y="127" text-anchor="middle" fill="${outLive ? '#041019' : '#8ea3c7'}" font-family="JetBrains Mono" font-size="12" font-weight="800">${outLive}</text>
            </svg>
            <div class="gate-controls">
              ${gateChoices
                .map(
                  (g, gi) => `
                  <button type="button" class="gate-slot-btn tap-btn" data-bgate="${gi}">
                    <span style="font-size:0.7rem; color:var(--text-dim);">GATE ${gi + 1}</span>
                    <span class="g-name">${g}</span>
                  </button>`
                )
                .join('')}
              <button type="button" class="btn btn-primary tap-btn" id="b3-verify" style="margin-left:auto;">UNLOCK 3/5 →</button>
            </div>
            <div id="b3-fb"></div>
          </div>
          <div class="panel-box">
            <div style="font-family:var(--font-mono); font-size:0.76rem; color:var(--cyan); margin-bottom:6px;">
              TRUTH TABLE (${rows.filter((r) => r.ok).length}/8 MATCH)
            </div>
            <table class="truth-table">
              <thead><tr><th>A</th><th>B</th><th>C</th><th>YOURS</th><th>TARGET</th><th>OK</th></tr></thead>
              <tbody>
                ${rows.map((r) => `<tr class="${r.ok ? 'row-ok' : 'row-bad'}"><td>${r.a}</td><td>${r.b}</td><td>${r.c}</td><td>${r.yours}</td><td>${r.target}</td><td>${r.ok ? '✅' : '❌'}</td></tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;

      container.querySelectorAll('[data-bgate]').forEach((btn) => {
        btn.addEventListener('click', () => {
          window.CQAudio.click();
          const gi = Number(btn.dataset.bgate);
          gateChoices[gi] = GATE_TYPES[(GATE_TYPES.indexOf(gateChoices[gi]) + 1) % GATE_TYPES.length];
          renderLock3();
        });
      });

      container.querySelector('#b3-verify').addEventListener('click', () => {
        const fb = container.querySelector('#b3-fb');
        if (allMatch) {
          window.CQAudio.good();
          fb.innerHTML = `<div class="feedback-msg ok">✅ Lock 3/5 Breached! Relay Circuit Synchronized!</div>`;
          timers.push(setTimeout(() => { lockIdx = 3; render(); }, 650));
        } else {
          window.CQAudio.bad();
          if (registerWrong) registerWrong();
          fb.innerHTML = `<div class="feedback-msg err">Almost! Try again — cycle Gate 1 & Gate 2 until all 8 rows turn green!</div>`;
        }
      });
    }

    function renderLock4() {
      setHint('From bottom-right facing UP: `2x MOVE` (grabs 🔑) -> `LEFT` -> `2x MOVE` (crosses laser) -> `RIGHT` -> `2x MOVE` (hits 🔌)!');
      const walls = ['3,3', '3,2', '3,1', '1,4', '1,3', '1,1', '0,4'];
      const keyPos = { r: 2, c: 4 };
      const laserPos = { r: 2, c: 2 };
      const goalPos = { r: 0, c: 2 };
      const COMMANDS = [
        { id: 'M1', label: 'MOVE (1)', steps: ['M'], loop: false },
        { id: 'M2', label: 'REPEAT 2x { MOVE }', steps: ['M', 'M'], loop: true },
        { id: 'L', label: 'TURN LEFT ↺', steps: ['L'], loop: false },
        { id: 'R', label: 'TURN RIGHT ↻', steps: ['R'], loop: false }
      ];

      let cells = '';
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 5; c++) {
          const ks = `${r},${c}`;
          const isW = walls.includes(ks);
          const isB = bot.r === r && bot.c === c;
          const isK = r === keyPos.r && c === keyPos.c && !hasKey;
          const isL = r === laserPos.r && c === laserPos.c;
          const isG = r === goalPos.r && c === goalPos.c;
          let cls = 'maze-cell';
          if (isW) cls += ' wall';
          else if (isG) cls += ' goal';
          else if (isL) cls += hasKey ? ' laser-open' : ' laser-locked';
          else if (visited.has(ks)) cls += ' visited';
          let content = '';
          if (isB) content = `<div class="bot-avatar">🤖<span style="font-size:0.62rem; position:absolute; bottom:-4px; right:-4px;">${DIRS[bot.dir].arrow}</span></div>`;
          else if (isW) content = '🖥️';
          else if (isK) content = '🔑';
          else if (isL) content = hasKey ? '🟩' : '🟥';
          else if (isG) content = '🔌';
          cells += `<div class="${cls}">${content}</div>`;
        }
      }

      container.innerHTML = `
        ${renderLockHeader()}
        <div class="maze-layout">
          <div class="maze-board" style="grid-template-columns: repeat(5, 52px);">${cells}</div>
          <div class="panel-box">
            <h3 style="margin:0 0 6px;">🤖 Blast Lock 4/5: Server Rack Drone</h3>
            <p style="margin:0 0 10px; color:var(--text-dim); font-size:0.88rem;">
              Route KRV-9 to 🔑 Keycard, cross 🟥 Laser, and pull the 🔌 Server Breaker! (Max 7 blocks: ${queue.length}/7)
            </p>
            <div class="cmd-palette">
              ${COMMANDS.map((c) => `<button type="button" class="cmd-btn tap-btn" data-b4cmd="${c.id}" ${mazeRunning ? 'disabled' : ''}>+ ${c.label}</button>`).join('')}
            </div>
            <div class="program-queue">
              ${
                queue.length === 0
                  ? `<span style="color:var(--text-dim); font-size:0.84rem;">Add commands to program the drone...</span>`
                  : queue.map((c, i) => `<span class="prog-pill ${c.loop ? 'loop-pill' : ''}"><span>${i + 1}. ${c.label}</span>${mazeRunning ? '' : `<button type="button" data-b4del="${i}">✕</button>`}</span>`).join('')
              }
            </div>
            <div style="display:flex; gap:10px; flex-wrap:wrap;">
              <button type="button" class="btn btn-primary tap-btn" id="b4-run" ${mazeRunning || queue.length === 0 ? 'disabled' : ''}>▶ DEPLOY DRONE</button>
              <button type="button" class="btn btn-outline tap-btn" id="b4-reset" ${mazeRunning ? 'disabled' : ''}>↺ Reset</button>
              <button type="button" class="btn btn-ghost tap-btn" id="b4-clear" ${mazeRunning || queue.length === 0 ? 'disabled' : ''}>🗑 Clear</button>
            </div>
            <div id="b4-fb">${mazeMsg}</div>
          </div>
        </div>
      `;

      container.querySelectorAll('[data-b4cmd]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (mazeRunning || queue.length >= 7) return;
          window.CQAudio.click();
          queue.push(COMMANDS.find((c) => c.id === btn.dataset.b4cmd));
          mazeMsg = '';
          renderLock4();
        });
      });

      container.querySelectorAll('[data-b4del]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (mazeRunning) return;
          window.CQAudio.click();
          queue.splice(Number(btn.dataset.b4del), 1);
          renderLock4();
        });
      });

      container.querySelector('#b4-reset').addEventListener('click', () => {
        cleanupTimers();
        mazeRunning = false;
        bot = { r: 4, c: 4, dir: 0 };
        hasKey = false;
        visited = new Set(['4,4']);
        mazeMsg = '';
        renderLock4();
      });

      container.querySelector('#b4-clear').addEventListener('click', () => {
        queue = [];
        container.querySelector('#b4-reset').click();
      });

      container.querySelector('#b4-run').addEventListener('click', () => {
        cleanupTimers();
        bot = { r: 4, c: 4, dir: 0 };
        hasKey = false;
        visited = new Set(['4,4']);
        mazeRunning = true;
        mazeMsg = `<div class="feedback-msg info">🤖 Drone running...</div>`;
        renderLock4();

        const steps = queue.flatMap((c) => c.steps);
        let sp = 0;

        function step() {
          if (sp >= steps.length) {
            mazeRunning = false;
            if (bot.r === goalPos.r && bot.c === goalPos.c) {
              window.CQAudio.good();
              mazeMsg = `<div class="feedback-msg ok">✅ Breaker Pulled! Lock 4/5 Breached!</div>`;
              renderLock4();
              timers.push(setTimeout(() => { lockIdx = 4; render(); }, 750));
            } else {
              window.CQAudio.bad();
              if (registerWrong) registerWrong();
              bot = { r: 4, c: 4, dir: 0 };
              hasKey = false;
              visited = new Set(['4,4']);
              mazeMsg = `<div class="feedback-msg err">Almost! Try again — stopped short of 🔌.</div>`;
              renderLock4();
            }
            return;
          }

          const op = steps[sp++];
          if (op === 'L') { bot.dir = (bot.dir + 3) % 4; window.CQAudio.step(); }
          else if (op === 'R') { bot.dir = (bot.dir + 1) % 4; window.CQAudio.step(); }
          else {
            const nr = bot.r + DIRS[bot.dir].dr;
            const nc = bot.c + DIRS[bot.dir].dc;
            const ks = `${nr},${nc}`;
            if (nr < 0 || nr >= 5 || nc < 0 || nc >= 5 || walls.includes(ks)) {
              window.CQAudio.bad();
              if (registerWrong) registerWrong();
              mazeRunning = false;
              bot = { r: 4, c: 4, dir: 0 };
              hasKey = false;
              visited = new Set(['4,4']);
              mazeMsg = `<div class="feedback-msg err">Almost! Try again — hit a server rack and reset.</div>`;
              renderLock4();
              return;
            }
            if (nr === laserPos.r && nc === laserPos.c && !hasKey) {
              window.CQAudio.bad();
              if (registerWrong) registerWrong();
              mazeRunning = false;
              bot = { r: 4, c: 4, dir: 0 };
              hasKey = false;
              visited = new Set(['4,4']);
              mazeMsg = `<div class="feedback-msg err">Almost! Try again — laser locked! Grab 🔑 first.</div>`;
              renderLock4();
              return;
            }
            bot.r = nr;
            bot.c = nc;
            visited.add(ks);
            if (nr === keyPos.r && nc === keyPos.c) { hasKey = true; window.CQAudio.good(); }
            else window.CQAudio.step();
            if (nr === goalPos.r && nc === goalPos.c) sp = steps.length;
          }
          renderLock4();
          timers.push(setTimeout(step, 260));
        }

        timers.push(setTimeout(step, 200));
      });
    }

    function renderLock5() {
      cleanupTimers();
      setHint('Final Blast Door! Type the override command at ≥ 22 WPM and ≥ 85% accuracy to escape the Mainframe!');

      function stats() {
        if (!tStart) return { wpm: 0, acc: 100 };
        const mins = Math.max((Date.now() - tStart) / 60000, 1 / 60);
        let ok = 0;
        for (let i = 0; i < typed.length; i++) if (typed[i] === BOSS_PAYLOAD[i]) ok++;
        return {
          wpm: Math.round(ok / 5 / mins),
          acc: totalKeys === 0 ? 100 : Math.max(0, Math.round(((totalKeys - errKeys) / totalKeys) * 100))
        };
      }

      function codeHtml() {
        let h = '';
        for (let i = 0; i < BOSS_PAYLOAD.length; i++) {
          const ch = esc(BOSS_PAYLOAD[i]);
          if (i < typed.length) h += `<span class="${typed[i] === BOSS_PAYLOAD[i] ? 'ch-done' : 'ch-err'}">${ch}</span>`;
          else if (i === typed.length) h += `<span class="ch-curr">${ch}</span>`;
          else h += `<span class="ch-todo">${ch}</span>`;
        }
        return h;
      }

      container.innerHTML = `
        ${renderLockHeader()}
        <div class="panel-box">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:12px;">
            <h3 style="margin:0;">⌨️ FINAL LOCK 5/5: BLAST DOOR OVERRIDE INJECTION</h3>
            <span style="font-family:var(--font-mono); font-size:0.78rem; color:var(--crimson);">TARGET: ≥ 22 WPM & ≥ 85% ACC</span>
          </div>
          <div class="typing-hud">
            <div class="t-stat"><span class="t-stat-label">LIVE WPM</span><span class="t-stat-val" id="b5-wpm">0</span></div>
            <div class="t-stat"><span class="t-stat-label">ACCURACY</span><span class="t-stat-val" id="b5-acc">100%</span></div>
            <div class="t-stat"><span class="t-stat-label">BLAST DOORS</span><span class="t-stat-val" style="color:var(--amber);">4 / 5 OPEN</span></div>
            <div class="t-stat"><span class="t-stat-label">PROGRESS</span><span class="t-stat-val" id="b5-prog">0%</span></div>
          </div>
          <div class="typing-box" id="b5-box" tabindex="0">
            <div id="b5-code">${codeHtml()}</div>
            <input type="text" class="typing-hidden-input" id="b5-in" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" />
          </div>
          <div style="margin-top:12px; display:flex; justify-content:space-between; align-items:center;">
            <span style="font-size:0.84rem; color:var(--text-dim);">Click inside the terminal and inject the final escape payload!</span>
            <button type="button" class="btn btn-sm btn-outline tap-btn" id="b5-reset">↺ Restart Injection</button>
          </div>
          <div id="b5-fb"></div>
        </div>
      `;

      const box = container.querySelector('#b5-box');
      const input = container.querySelector('#b5-in');
      const fb = container.querySelector('#b5-fb');
      box.addEventListener('click', () => input.focus());
      input.focus();

      input.addEventListener('paste', (e) => {
        e.preventDefault();
        window.CQAudio.bad();
        fb.innerHTML = `<div class="feedback-msg err">No copy-pasting! Type the payload manually.</div>`;
      });

      function refresh() {
        const { wpm, acc } = stats();
        const w = container.querySelector('#b5-wpm');
        const a = container.querySelector('#b5-acc');
        const p = container.querySelector('#b5-prog');
        const c = container.querySelector('#b5-code');
        if (w) w.textContent = `${wpm}`;
        if (a) a.textContent = `${acc}%`;
        if (p) p.textContent = `${Math.round((typed.length / BOSS_PAYLOAD.length) * 100)}%`;
        if (c) c.innerHTML = codeHtml();
      }

      container.querySelector('#b5-reset').addEventListener('click', () => {
        cleanupTimers();
        typed = '';
        tStart = null;
        totalKeys = 0;
        errKeys = 0;
        renderLock5();
      });

      input.addEventListener('input', () => {
        const val = input.value;
        if (!tStart && val.length > 0) {
          tStart = Date.now();
          typingInterval = setInterval(refresh, 250);
        }
        if (val.length > typed.length) {
          totalKeys++;
          if (val[val.length - 1] === BOSS_PAYLOAD[val.length - 1]) window.CQAudio.type();
          else { errKeys++; window.CQAudio.bad(); }
        }
        typed = val.slice(0, BOSS_PAYLOAD.length);
        input.value = typed;
        refresh();

        if (typed === BOSS_PAYLOAD) {
          cleanupTimers();
          const { wpm, acc } = stats();
          if (wpm >= 22 && acc >= 85) {
            window.CQAudio.victory();
            input.disabled = true;
            fb.innerHTML = `<div class="feedback-msg ok">🔓 ALL 5 BLAST LOCKS OPEN! Speed: ${wpm} WPM • Accuracy: ${acc}% — ESCAPING SERVER ROOM!</div>`;
            timers.push(setTimeout(() => onComplete(`All 5 Boss Server Room Locks shattered (${wpm} WPM, ${acc}% acc)!`), 900));
          } else {
            window.CQAudio.bad();
            if (registerWrong) registerWrong();
            fb.innerHTML = `<div class="feedback-msg err">Almost! Try again — typed at ${wpm} WPM (${acc}% acc), need ≥ 22 WPM & ≥ 85% acc.</div>`;
          }
        }
      });
    }

    render();
    return {
      unmount() {
        cleanupTimers();
      }
    };
  }
};
