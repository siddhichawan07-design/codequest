// Lightweight Web Audio API Synthesizer for Mainframe Sound FX
window.CQAudio = (() => {
  let ctx = null;
  let enabled = true;

  function ensureCtx() {
    if (!enabled) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, duration = 0.08, type = 'sine', gainVal = 0.07, delay = 0) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  return {
    isEnabled: () => enabled,
    toggle() {
      enabled = !enabled;
      if (enabled) this.click();
      return enabled;
    },
    click() {
      tone(640, 0.045, 'triangle', 0.05);
    },
    type() {
      tone(520 + Math.random() * 140, 0.025, 'sine', 0.025);
    },
    step() {
      tone(340, 0.055, 'square', 0.035);
    },
    good() {
      tone(523.25, 0.09, 'triangle', 0.07, 0);
      tone(659.25, 0.12, 'triangle', 0.07, 0.07);
    },
    bad() {
      tone(190, 0.12, 'sawtooth', 0.05, 0);
      tone(145, 0.16, 'sawtooth', 0.05, 0.09);
    },
    levelClear() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        tone(f, 0.16, 'triangle', 0.08, idx * 0.08);
      });
    },
    victory() {
      [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((f, idx) => {
        tone(f, 0.22, 'triangle', 0.09, idx * 0.09);
      });
    }
  };
})();
