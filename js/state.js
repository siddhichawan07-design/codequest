// Central Game State, Level Definitions & Fest Leaderboard
window.CQState = (() => {
  const STORAGE_KEY = 'codequest_mainframe_run_v1';
  const BOARD_KEY = 'codequest_mainframe_board_v1';

  const LEVELS = [
    {
      id: 1,
      title: 'Emoji Decoder',
      tier: 'Rookie',
      difficulty: 'Easy',
      points: 100,
      icon: '🧩',
      subtitle: 'Trace five emoji-coded programs. Your year group gets a randomized set of outputs.',
      beginnerSubtitle: 'Match 5 emoji clues to everyday tech words — no coding knowledge needed!'
    },
    {
      id: 2,
      title: 'Password Cracker',
      tier: 'Rookie',
      difficulty: 'Easy',
      points: 100,
      icon: '🔐',
      subtitle: 'Bypass 3 cyber-locks using string slicing, binary register switches, and live passkey assertions.',
      beginnerSubtitle: 'Crack 2 fun daily-life PINs and 1 simple letter-shift code using the alphabet helper!'
    },
    {
      id: 3,
      title: 'Bug Hunt',
      tier: 'Rookie',
      difficulty: 'Easy',
      points: 100,
      icon: '🐛',
      subtitle: 'Inspect 3 glitching mainframe scripts, click the exact buggy line, and deploy the right patch!',
      beginnerSubtitle: 'Spot a spelling slip and 3 tiny typos in short messages and 3-line snippets!'
    },
    {
      id: 4,
      title: 'Code Jumble',
      tier: 'Rookie',
      difficulty: 'Easy',
      points: 100,
      icon: '🔀',
      subtitle: 'Rebuild scrambled programs in the right execution order so the mainframe scripts run cleanly.',
      beginnerSubtitle: 'Put everyday life steps in order (like making tea or using an ATM), plus one tiny 4-line code puzzle!'
    },
    {
      id: 5,
      title: 'Robot Maze',
      tier: 'Hacker',
      difficulty: 'Medium',
      points: 200,
      icon: '🤖',
      subtitle: 'Program maintenance bot KRV-9 using compact command blocks & REPEAT loops to unlock laser gates.',
      beginnerSubtitle: 'Guide the cute robot to the exit using simple Up, Down, Left, Right arrow buttons!'
    },
    {
      id: 6,
      title: 'Typing Speed Coder',
      tier: 'Hacker',
      difficulty: 'Medium',
      points: 200,
      icon: '⌨️',
      subtitle: 'Inject real code payloads at speed before the firewall trace locks you out!',
      beginnerSubtitle: 'Type 3 short, friendly lines in 60 seconds with at least 90% accuracy (no copy-paste!).'
    },
    {
      id: 7,
      title: 'Logic Gate Builder',
      tier: 'Hacker',
      difficulty: 'Medium',
      points: 200,
      icon: '⚡',
      subtitle: 'Wire digital logic gates (AND, OR, XOR, NAND) on live circuits to satisfy the security truth tables.',
      beginnerSubtitle: 'Control lights and locks with simple ON/OFF switches using AND, OR, and NOT!'
    },
    {
      id: 8,
      title: 'Escape the Server Room',
      tier: 'Boss',
      difficulty: 'Boss Fusion',
      points: 400,
      icon: '🖥️',
      subtitle: 'Final Lockdown! Crack all 5 Blast Door Protocols combining skills from every previous level.',
      beginnerSubtitle: 'Final Escape! Solve 5 easy mini-puzzles — one from each game — to open the Server Room door!'
    }
  ];

  const defaultRun = () => ({
    active: false,
    teamName: '',
    dept: '',
    grade: '',
    mode: 'beginner',
    questionSeed: 0,
    levelStartedAt: 0,
    currentLevel: 1,
    completedLevels: [],
    score: 0,
    elapsedSeconds: 0,
    hintsUsed: 0,
    levelTimes: {},
    levelScores: {},
    levelPenalties: {},
    organizerMode: false,
    finished: false
  });

  let run = defaultRun();

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        run = { ...defaultRun(), ...parsed };
      }
    } catch {
      run = defaultRun();
    }
    return run;
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(run));
    } catch {
      // Ignore storage quota errors
    }
  }

  function startNewRun(teamName, dept, mode = 'beginner') {
    run = {
      ...defaultRun(),
      active: true,
      teamName: teamName.trim(),
      dept: dept.trim(),
      grade: dept.trim(),
      mode: mode === 'pro' ? 'pro' : 'beginner',
      questionSeed: Math.floor(Math.random() * 0x7fffffff),
      currentLevel: 1
    };
    save();
    return run;
  }

  function resetRun() {
    run = defaultRun();
    save();
    return run;
  }

  function isUnlocked(levelId) {
    if (!run.active || run.completedLevels.includes(levelId)) return false;
    if (levelId === 1) return run.completedLevels.length === 0;
    return run.completedLevels.includes(levelId - 1) && levelId === run.completedLevels.length + 1;
  }

  function completeLevel(levelId, penalties = {}) {
    const lvl = LEVELS.find((l) => l.id === levelId);
    if (!lvl || !run.active || !isUnlocked(levelId)) {
      return { awarded: 0, alreadyDone: false, speedBonus: 0, hintCost: 0, wrongCost: 0 };
    }
    const alreadyDone = run.completedLevels.includes(levelId);
    let awarded = 0;
    let speedBonus = 0;
    const hintCost = Math.max(0, penalties.hintCost || 0);
    const maxWrong = Math.floor(lvl.points * 0.2);
    const wrongCost = Math.min(maxWrong, Math.max(0, penalties.wrongCost || 0));

    if (!alreadyDone) {
      run.completedLevels.push(levelId);
      run.completedLevels.sort((a, b) => a - b);
      const secondsOnLevel = Math.max(0, run.elapsedSeconds - (run.levelStartedAt || 0));
      speedBonus = Math.max(0, Math.ceil(lvl.points * 0.5 * (1 - Math.min(secondsOnLevel, 600) / 600)));
      const baseEarned = Math.max(0, lvl.points - hintCost - wrongCost);
      awarded = Math.max(0, baseEarned + speedBonus);
      run.score += awarded;
      run.levelTimes[levelId] = secondsOnLevel;
      run.levelScores[levelId] = awarded;
      run.levelPenalties[levelId] = { hintCost, wrongCost };
    }
    if (run.completedLevels.length === LEVELS.length) {
      run.finished = true;
      recordLeaderboardEntry();
    }
    save();
    return { awarded, alreadyDone, speedBonus, hintCost, wrongCost };
  }

  function normalizeAnswer(str) {
    return String(str || '')
      .trim()
      .toLowerCase()
      .replace(/['"`]/g, '')
      .replace(/\s+/g, ' ');
  }

  function matchesAnswer(input, acceptedList) {
    const clean = normalizeAnswer(input);
    const compact = clean.replace(/\s+/g, '');
    return acceptedList.some((acc) => {
      const target = normalizeAnswer(acc);
      return clean === target || compact === target.replace(/\s+/g, '');
    });
  }

  function getLeaderboard() {
    try {
      const raw = localStorage.getItem(BOARD_KEY);
      const list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch {
      return [];
    }
  }

  function recordLeaderboardEntry() {
    const list = getLeaderboard();
    const entry = {
      teamName: run.teamName,
      dept: run.dept || '—',
      mode: run.mode || 'beginner',
      score: run.score,
      elapsedSeconds: run.elapsedSeconds,
      hintsUsed: run.hintsUsed,
      completedCount: run.completedLevels.length,
      timestamp: Date.now()
    };
    // Update existing entry for same team if higher score or faster time, else push
    const idx = list.findIndex(
      (e) => e.teamName.toLowerCase() === entry.teamName.toLowerCase()
    );
    if (idx >= 0) {
      const prev = list[idx];
      const isBetter =
        entry.score > prev.score ||
        (entry.score === prev.score && entry.elapsedSeconds < prev.elapsedSeconds);
      if (isBetter) list[idx] = entry;
    } else {
      list.push(entry);
    }
    list.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (a.elapsedSeconds !== b.elapsedSeconds) return a.elapsedSeconds - b.elapsedSeconds;
      return a.hintsUsed - b.hintsUsed;
    });
    try {
      localStorage.setItem(BOARD_KEY, JSON.stringify(list.slice(0, 50)));
    } catch {
      // Ignore
    }
  }

  function clearLeaderboard() {
    localStorage.removeItem(BOARD_KEY);
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const mins = String(Math.floor(s / 60)).padStart(2, '0');
    const secs = String(s % 60).padStart(2, '0');
    return `${mins}:${secs}`;
  }

  function getRankTitle(score, hints) {
    if (score >= 2100 && hints === 0) return 'APEX ARCHITECT';
    if (score >= 1800) return 'MAINFRAME BREAKER';
    if (score >= 900) return 'CYBER OPERATIVE';
    if (score >= 400) return 'CODE RUNNER';
    return 'ROOKIE INITIATE';
  }

  load();

  return {
    LEVELS,
    MAX_SCORE: 2100,
    getRun: () => run,
    save,
    startNewRun,
    resetRun,
    completeLevel,
    recordLeaderboardEntry,
    getLeaderboard,
    clearLeaderboard,
    formatTime,
    getRankTitle,
    isUnlocked,
    normalizeAnswer,
    matchesAnswer
  };
})();
