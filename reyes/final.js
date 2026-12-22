/* Desenlace del juego de Reyes: bastonazos, último regalo y cierre. Usa REYES.ui (niveles.js). */
(() => {
  'use strict';
  const R = window.REYES;
  if (!R) return;
  const { INK, O, GIFTS, KINGS, king, pine, root, V, actors, dark, promptEl,
    wait, rand, lerp, easeInOut, easeOut, vibrate, tween, play, sparkle, audio } = R;

  const T = {
    ouch: ['¡ZAS!', '¡PUM!', '¡TOMA!', '¡PLAF!'],
    flee: '¡AAAAAH!',
    thanks: 'Claudia, gracias por rescatarnos del loco americano, te falta un último regalo, ábrelo',
    note: 'Se te da bien sujetar velas, sujeta esta',
    victory: '¡Has salvado a los Reyes Magos!',
    bye: 'Feliz Día de Reyes, Claudia',
    end: 'FIN',
  };

  // ---- Papá Noel de cuerpo entero, para salir corriendo (pies en y = 0) ----
  const leg = x => '<g class="s-leg" style="transform-origin:' + x + 'px -46px"><path d="M' + x + ',-46 L' + x + ',-14" stroke="' + INK + '" stroke-width="36" stroke-linecap="round"/><path d="M' + x + ',-46 L' + x + ',-16" stroke="#8f1022" stroke-width="26" stroke-linecap="round"/>' +
    '<path d="M' + (x - 17) + ',-22 h30 q18,2 16,22 h-46Z" fill="#17101a" ' + O + '/></g>';
  const arm = s => '<g class="s-arm" style="transform-origin:' + 50 * s + 'px -104px"><path d="M' + 50 * s + ',-104 Q' + 96 * s + ',-104 ' + 104 * s + ',-150" fill="none" stroke="' + INK + '" stroke-width="38" stroke-linecap="round"/><path d="M' + 50 * s + ',-104 Q' + 96 * s + ',-104 ' + 104 * s + ',-150" fill="none" stroke="#a5142a" stroke-width="28" stroke-linecap="round"/>' +
    '<circle cx="' + 105 * s + '" cy="-164" r="18" fill="#17101a" ' + O + '/><path d="M' + 90 * s + ',-144 L' + 119 * s + ',-146" stroke="#cfd3dc" stroke-width="12" stroke-linecap="round"/></g>';
  const runner = () =>
    '<g class="s-body">' + leg(-27) + leg(27) +
      '<path d="M-64,-38 C-80,-116 -44,-138 0,-138 C44,-138 80,-116 64,-38 Q0,-22 -64,-38Z" fill="#8f1022" ' + O + '/>' +
      '<path d="M-68,-66 Q0,-48 68,-66 L66,-46 Q0,-28 -66,-46Z" fill="#17101a" ' + O + '/><rect x="-14" y="-61" width="28" height="24" rx="4" fill="#c99a2e" ' + O + '/>' +
      arm(-1) + arm(1) +
      '<g transform="translate(0,-196) scale(.5)"><g class="s-evil">' + R.ui.santaHead(false) + '</g><g class="s-panic">' + R.ui.santaHead(true) + '</g></g>' +
    '</g>';
  const defs = '<defs><radialGradient id="rGlow2"><stop offset="0" stop-color="#ff2020" stop-opacity=".95"/><stop offset="1" stop-color="#ff0000" stop-opacity="0"/></radialGradient></defs>';

  // Un svg a pantalla completa con las mismas unidades que el escenario: x = 0 en el centro, y = 0 en el suelo
  function stage(cls) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    el.setAttribute('class', cls);
    el.setAttribute('aria-hidden', 'true');
    const fit = () => el.setAttribute('viewBox', [-V.half, -V.fy / V.k, V.w / V.k, V.h / V.k].join(' '));
    fit();
    R.onLayout.push(fit);
    return { el, off: () => R.onLayout.splice(R.onLayout.indexOf(fit), 1) };
  }
  const put = (el, x, y, s, flip) => el.setAttribute('transform', 'translate(' + x + ',' + y + ') scale(' + (flip ? -s : s) + ',' + s + ')');

  // ====================================================================
  //  1. LOS REYES A BASTONAZOS
  // ====================================================================
  R.finale = async function (previous) {
    const { make, open, speech, say, giftButton, openNote, lair, reno } = R.ui;
    const s = make('section', 'r-screen r-show');
    const st = stage('r-stage');
    st.el.innerHTML = defs +
      '<g class="far"><g transform="translate(0,-64) scale(3.1)">' + lair + '</g>' +
        pine(-330, -58, 1.3, '#1f5a63') + pine(338, -54, 1.45, '#1f5a63') + pine(-470, -50, 1.6, '#1f5a63') + pine(480, -52, 1.5, '#1f5a63') + pine(-690, -56, 1.3, '#1f5a63') + pine(700, -52, 1.6, '#1f5a63') + '</g>' +
      '<path d="M-2000,-60 Q-900,-92 0,-72 T2000,-64 V1500 H-2000Z" fill="#dcebf7"/><path d="M-2000,40 Q-700,0 200,34 T2000,30 V1500 H-2000Z" fill="#c3dcef"/>' +
      [1, 0, 2].map(i => '<g class="hero k' + i + '">' + '<ellipse cx="0" cy="0" rx="140" ry="15" fill="#2f659c" opacity=".3"/>' + king(KINGS[i], null, true) + '</g>').join('') +
      '<g class="villain">' + runner() + '</g><g class="hits"></g>' +
      '<g class="deer"><g>' + reno + '</g></g>';
    const q = c => st.el.querySelector(c);
    const heroes = [q('.hero.k0'), q('.hero.k1'), q('.hero.k2')], santa = q('.villain'), hits = q('.hits'), deer = q('.deer');
    const HOME = [[-222, 0], [-128, -52], [232, 0]];
    const X0 = 14;
    put(santa, X0, 6, 1.08);
    heroes.forEach((h, i) => put(h, HOME[i][0] + (i === 2 ? 620 : -620), HOME[i][1], .8, i === 2));
    put(deer, -V.half - 160, 26, .85);
    s.append(st.el);
    R.setWind(0);
    audio.music('pelea', .5);
    await open(s, 600);
    if (previous) previous.remove();

    // Entran los reyes a la carrera, con el renito detrás
    await wait(500);
    audio.whoosh(.8);
    const trot = audio.steps(() => audio.step());
    await tween(900, p => {
      trot(p * 8);
      const e = easeOut(p), hop = Math.abs(Math.sin(p * Math.PI * 4)) * 26 * (1 - p * .4);
      heroes.forEach((h, i) => put(h, HOME[i][0] + (i === 2 ? 620 : -620) * (1 - e), HOME[i][1] - hop, .8, i === 2));
      put(deer, lerp(-V.half - 160, -290, e), 26 - hop, .85);
    });
    santa.classList.add('panic');
    audio.boing();
    await wait(350);

    // Bastonazos
    s.classList.add('fight');
    for (let n = 0; n < 9; n++) {
      await wait(n ? 330 : 250);
      audio.thud();
      if (n % 3 === 2) audio.boing();
      vibrate(40);
      const x = X0 + [-52, 46, 4][n % 3] + rand(-12, 12), y = -300 + rand(-20, 44);
      const star = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      star.setAttribute('transform', 'translate(' + x + ',' + y + ') rotate(' + rand(-16, 16) + ')');
      star.innerHTML = '<g class="boom"><path d="' + Array.from({ length: 20 }, (_, i) => {
        const a = i / 20 * Math.PI * 2, r = i % 2 ? 46 : 78;
        return (i ? 'L' : 'M') + (Math.cos(a) * r * 1.25).toFixed(1) + ',' + (Math.sin(a) * r).toFixed(1);
      }).join(' ') + 'Z" fill="' + ['#ffd93b', '#ff8a3c', '#fff3c0'][n % 3] + '" ' + O + '/>' +
        '<text y="13" text-anchor="middle" font-size="38" font-weight="800" fill="#c01f36">' + T.ouch[n % T.ouch.length] + '</text></g>';
      hits.appendChild(star);
      setTimeout(() => star.remove(), 420);
    }
    await wait(300);
    s.classList.remove('fight');

    // Y sale corriendo
    santa.classList.add('run');
    audio.scream();
    const flee = audio.steps(() => audio.step(1.2));
    const yell = make('p', 'r-laugh r-yell');
    yell.textContent = T.flee;
    s.append(yell);
    play(yell, [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1) rotate(-3deg)', opacity: 1 }], { duration: 250 });
    await wait(250);
    await tween(1700, p => {
      flee(p * 14);
      put(santa, lerp(X0, V.half + 260, p * p * .5 + p * .5), 6 - Math.abs(Math.sin(p * Math.PI * 7)) * 16, 1.08);
    });
    santa.remove();
    play(yell, [{ opacity: 1 }, { opacity: 0 }], { duration: 300 }).then(() => yell.remove());
    audio.music('reyes', .3);
    audio.cheer();
    s.classList.add('dawn');
    s.classList.add('party');
    await tween(700, p => put(heroes[1], lerp(HOME[1][0], 0, easeInOut(p)), HOME[1][1] - Math.sin(p * Math.PI) * 30, .8));

    // Le dan las gracias y le dejan el último regalo
    const bubble = speech(T.thanks, 'down');
    s.append(bubble);
    await say(bubble, 'reyes');
    await wait(350);
    const g = GIFTS[1], gift = giftButton(g);
    gift.b.classList.add('front');
    root.appendChild(gift.b);
    audio.whistle(.5);
    setTimeout(audio.bounce, 540);
    setTimeout(() => audio.bounce(.5), 880);
    await play(gift.b, [
      { transform: 'translateY(-' + V.h * .8 + 'px)', easing: 'ease-in' },
      { transform: 'none', offset: .6, easing: 'ease-out' },
      { transform: 'translateY(-' + 40 * V.k + 'px)', offset: .8, easing: 'ease-in' },
      { transform: 'none' },
    ], { duration: 900 });
    await openNote(gift, g, T.note, async () => {
      // La pantalla se funde a negro antes de quitar la nota, y detrás se prepara el cierre
      const cover = make('div', 'r-cover');
      await open(cover, 600);
      s.remove();
      st.off();
      return cover;
    }).then(cover => R.ending(cover));
  };

  // ====================================================================
  //  2. CIERRE: vuelve el paisaje del principio, con los reyes libres
  // ====================================================================
  R.ending = async function (cover) {
    const { make, close, pop, reno } = R.ui;
    promptEl.hidden = true;
    actors.forEach((ac, i) => {
      ac.grab = 0;
      ac.grabbed = ac.gone = false;
      ac.el.style.display = '';
      ac.el.style.zIndex = i === 1 ? 6 : 7;
      ac.el.classList.remove('scared', 'taken', 'choosing');
    });
    R.layout();
    dark.getAnimations().forEach(a => a.cancel());

    // Papá Noel sigue corriendo por el horizonte
    const far = stage('r-stage r-horizon');
    far.el.innerHTML = defs + '<g class="villain panic run">' + runner() + '</g>';
    root.appendChild(far.el);
    const tiny = far.el.querySelector('.villain');
    put(tiny, -9999, 0, .3);

    const s = make('section', 'r-screen r-end');
    const near = stage('r-stage');
    near.el.innerHTML = '<g class="deer"><g>' + reno + '</g></g>';
    const place = () => put(near.el.querySelector('.deer'), Math.max(-V.half + 70, V.w > V.h ? -400 : -330), V.w > V.h ? 18 : 64, .95);
    place();
    R.onLayout.push(place);
    const h = make('h2', 'r-title'), foot = make('div', 'r-foot', '<p></p><b></b>');
    h.textContent = T.victory;
    foot.firstChild.textContent = T.bye;
    foot.lastChild.textContent = T.end;
    s.append(near.el, h, foot);
    h.style.visibility = foot.style.visibility = 'hidden';
    root.appendChild(s);
    if (cover) await close(cover, 900);

    audio.music(null);
    audio.fanfare();
    audio.music('final', 2);
    h.style.visibility = '';
    pop(h);
    const fireworks = () => {
      if (document.hidden) return;
      const host = make('div', 'r-burst');
      Object.assign(host.style, { left: rand(12, 88) + '%', top: rand(12, 45) + '%' });
      s.append(host);
      audio.firework();
      sparkle(host, 22, ['#ffd93b', '#e8465a', '#3f8df0', '#2fae6b', '#fff']);
      setTimeout(() => host.remove(), 2300);
    };
    fireworks();
    setInterval(fireworks, 1100);
    await wait(1300);
    foot.style.visibility = '';
    pop(foot);

    for (;;) {
      await wait(2500);
      const y = V.w > V.h ? -158 : -340;
      const far = audio.steps(() => audio.step(.12));
      await tween(5200, p => {
        far(p * 32);
        put(tiny, lerp(-V.half - 60, V.half + 60, p), y - Math.abs(Math.sin(p * Math.PI * 16)) * 7, .3);
      });
    }
  };
})();
