/* Sonido del juego de Reyes: música de fondo y efectos, todo generado aquí (sin archivos de audio).
   Se carga antes que reyes.js, que lo ofrece a los demás como REYES.audio */
(() => {
  'use strict';

  // ====================================================================
  //  VOLUMEN (0 = nada)
  // ====================================================================
  const VOLUME = .8, MUSIC = .5, EFFECTS = .85;

  // ====================================================================
  //  MÚSICA DE CADA ESCENA
  // ====================================================================
  // unit: segundos por pulso. bar: pulsos por compás. mel: Nota[octava][:pulsos], r = silencio.
  // chords: un acorde por compás (A/B = medio compás cada uno). Todas las melodías conocidas
  // son de dominio público.
  const THREE_KINGS = 'B:2 A G:2 E F# G F# E:3 B:2 A G:2 E F# G F# E:3 G:2 G A:2 A B:2 B D5 C5 B A B A G:2 F# E:3 ';
  const THREE_KINGS_CHORDS = 'Em Em B Em Em Em B Em G D G G Am B Em ';
  const STAR = 'G:2 G G:2 D G:2 E G:3 G:2 G G:2 D G:2 E G:3 G:2 G A:2 B C5:2 B A:2 B G:2 G G:2 D G:2 E G:3';
  const STAR_CHORDS = 'G G C G G G C G G D C D G G C G';
  const KING_OF_MOUNTAIN = 'B3 C# D E F# D F#:2 F C# F:2 E C E:2 B3 C# D E F# D F# B A F# D F# A:4 ' +
    'F# G# A# B C#5 A# C#5:2 D5 A# D5:2 C#5 A# C#5:2 F# G# A# B C#5 A# C#5:2 D5 A# D5:2 C#5:4';
  const MOUNTAIN_CHORDS = 'Bm Bm Bm D F# F# F# F#';

  const TRACKS = {
    // «Nosotros somos los tres Reyes» (We Three Kings): introducción
    intro: { unit: .27, bar: 3, inst: 'box', vol: .3, up: 12, mel: THREE_KINGS + 'F#:3 ' + STAR, chords: THREE_KINGS_CHORDS + 'D ' + STAR_CHORDS, style: 'waltz' },
    // «En la gruta del rey de la montaña»: Papá Cocacola, despacio...
    malo: { unit: .27, bar: 8, inst: 'pluck', vol: .4, mel: KING_OF_MOUNTAIN, chords: MOUNTAIN_CHORDS, style: 'march' },
    // ...y a toda prisa, en el trineo
    trineo: { unit: .145, bar: 8, inst: 'brass', vol: .26, mel: KING_OF_MOUNTAIN, chords: MOUNTAIN_CHORDS, style: 'march', bells: 2 },
    // «Deck the Halls»: el mapa
    mapa: { unit: .34, bar: 4, inst: 'pluck', vol: .32, up: 12, style: 'march', bells: 1,
      mel: 'G:1.5 F:.5 E D C D E C D:.5 E:.5 F:.5 D:.5 E:1.5 D:.5 C B3 C:2 G:1.5 F:.5 E D C D E C D:.5 E:.5 F:.5 D:.5 E:1.5 D:.5 C B3 C:2 ' +
        'D:1.5 E:.5 F D E:1.5 F:.5 G D E:.5 F#:.5 G A:.5 B:.5 C5 B A G:2 G:1.5 F:.5 E D C D E C A:.5 A:.5 A:.5 A:.5 G:1.5 F:.5 E D C:2',
      chords: 'C C G/C G/C C C G/C G/C G C C/Am D/G C C F/C G/C' },
    // Preguntas: misterio mágico y ciudad de superhéroes
    castillo: { unit: .23, bar: 8, inst: 'box', vol: .2, up: 12, style: 'arp', tick: 2,
      mel: 'B:3 A G:4 E:3 F# G:4 A:3 G E:4 D#:3 E F#:4 B:3 A G:4 C5:3 B G:4 A:3 C5 B:4 F#:3 D# E:4', chords: 'Em C Am B Em C Am B' },
    ciudad: { unit: .2, bar: 8, inst: 'pluck', vol: .28, style: 'pulse', tick: 2,
      mel: 'D:3 F A:4 G:3 F D:4 G:3 A A#:4 A:3 G E:4 D:3 F A:4 D5:3 C5 A#:4 G:3 A A#:4 C#5:3 A E:4', chords: 'Dm A# Gm A Dm A# Gm A' },
    // Las velas: solo un colchón suave, para que se oigan bien sus notas
    velas: { unit: .5, bar: 8, inst: 'box', vol: 0, mel: 'r:16', chords: 'C Am', style: 'pad', heart: 4 },
    // Los tres Reyes, muy lentos y tristes: derrota
    triste: { unit: .46, bar: 3, inst: 'box', vol: .26, mel: THREE_KINGS, chords: THREE_KINGS_CHORDS, style: 'pad' },
    // «Noche de paz»: al leer las notas de los regalos
    noche: { unit: .42, bar: 3, inst: 'box', vol: .26, up: 12, style: 'waltz',
      mel: 'G:1.5 A:.5 G E:3 G:1.5 A:.5 G E:3 D5:2 D5 B:3 C5:2 C5 G:3 A:2 A C5:1.5 B:.5 A G:1.5 A:.5 G E:3 A:2 A C5:1.5 B:.5 A G:1.5 A:.5 G E:3 ' +
        'D5:2 D5 F5:1.5 D5:.5 B C5:3 E5:3 C5 G E G:1.5 F:.5 D C:3 r:3',
      chords: 'C C C C G G C C F F C C F F C C G G C C C G C C' },
    // El cancán de Offenbach: los bastonazos
    pelea: { unit: .15, bar: 8, inst: 'brass', vol: .24, up: 12, style: 'march', bells: 2,
      mel: 'C:4 D F E D G:2 G:2 G A E F D:2 D:2 D F E D C C5 B A G F E D C:4 D F E D G:2 G:2 G A E F D:2 D:2 D F E D C G D E C:4',
      chords: 'C C G G C C G C' },
    // El estribillo de los Reyes, alegre: las gracias
    reyes: { unit: .22, bar: 3, inst: 'brass', vol: .24, up: 12, mel: STAR, chords: STAR_CHORDS, style: 'waltz', bells: 1 },
    // «Navidad, Navidad»: pantalla final
    final: { unit: .32, bar: 4, inst: 'pluck', vol: .34, up: 12, style: 'march', bells: 1,
      mel: 'E E E:2 E E E:2 E G C D E:4 F F F F F E E E E D D E D:2 G:2 E E E:2 E E E:2 E G C D E:4 F F F F F E E E G G F D C:4',
      chords: 'C C C C F C D G C C C C F C G C' },
  };

  // ====================================================================
  //  MOTOR
  // ====================================================================
  // En el iPhone el sonido es delicado:
  //  - Hay que crearlo dentro de un toque; si no, puede quedar "en marcha" pero mudo. Por eso nada
  //    se crea hasta el primer toque, y se rehace si se queda parado.
  //  - El modo silencio lo calla, salvo que haya un <audio> sonando. Por eso se deja uno en bucle,
  //    sin sonido.
  let ctx = null, fx = null, band = null, hiss = null, gust = null, hush = null, built = 0, seen = { clock: -1, at: 0 };

  function build() {
    if (ctx) { try { ctx.close().catch(() => {}); } catch (e) {} }
    ctx = null;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    try {
      const c = new (window.AudioContext || window.webkitAudioContext)();
      const comp = c.createDynamicsCompressor(), out = c.createGain();
      out.gain.value = VOLUME;
      out.connect(comp);
      comp.connect(c.destination);
      fx = c.createGain();
      fx.gain.value = EFFECTS;
      fx.connect(out);
      band = c.createGain();
      band.gain.value = MUSIC;
      band.connect(out);
      // Ruido, para viento, campanillas, golpes...
      hiss = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
      const d = hiss.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      // Viento, siempre en marcha y casi siempre a cero
      const src = c.createBufferSource(), f = c.createBiquadFilter(), lfo = c.createOscillator(), sway = c.createGain();
      src.buffer = hiss;
      src.loop = true;
      f.type = 'bandpass';
      f.frequency.value = 650;
      f.Q.value = 1.6;
      lfo.frequency.value = .35;
      sway.gain.value = 260;
      lfo.connect(sway);
      sway.connect(f.frequency);
      gust = c.createGain();
      gust.gain.value = 0;
      src.connect(f);
      f.connect(gust);
      gust.connect(fx);
      src.start(0);
      lfo.start(0);
      ctx = c;
    } catch (e) { ctx = null; }
    built = performance.now();
    seen = { clock: -1, at: 0 };
    song = null;
    if (ctx) { wind(windLevel); begin(0); }
  }

  function silence(on) {
    if (!hush && on) {
      const rate = 44100, view = new DataView(new ArrayBuffer(44 + rate * 2));   // WAV de 1 s en silencio
      const text = (at, s) => [...s].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
      text(0, 'RIFF'); view.setUint32(4, 36 + rate * 2, true); text(8, 'WAVEfmt ');
      view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
      view.setUint32(24, rate, true); view.setUint32(28, rate * 2, true);
      view.setUint16(32, 2, true); view.setUint16(34, 16, true);
      text(36, 'data'); view.setUint32(40, rate * 2, true);
      hush = document.createElement('audio');
      hush.src = URL.createObjectURL(new Blob([view.buffer], { type: 'audio/wav' }));
      hush.loop = true;
      hush.disableRemotePlayback = true;
      hush.setAttribute('playsinline', '');
      hush.setAttribute('x-webkit-airplay', 'deny');
    }
    if (!hush) return;
    if (!on) hush.pause();
    else if (hush.paused) { const r = hush.play(); if (r) r.catch(() => {}); }
  }

  // true si dice que suena pero su reloj no avanza
  function stuck() {
    const now = performance.now();
    if (!ctx || ctx.state !== 'running') return false;
    if (ctx.currentTime !== seen.clock) { seen = { clock: ctx.currentTime, at: now }; return false; }
    return now - seen.at > 400;
  }
  // En cada toque: el primero lo enciende y los demás lo reaniman si hace falta
  function unlock() {
    if (!ctx || stuck()) build();
    if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {});
    silence(true);
  }
  ['touchend', 'click', 'keydown'].forEach(type => document.addEventListener(type, unlock, true));
  // Al cambiar de aplicación se calla
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) { silence(false); ctx.suspend().catch(() => {}); }
    else { ctx.resume().catch(() => {}); silence(true); }
  });
  // Recién creado puede tardar un instante en arrancar; parado del todo, no se acumulan sonidos
  const live = () => ctx && (ctx.state === 'running' || performance.now() - built < 1000);

  // ====================================================================
  //  PIEZAS DE SONIDO
  // ====================================================================
  const hz = midi => 440 * Math.pow(2, (midi - 69) / 12);

  function shape(g, t, len, vol, attack) {
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + (attack || .006));
    g.gain.exponentialRampToValueAtTime(.0006, t + len);
  }
  // Una nota; si se da "to", resbala hasta esa frecuencia
  function tone(freq, t, len, vol, type, to, bus, attack) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    shape(g, t, len, vol, attack);
    o.connect(g);
    g.connect(bus || fx);
    o.start(t);
    o.stop(t + len + .02);
    return o;
  }
  // Soplido o golpe de ruido filtrado
  function noise(t, len, vol, type, freq, to, q, bus, attack) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = hiss;
    s.loop = true;
    f.type = type;
    f.Q.value = q || .8;
    f.frequency.setValueAtTime(freq, t);
    if (to) f.frequency.exponentialRampToValueAtTime(to, t + len);
    shape(g, t, len, vol, attack);
    s.connect(f);
    f.connect(g);
    g.connect(bus || fx);
    s.start(t, Math.random() * 1.5);
    s.stop(t + len + .02);
  }
  // Voz de dibujos: una sierra que pasa por la forma de una vocal
  const VOWEL = { o: [430, 820], a: [820, 1250] };
  function voice(t, len, from, to, vowel, vol, wobble) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + Math.min(.03, len / 3));
    g.gain.setValueAtTime(vol, t + len * .6);
    g.gain.linearRampToValueAtTime(0, t + len);
    VOWEL[vowel].forEach((f, i) => {
      const b = ctx.createBiquadFilter();
      b.type = 'bandpass';
      b.frequency.value = f;
      b.Q.value = 5;
      const v = ctx.createGain();
      v.gain.value = i ? 1.4 : 2.2;
      o.connect(b);
      b.connect(v);
      v.connect(g);
    });
    if (wobble) {
      const l = ctx.createOscillator(), d = ctx.createGain();
      l.frequency.value = 9;
      d.gain.value = wobble;
      l.connect(d);
      d.connect(o.frequency);
      l.start(t);
      l.stop(t + len);
    }
    g.connect(fx);
    o.start(t);
    o.stop(t + len + .02);
  }
  const jingle = (t, vol, bus) => {
    noise(t, .09, vol, 'highpass', 7000, 0, .8, bus);
    tone(4300 + Math.random() * 500, t, .07, vol * .16, 'sine', 0, bus);
  };

  // ====================================================================
  //  MÚSICA
  // ====================================================================
  const INST = {
    box: (t, m, len, vol, bus) => {
      tone(hz(m), t, Math.max(.7, len * 1.5), vol, 'sine', 0, bus);
      tone(hz(m) * 4, t, .3, vol * .2, 'sine', 0, bus);
      tone(hz(m) * 2, t, .5, vol * .22, 'triangle', 0, bus);
    },
    pluck: (t, m, len, vol, bus) => {
      tone(hz(m), t, Math.max(.22, len * .9), vol, 'triangle', 0, bus);
      tone(hz(m) * 2, t, .16, vol * .35, 'triangle', 0, bus);
    },
    brass: (t, m, len, vol, bus) => {
      tone(hz(m), t, Math.max(.14, len * .95), vol * .55, 'sawtooth', 0, bus, .015);
      tone(hz(m), t, Math.max(.16, len), vol * .7, 'triangle', 0, bus, .01);
    },
  };
  const LETTER = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const songs = {};

  // Pasa una pista de texto a una lista de notas { t, play } ordenada
  function compile(name) {
    const k = TRACKS[name], list = [];
    const add = (beat, play) => list.push({ t: beat * k.unit, play });
    let beat = 0;
    k.mel.trim().split(/\s+/).forEach(n => {
      const [, l, sharp, oct, len] = /^([A-Gr])(#?)(\d?)(?::([\d.]+))?$/.exec(n), beats = +len || 1;
      if (l !== 'r' && k.vol) {
        const m = 12 * ((+oct || 4) + 1) + LETTER[l] + (sharp ? 1 : 0) + (k.up || 0);
        add(beat, (t, bus) => INST[k.inst](t, m, beats * k.unit, k.vol, bus));
      }
      beat += beats;
    });
    const total = beat;

    k.chords.trim().split(/\s+/).forEach((bar, i, all) => bar.split('/').forEach((chord, j, parts) => {
      const size = k.bar / parts.length, at = i * k.bar + j * size;
      const [, l, sharp, minor] = /^([A-G])(#?)(m?)$/.exec(chord);
      const base = 48 + LETTER[l] + (sharp ? 1 : 0), low = base > 54 ? base - 12 : base;
      const notes = [base, base + (minor ? 3 : 4), base + 7].map(m => m < 53 ? m + 12 : m);
      const bass = (b, m) => add(b, (t, bus) => { tone(hz(m), t, .4, .26, 'triangle', 0, bus); tone(hz(m + 12), t, .25, .1, 'triangle', 0, bus); });
      const stab = b => add(b, (t, bus) => notes.forEach(m => tone(hz(m), t, .2, .07, 'triangle', 0, bus)));
      if (k.style === 'waltz') { bass(at, low); stab(at + 1); stab(at + 2); }
      if (k.style === 'march') {
        const step = k.bar / 4;
        for (let b = 0; b < size; b += step * 2) { bass(at + b, b % (step * 4) ? low + 7 : low); stab(at + b + step); }
      }
      if (k.style === 'arp') [0, 1, 2, 3, 2, 1, 2, 1].forEach((n, b) => add(at + b, (t, bus) => tone(hz(n === 3 ? notes[0] + 12 : notes[n]), t, .5, .11, 'sine', 0, bus)));
      if (k.style === 'pulse') for (let b = 0; b < size; b++) add(at + b, (t, bus) => tone(hz(low), t, .15, b % 4 ? .14 : .25, 'sawtooth', 0, bus));
      if (k.style === 'arp') bass(at, low);
      if (k.style === 'pad') add(at, (t, bus) => notes.concat(low).forEach(m => [-3, 3].forEach(c => {
        const len = size * k.unit * 1.25, o = tone(hz(m), t, len, .055, 'triangle', 0, bus, len * .35);
        o.detune.value = c * 2;
      })));
    }));
    for (let b = 0; k.bells && b < total; b += k.bells) add(b, (t, bus) => jingle(t, b % (k.bells * 2) ? .05 : .1, bus));
    for (let b = 0; k.tick && b < total; b += k.tick) add(b, (t, bus) => tone(b % (k.tick * 2) ? 900 : 1200, t, .04, .12, 'sine', 0, bus));
    for (let b = 0; k.heart && b < total; b += k.heart) [0, .5].forEach(d => add(b + d, (t, bus) => tone(120, t, .18, d ? .16 : .26, 'sine', 60, bus)));
    list.sort((a, b) => a.t - b.t);
    return { list, total: total * k.unit };
  }

  let wanted = null, song = null;   // la que toca, aunque aún no se pueda oír, y la que está sonando
  function begin(delay) {
    if (song) {
      const g = song.bus.gain, now = ctx.currentTime, old = song.bus;
      g.cancelScheduledValues(now);
      g.setTargetAtTime(0, now, .16);
      setTimeout(() => old.disconnect(), 1500);
    }
    song = null;
    if (!wanted || !ctx) return;
    const bus = ctx.createGain();
    bus.connect(band);
    song = { data: songs[wanted] || (songs[wanted] = compile(wanted)), bus, at: ctx.currentTime + .12 + (delay || 0), i: 0 };
    schedule();
  }
  // Va apuntando las notas del próximo medio segundo
  function schedule() {
    if (!song || !live()) return;
    const now = ctx.currentTime, { list, total } = song.data;
    if (song.at + list[song.i].t < now - .25) song.at = now - list[song.i].t + .05;   // se había quedado atrás
    while (song.at + list[song.i].t < now + .5) {
      list[song.i].play(Math.max(now, song.at + list[song.i].t), song.bus);
      if (++song.i === list.length) { song.i = 0; song.at += total; }
    }
  }
  setInterval(schedule, 120);

  // Cambia la música (null = ninguna). delay: segundos hasta que empieza la nueva
  function music(name, delay) {
    if (name === wanted) return;
    wanted = name;
    if (ctx) begin(delay);
  }

  let windLevel = 0;
  // Viento de 0 a 5, como el de la nieve
  function wind(v) {
    windLevel = v;
    if (ctx) gust.gain.setTargetAtTime(v * .07, ctx.currentTime, .5);
  }

  // ====================================================================
  //  EFECTOS
  // ====================================================================
  // Mezcla de piano y campanita
  function key(midi, delay, len, vol) {
    if (!live()) return;
    const f = hz(midi), t = ctx.currentTime + (delay || 0);
    tone(f, t, len, vol, 'triangle');
    tone(f * 2, t, len * .6, vol * .32, 'sine');
    tone(f * 4.01, t, len * .28, vol * .14, 'sine');
  }
  const run = (list, gap, len, vol) => list.forEach((m, i) => key(m, i * gap, len, vol));
  const any = list => list[Math.floor(Math.random() * list.length)];

  // Cada efecto recibe el momento en que empieza y, si hace falta, un valor
  const FX = {
    // Botones y carteles
    click: t => { tone(700, t, .06, .3, 'triangle', 1100); key(84, .04, .3, .16); },
    pop: t => tone(320, t, .13, .3, 'sine', 900),
    title: t => { tone(110, t, .5, .5, 'triangle', 60); noise(t, .3, .3, 'lowpass', 900, 200); run([67, 72, 76], .07, .7, .2); },
    word: () => key(any([76, 79, 81, 83, 88]), 0, .35, .07),
    // Regalos
    whoosh: (t, s) => noise(t, s || .8, .4, 'bandpass', 300, 2200, 1.2, fx, (s || .8) * .5),
    rattle: t => { for (let i = 0; i < 10; i++) { noise(t + i * .1, .07, .16 + i * .02, 'bandpass', 1500 + (i % 2) * 700, 0, 2); tone(170 + (i % 2) * 60, t + i * .1, .08, .25, 'triangle'); } },
    open: t => {
      tone(180, t, .2, .6, 'triangle', 620);
      noise(t, .5, .3, 'highpass', 3000);
      [72, 76, 79, 84, 88, 91, 96, 100].forEach((m, i) => key(m, .08 + i * .06, 1.1, .2));
    },
    rise: (t, s) => { tone(180, t, s, .16, 'sawtooth', 900, fx, s * .8); noise(t, s, .22, 'bandpass', 400, 4000, 2, fx, s * .85); },
    buzz: t => { for (let i = 0; i < 6; i++) tone(95 + Math.random() * 50, t + i * .115, .07, .3, 'square'); },
    shock: t => { [47, 53, 59, 62].forEach(m => { tone(hz(m), t, 1.5, .2, 'sawtooth'); tone(hz(m + 12), t, 1, .12, 'square'); }); tone(90, t, .8, .7, 'sine', 40); },
    paper: t => { noise(t, .35, .25, 'bandpass', 2500, 5200, 1); run([79, 84, 88], .12, 1, .2); },
    whistle: (t, s) => tone(1500, t, s, .16, 'sine', 380),
    bounce: (t, v) => { tone(230, t, .16, .55 * (v || 1), 'triangle', 90); noise(t, .1, .22 * (v || 1), 'lowpass', 900); },
    // Trineo y Papá Cocacola
    sleigh: (t, s) => { for (let d = 0; d < s; d += .13) jingle(t + d, .34 * Math.sin(Math.PI * Math.min(1, (d + .15) / s))); },
    rumble: (t, s) => noise(t, s, .7, 'lowpass', 160, 60, .8, fx, .1),
    laugh: t => [0, .26, .52, .78, 1.04].forEach((d, i) => { noise(t + d, .06, .1, 'bandpass', 900); voice(t + d + .02, .2, 132 - i * 5, 92 - i * 3, 'o', .5); }),
    grab: t => { tone(260, t, .34, .35, 'triangle', 1500); noise(t + .28, .14, .3, 'lowpass', 700); },
    roar: t => { voice(t, .9, 70, 120, 'o', .5, 8); tone(55, t, 1, .5, 'triangle', 80); },
    scream: t => voice(t, 1.5, 520, 330, 'a', .42, 45),
    thud: t => { tone(150, t, .16, .7, 'triangle'); tone(74, t, .22, .8, 'sine'); tone(420, t, .05, .25, 'square'); },
    boing: t => { const o = tone(300, t, .32, .16, 'triangle'); [420, 220, 360, 250, 300].forEach((f, i) => o.frequency.linearRampToValueAtTime(f, t + .06 * (i + 1))); },
    // Pasos: v = volumen
    step: (t, v) => { noise(t, .08, .3 * (v || 1), 'bandpass', 1600 + Math.random() * 500, 700); tone(190, t, .07, .26 * (v || 1), 'triangle', 110); },
    // Habla: una sílaba por palabra
    malo: t => voice(t, .15, 105 + Math.random() * 30, 80, any(['o', 'a']), .3),
    reyes: t => voice(t, .13, 190 + Math.random() * 90, 180 + Math.random() * 60, any(['o', 'a']), .16),
    // Juegos
    tap: t => tone(520, t, .09, .32, 'triangle', 780),
    drum: (t, s) => { for (let d = 0; d < s; d += .055) noise(t + d, .05, .08 + .22 * d / s, 'bandpass', 420, 0, 1); },
    good: () => run([79, 84, 88], .07, .7, .25),
    cheer: () => run([72, 76, 79, 84, 88], .09, 1.2, .4),
    sour: t => [46, 47, 52].forEach(m => tone(hz(m), t, .9, .3, 'sawtooth')),
    lose: t => [[62, .4], [61, .4], [60, .4], [59, 1.3]].forEach(([m, len], i) => {   // trombón triste
      const o = tone(hz(m), t + i * .42, len, .22, 'sawtooth'), at = t + i * .42;
      tone(hz(m), at, len, .3, 'triangle');
      if (i === 3) for (let k = 1; k < 9; k++) o.frequency.linearRampToValueAtTime(hz(59 + (k % 2 ? .5 : -.5)), at + k * .13);
    }),
    beat: t => jingle(t, .13),
    flame: t => { noise(t, .35, .26, 'bandpass', 700, 2600, 1); noise(t + .05, .4, .07, 'highpass', 4500); },
    blow: t => noise(t, .8, .45, 'bandpass', 1500, 260, .9, fx, .12),
    // Final
    firework: t => { tone(420, t, .32, .07, 'sine', 1300); noise(t + .32, .7, .22, 'lowpass', 1500, 180); for (let i = 0; i < 6; i++) noise(t + .42 + i * .07, .05, .08, 'highpass', 5000); },
    fanfare: t => [[67, 0], [67, .14], [67, .28], [72, .42], [76, .66], [79, .9]].forEach(([m, d]) => [0, 4].forEach(k => INST.brass(t + d, m + k, d === .9 ? 1.1 : .24, k ? .12 : .3, fx))),
  };

  const audio = window.REYES_AUDIO = {
    music, wind, key,
    // Llama a fn cada vez que el valor pasa por un entero: sirve para acompasar los pasos
    steps: fn => { let last = 0; return v => { if (Math.floor(v) !== last) { last = Math.floor(v); fn(); } }; },
    state: () => 'audio: ' + (ctx ? ctx.state + ' ' + ctx.currentTime.toFixed(1) + 's ' + ctx.sampleRate : 'no') +
      '\nsilencio: ' + (hush ? (hush.paused ? 'parado' : 'sonando') : 'no') +
      '\nsesion: ' + (navigator.audioSession ? navigator.audioSession.type : 'no') + '\nmusica: ' + wanted,
  };
  Object.keys(FX).forEach(name => { audio[name] = v => { if (live()) FX[name](ctx.currentTime + .005, v); }; });

  // ?reyes&sonido muestra el estado del audio, por si no se oye en algún móvil
  if (new URLSearchParams(location.search).has('sonido')) {
    const box = document.createElement('pre');
    box.className = 'p-debug';
    setInterval(() => {
      const root = document.getElementById('reyes');
      if (root && !box.isConnected) root.appendChild(box);
      box.textContent = audio.state();
    }, 250);
  }
})();
