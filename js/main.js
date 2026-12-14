// Qui raconte les mythes - animations au scroll (GSAP + ScrollTrigger, AOS)
// Avec "réduire les animations" : je garde ce qui suit le scroll (c'est ce qui raconte),
// je coupe seulement les effets en plus (titre, fumée qui dérive, tremblements, cendres, AOS).

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true }); // sinon ça saute quand la barre d'adresse bouge sur mobile
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const body = document.body;

AOS.init({ once: true, duration: 700, offset: 60, easing: 'ease-out', disable: reduce });

/* ---------- Barre du haut : progression, nom de la partie, compteur ---------- */
const reperes = document.querySelector('.reperes');
const barre = document.getElementById('progression');
const repereSection = document.getElementById('repere-section');
const repereCompteur = document.getElementById('repere-compteur');

ScrollTrigger.create({
  start: 0, end: 'max',
  onUpdate: (self) => { barre.style.transform = `scaleX(${self.progress})`; }
});

document.querySelectorAll('.ecran').forEach((ecran, i) => {
  ScrollTrigger.create({
    trigger: ecran, start: 'top 15%', end: 'bottom 15%',
    onToggle: (self) => {
      if (!self.isActive) return;
      // rien sur la couverture
      repereSection.textContent = i === 0 ? '' : ecran.dataset.label;
      repereCompteur.textContent = i === 0 ? '' : '0' + (i + 1) + ' / 06';
    }
  });
});

// la barre se cache pendant les scènes plein écran
const scenesPleines = new Set();
[['#piste', 'top top', 'bottom 15%'], ['#cuca-piste', 'top top', 'bottom bottom'], ['#iter-piste', 'top top', 'bottom bottom']]
  .forEach(([trigger, start, end]) => ScrollTrigger.create({
    trigger, start, end,
    onToggle: (self) => {
      self.isActive ? scenesPleines.add(trigger) : scenesPleines.delete(trigger);
      reperes.classList.toggle('cache', scenesPleines.size > 0);
    }
  }));

// le compteur ouvre le sommaire
const sommaire = document.getElementById('sommaire');
const ouvrirSommaire = document.getElementById('ouvrir-sommaire');
const fermerSommaire = document.getElementById('fermer-sommaire');

function basculerSommaire(ouvert) {
  sommaire.hidden = !ouvert;
  ouvrirSommaire.setAttribute('aria-expanded', String(ouvert));
  document.documentElement.style.overflow = ouvert ? 'hidden' : '';
  (ouvert ? sommaire.querySelector('a') : ouvrirSommaire).focus();
}
ouvrirSommaire.addEventListener('click', () => basculerSommaire(true));
fermerSommaire.addEventListener('click', () => basculerSommaire(false));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !sommaire.hidden) basculerSommaire(false); });
sommaire.querySelectorAll('a').forEach((lien) => lien.addEventListener('click', (e) => {
  e.preventDefault();
  basculerSommaire(false);
  const cible = document.querySelector(lien.getAttribute('href'));
  window.scrollTo({ top: cible.getBoundingClientRect().top + scrollY, behavior: 'instant' });
}));

/* ---------- Fond noir / crème ---------- */
const NOIR = { fond: '#0F1114', texte: '#FFFFFF' };
const CREME = { fond: '#FAF4E9', texte: '#171C21' };
const themeColor = document.querySelector('meta[name="theme-color"]');
const fonds = [];

// une seule fonction pour la couleur : c'est la dernière transition commencée qui compte
function majFond() {
  let fond = NOIR.fond, texte = NOIR.texte;
  fonds.forEach(({ de, vers, st }) => {
    if (st.progress <= 0) return;
    fond = gsap.utils.interpolate(de.fond, vers.fond, st.progress);
    texte = st.progress < 0.5 ? de.texte : vers.texte; // le texte change d'un coup, sinon tout est gris à mi-chemin
  });
  gsap.set(body, { backgroundColor: fond, color: texte });
  body.style.setProperty('--fond-page', fond);
  themeColor.content = fond;
}

