// Main Application Orchestrator for CODE QUEST: ESCAPE THE MAINFRAME
(() => {
  const { LEVELS, MAX_SCORE, getRun, save, startNewRun, resetRun, completeLevel, getLeaderboard, clearLeaderboard, formatTime, getRankTitle, isUnlocked } = window.CQState;

  // DOM References
  const screens = {
    landing: document.getElementById('screen-landing'),
    level: document.getElementById('screen-level'),
    victory: document.getElementById('screen-victory')
  };

  const hudProgressWrap = document.getElementById('hud-progress-wrap');
  const hudNodes = document.getElementById('hud-nodes');
  const hudTeamChip = document.getElementById('hud-team-chip');
  const hudTeamName = document.getElementById('hud-team-name');
  const hudScoreChip = document.getElementById('hud-score-chip');
  const hudScore = document.getElementById('hud-score');
  const hudTimerChip = document.getElementById('hud-timer-chip');
  const hudTimer = document.getElementById('hud-timer');

  const startForm = document.getElementById('start-form');
  const teamInput = document.getElementById('team-input');
  const deptInput = document.getElementById('dept-input');
  const diffInputs = Array.from(document.querySelectorAll('input[name="difficulty"]'));
  const btnResume = document.getElementById('btn-resume-quest');
  const resumeInfo = document.getElementById('resume-info');

  const lvlTierTag = document.getElementById('lvl-tier-tag');
  const lvlNumTag = document.getElementById('lvl-num-tag');
  const lvlPtsTag = document.getElementById('lvl-pts-tag');
  const lvlTitle = document.getElementById('lvl-title');
  const lvlSubtitle = document.getElementById('lvl-subtitle');
  const btnHint = document.getElementById('btn-hint');
  const lvlLivePts = document.getElementById('lvl-live-pts');
  const hintBanner = document.getElementById('hint-banner');
  const gameStage = document.getElementById('game-stage');

  let activeController = null;
  let currentHintText = '';
  let levelSession = null;
  let clockHandle = null;

  function getSelectedMode() {
    const checked = diffInputs.find((el) => el.checked);
    return checked ? checked.value : 'beginner';
  }

  function syncDifficultyCards(mode) {
    diffInputs.forEach((el) => {
      const isSelected = el.value === mode;
      el.checked = isSelected;
      const card = el.closest('.diff-card');
      if (card) card.classList.toggle('active', isSelected);
    });
  }

  diffInputs.forEach((el) => {
    el.addEventListener('change', () => {
      window.CQAudio.click();
      syncDifficultyCards(el.value);
    });
  });

  // Helpers
  function showScreen(name) {
    Object.entries(screens).forEach(([k, el]) => {
      el.hidden = k !== name;
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openModal(id) {
    document.getElementById(id).hidden = false;
  }

  function closeModal(id) {
    document.getElementById(id).hidden = true;
  }

  function startClock() {
    if (clockHandle) return;
    clockHandle = setInterval(() => {
      const r = getRun();
      if (r.active && !r.finished && !screens.level.hidden) {
        r.elapsedSeconds += 1;
        hudTimer.textContent = formatTime(r.elapsedSeconds);
        if (r.elapsedSeconds % 5 === 0) save();
      }
    }, 1000);
  }

  function updateHud() {
    const r = getRun();
    const showHud = r.active;
    hudProgressWrap.hidden = !showHud;
    hudTeamChip.hidden = !showHud;
    hudScoreChip.hidden = !showHud;
    hudTimerChip.hidden = !showHud;

    if (!showHud) return;

    const modeBadge = r.mode === 'pro' ? 'Pro' : 'Beginner';
    hudTeamName.textContent = r.grade ? `${r.teamName} · ${r.grade} (${modeBadge})` : `${r.teamName} (${modeBadge})`;
    hudScore.textContent = r.score;
    hudTimer.textContent = formatTime(r.elapsedSeconds);

    hudNodes.innerHTML = LEVELS.map((lvl) => {
      const done = r.completedLevels.includes(lvl.id);
      const unlocked = isUnlocked(lvl.id);
      const isCurrent = !screens.level.hidden && r.currentLevel === lvl.id;
      const cls = [
        'hud-node',
        done ? 'done' : '',
        isCurrent ? 'active' : '',
        unlocked ? 'unlocked' : 'locked',
        lvl.id === 8 ? 'boss-node' : ''
      ]
        .filter(Boolean)
        .join(' ');
      return `<button type="button" class="${cls}" data-jump="${lvl.id}" title="Lv ${lvl.id}: ${lvl.title} (${lvl.tier}, ${lvl.points} pts)" ${unlocked ? '' : 'disabled'}>${lvl.id}</button>`;
    }).join('');

    hudNodes.querySelectorAll('[data-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.CQAudio.click();
        launchLevel(Number(btn.dataset.jump));
      });
    });
  }

  function updateLandingResume() {
    const r = getRun();
    if (r.active && !r.finished) {
      btnResume.hidden = false;
      const modeLabel = r.mode === 'pro' ? 'Pro' : 'Beginner';
      resumeInfo.textContent = `${r.teamName} • ${modeLabel} • ${r.score} pts • Lv ${r.currentLevel}`;
      teamInput.value = r.teamName;
      deptInput.value = r.dept || '';
      syncDifficultyCards(r.mode || 'beginner');
    } else {
      btnResume.hidden = true;
    }
  }

  function updateLevelLivePts() {
    if (!levelSession || !lvlLivePts) return;
    const live = Math.max(0, levelSession.basePoints - levelSession.hintCost - levelSession.wrongCost);
    lvlLivePts.textContent = `Level Score: ${live} / ${levelSession.basePoints}`;
  }

  function launchLevel(levelId) {
    const r = getRun();
    if (!r.active) return;
    if (!isUnlocked(levelId)) return;

    if (activeController && typeof activeController.unmount === 'function') {
      activeController.unmount();
      activeController = null;
    }

    const lvl = LEVELS.find((l) => l.id === levelId) || LEVELS[0];
    const mode = r.mode === 'pro' ? 'pro' : 'beginner';
    if (r.currentLevel !== lvl.id) r.levelStartedAt = r.elapsedSeconds;
    r.currentLevel = lvl.id;
    save();

    levelSession = {
      levelId: lvl.id,
      basePoints: lvl.points,
      hintCost: 0,
      wrongCost: 0,
      maxWrongCost: Math.floor(lvl.points * 0.2),
      hintCharged: false,
      wrongTries: 0
    };

    lvlTierTag.textContent = `${lvl.tier} • ${mode === 'pro' ? 'Pro' : 'Beginner'}`;
    lvlTierTag.className = `tier-tag ${lvl.tier.toLowerCase()}`;
    lvlNumTag.textContent = `LEVEL 0${lvl.id} / 08`;
    lvlPtsTag.textContent = `+${lvl.points} PTS`;
    lvlTitle.textContent = `${lvl.icon} ${lvl.title}`;
    lvlSubtitle.textContent = mode === 'beginner' && lvl.beginnerSubtitle ? lvl.beginnerSubtitle : lvl.subtitle;

    currentHintText = '';
    hintBanner.hidden = true;
    hintBanner.textContent = '';
    btnHint.disabled = false;
    updateLevelLivePts();

    showScreen('level');
    updateHud();
    startClock();

    const module = window.CQLevels && window.CQLevels[lvl.id];
    if (!module) {
      gameStage.innerHTML = `<div class="feedback-msg err">Level ${lvl.id} module failed to load.</div>`;
      return;
    }

    activeController = module.mount(gameStage, {
      mode,
      grade: r.grade || 'FY',
      seed: r.questionSeed || 1,
      setHint(text, opts = {}) {
        const { resetCharge = true, keepOpen = false } = opts;
        currentHintText = text;
        if (resetCharge) {
          levelSession.hintCharged = false;
          if (!keepOpen) hintBanner.hidden = true;
        }
        if (!hintBanner.hidden) {
          hintBanner.textContent = `💡 HINT: ${text}`;
        }
      },
      registerWrong() {
        const prev = levelSession.wrongCost;
        levelSession.wrongTries += 1;
        levelSession.wrongCost = Math.min(levelSession.maxWrongCost, prev + 2);
        updateLevelLivePts();
        const deducted = levelSession.wrongCost - prev;
        return {
          wrongTries: levelSession.wrongTries,
          wrongCost: levelSession.wrongCost,
          maxWrongCost: levelSession.maxWrongCost,
          deducted,
          liveScore: Math.max(0, levelSession.basePoints - levelSession.hintCost - levelSession.wrongCost)
        };
      },
      onComplete(summaryMsg) {
        const penalties = {
          hintCost: levelSession ? levelSession.hintCost : 0,
          wrongCost: levelSession ? levelSession.wrongCost : 0
        };
        const { awarded, alreadyDone, speedBonus, hintCost, wrongCost } = completeLevel(lvl.id, penalties);
        updateHud();
        window.CQAudio.levelClear();

        if (lvl.id === 8 || getRun().finished) {
          window.CQAudio.victory();
          showVictoryScreen();
          return;
        }

        const rNow = getRun();
        const penaltyNote =
          hintCost + wrongCost > 0 ? ` (Hints: -${hintCost} pts, Retries: -${wrongCost} pts)` : '';
        document.getElementById('clear-title').textContent = `Level ${lvl.id}: ${lvl.title} Cleared!`;
        document.getElementById('clear-pts').textContent = alreadyDone ? '0' : awarded;
        document.getElementById('clear-msg').textContent = alreadyDone
          ? summaryMsg
          : `${summaryMsg} Speed bonus: +${speedBonus} pts.${penaltyNote}`;
        document.getElementById('clear-total-score').textContent = rNow.score;

        const nextBtn = document.getElementById('btn-next-level');
        const nextLvl = LEVELS.find((x) => x.id === lvl.id + 1);
        nextBtn.textContent = nextLvl
          ? `Proceed to Level ${nextLvl.id}: ${nextLvl.title} →`
          : 'View Final Victory Report →';
        nextBtn.onclick = () => {
          window.CQAudio.click();
          closeModal('modal-level-clear');
          if (nextLvl) launchLevel(nextLvl.id);
          else showVictoryScreen();
        };

        openModal('modal-level-clear');
      }
    });
  }

  function showVictoryScreen() {
    if (activeController && typeof activeController.unmount === 'function') {
      activeController.unmount();
      activeController = null;
    }
    const r = getRun();
    r.finished = true;
    window.CQState.recordLeaderboardEntry();
    save();
    updateHud();

    const modeLabel = r.mode === 'pro' ? 'Pro' : 'Beginner';
    document.getElementById('victory-sub').textContent =
      `Player "${r.teamName}" · ${r.grade || 'IT Fest Challenger'} (${modeLabel} Mode) completed all 8 challenges and escaped the Mainframe!`;
    document.getElementById('vic-score').textContent = r.score;
    document.getElementById('vic-time').textContent = formatTime(r.elapsedSeconds);
    document.getElementById('vic-hints').textContent = r.hintsUsed;
    document.getElementById('vic-rank').textContent = getRankTitle(r.score, r.hintsUsed);

    document.getElementById('victory-breakdown').innerHTML = LEVELS.map((l) => {
      const done = r.completedLevels.includes(l.id);
      const earned = r.levelScores && r.levelScores[l.id] != null ? r.levelScores[l.id] : l.points;
      const secs = r.levelTimes && r.levelTimes[l.id] != null ? formatTime(r.levelTimes[l.id]) : '—';
      return `
        <div class="vic-lvl">
          <div style="font-weight:700;">${l.icon} ${l.id}. ${l.title}</div>
          <div style="font-family:var(--font-mono); font-size:0.76rem; color:${done ? 'var(--emerald)' : 'var(--text-dim)'};">
            ${done ? `✅ +${earned} pts · ⏱ ${secs}` : '⬜ Pending'} • ${l.tier}
          </div>
        </div>
      `;
    }).join('');

    showScreen('victory');
  }

  function renderMapModal() {
    const r = getRun();
    const grid = document.getElementById('map-grid');
    grid.innerHTML = LEVELS.map((l) => {
      const done = r.completedLevels.includes(l.id);
      const unlocked = r.active && isUnlocked(l.id);
      return `
        <button type="button" class="map-node ${done ? 'done' : ''}" data-map-lvl="${l.id}" ${unlocked ? '' : 'disabled'}>
          <span class="map-icon">${l.icon}</span>
          <span class="map-info">
            <div class="map-title">Lv ${l.id}: ${l.title}</div>
            <div class="map-meta">${l.tier} • ${l.points} pts • ${done ? '✅ Cleared' : unlocked ? '🔓 Unlocked' : '🔒 Locked'}</div>
          </span>
        </button>
      `;
    }).join('');

    grid.querySelectorAll('[data-map-lvl]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.CQAudio.click();
        closeModal('modal-map');
        launchLevel(Number(btn.dataset.mapLvl));
      });
    });
  }

  function renderLeaderboardModal() {
    const list = getLeaderboard();
    const body = document.getElementById('leaderboard-body');
    if (list.length === 0) {
      body.innerHTML = `<div class="feedback-msg info">No completed runs recorded on this station yet. Beat Level 8 to claim #1 on the podium!</div>`;
      return;
    }

    body.innerHTML = `
      <table class="board-table">
        <thead>
          <tr>
            <th>RANK</th>
            <th>STUDENT</th>
            <th>YEAR</th>
            <th>MODE</th>
            <th>SCORE</th>
            <th>TIME</th>
            <th>HINTS</th>
          </tr>
        </thead>
        <tbody>
          ${list
            .map(
              (entry, i) => `
              <tr>
                <td class="mono"><strong>#${i + 1}</strong> ${i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : ''}</td>
                <td><strong>${entry.teamName}</strong></td>
                <td style="color:var(--text-dim);">${entry.grade || entry.dept || '—'}</td>
                <td class="mono" style="color:var(--cyan);">${entry.mode === 'pro' ? 'Pro' : 'Beginner'}</td>
                <td class="mono" style="color:var(--emerald); font-weight:700;">${entry.score} / ${MAX_SCORE}</td>
                <td class="mono">${formatTime(entry.elapsedSeconds)}</td>
                <td class="mono">${entry.hintsUsed}</td>
              </tr>`
            )
            .join('')}
        </tbody>
      </table>
    `;
  }

  // Event Listeners
  startForm.addEventListener('submit', (e) => {
    e.preventDefault();
    window.CQAudio.click();
    startNewRun(teamInput.value.trim(), deptInput.value, getSelectedMode());
    launchLevel(1);
  });

  btnResume.addEventListener('click', () => {
    window.CQAudio.click();
    const r = getRun();
    launchLevel(r.currentLevel || 1);
  });

  document.getElementById('btn-home').addEventListener('click', () => {
    window.CQAudio.click();
    if (activeController && typeof activeController.unmount === 'function') {
      activeController.unmount();
      activeController = null;
    }
    updateLandingResume();
    showScreen('landing');
    updateHud();
  });

  btnHint.addEventListener('click', () => {
    window.CQAudio.click();
    if (!currentHintText || !levelSession) return;
    const hasProgressive = activeController && typeof activeController.nextHint === 'function';
    if (hasProgressive) {
      hintBanner.hidden = false;
      const didAdvance = activeController.nextHint();
      hintBanner.textContent = `💡 HINT: ${currentHintText}`;
      if (didAdvance !== false) {
        levelSession.hintCost += 10;
        const r = getRun();
        r.hintsUsed += 1;
        updateLevelLivePts();
        save();
      }
      return;
    }

    if (hintBanner.hidden) {
      hintBanner.hidden = false;
      hintBanner.textContent = `💡 HINT: ${currentHintText}`;
      if (!levelSession.hintCharged) {
        levelSession.hintCharged = true;
        levelSession.hintCost += 10;
        const r = getRun();
        r.hintsUsed += 1;
        updateLevelLivePts();
        save();
      }
    } else {
      hintBanner.hidden = true;
    }
  });

  document.getElementById('btn-rules').addEventListener('click', () => {
    window.CQAudio.click();
    openModal('modal-rules');
  });

  document.getElementById('btn-map').addEventListener('click', () => {
    window.CQAudio.click();
    const r = getRun();
    renderMapModal();
    openModal('modal-map');
  });

  document.getElementById('btn-leaderboard').addEventListener('click', () => {
    window.CQAudio.click();
    renderLeaderboardModal();
    openModal('modal-leaderboard');
  });

  document.getElementById('btn-vic-leaderboard').addEventListener('click', () => {
    window.CQAudio.click();
    renderLeaderboardModal();
    openModal('modal-leaderboard');
  });

  document.getElementById('btn-sound').addEventListener('click', () => {
    const on = window.CQAudio.toggle();
    document.getElementById('sound-icon').textContent = on ? '🔊' : '🔇';
    document.getElementById('btn-sound').setAttribute('aria-pressed', String(on));
  });

  document.getElementById('btn-reset-run').addEventListener('click', () => {
    window.CQAudio.click();
    if (activeController && typeof activeController.unmount === 'function') {
      activeController.unmount();
      activeController = null;
    }
    resetRun();
    closeModal('modal-map');
    updateLandingResume();
    updateHud();
    showScreen('landing');
  });

  document.getElementById('btn-clear-board').addEventListener('click', () => {
    window.CQAudio.click();
    clearLeaderboard();
    renderLeaderboardModal();
  });

  document.getElementById('btn-copy-score').addEventListener('click', async () => {
    const r = getRun();
    const modeLabel = r.mode === 'pro' ? 'Pro' : 'Beginner';
    const text = `CODE QUEST: ESCAPE THE MAINFRAME\nStudent: ${r.teamName} (${r.grade || 'N/A'})\nMode: ${modeLabel}\nScore: ${r.score} / ${MAX_SCORE}\nTime: ${formatTime(r.elapsedSeconds)}\nHints Used: ${r.hintsUsed}\nRank: ${getRankTitle(r.score, r.hintsUsed)}`;
    try {
      await navigator.clipboard.writeText(text);
      const btn = document.getElementById('btn-copy-score');
      btn.textContent = '✅ Copied Score Card!';
      setTimeout(() => (btn.textContent = '📋 Copy Official Score Card'), 1800);
    } catch {
      alert(text);
    }
  });

  document.getElementById('btn-new-team').addEventListener('click', () => {
    window.CQAudio.click();
    resetRun();
    teamInput.value = '';
    deptInput.value = '';
    syncDifficultyCards('beginner');
    updateLandingResume();
    updateHud();
    showScreen('landing');
  });

  document.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => {
      window.CQAudio.click();
      closeModal(btn.dataset.close);
    });
  });

  // Boot
  updateLandingResume();
  updateHud();
  showScreen('landing');
})();
