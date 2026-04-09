// ============================================================
// AUDIO ENGINE — Web Audio API (zero external files)
// All music and SFX synthesized in real-time.
// ============================================================

let _AC = null;
let _masterGain = null, _musicGain = null, _sfxGain = null;

function getAC() {
  if (!_AC) _AC = new (window.AudioContext || window.webkitAudioContext)();
  return _AC;
}
function resumeAC() {
  const ctx = getAC();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function getGains(ctx) {
  if (!_masterGain) {
    _masterGain = ctx.createGain(); _masterGain.gain.value = 1.0;
    _musicGain  = ctx.createGain(); _musicGain.gain.value  = 0.2;
    _sfxGain    = ctx.createGain(); _sfxGain.gain.value    = 0.55;
    _musicGain.connect(_masterGain);
    _sfxGain.connect(_masterGain);
    _masterGain.connect(ctx.destination);
  }
  return { music: _musicGain, sfx: _sfxGain };
}

// ============================================================
// AUDIO STATE
// ============================================================
const AUDIO = {
  muted: false,
  _bgmRunning: false,
  _bgmTimeout: null,
  _phraseIdx: 0,
};

// ============================================================
// LOW-LEVEL PRIMITIVES
// ============================================================
function _osc(ctx, out, freq, type, t, dur, vol) {
  const g = ctx.createGain();
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.001, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(out);
  o.start(t); o.stop(t + dur + 0.05);
}

function _oscSlide(ctx, out, f1, f2, type, t, dur, vol) {
  const g = ctx.createGain();
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f1, t);
  o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(out);
  o.start(t); o.stop(t + dur + 0.05);
}

function _noise(ctx, out, t, dur, vol, fFreq, fQ) {
  const bufSize = Math.ceil(ctx.sampleRate * Math.min(dur + 0.1, 2));
  const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < bufSize; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const flt = ctx.createBiquadFilter();
  flt.type = 'bandpass';
  flt.frequency.value = fFreq;
  flt.Q.value = fQ;
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  src.connect(flt); flt.connect(g); g.connect(out);
  src.start(t); src.stop(t + dur + 0.05);
}

// ============================================================
// BACKGROUND MUSIC
// ============================================================
// A-minor pentatonic scale across 3 octaves
const _P = [110,130.8,146.8,164.8,196, 220,261.6,293.7,329.6,392, 440,523.3,587.3,659.3,784, 880,1047];
// -1 = rest
const _MA = [10,11,13,14,13,11,10,-1, 9,10,11,13,11,10,9,-1]; // phrase A (heroic ascent)
const _MB = [13,14,16,14,13,11,10,-1, 10,11,13,11,10,9,10,-1]; // phrase B (higher, tense)
const _MC = [9,10,11,13,11,10,9,-1,  7,9,10,11,10,9,7,-1];    // phrase C (resolve)
const _PHRASES = [_MA, _MB, _MA, _MC];

const _BPM   = 118;
const _BEAT  = 60 / _BPM;
const _EIGHTH = _BEAT / 2;
const _PLEN  = 16 * _EIGHTH;  // one phrase = ~8 seconds

function _schedulePhrase(t0, idx) {
  if (!AUDIO._bgmRunning) return;
  const ctx = getAC();
  const { music } = getGains(ctx);
  const mel = _PHRASES[idx % _PHRASES.length];

  // --- Melody (triangle wave — smooth, flute-like) ---
  for (let i = 0; i < mel.length; i++) {
    if (mel[i] < 0) continue;
    const st = t0 + i * _EIGHTH;
    _osc(ctx, music, _P[mel[i]], 'triangle', st, _EIGHTH * 0.82, 0.18);
    // Subtle echo
    _osc(ctx, music, _P[mel[i]], 'sine', st + _EIGHTH * 0.5, _EIGHTH * 0.6, 0.06);
  }

  // --- Bass (one octave down, quarter notes) ---
  const bassPattern = [5, 5, -1, 5, 4, 5, -1, 5]; // quarter note indices
  for (let i = 0; i < 8; i++) {
    if (bassPattern[i] < 0) continue;
    const st = t0 + i * _BEAT;
    _osc(ctx, music, _P[bassPattern[i]] * 0.25, 'sine', st, _BEAT * 0.75, 0.28);
  }

  // --- Harmony (every other phrase, adds richness) ---
  if (idx % 2 === 1) {
    for (let i = 0; i < mel.length; i += 2) {
      if (mel[i] < 0) continue;
      const st = t0 + i * _EIGHTH;
      const harmFreq = _P[Math.max(0, mel[i] - 2)]; // a third below
      _osc(ctx, music, harmFreq, 'triangle', st, _EIGHTH * 1.5, 0.07);
    }
  }

  // --- Taiko percussion (noise bursts on beats 1 & 3) ---
  _noise(ctx, music, t0,                0.09, 0.32, 140, 0.4);
  _noise(ctx, music, t0 + _BEAT * 2,   0.07, 0.22, 140, 0.4);
  // Hi-hat on every beat (very subtle)
  for (let b = 0; b < 8; b++) {
    _noise(ctx, music, t0 + b * _BEAT, 0.03, 0.05, 8000, 6);
  }

  // --- Schedule next phrase ---
  const waitMs = (t0 + _PLEN - ctx.currentTime - 0.4) * 1000;
  AUDIO._bgmTimeout = setTimeout(() => _schedulePhrase(t0 + _PLEN, idx + 1), Math.max(0, waitMs));
}