[
  ['#s2', NOIR, CREME, 'top 80%', 'top 20%'],
  ['#s3', CREME, NOIR, 'top 90%', 'top 50%'],
  ['#piste', NOIR, CREME, 'bottom bottom', 'bottom 88%'], // le crème arrive pendant que le volcan s'en va
  ['#s6', CREME, NOIR, 'top 12%', 'top 2%'] // quand la vague noire a tout recouvert
].forEach(([trigger, de, vers, start, end]) => {
  fonds.push({ de, vers, st: ScrollTrigger.create({ trigger, start, end, onUpdate: majFond, onRefresh: majFond }) });
});

/* ---------- Le fil ----------
   Une seule ligne sur toute la page, tracée d'après la position des parties.
   Elle passe sous les scènes plein écran et ressort du volcan en orange. */
const filSvg = document.getElementById('fil-global');
const mainEl = document.querySelector('main');
let brins = [];

// nombre de vagues arrondi pour que la ligne retombe pile à la fin
function onde(longueur, pas) {
  const n = Math.max(1, Math.round(Math.abs(longueur) / pas));
  return Math.PI * n / Math.abs(longueur);
}
// la vague part et arrive à plat, pour que les raccords ne fassent pas d'angle
function attenue(t, L, bord = 80) {
  const u = Math.min(1, t / bord, (L - t) / bord);
  return u * u * (3 - 2 * u);
}
function vagueV(x, y0, y1, amp = 7, pas = 170) {
  const L = y1 - y0;
  if (L <= 1) return '';
  const k = onde(L, pas);
  let d = '';
  for (let t = 6; t < L; t += 6) d += ` L ${(x + amp * attenue(t, L) * Math.sin(k * t)).toFixed(1)} ${(y0 + t).toFixed(1)}`;
  return d + ` L ${x} ${y1}`;
}
function vagueH(x0, x1, y, amp = 12, pas = 90) {
  const L = x1 - x0;
  if (Math.abs(L) <= 1) return '';
  const k = onde(L, pas), sens = Math.sign(L);
  let d = '';
  for (let t = 6; t < Math.abs(L); t += 6) d += ` L ${(x0 + sens * t).toFixed(1)} ${(y - amp * attenue(t, Math.abs(L)) * Math.sin(k * t)).toFixed(1)}`;
  return d + ` L ${x1} ${y}`;
}

function construireFil() {
  const base = mainEl.getBoundingClientRect().top;
  const gauche = mainEl.getBoundingClientRect().left;
  const boite = (el) => {
    const r = el.getBoundingClientRect();
    return { haut: r.top - base, bas: r.bottom - base, cy: r.top + r.height / 2 - base, cx: r.left + r.width / 2 - gauche };
  };
  const W = mainEl.clientWidth, m = 12;
  const yC = boite(document.getElementById('ancre-couv')).cy;
  const piste = boite(document.getElementById('piste'));
  const rangee = boite(document.querySelector('.rangee'));
  const sortie = piste.bas + 160;

  const traces = [
    // couverture : arrive de la droite sous le titre puis descend dans la marge
    { d: `M ${W} ${yC}` + vagueH(W, m + 110, yC) + ` C ${m + 40} ${yC}, ${m} ${yC + 30}, ${m} ${yC + 110}` + vagueV(m, yC + 110, piste.haut) },
    // sortie du volcan, au bout de la rivière de lave
    { d: `M ${W * 0.28} ${piste.bas} C ${W * 0.28} ${piste.bas + 80}, ${m} ${piste.bas + 60}, ${m} ${sortie}`, lave: true },
    // métamorphose dans la marge, puis la rangée d'œuvres de la fin
    { d: `M ${m} ${sortie}` + vagueV(m, sortie, rangee.cy - 110)
        + ` C ${m} ${rangee.cy - 30}, ${m + 40} ${rangee.cy}, ${m + 110} ${rangee.cy}` + vagueH(m + 110, W, rangee.cy) }
  ];

  filSvg.style.height = mainEl.scrollHeight + 'px';
  filSvg.replaceChildren();
  brins = traces.map(({ d, lave }) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    el.setAttribute('d', d);
    if (lave) el.classList.add('lave');
    filSvg.appendChild(el);
    // je note jusqu'où descend la ligne tous les 15 px pour savoir quelle longueur dessiner
    const total = el.getTotalLength();
    const n = Math.max(2, Math.ceil(total / 15));
    const ys = [], lens = [];
    let maxY = -Infinity;
    for (let i = 0; i <= n; i++) {
      const l = total * i / n;
      maxY = Math.max(maxY, el.getPointAtLength(l).y);
      ys.push(maxY);
      lens.push(l);
    }
    el.style.strokeDasharray = `${total} ${total}`;
    return { el, ys, lens, total };
  });
  dessinerFil();
}

