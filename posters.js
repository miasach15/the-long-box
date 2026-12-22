// One-colour silhouette posters for the top of the Movies, TV and Characters pages.
// Figures are built from a torso plus limbs that rotate at the shoulder and hip, so each one can strike a pose.
{
const box = document.querySelector('[data-poster]');
if (box) {
  const W = 1200, H = 400, G = 262; // canvas size and ground line (the title sits in the band below)
  const rad = d => d * Math.PI / 180;
  // A limb hangs straight down from its joint; positive angles swing it out to the figure's right side of the page (clockwise).
  const ARM = 'M-3.4,0 C-4.4,10 -4,21 -2.8,33 L2.8,33 C3.7,21 4.2,10 3.4,0 Z';
  const LEG = 'M-5.6,0 C-6.2,14 -5.2,27 -4,40 L-5.5,43 L6,43 L4,40 C4.6,27 5.2,14 5.6,0 Z';
  const end = (jx, jy, a, len) => [jx - len * Math.sin(rad(a)), jy + len * Math.cos(rad(a))];
  const limb = (d, jx, jy, a) => `<path d="${d}" transform="translate(${jx} ${jy}) rotate(${a})"/>`;

  // fig: x position, s scale, w width, la/ra arm angles, ll/rl leg angles, back/front extras, and props held in each hand.
  const fig = (x, o = {}) => {
    const {s = 1, w = 1, la = 8, ra = -8, ll = 6, rl = -6, back = '', front = '', lh = '', rh = '', head = '', y = 0} = o;
    const sx = 16 * w, hx = 5 * w;
    const [lx, ly] = end(-sx, -74, la, 35), [rx, ry] = end(sx, -74, ra, 35);
    return `<g transform="translate(${x} ${G + y}) scale(${s})">${back}
      ${limb(LEG, -hx, -41, ll)}${limb(LEG, hx, -41, rl)}
      <path transform="scale(${w} 1)" d="M-6,-80 C-12,-80 -17,-78 -19,-74 C-20,-70 -16,-62 -12,-52 C-11,-46 -10,-43 -9.5,-38 L9.5,-38 C10,-43 11,-46 12,-52 C16,-62 20,-70 19,-74 C17,-78 12,-80 6,-80 Z"/>
      <path d="M-3,-84 H3 V-79 H-3 Z"/><ellipse cx="0" cy="-88" rx="5.8" ry="7"/>${head}
      ${limb(ARM, -sx, -74, la)}${limb(ARM, sx, -74, ra)}
      <circle cx="${lx}" cy="${ly}" r="3.6"/><circle cx="${rx}" cy="${ry}" r="3.6"/>
      ${typeof lh === 'function' ? lh(lx, ly) : lh}${typeof rh === 'function' ? rh(rx, ry) : rh}${front}</g>`;
  };

  const skyline = (fill, seed) => {
    let x = -10, out = '';
    [120, 165, 92, 205, 140, 250, 110, 178, 222, 100, 150, 190, 126, 236, 158, 106, 182, 134].forEach((h, i) => {
      const w = 42 + ((i * 37 + seed) % 46);
      out += `<rect x="${x}" y="${G - h}" width="${w}" height="${h}"/>`;
      if (i % 5 === 2) out += `<rect x="${x + w / 2 - 3}" y="${G - h - 28}" width="6" height="28"/>`;
      x += w + 4;
    });
    return `<g fill="${fill}">${out}</g>`;
  };
  const stroke = (c, w) => `fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"`;

  const posters = {
    movies: {
      tones: ['#6cc8dc', '#3197b6', '#22708e', '#143c51'],
      art: t => `
        <circle cx="600" cy="-40" r="130" fill="#fff" opacity=".16"/>
        <rect x="597" y="0" width="6" height="${G - 250}" fill="#eaf9fd" opacity=".75"/>
        ${[[540, 34], [574, 62], [622, 48], [664, 78], [498, 84], [706, 40], [612, 104], [556, 112]].map(([x, y]) => `<path d="M${x},${y} l-14,7 l5,-9 l-5,-9 Z" fill="${t[3]}"/>`).join('')}
        ${skyline(t[1], 7)}
        <g fill="${t[2]}"><path d="M560,${G} V${G - 190} H578 V${G - 222} H590 V${G - 244} L600,${G - 288} L610,${G - 244} V${G - 222} H622 V${G - 190} H640 V${G} Z"/></g>
        <rect x="0" y="${G}" width="${W}" height="${H - G}" fill="${t[3]}"/>
        <g fill="${t[3]}">
          ${fig(355, {la: 20, ra: -50, ll: 14, rl: -12, head: '<path d="M-7,-90 C-9,-82 -8,-76 -4,-74 L-4,-90 Z M7,-90 C9,-82 8,-76 4,-74 L4,-90 Z"/>', rh: (x, y) => `<path d="M${x},${y} l14,-12" ${stroke(t[3], 3)}/>`})}
          ${fig(450, {la: 92, ra: 40, ll: 22, rl: -14, lh: (x, y) => `<path d="M${x},${y - 34} Q${x - 18},${y} ${x},${y + 34}" ${stroke(t[3], 3)}/><path d="M${x},${y - 34} L${x + 30},${y} L${x},${y + 34}" ${stroke(t[3], 1)}/>`})}
          ${fig(565, {s: 1.42, w: 1.55, la: 28, ra: -28, ll: 12, rl: -12, lh: (x, y) => `<circle cx="${x}" cy="${y}" r="6"/>`, rh: (x, y) => `<circle cx="${x}" cy="${y}" r="6"/>`})}
          ${fig(690, {la: 12, ra: -172, ll: 8, rl: -8, back: '<path d="M-17,-76 C-28,-50 -34,-22 -36,0 L36,0 C34,-22 28,-50 17,-76 Z"/>', rh: (x, y) => `<rect x="${x - 3}" y="${y - 2}" width="6" height="12"/><rect x="${x - 11}" y="${y - 14}" width="22" height="13"/>`})}
          ${fig(800, {la: 38, ra: -14, ll: 14, rl: -10, lh: (x, y) => `<circle cx="${x - 4}" cy="${y - 6}" r="15"/>`})}
          ${fig(905, {w: 1.2, la: 10, ra: -88, ll: 12, rl: -10, rh: (x, y) => `<circle cx="${x + 5}" cy="${y}" r="6" fill="#eaf9fd" opacity=".9"/>`})}
        </g>`
    },
    tv: {
      tones: ['#8f7fd2', '#5f50a3', '#3e3277', '#1d1540'],
      art: t => `
        <circle cx="930" cy="84" r="56" fill="#ece8ff" opacity=".85"/>
        ${skyline(t[1], 19)}
        <g fill="${t[2]}"><rect x="-10" y="${G - 112}" width="310" height="112"/><rect x="760" y="${G - 140}" width="450" height="140"/>
          ${[[20, 0], [62, 0], [104, 0], [800, 28], [850, 28], [900, 28], [950, 28], [1000, 28]].map(([x, d]) => `<rect x="${x}" y="${G - 92 - d}" width="16" height="20" fill="${t[1]}"/>`).join('')}</g>
        <rect x="0" y="${G}" width="${W}" height="${H - G}" fill="${t[3]}"/>
        <g fill="${t[3]}">
          <path d="M420,${G - 150} h90 v-8 q-45,-34 -90,0 Z M425,${G - 150} h80 v66 h-80 Z"/>
          <rect x="430" y="${G - 84}" width="6" height="84"/><rect x="494" y="${G - 84}" width="6" height="84"/><path d="M432,${G - 46} L498,${G - 84} L500,${G - 78} L434,${G - 40} Z"/>
          <rect x="1040" y="${G - 66}" width="4" height="66"/><path d="M1020,${G - 66} h44 M1028,${G - 54} h28" ${stroke(t[3], 3)}/>
          <g transform="translate(700 ${G})">
            <path d="M-34,0 C-34,-10 -28,-18 -20,-22 C-14,-26 -8,-40 -2,-50 C4,-58 12,-62 20,-60 C26,-58 28,-50 24,-42 C20,-34 16,-30 18,-22 C20,-14 26,-8 30,0 Z"/>
            <ellipse cx="22" cy="-70" rx="7" ry="8"/><path d="M17,-76 l-3,-10 l7,7 Z M27,-76 l3,-10 l-7,7 Z"/>
            <path d="M14,-54 C24,-48 34,-44 44,-40 L42,-34 C30,-38 20,-42 10,-46 Z"/><path d="M44,-38 l12,-30" ${stroke(t[3], 3)}/>
            <path d="M-20,-22 C-30,-20 -40,-14 -46,-4 L-40,0 C-34,-8 -26,-14 -16,-16 Z"/>
          </g>
        </g>`
    },
    characters: {
      tones: ['#ec806a', '#c8102e', '#8f0c22', '#45050f'],
      art: t => `
        <circle cx="600" cy="${G - 30}" r="168" fill="#ffb6a0" opacity=".55"/>
        <path d="M0,${G - 34} L140,${G - 100} L260,${G - 56} L420,${G - 140} L560,${G - 66} L700,${G - 122} L860,${G - 46} L1000,${G - 132} L1210,${G - 66} V${G} H0 Z" fill="${t[2]}"/>
        <rect x="0" y="${G}" width="${W}" height="${H - G}" fill="${t[3]}"/>
        <g fill="${t[3]}">
          <g transform="translate(170 ${G})"><path d="M-40,0 C-38,-14 -30,-22 -20,-24 L-14,-40 C-10,-48 -2,-52 6,-50 C14,-48 18,-40 16,-30 L22,-20 C30,-18 36,-10 38,0 L28,0 C26,-8 20,-12 12,-12 L4,-22 L-8,-20 C-14,-16 -20,-10 -28,0 Z"/><ellipse cx="10" cy="-58" rx="7" ry="8"/><path d="M14,-46 C24,-52 34,-62 40,-76 L46,-72 C40,-56 28,-44 18,-38 Z M-14,-38 C-24,-36 -34,-30 -44,-22 L-40,-16 C-30,-24 -20,-28 -10,-30 Z"/><path d="M44,-74 l16,-20" ${stroke(t[3], 1.4)}/></g>
          ${fig(270, {la: 30, ra: -30, ll: 16, rl: -16, head: '<path d="M-6,-92 l-8,-12 l10,6 Z M6,-92 l8,-12 l-10,6 Z"/>', lh: (x, y) => `<path d="M${x - 2},${y} l-6,14 M${x},${y} l-3,15 M${x + 2},${y} l0,15" ${stroke(t[3], 1.6)}/>`, rh: (x, y) => `<path d="M${x + 2},${y} l6,14 M${x},${y} l3,15 M${x - 2},${y} l0,15" ${stroke(t[3], 1.6)}/>`})}
          ${fig(370, {s: 1.38, w: .85, la: 150, ra: -20, ll: 4, rl: -4, head: '<path d="M-4,-94 l-10,-22 l5,-1 Z M0,-95 l0,-24 l4,0 Z M4,-94 l12,-18 l3,3 Z"/>', lh: (x, y) => `<path d="M${x},${y} l-8,-10 M${x},${y} l2,-12" ${stroke(t[3], 2)}/>`})}
          <g transform="translate(440 ${G}) scale(.55)"><path d="M14,-44 C34,-40 44,-56 40,-72 C46,-56 38,-34 14,-34 Z"/></g>
          ${fig(440, {s: .55, w: 1.1, la: 70, ra: -10, ll: 12, rl: -12, head: '<path d="M-6,-92 l-6,-14 l9,8 Z M6,-92 l6,-14 l-9,8 Z"/>', lh: (x, y) => `<rect x="${x - 18}" y="${y - 3}" width="18" height="6"/>`})}
          ${fig(540, {la: 100, ra: -100, ll: 10, rl: -10, back: '<path d="M-18,-78 C-40,-60 -52,-30 -54,0 L54,0 C52,-30 40,-60 18,-78 Z"/>', lh: (x, y) => `<circle cx="${x - 14}" cy="${y}" r="13" ${stroke(t[3], 2.5)}/>`, rh: (x, y) => `<circle cx="${x + 14}" cy="${y}" r="13" ${stroke(t[3], 2.5)}/>`})}
          ${fig(700, {s: 1.55, w: 1.4, la: 14, ra: -160, ll: 10, rl: -10, head: '<path d="M-6,-92 L-16,-104 L-8,-84 Z M6,-92 L16,-104 L8,-84 Z M-7,-82 C-8,-76 -4,-72 0,-72 C4,-72 8,-76 7,-82 Z"/>', rh: (x, y) => `<rect x="${x - 7}" y="${y - 12}" width="14" height="14" rx="3"/>`})}
          ${fig(845, {la: 10, ra: -10, ll: 8, rl: -8, back: '<path d="M-6,-80 L-22,-112 L-17,-114 L-1,-82 Z M6,-80 L22,-112 L17,-114 L1,-82 Z"/>'})}
          ${fig(945, {la: 40, ra: -70, ll: 26, rl: -20, head: '<path d="M-6,-94 l-4,-8 l7,3 Z M6,-94 l4,-8 l-7,3 Z"/>', rh: (x, y) => `<path d="M${x},${y} l6,-6 M${x},${y} l8,-1 M${x},${y} l6,4" ${stroke(t[3], 1.4)}/>`})}
          ${fig(1055, {s: 1.08, la: 12, ra: -40, ll: 8, rl: -8, back: '<path d="M-17,-76 C-26,-50 -30,-24 -32,0 L32,0 C30,-24 26,-50 17,-76 Z"/>', head: '<path d="M-5,-94 C-12,-104 -14,-118 -10,-126 C-10,-114 -6,-104 -2,-96 Z M5,-94 C12,-104 14,-118 10,-126 C10,-114 6,-104 2,-96 Z"/>', rh: (x, y) => `<path d="M${x},${y} l14,-26" ${stroke(t[3], 2.5)}/>`})}
        </g>`
    }
  };

  const key = box.dataset.poster, p = posters[key];
  box.style.setProperty('--pc', p.tones[3]);
  box.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs><linearGradient id="psky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.tones[0]}"/><stop offset="1" stop-color="${p.tones[1]}"/></linearGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#psky)"/>${p.art(p.tones)}
    <rect width="${W}" height="${H}" filter="url(#grain)" opacity=".25"/></svg>`);
}
}
