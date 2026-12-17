// Level 5: Robot Maze (Hacker, 200 pts)
window.CQLevels = window.CQLevels || {};

window.CQLevels[5] = {
  mount(container, { onComplete, setHint, registerWrong, mode = 'beginner' }) {
    if (mode === 'beginner') {
      const stages = [
        {
          title: 'Maze 1 of 2: Friendly 4×4 Room',
          rows: 4,
          cols: 4,
          start: { r: 3, c: 0 },
          goal: { r: 0, c: 3 },
          walls: ['0,0', '0,1', '3,1', '3,2', '2,3'],
          pathCells: ['3,0', '2,0', '2,1', '1,1', '1,2', '1,3', '0,3'],
          hint: 'Try: Up → Right → Up → Right → Right → Up (or click Show Path on the board!).'
        },
        {
          title: 'Maze 2 of 2: Server Hallway 5×5',
          rows: 5,
          cols: 5,
          start: { r: 4, c: 0 },
          key: { r: 2, c: 2 },
          goal: { r: 0, c: 4 },
          walls: ['0,1', '1,1', '2,0', '3,0', '3,4', '4,4', '1,3'],
          pathCells: ['4,0', '4,1', '4,2', '3,2', '2,2', '2,3', '2,4', '1,4', '0,4'],
          hint: 'Grab the 🔑 Star Key first: Right, Right, Up, Up, Right, Right, Up, Up!'
        }
      ];

      const ARROWS = [
        { id: 'U', dr: -1, dc: 0, label: '⬆️ Up', short: '⬆️' },
        { id: 'D', dr: 1, dc: 0, label: '⬇️ Down', short: '⬇️' },
        { id: 'L', dr: 0, dc: -1, label: '⬅️ Left', short: '⬅️' },
        { id: 'R', dr: 0, dc: 1, label: '➡️ Right', short: '➡️' }
      ];

      let sIdx = 0;
      let queue = [];
      let bot = { ...stages[0].start };
      let hasKey = false;
      let visited = new Set([`${stages[0].start.r},${stages[0].start.c}`]);
      let running = false;
      let activeIdx = -1;
      let showPath = false;
      let timerIds = [];
      let feedbackHtml = '';

      function clearTimers() {
        timerIds.forEach((id) => clearTimeout(id));
        timerIds = [];
      }

      function resetBot() {
        clearTimers();
        running = false;
        activeIdx = -1;
        const st = stages[sIdx];
        bot = { ...st.start };
        hasKey = !st.key;
        visited = new Set([`${bot.r},${bot.c}`]);
      }

      resetBot();

      function renderBeginner() {
        const st = stages[sIdx];
        setHint(st.hint, { resetCharge: true, keepOpen: showPath });

        let cellsHtml = '';
        for (let r = 0; r < st.rows; r++) {
          for (let c = 0; c < st.cols; c++) {
            const ks = `${r},${c}`;
            const isWall = st.walls.includes(ks);
            const isBot = bot.r === r && bot.c === c;
            const isKey = st.key && st.key.r === r && st.key.c === c && !hasKey;
            const isGoal = st.goal.r === r && st.goal.c === c;
            const isVisited = visited.has(ks);
            const isHintPath = showPath && st.pathCells.includes(ks) && !isGoal && !isBot;

            let cls = 'maze-cell';
            if (isWall) cls += ' wall';
            else if (isGoal) cls += ' goal';
            else if (isHintPath) cls += ' hint-path';
            else if (isVisited) cls += ' visited';

            let content = '';
            if (isBot) content = `<div class="bot-avatar" title="Robot">🤖</div>`;
            else if (isWall) content = '🧱';
            else if (isKey) content = '🔑';
            else if (isGoal) content = '🚪';
            else if (isHintPath) content = '✨';

            cellsHtml += `<div class="${cls}">${content}</div>`;
          }
        }

        container.innerHTML = `
          <div class="stage-progress">
            <span>MAZES CLEARED: <strong>${sIdx} / ${stages.length}</strong></span>
            <div class="pip-row">
              ${stages.map((_, i) => `<span class="pip ${i < sIdx ? 'done' : i === sIdx ? 'current' : ''}"></span>`).join('')}
            </div>
          </div>

          <div class="maze-layout">
            <div>
              <div class="maze-board" style="grid-template-columns: repeat(${st.cols}, minmax(48px, 56px));">
                ${cellsHtml}
              </div>
              <div style="margin-top:10px; font-size:0.84rem; color:var(--text-dim); text-align:center;">
                ${st.key ? 'Grab the 🔑 key first, then reach the 🚪 door!' : 'Guide 🤖 around the 🧱 walls to the 🚪 door!'}
              </div>
            </div>

            <div class="panel-box">
              <h3 style="margin:0 0 6px;">${st.title}</h3>
              <p style="margin:0 0 12px; color:var(--text-dim); font-size:0.9rem;">
                Tap the arrow buttons below to build your path. Unlimited retries — if you hit a wall, the robot resets right away!
              </p>

              <div class="dpad-grid">
                ${ARROWS.map(
                  (a) => `<button type="button" class="cmd-btn tap-btn" data-arrow="${a.id}" ${running ? 'disabled' : ''}>${a.label}</button>`
                ).join('')}
              </div>

              <div style="font-family:var(--font-mono); font-size:0.74rem; color:var(--cyan); margin:12px 0 6px;">
                YOUR PATH STEPS (${queue.length} steps — tap ✕ to remove):
              </div>
              <div class="program-queue">
                ${
                  queue.length === 0
                    ? `<span style="color:var(--text-dim); font-size:0.86rem;">Tap arrow buttons above to add steps...</span>`
                    : queue
                        .map(
                          (a, i) => `
                          <span class="prog-pill ${activeIdx === i ? 'executing' : ''}">
                            <span>${i + 1}. ${a.short}</span>
                            ${running ? '' : `<button type="button" data-bdel="${i}" aria-label="Remove step">✕</button>`}
                          </span>`
                        )
                        .join('')
                }
              </div>

              <div style="display:flex; gap:10px; flex-wrap:wrap;">
                <button type="button" class="btn btn-primary tap-btn" id="l5b-run" ${running || queue.length === 0 ? 'disabled' : ''}>
                  ▶ MOVE ROBOT
                </button>
                <button type="button" class="btn btn-outline tap-btn" id="l5b-path">
                  ${showPath ? '🧭 Path Shown' : '🧭 Show Path (-10 pts)'}
                </button>
                <button type="button" class="btn btn-ghost tap-btn" id="l5b-clear" ${running || queue.length === 0 ? 'disabled' : ''}>
                  🗑 Clear
                </button>
              </div>
              <div id="l5-fb">${feedbackHtml}</div>
            </div>
          </div>
        `;

        container.querySelectorAll('[data-arrow]').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (running) return;
            window.CQAudio.click();
            queue.push(ARROWS.find((a) => a.id === btn.dataset.arrow));
            feedbackHtml = '';
            renderBeginner();
          });
        });

        container.querySelectorAll('[data-bdel]').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (running) return;
            window.CQAudio.click();
            queue.splice(Number(btn.dataset.bdel), 1);
            feedbackHtml = '';
            renderBeginner();
          });
        });

        container.querySelector('#l5b-clear').addEventListener('click', () => {
          if (running) return;
          window.CQAudio.click();
          queue = [];
          resetBot();
          feedbackHtml = '';
          renderBeginner();
        });

        container.querySelector('#l5b-path').addEventListener('click', () => {
          window.CQAudio.click();
          if (!showPath) {
            showPath = true;
            // Charge via the unified hint button if not yet charged for this question
            const hintBtn = document.getElementById('btn-hint');
            const banner = document.getElementById('hint-banner');
            if (hintBtn && banner && banner.hidden) {
              hintBtn.click();
            }
          } else {
            showPath = false;
          }
          renderBeginner();
        });

        container.querySelector('#l5b-run').addEventListener('click', () => {
          resetBot();
          running = true;
          feedbackHtml = `<div class="feedback-msg info">🤖 Robot moving...</div>`;
          renderBeginner();

          let step = 0;
          function tick() {
            const stNow = stages[sIdx];
            if (step >= queue.length) {
              running = false;
              activeIdx = -1;
              if (bot.r === stNow.goal.r && bot.c === stNow.goal.c && hasKey) {
                window.CQAudio.good();
                feedbackHtml = `<div class="feedback-msg ok">✅ Yay! Robot reached the door!</div>`;
                renderBeginner();
                timerIds.push(
                  setTimeout(() => {
                    sIdx++;
                    if (sIdx >= stages.length) {
                      onComplete('You guided the robot safely through both mazes!');
                    } else {
                      queue = [];
                      showPath = false;
                      feedbackHtml = '';
                      resetBot();
                      renderBeginner();
                    }
                  }, 850)
                );
              } else {
                window.CQAudio.bad();
                const pen = registerWrong ? registerWrong() : { deducted: 0 };
                const note = pen.deducted > 0 ? ` (-${pen.deducted} pts)` : '';
                const msg = !hasKey
                  ? 'Almost! Try again — grab the 🔑 key before going to the door!'
                  : 'Almost! Try again — add or adjust arrows to reach the 🚪 door.';
                resetBot();
                feedbackHtml = `<div class="feedback-msg err">${msg}${note}</div>`;
                renderBeginner();
              }
              return;
            }

            const arrow = queue[step];
            activeIdx = step;
            step++;
            const nr = bot.r + arrow.dr;
            const nc = bot.c + arrow.dc;
            const ks = `${nr},${nc}`;

            if (nr < 0 || nr >= stNow.rows || nc < 0 || nc >= stNow.cols || stNow.walls.includes(ks)) {
              window.CQAudio.bad();
              const pen = registerWrong ? registerWrong() : { deducted: 0 };
              const note = pen.deducted > 0 ? ` (-${pen.deducted} pts)` : '';
              resetBot();
              feedbackHtml = `<div class="feedback-msg err">Almost! Try again — the robot bumped a wall and reset instantly at Start.${note}</div>`;
              renderBeginner();
              return;
            }

            bot.r = nr;
            bot.c = nc;
            visited.add(ks);
            if (stNow.key && nr === stNow.key.r && nc === stNow.key.c) {
              hasKey = true;
              window.CQAudio.good();
            } else {
              window.CQAudio.step();
            }

            if (nr === stNow.goal.r && nc === stNow.goal.c && hasKey) {
              step = queue.length;
            }

            renderBeginner();
            timerIds.push(setTimeout(tick, 240));
          }

          timerIds.push(setTimeout(tick, 180));
        });
      }

      renderBeginner();
      return {
        unmount() {
          clearTimers();
        },
        nextHint() {
          showPath = true;
          renderBeginner();
          return true;
        }
      };
    }

    // PRO MODE: Original KRV-9 Maze with REPEAT loops & laser gates
    const DIRS = [
      { dr: -1, dc: 0, arrow: '⬆️' },
      { dr: 0, dc: 1, arrow: '➡️' },
      { dr: 1, dc: 0, arrow: '⬇️' },
      { dr: 0, dc: -1, arrow: '⬅️' }
    ];

    const stages = [
      {
        title: 'Sector A: Keycard & Laser Gate (5×5)',
        rows: 5,
        cols: 5,
        start: { r: 4, c: 0, dir: 0 },
        key: { r: 1, c: 0 },
        laser: { r: 1, c: 3 },
        goal: { r: 3, c: 3 },
        walls: ['0,1', '2,1', '2,2', '3,1', '4,1', '0,4', '2,4'],
        maxBlocks: 7,
        hint: 'Use `3x MOVE` up to grab the 🔑 Keycard, turn `RIGHT`, `3x MOVE` through the unlocked laser, turn `RIGHT`, then `2x MOVE` to 🚪!'
      },
      {
        title: 'Sector B: Firewall Switchback (6×6)',
        rows: 6,
        cols: 6,
        start: { r: 5, c: 0, dir: 1 },
        key: { r: 3, c: 3 },
        laser: { r: 2, c: 4 },
        goal: { r: 0, c: 5 },
        walls: ['4,0', '4,1', '4,2', '3,1', '3,2', '3,4', '4,4', '5,5', '1,2', '1,3', '1,4', '0,3'],
        maxBlocks: 9,
        hint: 'Start facing RIGHT: `3x MOVE` -> `LEFT` -> `3x MOVE` (grabs 🔑) -> `RIGHT` -> `2x MOVE` (crosses laser) -> `LEFT` -> `2x MOVE` to 🚪!'
      }
    ];

    const COMMANDS = [
      { id: 'MOVE1', label: 'MOVE (1)', steps: ['M'], isLoop: false },
      { id: 'MOVE2', label: 'REPEAT 2x { MOVE }', steps: ['M', 'M'], isLoop: true },
      { id: 'MOVE3', label: 'REPEAT 3x { MOVE }', steps: ['M', 'M', 'M'], isLoop: true },
      { id: 'LEFT', label: 'TURN LEFT ↺', steps: ['L'], isLoop: false },
      { id: 'RIGHT', label: 'TURN RIGHT ↻', steps: ['R'], isLoop: false }
    ];

    let sIdx = 0;
    let queue = [];
    let bot = { ...stages[0].start };
    let hasKey = false;
    let visited = new Set([`${stages[0].start.r},${stages[0].start.c}`]);
    let running = false;
    let activeQueueIdx = -1;
    let timerIds = [];
    let feedbackHtml = '';

    function clearTimers() {
      timerIds.forEach((id) => clearTimeout(id));
      timerIds = [];
    }

    function resetBotState() {
      clearTimers();
      running = false;
      activeQueueIdx = -1;
      const st = stages[sIdx];
      bot = { ...st.start };
      hasKey = false;
      visited = new Set([`${bot.r},${bot.c}`]);
    }

    function render() {
      const st = stages[sIdx];
      setHint(st.hint);

      let cellsHtml = '';
      for (let r = 0; r < st.rows; r++) {
        for (let c = 0; c < st.cols; c++) {
          const keyStr = `${r},${c}`;
          const isWall = st.walls.includes(keyStr);
          const isBot = bot.r === r && bot.c === c;
          const isKey = st.key.r === r && st.key.c === c && !hasKey;
          const isLaser = st.laser.r === r && st.laser.c === c;
          const isGoal = st.goal.r === r && st.goal.c === c;
          const isVisited = visited.has(keyStr);

          let cls = 'maze-cell';
          if (isWall) cls += ' wall';
          else if (isGoal) cls += ' goal';
          else if (isLaser) cls += hasKey ? ' laser-open' : ' laser-locked';
          else if (isVisited) cls += ' visited';

          let content = '';
          if (isBot) {
            content = `<div class="bot-avatar" title="Bot KRV-9">🤖<span style="font-size:0.65rem; position:absolute; bottom:-4px; right:-4px;">${DIRS[bot.dir].arrow}</span></div>`;
          } else if (isWall) content = '🧱';
          else if (isKey) content = '🔑';
          else if (isLaser) content = hasKey ? '🟩' : '🟥';
          else if (isGoal) content = '🚪';

          cellsHtml += `<div class="${cls}">${content}</div>`;
        }
      }

      container.innerHTML = `
        <div class="stage-progress">
          <span>MAZE SECTORS CLEARED: <strong>${sIdx} / ${stages.length}</strong></span>
          <div class="pip-row">
            ${stages.map((_, i) => `<span class="pip ${i < sIdx ? 'done' : i === sIdx ? 'current' : ''}"></span>`).join('')}
          </div>
        </div>

        <div class="maze-layout">
          <div>
            <div class="maze-board" style="grid-template-columns: repeat(${st.cols}, 52px);">
              ${cellsHtml}
            </div>
            <div style="margin-top:10px; font-family:var(--font-mono); font-size:0.76rem; color:var(--text-dim); text-align:center;">
              🔑 Grab Keycard to turn 🟥 Laser into 🟩 Open Gate → Reach 🚪
            </div>
          </div>

          <div class="panel-box">
            <h3 style="margin:0 0 6px;">${st.title}</h3>
            <p style="margin:0 0 12px; color:var(--text-dim); font-size:0.88rem;">
              Memory Cap: <strong>${queue.length} / ${st.maxBlocks}</strong> command blocks. Use <code>REPEAT</code> loops to save memory!
            </p>

            <div class="cmd-palette">
              ${COMMANDS.map(
                (cmd) => `<button type="button" class="cmd-btn tap-btn" data-cmd="${cmd.id}" ${running ? 'disabled' : ''}>+ ${cmd.label}</button>`
              ).join('')}
            </div>

            <div style="font-family:var(--font-mono); font-size:0.74rem; color:var(--cyan); margin-bottom:6px;">
              BOT INSTRUCTION QUEUE (CLICK ✕ TO REMOVE):
            </div>
            <div class="program-queue">
              ${
                queue.length === 0
                  ? `<span style="color:var(--text-dim); font-size:0.84rem;">Queue is empty. Add commands above...</span>`
                  : queue
                      .map(
                        (cmd, qi) => `
                        <span class="prog-pill ${cmd.isLoop ? 'loop-pill' : ''} ${activeQueueIdx === qi ? 'executing' : ''}">
                          <span>${qi + 1}. ${cmd.label}</span>
                          ${running ? '' : `<button type="button" data-del="${qi}">✕</button>`}
                        </span>`
                      )
                      .join('')
              }
            </div>

            <div style="display:flex; gap:10px; flex-wrap:wrap;">
              <button type="button" class="btn btn-primary tap-btn" id="l5-run" ${running || queue.length === 0 ? 'disabled' : ''}>
                ▶ DEPLOY BOT KRV-9
              </button>
              <button type="button" class="btn btn-outline tap-btn" id="l5-reset" ${running ? 'disabled' : ''}>↺ Reset Position</button>
              <button type="button" class="btn btn-ghost tap-btn" id="l5-clear" ${running || queue.length === 0 ? 'disabled' : ''}>🗑 Clear Queue</button>
            </div>
            <div id="l5-fb">${feedbackHtml}</div>
          </div>
        </div>
      `;

      container.querySelectorAll('[data-cmd]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (running) return;
          if (queue.length >= st.maxBlocks) {
            window.CQAudio.bad();
            feedbackHtml = `<div class="feedback-msg err">⚠️ Memory full (${st.maxBlocks} blocks max)! Use REPEAT loops or remove a block.</div>`;
            render();
            return;
          }
          window.CQAudio.click();
          queue.push(COMMANDS.find((c) => c.id === btn.dataset.cmd));
          feedbackHtml = '';
          render();
        });
      });

      container.querySelectorAll('[data-del]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (running) return;
          window.CQAudio.click();
          queue.splice(Number(btn.dataset.del), 1);
          feedbackHtml = '';
          render();
        });
      });

      container.querySelector('#l5-reset').addEventListener('click', () => {
        window.CQAudio.click();
        resetBotState();
        feedbackHtml = '';
        render();
      });

      container.querySelector('#l5-clear').addEventListener('click', () => {
        window.CQAudio.click();
        queue = [];
        resetBotState();
        feedbackHtml = '';
        render();
      });

      container.querySelector('#l5-run').addEventListener('click', runSimulation);
    }

    function runSimulation() {
      resetBotState();
      running = true;
      feedbackHtml = `<div class="feedback-msg info">🤖 KRV-9 executing instruction pipeline...</div>`;
      render();

      const st = stages[sIdx];
      const micro = [];
      queue.forEach((cmd, qi) => {
        cmd.steps.forEach((op) => micro.push({ op, qi }));
      });

      let stepPos = 0;

      function tick() {
        if (stepPos >= micro.length) {
          running = false;
          activeQueueIdx = -1;
          if (bot.r === st.goal.r && bot.c === st.goal.c) {
            window.CQAudio.good();
            feedbackHtml = `<div class="feedback-msg ok">✅ KRV-9 reached the Exit Portal in ${queue.length} blocks!</div>`;
            render();
            timerIds.push(
              setTimeout(() => {
                sIdx++;
                if (sIdx >= stages.length) {
                  onComplete('Robot KRV-9 navigated both laser sectors cleanly!');
                } else {
                  queue = [];
                  feedbackHtml = '';
                  resetBotState();
                  render();
                }
              }, 850)
            );
          } else {
            window.CQAudio.bad();
            if (registerWrong) registerWrong();
            feedbackHtml = `<div class="feedback-msg err">Almost! Try again — program ended before reaching 🚪.</div>`;
            render();
          }
          return;
        }

        const { op, qi } = micro[stepPos];
        activeQueueIdx = qi;
        stepPos++;

        if (op === 'L') {
          bot.dir = (bot.dir + 3) % 4;
          window.CQAudio.step();
        } else if (op === 'R') {
          bot.dir = (bot.dir + 1) % 4;
          window.CQAudio.step();
        } else if (op === 'M') {
          const nr = bot.r + DIRS[bot.dir].dr;
          const nc = bot.c + DIRS[bot.dir].dc;
          const keyStr = `${nr},${nc}`;
          if (nr < 0 || nr >= st.rows || nc < 0 || nc >= st.cols || st.walls.includes(keyStr)) {
            window.CQAudio.bad();
            if (registerWrong) registerWrong();
            resetBotState();
            feedbackHtml = `<div class="feedback-msg err">Almost! Try again — KRV-9 hit a wall and reset.</div>`;
            render();
            return;
          }
          if (nr === st.laser.r && nc === st.laser.c && !hasKey) {
            window.CQAudio.bad();
            if (registerWrong) registerWrong();
            resetBotState();
            feedbackHtml = `<div class="feedback-msg err">Almost! Try again — grab the 🔑 Keycard before crossing the Laser Gate!</div>`;
            render();
            return;
          }
          bot.r = nr;
          bot.c = nc;
          visited.add(keyStr);
          if (nr === st.key.r && nc === st.key.c) {
            hasKey = true;
            window.CQAudio.good();
          } else {
            window.CQAudio.step();
          }
          if (nr === st.goal.r && nc === st.goal.c) {
            stepPos = micro.length;
          }
        }

        render();
        timerIds.push(setTimeout(tick, 270));
      }

      timerIds.push(setTimeout(tick, 220));
    }

    render();
    return {
      unmount() {
        clearTimers();
      }
    };
  }
};
