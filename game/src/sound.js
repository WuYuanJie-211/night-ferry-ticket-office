// Night Ferry Ticket Office — sound.
// One job: weighty little WebAudio clicks, clunks and chimes. No audio files.

let ctx = null;

function audio() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  g.gain.setValueAtTime(gain, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  osc.connect(g).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur + 0.02);
}

function noiseBurst(dur, gain, freq) {
  const ac = audio();
  if (!ac) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = freq;
  const g = ac.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start();
}

export function playSound(kind) {
  try {
    switch (kind) {
      case 'click': tone(1400, 0.05, 'square', 0.05); noiseBurst(0.03, 0.08, 4000); break;
      case 'snap': tone(900, 0.06, 'square', 0.09, 500); noiseBurst(0.04, 0.12, 3000); break;
      case 'clunk': tone(160, 0.16, 'sine', 0.22, 70); noiseBurst(0.09, 0.14, 900); break;
      case 'pickup': tone(660, 0.09, 'sine', 0.10, 990); break;
      case 'chime': tone(880, 0.22, 'sine', 0.12); setTimeout(() => tone(1318, 0.3, 'sine', 0.10), 90); break;
      case 'refuse': tone(220, 0.12, 'sawtooth', 0.05, 180); break;
      case 'soft': tone(520, 0.06, 'sine', 0.05); break;
      default: break;
    }
  } catch {
    // Sound is garnish; a blocked AudioContext must never break play.
  }
}
