// Level 2: Password Cracker (Rookie, 100 pts)
window.CQLevels = window.CQLevels || {};

window.CQLevels[2] = {
  mount(container, { onComplete, setHint, registerWrong, mode = 'beginner', seed = 1 }) {
    const { matchesAnswer } = window.CQState;

    if (mode === 'beginner') {
      const stages = [
        {
          type: 'pin',
          title: 'Lock 1 of 3 — Daily Maths 3-Digit PIN',
          story: 'Solve these two easy everyday clues to form the 3-digit door PIN:',
          clues: [
            'Digits 1 & 2 = <strong>Days in a week + Months in a year</strong>',
            'Digit 3 = <strong>Sides on a triangle</strong>'
          ],
          accepted: ['193'],
          hint: '7 days in a week + 12 months in a year = 19. A triangle has 3 sides → 193!',
          autoHint: 'Free Clue (after 2 tries): Days in a week (7) + Months in a year (12) = 19, plus 3 triangle sides!'
        },
        {
          type: 'pin',
          title: 'Lock 2 of 3 — Everyday Time 3-Digit PIN',
          story: 'Use everyday numbers to crack the second 3-digit PIN:',
          clues: [
            'Digit 1 = <strong>Fingers on one hand</strong>',
            'Digits 2 & 3 = <strong>Minutes in half an hour</strong>'
          ],
          accepted: ['530'],
          hint: '5 fingers on one hand, and 30 minutes in half an hour → 530!',
          autoHint: 'Free Clue (after 2 tries): One hand has 5 fingers, and half an hour is 30 minutes!'
        },
        {
          type: 'caesar',
          title: 'Lock 3 of 3 — Shift-1 Secret Word',
          story: 'A Caesar cipher just shifts every letter forward by 1 step (like A → B). Move each letter BACK 1 step to read the real word!',
          cipherWord: 'D P E F',
          accepted: ['code', 'coding'],
          hint: 'Look at the alphabet strip: D goes back to C, P goes back to O, E goes back to D, F goes back to E!',
          autoHint: 'Free Clue (after 2 tries): D → C and P → O. What 4-letter word starts with CO...?'
        }
      ];

      let stageIdx = 0;
      let stageWrongCount = 0;
      let currentPin = '';

      function renderAlphabetStrip() {
        const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
        return `
          <div class="alpha-strip-wrap">
            <div style="font-family:var(--font-mono); font-size:0.74rem; color:var(--cyan); margin-bottom:6px;">
              ALPHABET HELPER (SHIFT +1: REAL → SECRET, SO READ TOP ROW FROM BOTTOM ROW!):
            </div>
            <div class="alpha-strip">
              ${letters
                .map((ch, i) => {
                  const shifted = letters[(i + 1) % 26];
                  return `<div class="alpha-cell"><span class="a-real">${ch}</span><span class="a-arr">↓</span><span class="a-enc">${shifted}</span></div>`;
                })
                .join('')}
            </div>
          </div>
        `;
      }

      function renderBeginner() {
        const st = stages[stageIdx];
        setHint(st.hint);

        if (st.type === 'pin') {
          container.innerHTML = `
            <div class="stage-progress">
              <span>LOCKS OPENED: <strong>${stageIdx} / 3</strong></span>
              <div class="pip-row">
                ${stages.map((_, i) => `<span class="pip ${i < stageIdx ? 'done' : i === stageIdx ? 'current' : ''}"></span>`).join('')}
              </div>
            </div>

            <div class="lock-card">
              <h3 style="margin:0 0 6px;">🔢 ${st.title}</h3>
              <p style="color:var(--text-dim); margin:0 0 12px;">${st.story}</p>
              <div class="clue-list">
                ${st.clues.map((c) => `<div class="clue-pill">📌 ${c}</div>`).join('')}
              </div>

              <div class="pin-display" id="b-pin-view">
                ${[0, 1, 2].map((i) => `<span class="pin-slot ${currentPin[i] ? 'filled' : ''}">${currentPin[i] || '•'}</span>`).join('')}
              </div>

              <form class="decoder-input-row" id="l2-b-form" style="margin-bottom:12px;">
                <input type="text" inputmode="numeric" maxlength="6" class="terminal-input" id="l2-b-input" value="${currentPin}" placeholder="Type 3-digit PIN..." autocomplete="off" />
                <button type="submit" class="btn btn-primary tap-btn">UNLOCK →</button>
              </form>

              <div class="keypad-grid">
                ${['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', 'CLR']
                  .map((k) => `<button type="button" class="keypad-btn tap-btn" data-k="${k}">${k}</button>`)
                  .join('')}
              </div>

              <div id="l2-b-autohint">${stageWrongCount >= 2 ? `<div class="feedback-msg info">💡 ${st.autoHint}</div>` : ''}</div>
              <div id="l2-b-fb"></div>
            </div>
          `;

          const input = container.querySelector('#l2-b-input');
          const fb = container.querySelector('#l2-b-fb');

          function syncPin(val) {
            currentPin = val.replace(/\s+/g, '').slice(0, 3);
            input.value = currentPin;
            const slots = container.querySelectorAll('.pin-slot');
            slots.forEach((s, i) => {
              s.textContent = currentPin[i] || '•';
              s.classList.toggle('filled', Boolean(currentPin[i]));
            });
          }

          input.addEventListener('input', () => syncPin(input.value));

          container.querySelectorAll('[data-k]').forEach((btn) => {
            btn.addEventListener('click', () => {
              window.CQAudio.click();
              const k = btn.dataset.k;
              if (k === 'CLR') syncPin('');
              else if (k === '⌫') syncPin(currentPin.slice(0, -1));
              else if (currentPin.length < 3) syncPin(currentPin + k);
            });
          });

          container.querySelector('#l2-b-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const val = input.value;
            if (matchesAnswer(val, st.accepted)) {
              window.CQAudio.good();
              fb.innerHTML = `<div class="feedback-msg ok">✅ Vault Unlocked! PIN ${st.accepted[0]} accepted.</div>`;
              setTimeout(() => {
                stageIdx++;
                stageWrongCount = 0;
                currentPin = '';
                renderBeginner();
              }, 750);
            } else {
              window.CQAudio.bad();
              stageWrongCount++;
              const pen = registerWrong ? registerWrong() : { deducted: 0 };
              const note = pen.deducted > 0 ? ` (-${pen.deducted} pts)` : '';
              if (stageWrongCount >= 2) {
                container.querySelector('#l2-b-autohint').innerHTML = `<div class="feedback-msg info">💡 ${st.autoHint}</div>`;
              }
              fb.innerHTML = `<div class="feedback-msg err">Almost! Try again — check each clue digit by digit.${note}</div>`;
            }
          });
        } else {
          container.innerHTML = `
            <div class="stage-progress">
              <span>LOCKS OPENED: <strong>${stageIdx} / 3</strong></span>
              <div class="pip-row">
                ${stages.map((_, i) => `<span class="pip ${i < stageIdx ? 'done' : i === stageIdx ? 'current' : ''}"></span>`).join('')}
              </div>
            </div>

            <div class="lock-card">
              <h3 style="margin:0 0 6px;">🔤 ${st.title}</h3>
              <p style="color:var(--text-dim); margin:0 0 12px;">${st.story}</p>

              <div class="emoji-display" style="padding:14px; margin-bottom:14px;">
                <div style="font-family:var(--font-mono); font-size:0.75rem; color:var(--amber); margin-bottom:4px;">ENCRYPTED SECRET WORD (SHIFTED +1):</div>
                <div class="emoji-glyphs" style="font-family:var(--font-mono); letter-spacing:0.25em;">${st.cipherWord}</div>
              </div>

              ${renderAlphabetStrip()}

              <form class="decoder-input-row" id="l2-c-form" style="margin-top:14px;">
                <input type="text" class="terminal-input" id="l2-c-input" placeholder="Type decoded 4-letter word..." autocomplete="off" />
                <button type="submit" class="btn btn-primary tap-btn">UNLOCK →</button>
              </form>

              <div id="l2-b-autohint">${stageWrongCount >= 2 ? `<div class="feedback-msg info">💡 ${st.autoHint}</div>` : ''}</div>
              <div id="l2-b-fb"></div>
            </div>
          `;

          const input = container.querySelector('#l2-c-input');
          const fb = container.querySelector('#l2-b-fb');
          input.focus();

          container.querySelector('#l2-c-form').addEventListener('submit', (e) => {
            e.preventDefault();
            if (matchesAnswer(input.value, st.accepted)) {
              window.CQAudio.good();
              fb.innerHTML = `<div class="feedback-msg ok">✅ Cipher Cracked! "DPEF" shifted back 1 step is "CODE"!</div>`;
              setTimeout(() => {
                onComplete('You cracked both daily PIN locks and the shift-1 Caesar cipher!');
              }, 750);
            } else {
              window.CQAudio.bad();
              stageWrongCount++;
              const pen = registerWrong ? registerWrong() : { deducted: 0 };
              const note = pen.deducted > 0 ? ` (-${pen.deducted} pts)` : '';
              if (stageWrongCount >= 2) {
                container.querySelector('#l2-b-autohint').innerHTML = `<div class="feedback-msg info">💡 ${st.autoHint}</div>`;
              }
              fb.innerHTML = `<div class="feedback-msg err">Almost! Try again — find each green letter on the bottom row and read the letter right above it.${note}</div>`;
            }
          });
        }
      }

      renderBeginner();
      return { unmount() {} };
    }

    // PRO MODE: Original 5-letter tech passphrase Wordle
    const words = ['STACK', 'ARRAY', 'DEBUG', 'QUERY', 'PATCH', 'PIXEL', 'LINUX', 'ROBOT'];
    const allowed = new Set(words.concat(['CODES', 'LOOPS', 'INPUT', 'PRINT', 'CLASS', 'ERROR', 'TOKEN', 'BYTES', 'SHELL', 'TOOLS', 'LOGIC', 'SCRIP', 'TRACE', 'BINARY', 'CACHE', 'QUEUE']));
    const secret = words[Math.abs(seed * 13 + 5) % words.length];
    const guesses = [];
    let finished = false;
    let hintIndex = 0;

    setHint('Need a nudge? Each hint reveals one more letter of this run’s secret word.');

    function scoreGuess(guess) {
      const marks = Array(5).fill('⬛');
      const remaining = secret.split('');
      for (let i = 0; i < 5; i++) if (guess[i] === secret[i]) { marks[i] = '🟩'; remaining[i] = ''; }
      for (let i = 0; i < 5; i++) if (marks[i] !== '🟩') { const j = remaining.indexOf(guess[i]); if (j >= 0) { marks[i] = '🟨'; remaining[j] = ''; } }
      return marks;
    }

    function draw() {
      const tiles = guesses.map((entry) => `<div class="word-row">${entry.guess.split('').map((char, i) => `<span class="word-tile ${entry.marks[i] === '🟩' ? 'tile-green' : entry.marks[i] === '🟨' ? 'tile-yellow' : 'tile-grey'}" aria-label="${char} ${entry.marks[i]}">${char}<small>${entry.marks[i]}</small></span>`).join('')}</div>`).join('');
      const emptyRows = Array.from({ length: Math.max(0, 6 - guesses.length) }, () => `<div class="word-row">${Array.from({ length: 5 }, () => '<span class="word-tile">·</span>').join('')}</div>`).join('');
      container.innerHTML = `
        <style>
          .wordle-card{max-width:620px;margin:auto}.word-clues{display:flex;gap:10px;flex-wrap:wrap;margin:14px 0}.word-clue{font:12px var(--font-mono);padding:10px 13px;background:var(--bg-panel);border:1px solid var(--border);border-radius:7px;color:var(--cyan)}
          .word-grid{display:grid;gap:7px;justify-content:center;margin:20px auto}.word-row{display:flex;gap:7px}.word-tile{width:50px;height:50px;border:2px solid var(--border);border-radius:6px;display:grid;place-items:center;font:700 20px var(--font-mono);position:relative;background:var(--bg-panel)}.word-tile small{font:8px var(--font-mono);position:absolute;right:3px;bottom:1px;opacity:.85}.tile-green{background:#176944;border-color:#28d487}.tile-yellow{background:#80651b;border-color:#f2c84b}.tile-grey{background:#343a49;border-color:#50576a}.word-controls{display:flex;justify-content:center;gap:8px}.word-controls input{max-width:185px;text-transform:uppercase;text-align:center;letter-spacing:.25em;font:700 17px var(--font-mono)}
        </style>
        <div class="stage-progress"><span>ACCESS ATTEMPTS: <strong>${guesses.length} / 6</strong></span><span class="mono">WORD LENGTH: 5</span></div>
        <div class="panel-box wordle-card"><h3 style="margin-top:0">🔐 Crack the five-letter passphrase</h3>
          <p style="color:var(--text-dim)">Use the code clues, then guess a tech word. 🟩 right letter and spot · 🟨 right letter, wrong spot · ⬛ not in the passphrase.</p>
          <div class="word-clues"><span class="word-clue">len(passphrase) → 5</span><span class="word-clue">passphrase[0] → "${secret[0]}"</span></div>
          <div class="word-grid" role="grid" aria-label="Password guesses">${tiles}${emptyRows}</div>
          <form class="word-controls" id="l2-word-form"><input class="terminal-input" id="l2-word-input" maxlength="5" minlength="5" pattern="[A-Za-z]{5}" autocomplete="off" placeholder="GUESS" aria-label="Five letter guess" ${finished ? 'disabled' : ''}><button class="btn btn-primary tap-btn" ${finished ? 'disabled' : ''}>CHECK ↗</button></form>
          <div id="l2-word-feedback" style="margin-top:12px;text-align:center"></div>
          ${finished && guesses.length >= 6 && guesses[guesses.length - 1].guess !== secret ? '<div style="text-align:center;margin-top:14px"><button type="button" class="btn btn-outline" id="l2-retry">↻ Try another passphrase</button></div>' : ''}
        </div>`;
      const form = container.querySelector('#l2-word-form');
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (finished) return;
        const input = container.querySelector('#l2-word-input');
        const guess = input.value.trim().toUpperCase();
        const feedback = container.querySelector('#l2-word-feedback');
        if (guess.length !== 5 || !allowed.has(guess)) {
          feedback.innerHTML = '<div class="feedback-msg err">Almost! Try again — use a five-letter word from the tech word list.</div>';
          return;
        }
        const marks = scoreGuess(guess);
        guesses.push({ guess, marks });
        window.CQAudio.click();
        if (guess === secret) {
          finished = true;
          window.CQAudio.good();
          draw();
          container.querySelector('#l2-word-feedback').innerHTML = `<div class="feedback-msg ok">Passphrase cracked. Clue word: <strong>${secret}</strong></div>`;
          setTimeout(() => onComplete(`Password cracked in ${guesses.length} guess(es). Your clue word is ${secret}.`), 800);
          return;
        }
        if (registerWrong) registerWrong();
        if (guesses.length >= 6) finished = true;
        draw();
        if (finished) container.querySelector('#l2-word-feedback').innerHTML = '<div class="feedback-msg err">Six tries used. Reset the passphrase and give it another shot.</div>';
        else container.querySelector('#l2-word-feedback').innerHTML = '<div class="feedback-msg info">Almost! Try again using the green & yellow tile clues.</div>';
        if (!finished) container.querySelector('#l2-word-input').focus();
      });
      const retry = container.querySelector('#l2-retry');
      if (retry) retry.addEventListener('click', () => { guesses.length = 0; finished = false; draw(); });
    }
    draw();
    return {
      unmount() {},
      nextHint() {
        if (hintIndex >= secret.length) return false;
        hintIndex = Math.min(hintIndex + 1, secret.length);
        setHint(
          hintIndex === secret.length
            ? `Full passphrase: ${secret}`
            : `The passphrase starts with ${secret.slice(0, hintIndex)}${'·'.repeat(5 - hintIndex)}.`,
          { resetCharge: false, keepOpen: true }
        );
        return true;
      }
    };
  }
};
