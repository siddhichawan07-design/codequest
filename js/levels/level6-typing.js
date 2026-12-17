// Level 6: Typing Speed Coder (Hacker, 200 pts)
window.CQLevels = window.CQLevels || {};

window.CQLevels[6] = {
  mount(container, { onComplete, setHint, registerWrong, mode = 'beginner' }) {
    const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    if (mode === 'beginner') {
      const lines = [
        {
          title: 'Line 1 of 3: Say Hello!',
          code: 'print("Hello")',
          hint: 'Watch the capital H in "Hello" and include the quotes and round brackets!'
        },
        {
          title: 'Line 2 of 3: Save a Name',
          code: 'name = "Sam"',
          hint: 'Put one space on each side of `=`, and capitalize S in "Sam".'
        },
        {
          title: 'Line 3 of 3: Simple Addition',
          code: 'sum = 5 + 3',
          hint: 'Type `sum = 5 + 3` with spaces around `=` and `+`.'
        }
      ];

      let lIdx = 0;
      let typed = '';
      let timeLeft = 60;
      let started = false;
      let timerStartMs = null;
      let totalTypedChars = 0;
      let totalCorrectChars = 0;
      let currentKeystrokes = 0;
      let currentErrors = 0;
      let ticker = null;
      let finished = false;
      let pasteWarning = '';

      function stopTicker() {
        if (ticker) {
          clearInterval(ticker);
          ticker = null;
        }
      }

      function getLiveStats() {
        const elapsedMin = timerStartMs ? Math.max((Date.now() - timerStartMs) / 60000, 1 / 60) : 1 / 60;
        const target = lines[lIdx].code;
        let lineCorrect = 0;
        for (let i = 0; i < typed.length; i++) {
          if (typed[i] === target[i]) lineCorrect++;
        }
        const totalOk = totalCorrectChars + lineCorrect;
        const wpm = started ? Math.round(totalOk / 5 / elapsedMin) : 0;
        const totalKeys = currentKeystrokes + totalTypedChars;
        const acc =
          totalKeys === 0
            ? 100
            : Math.max(0, Math.round(((totalKeys - currentErrors) / totalKeys) * 100));
        return { wpm, acc };
      }

      function renderLineHtml() {
        const target = lines[lIdx].code;
        let html = '';
        for (let i = 0; i < target.length; i++) {
          const ch = esc(target[i]);
          if (i < typed.length) {
            html += `<span class="${typed[i] === target[i] ? 'ch-done' : 'ch-err'}">${ch}</span>`;
          } else if (i === typed.length) {
            html += `<span class="ch-curr">${ch}</span>`;
          } else {
            html += `<span class="ch-todo">${ch}</span>`;
          }
        }
        return html;
      }

      function updateHud() {
        const { wpm, acc } = getLiveStats();
        const wEl = container.querySelector('#l6b-wpm');
        const aEl = container.querySelector('#l6b-acc');
        const tEl = container.querySelector('#l6b-time');
        const cEl = container.querySelector('#l6b-code');
        if (wEl) wEl.textContent = `${wpm} WPM`;
        if (aEl) aEl.textContent = `${acc}%`;
        if (tEl) tEl.textContent = `${timeLeft}s`;
        if (cEl) cEl.innerHTML = renderLineHtml();
      }

      function resetAll() {
        stopTicker();
        lIdx = 0;
        typed = '';
        timeLeft = 60;
        started = false;
        timerStartMs = null;
        totalTypedChars = 0;
        totalCorrectChars = 0;
        currentKeystrokes = 0;
        currentErrors = 0;
        finished = false;
        pasteWarning = '';
        renderBeginner();
      }

      function renderBeginner() {
        const item = lines[lIdx];
        setHint(item.hint);

        container.innerHTML = `
          <div class="stage-progress">
            <span>LINES TYPED: <strong>${lIdx} / ${lines.length}</strong></span>
            <div class="pip-row">
              ${lines.map((_, i) => `<span class="pip ${i < lIdx ? 'done' : i === lIdx ? 'current' : ''}"></span>`).join('')}
            </div>
          </div>

          <div class="panel-box">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:12px;">
              <h3 style="margin:0;">⌨️ ${item.title}</h3>
              <span style="font-family:var(--font-mono); font-size:0.8rem; color:var(--emerald);">PASS AT ≥ 90% ACCURACY IN 60s</span>
            </div>

            <div class="typing-hud">
              <div class="t-stat"><span class="t-stat-label">SPEED</span><span class="t-stat-val" id="l6b-wpm">0 WPM</span></div>
              <div class="t-stat"><span class="t-stat-label">ACCURACY</span><span class="t-stat-val" id="l6b-acc">100%</span></div>
              <div class="t-stat"><span class="t-stat-label">TIME LEFT</span><span class="t-stat-val" id="l6b-time" style="color:var(--amber);">${timeLeft}s</span></div>
              <div class="t-stat"><span class="t-stat-label">LINE</span><span class="t-stat-val">${lIdx + 1} / ${lines.length}</span></div>
            </div>

            <div class="typing-box" id="l6b-box" tabindex="0">
              <div id="l6b-code">${renderLineHtml()}</div>
              <input type="text" class="typing-hidden-input" id="l6b-in" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" />
            </div>

            <div style="margin-top:12px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
              <span style="font-size:0.86rem; color:var(--text-dim);">Tap the box above and type the exact line (copy-paste is disabled).</span>
              <button type="button" class="btn btn-sm btn-outline tap-btn" id="l6b-restart">↺ Restart (60s)</button>
            </div>
            <div id="l6b-fb">${pasteWarning ? `<div class="feedback-msg err">${pasteWarning}</div>` : ''}</div>
          </div>
        `;

        const box = container.querySelector('#l6b-box');
        const input = container.querySelector('#l6b-in');
        const fb = container.querySelector('#l6b-fb');

        box.addEventListener('click', () => input.focus());
        input.focus();

        input.addEventListener('paste', (e) => {
          e.preventDefault();
          window.CQAudio.bad();
          pasteWarning = 'No copy-pasting! Please type the short line yourself.';
          fb.innerHTML = `<div class="feedback-msg err">${pasteWarning}</div>`;
        });

        container.querySelector('#l6b-restart').addEventListener('click', () => {
          window.CQAudio.click();
          resetAll();
        });

        input.addEventListener('input', () => {
          if (finished) return;
          pasteWarning = '';
          const val = input.value;
          const target = lines[lIdx].code;

          if (!started && val.length > 0) {
            started = true;
            timerStartMs = Date.now();
            ticker = setInterval(() => {
              timeLeft = Math.max(0, 60 - Math.floor((Date.now() - timerStartMs) / 1000));
              updateHud();
              if (timeLeft <= 0) {
                stopTicker();
                finished = true;
                input.disabled = true;
                window.CQAudio.bad();
                const pen = registerWrong ? registerWrong() : { deducted: 0 };
                const note = pen.deducted > 0 ? ` (-${pen.deducted} pts)` : '';
                fb.innerHTML = `<div class="feedback-msg err">Almost! Time's up — hit Restart to try the 60-second sprint again!${note}</div>`;
              }
            }, 250);
          }

          if (val.length > typed.length) {
            const added = val[val.length - 1];
            const expected = target[val.length - 1];
            currentKeystrokes++;
            if (added === expected) window.CQAudio.type();
            else {
              currentErrors++;
              window.CQAudio.bad();
            }
          }

          typed = val.slice(0, target.length);
          input.value = typed;
          updateHud();

          if (typed === target) {
            totalTypedChars += target.length;
            totalCorrectChars += target.length;
            typed = '';
            window.CQAudio.good();

            if (lIdx + 1 >= lines.length) {
              stopTicker();
              finished = true;
              input.disabled = true;
              const { wpm, acc } = getLiveStats();
              if (acc >= 90) {
                fb.innerHTML = `<div class="feedback-msg ok">✅ All 3 lines typed! Speed: ${wpm} WPM • Accuracy: ${acc}%!</div>`;
                setTimeout(() => onComplete(`All 3 short lines typed at ${wpm} WPM with ${acc}% accuracy!`), 850);
              } else {
                const pen = registerWrong ? registerWrong() : { deducted: 0 };
                const note = pen.deducted > 0 ? ` (-${pen.deducted} pts)` : '';
                fb.innerHTML = `<div class="feedback-msg err">Almost! Accuracy was ${acc}% (need ≥ 90%). Hit Restart and take your time!${note}</div>`;
              }
            } else {
              lIdx++;
              renderBeginner();
            }
          }
        });
      }

      renderBeginner();
      return {
        unmount() {
          stopTicker();
        }
      };
    }

    // PRO MODE: Original JS & Python code payloads (with paste blocked)
    const payloads = [
      {
        title: 'Payload 1 of 2: Firewall Filter Injection (JavaScript)',
        targetWpm: 22,
        targetAcc: 85,
        code: 'const unlock = ports.filter(p => p.open && p.id !== 404).map(p => p.key);',
        hint: 'Click the code terminal and type fast & accurately! You need at least 22 WPM and 85% accuracy.'
      },
      {
        title: 'Payload 2 of 2: XOR Cipher Decoder (Python)',
        targetWpm: 25,
        targetAcc: 85,
        code: 'def decode_key(msg): return "".join(chr(ord(c) ^ 42) for c in msg)',
        hint: 'Watch out for symbols like `^`, `""`, and colons `:`. Backspace fixes typos anytime!'
      }
    ];

    let pIdx = 0;
    let typed = '';
    let startTime = null;
    let totalKeystrokes = 0;
    let errorKeystrokes = 0;
    let combo = 0;
    let maxCombo = 0;
    let ticker = null;

    function stopTicker() {
      if (ticker) {
        clearInterval(ticker);
        ticker = null;
      }
    }

    function calcStats() {
      if (!startTime) return { wpm: 0, acc: 100, secs: 0 };
      const elapsedMin = Math.max((Date.now() - startTime) / 60000, 1 / 60);
      const secs = Math.floor((Date.now() - startTime) / 1000);
      let correctChars = 0;
      const target = payloads[pIdx].code;
      for (let i = 0; i < typed.length; i++) {
        if (typed[i] === target[i]) correctChars++;
      }
      const wpm = Math.round(correctChars / 5 / elapsedMin);
      const acc = totalKeystrokes === 0 ? 100 : Math.max(0, Math.round(((totalKeystrokes - errorKeystrokes) / totalKeystrokes) * 100));
      return { wpm, acc, secs };
    }

    function renderCodeHtml() {
      const target = payloads[pIdx].code;
      let html = '';
      for (let i = 0; i < target.length; i++) {
        const ch = esc(target[i]);
        if (i < typed.length) html += `<span class="${typed[i] === target[i] ? 'ch-done' : 'ch-err'}">${ch}</span>`;
        else if (i === typed.length) html += `<span class="ch-curr">${ch}</span>`;
        else html += `<span class="ch-todo">${ch}</span>`;
      }
      return html;
    }

    function updateHudOnly() {
      const { wpm, acc } = calcStats();
      const wpmEl = container.querySelector('#l6-wpm');
      const accEl = container.querySelector('#l6-acc');
      const comboEl = container.querySelector('#l6-combo');
      const progEl = container.querySelector('#l6-prog');
      const boxEl = container.querySelector('#l6-box-code');
      if (wpmEl) wpmEl.textContent = `${wpm}`;
      if (accEl) accEl.textContent = `${acc}%`;
      if (comboEl) comboEl.textContent = `${combo}x`;
      if (progEl) progEl.textContent = `${Math.round((typed.length / payloads[pIdx].code.length) * 100)}%`;
      if (boxEl) boxEl.innerHTML = renderCodeHtml();
    }

    function render() {
      stopTicker();
      const p = payloads[pIdx];
      setHint(p.hint);

      container.innerHTML = `
        <div class="stage-progress">
          <span>CODE PAYLOADS INJECTED: <strong>${pIdx} / ${payloads.length}</strong></span>
          <div class="pip-row">
            ${payloads.map((_, i) => `<span class="pip ${i < pIdx ? 'done' : i === pIdx ? 'current' : ''}"></span>`).join('')}
          </div>
        </div>

        <div class="panel-box">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:12px;">
            <h3 style="margin:0;">${p.title}</h3>
            <span style="font-family:var(--font-mono); font-size:0.78rem; color:var(--amber);">
              TARGET: ≥ ${p.targetWpm} WPM & ≥ ${p.targetAcc}% ACC
            </span>
          </div>

          <div class="typing-hud">
            <div class="t-stat"><span class="t-stat-label">LIVE WPM</span><span class="t-stat-val" id="l6-wpm">0</span></div>
            <div class="t-stat"><span class="t-stat-label">ACCURACY</span><span class="t-stat-val" id="l6-acc">100%</span></div>
            <div class="t-stat"><span class="t-stat-label">COMBO</span><span class="t-stat-val" id="l6-combo">0x</span></div>
            <div class="t-stat"><span class="t-stat-label">PROGRESS</span><span class="t-stat-val" id="l6-prog">0%</span></div>
          </div>

          <div class="typing-box" id="l6-box" tabindex="0">
            <div id="l6-box-code">${renderCodeHtml()}</div>
            <input type="text" class="typing-hidden-input" id="l6-input" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" />
          </div>

          <div style="margin-top:12px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
            <span style="font-size:0.84rem; color:var(--text-dim);">Click inside the code box and start typing — timer starts on your first keystroke!</span>
            <button type="button" class="btn btn-sm btn-outline tap-btn" id="l6-restart">↺ Restart Payload</button>
          </div>
          <div id="l6-fb"></div>
        </div>
      `;

      const box = container.querySelector('#l6-box');
      const hiddenInput = container.querySelector('#l6-input');
      const fb = container.querySelector('#l6-fb');

      box.addEventListener('click', () => hiddenInput.focus());
      hiddenInput.focus();

      hiddenInput.addEventListener('paste', (e) => {
        e.preventDefault();
        window.CQAudio.bad();
        fb.innerHTML = `<div class="feedback-msg err">No copy-pasting! Type the payload manually.</div>`;
      });

      container.querySelector('#l6-restart').addEventListener('click', () => {
        window.CQAudio.click();
        resetPayload();
        render();
      });

      hiddenInput.addEventListener('input', () => {
        const val = hiddenInput.value;
        const target = p.code;
        if (!startTime && val.length > 0) {
          startTime = Date.now();
          ticker = setInterval(updateHudOnly, 250);
        }

        if (val.length > typed.length) {
          const addedChar = val[val.length - 1];
          const expectedChar = target[val.length - 1];
          totalKeystrokes++;
          if (addedChar === expectedChar) {
            combo++;
            if (combo > maxCombo) maxCombo = combo;
            window.CQAudio.type();
          } else {
            errorKeystrokes++;
            combo = 0;
            window.CQAudio.bad();
          }
        }

        typed = val.slice(0, target.length);
        hiddenInput.value = typed;
        updateHudOnly();

        if (typed === target) {
          stopTicker();
          const { wpm, acc } = calcStats();
          if (wpm >= p.targetWpm && acc >= p.targetAcc) {
            window.CQAudio.good();
            fb.innerHTML = `<div class="feedback-msg ok">✅ Payload ${pIdx + 1} Injected! Speed: ${wpm} WPM • Accuracy: ${acc}% • Max Combo: ${maxCombo}x</div>`;
            hiddenInput.disabled = true;
            setTimeout(() => {
              pIdx++;
              if (pIdx >= payloads.length) {
                onComplete(`Firewall overridden at ${wpm} WPM with ${acc}% accuracy!`);
              } else {
                resetPayload();
                render();
              }
            }, 950);
          } else {
            window.CQAudio.bad();
            if (registerWrong) registerWrong();
            fb.innerHTML = `<div class="feedback-msg err">Almost! Try again — typed (${wpm} WPM, ${acc}% acc), need ≥ ${p.targetWpm} WPM & ≥ ${p.targetAcc}% acc.</div>`;
          }
        }
      });
    }

    function resetPayload() {
      stopTicker();
      typed = '';
      startTime = null;
      totalKeystrokes = 0;
      errorKeystrokes = 0;
      combo = 0;
      maxCombo = 0;
    }

    render();
    return {
      unmount() {
        stopTicker();
      }
    };
  }
};
