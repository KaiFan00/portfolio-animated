// Tiny procedural Web Audio ambience — no audio files needed.

export function createAudio(button) {
  let ctx = null;
  let master = null;
  let on = false;

  function start() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    ctx = new AudioCtx();
    master = ctx.createGain();
    master.gain.value = 0.0;
    master.connect(ctx.destination);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 240;
    filter.connect(master);

    [55, 55.4, 110].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = i === 2 ? 'triangle' : 'sine';
      osc.frequency.value = freq;
      const g = ctx.createGain();
      g.gain.value = i === 2 ? 0.08 : 0.16;
      osc.connect(g).connect(filter);
      osc.start();
    });

    // Slow breathing on the room tone.
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.08;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.03;
    lfo.connect(lfoGain).connect(master.gain);
    lfo.start();

    master.gain.linearRampToValueAtTime(0.12, ctx.currentTime + 1.2);
    return true;
  }

  function blip(freq = 520) {
    if (!on || !ctx) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'square';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0.015, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.08);
    osc.connect(g).connect(master);
    osc.start();
    osc.stop(ctx.currentTime + 0.09);
  }

  function toggle() {
    if (!ctx && !start()) return;
    if (ctx.state === 'suspended') ctx.resume();
    on = !on;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(on ? 0.12 : 0.0001, ctx.currentTime, 0.2);
    button.textContent = on ? 'AUDIO ON' : 'AUDIO OFF';
    button.setAttribute('aria-pressed', String(on));
    if (on) blip(660);
  }

  button.addEventListener('click', toggle);
  return { blip, get on() { return on; } };
}
