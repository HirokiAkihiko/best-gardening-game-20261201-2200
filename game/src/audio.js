// Kebun Senja — audio: tiny WebAudio plucks, synthesised in code.
// No sound files, no network — the garden hums from oscillators only.
let ctx = null;

function ac() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, vol, when = 0) {
  const audio = ac();
  if (!audio) return;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(vol, audio.currentTime + when);
  gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + when + dur);
  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start(audio.currentTime + when);
  osc.stop(audio.currentTime + when + dur + 0.02);
}

export function playSound(world, name) {
  if (!world || world.muted) return;
  if (name === 'plant') tone(520, 0.12, 'triangle', 0.12);
  else if (name === 'water') { tone(300, 0.18, 'sine', 0.1); tone(420, 0.18, 'sine', 0.08, 0.08); }
  else if (name === 'harvest') { tone(660, 0.1, 'triangle', 0.12); tone(880, 0.16, 'triangle', 0.12, 0.09); }
  else if (name === 'sell') { tone(740, 0.1, 'square', 0.05); tone(990, 0.2, 'square', 0.05, 0.1); }
  else if (name === 'day') { tone(440, 0.15, 'sine', 0.08); tone(330, 0.2, 'sine', 0.08, 0.12); }
  else if (name === 'deny') tone(160, 0.15, 'sawtooth', 0.06);
  else tone(600, 0.06, 'triangle', 0.07);
}
