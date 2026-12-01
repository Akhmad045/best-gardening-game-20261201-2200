// Procedural WebAudio: every sound is synthesized, nothing is loaded.
// One job: the garden's voice. Silent (a no-op) where there is no AudioContext, as in tests.

/** Create the sound board. Call resume() from a user gesture before playing. */
export function createAudio() {
  let context = null;
  let muted = false;
  let master = null;

  function ensure() {
    if (context) return context;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = 0.5;
      master.connect(context.destination);
    } catch {
      context = null;
    }
    return context;
  }

  function tone(freq, dur, type, vol, when = 0, slideTo = null) {
    if (muted) return;
    const ctx = ensure();
    if (!ctx || !master) return;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noise(dur, vol, freq, when = 0) {
    if (muted) return;
    const ctx = ensure();
    if (!ctx || !master) return;
    const t0 = ctx.currentTime + when;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = freq;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(t0);
  }

  return {
    /** Unlock audio from a click or keypress. */
    resume() {
      const ctx = ensure();
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    get muted() { return muted; },
    /** A seed drops into the soil: a soft low plip. */
    plant() { tone(320, 0.12, 'sine', 0.25, 0, 180); },
    /** Water trickles from the can. */
    water() { noise(0.35, 0.22, 1400); tone(520, 0.18, 'sine', 0.08, 0, 340); },
    /** A ripe crop comes off the stem: a bright two-note chime. */
    harvest() { tone(660, 0.14, 'triangle', 0.3); tone(880, 0.22, 'triangle', 0.3, 0.09); },
    /** Coins land in the purse. */
    coin() { tone(1180, 0.1, 'square', 0.12); tone(1560, 0.16, 'square', 0.12, 0.07); },
    /** Something went wrong: a low wooden knock. */
    error() { tone(140, 0.16, 'sawtooth', 0.14, 0, 90); },
    /** A weed comes out with a soft pop. */
    weed() { noise(0.12, 0.18, 900); },
    /** A bee hums past. */
    bee() { tone(190, 0.3, 'sawtooth', 0.04, 0, 240); },
    /** The day ends: a little evening arpeggio. */
    dayEnd() {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.22, i * 0.11));
    },
    /** Rain on the roof: soft patter. */
    rain() { noise(0.6, 0.1, 800); noise(0.5, 0.08, 600, 0.2); },
    /** The Harvest Festival: a warm fanfare. */
    festival() {
      [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, 0.3, 'triangle', 0.25, i * 0.13));
    },
  };
}
