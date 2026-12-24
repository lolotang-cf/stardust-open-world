// A tiny synthesized soundscape: soft pad chords under the vale, birdsong by
// day, crickets by night, and chimes for stardust and quests. Everything is
// WebAudio oscillators — no audio files, nothing to download. Sound starts on
// the first click or key press, as browsers require, and N mutes it.

export function createAudio() {
  let context = null;
  let master = null;
  let muted = false;
  let padTimer = 0;
  let chordIndex = 0;
  let collectStep = 0;

  const CHORDS = [
    [261.63, 329.63, 392.0],   // C major
    [220.0, 261.63, 329.63],   // A minor
    [174.61, 220.0, 261.63],   // F major
    [196.0, 246.94, 293.66],   // G major
  ];
  const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

  function ensure() {
    if (context) {
      if (context.state === 'suspended') context.resume();
      return true;
    }
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return false;
    context = new AudioCtor();
    master = context.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(context.destination);
    return true;
  }

  function tone(frequency, { type = 'sine', duration = 0.4, gain = 0.12, delay = 0, glideTo = null } = {}) {
    if (!context || muted) return;
    const start = context.currentTime + delay;
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    if (glideTo) oscillator.frequency.exponentialRampToValueAtTime(glideTo, start + duration);
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(gain, start + 0.02);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(envelope).connect(master);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.05);
  }

  function padChord() {
    if (!context || muted) return;
    const chord = CHORDS[chordIndex % CHORDS.length];
    chordIndex += 1;
    for (const frequency of chord) {
      const start = context.currentTime;
      const oscillator = context.createOscillator();
      const filter = context.createBiquadFilter();
      const envelope = context.createGain();
      oscillator.type = 'triangle';
      oscillator.frequency.value = frequency;
      filter.type = 'lowpass';
      filter.frequency.value = 720;
      envelope.gain.setValueAtTime(0, start);
      envelope.gain.linearRampToValueAtTime(0.028, start + 2.4);
      envelope.gain.linearRampToValueAtTime(0, start + 7.5);
      oscillator.connect(filter).connect(envelope).connect(master);
      oscillator.start(start);
      oscillator.stop(start + 7.6);
    }
  }

  return {
    /** Call from any user gesture; safe to call repeatedly. */
    unlock() {
      if (ensure() && padTimer === 0) padChord();
    },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.5;
      return muted;
    },
    get muted() { return muted; },
    /** Ambient scheduling: pad chords, birdsong by day, crickets by night. */
    update(dt, night) {
      if (!context || muted) return;
      padTimer -= dt;
      if (padTimer <= 0) {
        padTimer = 7.2;
        padChord();
      }
      if (night < 0.4 && Math.random() < dt * 0.22) {
        const base = 2400 + Math.random() * 1400;
        tone(base, { duration: 0.16, gain: 0.02, glideTo: base * 1.35 });
        tone(base * 1.1, { duration: 0.13, gain: 0.016, delay: 0.18, glideTo: base * 0.9 });
      }
      if (night > 0.6 && Math.random() < dt * 0.5) {
        tone(4200 + Math.random() * 600, { type: 'sine', duration: 0.07, gain: 0.008 });
      }
    },
    collect() {
      collectStep = Math.min(collectStep + 1, PENTATONIC.length - 1);
      tone(PENTATONIC[collectStep], { type: 'sine', duration: 0.55, gain: 0.1 });
      tone(PENTATONIC[collectStep] * 2, { type: 'sine', duration: 0.4, gain: 0.035 });
      setTimeout(() => { collectStep = Math.max(0, collectStep - 1); }, 2600);
    },
    questComplete() {
      [523.25, 659.25, 783.99, 1046.5].forEach((frequency, i) => {
        tone(frequency, { type: 'triangle', duration: 0.7, gain: 0.1, delay: i * 0.13 });
      });
    },
    talk() {
      tone(660, { type: 'triangle', duration: 0.12, gain: 0.05, glideTo: 880 });
    },
    discover() {
      tone(783.99, { type: 'triangle', duration: 0.5, gain: 0.08 });
      tone(1174.66, { type: 'triangle', duration: 0.65, gain: 0.07, delay: 0.16 });
    },
    win() {
      [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1318.51].forEach((frequency, i) => {
        tone(frequency, { type: 'triangle', duration: 1.1, gain: 0.1, delay: i * 0.16 });
      });
    },
  };
}
