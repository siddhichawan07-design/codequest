// Level 1: Emoji Decoder (Rookie, 100 pts)
window.CQLevels = window.CQLevels || {};

window.CQLevels[1] = {
  mount(container, { onComplete, setHint, registerWrong, mode = 'beginner', grade = 'FY', seed = 1 }) {
    const clean = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    if (mode === 'beginner') {
      const bank = [
        {
          emoji: '📶  📡  💻',
          clue: 'Wireless internet that connects your phone or laptop without any cables.',
          answer: 'WiFi',
          options: ['WiFi', 'Bluetooth', 'Printer', 'Charger'],
          hint: 'Think of the wireless internet signal you connect to at college or a café!',
          explain: 'WiFi lets devices connect to the internet through invisible radio waves.'
        },
        {
          emoji: '📧  ✉️  ⚡',
          clue: 'Sending a letter or message across the internet in just seconds.',
          answer: 'Email',
          options: ['Alarm', 'Email', 'Keyboard', 'Speaker'],
          hint: 'An "electronic" letter sent from one inbox to another.',
          explain: 'Email stands for electronic mail — messages delivered online.'
        },
        {
          emoji: '🤳  📸  😊',
          clue: 'Taking a photo of yourself using the front camera on your phone.',
          answer: 'Selfie',
          options: ['Screenshot', 'Wallpaper', 'Selfie', 'Ringtone'],
          hint: 'A photo you take of your-SELF!',
          explain: 'A selfie is a quick self-portrait snapped with a phone camera.'
        },
        {
          emoji: '⬇️  📁  💾',
          clue: 'Saving a song, photo, or app from the internet onto your own device.',
          answer: 'Download',
          options: ['Upload', 'Download', 'Delete', 'Restart'],
          hint: 'Look at the down arrow ⬇️ — bringing a file DOWN from the internet to your phone.',
          explain: 'Downloading copies a file from the internet onto your phone or laptop.'
        },
        {
          emoji: '🔒  🔑  🛡️',
          clue: 'A secret word or PIN that keeps your account safe from strangers.',
          answer: 'Password',
          options: ['Password', 'Battery', 'Flashlight', 'Calendar'],
          hint: 'A secret "word" you type to "pass" through a digital lock!',
          explain: 'A password proves it is really you before opening an account.'
        },
        {
          emoji: '☁️  🗂️  🌍',
          clue: 'Storing your photos and files safely online so you can open them anywhere.',
          answer: 'Cloud',
          options: ['Hotspot', 'Cloud', 'Mouse', 'Earphones'],
          hint: 'Look at the fluffy ☁️ sky icon — Google Drive and iCloud use this name!',
          explain: 'The Cloud means saving files on secure online servers instead of only on one phone.'
        }
      ];

      // Pick 5 puzzles from the 6 everyday tech words
      const puzzles = bank.slice(0, 5);
      let idx = 0;
      let locked = false;

      function renderBeginner() {
        const p = puzzles[idx];
        locked = false;
        setHint(p.hint);

        container.innerHTML = `
          <div class="stage-progress">
            <span>EVERYDAY TECH CLUES: <strong>${idx + 1} / ${puzzles.length}</strong></span>
            <div class="pip-row">
              ${puzzles.map((_, i) => `<span class="pip ${i < idx ? 'done' : i === idx ? 'current' : ''}"></span>`).join('')}
            </div>
          </div>

          <div class="emoji-stage">
            <div class="emoji-display">
              <div class="emoji-glyphs">${p.emoji}</div>
              <div class="emoji-clue">${p.clue}</div>
            </div>

            <div class="panel-box">
              <div style="text-align:center; margin-bottom:14px; color:var(--text-dim); font-size:0.95rem;">
                Tap the everyday tech word that matches these emojis:
              </div>
              <div class="mc-grid">
                ${p.options
                  .map(
                    (opt) => `
                    <button type="button" class="mc-btn tap-btn" data-opt="${clean(opt)}">
                      ${clean(opt)}
                    </button>`
                  )
                  .join('')}
              </div>
              <div id="l1-feedback"></div>
            </div>
          </div>
        `;

        const fb = container.querySelector('#l1-feedback');
        container.querySelectorAll('[data-opt]').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (locked) return;
            const chosen = btn.dataset.opt;
            if (chosen.toLowerCase() === p.answer.toLowerCase()) {
              locked = true;
              btn.classList.add('correct');
              window.CQAudio.good();
              fb.innerHTML = `<div class="feedback-msg ok">✅ Nice! <strong>${p.answer}</strong> — ${p.explain}</div>`;
              setTimeout(() => {
                idx++;
                if (idx >= puzzles.length) {
                  onComplete('Awesome! You decoded all 5 everyday tech emoji clues.');
                } else {
                  renderBeginner();
                }
              }, 850);
            } else {
              window.CQAudio.bad();
              btn.classList.add('wrong');
              const pen = registerWrong ? registerWrong() : { deducted: 0 };
              const note = pen.deducted > 0 ? ` (-${pen.deducted} pts)` : '';
              fb.innerHTML = `<div class="feedback-msg err">Almost! Try again — read the one-line clue under the emojis.${note}</div>`;
            }
          });
        });
      }

      renderBeginner();
      return { unmount() {} };
    }

    // PRO MODE: Original randomized FY/SY/TY loop traces
    const safeGrade = ['FY', 'SY', 'TY'].includes(grade) ? grade : 'FY';
    const roundCount = 5;
    const variantFor = (round) => Math.abs(seed + round * 37) % 4;
    const makeQuestion = (round) => {
      const v = variantFor(round);
      if (safeGrade === 'FY') {
        const n = 2 + ((v + round) % 4);
        const modes = [
          { code: `for i in range(${n}):\n    print("⭐")`, output: Array(n).fill('⭐').join(' ') },
          { code: `for i in range(1, ${n + 1}):\n    print(i)`, output: Array.from({ length: n }, (_, i) => i + 1).join(' ') },
          { code: `for i in range(${n}):\n    print(i * 2)`, output: Array.from({ length: n }, (_, i) => i * 2).join(' ') },
          { code: `for i in range(1, ${n + 1}):\n    print(i + 1)`, output: Array.from({ length: n }, (_, i) => i + 2).join(' ') }
        ];
        const m = modes[v];
        return { emoji: '🔁  🔢  🖨️', title: 'LOOP TRACE', code: m.code, output: m.output, wrong: [m.output.split(' ').slice(1).join(' '), m.output.split(' ').reverse().join(' '), 'No output'] };
      }
      if (safeGrade === 'SY') {
        const rows = 2 + ((v + round) % 3);
        const cols = 2 + ((v * 2 + round) % 3);
        const evenMark = ['🟩', '🔵', '⭐', '🟨'][v];
        const oddMark = ['⬜', '⚪', '▫️', '⬛'][v];
        const out = [];
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) out.push((r + c) % 2 === 0 ? evenMark : oddMark);
        const good = out.join(' ');
        return { emoji: '🔁  🔁  ❓  🖨️', title: 'NESTED LOOP + IF', code: `for row in range(${rows}):\n    for col in range(${cols}):\n        if (row + col) % 2 == 0:\n            print("${evenMark}")\n        else:\n            print("${oddMark}")`, output: good, wrong: [out.slice(0, cols).join(' '), out.map((_, i) => (i % 2 ? oddMark : evenMark)).join(' '), [...out].reverse().join(' ')] };
      }
      const start = 1 + v + (round % 2);
      const step = 1 + ((v + round) % 3);
      const count = 2 + ((v * 2 + round) % 3);
      const answer = start + (step * count * (count + 1)) / 2;
      return { emoji: '📦  ➕  🔢  🔁  🖨️', title: 'VARIABLE + COUNTER', code: `total = ${start}\nfor counter in range(1, ${count + 1}):\n    total += counter * ${step}\nprint(total)`, output: String(answer), wrong: [String(start + count * step), String(start + (step * count * (count - 1)) / 2), String(start + count + step)] };
    };
    const questions = Array.from({ length: roundCount }, (_, i) => makeQuestion(i));
    let idx = 0;
    const solved = [];
    let locked = false;

    function renderPro() {
      if (idx >= roundCount) {
        const digits = solved.join('').split('').reduce((n, ch) => (n * 7 + ch.charCodeAt(0)) % 900, seed % 900) + 100;
        onComplete(`All five ${safeGrade} signal traces solved. Your three-digit clue is ${String(digits).padStart(3, '0')}.`);
        return;
      }
      locked = false;
      const q = questions[idx];
      const choices = [...new Set([q.output, ...q.wrong, 'No output', 'The loop runs forever'])].slice(0, 4);
      const shift = Math.abs(seed + idx * 19) % choices.length;
      const ordered = choices.slice(shift).concat(choices.slice(0, shift));
      setHint(`Trace the loop one step at a time. This ${safeGrade} route is randomized for your login.`);
      container.innerHTML = `
        <div class="stage-progress"><span>OUTPUTS DECODED: <strong>${idx + 1} / ${roundCount}</strong></span><div class="pip-row">${questions.map((_, i) => `<span class="pip ${i < idx ? 'done' : i === idx ? 'current' : ''}"></span>`).join('')}</div></div>
        <div class="emoji-stage"><div class="emoji-display"><div class="emoji-glyphs">${q.emoji}</div><div class="emoji-clue">${q.title} · ${safeGrade} ROUTE · Which output does this program print?</div></div>
          <pre class="code-block">${clean(q.code)}</pre>
          <div class="panel-box"><div style="text-align:center;margin-bottom:12px;color:var(--text-dim);">Pick the mainframe output:</div>
            <div class="chip-bank">${ordered.map((choice, i) => `<button type="button" class="code-chip tap-btn" data-answer="${i}">${clean(choice)}</button>`).join('')}</div><div id="l1-feedback"></div>
          </div>
        </div>`;
      container.querySelectorAll('[data-answer]').forEach((button) =>
        button.addEventListener('click', () => {
          if (locked) return;
          const answer = ordered[Number(button.dataset.answer)];
          const feedback = container.querySelector('#l1-feedback');
          if (answer === q.output) {
            locked = true;
            solved.push(q.output);
            window.CQAudio.good();
            feedback.innerHTML = `<div class="feedback-msg ok">✅ Correct output. The loop ran ${q.output.split(' ').length} step(s).</div>`;
            setTimeout(() => {
              idx++;
              renderPro();
            }, 550);
          } else {
            window.CQAudio.bad();
            const pen = registerWrong ? registerWrong() : { deducted: 0 };
            const note = pen.deducted > 0 ? ` (-${pen.deducted} pts)` : '';
            feedback.innerHTML = `<div class="feedback-msg err">Almost! Try again — trace the counter and check the loop boundary.${note}</div>`;
          }
        })
      );
    }
    renderPro();
    return { unmount() {} };
  }
};
