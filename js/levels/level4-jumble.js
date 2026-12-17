// Level 4: Code Jumble (Rookie, 100 pts)
window.CQLevels = window.CQLevels || {};

window.CQLevels[4] = {
  mount(container, { onComplete, setHint, registerWrong, mode = 'beginner' }) {
    const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    const beginnerScripts = [
      {
        title: 'Task 1 of 4: Make a Cup of Tea ☕',
        goal: 'Computers follow steps in order just like a recipe! Put these everyday steps for making tea in order:',
        correctOrder: [
          '1. Boil water in a kettle',
          '2. Put tea leaves & sugar in a cup',
          '3. Pour hot water into the cup',
          '4. Strain and enjoy your hot tea!'
        ],
        initialOrder: [2, 0, 3, 1],
        animIcon: '☕',
        animText: 'Steaming hot cup of tea served!',
        hint: 'First boil the water, put tea & sugar in the cup, pour the hot water, and finally strain & enjoy!'
      },
      {
        title: 'Task 2 of 4: Withdraw Cash from an ATM 💳',
        goal: 'Put these ATM steps in the right order so you don\'t leave without your cash!',
        correctOrder: [
          '1. Insert your ATM card',
          '2. Type your secret 4-digit PIN',
          '3. Choose "Withdraw Cash" and amount',
          '4. Collect your cash & ATM card'
        ],
        initialOrder: [1, 3, 0, 2],
        animIcon: '💵',
        animText: 'Beep! ₹500 cash dispensed safely!',
        hint: 'Insert your card first, enter PIN, choose the cash amount, and collect your cash & card at the end.'
      },
      {
        title: 'Task 3 of 4: Order Food Online 🛵',
        goal: 'Arrange these everyday steps for ordering lunch on a food app:',
        correctOrder: [
          '1. Open the food delivery app',
          '2. Pick a meal and add it to your cart',
          '3. Enter your address and pay',
          '4. Track the rider & enjoy your meal!'
        ],
        initialOrder: [2, 0, 3, 1],
        animIcon: '🛵',
        animText: 'Ding-dong! Hot food delivered to your door!',
        hint: 'Open the app, add your meal to the cart, pay with your address, then wait for delivery!'
      },
      {
        title: 'Task 4 of 4: One Tiny Real-Code Puzzle! 💻',
        goal: 'Now arrange 4 tiny lines of real code to add 4 + 6 and show the total:',
        correctOrder: [
          'a = 4',
          'b = 6',
          'total = a + b',
          'print(total)'
        ],
        initialOrder: [2, 0, 3, 1],
        animIcon: '🎉',
        animText: 'Output: 10 — You just ran a real computer program!',
        hint: 'Set `a = 4` and `b = 6` first, then add them in `total = a + b`, and show it last with `print(total)`!'
      }
    ];

    const proScripts = [
      {
        title: 'Script 1 of 2: Midnight Hackathon Coffee Bot',
        goal: 'Reorder the lines into a valid function that returns "DOUBLE ESPRESSO" if sleepy is true, else "GREEN TEA".',
        correctOrder: [
          'function brewDrink(sleepy) {',
          '  if (sleepy === true) {',
          '    return "DOUBLE ESPRESSO";',
          '  } else {',
          '    return "GREEN TEA";',
          '  }',
          '}'
        ],
        initialOrder: [2, 0, 4, 1, 6, 3, 5],
        animIcon: '☕',
        animText: 'brewDrink(true) => "DOUBLE ESPRESSO"',
        hint: 'Start with `function brewDrink(sleepy) {`, check `if (sleepy === true) {`, return espresso, `} else {`, return tea, close `}`, close `}`!'
      },
      {
        title: 'Script 2 of 2: Secret Passcode Filter',
        goal: 'Arrange this Python script so it filters even numbers from `nums`, doubles them, and prints `result`.',
        correctOrder: [
          'nums = [1, 2, 3, 4]',
          'result = []',
          'for n in nums:',
          '  if n % 2 == 0:',
          '    result.append(n * 2)',
          'print(result)'
        ],
        initialOrder: [3, 1, 5, 0, 4, 2],
        animIcon: '⚡',
        animText: 'Output => [4, 8]',
        hint: 'Initialize `nums` and `result = []` first, then `for n in nums:`, `if n % 2 == 0:`, `result.append(n * 2)`, and finally `print(result)`!'
      }
    ];

    const scripts = mode === 'beginner' ? beginnerScripts : proScripts;
    let sIdx = 0;
    let currentLines = [];
    let dragIndex = null;
    let celebrating = false;

    function loadScript(index) {
      sIdx = index;
      celebrating = false;
      const sc = scripts[sIdx];
      currentLines = sc.initialOrder.map((origIdx) => sc.correctOrder[origIdx]);
    }

    function displayLine(line) {
      return mode === 'beginner' ? line.replace(/^\d+\.\s*/, '') : line;
    }

    function render() {
      const sc = scripts[sIdx];
      setHint(sc.hint);

      container.innerHTML = `
        <div class="stage-progress">
          <span>STEPS ORDERED: <strong>${sIdx} / ${scripts.length}</strong></span>
          <div class="pip-row">
            ${scripts.map((_, i) => `<span class="pip ${i < sIdx ? 'done' : i === sIdx ? 'current' : ''}"></span>`).join('')}
          </div>
        </div>

        <div class="panel-box">
          <h3 style="margin:0 0 6px;">${sc.title}</h3>
          <p style="margin:0 0 14px; color:var(--text-dim); font-size:0.93rem;">
            ${sc.goal} Tap <strong>▲ / ▼</strong> buttons (or drag & drop) to put them in order!
          </p>

          <div class="jumble-grid">
            <div>
              <div style="font-family:var(--font-mono); font-size:0.75rem; color:var(--cyan); margin-bottom:8px;">
                YOUR ORDER (TAP ▲ / ▼ TO MOVE):
              </div>
              <div class="jumble-list" id="l4-list">
                ${currentLines
                  .map(
                    (line, i) => `
                    <div class="jumble-item" draggable="true" data-idx="${i}">
                      <span><strong style="color:#5c7099; margin-right:8px;">Step ${i + 1}:</strong>${esc(displayLine(line))}</span>
                      <div class="jumble-controls">
                        <button type="button" class="mini-btn tap-btn-sm" data-up="${i}" ${i === 0 || celebrating ? 'disabled' : ''} title="Move Up">▲</button>
                        <button type="button" class="mini-btn tap-btn-sm" data-down="${i}" ${i === currentLines.length - 1 || celebrating ? 'disabled' : ''} title="Move Down">▼</button>
                      </div>
                    </div>`
                  )
                  .join('')}
              </div>
            </div>

            <div>
              <div style="font-family:var(--font-mono); font-size:0.75rem; color:var(--amber); margin-bottom:8px;">
                PREVIEW:
              </div>
              <pre class="code-block">${esc(currentLines.map(displayLine).join('\n'))}</pre>
              <div style="margin-top:14px; display:flex; gap:10px; flex-wrap:wrap;">
                <button type="button" class="btn btn-primary tap-btn" id="l4-run" ${celebrating ? 'disabled' : ''}>▶ RUN STEPS</button>
                <button type="button" class="btn btn-outline tap-btn" id="l4-reset" ${celebrating ? 'disabled' : ''}>↺ Reshuffle</button>
              </div>
              <div id="l4-fb"></div>
            </div>
          </div>
        </div>
      `;

      container.querySelectorAll('[data-up]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const i = Number(btn.dataset.up);
          if (i > 0 && !celebrating) {
            window.CQAudio.click();
            [currentLines[i - 1], currentLines[i]] = [currentLines[i], currentLines[i - 1]];
            render();
          }
        });
      });

      container.querySelectorAll('[data-down]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const i = Number(btn.dataset.down);
          if (i < currentLines.length - 1 && !celebrating) {
            window.CQAudio.click();
            [currentLines[i + 1], currentLines[i]] = [currentLines[i], currentLines[i + 1]];
            render();
          }
        });
      });

      container.querySelectorAll('.jumble-item').forEach((item) => {
        item.addEventListener('dragstart', () => {
          dragIndex = Number(item.dataset.idx);
          item.classList.add('dragging');
        });
        item.addEventListener('dragend', () => item.classList.remove('dragging'));
        item.addEventListener('dragover', (e) => e.preventDefault());
        item.addEventListener('drop', (e) => {
          e.preventDefault();
          const dropIndex = Number(item.dataset.idx);
          if (dragIndex !== null && dragIndex !== dropIndex && !celebrating) {
            window.CQAudio.click();
            const [moved] = currentLines.splice(dragIndex, 1);
            currentLines.splice(dropIndex, 0, moved);
            dragIndex = null;
            render();
          }
        });
      });

      container.querySelector('#l4-reset').addEventListener('click', () => {
        if (celebrating) return;
        window.CQAudio.click();
        loadScript(sIdx);
        render();
      });

      container.querySelector('#l4-run').addEventListener('click', () => {
        if (celebrating) return;
        const fb = container.querySelector('#l4-fb');
        const isCorrect = currentLines.every((line, i) => line === sc.correctOrder[i]);
        if (isCorrect) {
          celebrating = true;
          window.CQAudio.good();
          fb.innerHTML = `
            <div class="success-anim-card">
              <span class="anim-pop">${sc.animIcon}</span>
              <div>
                <strong>Success!</strong>
                <div>${esc(sc.animText)}</div>
              </div>
            </div>
          `;
          setTimeout(() => {
            if (sIdx + 1 >= scripts.length) {
              onComplete(
                mode === 'beginner'
                  ? 'All everyday step puzzles and your tiny code program ran smoothly!'
                  : 'Both scrambled scripts reconstructed and executed cleanly!'
              );
            } else {
              loadScript(sIdx + 1);
              render();
            }
          }, 1150);
        } else {
          window.CQAudio.bad();
          const pen = registerWrong ? registerWrong() : { deducted: 0 };
          const note = pen.deducted > 0 ? ` (-${pen.deducted} pts)` : '';
          const matched = currentLines.filter((line, i) => line === sc.correctOrder[i]).length;
          fb.innerHTML = `<div class="feedback-msg err">Almost! Try again — ${matched} of ${sc.correctOrder.length} steps are in the right spot.${note}</div>`;
        }
      });
    }

    loadScript(0);
    render();
    return { unmount() {} };
  }
};