function startBGM() {
  if (AUDIO._bgmRunning || AUDIO.muted) return;
  AUDIO._bgmRunning = true;
  const ctx = resumeAC();
  getGains(ctx);
  _schedulePhrase(ctx.currentTime + 0.15, AUDIO._phraseIdx);
}

function stopBGM() {
  AUDIO._bgmRunning = false;
  if (AUDIO._bgmTimeout) { clearTimeout(AUDIO._bgmTimeout); AUDIO._bgmTimeout = null; }
}

function toggleMute() {
  AUDIO.muted = !AUDIO.muted;
  if (AUDIO.muted) stopBGM();
  else startBGM();
}

// ============================================================
// SOUND EFFECTS
// ============================================================
const SFX = {
  _do(fn) {
    if (AUDIO.muted) return;
    try {
      const ctx = resumeAC();
      const { sfx } = getGains(ctx);
      fn(ctx, sfx, ctx.currentTime);
    } catch(e) { /* audio context not yet ready */ }
  },

  place()        { this._do((c,o,t) => { _osc(c,o,440,'sine',t,0.06,0.4); _osc(c,o,660,'sine',t+0.05,0.08,0.25); }); },
  upgrade()      { this._do((c,o,t) => { [440,554,659,880].forEach((f,i)=>_osc(c,o,f,'sine',t+i*.09,.22,.28)); }); },
  sell()         { this._do((c,o,t) => { [440,349,261].forEach((f,i)=>_osc(c,o,f,'sine',t+i*.09,.2,.22)); }); },
  lifeLost()     { this._do((c,o,t) => { _osc(c,o,130,'sine',t,.42,.45); _osc(c,o,110,'sine',t+.15,.35,.35); }); },
  waveStart()    { this._do((c,o,t) => { [261,329,392,523].forEach((f,i)=>_osc(c,o,f,'triangle',t+i*.09,.25,.28)); }); },
  waveClear()    { this._do((c,o,t) => { [392,523,659,784,1047].forEach((f,i)=>_osc(c,o,f,'triangle',t+i*.1,.28,.3)); }); },
  gameOver()     { this._do((c,o,t) => { [392,349,330,261,220].forEach((f,i)=>_osc(c,o,f,'sawtooth',t+i*.28,.5,.2)); }); },
  victory()      { this._do((c,o,t) => { [523,659,784,523,659,784,1047].forEach((f,i)=>_osc(c,o,f,'triangle',t+i*.14,.28,.28)); _osc(c,o,523,'sine',t+1.1,.9,.18); }); },
  bossSpawn()    { this._do((c,o,t) => { _oscSlide(c,o,55,180,'sine',t,.35,.42); _noise(c,o,t+.2,.25,.3,200,1); }); },

  enemyDeath()   { this._do((c,o,t) => { _oscSlide(c,o,260,80,'square',t,.12,.14); }); },
  bossDeath()    { this._do((c,o,t) => { _osc(c,o,200,'sawtooth',t,.14,.44); _oscSlide(c,o,140,55,'sine',t+.1,.55,.38); _noise(c,o,t,.45,.32,110,.8); }); },

  shootBasic()   { this._do((c,o,t) => { _noise(c,o,t,.07,.16,2500,2); }); },
  shootRapid()   { this._do((c,o,t) => { _noise(c,o,t,.04,.1,4000,3); }); },
  shootSniper()  { this._do((c,o,t) => { _oscSlide(c,o,950,200,'sawtooth',t,.2,.32); _noise(c,o,t,.06,.18,6000,4); }); },
  shootSplash()  { this._do((c,o,t) => { _osc(c,o,75,'sine',t,.2,.4); _noise(c,o,t,.18,.22,350,.9); }); },
};

// Map tower type → SFX function (called from game.js)
function playShootSFX(type) {
  switch(type) {
    case 'leaf_ninja':   SFX.shootBasic();  break;
    case 'shadow_clone': SFX.shootRapid();  break;
    case 'sharingan':    SFX.shootSniper(); break;
    case 'sand_jutsu':   SFX.shootSplash(); break;
  }
}
