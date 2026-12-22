/* Nivel 3 del juego de Reyes: repetir el orden de 4 velas. Define REYES.candles(), true si se gana. */
(() => {
  'use strict';
  const R = window.REYES;
  if (!R) return;
  const { INK, O, root, wait, vibrate, play, sparkle, audio } = R;

  // ====================================================================
  //  DIFICULTAD Y TEXTOS
  // ====================================================================
  const PHASES = 5;
  const FIRST = 2;        // velas que se encienden en la fase 1; cada fase añade una más al final
  const LIT_MS = 620;     // lo que dura encendida cada vela al enseñar el orden
  const GAP_MS = 200;
  const T = {
    title: 'Enciende las velas',
    help: 'Fíjate en el orden y repítelo',
    phase: (n, total) => 'Fase ' + n + ' de ' + total,
    watch: 'Mira…',
    go: '¡Te toca!',
    good: '¡Bien!',
  };

  const COLORS = ['#e8465a', '#ffc62e', '#3f8df0', '#2fae6b'];
  const NAMES = ['de arriba', 'de la izquierda', 'de la derecha', 'de abajo'];
  const TONES = [79, 72, 76, 67];

  const candle = c =>
    '<svg viewBox="0 0 100 140" aria-hidden="true">' +
      '<circle class="c-glow" cx="50" cy="36" r="48" fill="#ffd45a"/>' +
      '<path d="M12,122 Q50,142 88,122 L82,114 Q50,126 18,114Z" fill="#c99a2e" ' + O + '/>' +
      '<rect x="31" y="58" width="38" height="66" rx="5" fill="' + c + '" ' + O + '/>' +
      '<path d="M31,64 V60 Q31,56 36,56 H64 Q69,56 69,60 V74 Q69,81 64,81 Q59,81 59,74 V70 Q59,66 55,66 Q51,66 51,71 V84 Q51,91 45.5,91 Q40,91 40,84 V71 Q40,66 36,66 Q31,66 31,64Z" fill="#fff" opacity=".55"/>' +
      '<path d="M50,57 V44" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>' +
      '<g class="c-flame"><path d="M50,6 C64,24 68,32 66,40 C64,50 36,50 34,40 C32,32 40,26 50,6Z" fill="#ff9a2e" ' + O + '/><path d="M50,24 C57,33 59,37 57,41 C55,46 45,46 43,41 C41,37 45,33 50,24Z" fill="#fff3a0"/></g>' +
      '<path class="c-smoke" d="M50,38 C40,28 60,22 50,8" fill="none" stroke="#cfd3dc" stroke-width="5" stroke-linecap="round"/>' +
    '</svg>';

  R.candles = async function () {
    audio.music('velas');
    const s = document.createElement('section');
    s.className = 'r-screen r-candles';
    s.innerHTML =
      '<h2 class="r-title"></h2>' +
      '<div class="c-dots">' + '<i></i>'.repeat(PHASES) + '</div>' +
      '<div class="c-cross">' + COLORS.map((c, i) => '<button type="button" class="c-candle c' + i + '" style="--c:' + c + '" aria-label="Vela ' + NAMES[i] + '">' + candle(c) + '</button>').join('') +
        '<p class="c-msg" role="status"></p></div>';
    const title = s.querySelector('h2'), msg = s.querySelector('.c-msg'), cross = s.querySelector('.c-cross');
    const dots = [...s.querySelectorAll('.c-dots i')], candles = [...s.querySelectorAll('.c-candle')];
    title.textContent = T.title;
    msg.textContent = T.help;
    root.appendChild(s);

    // Orden al azar, distinto en cada partida y sin repetir vela dos veces seguidas
    const order = [];
    while (order.length < FIRST + PHASES - 1) {
      const c = Math.floor(Math.random() * 4);
      if (c !== order[order.length - 1]) order.push(c);
    }

    const timers = [];
    function light(i, ms) {
      clearTimeout(timers[i]);
      candles[i].classList.add('lit');
      audio.key(TONES[i], 0, .9, .5);
      audio.flame();
      timers[i] = setTimeout(() => candles[i].classList.remove('lit'), ms);
    }
    let onTap = null;
    candles.forEach((b, i) => b.addEventListener('click', () => { if (onTap) onTap(i); }));
    const say = text => {
      msg.textContent = text;
      play(msg, [{ transform: 'scale(.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 220 });
    };

    await play(s, [{ opacity: 0 }, { opacity: 1 }], { duration: 450 });
    await wait(2000);

    let won = true;
    for (let phase = 0; phase < PHASES && won; phase++) {
      const part = order.slice(0, FIRST + phase);
      title.textContent = T.phase(phase + 1, PHASES);
      say(T.watch);
      await wait(800);
      for (const c of part) {
        light(c, LIT_MS);
        await wait(LIT_MS + GAP_MS);
      }
      say(T.go);
      cross.classList.add('go');
      for (const c of part) {
        const got = await new Promise(res => { onTap = res; });
        onTap = null;
        if (got !== c) {
          won = false;
          candles[got].classList.add('bad');
          break;
        }
        vibrate(25);
        light(got, 320);
      }
      cross.classList.remove('go');
      if (!won) break;
      dots[phase].classList.add('on');
      await wait(450);
      say(T.good);
      audio.good();
      await wait(phase === PHASES - 1 ? 200 : 750);
    }

    if (won) {
      timers.forEach(clearTimeout);
      candles.forEach(b => b.classList.add('lit'));
      audio.cheer();
      const host = document.createElement('div');
      host.className = 'p-burst';
      s.appendChild(host);
      sparkle(host, 60, COLORS.concat('#fff'));
      vibrate([40, 40, 80]);
      await wait(1700);
    } else {
      cross.classList.add('out');
      audio.music(null);
      audio.sour();
      audio.blow();
      vibrate([200, 80, 300]);
      await wait(1300);
    }
    setTimeout(() => s.remove(), 900);   // lo siguiente aparece encima
    return won;
  };
})();
