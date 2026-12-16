/* Identidad visual aprobada de la invitación: ramos de mariposas en las esquinas y borde dorado ornamental */
const RUTA_MARIPOSAS = '../mariposas/';
const ABIERTAS = ['b01','b02','b03','b04','b05','b06','b07','b08','b09','b10','b11','b12'], CERRADAS = ['b13','b14','b15','b16'];
function semilla(n){ let s = n >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
/* Ramo aprobado: solo en las esquinas. [dx, dy, tamaño, capa] en unidades de L desde la esquina, hacia dentro.
   capa 0 fondo · 1 acompañantes · 2 foco · 3 acentos */
const RAMO = [
  [.5, -.08, .5, 0], [-.08, .5, .48, 0], [.3, .3, .4, 0],
  [.74, .06, .44, 1], [.06, .72, .42, 1], [.36, -.2, .42, 1], [-.2, .34, .4, 1], [.46, .12, .5, 1], [.12, .46, .48, 1],
  [.14, .12, 1.08, 2],
  [.96, .14, .24, 3], [.14, .92, .23, 3], [.52, .44, .27, 3], [-.24, -.22, .26, 3], [.7, -.24, .19, 3]];
const ORNADOS = [];
function libreDe(el, tipo){
  const W = el.offsetWidth, H = el.offsetHeight;
  if (tipo === 'foto') { const im = el.querySelector(':scope > img');               // la fotografía completa queda libre
    return im ? {l: im.offsetLeft, t: im.offsetTop, r: im.offsetLeft + im.offsetWidth, b: im.offsetTop + im.offsetHeight} : {l: 0, t: 0, r: W, b: H}; }
  const r0 = el.getBoundingClientRect(), esc = r0.width / W || 1, cajas = [];
  for (const c of el.childNodes) {
    if (c.nodeType === 3 && c.textContent.trim()) { const g = document.createRange(); g.selectNodeContents(c); const q = g.getBoundingClientRect();
      cajas.push({l: (q.left - r0.left) / esc, t: (q.top - r0.top) / esc, r: (q.right - r0.left) / esc, b: (q.bottom - r0.top) / esc}); }
    else if (c.nodeType === 1 && !c.classList.contains('orna') && getComputedStyle(c).position !== 'absolute' && c.offsetWidth)
      cajas.push({l: c.offsetLeft, t: c.offsetTop, r: c.offsetLeft + c.offsetWidth, b: c.offsetTop + c.offsetHeight});
  }
  if (!cajas.length) return {l: W * .2, r: W * .8, t: H * .25, b: H * .75};
  return {l: Math.min(...cajas.map(c => c.l)) - 18, r: Math.max(...cajas.map(c => c.r)) + 18,
          t: Math.min(...cajas.map(c => c.t)) - 22, b: Math.max(...cajas.map(c => c.b)) + 22};
}
function ornar(el, sem, o = {}){
  if (!el) return; ORNADOS.push([el, sem, o]);
  el.querySelectorAll(':scope > .orna').forEach(x => x.remove());
  const R = semilla(sem), W = el.offsetWidth, H = el.offsetHeight; if (!W || !H) return;
  const foto = o.tipo === 'foto', L = Math.min(o.max || 150, W * (o.k || .29)), libre = libreDe(el, o.tipo), pesos = o.pesos || [1, 1, 1, 1], piezas = [];
  const off = foto ? .36 : 0, rad = foto ? .27 : .4;                          // en fotos el ramo abraza la esquina por fuera
  const choca = (x, y, w) => { const r = w * rad; return x + r > libre.l && x - r < libre.r && y + r > libre.t && y - r < libre.b; };
  const fuera = (x, y, w) => o.techo !== undefined && y - w * .42 < -o.techo;   // no invadir la foto de arriba
  [[0, 0], [W, 0], [0, H], [W, H]].forEach(([cx, cy], k) => {
    const peso = pesos[k]; if (!peso) return;
    const sx = cx ? -1 : 1, sy = cy ? -1 : 1, cruza = (k + sem) % 2, desfase = Math.floor(R() * 12);
    RAMO.forEach(([a, b, f, capa], n) => {
      if (peso < .75 && capa === 0 && n % 2) return;
      let [dx, dy] = cruza ? [b, a] : [a, b]; dx -= off; dy -= off;
      const x = cx + sx * (dx + (R() - .5) * .06) * L, y = cy + sy * (dy + (R() - .5) * .06) * L, w = L * f * peso * (.92 + R() * .16);
      if (w < 8 || choca(x, y, w) || fuera(x, y, w)) return;
      const cerrada = capa === 3 && R() < .4;
      piezas.push({x, y, w, capa, cerrada, rot: R() * 40 - 20 + (capa === 3 ? sx * sy * 14 : 0),
        img: cerrada ? CERRADAS[(k + n + desfase) % 4] : ABIERTAS[(k * 5 + n * 7 + desfase) % 12]});
    });
  });
  piezas.sort((a, b) => a.capa - b.capa || b.w - a.w);
  const brillos = o.destellos === false ? [] : foto ? [[.5, 0], [0, .5], [1, .5]] : [[.5, 0], [.5, 1], [0, .5], [1, .5], [.3, .02], [.7, .98]];
  const html = piezas.map((p, n) => {
    const abre = !p.cerrada && (p.capa === 2 || R() < .35), mece = p.capa === 3 && R() < .4;
    return `<i class="mo${abre ? ' abre' : ''}${mece ? ' mece' : ''}${p.capa === 0 ? ' fondo' : ''}" style="--x:${p.x.toFixed(0)}px;--y:${p.y.toFixed(0)}px;--w:${p.w.toFixed(0)}px;--rot:${p.rot.toFixed(0)}deg;--z:${10 + n};--d:${(2 + R() * 1.6).toFixed(2)}s;--d2:${(3.5 + R() * 3).toFixed(1)}s;--r:-${(R() * 4).toFixed(1)}s;--mx:${(R() * 10 - 5).toFixed(0)}px;--my:${(R() * 8 - 4).toFixed(0)}px"><img class="l" src="${RUTA_MARIPOSAS}${p.img}.webp" alt="" decoding="async"><img class="r" src="${RUTA_MARIPOSAS}${p.img}.webp" alt="" decoding="async"></i>`;
  }).join('') + brillos.map(([u, v]) =>                                          // destellos discretos sobre el borde, lejos del texto
    `<span class="glint" style="left:${(u * 100).toFixed(0)}%;top:${(v * 100).toFixed(0)}%;--g:${(14 + R() * 10).toFixed(0)}px;--d:${(3 + R() * 2).toFixed(1)}s;--r:-${(R() * 4).toFixed(1)}s"></span>`).join('');
  el.insertAdjacentHTML('beforeend', `<span class="orna" aria-hidden="true">${html}</span>`);
}

/* ---------- Borde dorado ornamental (aprobado): filetes, filigranas de esquina y motivos clásicos ---------- */
const MEDIA = `
<path class="l" stroke-width="1.3" d="M10 10 C34 6 58 20 84 13 C100 9 116 4 128 13 C137 20 131 32 121 30 C113 28 114 19 121 19 C125 19 127 23 125 25"/>
<path class="l" stroke-width=".9" d="M26 11 C40 20 52 30 48 40 C45 47 36 45 37 39 C38 35 43 35 44 38"/>
<path class="l" stroke-width=".8" d="M131 18 C146 13 160 14 172 20 C184 26 198 22 200 15 C201 9 194 8 192 12"/>
<path class="l" stroke-width=".6" d="M178 23 C196 30 222 14 250 10 L268 10"/>
<path class="l" stroke-width=".55" d="M62 18 C70 26 82 28 92 24"/>
<path class="f" d="M70 15 Q76 5 88 6 Q82 14 70 15Z"/><path class="f" d="M100 16 Q108 22 117 20 Q109 13 100 16Z"/><path class="f" d="M156 15 Q164 7 174 10 Q166 16 156 15Z"/>
<circle class="f" cx="277" cy="10" r="1.8"/><circle class="f" cx="286" cy="10" r="1.2"/><circle class="f" cx="293" cy="10" r=".8"/>`;
const ROSETA = `<path class="f" d="M12 4 L15 12 L12 20 L9 12Z"/><path class="f" d="M4 12 L12 9 L20 12 L12 15Z"/>
<circle class="l" stroke-width=".8" cx="12" cy="12" r="7.5"/><circle class="f" cx="12" cy="12" r="1.6"/>`;
const ESQUINA = `<g>${MEDIA}</g><g transform="matrix(0 1 1 0 0 0)">${MEDIA}</g>${ROSETA}`;
const VOLUTA = `<path class="l" stroke-width="1.1" d="M8 0 C22 0 30 9 44 6 C54 4 56 -5 48 -6 C43 -6 42 -1 46 0"/>
<path class="l" stroke-width=".7" d="M50 3 C64 0 78 0 96 0"/><path class="f" d="M24 3 Q30 -6 40 -3 Q34 3 24 3Z"/><circle class="f" cx="102" cy="0" r="1.3"/>`;
const CENTRO = `<path class="f" d="M0 -7 L6 0 L0 7 L-6 0Z"/><circle class="l" stroke-width=".7" cx="0" cy="0" r="10"/>
<g>${VOLUTA}</g><g transform="scale(-1 1)">${VOLUTA}</g><circle class="f" cx="0" cy="-15" r="1.4"/>`;
const LATERAL = `<path class="f" d="M0 -6 L4 0 L0 6 L-4 0Z"/><path class="l" stroke-width=".7" d="M7 0 L30 0 M-7 0 L-30 0"/>
<circle class="f" cx="35" cy="0" r="1.2"/><circle class="f" cx="-35" cy="0" r="1.2"/>`;
let nBorde = 0;
function borde(el, o = {}){
  if (!el) return; el.querySelectorAll(':scope > .borde').forEach(x => x.remove());
  const W = el.offsetWidth, H = el.offsetHeight; if (!W || !H) return;
  const foto = !!o.foto, s = foto ? Math.max(.34, Math.min(.5, W / 900)) : Math.max(.62, Math.min(o.esc || 1, W / 560)),
        i = foto ? 6 : 12, c = (foto ? 8 : 18) * Math.min(1, s * 1.4), j = 20, id = 'oroG' + (++nBorde);
  const marco = `<rect class="l" stroke-width="1.1" x=".5" y=".5" width="${W - 1}" height="${H - 1}"/>
    <path class="l" stroke-width=".7" d="M${i + c} ${i} H${W - i - c} A${c} ${c} 0 0 0 ${W - i} ${i + c} V${H - i - c} A${c} ${c} 0 0 0 ${W - i - c} ${H - i} H${i + c} A${c} ${c} 0 0 0 ${i} ${H - i - c} V${i + c} A${c} ${c} 0 0 0 ${i + c} ${i}Z"/>` +
    (foto ? '' : `<rect class="l" stroke-width="1.1" stroke-dasharray="0 6" x="${j}" y="${j}" width="${W - 2 * j}" height="${H - 2 * j}" opacity=".55"/>`);
  const esq = [[i, i, s, s], [W - i, i, -s, s], [i, H - i, s, -s], [W - i, H - i, -s, -s]]
    .map(([x, y, a, b]) => `<g transform="translate(${x} ${y}) scale(${a} ${b})">${ESQUINA}</g>`).join('');
  const med = `<g transform="translate(${W / 2} ${i}) scale(${s})">${CENTRO}</g><g transform="translate(${W / 2} ${H - i}) scale(${s} ${-s})">${CENTRO}</g>
    <g transform="translate(${i} ${H / 2}) rotate(90) scale(${s})">${LATERAL}</g><g transform="translate(${W - i} ${H / 2}) rotate(90) scale(${s})">${LATERAL}</g>`;
  const G = marco + esq + med;
  el.insertAdjacentHTML('afterbegin', `<svg class="borde${foto ? ' de-foto' : ''}" viewBox="0 0 ${W} ${H}" aria-hidden="true" style="--oro:url(#${id})">
    <defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${W}" y2="${H}">
      <stop offset="0" stop-color="#F6E7BF"/><stop offset=".22" stop-color="#D9B979"/><stop offset=".45" stop-color="#F3E1B0"/>
      <stop offset=".68" stop-color="#C9A462"/><stop offset=".86" stop-color="#EDD8A2"/><stop offset="1" stop-color="#B8955A"/></linearGradient></defs>
    <g class="sombra" transform="translate(0 1.1)">${G}</g><g class="oro" stroke="url(#${id})" fill="url(#${id})">${G}</g><g class="brillo" transform="translate(-.4 -.6)">${G}</g></svg>`);
}