// le fil est dessiné jusqu'aux 2/3 de l'écran
function dessinerFil() {
  const cible = innerHeight * 0.66 - mainEl.getBoundingClientRect().top;
  for (const b of brins) {
    let i = 0;
    while (i < b.ys.length - 1 && b.ys[i + 1] <= cible) i++;
    const longueur = b.ys[0] > cible ? 0 : b.lens[i];
    b.el.style.strokeDashoffset = b.total - longueur;
  }
}

ScrollTrigger.create({ start: 0, end: 'max', onUpdate: dessinerFil });
ScrollTrigger.addEventListener('refresh', construireFil);
construireFil();

/* ---------- 01 Couverture ---------- */
if (!reduce) {
  gsap.from('.titre-couv .mot', {
    x: () => gsap.utils.random(-140, 140),
    y: () => gsap.utils.random(-220, 220),
    rotation: () => gsap.utils.random(-25, 25),
    opacity: 0, duration: 1.6, ease: 'power3.out', stagger: 0.05
  });
}
gsap.to('.cercle-couv img', {
  scale: 1.15, ease: 'none',
  scrollTrigger: { trigger: '.couverture', start: 'top top', end: 'bottom top', scrub: true }
});

/* ---------- 02 Intro : les noms s'allument un par un ---------- */
gsap.timeline({ scrollTrigger: { trigger: '#intro-piste', start: 'top 60%', end: '30% top', scrub: true } })
  .to('.nom-artiste', { opacity: 1, stagger: 0.5, duration: 0.5, ease: 'none' });

/* ---------- 03 Cuca : l'image se retourne ---------- */
const carteCuca = document.getElementById('cuca-carte');
const sceneCuca = document.getElementById('cuca-scene');
const motsDoux = [...document.querySelectorAll('.doux')];
let faceDouce = null;

// les mots qui font peur tremblent tant qu'on est sur la face sombre
const tremblements = gsap.utils.toArray('.peur').map((mot, i) => gsap.to(mot, {
  keyframes: { rotation: [0, -6, 4, -3, 0], skewX: [0, 14, -10, 6, 0], y: [0, -2, 1, -1, 0] },
  duration: 1.1, repeat: -1, repeatDelay: 0.4 + i * 0.15, ease: 'power1.inOut', paused: true
}));

function majMotsCuca(actif) {
  const douce = gsap.getProperty(carteCuca, 'rotationY') > 90;
  tremblements.forEach((t) => (actif && !douce && !reduce ? t.play() : t.pause(0)));
  if (douce === faceDouce) return;
  faceDouce = douce;
  // côté Inaiáh, les mots doux se soulignent un par un
  motsDoux.forEach((m, i) => (douce ? setTimeout(() => m.classList.add('vu'), reduce ? 0 : 140 * i) : m.classList.remove('vu')));
}

