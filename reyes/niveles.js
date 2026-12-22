/* Segunda parte del juego de Reyes: rescate, mapa y niveles. Necesita reyes.js (window.REYES). */
(() => {
  'use strict';
  const R = window.REYES;
  if (!R) return;
  const { INK, O, GIFTS, KINGS, king, gift, pine, root, V, cam, santa, actors, dark, sBack, sFront, promptEl,
    wait, rand, lerp, easeInOut, vibrate, tween, play, sparkle, showPrompt, openGift, audio } = R;

  // ====================================================================
  //  TEXTOS
  // ====================================================================
  const T = {
    rescue: '¡Salva a los Reyes Magos del malvado Papá Cocacola!',
    forward: 'Adelante',
    villain: 'Debiste creer en mí desde pequeña, en vez de los tres seniles del desierto, ahora te quedarás sin regalos para siempre',
    start: 'Comenzar',
    rescueNow: '¡Al rescate!',
    lost: 'Has perdido...',
    retry: 'Volver a intentarlo',
    openGift: 'Toca el regalo para abrirlo',
    next: 'Continuar',
  };

  // Un elemento por nivel. play() devuelve true si se gana. null = todavía sin hacer
  const LEVELS = [
    {
      // Hay que acertarlas todas seguidas. correct: 0 = A, 1 = B, 2 = C
      play: () => quizRound([
        {
          question: '¿A qué casa de Hogwarts pertenece Harry Potter?',
          options: ['Slytherin', 'Gryffindor', 'Ravenclaw'],
          correct: 1,
          scene: 'castle',
        },
        {
          question: '¿Cómo se llama el superhéroe más poderoso de Los Siete en The Boys?',
          options: ['Patriota (Homelander)', 'Soldier Boy', 'A-Train'],
          correct: 0,
          scene: 'city',
        },
        {
          question: '¿Cuál es el verdadero nombre de Batman?',
          options: ['Clark Kent', 'Barry Allen', 'Bruce Wayne'],
          correct: 2,
          scene: 'city',
        },
      ]),
      gift: GIFTS[0],
      note: 'Has sido inteligente al responder estas preguntas, así que te mereces regalos que sean cosas útiles',
    },
    {
      play: () => R.piano(reno),       // está en piano.js
      backTo: 0,                   // si se pierde, hay que volver a empezar desde el nivel 1
      gift: GIFTS[2],
      note: 'Qué buena eres con la música, podrías ser profesora perfectamente. Toma, algo para música',
    },
    {
      play: () => R.candles(),     // está en velas.js
      backTo: 2,                   // si se pierde, se repite este mismo nivel
      last: true,                  // al ganar viene el desenlace (final.js)
    },
  ];

  // ====================================================================
  //  DIBUJOS
  // ====================================================================
  const line = (d, color, w) =>
    '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="' + (w + 9) + '" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>';
  const mirror = html => html + '<g transform="scale(-1,1)">' + html + '</g>';

  // ---- Cabeza de Papá Noel de frente: malvado o asustado ----
  const santaHead = scared =>
    '<g class="f-head">' +
      // gorro
      '<path d="M-104,-88 C-104,-214 10,-276 96,-222 C152,-186 176,-120 178,-62 C152,-112 128,-124 104,-88Z" fill="#8f1022" ' + O + '/>' +
      '<path d="M60,-190 C100,-176 130,-140 142,-104" fill="none" stroke="#5e0915" stroke-width="7" stroke-linecap="round"/>' +
      '<circle cx="178" cy="-50" r="24" fill="#cfd3dc" ' + O + '/>' +
      // cara
      mirror('<path d="M-92,-30 C-122,-40 -124,4 -96,6Z" fill="#c9b3a4" ' + O + '/>') +
      '<path d="M-98,-80 C-104,40 -60,80 0,80 C60,80 104,40 98,-80Z" fill="#c9b3a4" ' + O + '/>' +
      mirror('<path d="M-84,14 Q-62,4 -46,16" fill="none" stroke="#8f7466" stroke-width="5" stroke-linecap="round"/>') +
      // barba en punta
      '<path d="M-102,-34 L-124,8 L-100,14 L-128,62 L-92,64 L-104,116 L-62,102 L-52,158 L-18,122 L0,184 L18,122 L52,158 L62,102 L104,116 L92,64 L128,62 L100,14 L124,8 L102,-34 C92,18 60,24 0,24 C-60,24 -92,18 -102,-34Z" fill="#c3c8d4" ' + O + '/>' +
      '<path d="M-70,74 L-62,92 M70,74 L62,92 M-26,104 L-20,122 M26,104 L20,122" stroke="#8d94a5" stroke-width="5" stroke-linecap="round"/>' +
      // boca
      (scared
        ? '<ellipse cx="0" cy="64" rx="34" ry="36" fill="#30060c" ' + O + '/><ellipse cx="0" cy="84" rx="18" ry="11" fill="#ff7a7a"/>'
        : '<g class="f-mouth"><path d="M-62,34 Q0,52 62,34 Q54,92 0,94 Q-54,92 -62,34Z" fill="#30060c" ' + O + '/>' +
        '<path d="M-56,38 L-44,58 L-32,43 L-18,63 L-4,46 L4,46 L18,63 L32,43 L44,58 L56,38 Q0,54 -56,38Z" fill="#fff6d8"/>' +
        '<path d="M-42,78 L-32,64 L-20,86 L-8,70 L8,70 L20,86 L32,64 L42,78 Q0,102 -42,78Z" fill="#fff6d8"/></g>') +
      // bigote y nariz
      mirror('<path d="M0,16 C-24,2 -64,8 -92,34 C-104,44 -118,40 -120,28 C-108,64 -40,52 0,32Z" fill="#dfe3ec" ' + O + '/>') +
      '<ellipse cx="0" cy="2" rx="23" ry="18" fill="#b0675c" ' + O + '/><ellipse cx="-8" cy="-4" rx="6" ry="4" fill="#fff" opacity=".45"/>' +
      // ojos
      (scared
        ? mirror('<circle cx="-42" cy="-34" r="30" fill="#fff" ' + O + '/><circle cx="-40" cy="-32" r="6" fill="' + INK + '"/>' + line('M-86,-66 L-30,-92', '#e7eaf0', 15))
        : '<g class="f-glow"><circle cx="-46" cy="-34" r="60" fill="url(#rGlow2)"/><circle cx="46" cy="-34" r="60" fill="url(#rGlow2)"/></g>' +
      mirror('<path d="M-84,-52 L-14,-26 Q-26,-8 -48,-10 Q-74,-14 -84,-52Z" fill="#ff1f1f" ' + O + '/><ellipse cx="-44" cy="-26" rx="5" ry="10" fill="#fff3a0"/>') +
      mirror('<path d="M-94,-74 L-14,-38" stroke="' + INK + '" stroke-width="30" stroke-linecap="round"/><path d="M-94,-74 L-14,-38" stroke="#e7eaf0" stroke-width="20" stroke-linecap="round"/>')) +
      // borde del gorro
      '<path d="M-116,-84 C-122,-122 -70,-112 0,-112 C70,-112 122,-122 116,-84 C112,-66 60,-80 0,-80 C-60,-80 -112,-66 -116,-84Z" fill="#cfd3dc" ' + O + '/>' +
    '</g>';

  // ---- Papá Noel de frente, en primer plano ----
  const santaFace =
    '<svg class="r-face" viewBox="-190 -262 400 512" preserveAspectRatio="xMidYMax meet" aria-hidden="true">' +
    '<defs><radialGradient id="rGlow2"><stop offset="0" stop-color="#ff2020" stop-opacity=".95"/><stop offset="1" stop-color="#ff0000" stop-opacity="0"/></radialGradient></defs>' +
    '<g class="f-body">' +
      '<path d="M-226,260 C-220,110 -130,66 0,66 C130,66 220,110 226,260Z" fill="#8f1022" ' + O + '/>' +
      '<path d="M-26,90 L-26,260 L26,260 L26,90Z" fill="#cfd3dc" ' + O + '/>' +
    '</g>' +
    santaHead(false) +
    // su lata de cola
    '<g class="f-can">' + line('M226,250 C216,200 190,170 164,148', '#a5142a', 46) +
      '<rect x="104" y="58" width="62" height="100" rx="11" fill="#e0162b" ' + O + '/><path d="M110,58 L116,46 L154,46 L160,58Z" fill="#cfd3dc" ' + O + '/>' +
      '<path d="M107,118 C122,98 146,130 164,108" fill="none" stroke="#fff" stroke-width="8"/>' +
      '<text x="135" y="96" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">COLA</text>' +
      [122, 138, 154].map(y => '<path d="M174,' + y + ' L138,' + (y + 2) + '" stroke="#4a3552" stroke-width="21" stroke-linecap="round"/><path d="M174,' + y + ' L138,' + (y + 2) + '" stroke="#17101a" stroke-width="14" stroke-linecap="round"/>').join('') +
      '<path d="M168,112 C190,112 192,166 170,166Z" fill="#17101a"/>' + '</g>' +
    '</svg>';

  // ---- Los tres reyes atados ----
  function tiedKings() {
    const one = (i, x, y) => '<g class="k' + i + '" transform="translate(' + x + ',' + y + ')">' + king(KINGS[i], null) + '</g>';
    const loop = y => {
      const d = 'M-306,' + y + ' C-190,' + (y + 32) + ' 190,' + (y + 32) + ' 306,' + y;
      return line(d, '#cfa568', 17) + '<path d="' + d + '" fill="none" stroke="#8a6636" stroke-width="17" stroke-dasharray="4 13"/>';
    };
    const knot = d => line(d, '#cfa568', 13) + '<path d="' + d + '" fill="none" stroke="#8a6636" stroke-width="13" stroke-dasharray="3 11"/>';
    return '<svg class="r-tied sad" viewBox="-340 -545 680 565" role="img" aria-label="Los Reyes Magos, tristes y atados con una soga">' +
      one(1, 0, -34) + one(0, -180, 0) + one(2, 180, 0) +
      '<g class="r-rope">' + loop(-172) + loop(-142) + loop(-112) +
        knot('M0,-116 C-60,-160 -84,-96 0,-112') + knot('M0,-116 C60,-160 84,-96 0,-112') +
        knot('M-4,-108 C-20,-80 -30,-66 -26,-46') + knot('M4,-108 C22,-84 26,-66 36,-54') +
        '<circle cx="0" cy="-113" r="15" fill="#cfa568" ' + O + '/></g>' +
    '</svg>';
  }

  // ---- Mini reno (mira a la derecha, pies en y = 0) ----
  const F = '#b5763a', FD = '#8d5727', O3 = O.replace('"5"', '"4"');
  const reno =
    '<g class="reno-bob">' +
      ['-18', '16'].map(x => '<path d="M' + x + ',-28 L' + x + ',-4" stroke="' + INK + '" stroke-width="15" stroke-linecap="round"/><path d="M' + x + ',-28 L' + x + ',-5" stroke="' + FD + '" stroke-width="8" stroke-linecap="round"/>').join('') +
      '<path d="M-30,-50 C-46,-60 -48,-44 -32,-40Z" fill="#fff4e0" ' + O3 + '/>' +
      '<ellipse cx="-2" cy="-40" rx="33" ry="20" fill="' + F + '" ' + O3 + '/>' +
      ['-9', '25'].map(x => '<path d="M' + x + ',-28 L' + x + ',-4" stroke="' + INK + '" stroke-width="15" stroke-linecap="round"/><path d="M' + x + ',-28 L' + x + ',-5" stroke="' + F + '" stroke-width="8" stroke-linecap="round"/>').join('') +
      '<g class="reno-head">' +
        [[16, 1], [32, 0]].map(a => {
          const d = 'M' + a[0] + ',-92 C' + (a[0] - 4) + ',-112 ' + (a[0] - 14) + ',-114 ' + (a[0] - 16) + ',-128 M' + (a[0] - 5) + ',-108 C' + (a[0] + 6) + ',-114 ' + (a[0] + 8) + ',-120 ' + (a[0] + 7) + ',-128';
          return '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="12" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="#e8c48c" stroke-width="5" stroke-linecap="round"/>';
        }).join('') +
        '<path d="M8,-88 C-14,-96 -16,-78 6,-76Z" fill="' + F + '" ' + O3 + '/>' +
        '<ellipse cx="24" cy="-74" rx="22" ry="21" fill="' + F + '" ' + O3 + '/>' +
        '<ellipse cx="40" cy="-65" rx="17" ry="13" fill="#e8c48c" ' + O3 + '/>' +
        '<path d="M34,-58 Q42,-52 49,-58" fill="none" stroke="' + INK + '" stroke-width="3.5" stroke-linecap="round"/>' +
        '<circle cx="26" cy="-80" r="6.5" fill="' + INK + '"/><circle cx="28.5" cy="-82.5" r="2.4" fill="#fff"/>' +
        '<circle class="reno-nose" cx="55" cy="-71" r="8.5" fill="#ff2f3f" ' + O3 + '/>' +
      '</g>' +
      '<path d="M4,-58 Q18,-44 36,-52 L34,-42 Q16,-36 2,-48Z" fill="#1f8a5b" ' + O3 + '/><path d="M8,-46 L2,-26 L15,-28 L19,-43Z" fill="#1f8a5b" ' + O3 + '/>' +
    '</g>';

  // ---- Guarida de Papá Noel, al final del mapa ----
  const lair =
    '<g ' + O + '><path d="M-52,0 L-52,-70 L52,-70 L52,0Z" fill="#33243f"/><path d="M-74,0 L-74,-96 L-40,-96 L-40,0Z M74,0 L74,-96 L40,-96 L40,0Z" fill="#40304f"/>' +
    '<path d="M-82,-94 L-57,-146 L-32,-94Z M82,-94 L57,-146 L32,-94Z M-34,-70 L0,-128 L34,-70Z" fill="#8f1022"/><path d="M-15,0 L-15,-26 Q0,-46 15,-26 L15,0Z" fill="#160a12"/></g>' +
    '<path d="M-63,-60 L-63,-78 L-51,-78 L-51,-60Z M63,-60 L63,-78 L51,-78 L51,-60Z M-7,-78 L-7,-94 L7,-94 L7,-78Z" fill="#ff3b30"/>' +
    '<path d="M-90,4 Q-45,-12 0,2 Q45,-12 90,4 L90,12 L-90,12Z" fill="#fff"/>';

  // ---- Castillo de magia para el fondo de la pregunta ----
  const castle =
    '<svg class="r-castle" viewBox="0 0 800 340" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g fill="#120c2c">' +
    '<path d="M0,340 L0,280 Q120,220 240,250 L560,250 Q690,220 800,270 L800,340Z"/>' +
    [[250, 60, 130], [300, 44, 70], [360, 80, 150], [450, 50, 40], [505, 60, 120], [215, 34, 180], [570, 36, 170]].map(t =>
      '<path d="M' + t[0] + ',300 L' + t[0] + ',' + t[2] + ' L' + (t[0] - 6) + ',' + t[2] + ' L' + (t[0] + t[1] / 2) + ',' + (t[2] - t[1] * 1.25) + ' L' + (t[0] + t[1] + 6) + ',' + t[2] + ' L' + (t[0] + t[1]) + ',' + t[2] + ' L' + (t[0] + t[1]) + ',300Z"/>').join('') + '</g>' +
    '<g fill="#ffcf5a">' + [[274, 150], [274, 190], [317, 95], [317, 140], [385, 175], [405, 210], [470, 64], [470, 110], [470, 160], [530, 145], [530, 200], [229, 205], [585, 195]].map(w =>
      '<path d="M' + w[0] + ',' + (w[1] + 16) + ' l0,-11 q5,-8 10,0 l0,11Z"/>').join('') + '</g></svg>';

  // ---- Ciudad de noche para las preguntas de superhéroes ----
  const city = (() => {
    let far = '', near = '', lights = '';
    [[0, 120], [70, 165], [150, 95], [215, 190], [290, 130], [360, 215], [430, 110], [500, 180], [575, 140], [640, 200], [720, 125]].forEach(b => {
      far += 'M' + b[0] + ',340 V' + (300 - b[1]) + ' h74 V340Z ';
    });
    [[-10, 90, 110], [90, 66, 165], [166, 84, 80], [262, 70, 140], [342, 92, 100], [444, 64, 175], [518, 88, 95], [616, 70, 150], [696, 112, 105]].forEach((b, i) => {
      const top = 340 - b[2];
      near += 'M' + b[0] + ',340 V' + top + ' h' + b[1] + ' V340Z ' + (i % 3 === 1 ? 'M' + (b[0] + b[1] / 2 - 2) + ',' + top + ' v-34 h4 v34Z ' : '');
      for (let y = top + 14, r = 0; y < 326; y += 20, r++)
        for (let x = b[0] + 12, c = 0; x < b[0] + b[1] - 12; x += 17, c++)
          if ((r * 5 + c * 3 + i * 7) % 4 < 2) lights += 'M' + x + ',' + y + ' h8 v10 h-8Z ';
    });
    return '<svg class="r-castle" viewBox="0 0 800 340" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' +
      '<path d="' + far + '" fill="#1c2b5c"/><path d="' + near + '" fill="#0a1030"/><path d="' + lights + '" fill="#ffcf5a" opacity=".85"/></svg>';
  })();

  // ====================================================================
  //  AYUDAS
  // ====================================================================
  const make = (tag, cls, html) => {
    const el = document.createElement(tag);
    el.className = cls;
    if (html !== undefined) el.innerHTML = html;
    return el;
  };
  function button(text, cls) {
    const b = make('button', 'r-btn ' + (cls || ''));
    b.type = 'button';
    b.textContent = text;
    return b;
  }
  const clicked = b => new Promise(res => b.addEventListener('click', () => { vibrate(30); audio.click(); res(); }, { once: true }));

  // Pantallas que tapan el escenario
  async function open(screen, ms) {
    root.appendChild(screen);
    await play(screen, [{ opacity: 0 }, { opacity: 1 }], { duration: ms || 450 });
  }
  async function close(screen, ms) {
    screen.style.pointerEvents = 'none';
    await play(screen, [{ opacity: 1 }, { opacity: 0 }], { duration: ms || 400 });
    screen.remove();
  }
  const pop = (el, delay) => {
    setTimeout(audio.pop, delay || 0);
    return play(el, [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }],
    { duration: 420, delay: delay || 0, fill: 'backwards', easing: 'cubic-bezier(.2,1.6,.4,1)' });
  };

  // Bocadillo con el texto ya colocado, pero invisible hasta que se diga con say()
  function speech(text, cls) {
    const bubble = make('p', 'r-bubble ' + (cls || ''));
    text.split(' ').forEach(w => {
      const el = document.createElement('span');
      el.textContent = w;
      bubble.append(el, ' ');
    });
    bubble.style.visibility = 'hidden';
    return bubble;
  }
  // Aparece el bocadillo y va diciendo el texto palabra a palabra, con la voz de who ('malo' o 'reyes')
  async function say(bubble, who, onStart) {
    const words = [...bubble.children];
    bubble.style.visibility = '';
    await pop(bubble);
    if (onStart) onStart();
    for (const w of words) {
      w.classList.add('on');
      audio[who]();
      await wait(/[.,!]$/.test(w.textContent) ? 480 : 190);
    }
  }

  // ====================================================================
  //  1. RESCATE Y PRIMER PLANO DE PAPÁ NOEL
  // ====================================================================
  async function rescue() {
    const s = make('section', 'r-screen r-rescue');
    const h = make('h2', 'r-title');
    h.textContent = T.rescue;
    const b = button(T.forward, 'blink');
    s.append(h, b);
    b.style.visibility = 'hidden';
    audio.music('malo');
    audio.title();
    open(s);
    await pop(h);
    await wait(500);
    b.style.visibility = '';
    pop(b);
    await clicked(b);
    await villain(s);
  }

  async function villain(previous) {
    const s = make('section', 'r-screen r-villain');
    const bubble = speech(T.villain);
    const holder = make('div', 'r-face-box', santaFace);
    const b = button(T.forward, 'blink');
    b.style.visibility = 'hidden';
    s.append(bubble, holder, b);
    open(s, 250).then(() => previous && previous.remove());

    vibrate([80, 40, 200]);
    audio.music('malo');
    audio.roar();
    await play(holder, [
      { transform: 'translateY(105%) scale(.8)' },
      { transform: 'translateY(-4%) scale(1.06)', offset: .7 },
      { transform: 'none' },
    ], { duration: 750 });
    await say(bubble, 'malo', () => { holder.classList.add('talking'); });
    holder.classList.remove('talking');
    await wait(300);
    b.style.visibility = '';
    pop(b);
    await clicked(b);
    await map(0, 0, s);
  }

  // ====================================================================
  //  2. MAPA
  // ====================================================================
  // from: círculo donde está el reno; to: nivel que toca ahora (si es otro, camina hasta él)
  async function map(from, to, previous) {
    const s = make('section', 'r-screen r-map');
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const title = make('h2', 'r-title');
    const b = button(T.start, 'blink');
    title.textContent = to < LEVELS.length ? 'Nivel ' + (to + 1) : T.rescueNow;
    s.append(svg, title, b);

    audio.music('mapa');
    const hoof = audio.steps(() => audio.step(.8));
    let at = from, walking = 0;   // at admite decimales: 0.5 es a mitad de camino entre 1 y 2
    let paths = [], u = 1;

    function draw() {
      const wide = V.w > V.h, X = x => x * V.w, Y = y => y * V.h;
      u = wide ? Math.min(V.w / 900, V.h / 480) : Math.min(V.w / 390, V.h / 700);
      const nodes = wide ? [[.17, .6], [.45, .5], [.73, .6]] : [[.27, .74], [.72, .54], [.3, .35]];
      const home = wide ? [.9, .4] : [.76, .24];
      const trees = wide
        ? [[.06, .4, .5], [.1, .95, .75], [.31, .3, .45], [.33, .88, .55], [.6, .28, .5], [.66, .95, .7], [.94, .88, .8], [.24, .26, .35], [.8, .26, .4]]
        : [[.08, .3, .5], [.12, .55, .6], [.9, .4, .55], [.92, .7, .65], [.06, .9, .7], [.94, .95, .75], [.52, .25, .4], [.5, .67, .4], [.46, .45, .38]];
      const done = Math.max(at, from);
      const seg = (p, n, bend) => {
        const x1 = X(p[0]), y1 = Y(p[1]), x2 = X(n[0]), y2 = Y(n[1]);
        return wide
          ? 'M' + x1 + ',' + y1 + ' Q' + (x1 + x2) / 2 + ',' + ((y1 + y2) / 2 + bend * 46 * u) + ' ' + x2 + ',' + y2
          : 'M' + x1 + ',' + y1 + ' Q' + ((x1 + x2) / 2 + bend * 60 * u) + ',' + (y1 + y2) / 2 + ' ' + x2 + ',' + y2;
      };
      const segs = [seg(nodes[0], nodes[1], 1), seg(nodes[1], nodes[2], wide ? -1 : 1), seg(nodes[2], home, wide ? 1 : -.4)];
      svg.setAttribute('viewBox', '0 0 ' + V.w + ' ' + V.h);
      svg.innerHTML =
        '<g fill="#fff" opacity=".6">' + [[.2, .16, .3], [.75, .3, .34], [.15, .6, .34], [.8, .82, .4]].map(p =>
          '<ellipse cx="' + X(p[0]) + '" cy="' + Y(p[1]) + '" rx="' + p[2] * V.w + '" ry="' + p[2] * V.h * .16 + '"/>').join('') + '</g>' +
        '<path class="home" d="' + segs[2] + '" fill="none" stroke="#7ba3c6" stroke-width="' + 5 * u + '" stroke-dasharray="' + 2 * u + ' ' + 13 * u + '" stroke-linecap="round"/>' +
        '<g transform="translate(' + X(home[0]) + ',' + Y(home[1]) + ') scale(' + .8 * u + ')">' + lair + '</g>' +
        trees.map(t => pine(X(t[0]), Y(t[1]), t[2] * u, '#1f5a63')).join('') +
        segs.slice(0, 2).map((d, i) =>
          '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="' + 17 * u + '" stroke-linecap="round"/>' +
          '<path class="seg" d="' + d + '" fill="none" stroke="#c7d9ea" stroke-width="' + 9 * u + '" stroke-linecap="round"/>' +
          '<path class="gold" d="' + d + '" pathLength="1" fill="none" stroke="#ffc62e" stroke-width="' + 9 * u + '" stroke-dasharray="1 2" stroke-dashoffset="' + (1 - Math.max(0, Math.min(1, done - i))) + '"/>').join('') +
        nodes.map((n, i) => {
          const state = i < to ? 'done' : i === to ? 'now' : 'later';
          return '<g transform="translate(' + X(n[0]) + ',' + Y(n[1]) + ') scale(' + u + ')"><g class="node ' + state + '">' +
            '<ellipse cx="0" cy="8" rx="46" ry="42" fill="#3f78ad" opacity=".35"/>' +
            '<circle r="40" fill="' + { done: '#2fae6b', now: '#ffd93b', later: '#9db4cb' }[state] + '" ' + O + '/>' +
            '<circle r="31" fill="none" stroke="#fff" stroke-width="4" opacity=".55"/>' +
            (state === 'done'
              ? '<path d="M-16,1 L-4,14 L18,-13" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>'
              : '<text y="15" text-anchor="middle" font-size="44" font-weight="800" fill="' + INK + '">' + (i + 1) + '</text>') +
          '</g></g>';
        }).join('') +
        '<g class="reno">' + reno + '</g>';
      paths = [...svg.querySelectorAll('.seg'), svg.querySelector('.home')];
      moveReno();
    }

    function moveReno() {
      const i = Math.min(paths.length - 1, Math.floor(at)), t = at - i, path = paths[i], len = path.getTotalLength();
      const p = path.getPointAtLength(len * t), ahead = path.getPointAtLength(Math.min(len, len * t + 2)), before = path.getPointAtLength(Math.max(0, len * t - 2));
      const flip = walking && ahead.x < before.x ? -1 : 1;
      const hop = walking ? Math.abs(Math.sin(at * Math.PI * 7)) * 16 : 0;
      // Va por el camino, y en el círculo se queda subido a su borde de arriba
      const edge = Math.min(1, Math.min(t, i === 2 ? 1 : 1 - t) * 5), lift = lerp(27, 4, edge);
      svg.querySelector('.reno').setAttribute('transform', 'translate(' + p.x + ',' + (p.y - (lift + hop) * u) + ') scale(' + .95 * u * flip + ',' + .95 * u + ')');
      const gold = svg.querySelectorAll('.gold')[i];
      if (gold && t > 0) gold.setAttribute('stroke-dashoffset', 1 - t);
    }

    draw();
    R.onLayout.push(draw);
    b.style.visibility = 'hidden';
    await open(s);
    if (previous) previous.remove();
    if (to !== from) {
      await wait(500);
      walking = 1;
      await tween(2400, p => { at = lerp(from, to, easeInOut(p)); moveReno(); hoof((at - from) * 7); });
      walking = 0;
      at = to;
      moveReno();
      vibrate(40);
      audio.good();
    } else {
      await wait(350);
    }
    const level = LEVELS[to];
    if (!level) {   // ha llegado a la guarida
      R.onLayout.splice(R.onLayout.indexOf(draw), 1);
      await wait(500);
      return s;
    }
    b.style.visibility = '';
    pop(b);
    await clicked(b);
    R.onLayout.splice(R.onLayout.indexOf(draw), 1);
    await playLevel(to, s);
  }

  const won = new Set();   // niveles cuyo regalo ya ha salido: al repetirlos no vuelve a caer

  async function playLevel(n, previous) {
    const level = LEVELS[n];
    const pending = level.play();
    setTimeout(() => previous && previous.remove(), 500);
    if (await pending) {
      if (level.last) return R.finale(await map(n, n + 1));
      if (!won.has(n)) await escape(level);
      won.add(n);
      await map(n, n + 1);
    } else {
      await defeat();
      const lost = document.querySelector('#reyes .r-lost');
      if (level.backTo === undefined) await playLevel(n, lost);
      else await map(level.backTo, level.backTo, lost);
    }
  }

  // ====================================================================
  //  3. NIVEL DE PREGUNTA
  // ====================================================================
  // Devuelve false en cuanto se falla una
  async function quizRound(list) {
    for (let i = 0; i < list.length; i++) {
      if (!await quiz(list[i], i + 1, list.length)) return false;
    }
    return true;
  }

  async function quiz(data, number, total) {
    audio.music(data.scene === 'city' ? 'ciudad' : 'castillo');
    const s = make('section', 'r-screen r-quiz ' + data.scene, data.scene === 'city' ? city + '<div class="r-moon"></div>' : castle);
    for (let i = 0; i < 7 && data.scene === 'castle'; i++) {
      const c = make('i', 'r-candle');
      Object.assign(c.style, { left: 6 + i * 14 + '%', top: [9, 5, 12, 6, 11, 5, 8][i] + '%', animationDelay: -i * .7 + 's' });
      s.append(c);
    }
    const inner = make('div', 'r-quiz-in');
    const card = make('h2', 'r-question');
    card.textContent = data.question;
    const count = make('p', 'r-count');
    count.textContent = 'Pregunta ' + number + ' de ' + total;
    inner.append(count, card);
    const options = data.options.map((text, i) => {
      const b = make('button', 'r-option', '<b>' + 'ABC'[i] + '</b><span></span>');
      b.type = 'button';
      b.lastChild.textContent = text;
      inner.append(b);
      pop(b, 500 + i * 130);
      return b;
    });
    s.append(inner);
    open(s);
    pop(card, 150);

    const pick = await new Promise(res => options.forEach((b, i) => b.addEventListener('click', () => res(i), { once: true })));
    options.forEach(b => { b.disabled = true; });
    options[pick].classList.add('picked');
    vibrate(30);
    audio.tap();
    audio.drum(.9);
    await wait(900);   // un poco de suspense
    const ok = pick === data.correct;
    options[pick].classList.add(ok ? 'right' : 'wrong');
    if (ok) {
      audio.cheer();
      const host = make('div', 'r-burst');
      options[pick].append(host);
      sparkle(host, 40, ['#ffd93b', '#e23a4e', '#fff', '#ffc62e']);
      vibrate([40, 40, 80]);
      await wait(1300);
      if (number === total) close(s, 500);
      else setTimeout(() => s.remove(), 900);   // la siguiente pregunta aparece encima
    } else {
      audio.music(null);
      audio.sour();
      vibrate([200, 80, 300]);
      await wait(1000);
      setTimeout(() => s.remove(), 900);
    }
    return ok;
  }

  // ====================================================================
  //  4. DERROTA
  // ====================================================================
  async function defeat() {
    audio.music(null);
    audio.lose();
    audio.music('triste', 2.6);
    const s = make('section', 'r-screen r-lost');
    const h = make('h2', 'r-lost-title');
    h.textContent = T.lost;
    const b = button(T.retry);
    b.style.visibility = 'hidden';
    s.append(h, make('div', 'r-tied-box', tiedKings()), b);
    play(h, [{ opacity: 0, transform: 'translateY(-30px)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: 700, fill: 'both' });
    await open(s, 800);
    await wait(1600);
    b.style.visibility = '';
    pop(b);
    await clicked(b);
  }

  // ====================================================================
  //  5. HUIDA EN TRINEO Y REGALO
  // ====================================================================
  function showSanta(on) {
    santa.on = on;
    [sBack, sFront].forEach(el => { el.removeAttribute('hidden'); el.style.display = on ? '' : 'none'; });
    actors.forEach((ac, i) => {
      ac.grab = 1;
      ac.grabbed = true;
      ac.gone = !on;
      ac.el.style.display = on ? '' : 'none';
      ac.el.style.zIndex = 8;
      ac.el.classList.add('scared');
    });
  }

  // Un regalo en el suelo que es un botón, para poder tocarlo
  function giftButton(g) {
    const b = make('button', 'r-drop', '<div class="r-beam"></div><svg viewBox="-75 -135 150 145" aria-hidden="true">' + gift(g.box, g.lid, g.ribbon) + '</svg>');
    b.type = 'button';
    b.disabled = true;
    b.setAttribute('aria-label', T.openGift);
    const self = { b, unit: 1, off: () => R.onLayout.splice(R.onLayout.indexOf(put), 1) };
    const put = () => {
      const u = self.unit = V.k * 1.35;
      Object.assign(b.style, { width: 150 * u + 'px', height: 145 * u + 'px', left: V.sx - 75 * u + 'px', top: V.fy - 135 * u + 'px' });
    };
    put();
    R.onLayout.push(put);
    return self;
  }

  // Se ilumina, se abre y sale la nota. Se para hasta que pulse continuar.
  // beforeClose permite tapar la pantalla antes de recoger; se devuelve lo que devuelva
  async function openNote(dropped, g, text, beforeClose) {
    const b = dropped.b;
    b.classList.add('choosing', 'lit');
    b.disabled = false;
    showPrompt(T.openGift);
    await clicked(b);
    promptEl.hidden = true;
    b.style.visibility = 'hidden';
    dropped.off();
    const o = await openGift(g, 0, V.fy, dropped.unit);
    audio.music('noche');
    audio.paper();
    b.remove();

    const s = make('section', 'r-screen r-note-screen');
    const note = make('p', 'r-note');
    note.textContent = text;
    const next = button(T.next);
    next.style.visibility = 'hidden';
    s.append(note, next);
    root.appendChild(s);
    play(o.svg, [{ transform: 'none' }, { transform: 'translateY(' + V.h * .27 + 'px) scale(.8)' }], { duration: 900, easing: 'ease-in-out' });
    await play(note, [
      { transform: 'translateY(' + V.h * .12 + 'px) scale(.08)', opacity: 0 },
      { transform: 'translateY(-' + V.h * .06 + 'px) scale(.6) rotate(-6deg)', opacity: 1, offset: .5 },
      { transform: 'rotate(-1.5deg)', opacity: 1 },
    ], { duration: 1100 });
    await wait(1500);
    next.style.visibility = '';
    pop(next);
    await clicked(next);
    const result = beforeClose ? await beforeClose() : null;
    close(s, 400);
    play(o.box, [{ opacity: 1 }, { opacity: 0 }], { duration: 400 }).then(() => o.box.remove());
    return result;
  }

  async function escape(level) {
    const start = -V.half - 480, exit = V.half + 800, drop = 60;
    santa.x = start;
    santa.y = 0;
    showSanta(true);
    play(dark, [{ opacity: .66 }, { opacity: .5 }], { duration: 500 });
    R.setWind(5);
    cam.shake = 2;
    vibrate([60, 60, 60, 60, 60]);
    audio.music('trineo');
    audio.sleigh(3.6);

    const g = level.gift, dropped = giftButton(g), b = dropped.b;

    let landed = null;
    await tween(3600, p => {
      santa.x = lerp(start, exit, p);
      if (santa.x < drop || landed) return;
      // Bache: el trineo salta y el regalo sale despedido del saco
      vibrate(90);
      cam.shake = 6;
      audio.bounce();
      audio.boing();
      audio.whistle(1);
      setTimeout(audio.bounce, 1050);
      setTimeout(() => audio.bounce(.5), 1650);
      tween(650, t => { santa.y = -Math.sin(t * Math.PI) * 95; }).then(() => { cam.shake = 2; });
      root.appendChild(b);
      const x0 = (santa.x - 190) * V.k, y0 = -400 * V.k;
      const at = (x, y, r, sx, sy) => 'translate(' + x + 'px,' + y + 'px) rotate(' + r + 'deg) scale(' + sx + ',' + sy + ')';
      landed = play(b, [
        { transform: at(x0, y0, 0, .5, .5), easing: 'ease-out' },
        { transform: at(x0 * .6, y0 - 90 * V.k, -140, .75, .75), offset: .3, easing: 'ease-in' },
        { transform: at(x0 * .15, 0, -360, 1, 1), offset: .62, easing: 'ease-out' },
        { transform: at(x0 * .15, 0, -360, 1.15, .82), offset: .68, easing: 'ease-out' },
        { transform: at(x0 * .05, -46 * V.k, -366, 1, 1), offset: .82, easing: 'ease-in' },
        { transform: at(0, 0, -360, 1, 1) },
      ], { duration: 1700 });
    });
    showSanta(false);
    santa.y = 0;
    cam.shake = 0;
    R.setWind(0);
    audio.music('noche', .6);
    await landed;

    await openNote(dropped, g, level.note);
    play(dark, [{ opacity: .5 }, { opacity: .66 }], { duration: 400 });
  }

  // ====================================================================
  //  ENGANCHE
  // ====================================================================
  R.ui = { make, open, close, pop, speech, say, giftButton, openNote, santaHead, lair, reno };   // para final.js
  R.next = rescue;
  if (R.pending) rescue();

  // Atajos de prueba: ?reyes&desde=rescate | malo | mapa | pregunta | derrota | huida | mapa2 | piano | huida2 | mapa3
  //                                | velas | pelea | fin
  const from = new URLSearchParams(location.search).get('desde');
  if (from !== null) {
    cam.z = 1;
    showSanta(false);
    R.layout();
    play(dark, [{ opacity: .66 }, { opacity: .66 }], { duration: 1 });
    if (/^(mapa2|piano|huida2|mapa3)$/.test(from)) won.add(0);
    if (from === 'mapa3') won.add(1);
    ({
      malo: () => villain(),
      mapa: () => map(0, 0),
      pregunta: () => playLevel(0),
      derrota: () => defeat().then(() => playLevel(0, document.querySelector('#reyes .r-lost'))),
      huida: () => escape(LEVELS[0]).then(() => map(0, 1)),
      mapa2: () => map(0, 1),
      piano: () => map(1, 1),   // con su botón: sin un toque previo no hay sonido
      huida2: () => escape(LEVELS[1]).then(() => { won.add(1); return map(1, 2); }),
      mapa3: () => map(1, 2),
      velas: () => map(2, 2),
      pelea: () => map(2, 3).then(R.finale),
      fin: () => R.ending(),
    }[from] || rescue)();
  }
})();
