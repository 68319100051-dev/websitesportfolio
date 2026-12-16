/* Generated score, ambience and sound effects: no audio files or network requests.
   Music: each mood has a key, chord progression, a written melody, a lead instrument and a drum groove.
   A 16-bar arrangement cycles intro → theme → variation → breakdown so the loop keeps changing.
   Ambience: a quiet bed per place (classroom murmur, canteen clatter, birds, cicadas, traffic, fan hum).
   Effects: short synthesized foley picked from a line's `sfx` or from words in its action text. */
(() => {
  'use strict';
  const read = k => { try { return localStorage.getItem(k); } catch (_) { return null; } };
  const write = (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} };
  let ctx = null, master = null, musicBus = null, sfxBus = null, ambBus = null, reverb = null, noiseBuf = null;
  let rainGain = null, murmurGain = null, cicadaGain = null, humGain = null;
  let limiter = null, duckLevel = 1;
  let muffle = null, clearBus = null, heartTimer = null, droneNodes = null;
  let mood = null, seqTimer = null, ambTimer = null, step = 0, nextTime = 0, ambience = 'quiet';
  let enabled = read('journey-sound') !== 'off';
  let musicOn = read('journey-music') !== 'off';
  const MUSIC_LEVEL = .5;
  const VOL_KEY = 'journey-volumes';
  const volumes = Object.assign({music: .45, voice: .8, sfx: .8, amb: .6}, (() => { try { return JSON.parse(read(VOL_KEY)) || {}; } catch (_) { return {}; } })());
  const musicTarget = () => MUSIC_LEVEL * volumes.music * duckLevel;
  let voiceBus = null;

  // ---------- Theory helpers ----------
  const SCALES = {major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10]};
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  // Scale degree (0 = tonic, may be negative or above 6) → MIDI note.
  function deg(key, scale, d) {
    const s = SCALES[scale], o = Math.floor(d / 7), i = ((d % 7) + 7) % 7;
    return key + o * 12 + s[i];
  }
  const triad = (key, scale, root, seventh) => [0, 2, 4].concat(seventh ? [6] : []).map(x => deg(key, scale, root + x));

  /* ---------- Moods ----------
     prog: chord roots as scale degrees, one per bar. mel: bars of [16th step, degree, length in 16ths].
     drums: 16-step strings per voice (k kick, s brush snare, h shaker, r rim). */
  const MOODS = {
    busRide:{key:55,scale:'minor',bpm:58,prog:[0,5,3,4],lead:'felt',solo:true,mel:[[[0,7,6],[8,9,3],[12,11,3]],[[0,10,8]],[[0,4,6],[8,2,7]],[[0,0,9]]]},
    milkSong: {key:62,scale:'major',bpm:94,prog:[0,4,5,3],lead:'felt',counter:'musicbox',drums:{},seventh:true,
      mel:[[[0,4,3],[4,6,2],[6,7,5],[12,9,3]],[[0,8,5],[6,6,2],[10,4,5]],[[0,2,3],[4,4,2],[6,7,4],[12,6,2]],[[0,5,6],[8,4,3],[12,2,3]]]},
    wheels: {key:57,scale:'major',bpm:102,prog:[0,2,3,4],lead:'pluck',counter:'felt',swing:.07,drums:{h:'..x.......x.....'},
      mel:[[[0,7,2],[3,9,2],[6,11,3],[10,7,2],[14,8,2]],[[0,9,4],[6,11,2],[8,13,4]],[[0,12,3],[4,11,2],[8,9,4],[13,7,2]],[[0,8,3],[6,6,3],[12,4,3]]]},
    schoolyard: {key:60,scale:'major',bpm:112,prog:[0,3,5,4],lead:'marimba',counter:'pluck',swing:.05,drums:{k:'x.......x.......',h:'..x...x...x...x.'},
      mel:[[[0,7,3],[4,9,2],[6,7,2],[10,4,4]],[[0,5,3],[4,7,3],[10,9,4]],[[0,11,2],[3,9,2],[6,7,6],[14,5,2]],[[0,6,4],[6,4,2],[10,1,4]]]},
    beforeRain: {key:50,scale:'minor',bpm:68,prog:[0,5,3,4],lead:'felt',solo:true,
      mel:[[[0,0,8],[8,4,4],[14,5,2]],[[0,4,8],[8,1,4]],[[0,0,9],[10,4,4]],[[0,-1,8],[12,1,3]]]},
    emptySeat: {key:62,scale:'minor',bpm:56,prog:[0,4,5,3],lead:'felt',solo:true,
      mel:[[[0,4,4],[5,6,2],[8,7,7]],[[0,8,6],[8,6,3],[12,4,4]],[[0,2,4],[5,4,3],[9,7,5]],[[0,5,6],[10,2,5]]]},
    lateBell: {key:55,scale:'minor',bpm:52,prog:[0,5,3,4],lead:'felt',solo:true,
      mel:[[[0,7,6],[8,9,3],[12,11,4]],[[0,10,7],[10,6,5]],[[0,4,6],[8,2,7]],[[0,-1,10]]]},

    warm: {key: 60, scale: 'major', bpm: 92, prog: [0, 5, 3, 4, 0, 5, 1, 4], seventh: true, lead: 'marimba', counter: 'musicbox', swing: .08,
      mel: [[[0, 4, 2], [2, 5, 2], [4, 7, 4], [10, 5, 2], [12, 4, 4]], [[0, 2, 4], [6, 4, 2], [8, 5, 6]], [[0, 3, 2], [2, 4, 2], [4, 5, 2], [6, 7, 2], [8, 8, 4], [12, 7, 4]], [[0, 6, 6], [8, 4, 4], [12, 1, 4]]],
      drums: {k: 'x.......x.......', r: '....x.......x...', h: '..x...x...x...x.'}},
    playful: {key: 67, scale: 'major', bpm: 118, prog: [0, 3, 1, 4, 0, 3, 4, 4], lead: 'pluck', counter: 'whistle', swing: .14,
      mel: [[[0, 4, 1], [2, 4, 1], [4, 5, 1], [6, 7, 2], [10, 5, 1], [12, 4, 2]], [[0, 3, 1], [2, 5, 1], [4, 8, 2], [8, 7, 1], [10, 5, 1], [12, 3, 2]], [[0, 1, 1], [2, 3, 1], [4, 5, 1], [6, 6, 1], [8, 8, 2], [12, 6, 2]], [[0, 4, 2], [4, 1, 2], [8, 6, 1], [10, 6, 1], [12, 7, 4]]],
      drums: {k: 'x.....x...x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.'}},
    evening: {key: 65, scale: 'major', bpm: 76, prog: [0, 2, 3, 4, 5, 3, 1, 4], seventh: true, lead: 'flute', counter: 'marimba', swing: .1,
      mel: [[[0, 4, 6], [8, 2, 8]], [[0, 3, 4], [4, 4, 4], [8, 6, 8]], [[0, 7, 6], [8, 5, 4], [12, 4, 4]], [[0, 3, 8], [8, 1, 8]]],
      drums: {h: '....x.......x...', r: '........x.......'}},
    tender: {key: 57, scale: 'minor', bpm: 68, prog: [0, 5, 2, 6, 0, 3, 5, 4], seventh: true, lead: 'musicbox', counter: 'flute',
      mel: [[[0, 7, 4], [4, 9, 4], [8, 8, 8]], [[0, 7, 4], [4, 5, 4], [8, 4, 8]], [[0, 2, 4], [4, 4, 4], [8, 5, 4], [12, 7, 4]], [[0, 6, 8], [8, 4, 8]]],
      drums: {}},
    uneasy: {key: 62, scale: 'minor', bpm: 72, prog: [0, 5, 3, 4, 0, 5, 6, 4], lead: 'flute', counter: 'musicbox',
      mel: [[[0, 4, 8], [10, 3, 6]], [[0, 2, 4], [6, 1, 10]], [[0, 4, 4], [4, 5, 4], [8, 6, 8]], [[0, 7, 6], [8, 4, 8]]],
      drums: {r: 'x.......x.......', k: 'x...............'}},
    sad: {key: 57, scale: 'minor', bpm: 60, prog: [0, 5, 2, 6, 3, 0, 4, 4], seventh: true, lead: 'piano', counter: 'flute',
      mel: [[[0, 4, 8], [8, 2, 8]], [[0, 3, 4], [4, 2, 4], [8, 0, 8]], [[0, 5, 8], [8, 4, 4], [12, 2, 4]], [[0, 1, 8], [8, -1, 8]]],
      drums: {}},
    storm: {key: 52, scale: 'minor', bpm: 104, prog: [0, 5, 6, 0, 0, 5, 3, 4], lead: null, counter: 'flute', pulse: true,
      mel: [[[0, 7, 8], [8, 6, 8]], [[0, 5, 8], [8, 4, 8]], [[0, 7, 4], [4, 8, 4], [8, 9, 8]], [[0, 7, 16]]],
      drums: {k: 'x..x..x.x..x..x.', s: '....x.......x..x', h: 'xxxxxxxxxxxxxxxx'}},
    // Day 1: a slow minor build with a heartbeat kick; the drone thickens as the scene goes on.
    requiem: {key: 52, scale: 'minor', bpm: 56, prog: [0, 5, 3, 4, 0, 5, 6, 4], seventh: true, lead: 'flute', counter: 'piano', heart: true,
      mel: [[[0, 4, 12]], [[0, 3, 8], [8, 2, 8]], [[0, 5, 8], [8, 4, 8]], [[0, 7, 6], [8, 6, 4], [12, 4, 4]]],
      drums: {k: 'x..x............'}},
    // Mew's theme: the tender melody alone on a music box, nothing underneath.
    mewtheme: {key: 57, scale: 'minor', bpm: 62, prog: [0, 5, 2, 6], lead: 'musicbox', solo: true,
      mel: [[[0, 7, 4], [4, 9, 4], [8, 8, 8]], [[0, 7, 4], [4, 5, 4], [8, 4, 8]], [[0, 2, 4], [4, 4, 4], [8, 5, 4], [12, 7, 4]], [[0, 6, 8], [8, 4, 8]]],
      drums: {}},
    hopeful: {key: 62, scale: 'major', bpm: 90, prog: [0, 4, 5, 3, 0, 4, 3, 4], lead: 'flute', counter: 'marimba', swing: .06,
      mel: [[[0, 2, 4], [4, 4, 4], [8, 7, 8]], [[0, 6, 4], [4, 4, 4], [8, 5, 8]], [[0, 2, 2], [2, 4, 2], [4, 7, 4], [8, 9, 4], [12, 8, 4]], [[0, 7, 8], [8, 4, 8]]],
      drums: {k: 'x.......x.......', r: '....x.......x...', h: '..x...x...x...x.'}},
  };

  function makeContext() {
    if (ctx || !window.AudioContext) return;
    ctx = new AudioContext();
    master = ctx.createGain(); master.gain.value = enabled ? .75 : 0;
    muffle = ctx.createBiquadFilter(); muffle.type = 'lowpass'; muffle.frequency.value = 20000; muffle.Q.value = .7;
    limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -10; limiter.knee.value = 6; limiter.ratio.value = 12; limiter.attack.value = .003; limiter.release.value = .25;
    limiter.connect(ctx.destination);
    master.connect(muffle); muffle.connect(limiter);
    clearBus = ctx.createGain(); clearBus.gain.value = 1; clearBus.connect(limiter);
    musicBus = ctx.createGain(); musicBus.gain.value = musicOn ? musicTarget() : 0;
    sfxBus = ctx.createGain(); sfxBus.gain.value = .9 * volumes.sfx; sfxBus.connect(master);
    ambBus = ctx.createGain(); ambBus.gain.value = .8 * volumes.amb; ambBus.connect(master);
    voiceBus = ctx.createGain(); voiceBus.gain.value = volumes.voice; voiceBus.connect(master);
    reverb = ctx.createConvolver();
    const len = ctx.sampleRate * 2.6, imp = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = imp.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    reverb.buffer = imp;
    const wet = ctx.createGain(); wet.gain.value = .3;
    musicBus.connect(master); musicBus.connect(reverb); reverb.connect(wet); wet.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const nd = noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    // Looped beds whose level is opened per place. An optional pulse (rate Hz, depth 0–1) modulates a
    // separate stage *before* the level gain: wiring an LFO straight into the level would add sound even
    // when the place sets that bed to zero, which left a constant hiss running from the first scene.
    const bed = (type, freq, q, pulse) => {
      const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
      const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
      const level = ctx.createGain(); level.gain.value = 0;
      let node = f;
      if (pulse) {
        const [rate, depth] = pulse;
        const mod = ctx.createGain(); mod.gain.value = 1 - depth;
        const lfo = ctx.createOscillator(), amt = ctx.createGain();
        lfo.frequency.value = rate; amt.gain.value = depth;
        lfo.connect(amt); amt.connect(mod.gain); lfo.start();
        f.connect(mod); node = mod;
      }
      s.connect(f); node.connect(level); level.connect(ambBus); s.start();
      return level;
    };
    rainGain = bed('lowpass', 2400, .5);
    murmurGain = bed('bandpass', 950, 1.4, [.37, .5]);  // distant voices that swell and fade
    cicadaGain = bed('bandpass', 5200, 6, [14, .5]);    // evening insects, pulsing
    humGain = bed('bandpass', 220, 4);                  // computer fan, narrow so it hisses softly rather than rumbles
  }

  // ---------- Instruments ----------
  function osc(type, freq, t, dur, {vol = .05, attack = .01, release, cutoff = 0, bus = musicBus, detune = 0, vibrato = 0} = {}) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t); o.detune.value = detune;
    if (vibrato) { const v = ctx.createOscillator(), vg = ctx.createGain(); v.frequency.value = 5.2; vg.gain.value = freq * vibrato; v.connect(vg); vg.connect(o.frequency); v.start(t + .15); v.stop(t + dur + .1); }
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur + (release || 0));
    let node = o;
    if (cutoff) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cutoff; o.connect(f); node = f; }
    node.connect(g); g.connect(bus);
    o.start(t); o.stop(t + dur + (release || 0) + .05);
  }
  const INST = {
    felt: (m,t,d,v) => {
      // Soft hammer attack, slightly detuned upper partials, long pedal tail.
      for (const [ratio,amp,decay] of [[1,.078,1],[2.002,.026,.58],[3.006,.011,.28],[4.015,.005,.12]])
        osc('sine',hz(m)*ratio,t,Math.min(3,d+1.35)*decay,{vol:amp*v,attack:.008});
    },
    pluck: (m, t, d, v) => { osc('triangle', hz(m), t, Math.min(d, .5), {vol: .06 * v, attack: .004, cutoff: 2600}); osc('sine', hz(m + 12), t, .2, {vol: .012 * v, attack: .004}); },
    marimba: (m, t, d, v) => { osc('sine', hz(m), t, .55, {vol: .07 * v, attack: .003}); osc('sine', hz(m) * 4, t, .08, {vol: .02 * v, attack: .002}); },
    musicbox: (m, t, d, v) => { osc('sine', hz(m + 12), t, 1.4, {vol: .04 * v, attack: .003}); osc('sine', hz(m + 12) * 3.01, t, .4, {vol: .008 * v, attack: .003}); },
    flute: (m, t, d, v) => { osc('sine', hz(m + 12), t, d * .95, {vol: .035 * v, attack: .08, release: .2, vibrato: .006}); osc('triangle', hz(m + 12), t, d * .9, {vol: .006 * v, attack: .1, cutoff: 1800}); },
    whistle: (m, t, d, v) => osc('sine', hz(m + 24), t, Math.min(d, .35), {vol: .018 * v, attack: .02, vibrato: .01}),
    piano: (m, t, d, v) => { osc('triangle', hz(m), t, 1.6, {vol: .05 * v, attack: .005, cutoff: 1500}); osc('sine', hz(m + 12), t, .9, {vol: .012 * v, attack: .005}); },
  };
  const pad = (notes, t, dur, vol) => notes.forEach((m, i) => [-7, 7].forEach(d => osc('sawtooth', hz(m), t, dur, {vol: .0045 * vol, attack: dur * .3, cutoff: 800 + i * 140, detune: d})));
  const bass = (m, t, dur, vol) => osc('sine', hz(m - 24), t, dur, {vol: .05 * vol, attack: .02});
  function drum(voice, t, v) {
    if (voice === 'k') { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(42, t + .14); g.gain.setValueAtTime(.12 * v, t); g.gain.exponentialRampToValueAtTime(.0001, t + .22); o.connect(g); g.connect(musicBus); o.start(t); o.stop(t + .25); }
    if (voice === 's') noise(t, .09, {vol: .022 * v, freq: 1400, q: 1.2, bus: musicBus});
    if (voice === 'h') noise(t, .025, {vol: .007 * v, freq: 4200, q: 2, bus: musicBus});
    if (voice === 'r') { osc('square', 1700, t, .025, {vol: .012 * v, attack: .001}); }
  }

  // ---------- Sequencer: 16ths, 16-bar arrangement ----------
  function schedule() {
    const md = MOODS[mood];
    if (!ctx || !md) return;
    const sixteenth = 60 / md.bpm / 4;
    while (nextTime < ctx.currentTime + .3) {
      const bar = Math.floor(step / 16), s = step % 16, section = Math.floor(bar / 4) % 4; // 0 intro, 1 theme, 2 variation, 3 breakdown
      const root = md.prog[bar % md.prog.length];
      const chord = triad(md.key, md.scale, root, md.seventh);
      const swing = s % 2 ? (md.swing || 0) * sixteenth * 2 : 0;
      const t = nextTime + swing;
      if (md.solo) {
        for (const [st, d, len] of md.mel[bar % md.mel.length]) if (st === s) INST[md.lead](deg(md.key, md.scale, d), t, len * sixteenth, 1);
        nextTime += sixteenth; step++; continue;
      }
      if (s === 0) { pad(chord, t, sixteenth * 16.5, section === 3 ? 1.2 : .9); bass(chord[0], t, sixteenth * 7, 1); }
      if (s === 8 && section !== 3) bass(md.pulse ? chord[0] : chord[2] - 12, t, sixteenth * 6, .8);
      if (md.pulse && s % 2 === 0) bass(chord[0], t, sixteenth * 1.6, .55);
      // Accompaniment arpeggio (lead instrument plays it softly in the intro and breakdown).
      if (s % 4 === 2 && md.lead) INST[md.lead](chord[(s / 4 | 0) % chord.length] + 12, t, sixteenth * 2, section === 1 ? .35 : .55);
      // Melody: theme in sections 1–2 (an octave up in the variation), counter-melody in the breakdown.
      const phrase = md.mel[bar % md.mel.length];
      for (const [st, d, len] of phrase) {
        if (st !== s) continue;
        const note = deg(md.key, md.scale, d) + (section === 2 ? 12 : 0);
        if (section === 1 || section === 2) { const inst = md.lead || md.counter; INST[inst](note, t, len * sixteenth, 1); }
        if (section === 2 && md.counter && md.lead) INST[md.counter](note - 12, t, len * sixteenth, .45);
        if (section === 3 && md.counter && st % 8 === 0) INST[md.counter](note, t, len * sixteenth * 1.5, .6);
      }
      // Drums enter after the intro and thin out in the breakdown.
      if (section !== 0) for (const [voice, pat] of Object.entries(md.drums)) if (pat[s] === 'x' && (section !== 3 || voice === 'h')) drum(voice, t, section === 3 ? .6 : 1);
      // A little fill into each new section.
      if (bar % 4 === 3 && s >= 12 && md.drums.k && section !== 3) drum(s % 2 ? 's' : 'h', t, .7);
      nextTime += sixteenth; step++;
    }
  }
  let moodRevision = 0;
  function setMood(next) {
    if (!next || next === mood) return;
    mood = next; const revision = ++moodRevision;
    if (ctx && next === 'silence') { musicBus.gain.cancelScheduledValues(ctx.currentTime); musicBus.gain.setTargetAtTime(0, ctx.currentTime, .08); return; }
    if (!ctx) return;
    musicBus.gain.cancelScheduledValues(ctx.currentTime);
    musicBus.gain.setTargetAtTime(0, ctx.currentTime, .25);
    setTimeout(() => {
      if (revision !== moodRevision) return;
      // Start the new mood from its theme so the change is heard straight away.
      step = 16 * 4; nextTime = ctx.currentTime + .05;
      if (musicOn && enabled) musicBus.gain.setTargetAtTime(musicTarget(), ctx.currentTime, .6);
    }, 650);
    if (!seqTimer) seqTimer = setInterval(schedule, 80);
  }

  // ---------- Sound effects ----------
  function noise(t, dur, {vol = .1, type = 'bandpass', freq = 1000, q = 1, attack = .005, sweep = 0, bus = sfxBus} = {}) {
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = noiseBuf; f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
    if (sweep) f.frequency.exponentialRampToValueAtTime(sweep, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(bus); src.start(t, Math.random()); src.stop(t + dur + .05);
  }
  const tone = (f, t, dur, vol = .03, type = 'sine', bus = sfxBus) => osc(type, f, t, dur, {vol, attack: .006, bus});
  const glide = (f1, f2, t, dur, vol, type = 'sine', bus = sfxBus) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + .02);
  };
  const SFX = {
    step: t => [0, .26, .52, .78].forEach(d => noise(t + d, .07, {vol: .07, freq: 380, q: 2})),
    run: t => [0, .14, .28, .42, .56, .7].forEach(d => noise(t + d, .06, {vol: .08, freq: 450, q: 2})),
    paper: t => { noise(t, .18, {vol: .05, type: 'highpass', freq: 2500, sweep: 6000}); noise(t + .12, .12, {vol: .035, type: 'highpass', freq: 3500}); },
    page: t => noise(t, .32, {vol: .05, freq: 1800, q: .6, sweep: 4200, attack: .04}),
    scribble: t => { for (let i = 0; i < 7; i++) noise(t + i * .07, .06, {vol: .03, freq: 3000 + Math.random() * 2000, q: 4, sweep: 2500}); },
    bell: t => [0, .5].forEach(d => { tone(1320, t + d, 1.6, .03); tone(1320 * 2.4, t + d, .7, .008); }),
    chime: t => [0, .09, .18].forEach((d, i) => tone([1046, 1318, 1568][i], t + d, .6, .025)),
    heart: t => [0, .08].forEach((d, i) => tone([784, 1175][i], t + d, .4, .022)),
    memory: t => [0, .1, .2, .3].forEach((d, i) => tone([1046, 1318, 1568, 2093][i], t + d, .9, .016)),
    item: t => { tone(988, t, .15, .025, 'triangle'); tone(1480, t + .08, .35, .022, 'triangle'); },
    warn: t => { tone(330, t, .25, .025, 'triangle'); tone(311, t + .12, .35, .02, 'triangle'); },
    pop: t => tone(880, t, .09, .018),
    tick: t => noise(t, .03, {vol: .03, type: 'highpass', freq: 3000}),
    whoosh: t => noise(t, .45, {vol: .05, freq: 400, q: .7, sweep: 2600, attack: .2}),
    toy: t => { glide(140, 260, t, .5, .012, 'sawtooth'); glide(260, 180, t + .5, .4, .01, 'sawtooth'); },
    meow: t => { const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(560, t); o.frequency.linearRampToValueAtTime(900, t + .18); o.frequency.linearRampToValueAtTime(520, t + .5); f.type = 'bandpass'; f.frequency.value = 1200; f.Q.value = 3; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.05, t + .05); g.gain.exponentialRampToValueAtTime(.0001, t + .55); o.connect(f); f.connect(g); g.connect(sfxBus); o.start(t); o.stop(t + .6); },
    type: t => { for (let i = 0; i < 9; i++) noise(t + i * .09 + Math.random() * .03, .03, {vol: .05, type: 'highpass', freq: 2200}); },
    door: t => { noise(t, .5, {vol: .05, freq: 260, q: 4, sweep: 180}); noise(t + .45, .1, {vol: .08, freq: 160, q: 1}); },
    thud: t => { tone(90, t, .3, .07); noise(t, .12, {vol: .06, freq: 200, q: 1}); },
    splash: t => noise(t, .5, {vol: .08, type: 'highpass', freq: 1200, attack: .01}),
    tear: t => noise(t, .22, {vol: .06, type: 'highpass', freq: 1800, sweep: 5000, attack: .02}),
    thunder: t => { noise(t, 2.2, {vol: .16, type: 'lowpass', freq: 400, attack: .02, sweep: 60}); tone(55, t, 1.5, .05); },
    impact: t => { noise(t, .6, {vol: .2, type: 'lowpass', freq: 900, attack: .002, sweep: 80}); tone(48, t, .8, .08); },
    swing: t => [0, .9].forEach(d => noise(t + d, .5, {vol: .03, freq: 700, q: 6, sweep: 500, attack: .2})),
    cheer: t => { for (let i = 0; i < 16; i++) noise(t + Math.random() * .7, .25, {vol: .02, freq: 900 + Math.random() * 1200, q: 3, attack: .05}); },
    clap: t => { for (let i = 0; i < 6; i++) noise(t + i * .13, .05, {vol: .07, freq: 1500, q: 1.2}); },
    drip: t => tone(1400, t, .12, .02),
    crunch: t => { for (let i = 0; i < 5; i++) noise(t + i * .11, .07, {vol: .05, freq: 2500, q: .8}); },
    slurp: t => { noise(t, .5, {vol: .04, freq: 900, q: 5, sweep: 1600, attack: .05}); noise(t + .55, .2, {vol: .03, freq: 600, q: 4}); },
    coin: t => [0, .07, .16].forEach((d, i) => { tone([2637, 3136, 2794][i], t + d, .25, .015); tone([2637, 3136, 2794][i] * 1.5, t + d, .15, .006); }),
    rustle: t => { for (let i = 0; i < 4; i++) noise(t + i * .08, .14, {vol: .035, type: 'highpass', freq: 4000 + i * 300}); },
    chair: t => noise(t, .35, {vol: .05, freq: 900, q: 8, sweep: 700, attack: .03}),
    kick: t => { tone(160, t, .12, .06); noise(t, .08, {vol: .07, freq: 600, q: 1}); },
    whistle: t => { const o = ctx.createOscillator(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain(); o.frequency.value = 2300; l.frequency.value = 38; lg.gain.value = 120; l.connect(lg); lg.connect(o.frequency); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.03, t + .02); g.gain.setValueAtTime(.03, t + .45); g.gain.exponentialRampToValueAtTime(.0001, t + .55); o.connect(g); g.connect(sfxBus); o.start(t); l.start(t); o.stop(t + .6); l.stop(t + .6); },
    heartbeat: t => [0, .28, 1.05, 1.33].forEach((d, i) => tone(i % 2 ? 48 : 55, t + d, .18, .09)),
    umbrella: t => { noise(t, .25, {vol: .05, freq: 900, q: 1, sweep: 2500, attack: .1}); tone(1200, t + .26, .05, .03, 'square'); },
    car: t => noise(t, 2.2, {vol: .06, type: 'lowpass', freq: 300, sweep: 900, attack: 1}),
    chirp: t => [0, .12, .5].forEach(d => glide(3200 + Math.random() * 800, 4400, t + d, .08, .012)),
    giggle: t => [0, .11, .22, .33].forEach((d, i) => glide(700 - i * 40, 900 - i * 40, t + d, .07, .01, 'triangle')),
    sigh: t => noise(t, 1.1, {vol: .03, freq: 600, q: 1.5, sweep: 300, attack: .3}),
    sting: t => { glide(220, 660, t, .18, .03, 'triangle'); tone(1760, t + .02, .25, .012); },
    sparkle: t => [0, .06, .12, .18].forEach((d, i) => tone(1568 * Math.pow(1.26, i), t + d, .3, .01)),
    sadnote: t => { tone(220, t, 1.4, .02, 'triangle'); tone(261.6, t + .15, 1.2, .015, 'triangle'); },
    grr: t => glide(110, 90, t, .25, .03, 'sawtooth'),
    ringing: t => { osc('sine', 3900, t, 4.5, {vol: .02, attack: .05, bus: clearBus}); osc('sine', 3910, t, 4.5, {vol: .012, attack: .05, bus: clearBus}); },
    whiteout: t => { noise(t, 1.6, {vol: .12, type: 'highpass', freq: 600, attack: .01, sweep: 9000}); },
    tick2: t => osc('square', 2200, t, .02, {vol: .01, attack: .001, bus: sfxBus}),
    gasp: t => noise(t, .25, {vol: .04, freq: 1400, q: 1.5, sweep: 2600, attack: .03}),
    punch: t => { noise(t, .09, {vol: .14, type: 'lowpass', freq: 700, attack: .002}); tone(70, t, .14, .09); noise(t + .02, .06, {vol: .05, freq: 1800, q: 1}); },
    slap: t => { noise(t, .07, {vol: .13, type: 'highpass', freq: 1500, attack: .001}); noise(t + .01, .12, {vol: .04, freq: 3000, q: .8}); },
    shove: t => { noise(t, .25, {vol: .06, freq: 500, q: 1, sweep: 200, attack: .02}); tone(95, t + .12, .2, .05); },
    scuffle: t => { for (let i = 0; i < 7; i++) { const d = i * .13 + Math.random() * .06; noise(t + d, .08, {vol: .06, freq: 400 + Math.random() * 600, q: 1}); if (i % 3 === 1) tone(80, t + d, .1, .05); } },
    sniff: t => [0, .35].forEach(d => noise(t + d, .18, {vol: .03, type: 'highpass', freq: 2600, sweep: 4200, attack: .06})),
    gulp: t => { glide(380, 180, t, .14, .025, 'sine'); noise(t + .05, .05, {vol: .02, freq: 600, q: 3}); },
    wake: t => { noise(t, 2.4, {vol: .05, type: 'lowpass', freq: 200, sweep: 1400, attack: 1.4}); [0, .6].forEach(d => tone(55, t + .3 + d, .2, .07)); },
  };
  // Words in a line's action/narration that imply a sound, checked in order (first match wins).
  const CUES = [
    [/ต่อย|ชก|กำปั้น|หมัด/, 'punch'], [/ตบหน้า|ตบโต๊ะ|ตบ/, 'slap'], [/ชุลมุน|กรูเข้า|รุม/, 'scuffle'], [/ผลัก|เซไป/, 'shove'],
    [/สะอื้น|น้ำตาไหล|ร้องไห้/, 'sniff'], [/กลืนน้ำลาย/, 'gulp'],
    [/ฟ้าผ่า|ฟ้าแลบ|ฟ้าร้อง/, 'thunder'], [/ระฆัง|กริ่ง/, 'bell'], [/นกหวีด/, 'whistle'], [/แมว|เมี้ยว/, 'meow'],
    [/พิมพ์|คีย์บอร์ด|แป้น/, 'type'], [/รถของเล่น|ปล่อยรถ|รถวิ่ง|ล้อหมุน/, 'toy'], [/กางร่ม|ร่ม.*กาง|ก้านร่ม/, 'umbrella'],
    [/เหรียญ|ทอน|นับเงิน/, 'coin'], [/เคี้ยว|ขนม.*กิน|กินขนม|กรุบ/, 'crunch'], [/ดูดนม|นมกล่อง|หลอด/, 'slurp'],
    [/เตะ|ลูกบอล|ฟุตบอล/, 'kick'], [/ถุง/, 'rustle'], [/เลื่อนเก้าอี้|ลากเก้าอี้|ลุกขึ้น|ลุกจาก/, 'chair'],
    [/วิ่ง/, 'run'], [/เดิน|ก้าว/, 'step'], [/เปิดประตู|ประตู/, 'door'], [/หัวใจเต้น|ใจเต้น/, 'heartbeat'],
    [/ฉีก|ขาด/, 'tear'], [/เปิดหนังสือ|พลิกหน้า|เปิดสมุด/, 'page'], [/จด|เขียน|ขีด|วาด/, 'scribble'], [/กระดาษ|สมุด|จดหมาย|พับ/, 'paper'],
    [/ชิงช้า/, 'swing'], [/ตบมือ|ปรบมือ/, 'clap'], [/เชียร์|ทั้งสนาม/, 'cheer'], [/ล้ม|ชน|กระแทก|ปา/, 'thud'],
    [/น้ำกระเด็น|บ่อปลา|น้ำหก/, 'splash'], [/หยดน้ำ|น้ำตาไหล/, 'drip'], [/ถอนหายใจ/, 'sigh'], [/หัวเราะคิก|คิกคัก/, 'giggle'],
    [/รถกระบะ|รถผ่าน|รถคัน|ลงเนิน/, 'car'], [/นก/, 'chirp'],
  ];
  // A face change can carry a small musical sting matching the emotion.
  const MOTION_SFX = {'m-jolt': 'sting', 'm-sink': 'sadnote', 'm-bounce': 'sparkle', 'm-shake': 'grr', 'm-sway': 'giggle'};
  // Reactions are built from the speaker's voice pitch (story.cast[who].voice) so each friend gasps or laughs
  // in their own register. They go through the voice bus, so the voice volume slider controls them too.
  const REACT = {
    gasp: (f, t) => { noise(t, .2, {vol: .05, freq: f * 3, q: 1.2, sweep: f * 5, attack: .02, bus: voiceBus}); glide(f * 1.15, f * 1.7, t + .03, .16, .02, 'triangle', voiceBus); },
    laugh: (f, t) => [0, .13, .26, .39].forEach((d, i) => { glide(f * (1.35 - i * .05), f * (1.12 - i * .05), t + d, .09, .028, 'triangle', voiceBus); noise(t + d, .07, {vol: .015, freq: f * 4, q: 2, bus: voiceBus}); }),
    sob: (f, t) => [0, .42].forEach(d => { glide(f * 1.12, f * .78, t + d, .32, .022, 'triangle', voiceBus); noise(t + d + .3, .12, {vol: .02, type: 'highpass', freq: 2500, bus: voiceBus}); }),
    huff: (f, t) => { noise(t, .18, {vol: .05, type: 'lowpass', freq: 900, attack: .01, bus: voiceBus}); glide(f * .9, f * .7, t, .16, .02, 'sawtooth', voiceBus); },
    hmm: (f, t) => glide(f * .85, f * 1.08, t, .32, .022, 'sine', voiceBus),
    ouch: (f, t) => { glide(f * 1.7, f * 1.05, t, .3, .03, 'sawtooth', voiceBus); noise(t, .1, {vol: .02, freq: f * 3, q: 2, bus: voiceBus}); },
  };
  const FACE_REACT = {shock: 'gasp', surprised: 'gasp', laugh: 'laugh', cry: 'sob', angry: 'huff', think: 'hmm'};
  const lastFace = {};
  let cueTimers = [];
  function react(name, who, delay = 0) {
    const f = window.JOURNEY_STORY?.cast?.[who]?.voice;
    if (!ctx || !enabled || !f || !REACT[name]) return;
    REACT[name](f, ctx.currentTime + .02 + delay);
  }
  function play(name, delay = 0) {
    if (!ctx || !enabled || !SFX[name]) return;
    SFX[name](ctx.currentTime + .02 + delay);
  }

  // ---------- Ambience per place ----------
  function ambienceFor(node, state) {
    if (node.bg === 'hospital') return 'hospital';
    if (node.quietEnding && !node.rain) return 'room';
    if (node.rain || node.bg === 'rain') return 'rain';
    if (node.bg === 'camp') return 'camp';
    const evening = state?.slot === 2;
    const place = node.place;
    if (place === 'canteen') return 'canteen';
    if (place === 'library' || place === 'stairs' || node.bg === 'empty') return 'room';
    if (place === 'computer' || node.bg === 'computer' || node.bg === 'hackathon') return 'computer';
    if (place === 'road' || place === 'gate' || node.bg === 'snack') return evening ? 'street-evening' : 'street';
    if (place === 'tree' || place === 'field' || node.bg === 'sports' || node.bg === 'playground' || node.bg === 'alley') return evening ? 'outdoor-evening' : 'outdoor';
    return 'classroom';
  }
  const BEDS = {
    rain: {rain: .16}, hospital: {rain: .08}, camp: {}, canteen: {}, room: {},
    computer: {hum: .015}, street: {}, 'street-evening': {cicada: .006}, outdoor: {}, 'outdoor-evening': {cicada: .01},
    classroom: {},
  };
  function ambientTick() {
    if (!ctx || !enabled) return;
    const r = Math.random(), t = ctx.currentTime + .05;
    if (ambience === 'camp' && r < .9) noise(t, .045, {vol: .02, type: 'highpass', freq: 800, bus: ambBus});
    if (ambience === 'canteen' && r < .25) { const f = 2400 + Math.random() * 2400; tone(f, t, .2, .006, 'sine', ambBus); tone(f * 1.5, t, .12, .003, 'sine', ambBus); }
    if (ambience === 'classroom' && r < .012) noise(t, .3, {vol: .012, freq: 900, q: 8, sweep: 700, attack: .03, bus: ambBus});
    if ((ambience === 'outdoor' || ambience === 'street') && r < .07) [0, .1].forEach(d => glide(3000 + Math.random() * 1500, 4200, t + d, .07, .006, 'sine', ambBus));
    if (ambience.startsWith('street') && r > .985) noise(t, 2.4, {vol: .03, type: 'lowpass', freq: 300, sweep: 800, attack: 1.1, bus: ambBus});
    if (ambience === 'hospital' && r < .06) tone(1046, t, .12, .008, 'sine', ambBus);
    if (ambience === 'computer' && r < .05) noise(t, .03, {vol: .015, type: 'highpass', freq: 3000, bus: ambBus});
  }
  function setAmbience(name) {
    ambience = name;
    if (!ctx) return;
    const b = BEDS[name] || {}, now = ctx.currentTime, on = enabled ? 1 : 0;
    rainGain.gain.setTargetAtTime((b.rain || 0) * on, now, .5);
    murmurGain.gain.setTargetAtTime((b.murmur || 0) * on, now, .8);
    cicadaGain.gain.setTargetAtTime((b.cicada || 0) * on, now, .8);
    humGain.gain.setTargetAtTime((b.hum || 0) * on, now, .8);
    if (!ambTimer) ambTimer = setInterval(ambientTick, 380);
  }

  // ---------- Scene hook ----------
  function moodFor(node, state) {
    if (node.music) return node.music;
    if (node.fx === 'impact' || node.fx === 'lightning' || (node.rain && node.bg === 'rain')) return 'storm';
    const arc = state?.arc || '';
    if (arc.includes('หลัง') || arc.includes('เฟิส') || node.bg === 'hospital' || node.bg === 'empty') return 'sad';
    if (arc.includes('ป.5') || arc.includes('ม.1')) return 'uneasy';
    if (arc.includes('ม.') || arc.includes('จบ') || arc.includes('บทสรุป')) return 'hopeful';
    const day = state?.day ?? 90;
    if (day <= 7) return 'uneasy';
    if (node.fx === 'fade') return 'uneasy';
    if (state?.slot === 2 || node.bg === 'snack') return day <= 30 ? 'tender' : 'evening';
    if (node.bg === 'sports' || node.place === 'field' || node.place === 'canteen') return 'playful';
    return day <= 30 ? 'tender' : 'warm';
  }
  function setMuffle(on) {
    if (!ctx) return;
    muffle.frequency.cancelScheduledValues(ctx.currentTime);
    muffle.frequency.setTargetAtTime(on ? 520 : 20000, ctx.currentTime, on ? .08 : 1.2);
  }
  function setHeart(rate) {
    clearInterval(heartTimer);
    if (!rate) return;
    const beat = () => { if (!ctx || !enabled) return; const t = ctx.currentTime + .02; osc('sine', 55, t, .16, {vol: .1, attack: .005, bus: clearBus}); osc('sine', 48, t + .24, .2, {vol: .08, attack: .005, bus: clearBus}); };
    beat(); heartTimer = setInterval(beat, 60000 / rate);
  }
  function scene(node, state) {
    node = node || {};
    setMuffle(!!node.muffle);
    setHeart(node.heartbeat || 0);
    setMood(moodFor(node, state));
    setAmbience(ambienceFor(node, state));
    if (!ctx) return;
    if (node.chapter && !node.quietEnding) play('chime');
    if (node.fx === 'lightning') play('thunder');
    if (node.fx === 'impact') play('impact');
    const boost = node.loud || (node.fx === 'impact' ? 2.6 : node.fx === 'lightning' ? 1.8 : node.flash ? 2.2 : 1);
    sfxBus.gain.cancelScheduledValues(ctx.currentTime);
    sfxBus.gain.setValueAtTime(.9 * volumes.sfx * boost, ctx.currentTime);
    if (boost !== 1) sfxBus.gain.setTargetAtTime(.9 * volumes.sfx, ctx.currentTime + 2.5, .8);
    if (node.fx === 'glow') play('memory');
    cueTimers.forEach(clearTimeout); cueTimers = [];
    const later = (ms, fn) => cueTimers.push(setTimeout(fn, ms));
    if(node.cue==='busBell') [738,987].forEach((hz,i)=>later(i*150,()=>osc('sine',hz,ctx.currentTime,1.1,{vol:.042,attack:.008,bus:sfxBus})));
    if(node.cue==='buzz') [20,245].forEach(ms=>later(ms,()=>osc('triangle',119,ctx.currentTime,.16,{vol:.10,attack:.025,bus:sfxBus})));
    if(node.cue==='braking') noise(ctx.currentTime,.84,{vol:.082,freq:1450,q:1.5,sweep:320});
    if(node.cue==='deskTap') [40,225,680].forEach(ms=>later(ms,()=>{
      osc('sine',310,ctx.currentTime,.09,{vol:.08,attack:.003,bus:sfxBus});
      noise(ctx.currentTime,.06,{vol:.053,freq:850,q:1.2});
    }));
    // Motif and foley share the player's existing mixer and cancel on advance.
    if (node.cue === 'fold') {
      [90,360].forEach((ms,i)=>later(ms,()=>noise(ctx.currentTime,.2,{vol:.042,freq:2400-i*700,q:.75,sweep:820})));
    }
    if (node.cue === 'three' && musicOn && mood !== 'silence') {
      [392,493.88,440].forEach((hz,i)=>later(180+i*340,()=>osc('sine',hz,ctx.currentTime,1.2,{vol:.044,attack:.02})));
    }
    const tapped = state?.flags?.boatSignal;
    if ((node.cue === 'reply' && (tapped || !state?.flags?.boatSeat)) || (tapped && ['stormB4','boatGrad','boatRain'].includes(state?.current))) {
      const count = node.cue === 'reply' || state.current === 'boatRain' ? 3 : 2;
      [120,315,635].slice(0,count).forEach((ms,i)=>later(ms,()=>{
        osc('sine',i===2?410:330,ctx.currentTime,.11,{vol:.077,attack:.003,bus:sfxBus});
        noise(ctx.currentTime,.045,{vol:.053,freq:950,q:1.3});
      }));
    }
    if (node.quietEnding || node.cue || node.music === 'silence' && !node.sfx) return;
    const text = node.text || '';
    // The typewriter shows about one character every 12 ms; a sound waits for its word to appear.
    const at = i => Math.max(60, Math.min(2600, i * 12));
    const sfx = [].concat(node.sfx || []);
    if (sfx.length) sfx.forEach((s, i) => later(150 + i * 300, () => play(s)));
    else {
      // Narration, or the action in brackets inside a spoken line.
      const action = node.who ? (/^\(([^)]*)\)/.exec(text)?.[1] || '') : text;
      const hits = [];
      for (const [re, name] of CUES) { const m = re.exec(action); if (m && !hits.some(h => h.name === name)) hits.push({name, i: m.index}); if (hits.length >= 2) break; }
      if (node.action) { const hit = CUES.find(([re]) => re.test(node.action)); if (hit && !hits.length) hits.push({name: hit[1], i: 0}); }
      hits.forEach(h => later(at(h.i), () => play(h.name)));
    }
    // The speaker's own reaction, only when their face changes (not on every line of laughing).
    const who = node.who;
    if (who && who !== 'me') {
      const face = node.cast?.find(c => c.who === who)?.face || node.face;
      const said = text.replace(/^\([^)]*\)\s*/, '');
      let name = face !== lastFace[who] ? FACE_REACT[face] : null;
      if (/โอ๊ย|อ๊าก|อึก/.test(said)) name = 'ouch';
      else if (/555|ฮ่า ?ๆ|ฮ่าฮ่า/.test(said) && !name) name = 'laugh';
      lastFace[who] = face;
      if (name) later(name === 'laugh' || name === 'ouch' ? at(Math.max(0, text.length - said.length)) : 40, () => react(name, who));
    }
  }

  function start() {
    makeContext();
    if (!ctx) return;
    ctx.resume();
    master.gain.setTargetAtTime(enabled ? .75 : 0, ctx.currentTime, .12);
    if (mood) { const m = mood; mood = null; setMood(m); } else setMood('warm');
    setAmbience(ambience);
  }
  function toggle() { enabled = !enabled; write('journey-sound', enabled ? 'on' : 'off'); start(); return enabled; }
  function toggleMusic() {
    musicOn = !musicOn; write('journey-music', musicOn ? 'on' : 'off');
    if (ctx) musicBus.gain.setTargetAtTime(musicOn ? musicTarget() : 0, ctx.currentTime, .3);
    return musicOn;
  }
  function motion(name) { if (MOTION_SFX[name]) play(MOTION_SFX[name], .05); }
  // Typing blip: a tiny voiced tick in the speaker's pitch, slightly randomised so it does not drone.
  function blip(pitch, short) {
    if (!ctx || !enabled) return;
    const f = pitch * (1 + (Math.random() - .5) * .12), d = short ? .04 : .06;
    // Body plus a soft square overtone so the "voice" cuts through the music.
    osc('triangle', f, ctx.currentTime, d, {vol: .045, attack: .004, cutoff: 3000, bus: voiceBus});
    osc('square', f, ctx.currentTime, d * .8, {vol: .008, attack: .004, cutoff: 1800, bus: voiceBus});
  }
  // Player volume per channel: music, voice (talking blips), sfx, amb. Value 0–1, remembered.
  function setVolume(kind, value) {
    volumes[kind] = Math.max(0, Math.min(1, value));
    write(VOL_KEY, JSON.stringify(volumes));
    if (!ctx) return;
    const now = ctx.currentTime;
    if (kind === 'music' && musicOn && mood !== 'silence') musicBus.gain.setTargetAtTime(musicTarget(), now, .1);
    if (kind === 'voice') { voiceBus.gain.setTargetAtTime(volumes.voice, now, .05); blip(620); }
    if (kind === 'sfx') { sfxBus.gain.setTargetAtTime(.9 * volumes.sfx, now, .05); play('pop'); }
    if (kind === 'amb') ambBus.gain.setTargetAtTime(.8 * volumes.amb, now, .05);
  }

  function duck(on) {
    duckLevel = on ? .4 : 1;
    if (!ctx || !musicOn || !enabled || mood === 'silence') return;
    musicBus.gain.cancelScheduledValues(ctx.currentTime);
    musicBus.gain.setTargetAtTime(musicTarget(), ctx.currentTime, on ? .15 : .7);
  }
  // Mobile browsers can leave the audio running behind another app.
  let resumeAudio=false;
  document.addEventListener('visibilitychange',()=>{
    if(!ctx)return;
    if(document.hidden){
      resumeAudio=ctx.state==='running';
      if(resumeAudio)ctx.suspend().catch(()=>{});
    }else if(resumeAudio){
      resumeAudio=false;
      ctx.resume().catch(()=>{});
    }
  });
  window.JourneyAudio = {duck, setVolume, volumes, start, scene, toggle, toggleMusic, play, setMood, motion, blip, react,
    dayTurn: () => play('page'), choice: () => play('pop'),
    get enabled() { return enabled; }, get musicOn() { return musicOn; }};
  window.addEventListener('journey:scene', e => scene(e.detail.node, e.detail.state));
})();