gsap.timeline({
  scrollTrigger: {
    trigger: '#cuca-piste', start: 'top top', end: 'bottom bottom', scrub: true,
    onUpdate: (self) => majMotsCuca(self.isActive), onToggle: (self) => majMotsCuca(self.isActive)
  }
})
  .to({}, { duration: 0.3 }) // temps de lecture
  .to(carteCuca, { rotateY: 180, ease: 'power1.inOut', duration: 1 }, 0.3)
  .to(carteCuca, { scale: 0.86, duration: 0.25, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 0.55)
  .to('#s3 .titre-partie em', { rotateX: 360, ease: 'power1.inOut', duration: 0.6 }, 0.5) // « héritées » se retourne aussi
  .to({}, { duration: 0.4 });

// bords fondus en entrée et en sortie de scène
function fonduBords(scene, piste, bas) {
  ScrollTrigger.create({ trigger: piste, start: 'top bottom', end: 'top top', onUpdate: (s) => scene.style.setProperty('--fondu-haut', ((1 - s.progress) * 45).toFixed(1) + '%'), onLeave: () => scene.style.setProperty('--fondu-haut', '0%') });
  ScrollTrigger.create({ trigger: piste, start: 'bottom bottom', end: 'bottom top', onUpdate: (s) => scene.style.setProperty('--fondu-bas', (s.progress * bas).toFixed(1) + '%'), onLeaveBack: () => scene.style.setProperty('--fondu-bas', '0%') });
}
fonduBords(sceneCuca, '#cuca-piste', 45);

/* ---------- 04 Volcan : fumée, éveil, lave ---------- */
fonduBords(document.getElementById('scene-volcan'), '#piste', 55);

// un peu de fumée monte devant le crédit avant qu'on arrive sur le volcan
gsap.timeline({ scrollTrigger: { trigger: '#piste', start: 'top bottom+=350', end: 'top top', scrub: true } })
  .to('#fumee-teaser', { opacity: 1, duration: 0.6, ease: 'none' })
  .to('#fumee-teaser', { opacity: 0, duration: 0.4, ease: 'none' });

// le dessin du volcan est dans un SVG à part, je l'insère avant de lancer la scène
fetch('assets/svg/volcan-calques.svg')
  .then((r) => r.text())
  .then((txt) => {
    const doc = new DOMParser().parseFromString(txt, 'image/svg+xml');
    const groupe = document.getElementById('volcan-groupe');
    const glow = document.getElementById('glow');
    doc.querySelectorAll('svg > g').forEach((g) => groupe.insertBefore(document.importNode(g, true), glow));
  })
  .catch(() => {}) // si le SVG ne charge pas, la fumée et le texte restent
  .finally(initVolcan);

function initVolcan() {
  const scene = document.getElementById('scene-volcan');
  const svg = document.getElementById('volcan-svg');
  const groupe = document.getElementById('volcan-groupe');
  const front = document.getElementById('lavaFront');
  const glow = document.getElementById('glow');
  const nom = document.getElementById('volcan-nom');
  const cv = document.getElementById('fumee');
  const ctx = cv.getContext('2d');
  const clamp = gsap.utils.clamp(0, 1);
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

  // cendres
  const cendres = document.getElementById('cendres');
  for (let i = 0; i < 16; i++) {
    const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    c.setAttribute('cx', 1880 + Math.random() * 260);
    c.setAttribute('cy', 1700 + Math.random() * 60);
    c.setAttribute('r', 10 + Math.random() * 16);
    c.setAttribute('fill', i % 3 === 0 ? '#F05927' : '#020202');
    c.style.setProperty('--d', (2 + Math.random() * 2).toFixed(1) + 's');
    c.style.setProperty('--del', (-Math.random() * 3).toFixed(1) + 's');
    c.style.setProperty('--x', Math.round((Math.random() - 0.5) * 900) + 'px');
    cendres.appendChild(c);
  }

  // fumée : quelques taches floues dessinées une fois, puis déplacées dans le canvas
  function bouffee(couleur = '15,17,20', force = 0.55) {
    const s = 256, p = document.createElement('canvas');
    p.width = p.height = s;
    const g = p.getContext('2d');
    for (let k = 0; k < 7; k++) {
      const x = s / 2 + (Math.random() - 0.5) * s * 0.35;
      const y = s / 2 + (Math.random() - 0.5) * s * 0.35;
      const r = s * (0.2 + Math.random() * 0.2);
      const rg = g.createRadialGradient(x, y, 0, x, y, r);
      rg.addColorStop(0, `rgba(${couleur},${force})`);
      rg.addColorStop(1, `rgba(${couleur},0)`);
      g.fillStyle = rg;
      g.fillRect(0, 0, s, s);
    }
    return p;
  }
  const sombres = [bouffee(), bouffee(), bouffee()];
  // volutes claires, pour qu'on voie la fumée sur le fond noir du titre
  const claires = [bouffee('205,199,192', 0.16), bouffee('205,199,192', 0.16), bouffee('205,199,192', 0.16)];
  const nuages = Array.from({ length: 34 }, (_, j) => ({
    x: Math.random(), y: Math.random(), taille: 0.55 + Math.random() * 0.7,
    vx: (Math.random() - 0.5) * 0.012, vy: -0.004 - Math.random() * 0.01,
    tour: (Math.random() - 0.5) * 0.2, angle: Math.random() * Math.PI * 2,
    monte: 0.8 + Math.random() * 1.2, cote: Math.random() < 0.5 ? -1 : 1,
    sombre: sombres[j % 3], claire: claires[j % 3]
  }));

  let W = 0, H = 0, dpr = 1;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = scene.clientWidth;
    H = scene.clientHeight;
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    svg.setAttribute('preserveAspectRatio', W > H ? 'xMidYMid meet' : 'xMidYMid slice');
  }
  resize();
  window.addEventListener('resize', resize);

  function dessinerFumee(dissipe, dt) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const densite = 1 - dissipe;
    if (densite <= 0.001) return;
    ctx.globalAlpha = Math.pow(densite, 1.6);
    ctx.fillStyle = '#0F1114';
    ctx.fillRect(0, 0, W, H);
    const base = Math.max(W, H);
    for (const n of nuages) {
      if (!reduce) {
        n.x += n.vx * dt; n.y += n.vy * dt; n.angle += n.tour * dt;
        if (n.y < -0.4) n.y += 1.6;
        if (n.x < -0.4) n.x += 1.8;
        if (n.x > 1.4) n.x -= 1.8;
      }
      // en scrollant, la fumée s'écarte sur les côtés et monte
      const px = (n.x + n.cote * dissipe * 0.6 * n.monte) * W;
      const py = (n.y - dissipe * 1.1 * n.monte) * H;
      const t = n.taille * base * (1 + dissipe * 0.6);
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(n.angle);
      ctx.globalAlpha = Math.min(1, densite * 1.15);
      ctx.drawImage(n.sombre, -t / 2, -t / 2, t, t);
      ctx.globalAlpha = Math.pow(densite, 2.2); // la volute claire part plus vite que la sombre
      ctx.drawImage(n.claire, -t * 0.4, -t * 0.55, t * 0.9, t * 0.9);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  // p = où on en est dans la scène, de 0 à 1
  const etat = { p: 0 };
  let secoue = false;
  function rendu(p, dt) {
    // début : la fumée se dissipe, le nom s'en va, le volcan se rapproche
    const t0 = seg(p, 0.02, 0.28);
    dessinerFumee(1 - (1 - t0) * (1 - t0), dt);
    nom.style.opacity = 1 - seg(p, 0, 0.1);
    nom.style.transform = `translateY(${-seg(p, 0, 0.12) * 40}px)`;
    const s = reduce ? 1 : lerp(1.18, 1, ease(seg(p, 0.04, 0.32)));
    groupe.setAttribute('transform', `translate(2048 2048) scale(${s.toFixed(4)}) translate(-2048 -2048)`);
    // à partir de la moitié : la lave descend
    let y = lerp(-3800, -2000, seg(p, 0.45, 0.6));
    y = lerp(y, -900, seg(p, 0.62, 0.82));
    y = lerp(y, 0, seg(p, 0.82, 1));
    front.setAttribute('y', y.toFixed(1));
    glow.setAttribute('opacity', (seg(p, 0.45, 0.55) - seg(p, 0.82, 1) * 0.4).toFixed(3));
    scene.classList.toggle('eruption', p > 0.47 && p < 0.97);
    // un tremblement quand le cratère s'allume
    if (!reduce && p > 0.48 && !secoue) {
      secoue = true;
      gsap.to(svg, { keyframes: { x: [-8, 7, -4, 2, 0] }, duration: 0.45, ease: 'power1.out' });
    }
    if (p < 0.4) secoue = false;
  }

  gsap.to(etat, {
    p: 1, ease: 'none',
    scrollTrigger: { trigger: '#piste', start: 'top top', end: 'bottom bottom', scrub: 0.6 }
  });
  // je ne dessine que quand le volcan est à l'écran ; la fumée continue de bouger même sans scroll
  const visible = ScrollTrigger.create({ trigger: '#piste', start: 'top bottom', end: 'bottom top' });
  gsap.ticker.add((time, deltaTime) => {
    if (visible.isActive) rendu(etat.p, Math.min(0.05, deltaTime / 1000));
  });
  ScrollTrigger.refresh();
}

/* ---------- 05 Métamorphose : rond, triangle, carré, puis rond ----------
   Chaque forme est donnée par son rayon selon l'angle. Comme elles ont toutes
   le même nombre de points, je mélange les rayons pour passer de l'une à l'autre. */
const formeTrait = document.getElementById('forme-trait');
const rond = () => 1;
const polygone = (k) => (a) => {
  const pas = 2 * Math.PI / k;
  return Math.cos(Math.PI / k) / Math.cos((((a % pas) + pas) % pas) - Math.PI / k);
};
const etapesForme = [rond, polygone(3), polygone(4), rond];

function dessinerForme(prog) {
  const x = prog * (etapesForme.length - 1);
  const k = Math.min(etapesForme.length - 2, Math.floor(x));
  const t = x - k;
  const lisse = t * t * (3 - 2 * t); // petite pause sur chaque forme
  const rot = -Math.PI / 2 + prog * Math.PI / 3;
  let d = '';
  for (let i = 0; i < 120; i++) {
    const a = (i / 120) * 2 * Math.PI;
    const r = 100 * ((1 - lisse) * etapesForme[k](a) + lisse * etapesForme[k + 1](a));
    d += (i ? ' L ' : 'M ') + (r * Math.cos(a + rot)).toFixed(1) + ' ' + (r * Math.sin(a + rot)).toFixed(1);
  }
  formeTrait.setAttribute('d', d + ' Z');
}
ScrollTrigger.create({ trigger: '#meta-piste', start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: (s) => dessinerForme(s.progress) });
dessinerForme(0);

/* ---------- 06 Conclusion ---------- */
// la vague noire roule sur le côté en montant
gsap.to('.vague-noire svg', { xPercent: -50, ease: 'none', scrollTrigger: { trigger: '#s6', start: 'top bottom', end: 'top top', scrub: true } });

// les œuvres se multiplient, puis se brouillent quand le texte parle des biais
const grille = document.getElementById('iter-grille');
const sources = ['mini-volcanic', 'mini-crocodile', 'mini-capuche', 'mini-rose', 'mini-volcan'];
for (let i = 0; i < 35; i++) {
  const img = document.createElement('img');
  img.src = `assets/img/${sources[(i * 3 + Math.floor(i / 5)) % sources.length]}.jpg`; // mélangé pour éviter les colonnes identiques
  img.alt = '';
  img.width = img.height = 200;
  img.loading = 'lazy';
  grille.appendChild(img);
}
gsap.timeline({ scrollTrigger: { trigger: '#iter-piste', start: 'top top', end: 'bottom bottom', scrub: true } })
  .from('#iter-grille img', { scale: 0, opacity: 0, duration: 0.3, ease: 'power2.out', stagger: { each: 0.012, from: 'random' } }, 0)
  .from('.iter-scene .citation', { opacity: 0, y: 24, duration: 0.15 }, 0.3)
  .to('#iter-grille', { opacity: 0.55, duration: 0.15, ease: 'none' }, 0.3)
  .to('#iter-grille', { filter: 'grayscale(1) contrast(1.5) blur(3px)', opacity: 0.3, duration: 0.35, ease: 'none' }, 0.55)
  .to('#iter-grille img', { x: () => gsap.utils.random(-14, 14), y: () => gsap.utils.random(-14, 14), duration: 0.35, ease: 'none' }, 0.55);

// la rangée d'œuvres du bas
gsap.from('.rangee img', {
  scale: 0, ease: 'back.out(1.6)', stagger: 0.12,
  scrollTrigger: { trigger: '.oeuvres', start: 'top 85%', end: 'top 50%', scrub: true }
});

// les typos changent la hauteur des textes une fois chargées
document.fonts.ready.then(() => ScrollTrigger.refresh());
