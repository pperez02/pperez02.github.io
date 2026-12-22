/* Nivel 2 del juego de Reyes: piano de 4 columnas. Define REYES.piano(), que devuelve true si se gana. */
(() => {
  'use strict';
  const R = window.REYES;
  if (!R) return;
  const { root, wait, vibrate, play, sparkle } = R;

  // ====================================================================
  //  CANCIÓN Y DIFICULTAD
  // ====================================================================
  const BEAT = .5;      // segundos por pulso: más grande = más lento y más fácil
  const FALL = 2;       // segundos que tarda una nota en llegar a las teclas
  const TEXT_TITLE = '¡Toca las notas!';
  const TEXT_HELP = 'Que no se te escape ninguna';
  const TEXT_VOLUME = '🔊 Sube el volumen';
  const TEXT_GO = '¡Ya!';

  // Estribillo de «Navidad, Navidad» (Jingle Bells). Cada compás: bajo | nota:pulsos
  const PITCH = { C: 72, D: 74, E: 76, F: 77, G: 79 };
  const CHORDS = { C: [48, 60, 64, 67], F: [53, 60, 65, 69], G: [43, 59, 62, 67], D: [50, 62, 66, 69] };
  const SONG =
    'C|E E E:2, C|E E E:2, C|E G C D, C|E:4, F|F F F F, C|F E E E, D|E D D E, G|D:2 G:2,' +
    'C|E E E:2, C|E E E:2, C|E G C D, C|E:4, F|F F F F, C|F E E E, G|G G F D, C|C:4';

  function readSong() {
    const notes = [];
    let beat = 0, before = -1;
    SONG.split(',').forEach(bar => {
      const [chord, tune] = bar.trim().split('|');
      tune.split(' ').forEach((n, i) => {
        const [name, len] = n.split(':');
        let lane;
        do { lane = Math.floor(Math.random() * 4); } while (lane === before);   // nunca dos seguidas en la misma columna
        before = lane;
        notes.push({ t: beat * BEAT, beats: +len || 1, pitch: PITCH[name], chord: i === 0 ? CHORDS[chord] : null, lane });
        beat += +len || 1;
      });
    });
    return notes;
  }

  // ====================================================================
  //  SONIDO
  // ====================================================================
  // En el iPhone el sonido es delicado:
  //  - Hay que crearlo dentro de un toque; si no, puede quedar "en marcha" pero mudo. Por eso se
  //    crea de cero al pulsar Comenzar, y se rehace si se queda parado.
  //  - El modo silencio calla las notas, salvo que haya un <audio> sonando. Por eso se deja uno
  //    en bucle, sin sonido, mientras dura el piano.
  let ctx = null, out = null, hush = null, active = false, seen = { clock: -1, at: 0 };

  function build() {
    if (ctx) { try { ctx.close().catch(() => {}); } catch (e) {} }
    ctx = null;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      const comp = ctx.createDynamicsCompressor();
      out = ctx.createGain();
      out.gain.value = .75;
      out.connect(comp);
      comp.connect(ctx.destination);
      // Un sonido vacío dentro del toque termina de activarlo
      const blank = ctx.createBufferSource();
      blank.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
      blank.connect(ctx.destination);
      blank.start(0);
    } catch (e) { ctx = null; }
    seen = { clock: -1, at: 0 };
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

  // Se llama en cada toque mientras dura el piano
  function unlock() {
    if (!active) return;
    if (!ctx || stuck()) build();
    if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {});
    silence(true);
  }
  ['touchend', 'click', 'keydown'].forEach(type => document.addEventListener(type, unlock, true));
  document.addEventListener('visibilitychange', () => { if (document.hidden) silence(false); });


  function tone(freq, when, len, vol, type) {
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0, when);
    g.gain.linearRampToValueAtTime(vol, when + .006);
    g.gain.exponentialRampToValueAtTime(.0006, when + len);
    osc.connect(g);
    g.connect(out);
    osc.start(when);
    osc.stop(when + len + .02);
  }
  const hz = midi => 440 * Math.pow(2, (midi - 69) / 12);
  // Mezcla de piano y campanita
  function key(midi, delay, len, vol) {
    if (!ctx) return;
    const f = hz(midi), t = ctx.currentTime + (delay || 0);
    tone(f, t, len, vol, 'triangle');
    tone(f * 2, t, len * .6, vol * .32, 'sine');
    tone(f * 4.01, t, len * .28, vol * .14, 'sine');
  }
  function sing(n) {
    key(n.pitch, 0, .9 + n.beats * .25, .55);
    if (n.chord) {
      key(n.chord[0], 0, 1.5, .34);
      n.chord.slice(1).forEach(p => key(p, 0, 1, .1));
    }
    // En las notas largas, un arpegio suave rellena el hueco
    if (n.beats === 4 && n.chord) [1, 2, 3].forEach(i => key(n.chord[i] + 12, i * BEAT, .8, .12));
  }
  function sour() {
    if (!ctx) return;
    [46, 47, 52].forEach(m => tone(hz(m), ctx.currentTime, .9, .3, 'sawtooth'));
  }
  const cheer = () => [72, 76, 79, 84, 88].forEach((m, i) => key(m, i * .09, 1.2, .4));

  // Bastonazo
  function thud() {
    if (!ctx) return;
    tone(150, ctx.currentTime, .16, .7, 'triangle');
    tone(74, ctx.currentTime, .22, .8, 'sine');
    tone(420, ctx.currentTime, .05, .25, 'square');
  }
  // La primera mitad de la canción, tocada sola
  function tune() {
    readSong().filter(n => n.t < 32 * BEAT).forEach(n => {
      const at = n.t * .62;
      key(n.pitch, at, .9, .42);
      if (n.chord) n.chord.forEach((p, i) => key(p, at, 1, i ? .09 : .3));
    });
  }

  function stop() {
    active = false;
    setTimeout(() => { if (!active) silence(false); }, 3000);   // cuando ya ha sonado el final
  }
  // start hay que llamarla directamente desde el clic que empieza el nivel
  R.audio = { start: () => { active = true; build(); unlock(); }, stop, key, sour, cheer, thud, tune };

  // ====================================================================
  //  JUEGO
  // ====================================================================
  const COLORS = ['#e8465a', '#2fae6b', '#ffc62e', '#3f8df0'];
  const KEYS = ['d', 'f', 'j', 'k'];   // teclado del ordenador
  const NOTE = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M15,29 V8 L32,5 V25" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><ellipse cx="10.5" cy="30" rx="6" ry="4.6" fill="#fff"/><ellipse cx="27.5" cy="26" rx="6" ry="4.6" fill="#fff"/></svg>';

  R.piano = async function (reno) {
    active = true;
    const notes = readSong();
    const s = document.createElement('section');
    s.className = 'r-screen r-piano';
    s.innerHTML =
      '<div class="p-lights">' + Array.from({ length: 12 }, (_, i) => '<i style="background:' + COLORS[i % 4] + ';color:' + COLORS[i % 4] + ';animation-delay:' + -(i % 4) * .4 + 's"></i>').join('') + '</div>' +
      '<div class="p-bar"><div class="p-fill"></div><svg class="p-reno" viewBox="-60 -135 130 140" aria-hidden="true">' + reno + '</svg></div>' +
      '<div class="p-board">' + COLORS.map((c, i) => '<div class="p-lane" style="--c:' + c + '"><div class="p-key"><kbd>' + KEYS[i].toUpperCase() + '</kbd></div></div>').join('') +
        '<div class="p-tiles"></div></div>' +
      '<div class="p-info" role="status"><h2 class="r-title"></h2><p></p><small></small></div>';
    const board = s.querySelector('.p-board'), layer = s.querySelector('.p-tiles'), lanes = [...s.querySelectorAll('.p-lane')];
    const info = s.querySelector('.p-info'), fill = s.querySelector('.p-fill'), deer = s.querySelector('.p-reno');
    info.firstChild.textContent = TEXT_TITLE;
    info.children[1].textContent = TEXT_HELP;
    info.lastChild.textContent = TEXT_VOLUME;
    root.appendChild(s);
    // ?reyes&desde=piano&sonido muestra el estado del audio, por si no se oye en algún móvil
    if (new URLSearchParams(location.search).has('sonido')) {
      const info = document.createElement('pre');
      info.className = 'p-debug';
      s.appendChild(info);
      const id = setInterval(() => {
        if (!s.isConnected) return clearInterval(id);
        info.textContent = 'audio: ' + (ctx ? ctx.state + ' ' + ctx.currentTime.toFixed(1) + 's ' + ctx.sampleRate : 'no') +
          '\nsilencio: ' + (hush ? (hush.paused ? 'parado' : 'sonando') : 'no') +
          '\nsesion: ' + (navigator.audioSession ? navigator.audioSession.type : 'no');
      }, 250);
    }

    const pending = notes.map(n => {
      const el = document.createElement('div');
      el.className = 'p-tile';
      el.innerHTML = NOTE;
      el.style.cssText = 'left:' + n.lane * 25 + '%;--c:' + COLORS[n.lane];
      return Object.assign(n, { el, y: -1e4, shown: false });
    });
    const total = pending.length;

    // Medidas: se recalculan si gira el móvil
    let H = 0, speed = 0, tileH = 0, hitY = 0;
    const measure = () => {
      H = board.clientHeight;
      hitY = H * .8;
      speed = hitY / FALL;
      tileH = speed * BEAT * .9;
      layer.style.setProperty('--h', tileH + 'px');
    };
    measure();
    R.onLayout.push(measure);

    let t = -FALL - .35, last = 0, playing = false, finish;
    const result = new Promise(res => { finish = res; });
    const lastHit = [-1, -1, -1, -1];
    const progress = () => {
      const p = (total - pending.length) / total * 100;
      fill.style.width = p + '%';
      deer.style.left = p + '%';
    };
    progress();

    function lose(el) {
      if (!playing) return;
      playing = false;
      el.classList.add('bad');
      sour();
      vibrate([200, 80, 300]);
      finish(false);
    }
    const target = lane => pending.find(n => n.lane === lane && n.y + tileH > tileH * .35);

    // edge: posición del dedo dentro de la columna, de 0 a 1
    function press(lane, edge) {
      if (!playing) return;
      const now = performance.now();
      let n = target(lane);
      // Un toque justo en el borde cuenta para la columna de al lado
      if (!n && edge < .16 && lane > 0) n = target(lane - 1);
      if (!n && edge > .84 && lane < 3) n = target(lane + 1);
      if (!n) {
        // Ni los rebotes del dedo ni tocar antes de que salga la primera nota cuentan como fallo
        if (now - lastHit[lane] < 220 || pending.length === total && pending[0].y + tileH < 0) return;
        lose(lanes[lane]);
        return;
      }
      lastHit[lane] = lastHit[n.lane] = now;
      pending.splice(pending.indexOf(n), 1);
      sing(n);
      n.el.classList.add('hit');
      setTimeout(() => n.el.remove(), 260);
      const keyEl = lanes[n.lane];
      keyEl.classList.remove('on');
      void keyEl.offsetWidth;   // reinicia el destello aunque se repita
      keyEl.classList.add('on');
      progress();
      if (!pending.length) { playing = false; finish(true); }
    }

    board.addEventListener('pointerdown', e => {
      e.preventDefault();
      const r = board.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 4;
      const lane = Math.max(0, Math.min(3, Math.floor(x)));
      press(lane, x - lane);
    });
    const onKey = e => {
      const lane = KEYS.indexOf(e.key.toLowerCase());
      if (lane >= 0 && !e.repeat) press(lane, .5);
    };
    window.addEventListener('keydown', onKey);

    function frame(now) {
      if (!playing) return;
      // Con el límite, si se bloquea el móvil la canción se queda en pausa
      t += Math.min(.05, (now - last) / 1000);
      last = now;
      for (const n of pending) {
        n.y = hitY - tileH / 2 + (t - n.t) * speed;
        if (n.y + tileH < 0) break;   // las siguientes van todavía más arriba
        if (!n.shown) { n.shown = true; layer.appendChild(n.el); }
        n.el.style.transform = 'translate3d(0,' + n.y.toFixed(1) + 'px,0)';
        if (n.y > H) {
          n.el.style.transform = 'translate3d(0,' + (H - tileH) + 'px,0)';
          lose(n.el);
          return;
        }
      }
      requestAnimationFrame(frame);
    }

    // Instrucciones, cuenta atrás y a tocar
    await play(s, [{ opacity: 0 }, { opacity: 1 }], { duration: 450 });
    await wait(1900);
    info.children[1].remove();
    info.lastChild.remove();
    for (const text of ['3', '2', '1', TEXT_GO]) {
      info.firstChild.textContent = text;
      info.classList.add('count');
      play(info.firstChild, [{ transform: 'scale(1.7)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 260 });
      key(text === TEXT_GO ? 84 : 72, 0, .5, .3);
      await wait(620);
    }
    info.remove();
    measure();
    playing = true;
    last = performance.now();
    requestAnimationFrame(frame);

    const won = await result;
    window.removeEventListener('keydown', onKey);
    stop();
    R.onLayout.splice(R.onLayout.indexOf(measure), 1);
    if (won) {
      await wait(700);
      cheer();
      const host = document.createElement('div');
      host.className = 'p-burst';
      s.appendChild(host);
      sparkle(host, 60, COLORS.concat('#fff'));
      vibrate([40, 40, 80]);
      await wait(1500);
      play(s, [{ opacity: 1 }, { opacity: 0 }], { duration: 500 }).then(() => s.remove());
    } else {
      await wait(1100);
      setTimeout(() => s.remove(), 900);   // la derrota aparece encima
    }
    return won;
  };
})();
