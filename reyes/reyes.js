/* Juego del Día de Reyes. Se carga desde index.html cuando la URL lleva ?reyes. */
(() => {
  'use strict';

  // ====================================================================
  //  TEXTOS Y TIEMPOS (lo que más se suele retocar)
  // ====================================================================
  const TEXT_PARTS = [
    'Claudia, este año has hecho muchas cosas: unas oposiciones, currar, viajar.',
    'Pero sobre todo has sido buena, te mereces unos regalos.',
  ];
  const TEXT_START = ['Empezar', '🔊 Sube el volumen'];
  const TEXT_CHOOSE = 'Elige uno de los 3 regalos';
  const TEXT_WHAT = ['¿Eh?', '¿Qué está pasando?'];
  const TEXT_LAUGH = '¡JO, JO, JO!';
  const ZOOM_MS = 10500;   // lo que tarda la cámara en acercarse
  const WORD_MS = 270;     // ritmo al que aparecen las palabras

  // ====================================================================
  //  DIBUJOS (SVG). Coordenadas propias: el suelo es y = 0 y se dibuja hacia arriba
  // ====================================================================
  const INK = '#2a1730';
  const audio = window.REYES_AUDIO;   // sonido.js
  const O = 'stroke="' + INK + '" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';

  // ---- Regalo pequeño (100 x 120) ----
  const giftShapes =
    '<rect x="-48" y="-66" width="96" height="66" rx="4"/>' +
    '<rect x="-55" y="-88" width="110" height="26" rx="5"/>' +
    '<path d="M0,-88 C-12,-124 -52,-118 -42,-96 C-36,-86 -14,-85 0,-88Z"/>' +
    '<path d="M0,-88 C12,-124 52,-118 42,-96 C36,-86 14,-85 0,-88Z"/>';
  function gift(box, lid, ribbon) {
    return '<g class="r-gift">' +
      '<g class="r-halo">' +
        '<g fill="none" stroke="#fff3a0" stroke-opacity=".45" stroke-width="30" stroke-linejoin="round">' + giftShapes + '</g>' +
        '<g fill="none" stroke="#ffe13b" stroke-width="17" stroke-linejoin="round">' + giftShapes + '</g>' +
      '</g>' +
      '<rect x="-48" y="-66" width="96" height="66" rx="4" fill="' + box + '" ' + O + '/>' +
      '<rect x="-10" y="-64" width="20" height="62" fill="' + ribbon + '"/>' +
      '<rect x="-46" y="-64" width="92" height="9" fill="#000" opacity=".16"/>' +
      '<path d="M0,-88 C-12,-124 -52,-118 -42,-96 C-36,-86 -14,-85 0,-88Z" fill="' + ribbon + '" ' + O + '/>' +
      '<path d="M0,-88 C12,-124 52,-118 42,-96 C36,-86 14,-85 0,-88Z" fill="' + ribbon + '" ' + O + '/>' +
      '<rect x="-55" y="-88" width="110" height="26" rx="5" fill="' + lid + '" ' + O + '/>' +
      '<rect x="-11" y="-86" width="22" height="22" fill="' + ribbon + '"/>' +
      '<circle cx="0" cy="-90" r="10" fill="' + ribbon + '" ' + O + '/>' +
    '</g>';
  }

  const GIFTS = [
    { box: '#ffc62e', lid: '#ffd968', ribbon: '#e23a4e' },
    { box: '#e8465a', lid: '#ff6f7f', ribbon: '#fff4e0' },
    { box: '#20b5a6', lid: '#4fd6c6', ribbon: '#ffd93b' },
  ];

  // ---- Coronas ----
  const crownMelchor =
    '<path d="M-60,-376 L-72,-448 L-36,-414 L0,-468 L36,-414 L72,-448 L60,-376 Q0,-356 -60,-376Z" fill="#ffc62e" ' + O + '/>' +
    '<path d="M-58,-388 Q0,-368 58,-388" fill="none" stroke="#e08a12" stroke-width="6"/>' +
    [[-72, -450], [0, -472], [72, -450]].map(p => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="10" fill="#ff5468" ' + O + '/>').join('') +
    '<circle cx="0" cy="-396" r="9" fill="#38c6e8" ' + O + '/>' +
    '<circle cx="-34" cy="-398" r="6" fill="#ff5468"/><circle cx="34" cy="-398" r="6" fill="#ff5468"/>';
  const crownGaspar =
    '<path d="M-56,-392 C-86,-476 -28,-470 0,-458 C28,-470 86,-476 56,-392Z" fill="#c92a45" ' + O + '/>' +
    '<path d="M-52,-396 C-76,-462 -26,-462 0,-456 C26,-462 76,-462 52,-396" fill="none" stroke="#ffc62e" stroke-width="10"/>' +
    '<path d="M0,-456 L0,-392" stroke="#ffc62e" stroke-width="10"/>' +
    '<path d="M-64,-376 L-64,-402 Q0,-384 64,-402 L64,-376 Q0,-356 -64,-376Z" fill="#ffc62e" ' + O + '/>' +
    '<circle cx="0" cy="-466" r="12" fill="#ffc62e" ' + O + '/>' +
    [[-40, -383], [0, -378], [40, -383]].map((p, i) => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="7" fill="' + (i === 1 ? '#38c6e8' : '#3fcf7f') + '"/>').join('');
  const crownBaltasar =
    '<path d="M22,-440 C30,-500 66,-522 84,-508 C96,-490 66,-450 30,-430Z" fill="#ff8a3c" ' + O + '/>' +
    '<path d="M32,-440 C46,-470 60,-490 76,-502" fill="none" stroke="' + INK + '" stroke-width="3" opacity=".5"/>' +
    '<path d="M-78,-370 C-100,-436 -48,-470 0,-470 C48,-470 100,-436 78,-370 Q0,-346 -78,-370Z" fill="#fff4e0" ' + O + '/>' +
    '<path d="M-80,-396 C-40,-446 30,-462 62,-446 M-84,-378 C-30,-424 50,-436 86,-412 M-40,-458 C-10,-440 60,-420 84,-388" fill="none" stroke="#d9b98a" stroke-width="5" stroke-linecap="round"/>' +
    '<path d="M-78,-368 L-74,-404 L-44,-384 L-24,-412 L0,-386 L24,-412 L44,-384 L74,-404 L78,-368 Q0,-344 -78,-368Z" fill="#ffc62e" ' + O + '/>' +
    '<circle cx="0" cy="-424" r="14" fill="#e23a4e" ' + O + '/><circle cx="-4" cy="-428" r="4" fill="#fff" opacity=".8"/>';

  // ---- Barbas ----
  const beardLong = c =>
    '<path d="M-73,-338 C-86,-270 -58,-204 0,-186 C58,-204 86,-270 73,-338 C62,-302 42,-306 0,-306 C-42,-306 -62,-302 -73,-338Z" fill="' + c + '" ' + O + '/>' +
    '<path d="M-40,-250 C-34,-230 -22,-216 -12,-208 M40,-250 C34,-230 22,-216 12,-208 M0,-244 L0,-212" fill="none" stroke="#b9c3d6" stroke-width="4" stroke-linecap="round"/>';
  const beardMid = c =>
    '<path d="M-73,-338 C-84,-272 -50,-232 0,-228 C50,-232 84,-272 73,-338 C62,-302 42,-306 0,-306 C-42,-306 -62,-302 -73,-338Z" fill="' + c + '" ' + O + '/>' +
    '<path d="M-36,-256 C-30,-248 -22,-244 -16,-242 M36,-256 C30,-248 22,-244 16,-242" fill="none" stroke="' + INK + '" stroke-width="3" opacity=".4" stroke-linecap="round"/>';
  const beardShort = c =>
    '<path d="M-72,-334 C-76,-284 -44,-250 0,-246 C44,-250 76,-284 72,-334 C66,-296 40,-300 0,-300 C-40,-300 -66,-296 -72,-334Z" fill="' + c + '" ' + O + '/>';
  const moustache = c =>
    '<path d="M0,-304 C-14,-320 -44,-316 -56,-296 C-36,-290 -14,-288 0,-297 C14,-288 36,-290 56,-296 C44,-316 14,-320 0,-304Z" fill="' + c + '" ' + O.replace('"5"', '"4"') + '/>';

  const KINGS = [
    { name: 'Melchor', skin: '#ffd9b8', cheek: '#ff9d8f', hair: '#f3f5fa', robe: '#b3263f', robeDark: '#8c1a30', cape: '#5a3fa8', trim: '#ffc62e',
      beard: beardLong('#f3f5fa') + moustache('#ffffff'), crown: crownMelchor },
    { name: 'Gaspar', skin: '#ffcfa3', cheek: '#ff9478', hair: '#9a4a1f', robe: '#1f8a5b', robeDark: '#166a45', cape: '#e0762b', trim: '#ffe08a',
      beard: beardMid('#a9531f') + moustache('#bd6328'), crown: crownGaspar },
    { name: 'Baltasar', skin: '#7a4a2c', cheek: '#a85a3a', hair: '#1f1518', robe: '#2f62cf', robeDark: '#2149a3', cape: '#c23b8a', trim: '#ffc62e',
      beard: beardShort('#251a1e') + moustache('#251a1e'), crown: crownBaltasar },
  ];

  // Sin regalo (g vacío) se dibuja con los brazos a la espalda, para cuando está atado
  // o, con staff, con un bastón en alto
  function king(o, g, staff) {
    const eye = x =>
      '<ellipse cx="' + x + '" cy="-338" rx="14" ry="17" fill="#fff" stroke="' + INK + '" stroke-width="4"/>' +
      '<g class="r-happy"><circle cx="' + x + '" cy="-336" r="9.5" fill="' + INK + '"/><circle cx="' + (x + 3) + '" cy="-341" r="3.6" fill="#fff"/></g>' +
      '<circle class="r-worried" cx="' + x + '" cy="-338" r="4" fill="' + INK + '"/>' +
      '<g class="r-sad"><circle cx="' + x + '" cy="-332" r="9" fill="' + INK + '"/><circle cx="' + (x + 3) + '" cy="-336" r="3.4" fill="#fff"/>' +
        '<path d="M' + (x - 17) + ',' + (x < 0 ? -340 : -348) + ' Q' + (x - 14) + ',-360 ' + x + ',-359 Q' + (x + 14) + ',-360 ' + (x + 17) + ',' + (x < 0 ? -348 : -340) + 'Z" fill="' + o.skin + '" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/></g>';
    const spots = [[-58, -252], [-30, -240], [0, -234], [30, -240], [58, -252]]
      .map(p => '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="4" ry="6" fill="' + INK + '"/>').join('');
    const arm = s => 'M' + 66 * s + ',-226 C' + 116 * s + ',-196 ' + 114 * s + ',-128 ' + (g || staff ? 66 : 104) * s + ',-112';
    const sleeve = s =>
      '<path d="' + arm(s) + '" fill="none" stroke="' + INK + '" stroke-width="48" stroke-linecap="round"/>' +
      '<path d="' + arm(s) + '" fill="none" stroke="' + o.robeDark + '" stroke-width="38" stroke-linecap="round"/>';
    const hand = s =>
      '<ellipse cx="' + 74 * s + '" cy="-112" rx="13" ry="24" fill="' + o.trim + '" ' + O + '/>' +
      '<circle cx="' + 55 * s + '" cy="-110" r="17" fill="' + o.skin + '" ' + O + '/>' +
      '<path d="M' + 44 * s + ',-116 L' + 56 * s + ',-116 M' + 43 * s + ',-107 L' + 55 * s + ',-107" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>';

    return '<g class="r-bob">' +
      '<path d="M-62,-262 C-126,-226 -146,-90 -136,-14 Q0,10 136,-14 C146,-90 126,-226 62,-262Z" fill="' + o.cape + '" ' + O + '/>' +
      '<path d="M-136,-30 Q0,-6 136,-30 L136,-12 Q0,12 -136,-12Z" fill="#fff8ee" ' + O + '/>' +
      '<ellipse cx="-36" cy="-8" rx="30" ry="13" fill="' + o.trim + '" ' + O + '/><ellipse cx="36" cy="-8" rx="30" ry="13" fill="' + o.trim + '" ' + O + '/>' +
      '<path d="M-60,-262 C-92,-200 -104,-90 -100,-26 Q0,-6 100,-26 C104,-90 92,-200 60,-262Z" fill="' + o.robe + '" ' + O + '/>' +
      '<path d="M-14,-258 L-20,-20 Q0,-16 20,-20 L14,-258Z" fill="' + o.trim + '"/>' +
      '<path d="M-102,-50 Q0,-30 102,-50 L100,-26 Q0,-6 -100,-26Z" fill="' + o.trim + '" ' + O + '/>' +
      [-70, -35, 0, 35, 70].map(x => '<circle cx="' + x + '" cy="' + (-29 - Math.abs(x) * .11) + '" r="5" fill="' + o.robeDark + '"/>').join('') +
      '<path d="M-74,-230 Q-98,-272 -52,-280 L52,-280 Q98,-272 74,-230 Q0,-196 -74,-230Z" fill="#fff8ee" ' + O + '/>' + spots +
      '<g class="r-head">' +
        '<path d="M-84,-330 C-96,-410 96,-410 84,-330 C88,-300 78,-284 66,-280 L-66,-280 C-78,-284 -88,-300 -84,-330Z" fill="' + o.hair + '" ' + O + '/>' +
        '<circle cx="-74" cy="-326" r="14" fill="' + o.skin + '" ' + O + '/><circle cx="74" cy="-326" r="14" fill="' + o.skin + '" ' + O + '/>' +
        '<ellipse cx="0" cy="-330" rx="72" ry="64" fill="' + o.skin + '" ' + O + '/>' +
        o.beard.split('<path d="M0,-304')[0] +
        '<g class="r-happy"><path d="M-25,-291 Q0,-284 25,-291 Q20,-262 0,-262 Q-20,-262 -25,-291Z" fill="#7a1f2b" ' + O.replace('"5"', '"4"') + '/>' +
          '<path d="M-20,-289 Q0,-283 20,-289 L18,-281 Q0,-276 -18,-281Z" fill="#fff"/><ellipse cx="0" cy="-267" rx="10" ry="4" fill="#ff7a7a"/></g>' +
        '<g class="r-worried"><ellipse cx="0" cy="-276" rx="12" ry="14" fill="#5a1520" ' + O.replace('"5"', '"4"') + '/></g>' +
        '<path class="r-sad" d="M-20,-264 Q0,-288 20,-264" fill="none" stroke="' + (o.hair === '#1f1518' ? '#f3c9b8' : '#7a1f2b') + '" stroke-width="7" stroke-linecap="round"/>' +
        '<path d="M0,-304' + o.beard.split('<path d="M0,-304')[1] +
        '<circle cx="-48" cy="-314" r="11" fill="' + o.cheek + '" opacity=".75"/><circle cx="48" cy="-314" r="11" fill="' + o.cheek + '" opacity=".75"/>' +
        '<g class="r-eyes">' + eye(-27) + eye(27) + '</g>' +
        '<g fill="none" stroke="' + (o.hair === '#f3f5fa' ? '#dfe5f0' : o.hair) + '" stroke-width="9" stroke-linecap="round">' +
          '<g class="r-happy"><path d="M-42,-362 Q-28,-370 -14,-363"/><path d="M42,-362 Q28,-370 14,-363"/></g>' +
          '<g class="r-worried"><path d="M-44,-360 L-16,-370"/><path d="M44,-360 L16,-370"/></g>' +
          '<g class="r-sad"><path d="M-46,-356 L-14,-370"/><path d="M46,-356 L14,-370"/></g>' +
        '</g>' +
        '<path class="r-sad r-tear" d="M-34,-318 C-44,-302 -42,-294 -34,-294 C-26,-294 -24,-302 -34,-318Z" fill="#7fd4ff" stroke="' + INK + '" stroke-width="3"/>' +
        '<ellipse cx="0" cy="-316" rx="12" ry="10" fill="' + o.skin + '" ' + O.replace('"5"', '"4"') + '/>' +
        o.crown +
      '</g>' +
      sleeve(-1) + (staff
        ? hand(-1) + '<g class="r-staff"><path d="M132,-160 L132,-424 C132,-462 184,-462 180,-426" fill="none" stroke="' + INK + '" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/><path d="M132,-160 L132,-424 C132,-462 184,-462 180,-426" fill="none" stroke="#ffc62e" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<path d="M66,-220 Q108,-216 130,-262" fill="none" stroke="' + INK + '" stroke-width="48" stroke-linecap="round"/><path d="M66,-220 Q108,-216 130,-262" fill="none" stroke="' + o.robeDark + '" stroke-width="38" stroke-linecap="round"/>' +
          '<circle cx="132" cy="-280" r="18" fill="' + o.skin + '" ' + O + '/><path d="M122,-286 h18 M122,-276 h18" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/></g>'
        : sleeve(1)) +
      (g ? '<g transform="translate(0,-78)">' + gift(g.box, g.lid, g.ribbon) + '</g>' + hand(-1) + hand(1) : '') +
    '</g>';
  }

  // ---- Camello (mira a la derecha) ----
  function camel(x, y, s, blanket, scarf, delay) {
    const leg = (lx, c) =>
      '<path d="M' + lx + ',-120 L' + lx + ',-14" stroke="' + INK + '" stroke-width="25" stroke-linecap="round"/>' +
      '<path d="M' + lx + ',-120 L' + lx + ',-14" stroke="' + c + '" stroke-width="16" stroke-linecap="round"/>' +
      '<ellipse cx="' + (lx + 3) + '" cy="-7" rx="15" ry="8" fill="#6b4425" ' + O + '/>';
    const neck = 'M70,-140 C112,-104 134,-140 124,-212';
    const F = '#d9a05b', D = '#b97f3f';
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' +
      '<ellipse cx="0" cy="0" rx="120" ry="12" fill="#3f78ad" opacity=".35"/>' +
      leg(-42, D) + leg(66, D) +
      '<g class="r-tail" style="transform-origin:-88px -150px"><path d="M-86,-150 C-116,-136 -112,-108 -108,-92" fill="none" stroke="' + INK + '" stroke-width="12" stroke-linecap="round"/><path d="M-86,-150 C-116,-136 -112,-108 -108,-92" fill="none" stroke="' + F + '" stroke-width="5"/><circle cx="-108" cy="-86" r="9" fill="#6b4425" ' + O + '/></g>' +
      '<g class="r-camel-head" style="transform-origin:80px -130px;animation-delay:' + delay + 's">' +
        '<path d="' + neck + '" fill="none" stroke="' + INK + '" stroke-width="46" stroke-linecap="round"/>' +
        '<path d="' + neck + '" fill="none" stroke="' + F + '" stroke-width="36" stroke-linecap="round"/>' +
        '<path d="M108,-240 L100,-262 L122,-250Z" fill="' + F + '" ' + O + '/>' +
        '<path d="M106,-232 C104,-262 150,-262 158,-242 C184,-242 192,-226 184,-212 C174,-198 140,-198 124,-204 C108,-208 104,-220 106,-232Z" fill="' + F + '" ' + O + '/>' +
        '<path d="M184,-214 C172,-206 160,-206 152,-210" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>' +
        '<circle cx="178" cy="-229" r="3.5" fill="' + INK + '"/>' +
        '<circle cx="138" cy="-236" r="10" fill="#fff" stroke="' + INK + '" stroke-width="4"/><circle cx="141" cy="-233" r="5" fill="' + INK + '"/>' +
        '<path d="M127,-238 Q138,-249 149,-238Z" fill="' + D + '" stroke="' + INK + '" stroke-width="4"/>' +
        '<path d="M108,-184 Q126,-172 146,-186 L144,-164 Q126,-152 108,-164Z" fill="' + scarf + '" ' + O + '/>' +
        '<path d="M112,-166 L104,-124 L122,-128 L128,-162Z" fill="' + scarf + '" ' + O + '/>' +
      '</g>' +
      leg(-66, F) + leg(44, F) +
      '<path d="M-92,-136 C-98,-180 -60,-178 -48,-186 C-36,-228 28,-228 38,-184 C70,-182 96,-164 90,-130 C82,-96 -84,-94 -92,-136Z" fill="' + F + '" ' + O + '/>' +
      '<path d="M-50,-184 C-36,-232 30,-232 40,-182 L48,-124 Q-4,-110 -58,-124Z" fill="' + blanket + '" ' + O + '/>' +
      '<path d="M-55,-142 Q-4,-128 45,-142" fill="none" stroke="#ffd93b" stroke-width="7"/>' +
      '<path d="M-26,-214 Q-4,-196 20,-214 Q14,-236 -4,-234 Q-22,-236 -26,-214Z" fill="#8a4b22" ' + O + '/>' +
    '</g>';
  }

  function pine(x, y, s, c) {
    const tier = (w, t, b) => '<path d="M0,' + t + ' L' + w + ',' + b + ' Q0,' + (b + 14) + ' ' + -w + ',' + b + 'Z" fill="' + c + '"/>' +
      '<path d="M0,' + t + ' L' + w * .5 + ',' + (t + (b - t) * .5) + ' Q' + w * .2 + ',' + (t + (b - t) * .42) + ' 0,' + (t + (b - t) * .56) + ' Q' + -w * .25 + ',' + (t + (b - t) * .4) + ' ' + -w * .5 + ',' + (t + (b - t) * .5) + 'Z" fill="#f4faff"/>';
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')"><rect x="-8" y="-26" width="16" height="30" fill="#4b3328"/>' +
      tier(58, -120, -20) + tier(46, -165, -72) + tier(33, -205, -122) + '</g>';
  }

  function parkingSign(x, y, s) {
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' +
      '<rect x="-5" y="-190" width="10" height="194" fill="#8c98a8" ' + O + '/>' +
      '<rect x="-38" y="-262" width="76" height="76" rx="10" fill="#1f6fe0" ' + O + '/>' +
      '<rect x="-31" y="-255" width="62" height="62" rx="6" fill="none" stroke="#fff" stroke-width="4"/>' +
      '<path d="M-11,-204 L-11,-244 L4,-244 A12,12 0 0 1 4,-220 L-11,-220" fill="none" stroke="#fff" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>' +
      '<rect x="-52" y="-178" width="104" height="46" rx="6" fill="#fff" ' + O + '/>' +
      '<text x="0" y="-159" text-anchor="middle" font-size="18" font-weight="800" fill="' + INK + '">SOLO</text>' +
      '<text x="0" y="-140" text-anchor="middle" font-size="18" font-weight="800" fill="' + INK + '">CAMELLOS</text>' +
      '<path d="M-40,-264 Q-20,-278 0,-270 Q24,-280 40,-264Z" fill="#fff"/></g>';
  }

  // ---- Papá Noel maligno en su trineo (mira a la derecha) ----
  const santaBack =
    '<path d="M-300,-330 C-300,-380 -80,-380 -80,-330 C-80,-250 -300,-250 -300,-330Z" fill="#160a12" ' + O + '/>';
  const santaFront =
    // estela
    '<g fill="none" stroke="#ff2b2b" stroke-linecap="round" opacity=".5"><path d="M-380,-60 L-560,-60" stroke-width="9"/><path d="M-390,-160 L-640,-160" stroke-width="6"/><path d="M-360,-250 L-540,-250" stroke-width="8"/></g>' +
    // saco
    '<path d="M-300,-330 C-384,-210 -350,-70 -190,-66 C-40,-70 -30,-220 -80,-330 Q-190,-270 -300,-330Z" fill="#6a4a35" ' + O + '/>' +
    '<path d="M-306,-334 Q-190,-262 -74,-334 L-72,-306 Q-190,-236 -308,-306Z" fill="#8a6247" ' + O + '/>' +
    '<path d="M-262,-190 l44,-10 l10,44 l-44,10Z" fill="#8c1c2c" ' + O + '/><path d="M-268,-176 l12,-3 M-212,-190 l12,-3 M-254,-140 l12,-3 M-236,-204 l3,12 M-224,-154 l3,12" stroke="#f0d9b0" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M-130,-240 C-116,-200 -118,-150 -134,-110" fill="none" stroke="#3d281b" stroke-width="5" stroke-linecap="round"/>' +
    // sombrero (caída hacia atrás)
    '<path d="M40,-392 C10,-470 -50,-470 -92,-420 C-60,-424 -20,-420 20,-372Z" fill="#7d0d1c" ' + O + '/>' +
    '<circle cx="-96" cy="-414" r="20" fill="#cfd3dc" ' + O + '/>' +
    // cuerpo
    '<path d="M-26,-110 C-52,-230 0,-300 70,-300 C146,-296 172,-220 156,-110Z" fill="#8f1022" ' + O + '/>' +
    '<path d="M-34,-160 Q64,-132 160,-160 L160,-128 Q64,-100 -32,-128Z" fill="#17101a" ' + O + '/>' +
    '<rect x="64" y="-154" width="40" height="38" rx="6" fill="#c99a2e" ' + O + '/>' +
    // brazo trasero agarrando el saco
    '<path d="M0,-240 C-40,-230 -70,-270 -84,-306" fill="none" stroke="' + INK + '" stroke-width="48" stroke-linecap="round"/><path d="M0,-240 C-40,-230 -70,-270 -84,-306" fill="none" stroke="#7d0d1c" stroke-width="38" stroke-linecap="round"/>' +
    '<path d="M-104,-330 C-112,-352 -70,-356 -66,-334 C-60,-306 -98,-300 -104,-330Z" fill="#17101a" ' + O + '/>' +
    // cabeza
    '<path d="M22,-372 C16,-300 40,-268 92,-266 C146,-266 168,-300 160,-372Z" fill="#c9b3a4" ' + O + '/>' +
    // barba puntiaguda
    '<path d="M16,-350 L0,-312 L24,-306 L10,-262 L42,-268 L44,-222 L76,-248 L98,-196 L116,-248 L146,-226 L146,-268 L178,-264 L162,-304 L186,-316 L166,-350 C158,-322 132,-320 96,-318 C60,-320 28,-322 16,-350Z" fill="#c3c8d4" ' + O + '/>' +
    // sonrisa
    '<path d="M44,-300 Q100,-284 160,-312 Q152,-258 104,-256 Q58,-256 44,-300Z" fill="#30060c" ' + O + '/>' +
    '<path d="M50,-297 L62,-280 L72,-293 L86,-276 L98,-291 L112,-276 L124,-294 L138,-283 L150,-307 Q100,-284 50,-297Z" fill="#fff6d8"/>' +
    '<path d="M64,-268 L76,-280 L88,-262 L102,-276 L116,-262 L130,-278 L138,-270 Q104,-246 64,-268Z" fill="#fff6d8"/>' +
    '<path d="M98,-338 C118,-344 136,-330 126,-318 C116,-308 96,-314 94,-326Z" fill="#b08a7c" ' + O + '/>' +
    // ojos rojos
    '<circle cx="62" cy="-350" r="46" fill="url(#rGlow)"/><circle cx="136" cy="-350" r="46" fill="url(#rGlow)"/>' +
    '<path d="M34,-366 L88,-346 Q64,-326 40,-342Z" fill="#ff1f1f" ' + O + '/><path d="M164,-368 L112,-346 Q136,-326 158,-342Z" fill="#ff1f1f" ' + O + '/>' +
    '<circle cx="64" cy="-347" r="5" fill="#fff3a0"/><circle cx="136" cy="-347" r="5" fill="#fff3a0"/>' +
    '<path d="M26,-380 L92,-354" stroke="' + INK + '" stroke-width="20" stroke-linecap="round"/><path d="M172,-382 L108,-354" stroke="' + INK + '" stroke-width="20" stroke-linecap="round"/>' +
    '<path d="M26,-380 L92,-354" stroke="#e7eaf0" stroke-width="11" stroke-linecap="round"/><path d="M172,-382 L108,-354" stroke="#e7eaf0" stroke-width="11" stroke-linecap="round"/>' +
    // gorro
    '<path d="M20,-384 C24,-452 60,-470 96,-466 C140,-462 168,-430 170,-384Z" fill="#8f1022" ' + O + '/>' +
    '<path d="M10,-380 C6,-408 30,-404 96,-404 C160,-404 188,-410 184,-380 C182,-366 150,-374 96,-374 C44,-374 14,-364 10,-380Z" fill="#cfd3dc" ' + O + '/>' +
    // trineo
    '<path d="M-330,-130 L170,-130 C232,-130 240,-190 268,-226 C300,-262 352,-232 336,-192 C326,-170 300,-178 300,-196 C286,-110 250,-44 170,-42 L-270,-42 C-330,-46 -350,-110 -330,-130Z" fill="#2b1120" ' + O + '/>' +
    '<path d="M-326,-126 L172,-126 C230,-128 244,-184 270,-220" fill="none" stroke="#c01f36" stroke-width="10" stroke-linecap="round"/>' +
    '<path d="M-250,-84 l22,-16 l22,16 l-22,16Z M-110,-84 l22,-16 l22,16 l-22,16Z M30,-84 l22,-16 l22,16 l-22,16Z M160,-84 l22,-16 l22,16 l-22,16Z" fill="#c01f36"/>' +
    '<path d="M-220,-42 L-236,-6 M-40,-42 L-40,-6 M140,-42 L156,-6" stroke="' + INK + '" stroke-width="13" stroke-linecap="round"/>' +
    '<path d="M-330,-4 L250,-4 C310,-4 336,-40 316,-72" fill="none" stroke="' + INK + '" stroke-width="20" stroke-linecap="round"/><path d="M-330,-4 L250,-4 C310,-4 336,-40 316,-72" fill="none" stroke="#9aa3b5" stroke-width="10" stroke-linecap="round"/>' +
    // brazo delantero con garra
    '<path d="M126,-232 C170,-190 206,-214 236,-262" fill="none" stroke="' + INK + '" stroke-width="50" stroke-linecap="round"/><path d="M126,-232 C170,-190 206,-214 236,-262" fill="none" stroke="#a5142a" stroke-width="40" stroke-linecap="round"/>' +
    '<path d="M212,-268 L262,-246" stroke="' + INK + '" stroke-width="30" stroke-linecap="round"/><path d="M212,-268 L262,-246" stroke="#cfd3dc" stroke-width="20" stroke-linecap="round"/>' +
    '<path d="M224,-280 C216,-310 222,-330 232,-346 C240,-336 238,-324 242,-312 C250,-330 262,-344 278,-350 C280,-336 270,-322 268,-308 C282,-320 298,-324 312,-322 C308,-308 294,-300 284,-292 C296,-292 306,-288 314,-280 C298,-270 280,-256 262,-256Z" fill="#17101a" ' + O + '/>';

  // ---- Regalo grande ----
  function bigGift(g) {
    return '<svg viewBox="-90 -170 180 190">' +
      '<defs><radialGradient id="rInside" cx=".5" cy=".6" r=".7"><stop offset="0" stop-color="#fffbe0"/><stop offset=".55" stop-color="#ffd84a"/><stop offset="1" stop-color="#d98a12"/></radialGradient></defs>' +
      '<g class="b-inner"><path d="M-48,-66 L-38,-82 L38,-82 L48,-66Z" fill="#3b1c10" ' + O + '/>' +
      '<path class="b-light" d="M-44,-66 L-36,-79 L36,-79 L44,-66Z" fill="url(#rInside)" opacity="0"/></g>' +
      '<g class="b-box"><rect x="-48" y="-66" width="96" height="66" rx="4" fill="' + g.box + '" ' + O + '/>' +
      '<rect x="-10" y="-64" width="20" height="62" fill="' + g.ribbon + '"/><rect x="-46" y="-64" width="92" height="8" fill="#000" opacity=".14"/></g>' +
      '<g class="b-lid"><path d="M0,-88 C-12,-124 -52,-118 -42,-96 C-36,-86 -14,-85 0,-88Z" fill="' + g.ribbon + '" ' + O + '/><path d="M0,-88 C12,-124 52,-118 42,-96 C36,-86 14,-85 0,-88Z" fill="' + g.ribbon + '" ' + O + '/>' +
      '<rect x="-55" y="-88" width="110" height="26" rx="5" fill="' + g.lid + '" ' + O + '/><rect x="-11" y="-86" width="22" height="22" fill="' + g.ribbon + '"/><circle cx="0" cy="-90" r="10" fill="' + g.ribbon + '" ' + O + '/></g>' +
    '</svg>';
  }

  // ====================================================================
  //  MONTAJE
  // ====================================================================
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp01 = v => Math.max(0, Math.min(1, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeInOut = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const vibrate = p => { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} };

  const root = document.createElement('main');
  root.id = 'reyes';
  root.innerHTML =
    '<div class="r-sky"></div>' +
    '<svg class="r-layer r-mount" style="z-index:1" aria-hidden="true"></svg>' +
    '<svg class="r-layer r-hill" style="z-index:2" aria-hidden="true"></svg>' +
    '<svg class="r-layer r-ground" style="z-index:3" aria-hidden="true"></svg>' +
    '<div class="r-dark" style="z-index:4"></div>' +
    '<svg class="r-layer r-santa-back" style="z-index:5" viewBox="-700 -520 1100 560" aria-hidden="true" hidden>' + santaBack + '</svg>' +
    '<svg class="r-layer r-santa-front" style="z-index:12" viewBox="-700 -520 1100 560" aria-hidden="true" hidden>' +
      '<defs><radialGradient id="rGlow"><stop offset="0" stop-color="#ff2020" stop-opacity=".95"/><stop offset="1" stop-color="#ff0000" stop-opacity="0"/></radialGradient></defs>' + santaFront + '</svg>' +
    '<canvas class="r-snow" aria-hidden="true"></canvas>' +
    '<p class="r-text" aria-live="polite"></p>' +
    '<p class="r-prompt" aria-live="polite" hidden></p>';
  document.body.appendChild(root);

  const q = s => root.querySelector(s);
  const mount = q('.r-mount'), hill = q('.r-hill'), ground = q('.r-ground'), dark = q('.r-dark');
  const sBack = q('.r-santa-back'), sFront = q('.r-santa-front');
  const textEl = q('.r-text'), promptEl = q('.r-prompt'), snow = q('.r-snow');
  hill.removeAttribute('viewBox');

  const NS = 'http://www.w3.org/2000/svg';
  const KING_POS = [{ x: -200, y: 0, s: 1 }, { x: 0, y: -34, s: .97 }, { x: 200, y: 0, s: 1 }];
  const actors = KINGS.map((o, i) => {
    const el = document.createElementNS(NS, 'svg');
    el.setAttribute('class', 'r-layer r-king k' + i);
    el.setAttribute('viewBox', '-150 -540 300 560');
    el.setAttribute('aria-hidden', 'true');
    el.style.transformOrigin = '50% 50%';
    el.style.zIndex = i === 1 ? 6 : 7;   // el del centro, un paso por detrás
    el.innerHTML = king(o, GIFTS[i]);
    root.appendChild(el);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'r-pick';
    btn.hidden = true;
    btn.setAttribute('aria-label', 'Regalo de ' + o.name);
    btn.addEventListener('click', () => choose(i));
    root.appendChild(btn);
    return { el, btn, grab: 0, grabbed: false, gone: false };
  });

  // ====================================================================
  //  GEOMETRÍA
  // ====================================================================
  // Escala inicial de cada plano: cuanto más lejos, menos cambia con el zoom
  const Z0 = { mount: .86, hill: .74, ground: .5 };
  const SANTA_S = 1.1;
  const V = { w: 0, h: 0, k: 1, sx: 0, fy: 0, half: 0 };
  const cam = { z: 0, shake: 0 };
  const santa = { on: false, x: 0, y: 0 };

  function ridge(half, baseY, amp, step, seed) {
    let d = 'M' + -half + ',' + baseY, caps = '', i = 0;
    for (let x = -half; x < half; x += step, i++) {
      const r = Math.abs(Math.sin(seed + i * 2.37));
      const top = baseY - amp * (.45 + .55 * r), mx = x + step * (.42 + .16 * r);
      d += ' L' + mx + ',' + top + ' L' + (x + step) + ',' + (baseY - amp * .12);
      const w = step * .15, c = (baseY - top) * .32;
      caps += '<path d="M' + mx + ',' + top + ' L' + (mx + w) + ',' + (top + c) + ' L' + (mx + w * .4) + ',' + (top + c * .8) + ' L' + mx + ',' + (top + c * 1.15) + ' L' + (mx - w * .5) + ',' + (top + c * .8) + ' L' + (mx - w) + ',' + (top + c) + 'Z"/>';
    }
    return { d: d + ' L' + (half + step) + ',' + baseY + ' L' + (half + step) + ',2000 L' + -half + ',2000Z', caps };
  }

  function setLayer(el, half, top, bottom) {
    const W = half * 2, H = bottom - top;
    el.setAttribute('viewBox', -half + ' ' + top + ' ' + W + ' ' + H);
    el.setAttribute('width', W * V.k);
    el.setAttribute('height', H * V.k);
    el.style.overflow = 'hidden';
    el._half = half;
    el._top = top;
  }

  function layout() {
    V.w = root.clientWidth;
    V.h = root.clientHeight;
    const wide = V.w > V.h;
    V.k = Math.min(V.w / 706, V.h * (wide ? .62 : .6) / 510);
    V.sx = V.w / 2;
    V.fy = V.h * (wide ? .81 : .78);
    V.half = V.w / 2 / V.k;
    const below = (V.h - V.fy) / V.k;
    const reach = z => V.half / z + 50;

    // Montañas
    const hillY = wide ? -190 : -396;
    let half = reach(Z0.mount);
    const a = ridge(half, hillY - 40, wide ? 230 : 210, 230, 1.3), b = ridge(half, hillY - 6, 130, 170, 4.1);
    setLayer(mount, half, hillY - 300, 0);
    mount.innerHTML = '<path d="' + a.d + '" fill="#5f8fc0"/><g fill="#dcecf7">' + a.caps + '</g>' +
      '<path d="' + b.d + '" fill="#83b0d6"/><g fill="#f1f8fd">' + b.caps + '</g>';

    // Colina con los camellos aparcados
    half = reach(Z0.hill);
    setLayer(hill, half, hillY - 330, 60);
    const spots = wide
      ? { camels: [[-560, 34, .95], [-345, 26, .9], [400, 30, .95]], sign: [620, 36, .95], pines: [[-760, 10, 1.2], [-690, 0, .9], [745, 6, 1.1], [840, 14, 1.35], [-900, 16, 1.3], [270, 0, .7], [-190, 0, .75]] }
      : { camels: [[-118, 34, .72], [66, 28, .72], [246, 34, .72]], sign: [-268, 0, .72], pines: [[-318, 4, .85], [-396, 14, 1.1], [352, 6, .95], [430, 16, 1.2], [-30, -4, .5], [158, -4, .55]] };
    const bays = spots.camels.map(c => [c[0] - 105 * c[2], c[0] + 118 * c[2]]).flat()
      .map(x => '<path d="M' + x + ',' + (hillY + 20) + ' l-16,42" stroke="#ffd93b" stroke-width="7" stroke-linecap="round" opacity=".85"/>').join('');
    hill.innerHTML =
      '<defs><linearGradient id="rHill" gradientUnits="userSpaceOnUse" x1="0" y1="' + (hillY - 10) + '" x2="0" y2="' + (hillY + 260) + '"><stop offset="0" stop-color="#eef7fd"/><stop offset="1" stop-color="#a9cde7"/></linearGradient></defs>' +
      spots.pines.map(p => pine(p[0], hillY + p[1], p[2], '#1f5a63')).join('') +
      '<path d="M' + -half + ',' + (hillY + 14) + ' Q' + -half / 2 + ',' + (hillY - 22) + ' 0,' + hillY + ' T' + half + ',' + (hillY + 10) + ' L' + half + ',400 L' + -half + ',400Z" fill="url(#rHill)"/>' +
      bays + parkingSign(spots.sign[0], hillY + spots.sign[1], spots.sign[2]) +
      spots.camels.map((c, i) => camel(c[0], hillY + c[1], c[2], ['#c22b46', '#2f62cf', '#1f8a5b'][i], ['#ffb02e', '#e8465a', '#7c4fd0'][i], -i * 1.1)).join('');

    // Suelo cercano
    half = reach(Z0.ground);
    const bottom = below / Z0.ground + 60;
    setLayer(ground, half, -130, bottom);
    ground.innerHTML =
      '<defs><linearGradient id="rGround" gradientUnits="userSpaceOnUse" x1="0" y1="-90" x2="0" y2="' + bottom + '"><stop offset="0" stop-color="#f7fcff"/><stop offset=".35" stop-color="#bfdcf0"/><stop offset="1" stop-color="#4d86ba"/></linearGradient></defs>' +
      '<path d="M' + -half + ',-70 C' + -half * .6 + ',-112 ' + -half * .3 + ',-40 0,-66 S' + half * .6 + ',-104 ' + half + ',-62 L' + half + ',' + (bottom + 10) + ' L' + -half + ',' + (bottom + 10) + 'Z" fill="url(#rGround)"/>' +
      KING_POS.map((p, i) => actors[i].grabbed ? '' : '<ellipse class="r-shadow' + i + '" cx="' + p.x + '" cy="' + (p.y + 2) + '" rx="150" ry="17" fill="#2f659c" opacity=".38"/>').join('') +
      [[-420, 60], [-360, 96], [-470, 118], [430, 44], [380, 88], [480, 110]].map(p => '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="16" ry="7" fill="#6fa5cf" opacity=".6"/>').join('');

    // Reyes y botones de los regalos
    actors.forEach((ac, i) => {
      const p = KING_POS[i];
      ac.w = 300 * V.k * p.s;
      ac.h = 560 * V.k * p.s;
      ac.el.setAttribute('width', ac.w);
      ac.el.setAttribute('height', ac.h);
      const bw = Math.max(60, 170 * V.k), bh = Math.max(60, 180 * V.k);
      Object.assign(ac.btn.style, {
        width: bw + 'px', height: bh + 'px',
        left: (V.sx + p.x * V.k - bw / 2) + 'px',
        top: (V.fy + (p.y - 128 * p.s) * V.k - bh / 2) + 'px',
      });
    });
    [sBack, sFront].forEach(el => {
      el.setAttribute('width', 1100 * V.k * SANTA_S);
      el.setAttribute('height', 560 * V.k * SANTA_S);
    });
    promptEl.style.top = (V.fy + Math.max(14, 34 * V.k)) + 'px';

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    snow.width = V.w * dpr;
    snow.height = V.h * dpr;
    snow.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function buildSky() {
    let html = '';
    for (let i = 0; i < 46; i++) {
      const s = rand(1.5, 3.6).toFixed(1);
      html += '<i style="left:' + rand(0, 100).toFixed(1) + '%;top:' + rand(0, 46).toFixed(1) + '%;width:' + s + 'px;height:' + s + 'px;animation-delay:-' + rand(0, 3).toFixed(1) + 's"></i>';
    }
    html += '<svg class="r-star" style="left:82%;top:' + (window.innerWidth > window.innerHeight ? 22 : 31) + '%" viewBox="-50 -50 100 100"><circle r="34" fill="#ffe9a0" opacity=".25"/>' +
      '<path d="M0,-46 L7,-9 L30,-30 L9,-7 L46,0 L9,7 L30,30 L7,9 L0,46 L-7,9 L-30,30 L-9,7 L-46,0 L-9,-7 L-30,-30 L-7,-9Z" fill="#fff3c0"/></svg>';
    q('.r-sky').innerHTML = html;
  }

  // ====================================================================
  //  BUCLE DE DIBUJO
  // ====================================================================
  function place(el, scale, ox, oy) {
    const x = V.sx + ox - el._half * V.k * scale, y = V.fy + oy + el._top * V.k * scale;
    el.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0) scale(' + scale.toFixed(4) + ')';
  }
  const sackSlots = [-248, -190, -132];

  function render(now) {
    const jx = cam.shake ? rand(-cam.shake, cam.shake) : 0, jy = cam.shake ? rand(-cam.shake, cam.shake) : 0;
    const g = lerp(Z0.ground, 1, cam.z);
    place(mount, lerp(Z0.mount, 1, cam.z), jx * .3, jy * .3);
    place(hill, lerp(Z0.hill, 1, cam.z), jx * .6, jy * .6);
    place(ground, g, jx, jy);

    const sy = -26 + Math.sin(now / 90) * 7 + santa.y;
    if (santa.on) {
      const u = V.k * SANTA_S;
      const t = 'translate3d(' + (V.sx + santa.x * V.k - 700 * u + jx) + 'px,' + (V.fy + sy * V.k - 520 * u + jy) + 'px,0)';
      sBack.style.transform = t;
      sFront.style.transform = t;
    }

    actors.forEach((ac, i) => {
      if (ac.gone) return;
      const p = KING_POS[i];
      let x = p.x * g, y = (p.y - 260 * p.s) * g, s = g, rot = 0;
      if (ac.grab > 0) {
        const t = easeInOut(ac.grab);
        x = lerp(x, santa.x + sackSlots[i] * SANTA_S, t);
        y = lerp(y, sy + (i === 1 ? -372 : -356) * SANTA_S, t) - Math.sin(t * Math.PI) * 170;
        s = lerp(1, .44, t);
        rot = t < 1 ? t * 360 : Math.sin(now / 70 + i) * 9;
      }
      ac.el.style.transform = 'translate3d(' + (V.sx + x * V.k - ac.w / 2 + jx).toFixed(2) + 'px,' + (V.fy + y * V.k - ac.h / 2 + jy).toFixed(2) + 'px,0) rotate(' + rot.toFixed(1) + 'deg) scale(' + s.toFixed(4) + ')';
    });
  }

  const flakes = Array.from({ length: 80 }, () => ({ x: Math.random(), y: Math.random(), r: rand(1.2, 3.8), v: rand(.04, .1), p: rand(0, 6) }));
  let wind = 0, windTarget = 0;
  const setWind = v => { windTarget = v; audio.wind(v); };
  function drawSnow(now, dt) {
    const c = snow.getContext('2d');
    c.clearRect(0, 0, V.w, V.h);
    c.fillStyle = 'rgba(255,255,255,.88)';
    c.beginPath();
    wind += (windTarget - wind) * Math.min(1, dt * 2);
    for (const f of flakes) {
      f.y += f.v * dt * (1 + wind);
      f.x += (Math.sin(now / 1400 + f.p) * .012 + wind * .5) * dt;
      if (f.y > 1.02) { f.y = -.02; f.x = Math.random(); }
      if (f.x > 1.02) f.x -= 1.04;
      if (f.x < -.02) f.x += 1.04;
      c.moveTo(f.x * V.w + f.r, f.y * V.h);
      c.arc(f.x * V.w, f.y * V.h, f.r, 0, 7);
    }
    c.fill();
  }

  const tweens = new Set();
  // Anima un valor de 0 a 1 dentro del bucle principal
  const tween = (ms, fn) => new Promise(res => tweens.add({ t: 0, ms, fn, res }));

  let last = 0;
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000 || 0);
    last = now;
    for (const tw of tweens) {
      tw.t += dt * 1000;
      const p = clamp01(tw.t / tw.ms);
      tw.fn(p);
      if (p >= 1) { tweens.delete(tw); tw.res(); }
    }
    render(now);
    drawSnow(now, dt);
    requestAnimationFrame(frame);
  }

  const play = (el, frames, opts) => el.animate(frames, Object.assign({ fill: 'forwards', easing: 'ease-out' }, opts)).finished;

  // ====================================================================
  //  HISTORIA
  // ====================================================================
  let phase = 'intro';   // intro -> choosing -> opening -> stolen -> end

  async function tellIntro() {
    const spans = TEXT_PARTS.map(part => part.split(' ').map(word => {
      const s = document.createElement('span');
      s.textContent = word;
      textEl.append(s, ' ');
      return s;
    }));
    await wait(1100);
    for (const part of spans) {
      for (const s of part) {
        s.classList.add('on');
        audio.word();
        await wait(/[.,:]$/.test(s.textContent) ? WORD_MS + 230 : WORD_MS);
      }
      await wait(650);
    }
  }

  function showPrompt(text) {
    promptEl.textContent = text;
    promptEl.hidden = false;
    audio.good();
    promptEl.getAnimations().forEach(an => an.cancel());
    promptEl.animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 500, easing: 'cubic-bezier(.2,1.6,.4,1)' });
    promptEl.animate([{ scale: 1 }, { scale: 1.05 }, { scale: 1 }], { duration: 1500, delay: 600, iterations: Infinity, easing: 'ease-in-out' });
  }

  async function start() {
    const s = document.createElement('section'), b = document.createElement('button'), p = document.createElement('p');
    s.className = 'r-screen r-start';
    b.className = 'r-btn blink';
    b.type = 'button';
    b.textContent = TEXT_START[0];
    p.textContent = TEXT_START[1];
    s.append(b, p);
    root.appendChild(s);
    play(s, [{ opacity: 0 }, { opacity: 1 }], { duration: 500 });
    await new Promise(res => b.addEventListener('click', res, { once: true }));
    audio.click();
    s.style.pointerEvents = 'none';
    play(s, [{ opacity: 1 }, { opacity: 0 }], { duration: 500 }).then(() => s.remove());
    await intro();
  }

  async function intro() {
    audio.music('intro', .3);
    await Promise.all([tween(ZOOM_MS, p => { cam.z = easeInOut(p); }), tellIntro()]);
    phase = 'choosing';
    showPrompt(TEXT_CHOOSE);
    actors.forEach(ac => { ac.el.classList.add('choosing'); ac.btn.hidden = false; });
  }

  function sparkle(host, n, colors) {
    for (let i = 0; i < n; i++) {
      const b = document.createElement('div');
      b.className = 'r-bit';
      const s = rand(6, 14);
      Object.assign(b.style, { width: s + 'px', height: s * rand(.6, 1.5) + 'px', background: colors[i % colors.length] });
      host.appendChild(b);
      const a = rand(-Math.PI * .95, -Math.PI * .05), d = rand(.2, .55) * Math.max(V.w, V.h);
      const x = Math.cos(a) * d * .7, y = Math.sin(a) * d;
      b.animate([
        { transform: 'translate(0,0) rotate(0)', opacity: 1 },
        { transform: 'translate(' + x + 'px,' + y + 'px) rotate(' + rand(-400, 400) + 'deg)', opacity: 1, offset: .6 },
        { transform: 'translate(' + x * 1.15 + 'px,' + (y + V.h * .4) + 'px) rotate(' + rand(400, 900) + 'deg)', opacity: 0 },
      ], { duration: rand(1300, 2100), easing: 'cubic-bezier(.15,.7,.4,1)' }).onfinish = () => b.remove();
    }
  }

  async function choose(i) {
    if (phase !== 'choosing') return;
    phase = 'opening';
    vibrate(40);
    audio.click();
    promptEl.hidden = true;
    textEl.style.opacity = 0;
    actors.forEach(ac => { ac.btn.hidden = true; ac.el.classList.remove('choosing'); });

    const p = KING_POS[i];
    actors[i].el.classList.add('taken');
    const { box, veil, rays, white, svg, light, unit } = await openGift(GIFTS[i], p.x * V.k, V.fy + (p.y - 78 * p.s) * V.k, V.k * p.s);

    // La cámara se asoma al interior...
    const peekY = 66 * unit * .5;
    const zoomIn = svg.animate([
      { transform: 'translate(0,0) scale(1)' },
      { transform: 'translate(0,' + peekY * 2 + 'px) scale(1.9)' },
    ], { duration: 1700, fill: 'forwards', easing: 'ease-in' });
    white.animate([{ opacity: 0 }, { opacity: .55 }], { duration: 1700, fill: 'forwards', easing: 'ease-in' });
    audio.rise(1.5);
    await wait(1450);

    // ...pero la luz falla justo antes de ver nada
    const flicker = [1, .2, .9, 0, .6, 0].map(o => ({ opacity: o }));
    white.getAnimations().forEach(a => a.cancel());
    zoomIn.pause();
    cam.shake = 5;
    vibrate([60, 40, 60, 40, 200]);
    audio.music(null);
    audio.buzz();
    audio.shock();
    rays.getAnimations().forEach(a => a.pause());
    play(light, flicker, { duration: 700, easing: 'steps(6)' });
    play(rays, flicker, { duration: 700, easing: 'steps(6)' });
    const what = document.createElement('p');
    what.className = 'r-what';
    what.setAttribute('role', 'status');
    what.innerHTML = '<b></b><span></span>';
    what.firstChild.textContent = TEXT_WHAT[0];
    what.lastChild.textContent = TEXT_WHAT[1];
    root.appendChild(what);
    play(what, [{ transform: 'scale(.2) rotate(-8deg)', opacity: 0 }, { transform: 'scale(1.12) rotate(2deg)', opacity: 1, offset: .6 }, { transform: 'scale(1) rotate(-2deg)', opacity: 1 }], { duration: 450 });
    await wait(1100);
    audio.whistle(.6);
    audio.rumble(1.6);
    play(svg, [{}, { transform: 'translate(0,' + V.h + 'px) scale(1.5) rotate(30deg)' }], { duration: 650, easing: 'ease-in' });
    play(veil, [{ opacity: 1 }, { opacity: 0 }], { duration: 700 });
    actors.forEach(ac => ac.el.classList.add('scared'));
    play(dark, [0, .85, .35, .95, .6, .9].map(o => ({ opacity: o })), { duration: 900, easing: 'linear' });
    cam.shake = 2;
    setWind(5);
    await wait(1100);
    box.remove();
    play(what, [{ opacity: 1 }, { opacity: 0, transform: 'scale(.8)' }], { duration: 300 }).then(() => what.remove());
    await steal();
  }

  // El regalo vuela al centro desde (x, y), tiembla y se abre. x va desde el centro de la
  // pantalla, y es la base del regalo y s los píxeles por unidad de dibujo que mide al salir
  async function openGift(g, x, y, s) {
    const box = document.createElement('div');
    box.className = 'r-open';
    box.innerHTML = '<div class="r-veil"></div><div class="r-rays"></div><div class="r-big">' + bigGift(g) + '</div><div class="r-white"></div>';
    root.appendChild(box);
    const veil = box.querySelector('.r-veil'), rays = box.querySelector('.r-rays'), white = box.querySelector('.r-white');
    const big = box.querySelector('.r-big'), svg = big.firstElementChild;
    const size = Math.min(V.w * .78, V.h * .5, 440);
    // El origen (0,0) de .r-big es el centro de la caja del regalo
    const unit = size / 180;
    Object.assign(svg.style, { width: size + 'px', height: size * 190 / 180 + 'px', left: -size / 2 + 'px', top: -(170 - 45) * unit + 'px', transformOrigin: '50% ' + (170 - 45) * unit + 'px' });
    const bigY = V.h * .56;
    const fromX = x, fromY = y - 45 * s - bigY, fromS = s / unit;
    play(veil, [{ opacity: 0 }, { opacity: 1 }], { duration: 700 });
    audio.whoosh(.95);
    await play(svg, [
      { transform: 'translate(' + fromX + 'px,' + fromY + 'px) scale(' + fromS + ')' },
      { transform: 'translate(' + fromX * .4 + 'px,' + (fromY * .5 - V.h * .1) + 'px) scale(' + lerp(fromS, 1, .7) + ') rotate(-10deg)', offset: .55 },
      { transform: 'translate(0,0) scale(1)' },
    ], { duration: 950, easing: 'cubic-bezier(.3,.7,.3,1)' });

    // Tiembla... y se abre
    await wait(150);
    vibrate([30, 60, 30, 60, 60]);
    audio.rattle();
    await play(svg, [0, -5, 5, -7, 7, -9, 9, -9, 9, 0].map((r, n) => ({ transform: 'translateY(' + (n % 2 ? -6 : 0) + 'px) rotate(' + r + 'deg) scale(' + (1 + n * .008) + ')' })), { duration: 1000, easing: 'linear' });
    audio.open();
    const lid = svg.querySelector('.b-lid'), light = svg.querySelector('.b-light');
    lid.style.transformOrigin = '0px -75px';
    play(lid, [
      { transform: 'translate(0,0) rotate(0)', opacity: 1 },
      { transform: 'translate(26px,-90px) rotate(50deg)', opacity: 1, offset: .5 },
      { transform: 'translate(110px,-40px) rotate(200deg)', opacity: 0 },
    ], { duration: 1100, easing: 'cubic-bezier(.1,.8,.5,1)' });
    play(light, [{ opacity: 0 }, { opacity: 1 }], { duration: 250 });
    play(rays, [{ opacity: 0, transform: 'rotate(0)' }, { opacity: 1, offset: .15 }, { opacity: 1, transform: 'rotate(50deg)' }], { duration: 4200, easing: 'linear' });
    sparkle(big, 46, [g.box, g.lid, g.ribbon, '#fff', '#ffd93b']);
    vibrate(80);
    await wait(900);
    return { box, veil, rays, white, svg, light, unit };
  }

  // Papá Noel maligno pasa de izquierda a derecha y mete a los reyes en el saco
  async function steal() {
    phase = 'stolen';
    const start = -V.half - 480, peek = -V.half - 60, exit = V.half + 780;
    santa.x = start;
    santa.on = true;
    sBack.removeAttribute('hidden');
    sFront.removeAttribute('hidden');
    audio.music('trineo');
    audio.sleigh(4.3);
    await tween(850, p => { santa.x = lerp(start, peek, easeOut(p)); });
    audio.laugh();
    const laugh = document.createElement('p');
    laugh.className = 'r-laugh';
    laugh.textContent = TEXT_LAUGH;
    root.appendChild(laugh);
    play(laugh, [{ transform: 'scale(.3) rotate(-10deg)', opacity: 0 }, { transform: 'scale(1) rotate(-4deg)', opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.2,1.7,.4,1)' });
    laugh.animate([{ translate: '-3px 2px' }, { translate: '3px -2px' }], { duration: 90, iterations: Infinity, direction: 'alternate' });
    await wait(900);

    vibrate([120, 60, 120, 60, 120, 60, 300]);
    audio.rumble(2.4);
    cam.shake = 5;
    const ms = 2300 + (V.half - 353) * 1.6;
    await tween(ms, p => {
      santa.x = lerp(peek, exit, .55 * p + .45 * p * p);
      actors.forEach((ac, i) => {
        if (!ac.grabbed && santa.x - 190 * SANTA_S >= KING_POS[i].x - 130) {
          ac.grabbed = true;
          audio.grab();
          ac.el.style.zIndex = 8;
          const shadow = ground.querySelector('.r-shadow' + i);
          if (shadow) shadow.remove();
          tween(420, t => { ac.grab = t; });
        }
      });
    });
    actors.forEach(ac => { ac.gone = true; ac.el.style.display = 'none'; });
    santa.on = false;
    sBack.style.display = sFront.style.display = 'none';
    cam.shake = 0;
    setWind(.6);
    audio.music('malo', .6);
    play(laugh, [{ opacity: 1 }, { opacity: 0 }], { duration: 400 }).then(() => laugh.remove());
    await play(dark, [{ opacity: .9 }, { opacity: .66 }], { duration: 1400 });
    phase = 'end';
    if (R.next) R.next(); else R.pending = true;   // la historia sigue en niveles.js
  }

  // ====================================================================
  //  ARRANQUE
  // ====================================================================
  // Lo que niveles.js necesita de aquí
  const R = window.REYES = {
    INK, O, GIFTS, KINGS, king, gift, pine, root, V, cam, santa, actors, dark, sBack, sFront, promptEl,
    wait, rand, lerp, easeInOut, easeOut, vibrate, tween, play, sparkle, showPrompt, openGift, layout,
    setWind, audio,
    onLayout: [],   // funciones a repetir cuando cambia el tamaño de la pantalla
    pending: false, next: null,
  };
  // ?reyes&desde=mapa empieza en ese punto (ver niveles.js); sirve para probar sin repetirlo todo
  const skipIntro = new URLSearchParams(location.search).has('desde');

  const font = document.createElement('link');
  font.rel = 'stylesheet';
  font.href = 'https://fonts.googleapis.com/css2?family=Baloo+2:wght@800&display=swap';
  document.head.appendChild(font);

  buildSky();
  layout();
  render(0);
  window.addEventListener('resize', () => { layout(); R.onLayout.forEach(fn => fn()); });
  requestAnimationFrame(t => { last = t; frame(t); });
  // Espera a la letra, pero nunca más de 1,2 s
  const fontReady = new Promise(r => { font.onload = r; font.onerror = r; })
    .then(() => document.fonts.load('800 20px "Baloo 2"')).catch(() => {});
  if (!skipIntro) Promise.race([fontReady, wait(1200)]).then(start);
})();
