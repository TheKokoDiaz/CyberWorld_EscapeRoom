/* =========================================================
   CYBER WORLD — Synth sound effects (Web Audio, no files)
   and robotic voice for the intercepted audio log.
   ========================================================= */
(function () {
  const CW = (window.CW = window.CW || {});
  let ac = null;
  let master = null;
  let drone = null;
  let muted = false;
  try { muted = localStorage.getItem('cyberworld-muted') === '1'; } catch (e) { /* ignore */ }

  function ctx() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ac = new AC();
      master = ac.createGain();
      master.gain.value = muted ? 0 : 0.5;
      master.connect(ac.destination);
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }

  function tone(freq, dur, type = 'square', vol = 0.15, delay = 0, slideTo) {
    const a = ctx();
    if (!a) return;
    const t = a.currentTime + delay;
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  function noise(dur, vol = 0.08) {
    const a = ctx();
    if (!a) return null;
    const len = Math.floor(a.sampleRate * dur);
    const buf = a.createBuffer(1, len, a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = a.createBufferSource();
    src.buffer = buf;
    const f = a.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 1800;
    const g = a.createGain();
    g.gain.value = vol;
    src.connect(f).connect(g).connect(master);
    src.start();
    return src;
  }

  CW.sfx = {
    click: () => tone(880, 0.05, 'square', 0.05),
    hover: () => tone(1320, 0.03, 'sine', 0.025),
    type: () => tone(600 + Math.random() * 400, 0.02, 'square', 0.02),
    pick: () => { tone(660, 0.08, 'square', 0.08); tone(990, 0.12, 'square', 0.08, 0.08); },
    ok: () => { tone(523, 0.1, 'triangle', 0.12); tone(659, 0.1, 'triangle', 0.12, 0.09); tone(784, 0.2, 'triangle', 0.12, 0.18); },
    err: () => { tone(160, 0.25, 'sawtooth', 0.1, 0, 90); },
    door: () => { tone(220, 0.4, 'sawtooth', 0.06, 0, 440); noise(0.35, 0.05); },
    glitch: () => { noise(0.12, 0.06); tone(90, 0.1, 'square', 0.05); },
    win: () => {
      [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, 0.25, 'triangle', 0.12, i * 0.13));
    },
    staticBurst: (d = 0.4) => noise(d, 0.05),
  };

  CW.audio = {
    unlock: () => ctx(),
    isMuted: () => muted,
    toggleMute() {
      muted = !muted;
      try { localStorage.setItem('cyberworld-muted', muted ? '1' : '0'); } catch (e) { /* ignore */ }
      if (master) master.gain.value = muted ? 0 : 0.5;
      if (muted && window.speechSynthesis) speechSynthesis.cancel();
      return muted;
    },
    // Low synthwave pad that loops in the background
    startDrone() {
      const a = ctx();
      if (!a || drone) return;
      const g = a.createGain();
      g.gain.value = 0.035;
      const lp = a.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 700;
      const lfo = a.createOscillator();
      const lfoG = a.createGain();
      lfo.frequency.value = 0.08;
      lfoG.gain.value = 300;
      lfo.connect(lfoG).connect(lp.frequency);
      const oscs = [55, 82.4, 110.0, 164.8].map((f, i) => {
        const o = a.createOscillator();
        o.type = i % 2 ? 'sawtooth' : 'triangle';
        o.frequency.value = f;
        o.detune.value = (i - 1.5) * 6;
        o.connect(lp);
        o.start();
        return o;
      });
      lp.connect(g).connect(master);
      lfo.start();
      drone = { oscs, lfo, g };
    },
  };

  /* ---------- Robotic voice (Web Speech API) ---------- */
  CW.voice = {
    supported: 'speechSynthesis' in window,
    speaking: false,
    speak(sentences, onStart, onEnd) {
      if (!this.supported) { onEnd && onEnd(); return; }
      speechSynthesis.cancel();
      const voices = speechSynthesis.getVoices();
      const voice = voices.find((v) => /en[-_]US/i.test(v.lang)) || voices.find((v) => /^en/i.test(v.lang));
      this.speaking = true;
      onStart && onStart();
      noise(0.5, 0.04);
      // Speak sentence by sentence (Chrome cuts long utterances)
      sentences.forEach((s, i) => {
        const u = new SpeechSynthesisUtterance(s);
        if (voice) u.voice = voice;
        u.lang = 'en-US';
        u.pitch = 0.35;
        u.rate = 0.9;
        u.volume = muted ? 0 : 1;
        if (i === sentences.length - 1) {
          u.onend = () => { this.speaking = false; onEnd && onEnd(); };
          u.onerror = () => { this.speaking = false; onEnd && onEnd(); };
        }
        speechSynthesis.speak(u);
      });
    },
    stop() {
      if (this.supported) speechSynthesis.cancel();
      this.speaking = false;
    },
  };
  if (CW.voice.supported) {
    speechSynthesis.getVoices();
    speechSynthesis.onvoiceschanged = () => speechSynthesis.getVoices();
  }
})();
