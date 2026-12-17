// Level 3: Bug Hunt (Rookie, 100 pts)
window.CQLevels = window.CQLevels || {};

window.CQLevels[3] = {
  mount(container, { onComplete, setHint, registerWrong, mode = 'beginner' }) {
    const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    const beginnerBugs = [
      {
        title: 'Puzzle 1 of 4: Spot the Spelling Mistake!',
        desc: 'This welcome message has one spelled-wrong word. Tap the line with the spelling mistake!',
        lines: [
          'Welcome to the College Tech Fest!',
          'Please enter your secrete passcode.',
          'Good luck and have fun!'
        ],
        bugLine: 1,
        failingOutput: 'Message check: "secrete" is misspelled!',
        expectedOutput: 'Please enter your secret passcode.',
        explain: 'In computers and messages alike, "secret" has no extra "e" at the end.',
        patches: [
          { text: 'Please enter your secret passcode.', correct: true },
          { text: 'Please entor your secrete passcode.', correct: false },
          { text: 'Please enter you\'re secrete passcode.', correct: false }
        ],
        hint: 'Read line 2 carefully — look at the word "secrete"!'
      },
      {
        title: 'Puzzle 2 of 4: Typo in Print',
        desc: 'This tiny 3-line script should greet Sam, but the command name has a typo. Tap the buggy line!',
        lines: [
          'name = "Sam"',
          'prnit("Hello, " + name)',
          'print("Welcome!")'
        ],
        bugLine: 1,
        failingOutput: 'Oops! The computer doesn\'t know what "prnit" means.',
        expectedOutput: 'Hello, Sam\nWelcome!',
        explain: 'Computers need exact spelling — fixing "prnit" to "print" lets the computer show your message.',
        patches: [
          { text: 'print("Hello, " + name)', correct: true },
          { text: 'prnt("Hello, " + name)', correct: false },
          { text: 'print("Hello, " + Sam)', correct: false }
        ],
        hint: 'Look at line 2: the letters in "print" got swapped to "prnit"!'
      },
      {
        title: 'Puzzle 3 of 4: Missing Quote Mark',
        desc: 'Text messages in code need quotes on BOTH sides. Tap the line missing its closing quote!',
        lines: [
          'pass_type = "VIP"',
          'message = "Door Open!',
          'print(message)'
        ],
        bugLine: 1,
        failingOutput: 'Oops! The computer kept looking for the closing " quote mark.',
        expectedOutput: 'Door Open!',
        explain: 'Every piece of text needs an opening " and a closing " so the computer knows where the text ends.',
        patches: [
          { text: 'message = "Door Open!"', correct: true },
          { text: 'message = Door Open!', correct: false },
          { text: 'message = "Door Open', correct: false }
        ],
        hint: 'Look at the end of line 2 — there is a `"` at the start of "Door Open!, but none at the end!'
      },
      {
        title: 'Puzzle 4 of 4: Wrong Brackets',
        desc: 'Brackets always come in matching pairs like ( ) or [ ]. Tap the line with mismatched brackets!',
        lines: [
          'snacks = ["tea", "samosa"]',
          'items = 2',
          'print("Count:", items]',
          'print("Order ready!")'
        ],
        bugLine: 2,
        failingOutput: 'Oops! Line 3 starts with "(" but ends with "]".',
        expectedOutput: 'Count: 2\nOrder ready!',
        explain: 'A round opening bracket "(" must always close with a round ")" — not a square "]".',
        patches: [
          { text: 'print("Count:", items)', correct: true },
          { text: 'print["Count:", items]', correct: false },
          { text: 'print("Count:", items}', correct: false }
        ],
        hint: 'Check line 3: it opens with `(` after print, but closes with `]` instead of `)`!'
      }
    ];

    const proBugs = [
      {
        title: 'Glitch #1: The Undefined Crash',
        desc: 'The mainframe team badge printer keeps crashing with "undefined" on the last loop step!',
        lines: [
          'const badges = ["ROOKIE", "HACKER", "BOSS"];',
          'let output = [];',
          'for (let i = 0; i <= badges.length; i++) {',
          '  output.push(badges[i].toUpperCase());',
          '}',
          'return output;'
        ],
        bugLine: 2,
        failingOutput: 'TypeError: Cannot read properties of undefined (reading "toUpperCase") at i = 3',
        expectedOutput: '["ROOKIE", "HACKER", "BOSS"]',
        explain: 'Array indices run from 0 to length - 1, so `<` stops safely before reading past the end.',
        patches: [
          { text: 'for (let i = 1; i <= badges.length; i++) {', correct: false },
          { text: 'for (let i = 0; i < badges.length; i++) {', correct: true },
          { text: 'for (let i = 0; i == badges.length; i++) {', correct: false }
        ],
        hint: 'Array indices go from 0 to length - 1. Look closely at `<=` on line 3!'
      },
      {
        title: 'Glitch #2: Everyone Is Admin?!',
        desc: 'Guests are accidentally getting Admin access when logging into the fest portal!',
        lines: [
          'function checkAccess(userRole) {',
          '  let role = userRole;',
          '  if (role = "admin") {',
          '    return "FULL_MAINFRAME_ACCESS";',
          '  }',
          '  return "GUEST_ONLY";',
          '}'
        ],
        bugLine: 2,
        failingOutput: 'checkAccess("guest") returned "FULL_MAINFRAME_ACCESS" !!',
        expectedOutput: 'checkAccess("guest") -> "GUEST_ONLY"',
        explain: 'Using `===` compares values cleanly instead of overwriting `role` with `=`.',
        patches: [
          { text: 'if (role === "admin") {', correct: true },
          { text: 'if (role !== "admin") {', correct: false },
          { text: 'if ("admin" = role) {', correct: false }
        ],
        hint: 'Single `=` assigns a value instead of comparing it! Look at line 3.'
      },
      {
        title: 'Glitch #3: The Premature Return',
        desc: 'The score-calculator only counts the VERY FIRST challenge and ignores the rest!',
        lines: [
          'function totalPoints(scores) {',
          '  let total = 0;',
          '  for (const pts of scores) {',
          '    total += pts;',
          '    return total;',
          '  }',
          '}'
        ],
        bugLine: 4,
        failingOutput: 'totalPoints([100, 200, 400]) returned 100 instead of 700!',
        expectedOutput: 'totalPoints([100, 200, 400]) -> 700',
        explain: 'Moving `return total;` outside the loop lets every item get added first.',
        patches: [
          { text: 'total = pts;', correct: false },
          { text: 'continue;', correct: false },
          { text: '// Move `return total;` AFTER the closing `}` of the loop', correct: true }
        ],
        hint: '`return total;` is inside the loop body, so it exits on the very first iteration!'
      }
    ];

    const bugs = mode === 'beginner' ? beginnerBugs : proBugs;
    let idx = 0;
    let selectedLine = null;
    let solvedCurrent = false;

    function render() {
      const b = bugs[idx];
      setHint(b.hint);

      container.innerHTML = `
        <div class="stage-progress">
          <span>BUGS FIXED: <strong>${idx} / ${bugs.length}</strong></span>
          <div class="pip-row">
            ${bugs.map((_, i) => `<span class="pip ${i < idx ? 'done' : i === idx ? 'current' : ''}"></span>`).join('')}
          </div>
        </div>

        <div class="bug-layout">
          <div class="panel-box">
            <h3 style="margin:0 0 6px;">${b.title}</h3>
            <p style="margin:0 0 12px; color:var(--text-dim); font-size:0.92rem;">${b.desc}</p>
            <div style="font-family:var(--font-mono); font-size:0.76rem; color:var(--cyan); margin-bottom:8px;">
              STEP 1: TAP THE LINE WITH THE MISTAKE ↓
            </div>
            <div class="code-lines">
              ${b.lines
                .map(
                  (line, i) => `
                  <button type="button" class="code-line-btn tap-btn ${selectedLine === i ? (solvedCurrent ? 'patched' : 'selected') : ''}" data-line="${i}">
                    <span class="ln">${i + 1}</span>
                    <span>${esc(line)}</span>
                  </button>`
                )
                .join('')}
            </div>
          </div>

          <div class="panel-box">
            <div style="font-family:var(--font-mono); font-size:0.75rem; color:#ff7c9b; margin-bottom:6px;">
              🔴 WHAT WENT WRONG:
            </div>
            <pre class="code-block" style="border-color:rgba(255,51,102,0.4); color:#ff9eb5; margin-bottom:12px;">${esc(b.failingOutput)}</pre>

            <div style="font-family:var(--font-mono); font-size:0.75rem; color:var(--emerald); margin-bottom:6px;">
              🟢 WHAT WE WANT:
            </div>
            <pre class="code-block" style="border-color:rgba(0,255,157,0.3); color:var(--emerald); margin-bottom:14px;">${esc(b.expectedOutput)}</pre>

            <div id="l3-patch-area">
              ${
                selectedLine === null
                  ? `<div class="feedback-msg info">👈 Tap a line on the left to check it!</div>`
                  : selectedLine !== b.bugLine
                  ? `<div class="feedback-msg err">Almost! Try again — Line ${selectedLine + 1} looks okay. Check the other lines!</div>`
                  : `
                    <div style="font-family:var(--font-mono); font-size:0.76rem; color:var(--amber); margin-bottom:6px;">
                      STEP 2: GREAT EYE! PICK THE FIXED LINE:
                    </div>
                    <div class="patch-options">
                      ${b.patches
                        .map(
                          (p, pi) => `<button type="button" class="patch-btn tap-btn" data-patch="${pi}">${esc(p.text)}</button>`
                        )
                        .join('')}
                    </div>
                  `
              }
            </div>
            <div id="l3-fb"></div>
          </div>
        </div>
      `;

      container.querySelectorAll('[data-line]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (solvedCurrent) return;
          const picked = Number(btn.dataset.line);
          selectedLine = picked;
          if (picked === b.bugLine) {
            window.CQAudio.good();
            render();
          } else {
            window.CQAudio.bad();
            if (registerWrong) registerWrong();
            render();
          }
        });
      });

      container.querySelectorAll('[data-patch]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (solvedCurrent) return;
          const patch = b.patches[Number(btn.dataset.patch)];
          const fb = container.querySelector('#l3-fb');
          if (patch.correct) {
            solvedCurrent = true;
            window.CQAudio.good();
            fb.innerHTML = `<div class="feedback-msg ok">✅ Fixed! ${esc(b.explain)}</div>`;
            setTimeout(() => {
              idx++;
              selectedLine = null;
              solvedCurrent = false;
              if (idx >= bugs.length) {
                onComplete(
                  mode === 'beginner'
                    ? 'All 4 spelling & code slip-ups spotted and fixed!'
                    : 'All 3 mainframe scripts debugged and passing unit tests!'
                );
              } else {
                render();
              }
            }, 1150);
          } else {
            window.CQAudio.bad();
            const pen = registerWrong ? registerWrong() : { deducted: 0 };
            const note = pen.deducted > 0 ? ` (-${pen.deducted} pts)` : '';
            fb.innerHTML = `<div class="feedback-msg err">Almost! Try again — look closely at the spelling and symbols.${note}</div>`;
          }
        });
      });
    }

    render();
    return { unmount() {} };
  }
};
