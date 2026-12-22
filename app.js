// The Long Box: all drawing and interaction, plain JavaScript.
{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const on = id => !!document.getElementById(id);
const store = {
  get(k, d){ try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};

// Arrow keys move between tabs, as screen reader users expect.
document.querySelectorAll('[role=tablist]').forEach(list => list.addEventListener('keydown', e => {
  const step = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[e.key];
  if (!step) return;
  const tabs = [...list.querySelectorAll('[role=tab]')], i = tabs.indexOf(document.activeElement);
  if (i < 0) return;
  e.preventDefault();
  const next = tabs[(i + step + tabs.length) % tabs.length];
  next.focus(); next.click();
}));

/* ---------- 1. The record and its toy figures (home page) ---------- */
if (on('disc')) {
$('grooves').innerHTML = Array.from({length: 28}, (_, i) =>
  `<circle cx="320" cy="320" r="${92 + i * 4}" stroke-opacity="${i % 7 === 6 ? .02 : .055}"/>`).join('');

// Each part is drawn twice: flat colour with an ink outline, then a light-to-shadow overlay.
const P = (d, fill, sw = 1.4) =>
  `<path d="${d}" fill="${fill}" stroke="#111" stroke-width="${sw}" stroke-linejoin="round"/><path d="${d}" fill="url(#shade)"/>`;
const L = (d, c = '#111', w = 1.2) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const mirror = d => d.replace(/(-?\d*\.?\d+),(-?\d*\.?\d+)/g, (m, x, y) => `${-x},${y}`)
  .replace(/([HhLlMmQqCc])\s*(-?\d*\.?\d+)(?=[A-Za-z ]|$)/g, (m, c, x) => c === 'H' || c === 'h' ? c + (-x) : m);
const both = (d, fill) => P(d, fill) + P(mirror(d), fill);
const star = (cx, cy, r, fill) => {
  const pts = Array.from({length: 10}, (_, i) => {
    const a = Math.PI / 5 * i - Math.PI / 2, rr = i % 2 ? r * .42 : r;
    return `${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`;
  });
  return `<path d="M${pts.join('L')}Z" fill="${fill}"/>`;
};

const G = {
  legL: 'M-12,-25 H-1 V0 H-13.5 V-4 L-12,-6 Z',
  hips: 'M-12.5,-30 H12.5 V-24 H-12.5 Z',
  torso: 'M-13,-30 L13,-30 L10.5,-54 Q10,-56 8,-56 L-8,-56 Q-10,-56 -10.5,-54 Z',
  armL: 'M-9.5,-54 Q-15,-55 -16.5,-49 L-19,-36 L-12.5,-35 L-11,-46 Z',
  neck: 'M-4,-60 H4 V-56 H-4 Z',
  head: 'M-8.5,-74 H8.5 Q9.6,-74 9.6,-72.5 V-62 Q9.6,-60 7.5,-60 H-7.5 Q-9.6,-60 -9.6,-62 V-72.5 Q-9.6,-74 -8.5,-74 Z',
  stud: 'M-4.5,-78 H4.5 V-74 H-4.5 Z',
  boot: 'M-12,-8 H-1 V0 H-13.5 V-4 L-12,-6 Z',
  side: 'M-13,-30 L-10.5,-54 L-6.5,-55 L-8.5,-30 Z'
};
const hand = (x, c) => `<path d="M${x - 3.8},-33.5 a3.8,3.8 0 1,0 7.6,0 h-2.4 a1.4,1.4 0 1,1 -2.8,0 Z" fill="${c}" stroke="#111" stroke-width="1.2"/>`;
const face = (brow = 'M-5,-70.6 h3 M2,-70.6 h3', mouth = 'M-3.6,-64.2 Q0,-61.8 3.6,-64.2') =>
  `<circle cx="-3.4" cy="-67.6" r="1.25" fill="#111"/><circle cx="3.4" cy="-67.6" r="1.25" fill="#111"/>` + L(brow, '#111', 1) + L(mouth, '#111', 1.1);
const longHair = c => P('M-10.6,-62 C-12.5,-79 12.5,-79 10.6,-62 C12,-57 12.6,-53 11,-50 L7.4,-54 L7.4,-70 C2,-72.5 -4,-71.5 -7.4,-68 L-7.4,-54 L-11,-50 C-12.6,-53 -12,-57 -10.6,-62 Z', c);
const shortHair = c => P('M-10,-66 C-11.5,-78 11.5,-78 10,-66 L8,-70.5 C2,-72 -4,-72 -8,-70 Z', c);
const skin = '#f3c74a';

const heroes = [
  { // armoured inventor
    legs: '#b3231b', hips: '#b3231b', torso: '#b3231b', arms: '#b3231b', hands: '#d9a83b', head: '#b3231b',
    legX: both('M-10,-19 H-3 V-11 H-10 Z', '#d9a83b'),
    torsoX: P('M-7,-41 H7 L6,-32 H-6 Z', '#d9a83b', 1) + L('M0,-41 V-32 M-6.5,-36.5 H6.5', '#8a6a1a', .8)
      + '<circle cx="0" cy="-48" r="4.6" fill="#ecfbff" stroke="#111" stroke-width="1.2"/><circle cx="0" cy="-48" r="2.2" fill="#8fdcff"/>',
    faceX: P('M-6.6,-71.5 H6.6 V-64 L3,-61.2 H-3 L-6.6,-64 Z', '#d9a83b', 1)
      + L('M-5.2,-68.2 h3.6 M1.6,-68.2 h3.6', '#fffbe0', 1.8) + L('M-2.4,-63.4 h4.8', '#8a6a1a', .9)
  },
  { // star-spangled soldier
    legs: '#24459a', hips: '#7a4b22', torso: '#24459a', arms: '#24459a', hands: '#b3231b', head: skin,
    legX: P(G.boot, '#b3231b') + P(mirror(G.boot), '#b3231b'),
    torsoX: P('M-12.3,-37 L12.3,-37 L13,-30 L-13,-30 Z', '#f4f1e8', 1) + L('M-7.5,-36.6 V-30.4 M-2.5,-36.6 V-30.4 M2.5,-36.6 V-30.4 M7.5,-36.6 V-30.4', '#b3231b', 2.4)
      + `<circle cx="0" cy="-46.5" r="6" fill="#24459a" stroke="#f4f1e8" stroke-width="1"/>` + star(0, -46.5, 5.2, '#f4f1e8'),
    faceX: face('M-5,-70.4 h3 M2,-70.4 h3', 'M-3,-63.8 h6') + P('M-9.6,-66 V-72.5 Q-9.6,-75 -7,-75 H7 Q9.6,-75 9.6,-72.5 V-66 L6.2,-66 L5.2,-70.2 H-5.2 L-6.2,-66 Z', '#24459a', 1.2)
      + '<text x="0" y="-71" font-size="5" font-weight="800" text-anchor="middle" fill="#f4f1e8" font-family="Archivo">A</text>',
    front: '<g transform="translate(-22 -38)">' + `<circle r="10" fill="#b3231b" stroke="#111" stroke-width="1.4"/><circle r="7.6" fill="#f4f1e8"/><circle r="5.3" fill="#b3231b"/><circle r="3.4" fill="#24459a"/>` + star(0, 0, 3, '#f4f1e8') + '<circle r="10" fill="url(#shade)"/></g>'
  },
  { // spy in black
    legs: '#1d1c22', hips: '#34333d', torso: '#1d1c22', arms: '#1d1c22', hands: skin, head: skin,
    hipsX: '<path d="M-2.6,-29.4 L2.6,-29.4 L0,-27 L2.6,-24.6 L-2.6,-24.6 L0,-27 Z" fill="#e0261b"/>',
    torsoX: L('M0,-55.5 V-31', '#55545f', 1) + L('M-9,-52 L-5,-48 M9,-52 L5,-48', '#55545f', .9),
    faceX: face('M-5.2,-70.2 l3,-.6 M2.2,-70.8 l3,.6', 'M-3,-64 Q0,-62.6 3,-64') + '<path d="M-1.6,-63.7 h3.2" stroke="#b8361d" stroke-width="1"/>',
    hair: longHair('#b8361d')
  },
  { // archer
    legs: '#1d1c22', hips: '#1d1c22', torso: '#3d2c52', arms: '#3d2c52', hands: '#1d1c22', head: skin,
    back: P('M5,-61 L13,-63.5 L19,-35 L11,-33 Z', '#6b4426') + L('M7.5,-61.5 l-1.5,-7 M10.5,-62.5 l-.4,-7.5 M13.4,-63.4 l1,-7', '#e0261b', 2),
    torsoX: L('M-10,-55 L0,-41 L10,-55', '#1d1c22', 2.6) + L('M-11.6,-36 H11.6', '#1d1c22', 1.8),
    faceX: face('M-5.2,-70 h3 M2.2,-70.8 l3,.8', 'M-3.2,-64 Q.4,-62.4 3.4,-64.8'),
    hair: shortHair('#5a3a22'),
    front: L('M23,-58 Q33,-35 23,-11', '#2a1d14', 2.6) + L('M23,-58 L23,-11', '#c9c2b0', .7)
  },
  { // god of thunder
    legs: '#2b2b30', hips: '#2b2b30', torso: '#4a505b', arms: '#4a505b', hands: skin, head: skin,
    back: P('M-11,-55 L11,-55 L23,-3 Q0,3 -23,-3 Z', '#c0201a'),
    legX: P(G.boot, '#5b6270') + P(mirror(G.boot), '#5b6270'),
    torsoX: [[-5, -49], [5, -49], [-5, -41.5], [5, -41.5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#8f969e" stroke="#111" stroke-width=".9"/><circle cx="${x - .8}" cy="${y - .8}" r="1" fill="#fff" opacity=".6"/>`).join('') + L('M-12.4,-34 H12.4', '#1d1c22', 2),
    faceX: face('M-5.2,-70.4 l3,.4 M2.2,-70 l3,-.4', 'M-3.2,-64 h6.4') + L('M-6,-63 Q0,-58.8 6,-63', '#c9902f', 1.4),
    hair: longHair('#d9a441'),
    front: P('M15.6,-38 H19.4 V-20 H15.6 Z', '#6b4426', 1) + P('M9.5,-23 H25.5 V-13 H9.5 Z', '#9aa1ab') + L('M9.5,-18 H25.5', '#5b6270', .8)
  },
  { // the big green one
    scale: 1.16, legs: '#6b3fa0', hips: '#6b3fa0', torso: '#5d9b3a', arms: '#5d9b3a', hands: '#5d9b3a', head: '#5d9b3a',
    legX: P('M-12,-11 l3,2.5 l3,-3 l3,3 l2,-2 V0 H-13.5 V-4 L-12,-6 Z', '#5d9b3a') + P('M12,-11 l-3,2.5 l-3,-3 l-3,3 l-2,-2 V0 H13.5 V-4 L12,-6 Z', '#5d9b3a'),
    torsoX: L('M0,-55 V-45 M-8,-46 Q0,-41.5 8,-46 M-6,-39 Q0,-37 6,-39 M-5.5,-34 h11', '#2f5a1d', 1),
    faceX: face('M-5.6,-71.6 L-1.6,-69.4 M5.6,-71.6 L1.6,-69.4', 'M-3.6,-63.4 h7.2') + '<rect x="-3" y="-64.6" width="6" height="2" fill="#fff" stroke="#111" stroke-width=".6"/>',
    hair: P('M-10,-66 L-11.5,-73 L-8.4,-71.5 L-6.6,-77.5 L-3.4,-73.4 L0,-78.5 L3.4,-73.4 L6.6,-77.5 L8.4,-71.5 L11.5,-73 L10,-66 L8,-70.4 H-8 Z', '#1d1c22')
  },
  { // chaos witch
    legs: '#1d1c22', hips: '#1d1c22', torso: '#9e1b1b', arms: '#9e1b1b', hands: skin, head: skin,
    back: P('M-11,-70 C-12.5,-81 12.5,-81 11,-70 L12.4,-49 L-12.4,-49 Z', '#7a2a1a'),
    legX: P('M-13,-30 L-15.5,-12 L-6,-12 L-5,-30 Z', '#9e1b1b') + P('M13,-30 L15.5,-12 L6,-12 L5,-30 Z', '#9e1b1b'),
    torsoX: L('M0,-55 V-31', '#5e0f0f', 1) + L('M-8,-55 L-3,-46 M8,-55 L3,-46', '#5e0f0f', 1),
    faceX: face('M-5.2,-70.8 l3,.8 M2.2,-70 l3,-.8', 'M-3,-64 Q0,-62.8 3,-64'),
    hair: P('M-10.6,-63 C-12,-78 12,-78 10.6,-63 L7.4,-70.4 C2,-72 -4,-72 -7.4,-70.4 Z', '#7a2a1a') + P('M-9.6,-71.4 L-6,-76 L0,-72.6 L6,-76 L9.6,-71.4 L9.6,-69.6 L0,-70.4 L-9.6,-69.6 Z', '#c0201a', 1),
    front: '<circle cx="-16" cy="-33" r="7" fill="#ff4d6d" opacity=".35"/><circle cx="16" cy="-33" r="7" fill="#ff4d6d" opacity=".35"/>' + L('M-16,-33 q-5,-6 -2,-12 M16,-33 q5,-6 2,-12', '#ff4d6d', 1.3)
  },
  { // merc with a mouth
    legs: '#b51f1f', hips: '#1d1c22', torso: '#b51f1f', arms: '#b51f1f', hands: '#1d1c22', head: '#b51f1f',
    back: L('M-5,-56 L-14,-75 M5,-56 L14,-75', '#1d1c22', 2.8),
    hipsX: '<circle cx="0" cy="-27" r="2.4" fill="#d9a83b" stroke="#111" stroke-width=".8"/>',
    legX: P(G.boot, '#1d1c22') + P(mirror(G.boot), '#1d1c22'),
    torsoX: P(G.side, '#1d1c22', 1) + P(mirror(G.side), '#1d1c22', 1) + L('M-9,-55 L9,-39', '#1d1c22', 2),
    faceX: '<path d="M-8.4,-70.6 L-.8,-67.6 L-1.8,-63.4 L-8.4,-64.2 Z M8.4,-70.6 L.8,-67.6 L1.8,-63.4 L8.4,-64.2 Z" fill="#1d1c22"/>'
      + '<path d="M-6.6,-68.4 L-2.6,-67 L-3,-65.4 L-6.4,-65.8 Z M6.6,-68.4 L2.6,-67 L3,-65.4 L6.4,-65.8 Z" fill="#fff"/>'
  },
  { // trickster prince
    legs: '#1d1c22', hips: '#1d1c22', torso: '#1f5a3a', arms: '#1d1c22', hands: skin, head: skin,
    back: P('M-11,-55 L11,-55 L22,-3 Q0,3 -22,-3 Z', '#1f5a3a'),
    torsoX: L('M-9.5,-55 L0,-43 L9.5,-55', '#d9a441', 2) + L('M-12.4,-34 H12.4', '#d9a441', 1.6),
    faceX: face('M-5.4,-70 l3,.9 M2.4,-69.1 l3,-.9', 'M-3.6,-64.4 Q0,-62.6 3.6,-65'),
    hair: longHair('#141414') + P('M-9.6,-73.4 H9.6 V-70.6 H-9.6 Z', '#d9a441', 1)
      + P('M-7,-74 C-12,-80 -14,-92 -10,-99 C-10.4,-90 -6.4,-82 -2.4,-76 Z', '#d9a441', 1.1) + P('M7,-74 C12,-80 14,-92 10,-99 C10.4,-90 6.4,-82 2.4,-76 Z', '#d9a441', 1.1)
  },
  { // friendly neighbourhood
    legs: '#2343a6', hips: '#d42a22', torso: '#d42a22', arms: '#d42a22', hands: '#d42a22', head: '#d42a22',
    legX: P(G.boot, '#d42a22') + P(mirror(G.boot), '#d42a22'),
    torsoX: P(G.side, '#2343a6', 1) + P(mirror(G.side), '#2343a6', 1) + L('M-8,-55 L0,-46 L8,-55 M0,-46 V-31 M-9.4,-40 Q0,-37 9.4,-40', '#6a0f0b', .5)
      + '<ellipse cx="0" cy="-46" rx="1.6" ry="3" fill="#111"/>' + L('M-1,-47 l-3.4,-3 M1,-47 l3.4,-3 M-1,-45 l-3.4,3 M1,-45 l3.4,3', '#111', .8),
    faceX: L('M0,-74 V-60 M-9.6,-67 H9.6 M-9.6,-71 Q0,-68.4 9.6,-71 M-9.6,-63 Q0,-65.4 9.6,-63', '#6a0f0b', .55)
      + '<path d="M-7.8,-70.4 Q-2,-69.6 -1.6,-64.4 Q-6.4,-64 -7.8,-70.4 Z M7.8,-70.4 Q2,-69.6 1.6,-64.4 Q6.4,-64 7.8,-70.4 Z" fill="#fff" stroke="#111" stroke-width="1.3"/>'
  }
];

const toy = h => [
  `<ellipse cx="0" cy="0" rx="15" ry="3" fill="#000" opacity=".35"/>`,
  h.back || '',
  P(G.legL, h.legs), P(mirror(G.legL), h.legs), L('M0,-24 V0', '#111', 1),
  h.legX || '',
  P(G.hips, h.hips), h.hipsX || '',
  P(G.torso, h.torso), h.torsoX || '',
  P(G.armL, h.arms), P(mirror(G.armL), h.arms),
  hand(-16, h.hands), hand(16, h.hands),
  P(G.neck, h.head === '#5d9b3a' ? '#5d9b3a' : skin),
  P(G.head, h.head), P(G.stud, h.head),
  h.faceX || face(),
  h.hair || '',
  h.front || ''
].join('');

$('figs').innerHTML = heroes.map((h, i) =>
  `<g transform="rotate(${i * 36} 320 320) translate(320 ${320 - 203}) scale(${1.45 * (h.scale || 1)})">${toy(h)}</g>`
).join('');

const stage = document.querySelector('.stage');
$('spinBtn').addEventListener('click', e => {
  const paused = stage.classList.toggle('paused');
  e.currentTarget.setAttribute('aria-pressed', paused);
  e.currentTarget.textContent = paused ? 'Drop the needle' : 'Lift the needle';
});


}

/* TV show data (used by the TV page and the Movies page progress box). */
const net = {CBS: '#3b6ea5', 'Fox Kids': '#e07b24', ABC: '#24459a', Netflix: '#b3231b', Hulu: '#2f9e5b', Freeform: '#7a3fa0', 'Disney+': '#1f4fb8'};
const shows = [
  ['The Incredible Hulk', 'CBS', '1977–1982', 'Live action', 'Bill Bixby as David Banner, Lou Ferrigno as the Hulk.'],
  ['X-Men: The Animated Series', 'Fox Kids', '1992–1997', 'Animated', 'The one with the theme song everybody still hums.'],
  ['Spider-Man: The Animated Series', 'Fox Kids', '1994–1998', 'Animated', "Peter Parker's college years, Saturday-morning style."],
  ['Agents of S.H.I.E.L.D.', 'ABC', '2013–2020', 'Live action', 'Phil Coulson leads a S.H.I.E.L.D. team after The Avengers.'],
  ['Agent Carter', 'ABC', '2015–2016', 'Live action', 'Peggy Carter takes on secret missions in post-war America.'],
  ['Daredevil', 'Netflix', '2015–2018', 'Live action', "Matt Murdock, blind lawyer by day, defends Hell's Kitchen by night."],
  ['Jessica Jones', 'Netflix', '2015–2019', 'Live action', 'A super-strong private investigator against the mind-controlling Kilgrave.'],
  ['Luke Cage', 'Netflix', '2016–2018', 'Live action', 'A bulletproof hero for Harlem.'],
  ['Iron Fist', 'Netflix', '2017–2018', 'Live action', 'Danny Rand comes home to New York with a glowing fist.'],
  ['The Defenders', 'Netflix', '2017', 'Live action', "The four Netflix heroes team up against the Hand."],
  ['Inhumans', 'ABC', '2017', 'Live action', "The royal family of Attilan ends up in Hawaii."],
  ['The Punisher', 'Netflix', '2017–2019', 'Live action', 'Frank Castle, after Daredevil season two.'],
  ['Runaways', 'Hulu', '2017–2019', 'Live action', 'Teenagers find out their parents are supervillains.'],
  ['Cloak & Dagger', 'Freeform', '2018–2019', 'Live action', 'Tandy and Tyrone get linked powers in New Orleans.'],
  ['WandaVision', 'Disney+', '2021', 'Live action', 'Wanda and Vision live inside a sitcom in Westview.'],
  ['The Falcon and the Winter Soldier', 'Disney+', '2021', 'Live action', 'Sam Wilson decides what to do with the shield.'],
  ['Loki', 'Disney+', '2021–2023', 'Live action', 'The Time Variance Authority arrests Loki.'],
  ['What If...?', 'Disney+', '2021–2024', 'Animated', 'The Watcher shows timelines where one thing went differently.'],
  ['Hawkeye', 'Disney+', '2021', 'Live action', 'Clint Barton and Kate Bishop, at Christmas.'],
  ['Moon Knight', 'Disney+', '2022', 'Live action', 'Marc Spector, Steven Grant and the moon god Khonshu.'],
  ['Ms. Marvel', 'Disney+', '2022', 'Live action', 'Kamala Khan, Avengers superfan from Jersey City.'],
  ['She-Hulk: Attorney at Law', 'Disney+', '2022', 'Live action', 'Jennifer Walters practises superhuman law.'],
  ['Secret Invasion', 'Disney+', '2023', 'Live action', 'Nick Fury finds Skrulls hiding everywhere.'],
  ['X-Men \u201997', 'Disney+', '2024–', 'Animated', 'Picks up right where the 90s cartoon ended.'],
  ['Echo', 'Disney+', '2024', 'Live action', "Maya Lopez goes home to Oklahoma."],
  ['Agatha All Along', 'Disney+', '2024', 'Live action', "Agatha Harkness walks the Witches' Road."],
  ['Your Friendly Neighborhood Spider-Man', 'Disney+', '2025–', 'Animated', "Peter Parker's first year as Spider-Man."],
  ['Daredevil: Born Again', 'Disney+', '2025–', 'Live action', 'Matt Murdock against Mayor Wilson Fisk.'],
  ['Ironheart', 'Disney+', '2025', 'Live action', 'Riri Williams builds her own armor.'],
  ['Eyes of Wakanda', 'Disney+', '2025', 'Animated', 'Wakandan warriors track down stolen vibranium across history.'],
  ['Marvel Zombies', 'Disney+', '2025', 'Animated', 'A handful of survivors against an undead Marvel universe.'],
  ['Wonder Man', 'Disney+', '2026', 'Live action', 'Simon Williams, a struggling actor with real powers to hide.'],
  ['VisionQuest', 'Disney+', '2026', 'Live action', 'Vision sets out to learn who he is after WandaVision.']
].map(([title, network, years, kind, hook], i) => ({ch: String(i + 2).padStart(2, '0'), id: 'tv-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, ''), title, network, years, kind, hook,
  era: +years.slice(0, 4) < 2013 ? 'Classic TV' : +years.slice(0, 4) < 2021 ? '2010s TV' : 'Disney+'}));

/* ---------- 2. Watch order tracker ---------- */
// Release order. The first IDs people saved (A1, B4...) came from this list.
const releaseFilms = [
  ['A','Iron Man',2008,'Tony Stark builds a suit in a cave. Stay for Nick Fury after the credits.'],
  ['A','The Incredible Hulk',2008,"Edward Norton's only turn as Bruce Banner."],
  ['A','Iron Man 2',2010,'Natasha Romanoff arrives, undercover as Natalie Rushman.'],
  ['A','Thor',2011,'Loki gets his start, and Hawkeye gets a cameo.'],
  ['A','Captain America: The First Avenger',2011,'World War II, the Red Skull and the Tesseract.'],
  ['A',"The Avengers",2012,'The Battle of New York.'],
  ['A','Iron Man 3',2013,'Tony deals with the fallout from New York.'],
  ['A','Thor: The Dark World',2013,'The Aether turns out to be the Reality Stone.'],
  ['A','Captain America: The Winter Soldier',2014,'Hydra is hiding inside S.H.I.E.L.D.'],
  ['A','Guardians of the Galaxy',2014,'The Orb holds the Power Stone.'],
  ['A','Avengers: Age of Ultron',2015,'Wanda Maximoff and Vision join up.'],
  ['A','Ant-Man',2015,'Scott Lang and the first trip into the Quantum Realm.'],
  ['B','Captain America: Civil War',2016,'The Sokovia Accords split the team. Spider-Man and Black Panther debut.'],
  ['B','Doctor Strange',2016,'The Eye of Agamotto hides the Time Stone.'],
  ['B','Guardians of the Galaxy Vol. 2',2017,"Peter Quill meets his father, Ego."],
  ['B','Spider-Man: Homecoming',2017,'Peter versus the Vulture.'],
  ['B','Thor: Ragnarok',2017,'Thor finds Hulk fighting on Sakaar.'],
  ['B','Black Panther',2018,"T'Challa takes the throne of Wakanda."],
  ['B','Avengers: Infinity War',2018,'Thanos collects all six stones.'],
  ['B','Ant-Man and the Wasp',2018,'Watch the mid-credits scene before the next one.'],
  ['B','Captain Marvel',2019,'Carol Danvers in the 1990s.'],
  ['B','Avengers: Endgame',2019,'The time heist.'],
  ['B','Spider-Man: Far From Home',2019,'Life after Endgame, and Mysterio.'],
  ['C','Black Widow',2021,"Natasha's own story, set after Civil War."],
  ['C','Shang-Chi and the Legend of the Ten Rings',2021,'Shang-Chi faces his father, Wenwu.'],
  ['C','Eternals',2021,'Immortal beings who have quietly lived on Earth for thousands of years.'],
  ['C','Spider-Man: No Way Home',2021,'The multiverse cracks open.'],
  ['C','Doctor Strange in the Multiverse of Madness',2022,'Strange against Wanda, across universes.'],
  ['C','Thor: Love and Thunder',2022,'Jane Foster picks up Mjolnir.'],
  ['C','Black Panther: Wakanda Forever',2022,"Wakanda after T'Challa, and Namor's Talokan."],
  ['D','Ant-Man and the Wasp: Quantumania',2023,'Kang the Conqueror, deep in the Quantum Realm.'],
  ['D','Guardians of the Galaxy Vol. 3',2023,"Rocket's origin story."],
  ['D','The Marvels',2023,'Carol, Monica and Kamala keep swapping places.'],
  ['D','Deadpool & Wolverine',2024,'The TVA drags Wade into the multiverse.'],
  ['D','Captain America: Brave New World',2025,"Sam Wilson's first movie as Captain America."],
  ['D','Thunderbolts*',2025,'A team of antiheroes, led by Yelena Belova.'],
  ['D','The Fantastic Four: First Steps',2025,"Marvel's First Family, in a retro-future 1960s."],
  ['D','Spider-Man: Brand New Day',2026,"Peter's next chapter after No Way Home."],
  ['D','Avengers: Doomsday',2026,'Doctor Doom arrives.']
].map(([side, title, year, note], i, all) => {
  const n = all.slice(0, i + 1).filter(f => f[0] === side).length;
  const phase = i < 6 ? 1 : i < 12 ? 2 : i < 23 ? 3 : i < 30 ? 4 : i < 36 ? 5 : 6;
  return {oldId: side + n, id: 'film-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), title, year, note, phase};
});

// Story order. Sides A to C follow Disney+'s timeline order for the Infinity Saga.
// Marvel's timeline after Endgame is less settled, so Side D stays in release order.
const storyOrder = {
  A: ['Captain America: The First Avenger', 'Captain Marvel', 'Iron Man', 'Iron Man 2', 'The Incredible Hulk', 'Thor', 'The Avengers'],
  B: ['Thor: The Dark World', 'Iron Man 3', 'Captain America: The Winter Soldier', 'Guardians of the Galaxy', 'Guardians of the Galaxy Vol. 2', 'Avengers: Age of Ultron', 'Ant-Man', 'Captain America: Civil War'],
  C: ['Black Widow', 'Black Panther', 'Spider-Man: Homecoming', 'Doctor Strange', 'Thor: Ragnarok', 'Ant-Man and the Wasp', 'Avengers: Infinity War', 'Avengers: Endgame']
};
const placed = Object.values(storyOrder).flat();
storyOrder.D = releaseFilms.map(f => f.title).filter(t => !placed.includes(t));
const films = Object.entries(storyOrder).flatMap(([side, titles]) =>
  titles.map((t, i) => ({...releaseFilms.find(f => f.title === t), side, track: side + (i + 1)})));

// Turn old position IDs (A1, B4...) into the permanent film IDs.
const oldIds = Object.fromEntries(releaseFilms.map(f => [f.oldId, f.id]));
const normIds = ids => [...new Set((ids || []).map(id => oldIds[id] || id))];
store.set('longbox-watched', normIds(store.get('longbox-watched', [])));

// Shared by every page, so account sync works wherever someone signs in.
window.LB = Object.assign(window.LB || {}, {
  watched: () => store.get('longbox-watched', []),
  quizResult: kind => store.get('longbox-' + kind, null),
  normIds,
  titleOf: id => (releaseFilms.find(f => f.id === id) || shows.find(x => x.id === id))?.title,
  setWatched: ids => { store.set('longbox-watched', normIds(ids)); dispatchEvent(new Event('lb-watched')); }
});
if (on('nFilms')) $('nFilms').textContent = films.length;

if (on('tracks')) {
let watched = new Set(store.get('longbox-watched', []));
let side = 'A';

const drawTracks = () => {
  $('tracks').innerHTML = films.filter(f => f.side === side).map(f => `
    <li><label for="w-${f.id}">
      <input type="checkbox" id="w-${f.id}" data-id="${f.id}" ${watched.has(f.id) ? 'checked' : ''}>
      <span class="n">${f.track}</span>
      <span class="t">${esc(f.title)}<span class="note">${esc(f.note)}</span></span>
      <span class="y">${f.year}</span>
    </label></li>`).join('');
};
const drawMeter = () => {
  $('wCount').textContent = films.filter(f => watched.has(f.id)).length;
  const next = films.find(f => !watched.has(f.id));
  $('upNext').innerHTML = next
    ? `Up next: <button type="button" data-next="${next.id}" data-side="${next.side}">${esc(next.title)}</button>`
    : 'Every movie watched. That is the whole MCU.';
  const tvGot = shows.filter(s => watched.has(s.id)).length;
  const phases = ['One', 'Two', 'Three', 'Four', 'Five', 'Six'];
  $('bars').innerHTML = phases.map((p, i) => {
    const inPhase = films.filter(f => f.phase === i + 1);
    const got = inPhase.filter(f => watched.has(f.id)).length, all = inPhase.length, name = 'Phase ' + p;
    return `<div class="bar"><span>${name}<em>${got}/${all}</em></span><i><b style="width:${got / all * 100}%"></b></i></div>`;
  }).join('') + `<a class="bar tvbar" href="tv.html"><span>TV shows<em>${tvGot}/${shows.length}</em></span><i><b style="width:${tvGot / shows.length * 100}%"></b></i></a>`;
};
$('tracks').addEventListener('change', e => {
  const id = e.target.dataset.id;
  if (!id) return;
  e.target.checked ? watched.add(id) : watched.delete(id);
  store.set('longbox-watched', [...watched]);
  window.LB?.onWatched?.([...watched]);
  drawMeter();
});
const setSide = s => {
  side = s;
  document.querySelectorAll('.sides button').forEach(x => x.setAttribute('aria-selected', x.dataset.side === s));
  drawTracks();
};
document.querySelectorAll('.sides button').forEach(b => b.addEventListener('click', () => setSide(b.dataset.side)));
$('upNext').addEventListener('click', e => {
  const b = e.target.closest('[data-next]'); if (!b) return;
  setSide(b.dataset.side);
  const box = $('w-' + b.dataset.next);
  box.focus({preventScroll: true});
  box.closest('li').scrollIntoView({block: 'center'});
});
// Clearing can be undone for a few seconds, so a stray tap never wipes someone's list.
let undo = null, undoTimer;
const saveAll = () => { store.set('longbox-watched', [...watched]); drawTracks(); drawMeter(); window.LB?.onWatched?.([...watched]); };
const endUndo = () => { undo = null; $('resetW').textContent = 'Clear my ticks'; };
$('resetW').addEventListener('click', () => {
  clearTimeout(undoTimer);
  if (undo) { undo.forEach(id => watched.add(id)); endUndo(); saveAll(); return; }
  const had = films.filter(f => watched.has(f.id)).map(f => f.id);
  if (!had.length) return;
  had.forEach(id => watched.delete(id));
  undo = had; $('resetW').textContent = `Undo (put back ${had.length})`;
  undoTimer = setTimeout(endUndo, 10000);
  saveAll();
});
addEventListener('lb-watched', () => { watched = new Set(store.get('longbox-watched', [])); drawTracks(); drawMeter(); });
// Open on the side the visitor has reached.
setSide((films.find(f => !watched.has(f.id)) || films[0]).side); drawMeter();
$('wTotal').textContent = films.length;
}


/* ---------- Road to Doomsday (doomsday page) ---------- */
// Comics reading order: [title, type, year, why, creators]
const comicTiers = [
  ['Start here', 'Easy first comics for new readers', [
    ['Marvels #1–4', 'Story', 1994, 'Marvel history from the 1940s to the 1970s, seen through a news photographer\'s eyes.', 'Kurt Busiek, Alex Ross'],
    ['Ultimate Spider-Man #1–7', 'Story', 2000, 'A fresh retelling of Peter Parker\'s start, made for new readers.', 'Brian Michael Bendis, Mark Bagley'],
    ['Hawkeye (2012)', 'Run', 2012, 'Clint Barton on his days off. Funny, stylish and the basis of the Disney+ show.', 'Matt Fraction, David Aja'],
    ['Ms. Marvel (2014)', 'Run', 2014, 'Kamala Khan becomes a hero in Jersey City.', 'G. Willow Wilson, Adrian Alphona'],
    ['Immortal Hulk (2018)', 'Run', 2018, 'The Hulk as a horror story, and one of the best modern runs.', 'Al Ewing, Joe Bennett']
  ]],
  ['Reading order', 'The classics, in publication order', [
    ['Fantastic Four #1–102', 'Run', 1961, 'The run that started the Marvel Age, including the Galactus Trilogy in #48–50.', 'Stan Lee, Jack Kirby'],
    ['Amazing Fantasy #15 and The Amazing Spider-Man #1–38', 'Run', 1962, 'Spider-Man\'s debut and his first great run.', 'Stan Lee, Steve Ditko'],
    ['The Avengers #1–4', 'Story', 1963, 'The team forms, and Captain America returns in #4.', 'Stan Lee, Jack Kirby'],
    ['The Amazing Spider-Man #121–122', 'Story', 1973, '"The Night Gwen Stacy Died."', 'Gerry Conway, Gil Kane'],
    ['Captain Marvel #25–34', 'Run', 1973, 'The first Thanos saga.', 'Jim Starlin'],
    ['Giant-Size X-Men #1', 'Story', 1975, 'The new X-Men: Storm, Wolverine, Nightcrawler and more.', 'Len Wein, Dave Cockrum'],
    ['Iron Man #120–128', 'Story', 1979, '"Demon in a Bottle", about Tony Stark\'s alcoholism.', 'David Michelinie, Bob Layton, John Romita Jr.'],
    ['X-Men #129–138', 'Story', 1980, 'The Dark Phoenix Saga.', 'Chris Claremont, John Byrne'],
    ['X-Men #141–142', 'Story', 1981, '"Days of Future Past."', 'Chris Claremont, John Byrne'],
    ['Daredevil #168–191', 'Run', 1981, 'Frank Miller\'s Daredevil, and the debut of Elektra.', 'Frank Miller, Klaus Janson'],
    ['Thor #337–382', 'Run', 1983, 'One of the great Thor runs, starting with Beta Ray Bill.', 'Walt Simonson'],
    ['Secret Wars #1–12', 'Event', 1984, 'Heroes and villains fight on Battleworld. Spider-Man gets his black suit.', 'Jim Shooter, Mike Zeck'],
    ['Daredevil #227–233', 'Story', 1986, '"Born Again": Kingpin takes Matt Murdock\'s life apart.', 'Frank Miller, David Mazzucchelli'],
    ['Kraven\'s Last Hunt', 'Story', 1987, 'A dark, classic Spider-Man story.', 'J. M. DeMatteis, Mike Zeck'],
    ['The Infinity Gauntlet #1–6', 'Event', 1991, 'Thanos gathers the gems. The story behind Infinity War.', 'Jim Starlin, George Pérez, Ron Lim'],
    ['New X-Men #114–154', 'Run', 2001, 'A bold reinvention of the X-Men.', 'Grant Morrison, Frank Quitely and others'],
    ['Captain America #1–14', 'Story', 2005, 'The Winter Soldier story the second Cap movie is based on.', 'Ed Brubaker, Steve Epting'],
    ['Civil War #1–7', 'Event', 2006, 'Heroes split over registration, the story behind the movie.', 'Mark Millar, Steve McNiven'],
    ['Black Panther (2016)', 'Run', 2016, 'T\'Challa struggles to rule Wakanda.', 'Ta-Nehisi Coates, Brian Stelfreeze'],
    ['House of X and Powers of X', 'Event', 2019, 'The X-Men build a mutant nation. A modern landmark.', 'Jonathan Hickman, Pepe Larraz, R. B. Silva']
  ]],
  ['Before Doomsday', 'The Doctor Doom and multiverse comics behind the movie', [
    ['Doctor Strange and Doctor Doom: Triumph and Torment', 'Story', 1989, 'The best look inside Doctor Doom\'s head.', 'Roger Stern, Mike Mignola'],
    ['Thunderbolts #1', 'Story', 1997, 'Read it without spoilers. The last page is famous.', 'Kurt Busiek, Mark Bagley'],
    ['Fantastic Four (2009–2012)', 'Run', 2009, 'Reed, Sue, Franklin and Valeria, and the setup for Hickman\'s big story.', 'Jonathan Hickman and others'],
    ['Avengers and New Avengers (2012–2015)', 'Run', 2012, 'Incursions start destroying universes, leading straight into Secret Wars.', 'Jonathan Hickman and others'],
    ['Secret Wars #1–9', 'Event', 2015, 'Doctor Doom rebuilds the multiverse as Battleworld.', 'Jonathan Hickman, Esad Ribić']
  ]]
];
const filmId = t => releaseFilms.find(f => f.title === t)?.id;
const showId = t => shows.find(s => s.title === t)?.id;
const swId = t => 'sw-' + t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// Picked for Doomsday's cast and the multiverse story. [title, type, year, why]
// Fox films keep the same IDs they had as "extras", so earlier ticks still count.
const foxId = (t, y) => swId(t + ' ' + y);
const doomTiers = [
  ['Foundations', 'Watch before the essentials, if you have not seen them', [
    ['Iron Man', 'Movie', 2008, 'Needed for The Avengers: where the MCU begins.'],
    ['The Incredible Hulk', 'Movie', 2008, 'Needed for The Avengers: Bruce Banner\'s story.'],
    ['Iron Man 2', 'Movie', 2010, 'Needed for The Avengers: Black Widow and S.H.I.E.L.D. step in.'],
    ['Thor', 'Movie', 2011, 'Needed for The Avengers and Loki: Thor and Loki\'s rivalry starts here.'],
    ['Captain America: The First Avenger', 'Movie', 2011, 'Needed for The Avengers: Steve Rogers, Bucky and the Tesseract.'],
    ['Captain America: The Winter Soldier', 'Movie', 2014, 'Needed for Infinity War and Thunderbolts*: Bucky becomes the Winter Soldier.'],
    ['Guardians of the Galaxy', 'Movie', 2014, 'Needed for Infinity War: the Guardians and the first look at Thanos\'s plan.'],
    ['Avengers: Age of Ultron', 'Movie', 2015, 'Needed for Infinity War: Vision, Wanda and the Mind Stone.'],
    ['Ant-Man', 'Movie', 2015, 'Needed for Endgame: Scott Lang and the Quantum Realm.'],
    ['Captain America: Civil War', 'Movie', 2016, 'Needed for Infinity War: why the Avengers are split up.'],
    ['Doctor Strange', 'Movie', 2016, 'Needed for Infinity War: Strange and the Time Stone.'],
    ['Spider-Man: Homecoming', 'Movie', 2017, 'Needed for Infinity War: Peter Parker joins the story.'],
    ['Thor: Ragnarok', 'Movie', 2017, 'Needed for Infinity War: what happens to Thor, Hulk and Asgard.'],
    ['Black Panther', 'Movie', 2018, 'Needed for Infinity War: Wakanda, where the big battle happens.'],
    ['Ant-Man and the Wasp', 'Movie', 2018, 'Needed for Endgame: the Quantum Realm becomes the key.'],
    ['Captain Marvel', 'Movie', 2019, 'Needed for Endgame: who Carol Danvers is.'],
    ['Black Widow', 'Movie', 2021, 'Needed for Thunderbolts*: meet Yelena and Red Guardian.'],
    ['The Falcon and the Winter Soldier', 'Series', 2021, 'Needed for Brave New World and Thunderbolts*: Sam takes up the shield, and John Walker becomes U.S. Agent.']
  ]],
  ['Essential', 'The heart of the story', [
    ['X-Men', 'Movie', 2000, 'Meet Patrick Stewart\'s Xavier and Ian McKellen\'s Magneto, part of the X-Men cast in Doomsday.', foxId('X-Men', 2000)],
    ['X2', 'Movie', 2003, 'Cyclops, Mystique and Nightcrawler, who are all in the Doomsday cast.', foxId('X2', 2003)],
    ['The Avengers', 'Movie', 2012, 'The team comes together, and Loki\'s first big scheme.'],
    ['Deadpool', 'Movie', 2016, 'Wade Wilson\'s origin, which Deadpool & Wolverine builds on.', foxId('Deadpool', 2016)],
    ['Logan', 'Movie', 2017, 'Wolverine and Xavier\'s farewell, which Deadpool & Wolverine picks up from.', foxId('Logan', 2017)],
    ['Avengers: Infinity War', 'Movie', 2018, 'The last great Avengers team-up begins.'],
    ['Avengers: Endgame', 'Movie', 2019, 'How the Infinity Saga ends, and where the multiverse story starts.'],
    ['Loki (season 1)', 'Series', 2021, 'The TVA, the Sacred Timeline and the start of the multiverse.', showId('Loki')],
    ['Loki (season 2)', 'Series', 2023, 'How Loki ends up holding the timelines together.'],
    ['Deadpool & Wolverine', 'Movie', 2024, 'The Fox X-Men universe crashes into the MCU, and Channing Tatum\'s Gambit finally appears.'],
    ['Captain America: Brave New World', 'Movie', 2025, 'Sam Wilson\'s first movie as Captain America.'],
    ['Thunderbolts*', 'Movie', 2025, 'Bucky, Yelena and a brand-new team, all in the Doomsday cast.'],
    ['The Fantastic Four: First Steps', 'Movie', 2025, 'Marvel\'s First Family, and the setup for Doctor Doom.']
  ]],
  ['Recommended', 'Who is coming back', [
    ['Deadpool 2', 'Movie', 2018, 'More Wade before Deadpool & Wolverine.', foxId('Deadpool 2', 2018)],
    ['Shang-Chi and the Legend of the Ten Rings', 'Movie', 2021, 'Simu Liu\'s Shang-Chi, who is in the Doomsday cast.'],
    ['Spider-Man: No Way Home', 'Movie', 2021, 'How the multiverse cracks open.'],
    ['Doctor Strange in the Multiverse of Madness', 'Movie', 2022, 'Incursions, and Patrick Stewart\'s Xavier in the MCU.'],
    ['Black Panther: Wakanda Forever', 'Movie', 2022, 'Shuri, M\'Baku and Namor, all in the Doomsday cast.'],
    ['Ant-Man and the Wasp: Quantumania', 'Movie', 2023, 'Paul Rudd\'s Ant-Man, who is also in the Doomsday cast.'],
    ['The Marvels', 'Movie', 2023, 'Its mid-credits scene brings Kelsey Grammer\'s Beast into the MCU.']
  ]],
  ['Deep cuts', 'Optional, for the full picture', [
    ['X-Men: The Last Stand', 'Movie', 2006, 'Kelsey Grammer\'s first turn as Beast.', foxId('X-Men: The Last Stand', 2006)],
    ['X-Men: Days of Future Past', 'Movie', 2014, 'Both generations of X-Men together.', foxId('X-Men: Days of Future Past', 2014)],
    ['What If...?', 'Series', 2021, 'Animated what-ifs across the multiverse.'],
    ['Spider-Man: Brand New Day', 'Movie', 2026, 'The last MCU movie before Doomsday.']
  ]]
];
const comicParts = comicTiers.map(([tag, name, items]) => [tag, name, items.map(([title, type, year, why, by]) =>
  ({title, type, year, why, by, id: 'comic-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}))]);
const doomParts = doomTiers.map(([tag, name, items]) => [tag, name, items.map(([title, type, year, why, id]) =>
  ({title, type, year, why, id: id || (type === 'Movie' ? filmId(title) : showId(title)) || swId(title)}))]);
const doomCore = doomParts.slice(0, 3).flatMap(p => p[2]);

if (on('swList')) {
const isComics = $('swList').dataset.kind === 'comics';
const parts = isComics ? comicParts : doomParts;
// "Essentials": the Start here picks for comics, the Essential tier for Doomsday.
const essentials = new Set((isComics ? comicTiers[0] : doomTiers[1])[2].map(i => i[0]));
const core = isComics ? parts.flatMap(p => p[2]) : doomCore;
let seen = new Set(store.get('longbox-watched', [])), mode = 'all';
// Doomsday planner: pick a pace, get a finish date.
const drawPace = on('pace') && (() => {
  const list = mode === 'ess' ? core.filter(i => essentials.has(i.title)) : core;
  const left = list.filter(i => !seen.has(i.id)).length;
  $('paceRow').hidden = !left;
  if (!left) return;
  const d = new Date();
  d.setDate(d.getDate() + Math.ceil(left * 7 / Number($('pace').value)));
  $('paceDate').textContent = d.toLocaleDateString(undefined, {month: 'long', day: 'numeric', year: 'numeric'});
});
if (drawPace) {
  $('pace').value = store.get('longbox-pace', 2);
  if (!$('pace').value) $('pace').value = 2;
  $('pace').addEventListener('change', () => { store.set('longbox-pace', Number($('pace').value)); drawPace(); });
}
const draw = () => {
  const got = core.filter(i => seen.has(i.id)).length, ess = core.filter(i => essentials.has(i.title)), essGot = ess.filter(i => seen.has(i.id)).length;
  $('swCount').textContent = got; $('swTotal').textContent = core.length;
  $('swBar').style.width = (got / core.length * 100) + '%';
  $('swEss').textContent = `${essGot} of ${ess.length} ${isComics ? 'start-here picks' : 'essentials'}`;
  const next = core.find(i => !seen.has(i.id));
  $('swNext').innerHTML = next ? `Up next: <b>${esc(next.title)}</b>` : 'You have finished the list.';
  if (drawPace) drawPace();
  const focused = $('swList').contains(document.activeElement) ? document.activeElement.id : null;
  $('swList').innerHTML = parts.map(([tag, name, items]) => {
    const rows = items.filter(i => (mode !== 'ess' || essentials.has(i.title)) && (mode !== 'left' || !seen.has(i.id)));
    if (!rows.length) return '';
    return `<section class="swpart"><h2><span>${tag}</span>${esc(name)}</h2><ol>${rows.map(i => `
      <li class="${seen.has(i.id) ? 'done' : ''}"><label for="s-${i.id}">
        <input type="checkbox" id="s-${i.id}" data-id="${i.id}" ${seen.has(i.id) ? 'checked' : ''}>
        <span class="swt"><span class="swn">${items.indexOf(i) + 1}</span><b>${esc(i.title)}</b>${i.why ? `<small>${esc(i.why)}${i.by ? ` <i class="by">${esc(i.by)}</i>` : ''}</small>` : ''}</span>
        <span class="swk ${i.type.toLowerCase()}">${i.type}</span><span class="swy">${i.year}</span>
      </label></li>`).join('')}</ol></section>`;
  }).join('') || '<p class="empty">Nothing left on this list. You are ready.</p>';
  // Redrawing would drop keyboard focus, so put it back where it was.
  if (focused) ($(focused) || $('swList').querySelector('input'))?.focus({preventScroll: true});
};
$('swList').addEventListener('change', e => {
  const id = e.target.dataset.id; if (!id) return;
  seen = new Set(store.get('longbox-watched', []));
  e.target.checked ? seen.add(id) : seen.delete(id);
  store.set('longbox-watched', [...seen]);
  window.LB?.onWatched?.([...seen]);
  draw();
});
$('swModes').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  mode = b.dataset.m;
  $('swModes').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
  draw();
});
addEventListener('lb-watched', () => { seen = new Set(store.get('longbox-watched', [])); draw(); });
draw();
}

/* ---------- Home: up next, and progress on the tracklist ---------- */
if (on('nowUp')) {
let last = null;
const sideName = {A: 'Side A', B: 'Side B', C: 'Side C', D: 'Side D'};
const drawHome = () => {
  const seen = new Set(store.get('longbox-watched', []));
  const lists = {films, shows, doom: doomCore, comics: comicParts.flatMap(p => p[2])};
  document.querySelectorAll('.sleeve [data-list]').forEach(el => {
    const list = lists[el.dataset.list], got = list.filter(i => seen.has(i.id)).length;
    el.dataset.all ??= el.textContent;
    el.textContent = got ? `${got} of ${list.length}` : el.dataset.all;
    el.classList.toggle('going', got > 0);
  });
  const got = films.filter(f => seen.has(f.id)).length, next = films.find(f => !seen.has(f.id));
  $('nowTrack').textContent = next ? next.track : '✓';
  $('nowLead').textContent = !next ? 'All four sides played' : got ? `Up next on ${sideName[next.side]}` : 'Start with this one';
  $('nowTitle').textContent = next ? next.title : 'You have seen every MCU movie';
  $('nowNote').textContent = next ? `${next.year}. ${next.note}` : 'The TV shows and the comics are waiting.';
  $('nowDone').hidden = !next;
  $('nowDone').textContent = got ? 'Watched it' : 'Already seen it';
  $('nowUndo').hidden = !last;
};
const put = seen => { store.set('longbox-watched', [...seen]); window.LB?.onWatched?.([...seen]); drawHome(); };
$('nowDone').addEventListener('click', () => {
  const seen = new Set(store.get('longbox-watched', [])), next = films.find(f => !seen.has(f.id));
  if (!next) return;
  seen.add(next.id); last = next.id; put(seen);
  if ($('nowDone').hidden) $('nowUndo').focus();
});
$('nowUndo').addEventListener('click', () => {
  const seen = new Set(store.get('longbox-watched', []));
  seen.delete(last); last = null; put(seen); $('nowDone').focus();
});
addEventListener('lb-watched', drawHome);
drawHome();
}

/* ---------- 3. Gauntlet blueprint + trivia (play page) ---------- */
if (on('glove')) {
// Gauntlet drawing (local coordinates, shifted right by 70 in the SVG).
{
  const fingers = [[127, 104, 34], [169, 64, 38], [211, 48, 38], [253, 72, 36]];
  const finger = ([x, top, w]) => {
    const h = w / 2, base = 202, len = base - top, s2 = top + len * .38, s3 = top + len * .7;
    return `<path class="o" d="M${x - h},${s2} V${top + h} A${h},${h} 0 0 1 ${x + h},${top + h} V${s2} Z"/>
      <path class="d" d="M${x - h + 6},${top + h + 2} Q${x},${top + h - 7} ${x + h - 6},${top + h + 2}"/>
      <rect class="o" x="${x - h - 1.5}" y="${s2 - 3}" width="${w + 3}" height="7" rx="3"/>
      <rect class="o" x="${x - h + 1}" y="${s2 + 4}" width="${w - 2}" height="${s3 - s2 - 7}" rx="6"/>
      <path class="d" d="M${x},${s2 + 9} V${s3 - 8} M${x - h + 6},${s2 + 9} V${s3 - 8}"/>
      <rect class="o" x="${x - h - 1.5}" y="${s3 - 3}" width="${w + 3}" height="7" rx="3"/>
      <rect class="o" x="${x - h}" y="${s3 + 4}" width="${w}" height="${base - s3}" rx="6"/>
      <circle class="d" cx="${x - h + 7}" cy="${s3 + 12}" r="2"/><circle class="d" cx="${x + h - 7}" cy="${s3 + 12}" r="2"/>`;
  };
  const knuckle = ([x]) => `<rect class="o" x="${x - 21}" y="194" width="42" height="34" rx="9"/>
    <path class="d" d="M${x},192 L${x + 16},202 V218 L${x},228 L${x - 16},218 V202 Z"/>`;
  const ticks = Array.from({length: 16}, (_, i) => {
    const a = i / 16 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    return `M${(190 + 31 * c).toFixed(1)},${(274 + 35 * s).toFixed(1)} L${(190 + 38 * c).toFixed(1)},${(274 + 42 * s).toFixed(1)}`;
  }).join(' ');
  const chevrons = Array.from({length: 8}, (_, i) => { const y = 404 + i * 16; return `M178,${y} L190,${y + 9} L202,${y}`; }).join(' ');
  const rivets = [146, 168, 190, 212, 234].map(x => `<circle class="d" cx="${x}" cy="356" r="2.4"/>`).join('');
  $('gloveArt').innerHTML = `
    <path class="c" d="M190,22 V566"/>
    <g transform="translate(272 268) rotate(42)">
      <path class="o" d="M-15,-60 V-94 A15,15 0 0 1 15,-94 V-60 Z"/>
      <path class="d" d="M-9,-92 Q0,-102 9,-92"/>
      <rect class="o" x="-18" y="-66" width="36" height="8" rx="3"/>
      <rect class="o" x="-17" y="-58" width="34" height="70" rx="9"/>
      <path class="d" d="M-11,-50 V4 M11,-50 V4"/>
    </g>
    ${fingers.map(finger).join('')}
    <path class="o" d="M104,214 C100,262 108,306 130,342 L250,342 C272,306 284,262 280,214 Z"/>
    <path class="h" d="M115,232 C113,270 120,304 138,332 M269,232 C271,270 264,304 246,332"/>
    ${fingers.map(([x]) => `<path class="d" d="M${x},228 Q${(x + 190) / 2},244 ${190 + (x - 190) * .3},234"/>`).join('')}
    <path class="d" d="M122,266 C130,298 140,320 152,336 M258,266 C250,298 240,320 228,336"/>
    ${fingers.map(knuckle).join('')}
    <ellipse class="o" cx="190" cy="274" rx="38" ry="42"/>
    <ellipse class="d" cx="190" cy="274" rx="31" ry="35"/>
    <path class="d" d="${ticks}"/>
    <path class="o" d="M130,340 L250,340 L246,372 L134,372 Z"/>
    ${rivets}
    <path class="o" d="M134,372 L246,372 L280,536 Q190,550 100,536 Z"/>
    <path class="d" d="M131,392 H249 M178,394 L174,536 M202,394 L206,544 M150,394 L126,532 M230,394 L254,532 M104,520 Q190,534 276,520"/>
    <path class="d" d="${chevrons}"/>
    <path class="h" d="M140,410 Q150,450 138,500 M240,410 Q230,450 242,500"/>`;
  $('tblock').innerHTML = `<g class="tb">
    <rect x="4" y="462" width="134" height="92"/>
    <path d="M4,486 H138 M4,508 H138 M4,530 H138 M78,508 V554"/>
    <text x="10" y="479">DWG LB-06 · GAUNTLET</text>
    <text x="10" y="501">LEFT HAND · BACK VIEW</text>
    <text x="10" y="523">SCALE 1:1</text><text x="84" y="523">REV A</text>
    <text x="10" y="546">DRAWN: TLB</text><text x="84" y="546">SHEET 1/1</text></g>`;
}

const stones = [
  {key:'space', name:'Space', label:'BLUE', color:'#2f7cf6', slot:[281,208,'k'], box:[420,40],
   pool: [['In The First Avenger, which villain takes the Tesseract from a church in Norway?', ['Red Skull', 'Arnim Zola', 'Baron Zemo', 'Ulysses Klaue']],
     ['What is the glowing blue cube that holds the Space Stone called?', ['The Tesseract', 'The Aether', 'The Orb', 'The Casket of Ancient Winters']],
     ['In Infinity War, who hands Thanos the Space Stone to save Thor?', ['Loki', 'Heimdall', 'Valkyrie', 'Hulk']]]},
  {key:'mind', name:'Mind', label:'YELLOW', color:'#f6c22b', slot:[260,274,'c'], box:[4,330],
   pool: [['Which character is brought to life with the Mind Stone set in his forehead?', ['Vision', 'Ultron', 'J.A.R.V.I.S.', 'Adam Warlock']],
     ['In The Avengers, what is the Mind Stone hidden inside?', ['Loki\'s scepter', 'Thor\'s hammer', 'Iron Man\'s arc reactor', 'Captain America\'s shield']],
     ['Who gets powers from the same Mind Stone experiments as Wanda?', ['Her brother, Pietro', 'Bucky Barnes', 'Yelena Belova', 'Helen Cho']]]},
  {key:'reality', name:'Reality', label:'RED', color:'#e0261b', slot:[239,208,'k'], box:[4,40],
   pool: [['The Reality Stone first shows up as a red, liquid weapon. What is it called?', ['The Aether', 'The Orb', 'The Darkhold', 'The Tesseract']],
     ['In The Dark World, whose body does the Aether enter?', ['Jane Foster', 'Darcy Lewis', 'Frigga', 'Sif']],
     ['After The Dark World, who is asked to look after the Aether?', ['The Collector', 'The Grandmaster', 'Nick Fury', 'The Ancient One']]]},
  {key:'power', name:'Power', label:'PURPLE', color:'#8b46d9', slot:[323,208,'k'], box:[420,120],
   pool: [['In Guardians of the Galaxy, who steals the Orb on Morag?', ['Peter Quill', 'Gamora', 'Rocket', 'Yondu']],
     ['Which villain sets the Power Stone in his hammer?', ['Ronan', 'Ego', 'Hela', 'Malekith']],
     ['Which planet guards the Power Stone after the first Guardians movie?', ['Xandar', 'Vormir', 'Sakaar', 'Titan']]]},
  {key:'time', name:'Time', label:'GREEN', color:'#2fbf62', slot:[369,238,'t'], box:[420,330],
   pool: [['Doctor Strange keeps the Time Stone inside what?', ['The Eye of Agamotto', 'The Cloak of Levitation', 'The Book of Cagliostro', 'The Sling Ring']],
     ['In Infinity War, how many futures does Doctor Strange look at?', ['14,000,605', '1,000,000', '3,000', '616']],
     ['In Endgame, who gives Bruce Banner the Time Stone in 2012?', ['The Ancient One', 'Wong', 'Doctor Strange', 'Mordo']]]},
  {key:'soul', name:'Soul', label:'ORANGE', color:'#f08a24', slot:[197,208,'k'], box:[4,150],
   pool: [['On which planet does Thanos trade a life for the Soul Stone?', ['Vormir', 'Titan', 'Xandar', 'Sakaar']],
     ['Who guards the Soul Stone?', ['Red Skull', 'The Collector', 'Ebony Maw', 'Ronan']],
     ['In Endgame, who travels with Clint to find the Soul Stone?', ['Natasha', 'Steve', 'Nebula', 'Scott']]]}
];
const slotShape = ([x, y, k], key) =>
  k === 'c' ? `<ellipse class="slot" id="s-${key}" cx="${x}" cy="${y}" rx="22" ry="26"/><ellipse class="gl" cx="${x - 7}" cy="${y - 9}" rx="6" ry="8"/>`
  : k === 't' ? `<circle class="slot" id="s-${key}" cx="${x}" cy="${y}" r="11"/><circle class="gl" cx="${x - 3}" cy="${y - 4}" r="3"/>`
  : `<rect class="slot" id="s-${key}" x="${x - 11}" y="${y - 13}" width="22" height="26" rx="8"/><ellipse class="gl" cx="${x - 4}" cy="${y - 6}" rx="3" ry="5"/>`;
$('slots').innerHTML = stones.map(s => slotShape(s.slot, s.key)).join('');
const drawCallouts = () => {
  $('callouts').innerHTML = stones.map(s => {
    const [bx, by] = s.box, [sx, sy] = s.slot, left = bx < 200;
    const lit = got.has(s.key);
    const fromX = left ? bx + 96 : bx;
    return `<g class="cl"><path d="M${fromX},${by + 19} L${sx},${sy}"/>
      <rect x="${bx}" y="${by}" width="96" height="38"/>
      <text x="${bx + 8}" y="${by + 16}">${lit ? s.name.toUpperCase() : s.label}</text>
      <text x="${bx + 8}" y="${by + 31}">${lit ? 'STONE' : 'GEM SLOT'}</text></g>`;
  }).join('');
};

let qi = 0;
const got = new Set();
const lightSlots = () => stones.forEach(s => {
  const el = $('s-' + s.key);
  el.classList.toggle('lit', got.has(s.key));
  el.style.fill = got.has(s.key) ? s.color : '';
});
// Each round draws one question per stone and shuffles the answers. In the data, the first answer is the right one.
const shuffle = list => list.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
const last = {};
const deal = () => stones.forEach(s => {
  const choices = s.pool.map((_, i) => i).filter(i => i !== last[s.key]);
  last[s.key] = choices[Math.floor(Math.random() * choices.length)];
  const [q, opts] = s.pool[last[s.key]];
  s.q = q; s.opts = shuffle(opts); s.a = s.opts.indexOf(opts[0]);
});
const showQ = () => {
  const s = stones[qi];
  $('qStep').textContent = `Stone ${qi + 1} of 6 · ${s.name}`;
  $('qScore').textContent = `${got.size} locked in`;
  $('qText').textContent = s.q;
  $('qFb').textContent = '';
  $('qNext').hidden = true;
  $('qOpts').innerHTML = s.opts.map((o, i) => `<button type="button" data-i="${i}">${esc(o)}</button>`).join('');
};
const finish = () => {
  const n = got.size;
  $('qStep').textContent = 'Blueprint complete';
  $('qScore').textContent = `${n} locked in`;
  $('qText').textContent = n === 6 ? 'All six stones. Try not to snap.' : `${n} of 6 stones. The Gauntlet still has empty slots.`;
  $('qOpts').innerHTML = '';
  $('qFb').textContent = '';
  $('qNext').textContent = 'Play again, new questions';
  $('qNext').hidden = false;
};
$('qOpts').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const s = stones[qi], pick = +b.dataset.i;
  $('qOpts').querySelectorAll('button').forEach((x, i) => {
    x.disabled = true;
    if (i === s.a) x.classList.add('right');
    else if (i === pick) x.classList.add('wrong');
  });
  if (pick === s.a) { got.add(s.key); $('qFb').textContent = `Correct. The ${s.name} Stone locks in.`; }
  else $('qFb').textContent = `Not quite. It's ${s.opts[s.a]}. That slot stays empty.`;
  lightSlots(); drawCallouts();
  $('powr').textContent = `${got.size} / 6`;
  $('qScore').textContent = `${got.size} locked in`;
  $('qNext').textContent = qi < 5 ? 'Next stone' : 'See the Gauntlet';
  $('qNext').hidden = false;
  $('qNext').focus();
});
$('qNext').addEventListener('click', () => {
  if ($('qNext').textContent === 'Play again, new questions') { qi = 0; got.clear(); lightSlots(); drawCallouts(); $('powr').textContent = '0 / 6'; deal(); showQ(); return; }
  qi++;
  if (qi >= 6) { finish(); return; }
  showQ();
  $('qOpts').querySelector('button').focus({preventScroll: true});
});
deal(); drawCallouts(); showQ();

}

/* ---------- 4. Character files ---------- */
// Movie view of each character: [series, debut movie, year, played by, [movies to watch]]
const onScreen = {
  'Iron Man': ['MCU', 'Iron Man', 2008, 'Robert Downey Jr.', ['Iron Man (2008)', 'The Avengers (2012)', 'Iron Man 3 (2013)', 'Avengers: Endgame (2019)']],
  'Hulk': ['MCU', 'The Incredible Hulk', 2008, 'Mark Ruffalo (Edward Norton in 2008)', ['The Incredible Hulk (2008)', 'The Avengers (2012)', 'Thor: Ragnarok (2017)']],
  'Black Widow': ['MCU', 'Iron Man 2', 2010, 'Scarlett Johansson', ['Iron Man 2 (2010)', 'Captain America: The Winter Soldier (2014)', 'Black Widow (2021)']],
  'Thor': ['MCU', 'Thor', 2011, 'Chris Hemsworth', ['Thor (2011)', 'Thor: Ragnarok (2017)', 'Avengers: Infinity War (2018)']],
  'Loki': ['MCU', 'Thor', 2011, 'Tom Hiddleston', ['Thor (2011)', 'The Avengers (2012)', 'Thor: Ragnarok (2017)']],
  'Hawkeye': ['MCU', 'Thor', 2011, 'Jeremy Renner', ['The Avengers (2012)', 'Avengers: Endgame (2019)']],
  'Captain America': ['MCU', 'Captain America: The First Avenger', 2011, 'Chris Evans', ['Captain America: The First Avenger (2011)', 'Captain America: The Winter Soldier (2014)', 'Captain America: Civil War (2016)', 'Avengers: Endgame (2019)']],
  'Bucky': ['MCU', 'Captain America: The First Avenger', 2011, 'Sebastian Stan', ['Captain America: The First Avenger (2011)', 'Captain America: The Winter Soldier (2014)', 'Thunderbolts* (2025)']],
  'Red Skull': ['MCU', 'Captain America: The First Avenger', 2011, 'Hugo Weaving', ['Captain America: The First Avenger (2011)', 'Avengers: Infinity War (2018)']],
  'Thanos': ['MCU', 'The Avengers', 2012, 'Josh Brolin (from 2014)', ['Guardians of the Galaxy (2014)', 'Avengers: Infinity War (2018)', 'Avengers: Endgame (2019)']],
  'Falcon': ['MCU', 'Captain America: The Winter Soldier', 2014, 'Anthony Mackie', ['Captain America: The Winter Soldier (2014)', 'Captain America: Civil War (2016)', 'Captain America: Brave New World (2025)']],
  'Scarlet Witch': ['MCU', 'Captain America: The Winter Soldier', 2014, 'Elizabeth Olsen', ['Avengers: Age of Ultron (2015)', 'Captain America: Civil War (2016)', 'Doctor Strange in the Multiverse of Madness (2022)']],
  'Star-Lord': ['MCU', 'Guardians of the Galaxy', 2014, 'Chris Pratt', ['Guardians of the Galaxy (2014)', 'Guardians of the Galaxy Vol. 2 (2017)', 'Guardians of the Galaxy Vol. 3 (2023)']],
  'Gamora': ['MCU', 'Guardians of the Galaxy', 2014, 'Zoe Saldaña', ['Guardians of the Galaxy (2014)', 'Avengers: Infinity War (2018)', 'Guardians of the Galaxy Vol. 3 (2023)']],
  'Rocket': ['MCU', 'Guardians of the Galaxy', 2014, 'Bradley Cooper (voice)', ['Guardians of the Galaxy (2014)', 'Avengers: Endgame (2019)', 'Guardians of the Galaxy Vol. 3 (2023)']],
  'Groot': ['MCU', 'Guardians of the Galaxy', 2014, 'Vin Diesel (voice)', ['Guardians of the Galaxy (2014)', 'Guardians of the Galaxy Vol. 2 (2017)', 'Avengers: Infinity War (2018)']],
  'Ultron': ['MCU', 'Avengers: Age of Ultron', 2015, 'James Spader', ['Avengers: Age of Ultron (2015)']],
  'Vision': ['MCU', 'Avengers: Age of Ultron', 2015, 'Paul Bettany', ['Avengers: Age of Ultron (2015)', 'Captain America: Civil War (2016)', 'Avengers: Infinity War (2018)']],
  'Ant-Man': ['MCU', 'Ant-Man', 2015, 'Paul Rudd', ['Ant-Man (2015)', 'Ant-Man and the Wasp (2018)', 'Avengers: Endgame (2019)']],
  'Wasp': ['MCU', 'Ant-Man', 2015, 'Evangeline Lilly (Hope) and Michelle Pfeiffer (Janet)', ['Ant-Man and the Wasp (2018)', 'Ant-Man and the Wasp: Quantumania (2023)']],
  'Black Panther': ['MCU', 'Captain America: Civil War', 2016, 'Chadwick Boseman', ['Captain America: Civil War (2016)', 'Black Panther (2018)', 'Avengers: Infinity War (2018)']],
  'Spider-Man': ['MCU', 'Captain America: Civil War', 2016, 'Tom Holland', ['Spider-Man: Homecoming (2017)', 'Spider-Man: Far From Home (2019)', 'Spider-Man: No Way Home (2021)']],
  'Doctor Strange': ['MCU', 'Doctor Strange', 2016, 'Benedict Cumberbatch', ['Doctor Strange (2016)', 'Spider-Man: No Way Home (2021)', 'Doctor Strange in the Multiverse of Madness (2022)']],
  'Killmonger': ['MCU', 'Black Panther', 2018, 'Michael B. Jordan', ['Black Panther (2018)']],
  'Captain Marvel': ['MCU', 'Captain Marvel', 2019, 'Brie Larson', ['Captain Marvel (2019)', 'Avengers: Endgame (2019)', 'The Marvels (2023)']],
  'Shang-Chi': ['MCU', 'Shang-Chi and the Legend of the Ten Rings', 2021, 'Simu Liu', ['Shang-Chi and the Legend of the Ten Rings (2021)']],
  'Daredevil': ['MCU', 'Spider-Man: No Way Home', 2021, 'Charlie Cox (Ben Affleck in 2003)', ['Daredevil (2003)', 'Spider-Man: No Way Home (2021)']],
  'Namor': ['MCU', 'Black Panther: Wakanda Forever', 2022, 'Tenoch Huerta Mejía', ['Black Panther: Wakanda Forever (2022)']],
  'Kang': ['MCU', 'Ant-Man and the Wasp: Quantumania', 2023, 'Jonathan Majors', ['Ant-Man and the Wasp: Quantumania (2023)']],
  'Ms. Marvel': ['MCU', 'The Marvels', 2023, 'Iman Vellani', ['The Marvels (2023)']],
  'Mister Fantastic': ['MCU', 'The Fantastic Four: First Steps', 2025, 'Pedro Pascal', ['Fantastic Four (2005)', 'The Fantastic Four: First Steps (2025)']],
  'Invisible Woman': ['MCU', 'The Fantastic Four: First Steps', 2025, 'Vanessa Kirby', ['Fantastic Four (2005)', 'The Fantastic Four: First Steps (2025)']],
  'The Thing': ['MCU', 'The Fantastic Four: First Steps', 2025, 'Ebon Moss-Bachrach', ['Fantastic Four (2005)', 'The Fantastic Four: First Steps (2025)']],
  'Silver Surfer': ['MCU', 'The Fantastic Four: First Steps', 2025, 'Julia Garner', ['Fantastic Four: Rise of the Silver Surfer (2007)', 'The Fantastic Four: First Steps (2025)']],
  'Galactus': ['MCU', 'The Fantastic Four: First Steps', 2025, 'Ralph Ineson', ['The Fantastic Four: First Steps (2025)']],
  'Wolverine': ['X-Men films', 'X-Men', 2000, 'Hugh Jackman', ['X-Men (2000)', 'X2 (2003)', 'Logan (2017)', 'Deadpool & Wolverine (2024)']],
  'Storm': ['X-Men films', 'X-Men', 2000, 'Halle Berry', ['X-Men (2000)', 'X2 (2003)', 'X-Men: Days of Future Past (2014)']],
  'Cyclops': ['X-Men films', 'X-Men', 2000, 'James Marsden (Tye Sheridan from 2016)', ['X-Men (2000)', 'X2 (2003)', 'X-Men: Apocalypse (2016)']],
  'Jean Grey': ['X-Men films', 'X-Men', 2000, 'Famke Janssen (Sophie Turner from 2016)', ['X-Men (2000)', 'X2 (2003)', 'Dark Phoenix (2019)']],
  'Professor X': ['X-Men films', 'X-Men', 2000, 'Patrick Stewart (James McAvoy from 2011)', ['X-Men (2000)', 'X-Men: First Class (2011)', 'Logan (2017)']],
  'Magneto': ['X-Men films', 'X-Men', 2000, 'Ian McKellen (Michael Fassbender from 2011)', ['X-Men (2000)', 'X2 (2003)', 'X-Men: First Class (2011)']],
  'Rogue': ['X-Men films', 'X-Men', 2000, 'Anna Paquin', ['X-Men (2000)', 'X2 (2003)']],
  'Mystique': ['X-Men films', 'X-Men', 2000, 'Rebecca Romijn (Jennifer Lawrence from 2011)', ['X-Men (2000)', 'X-Men: First Class (2011)', 'X-Men: Days of Future Past (2014)']],
  'Deadpool': ['X-Men films', 'X-Men Origins: Wolverine', 2009, 'Ryan Reynolds', ['Deadpool (2016)', 'Deadpool 2 (2018)', 'Deadpool & Wolverine (2024)']],
  'Gambit': ['X-Men films', 'X-Men Origins: Wolverine', 2009, 'Taylor Kitsch (Channing Tatum in 2024)', ['X-Men Origins: Wolverine (2009)', 'Deadpool & Wolverine (2024)']],
  'Green Goblin': ['Spider-Man films', 'Spider-Man', 2002, 'Willem Dafoe', ['Spider-Man (2002)', 'Spider-Man: No Way Home (2021)']],
  'Venom': ['Spider-Man films', 'Spider-Man 3', 2007, 'Tom Hardy (Topher Grace in 2007)', ['Venom (2018)', 'Venom: Let There Be Carnage (2021)', 'Venom: The Last Dance (2024)']],
  'Miles Morales': ['Spider-Man films', 'Spider-Man: Into the Spider-Verse', 2018, 'Shameik Moore (voice)', ['Spider-Man: Into the Spider-Verse (2018)', 'Spider-Man: Across the Spider-Verse (2023)']],
  'Spider-Gwen': ['Spider-Man films', 'Spider-Man: Into the Spider-Verse', 2018, 'Hailee Steinfeld (voice)', ['Spider-Man: Into the Spider-Verse (2018)', 'Spider-Man: Across the Spider-Verse (2023)']],
  'Blade': ['Other films', 'Blade', 1998, 'Wesley Snipes', ['Blade (1998)', 'Blade II (2002)', 'Deadpool & Wolverine (2024)']],
  'Kingpin': ['Other films', 'Daredevil', 2003, 'Michael Clarke Duncan (Vincent D\'Onofrio on TV)', ['Daredevil (2003)', 'Spider-Man: Into the Spider-Verse (2018)']],
  'Doctor Doom': ['Other films', 'Fantastic Four', 2005, 'Julian McMahon (Robert Downey Jr. in 2026)', ['Fantastic Four (2005)', 'Avengers: Doomsday (2026)']],
  'Ghost Rider': ['Other films', 'Ghost Rider', 2007, 'Nicolas Cage', ['Ghost Rider (2007)', 'Ghost Rider: Spirit of Vengeance (2012)']]
};

// Did-you-know facts swapped from comic trivia to movie facts.
const movieFacts = {
  'Captain America': 'In the MCU, Howard Stark builds his round vibranium shield.',
  'Bucky': 'In the MCU, Hydra brainwashes him into the Winter Soldier.',
  'Hulk': 'Lou Ferrigno, the Hulk of the 1970s TV show, voiced the Hulk in The Incredible Hulk (2008).',
  'Spider-Man': 'Three actors played Peter Parker together in Spider-Man: No Way Home (2021).',
  'Thor': 'Thor: Ragnarok (2017) was directed by Taika Waititi, who also voices Korg.',
  'Iron Man': 'His line "I am Iron Man" closes both Iron Man (2008) and, in a new way, Avengers: Endgame (2019).',
  'Daredevil': 'Charlie Cox\'s cameo in Spider-Man: No Way Home was his first MCU movie appearance.',
  'Scarlet Witch': 'WandaVision earned Elizabeth Olsen an Emmy nomination.',
  'Silver Surfer': 'In 2007, Doug Jones played him on set and Laurence Fishburne voiced him.',
  'Deadpool': 'His first movie version, in X-Men Origins: Wolverine (2009), had his mouth sewn shut.',
  'Invisible Woman': 'Jessica Alba played her in Fantastic Four (2005) and its 2007 sequel.',
  'Green Goblin': 'Willem Dafoe returned to the role 19 years later in Spider-Man: No Way Home (2021).',
  'Wolverine': 'Hugh Jackman played him for 24 years, from X-Men (2000) to Deadpool & Wolverine (2024).',
  'Venom': 'Topher Grace played Venom first, in Spider-Man 3 (2007).'
};

// [name, year, first issue, creators, colour, side]
const moreChars = [
  ['Mister Fantastic', 1961, 'Fantastic Four #1', 'Stan Lee, Jack Kirby', '#2a5caa', 'hero'],
  ['Invisible Woman', 1961, 'Fantastic Four #1', 'Stan Lee, Jack Kirby', '#3b7dd8', 'hero'],
  ['Groot', 1960, 'Tales to Astonish #13', 'Stan Lee, Jack Kirby, Dick Ayers', '#6b4a2a', 'hero'],
  ['Loki', 1962, 'Journey into Mystery #85', 'Stan Lee, Larry Lieber, Jack Kirby', '#1f6b3a', 'villain'],
  ['Doctor Doom', 1962, 'Fantastic Four #5', 'Stan Lee, Jack Kirby', '#2f5a3a', 'villain'],
  ['Cyclops', 1963, 'The X-Men #1', 'Stan Lee, Jack Kirby', '#1f3f8a', 'hero'],
  ['Jean Grey', 1963, 'The X-Men #1', 'Stan Lee, Jack Kirby', '#2e8b4a', 'hero'],
  ['Professor X', 1963, 'The X-Men #1', 'Stan Lee, Jack Kirby', '#4a4f5a', 'hero'],
  ['Magneto', 1963, 'The X-Men #1', 'Stan Lee, Jack Kirby', '#9e1b32', 'villain'],
  ['Doctor Strange', 1963, 'Strange Tales #110', 'Stan Lee, Steve Ditko', '#b3231b', 'hero'],
  ['Wasp', 1963, 'Tales to Astonish #44', 'Stan Lee, Ernie Hart, Jack Kirby', '#d9a21a', 'hero'],
  ['Green Goblin', 1964, 'The Amazing Spider-Man #14', 'Stan Lee, Steve Ditko', '#4f8f2f', 'villain'],
  ['Kang', 1964, 'The Avengers #8', 'Stan Lee, Jack Kirby', '#2a6b8a', 'villain'],
  ['Galactus', 1966, 'Fantastic Four #48', 'Stan Lee, Jack Kirby', '#5b3a8c', 'villain'],
  ['Kingpin', 1967, 'The Amazing Spider-Man #50', 'Stan Lee, John Romita Sr.', '#6b4fa0', 'villain'],
  ['Captain Marvel', 1968, 'Marvel Super-Heroes #13', 'Roy Thomas, Gene Colan', '#c8102e', 'hero'],
  ['Ultron', 1968, 'The Avengers #54', 'Roy Thomas, John Buscema', '#7f8da0', 'villain'],
  ['Vision', 1968, 'The Avengers #57', 'Roy Thomas, John Buscema', '#b3231b', 'hero'],
  ['Falcon', 1969, 'Captain America #117', 'Stan Lee, Gene Colan', '#c8102e', 'hero'],
  ['Ghost Rider', 1972, 'Marvel Spotlight #5', 'Roy Thomas, Gary Friedrich, Mike Ploog', '#e07b24', 'hero'],
  ['Thanos', 1973, 'Iron Man #55', 'Jim Starlin, Mike Friedrich', '#6b3fa0', 'villain'],
  ['Shang-Chi', 1973, 'Special Marvel Edition #15', 'Steve Englehart, Jim Starlin', '#c8102e', 'hero'],
  ['Blade', 1973, 'The Tomb of Dracula #10', 'Marv Wolfman, Gene Colan', '#2b2b30', 'hero'],
  ['Killmonger', 1973, 'Jungle Action #6', 'Don McGregor, Rich Buckler', '#8a6a1a', 'villain'],
  ['Wolverine', 1974, 'The Incredible Hulk #181', 'Roy Thomas, Len Wein, John Romita Sr.', '#e0b020', 'hero'],
  ['Storm', 1975, 'Giant-Size X-Men #1', 'Len Wein, Dave Cockrum', '#2b2b38', 'hero'],
  ['Gamora', 1975, 'Strange Tales #180', 'Jim Starlin', '#3f8a5a', 'hero'],
  ['Star-Lord', 1976, 'Marvel Preview #4', 'Steve Englehart, Steve Gan', '#a8361d', 'hero'],
  ['Rocket', 1976, 'Marvel Preview #7', 'Bill Mantlo, Keith Giffen', '#d9771a', 'hero'],
  ['Mystique', 1978, 'Ms. Marvel #16', 'Chris Claremont, Dave Cockrum', '#2b5fb8', 'villain'],
  ['Ant-Man', 1979, 'The Avengers #181', 'David Michelinie, John Byrne', '#b3231b', 'hero'],
  ['Rogue', 1981, 'Avengers Annual #10', 'Chris Claremont, Michael Golden', '#2f8a4a', 'hero'],
  ['Venom', 1988, 'The Amazing Spider-Man #300', 'David Michelinie, Todd McFarlane', '#151313', 'villain'],
  ['Gambit', 1990, 'The Uncanny X-Men #266', 'Chris Claremont, Mike Collins', '#a8237a', 'hero'],
  ['Miles Morales', 2011, 'Ultimate Fallout #4', 'Brian Michael Bendis, Sara Pichelli', '#1d1c22', 'hero'],
  ['Ms. Marvel', 2013, 'Captain Marvel #14', 'Sana Amanat, Stephen Wacker, G. Willow Wilson, Adrian Alphona', '#2a4fb8', 'hero'],
  ['Spider-Gwen', 2014, 'Edge of Spider-Verse #2', 'Jason Latour, Robbi Rodriguez', '#e04a8a', 'hero'],
  ['Red Skull', 1941, 'Captain America Comics #1', 'Joe Simon, Jack Kirby', '#9e1b1b', 'villain']
];

// name: [real name, powers, [[read, why]], on screen, did you know]
const moreFiles = {
  'Mister Fantastic': ['Reed Richards', 'Can stretch his body into any shape, and is one of the smartest people alive.',
    [['Fantastic Four #1 (1961)', 'The cosmic-ray flight that made the team.'], ['Fantastic Four (2009)', 'Jonathan Hickman\'s run, big on science and family.']],
    'Pedro Pascal in The Fantastic Four: First Steps (2025). Ioan Gruffudd played him in 2005.', 'He leads Marvel\'s First Family, the team that started the Marvel Age.'],
  'Invisible Woman': ['Sue Storm', 'Turns invisible and makes powerful force fields.',
    [['Fantastic Four #1 (1961)', 'The debut.'], ['Fantastic Four #22 (1963)', 'She learns to make force fields.']],
    'Vanessa Kirby in The Fantastic Four: First Steps (2025). Jessica Alba played her in 2005.', 'She was called the Invisible Girl until 1985, when she became the Invisible Woman.'],
  'Groot': ['Groot', 'A living tree who can regrow himself. He can only say "I am Groot."',
    [['Tales to Astonish #13 (1960)', 'His debut, as a monster from another planet.'], ['Guardians of the Galaxy (2008)', 'Dan Abnett and Andy Lanning\'s team, the one the movies are based on.']],
    'Voiced by Vin Diesel, starting with Guardians of the Galaxy (2014).', 'He started out as a monster who wanted to take Earth\'s trees, years before the Guardians.'],
  'Loki': ['Loki Laufeyson', 'God of mischief: magic, illusions and shapeshifting.',
    [['Journey into Mystery #85 (1962)', 'The debut.'], ['Loki: Agent of Asgard (2014)', 'Al Ewing\'s series about Loki trying to change his story.']],
    'Tom Hiddleston, from Thor (2011) to the Loki series (2021–2023).', 'He is Thor\'s adopted brother, the son of the frost giant Laufey.'],
  'Doctor Doom': ['Victor von Doom', 'Genius inventor and sorcerer in armor, and the ruler of the small country Latveria.',
    [['Fantastic Four #5 (1962)', 'The debut.'], ['Doctor Strange and Doctor Doom: Triumph and Torment (1989)', 'Doom goes to Hell to save his mother\'s soul.']],
    'Robert Downey Jr. in Avengers: Doomsday (2026).', 'He hides his face behind his mask because of a scar he cannot stand to see.'],
  'Cyclops': ['Scott Summers', 'Fires powerful optic blasts from his eyes. A born tactician.',
    [['The X-Men #1 (1963)', 'The first X-Men team.'], ['Astonishing X-Men (2004)', 'Joss Whedon and John Cassaday\'s run, with Scott leading the team.']],
    'James Marsden in X-Men (2000), and Tye Sheridan from X-Men: Apocalypse (2016).', 'His visor is made of ruby quartz, the one thing that can hold back his optic blasts.'],
  'Jean Grey': ['Jean Grey', 'Telepathy and telekinesis, and later the cosmic power of the Phoenix Force.',
    [['The X-Men #101 (1976)', 'Jean becomes the Phoenix.'], ['The Uncanny X-Men #129–138 (1980)', 'The Dark Phoenix Saga.']],
    'Famke Janssen in X-Men (2000), and Sophie Turner from X-Men: Apocalypse (2016).', 'Her first codename was Marvel Girl.'],
  'Professor X': ['Charles Xavier', 'The world\'s most powerful telepath, who founded the X-Men.',
    [['The X-Men #1 (1963)', 'His school opens.'], ['X-Men: God Loves, Man Kills (1982)', 'Chris Claremont and Brent Anderson\'s story about prejudice.']],
    'Patrick Stewart in X-Men (2000) and James McAvoy in X-Men: First Class (2011).', 'Patrick Stewart played him again in Doctor Strange in the Multiverse of Madness (2022).'],
  'Magneto': ['Max Eisenhardt, also called Erik Lehnsherr', 'Controls magnetism and metal.',
    [['The X-Men #1 (1963)', 'His first fight with the X-Men.'], ['X-Men: Magneto Testament (2008)', 'Greg Pak\'s story of his childhood.']],
    'Ian McKellen in X-Men (2000) and Michael Fassbender in X-Men: First Class (2011).', 'In the comics he is a Holocaust survivor, which shapes his fight to protect mutants.'],
  'Doctor Strange': ['Stephen Strange', 'Sorcerer Supreme: spells, portals and protecting Earth from magical threats.',
    [['Strange Tales #110 (1963)', 'The debut.'], ['Doctor Strange: The Oath (2006)', 'Brian K. Vaughan and Marcos Martin\'s mystery.']],
    'Benedict Cumberbatch, starting with Doctor Strange (2016).', 'He was a brilliant, arrogant surgeon until a car crash ruined his hands.'],
  'Wasp': ['Janet van Dyne', 'Shrinks to insect size, flies, and fires energy stings.',
    [['Tales to Astonish #44 (1963)', 'The debut.'], ['The Avengers #1 (1963)', 'She gives the team its name.']],
    'Michelle Pfeiffer played Janet, and Evangeline Lilly played her daughter Hope as the Wasp.', 'She is a founding Avenger and named the team in its first issue.'],
  'Green Goblin': ['Norman Osborn', 'Super-strength from a formula, a goblin glider and pumpkin bombs.',
    [['The Amazing Spider-Man #14 (1964)', 'The debut.'], ['The Amazing Spider-Man #39–40 (1966)', 'His identity is revealed.']],
    'Willem Dafoe in Spider-Man (2002) and Spider-Man: No Way Home (2021).', 'Norman Osborn later ran his own team, the Dark Avengers.'],
  'Kang': ['Nathaniel Richards', 'A conqueror from the far future armed with advanced time travel tech.',
    [['The Avengers #8 (1964)', 'The debut.'], ['Avengers Forever (1998)', 'Kurt Busiek and Carlos Pacheco\'s time-travel epic.']],
    'Jonathan Majors in Loki (2021) and Ant-Man and the Wasp: Quantumania (2023).', 'Kang has many versions of himself across time, and some of them fight each other.'],
  'Galactus': ['Galan', 'A cosmic giant with the Power Cosmic who must consume planets to survive.',
    [['Fantastic Four #48–50 (1966)', 'The Galactus Trilogy.']],
    'Ralph Ineson in The Fantastic Four: First Steps (2025).', 'He was the last survivor of the universe that existed before ours.'],
  'Kingpin': ['Wilson Fisk', 'A crime boss whose size is mostly muscle, with a brilliant criminal mind.',
    [['The Amazing Spider-Man #50 (1967)', 'The debut.'], ['Daredevil #227–233 (1986)', '"Born Again", where he takes Matt Murdock\'s life apart.']],
    'Vincent D\'Onofrio in Netflix\'s Daredevil (2015), Hawkeye (2021) and Daredevil: Born Again (2025).', 'He began as a Spider-Man villain before Frank Miller made him Daredevil\'s archenemy.'],
  'Captain Marvel': ['Carol Danvers', 'Flight, super-strength and energy blasts from her half-Kree DNA.',
    [['Marvel Super-Heroes #13 (1968)', 'Her debut as an Air Force officer.'], ['Ms. Marvel #1 (1977)', 'Her first costumed series.'], ['Captain Marvel (2012)', 'Kelly Sue DeConnick\'s run, where she takes the Captain Marvel name.']],
    'Brie Larson in Captain Marvel (2019) and The Marvels (2023).', 'She went by Ms. Marvel, Binary and Warbird before taking the Captain Marvel name in 2012.'],
  'Ultron': ['Ultron', 'A robot that keeps rebuilding and upgrading itself, with a body of nearly unbreakable adamantium.',
    [['The Avengers #54 (1968)', 'The debut.'], ['Ultron Unlimited, Avengers #19–22 (1999)', 'Kurt Busiek and George Pérez\'s classic.']],
    'James Spader in Avengers: Age of Ultron (2015).', 'In the comics, Hank Pym built him, not Tony Stark.'],
  'Vision': ['Vision', 'A synthetic man who can change his density, fly and fire solar beams.',
    [['The Avengers #57 (1968)', 'The debut.'], ['The Vision (2015)', 'Tom King and Gabriel Hernandez Walta\'s story of his android family.']],
    'Paul Bettany, from Avengers: Age of Ultron (2015) to WandaVision (2021).', 'In the comics, Ultron built him to destroy the Avengers, and he joined them instead.'],
  'Falcon': ['Sam Wilson', 'Flies with a winged harness and is linked to his falcon, Redwing.',
    [['Captain America #117 (1969)', 'The debut.'], ['Captain America: Sam Wilson (2015)', 'Nick Spencer\'s series about Sam carrying the shield.']],
    'Anthony Mackie, from The Winter Soldier (2014) to Captain America: Brave New World (2025).', 'He is one of the first African American superheroes in mainstream comics, and took up the shield in the comics in 2014.'],
  'Ghost Rider': ['Johnny Blaze', 'A stunt rider bonded to a demon: flaming skull, hellfire and a burning motorcycle.',
    [['Marvel Spotlight #5 (1972)', 'The debut.']],
    'Nicolas Cage in Ghost Rider (2007).', 'Johnny Blaze sold his soul to try to save his mentor\'s life.'],
  'Thanos': ['Thanos', 'An Eternal from Titan with huge strength and a mind for strategy.',
    [['Iron Man #55 (1973)', 'The debut.'], ['The Infinity Gauntlet (1991)', 'Jim Starlin, George Pérez and Ron Lim\'s story behind Infinity War.']],
    'Josh Brolin, from Guardians of the Galaxy (2014) to Endgame (2019).', 'In the comics, he collected the Infinity Gems to impress Death herself.'],
  'Shang-Chi': ['Shang-Chi', 'A master of martial arts, and in the movie, wielder of the Ten Rings.',
    [['Special Marvel Edition #15 (1973)', 'The debut.'], ['Shang-Chi (2020)', 'Gene Luen Yang and Dike Ruan\'s series.']],
    'Simu Liu in Shang-Chi and the Legend of the Ten Rings (2021).', 'He was created during the 1970s kung fu craze.'],
  'Blade': ['Eric Brooks', 'Half-vampire hunter with vampire strength and none of their weaknesses to sunlight.',
    [['The Tomb of Dracula #10 (1973)', 'The debut.']],
    'Wesley Snipes in Blade (1998).', 'Blade (1998) was a hit years before the MCU began.'],
  'Killmonger': ['N\'Jadaka, also called Erik Killmonger', 'An elite soldier and strategist set on taking Wakanda\'s throne.',
    [['Jungle Action #6 (1973)', 'His debut in the "Panther\'s Rage" story.']],
    'Michael B. Jordan in Black Panther (2018).', 'In the comics, he grew up in Harlem after being exiled from Wakanda as a child.'],
  'Wolverine': ['James "Logan" Howlett', 'A healing factor, heightened senses and unbreakable adamantium claws.',
    [['The Incredible Hulk #181 (1974)', 'His first full appearance, fighting the Hulk.'], ['Wolverine #1–4 (1982)', 'Chris Claremont and Frank Miller\'s miniseries in Japan.'], ['Old Man Logan (2008)', 'Mark Millar and Steve McNiven\'s future story.']],
    'Hugh Jackman, from X-Men (2000) to Deadpool & Wolverine (2024).', 'His real name was not revealed until Origin (2001).'],
  'Storm': ['Ororo Munroe', 'Controls the weather: lightning, wind, rain and flight.',
    [['Giant-Size X-Men #1 (1975)', 'The new X-Men team.'], ['The Uncanny X-Men #201 (1985)', 'She wins leadership of the X-Men in a duel with Cyclops, without her powers.']],
    'Halle Berry in X-Men (2000). Alison Sealy-Smith voices her in X-Men \u201997.', 'Before joining the X-Men, she was worshipped as a goddess in Kenya.'],
  'Gamora': ['Gamora', 'A trained assassin with enhanced strength, speed and healing.',
    [['Strange Tales #180 (1975)', 'The debut.'], ['Guardians of the Galaxy (2008)', 'The team that inspired the movies.']],
    'Zoe Saldaña, from Guardians of the Galaxy (2014) to Vol. 3 (2023).', 'Thanos raised her as his adopted daughter.'],

  'Star-Lord': ['Peter Quill', 'A half-human outlaw with blasters, a jet-boot rocket pack and a helmet mask.',
    [['Marvel Preview #4 (1976)', 'The debut.'], ['Guardians of the Galaxy (2008)', 'Dan Abnett and Andy Lanning\'s team, the version the movies use.']],
    'Chris Pratt, from Guardians of the Galaxy (2014) to Vol. 3 (2023).', 'The first movie\'s 1970s mixtape soundtrack went to number one on the Billboard 200.'],
  'Rocket': ['Rocket Raccoon', 'A genetically altered raccoon with a genius for weapons and starships.',
    [['Marvel Preview #7 (1976)', 'The debut.'], ['Rocket Raccoon #1–4 (1985)', 'Bill Mantlo and Mike Mignola\'s miniseries.']],
    'Voiced by Bradley Cooper, from Guardians of the Galaxy (2014) to Vol. 3 (2023).', 'His name is a nod to the Beatles song "Rocky Raccoon".'],
  'Mystique': ['Raven Darkhölme', 'A shapeshifter who can look like anyone.',
    [['Ms. Marvel #16 (1978)', 'The debut.']],
    'Rebecca Romijn in X-Men (2000) and Jennifer Lawrence in X-Men: First Class (2011).', 'In the comics, she is Rogue\'s adoptive mother and Nightcrawler\'s mother.'],
  'Ant-Man': ['Scott Lang', 'Shrinks or grows using Pym Particles and talks to ants.',
    [['The Avengers #181 (1979)', 'The debut.'], ['Marvel Premiere #47 (1979)', 'He steals the Ant-Man suit to save his daughter.']],
    'Paul Rudd, starting with Ant-Man (2015).', 'Hank Pym was the first Ant-Man, in Tales to Astonish #35 (1962).'],
  'Rogue': ['Anna Marie', 'Absorbs the powers and memories of anyone she touches, plus flight and super-strength.',
    [['Avengers Annual #10 (1981)', 'The debut, as a villain.'], ['The Uncanny X-Men #171 (1983)', 'She joins the X-Men.']],
    'Anna Paquin in X-Men (2000).', 'Her flight and strength came from permanently absorbing Carol Danvers in her first appearance.'],
  'Venom': ['Eddie Brock, bonded to an alien symbiote', 'Spider-Man\'s powers, plus shapeshifting and webbing from the symbiote.',
    [['The Amazing Spider-Man #300 (1988)', 'His first full appearance.']],
    'Tom Hardy, in Venom (2018) and its sequels.', 'The black symbiote suit first showed up on Spider-Man in Secret Wars #8 (1984).'],
  'Gambit': ['Remy LeBeau', 'Charges objects, usually playing cards, with explosive kinetic energy.',
    [['The Uncanny X-Men #266 (1990)', 'The debut.']],
    'Taylor Kitsch in X-Men Origins: Wolverine (2009) and Channing Tatum in Deadpool & Wolverine (2024).', 'He grew up in New Orleans\' Thieves Guild.'],
  'Miles Morales': ['Miles Morales', 'Spider-powers plus a venom strike and camouflage.',
    [['Ultimate Fallout #4 (2011)', 'The debut.'], ['Miles Morales: Spider-Man (2018)', 'Saladin Ahmed\'s series.']],
    'Voiced by Shameik Moore in Spider-Man: Into the Spider-Verse (2018).', 'Into the Spider-Verse won the Oscar for Best Animated Feature.'],
  'Ms. Marvel': ['Kamala Khan', 'Shapeshifting in the comics; in the MCU, hard-light powers from a family bangle.',
    [['Captain Marvel #14 (2013)', 'Her first appearance.'], ['Ms. Marvel #1 (2014)', 'G. Willow Wilson and Adrian Alphona\'s series.']],
    'Iman Vellani in Ms. Marvel (2022) and The Marvels (2023).', 'She is a huge Avengers fan who writes fan fiction about them.'],
  'Spider-Gwen': ['Gwen Stacy', 'Spider-powers, from a world where she was bitten instead of Peter Parker.',
    [['Edge of Spider-Verse #2 (2014)', 'The debut.'], ['Spider-Gwen (2015)', 'Her own series.']],
    'Voiced by Hailee Steinfeld in Spider-Man: Into the Spider-Verse (2018).', 'In her world, she plays drums in a band called the Mary Janes.'],
  'Red Skull': ['Johann Shmidt', 'A ruthless strategist with a hideous red, skull-like face.',
    [['Captain America Comics #1 (1941)', 'The first Red Skull, who was an impostor.'], ['Captain America Comics #7 (1941)', 'The real Red Skull, Johann Shmidt, arrives.']],
    'Hugo Weaving in Captain America: The First Avenger (2011).', 'He has been Captain America\'s archenemy since the very first issue.']
};

const chars = [
  ['Namor', 1939, 'Motion Picture Funnies Weekly #1', 'Bill Everett', '#1f7a7a'],
  ['Captain America', 1941, 'Captain America Comics #1', 'Joe Simon, Jack Kirby', '#24459a'],
  ['Bucky', 1941, 'Captain America Comics #1', 'Joe Simon, Jack Kirby', '#2f5aa8'],
  ['The Thing', 1961, 'Fantastic Four #1', 'Stan Lee, Jack Kirby', '#e07b24'],
  ['Hulk', 1962, 'The Incredible Hulk #1', 'Stan Lee, Jack Kirby', '#4f8f2f'],
  ['Spider-Man', 1962, 'Amazing Fantasy #15', 'Stan Lee, Steve Ditko', '#e0261b'],
  ['Thor', 1962, 'Journey into Mystery #83', 'Stan Lee, Larry Lieber, Jack Kirby', '#5b6b80'],
  ['Iron Man', 1963, 'Tales of Suspense #39', 'Stan Lee, Larry Lieber, Don Heck, Jack Kirby', '#b3231b'],
  ['Black Widow', 1964, 'Tales of Suspense #52', 'Stan Lee, Don Rico, Don Heck', '#1d1c22'],
  ['Daredevil', 1964, 'Daredevil #1', 'Stan Lee, Bill Everett', '#8e1212'],
  ['Scarlet Witch', 1964, 'The X-Men #4', 'Stan Lee, Jack Kirby', '#c2185b'],
  ['Hawkeye', 1964, 'Tales of Suspense #57', 'Stan Lee, Don Heck', '#5b3a8c'],
  ['Black Panther', 1966, 'Fantastic Four #52', 'Stan Lee, Jack Kirby', '#3b2f5c'],
  ['Silver Surfer', 1966, 'Fantastic Four #48', 'Jack Kirby, Stan Lee', '#7f8da0'],
  ['Deadpool', 1991, 'The New Mutants #98', 'Rob Liefeld, Fabian Nicieza', '#a31515']
].map(([name, year, issue, by, c]) => [name, year, issue, by, c, 'hero']).concat(moreChars)
  .filter(([name]) => onScreen[name]) // movie characters only
  .map(([name, year, issue, by, c, side]) => {
    const [series, film, filmYear, actor, watch] = onScreen[name];
    return {name, year, issue, by, c, side, series, film, filmYear, actor, watch};
  })
  .sort((a, b) => a.filmYear - b.filmYear);
if (on('nFiles')) $('nFiles').textContent = chars.length;
/* Retro comic heads for the character files (viewBox 0 0 120 120). */
const INK = '#151313', SK = '#f4c49c';
const ip = (d, f, w = 2.4) => `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const il = (d, w = 2) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const H = {
  face: 'M38,50 C38,28 48,18 60,18 C72,18 82,28 82,50 C82,70 76,88 60,94 C44,88 38,70 38,50 Z',
  mask: 'M36,50 C36,26 47,16 60,16 C73,16 84,26 84,50 C84,72 77,89 60,96 C43,89 36,72 36,50 Z',
  cowl: 'M36,50 C36,26 47,16 60,16 C73,16 84,26 84,50 L83,66 C76,63 70,61 60,61 C50,61 44,63 37,66 Z',
  shade: 'M68,20 C78,26 84,36 84,50 C84,72 77,89 60,96 C70,80 74,56 68,20 Z',
  lens: 'M43,50 Q50,41 57,49 Q52,57 43,50 Z M77,50 Q70,41 63,49 Q68,57 77,50 Z',
  slit: 'M45,49 L56,51 L55,54 L46,53 Z M75,49 L64,51 L65,54 L74,53 Z'
};
const shoulders = c => ip('M10,122 C14,104 34,98 50,97 L60,104 L70,97 C86,98 106,104 110,122 Z', c);
const neck = (c = SK) => ip('M50,86 L50,102 Q60,108 70,102 L70,86 Z', c);
const ears = (c = SK) => ip('M39,52 C32,48 32,64 40,64 Z', c) + ip('M81,52 C88,48 88,64 80,64 Z', c);
const eyes = () => `<path d="M46,50 q5,-4 10,0 q-5,3 -10,0 Z M64,50 q5,-4 10,0 q-5,3 -10,0 Z" fill="#fff" stroke="${INK}" stroke-width="1.5"/><circle cx="51.5" cy="50" r="1.9" fill="${INK}"/><circle cx="68.5" cy="50" r="1.9" fill="${INK}"/>`;
const brows = (d = 'M45,44 q6,-4 12,-1 M63,43 q6,-3 12,1') => il(d, 3.2);
const nose = () => il('M60,53 L56,66 Q60,68 63,66', 1.8);
const mouth = (d = 'M52,77 Q60,81 68,77') => il(d, 2.2);
const lower = () => nose() + mouth() + il('M55,86 Q60,88 65,86', 1.4) + il('M42,62 Q45,72 50,76 M78,62 Q75,72 70,76 M57,72 q3,1 6,0', 1.2);
const shade = (clip = H.face) => `<path d="${H.shade}" fill="url(#ht)"/>`;
const bare = (hair = '') => ears() + ip(H.face, SK) + hair + eyes() + brows() + lower() + shade();

const heads = {

  'Bucky': neck() + shoulders('#2f5aa8') + ip('M50,98 L60,112 L70,98 Z', '#e0261b', 1.8) + ears() + ip(H.face, SK)
    + ip('M38,46 C36,22 52,14 64,16 C78,18 86,30 82,46 C80,38 76,32 68,30 C62,34 50,34 38,46 Z', '#1d1c22')
    + ip('M40,46 Q50,42 58,47 L62,47 Q70,42 80,46 L78,56 Q70,53 62,56 L58,56 Q50,53 42,56 Z', '#24459a', 2)
    + `<path d="M46,50 q5,-3 10,0 q-5,3 -10,0 Z M64,50 q5,-3 10,0 q-5,3 -10,0 Z" fill="#fff"/><circle cx="51" cy="50" r="1.6" fill="${INK}"/><circle cx="69" cy="50" r="1.6" fill="${INK}"/>`
    + lower() + shade(),
  'Namor': neck() + shoulders(SK) + ip('M40,54 L28,36 L44,46 Z', SK) + ip('M80,54 L92,36 L76,46 Z', SK) + ip(H.face, SK)
    + ip('M38,46 C36,22 52,12 66,14 C78,16 86,26 82,46 C78,36 72,30 60,34 L60,28 C54,32 46,36 38,46 Z', INK)
    + eyes() + brows('M44,46 L57,41 M63,41 L76,46') + lower() + shade(),
  'Captain America': neck() + shoulders('#24459a') + il('M40,110 H80', 3) + ip(H.cowl, '#24459a')
    + `<text x="60" y="38" text-anchor="middle" font-family="Bowlby One" font-size="15" fill="#f4f1e8" stroke="${INK}" stroke-width="1">A</text>`
    + `<path d="M44,50 Q50,44 57,49 Q51,55 44,50 Z M76,50 Q70,44 63,49 Q69,55 76,50 Z" fill="${SK}" stroke="${INK}" stroke-width="1.6"/>` + eyes()
    + ip('M37,66 C44,63 50,61 60,61 C70,61 76,63 83,66 C80,78 72,90 60,94 C48,90 40,78 37,66 Z', SK) + lower() + shade(),
  'The Thing': shoulders('#e07b24') + il('M30,110 l12,-6 M60,104 v12 M80,106 l14,8', 2)
    + ip('M32,48 C30,24 46,14 60,14 C74,14 90,24 88,48 C90,70 80,92 60,96 C40,92 30,70 32,48 Z', '#e07b24')
    + il('M40,30 L52,34 L60,26 L70,34 L80,30 M36,60 L46,66 L42,78 M84,60 L74,66 L78,78 M50,84 L60,80 L70,84 M60,34 V42', 1.8)
    + ip('M38,42 Q60,34 82,42 L80,48 Q60,42 40,48 Z', '#c4601a', 2)
    + `<circle cx="50" cy="52" r="3.5" fill="#6fb7e8" stroke="${INK}"/><circle cx="70" cy="52" r="3.5" fill="#6fb7e8" stroke="${INK}"/>`
    + ip('M44,72 Q60,82 76,72 Q60,76 44,72 Z', '#2a1a10', 2) + shade(),
  'Hulk': neck('#6dab3e') + shoulders('#6b3fa0') + il('M30,106 l6,8 l6,-6 M84,108 l6,-6 l6,8', 2) + ears('#6dab3e')
    + ip('M36,52 C36,28 48,18 60,18 C72,18 84,28 84,52 C84,74 76,90 60,94 C44,90 36,74 36,52 Z', '#6dab3e')
    + ip('M34,48 L36,30 L42,34 L44,20 L52,26 L58,14 L64,24 L72,16 L76,28 L84,26 L86,48 C80,36 72,32 60,34 C48,32 40,38 34,48 Z', INK)
    + eyes() + brows('M43,46 L57,50 M63,50 L77,46') + nose()
    + ip('M48,74 Q60,70 72,74 Q66,82 60,82 Q54,82 48,74 Z', '#fff', 2) + il('M52,74 v6 M58,72 v9 M64,72 v9 M70,74 v5', 1.2) + shade(),
  'Spider-Man': shoulders('#d42a22') + ip('M10,122 C12,110 20,104 30,101 L36,122 Z', '#2343a6') + ip('M110,122 C108,110 100,104 90,101 L84,122 Z', '#2343a6')
    + ip(H.mask, '#d42a22') + il('M60,16 V96 M36,50 H84 M38,36 Q60,42 82,36 M38,66 Q60,60 82,66 M44,82 Q60,76 76,82 M44,22 Q50,50 46,90 M76,22 Q70,50 74,90', 1)
    + `<path d="${H.lens}" fill="#fff" stroke="${INK}" stroke-width="3.2"/>` + shade(),
  'Thor': neck() + shoulders('#24356a') + [40, 60, 80].map(x => `<circle cx="${x}" cy="112" r="5" fill="#111" stroke="#24356a"/>`).join('')
    + ip('M36,56 C30,70 32,96 40,104 L46,80 Z', '#f1c04b') + ip('M84,56 C90,70 88,96 80,104 L74,80 Z', '#f1c04b')
    + ip(H.face, SK) + ip('M36,40 C36,22 48,14 60,14 C72,14 84,22 84,40 Q60,30 36,40 Z', '#b9c1cc')
    + ip('M36,34 C26,30 18,20 16,10 C24,16 30,18 38,24 Z', '#e4e8ee', 1.8) + ip('M84,34 C94,30 102,20 104,10 C96,16 90,18 82,24 Z', '#e4e8ee', 1.8)
    + `<circle cx="46" cy="32" r="3" fill="#e4e8ee" stroke="${INK}" stroke-width="1.4"/><circle cx="74" cy="32" r="3" fill="#e4e8ee" stroke="${INK}" stroke-width="1.4"/>`
    + eyes() + brows() + lower() + shade(),
  'Iron Man': shoulders('#b3231b') + ip('M40,122 L46,104 H74 L80,122 Z', '#d9a83b') + `<circle cx="60" cy="114" r="5" fill="#e9fbff" stroke="${INK}" stroke-width="1.6"/>`
    + ip(H.mask, '#b3231b') + ip('M42,44 C44,34 52,30 60,30 C68,30 76,34 78,44 L76,74 C72,84 66,90 60,92 C54,90 48,84 44,74 Z', '#e8b93f')
    + `<path d="${H.slit}" fill="#fffbe0" stroke="${INK}" stroke-width="1.5"/>` + il('M52,76 H68', 2.6) + il('M60,32 V44', 1.2) + shade(),
  'Black Widow': ip('M34,48 C26,70 24,100 30,112 L44,104 L40,70 Z', '#c3361d') + ip('M86,48 C94,70 96,100 90,112 L76,104 L80,70 Z', '#c3361d')
    + neck() + shoulders('#1d1c22') + il('M60,104 V122', 1.4) + ip(H.face, SK)
    + ip('M36,54 C30,24 52,10 66,14 C82,18 90,34 84,54 C80,40 72,28 58,28 C50,36 42,44 36,54 Z', '#c3361d')
    + eyes() + brows('M45,45 q6,-3 12,0 M63,45 q6,-3 12,0') + nose()
    + `<path d="M53,77 Q60,73 67,77 Q60,82 53,77 Z" fill="#c4213b" stroke="${INK}" stroke-width="1.4"/>` + shade(),
  'Daredevil': neck('#8e1212') + shoulders('#8e1212') + ip(H.cowl, '#8e1212')
    + ip('M44,22 L40,6 L50,18 Z', '#8e1212', 2) + ip('M76,22 L80,6 L70,18 Z', '#8e1212', 2)
    + `<path d="M44,50 Q50,45 57,49 Q51,54 44,50 Z M76,50 Q70,45 63,49 Q69,54 76,50 Z" fill="#5c0808" stroke="${INK}" stroke-width="1.6"/>`
    + ip('M37,66 C44,63 50,61 60,61 C70,61 76,63 83,66 C80,78 72,90 60,94 C48,90 40,78 37,66 Z', SK) + mouth('M52,78 Q60,75 68,78') + il('M55,86 Q60,88 65,86', 1.4) + shade()
    + `<text x="60" y="118" text-anchor="middle" font-family="Bowlby One" font-size="13" fill="#8e1212" stroke="${INK}" stroke-width="1">DD</text>`,
  'Scarlet Witch': ip('M36,46 C28,70 26,98 34,110 L46,100 L42,64 Z', '#6b2a1a') + ip('M84,46 C92,70 94,98 86,110 L74,100 L78,64 Z', '#6b2a1a')
    + neck() + shoulders('#c2185b') + ip(H.face, SK) + ip('M38,48 C36,28 46,20 60,20 C74,20 84,28 82,48 C76,38 68,34 60,34 C52,34 44,38 38,48 Z', '#6b2a1a')
    + ip('M36,40 L60,14 L84,40 L76,40 L60,24 L44,40 Z', '#d81b60', 2)
    + eyes() + brows('M45,45 q6,-3 12,0 M63,45 q6,-3 12,0') + nose()
    + `<path d="M53,77 Q60,73 67,77 Q60,82 53,77 Z" fill="#c4213b" stroke="${INK}" stroke-width="1.4"/>` + shade(),
  'Hawkeye': neck() + shoulders('#5b3a8c') + ip('M38,98 L60,112 L82,98 L82,104 L60,118 L38,104 Z', '#3d6fb6', 1.8) + ip(H.cowl, '#5b3a8c')
    + `<text x="60" y="38" text-anchor="middle" font-family="Bowlby One" font-size="15" fill="#f4f1e8" stroke="${INK}" stroke-width="1">H</text>`
    + ip('M38,46 Q48,40 58,46 L62,46 Q72,40 82,46 L80,56 Q70,52 62,56 L58,56 Q50,52 40,56 Z', '#3d6fb6', 2) + `<path d="M45,49 q5,-3 10,0 q-5,3 -10,0 Z M65,49 q5,-3 10,0 q-5,3 -10,0 Z" fill="#fff"/>`
    + ip('M37,66 C44,63 50,61 60,61 C70,61 76,63 83,66 C80,78 72,90 60,94 C48,90 40,78 37,66 Z', SK) + mouth('M52,78 Q60,76 68,78') + il('M55,86 Q60,88 65,86', 1.4) + shade(),
  'Black Panther': shoulders('#23202b') + il('M44,104 L60,112 L76,104', 1.6)
    + ip('M40,30 L38,10 L52,20 Z', '#23202b', 2) + ip('M80,30 L82,10 L68,20 Z', '#23202b', 2) + ip(H.mask, '#23202b')
    + il('M60,16 V40 M48,24 Q60,30 72,24 M44,68 Q60,74 76,68', 1.2).replace(INK, '#6a6478')
    + `<path d="${H.slit}" fill="#fff" stroke="${INK}" stroke-width="1.5"/>` + `<path d="M68,20 C78,26 84,36 84,50 C84,72 77,89 60,96 C70,80 74,56 68,20 Z" fill="#000" opacity=".35"/>`,
  'Silver Surfer': neck('#c9d2dc') + shoulders('#c9d2dc') + il('M34,108 Q46,100 50,104 M86,108 Q74,100 70,104', 1.4) + ears('#c9d2dc')
    + ip('M38,48 C38,24 48,14 60,14 C72,14 82,24 82,48 C82,70 76,88 60,94 C44,88 38,70 38,48 Z', '#c9d2dc')
    + `<path d="M48,22 Q56,16 64,18" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>`
    + `<path d="M46,50 q5,-4 10,0 q-5,3 -10,0 Z M64,50 q5,-4 10,0 q-5,3 -10,0 Z" fill="#fff" stroke="${INK}" stroke-width="1.6"/>` + brows('M45,44 q6,-3 12,0 M63,44 q6,-3 12,0') + lower() + shade(),
  'Deadpool': shoulders('#a31515') + ip('M10,122 C12,110 20,104 30,101 L38,122 Z', '#1d1c22') + ip('M110,122 C108,110 100,104 90,101 L82,122 Z', '#1d1c22')
    + ip(H.mask, '#a31515') + ip('M38,42 Q46,38 58,46 L57,58 Q46,62 38,60 Z', '#1d1c22', 2) + ip('M82,42 Q74,38 62,46 L63,58 Q74,62 82,60 Z', '#1d1c22', 2)
    + `<path d="M44,50 Q50,46 55,50 Q50,54 44,50 Z M76,50 Q70,46 65,50 Q70,54 76,50 Z" fill="#fff" stroke="${INK}" stroke-width="1.4"/>`
    + il('M50,78 Q60,82 70,78', 1.6) + shade()
};
/* Portraits for the added characters, same comic style as above. */
const DK = '#8a5a3c', MD = '#c68a5e';
const face = (skin = SK) => ip(H.face, skin);
const hairShort = c => ip('M38,46 C36,24 50,14 62,16 C76,18 86,30 82,46 C80,38 74,32 66,31 C58,34 48,36 38,46 Z', c);
const hairLong = c => ip('M36,50 C28,72 28,100 34,110 L46,100 L42,64 Z', c) + ip('M84,50 C92,72 92,100 86,110 L74,100 L78,64 Z', c);
const hairTop = c => ip('M38,48 C36,26 46,18 60,18 C74,18 84,26 82,48 C76,38 68,33 60,33 C52,33 44,38 38,48 Z', c);
const lens = (c = '#fff', w = 3) => `<path d="${H.lens}" fill="${c}" stroke="${INK}" stroke-width="${w}"/>`;
const lowerFace = (skin = SK) => ip('M37,66 C44,63 50,61 60,61 C70,61 76,63 83,66 C80,78 72,90 60,94 C48,90 40,78 37,66 Z', skin) + mouth() + il('M55,86 Q60,88 65,86', 1.4);
const emblem = (c, t) => `<circle cx="60" cy="112" r="8" fill="${c}" stroke="${INK}" stroke-width="2"/><text x="60" y="116" text-anchor="middle" font-family="Bowlby One" font-size="10" fill="${INK}">${t}</text>`;
const plain = (skin, hair, suit, extra = '') => neck(skin) + shoulders(suit) + ears(skin) + face(skin) + hair + eyes() + brows() + lower() + extra + shade();

Object.assign(heads, {
  'Mister Fantastic': ip('M52,80 L52,102 Q60,108 68,102 L68,80 Z', SK) + shoulders('#2a5caa') + emblem('#fff', '4') + ears() + face()
    + ip('M38,46 C36,24 50,14 62,16 C76,18 86,30 82,46 C80,38 74,32 66,31 C58,34 48,36 38,46 Z', '#4a3322')
    + `<path d="M38,46 L36,34 L42,40 Z M82,46 L84,34 L78,40 Z" fill="#d8d8d8" stroke="${INK}" stroke-width="1.4"/>` + eyes() + brows() + lower() + shade(),
  'Invisible Woman': `<g opacity=".72">` + neck() + shoulders('#3b7dd8') + emblem('#fff', '4') + hairLong('#f1c04b') + face() + hairTop('#f1c04b') + eyes() + brows('M45,45 q6,-3 12,0 M63,45 q6,-3 12,0') + nose()
    + `<path d="M53,77 Q60,73 67,77 Q60,82 53,77 Z" fill="#c4213b" stroke="${INK}" stroke-width="1.4"/>` + shade() + `</g>`
    + `<path d="M30,40 q-6,10 0,20 M90,40 q6,10 0,20" stroke="#9fd0ff" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  'Groot': shoulders('#6b4a2a') + il('M24,110 q10,-8 20,-4 M96,110 q-10,-8 -20,-4 M60,100 v18', 2)
    + ip('M36,54 C34,30 46,16 60,16 C74,16 86,30 84,54 C84,76 76,92 60,96 C44,92 36,76 36,54 Z', '#8a6038')
    + ip('M42,22 L36,6 L48,16 Z M56,16 L56,2 L64,14 Z M74,20 L84,8 L80,24 Z', '#6b4a2a', 2)
    + `<ellipse cx="44" cy="10" rx="5" ry="3" fill="#5d9b3a" stroke="${INK}"/><ellipse cx="86" cy="12" rx="5" ry="3" fill="#5d9b3a" stroke="${INK}"/>`
    + il('M44,36 q4,20 0,40 M76,36 q-4,20 0,40 M60,24 v12 M50,84 q10,6 20,0', 1.4)
    + `<circle cx="51" cy="52" r="4" fill="#3a2410"/><circle cx="69" cy="52" r="4" fill="#3a2410"/><circle cx="52" cy="51" r="1.4" fill="#fff"/><circle cx="70" cy="51" r="1.4" fill="#fff"/>`
    + mouth('M52,74 Q60,80 68,74') + shade(),
  'Loki': neck() + shoulders('#1f6b3a') + ip('M40,100 L60,112 L80,100 L80,106 L60,118 L40,106 Z', '#d9a441', 1.8) + hairLong('#141414') + face()
    + ip('M38,48 C36,26 46,18 60,18 C74,18 84,26 82,48 L82,38 L38,38 Z', '#d9a441', 2)
    + ip('M42,30 C30,20 26,4 34,-2 C34,10 40,20 50,24 Z', '#d9a441', 2) + ip('M78,30 C90,20 94,4 86,-2 C86,10 80,20 70,24 Z', '#d9a441', 2)
    + eyes() + brows('M44,45 L57,47 M63,47 L76,45') + nose() + mouth('M52,78 Q62,80 68,75') + shade(),
  'Doctor Doom': ip('M18,122 C16,70 30,20 60,14 C90,20 104,70 102,122 Z', '#2f5a3a') + shoulders('#7f8a8f')
    + ip(H.mask, '#a8b0b8') + il('M60,18 V44 M44,70 V84 M76,70 V84 M50,74 V88 M70,74 V88', 1.4)
    + `<path d="M44,48 h13 v5 h-13 Z M63,48 h13 v5 h-13 Z" fill="${INK}"/>` + ip('M50,66 H70 V72 H50 Z', INK, 1)
    + `<circle cx="38" cy="58" r="2.6" fill="#7f8a8f" stroke="${INK}"/><circle cx="82" cy="58" r="2.6" fill="#7f8a8f" stroke="${INK}"/>` + shade(),
  'Cyclops': neck() + shoulders('#1f3f8a') + ip('M40,98 L60,110 L80,98 L80,104 L60,116 L40,104 Z', '#f1c04b', 1.8) + ip(H.cowl, '#1f3f8a')
    + ip('M36,44 H84 V56 H36 Z', '#f1c04b', 2) + ip('M40,46 H80 V54 H40 Z', '#d8232f', 1.6) + `<path d="M42,48 H78" stroke="#ff9aa0" stroke-width="1.6"/>`
    + lowerFace() + shade(),
  'Jean Grey': hairLong('#d8432a') + neck() + shoulders('#2e8b4a') + ip('M44,100 C52,96 56,106 60,112 C64,106 68,96 76,100 L70,110 L60,118 L50,110 Z', '#f1c04b', 1.6) + face()
    + ip('M36,52 C30,24 52,10 66,14 C82,18 90,34 84,52 C80,40 72,30 60,30 C50,36 42,44 36,52 Z', '#d8432a')
    + eyes() + brows('M45,45 q6,-3 12,0 M63,45 q6,-3 12,0') + nose() + `<path d="M53,77 Q60,73 67,77 Q60,82 53,77 Z" fill="#c4213b" stroke="${INK}" stroke-width="1.4"/>` + shade(),
  'Professor X': neck() + shoulders('#4a4f5a') + ip('M50,98 L60,104 L70,98 L64,122 H56 Z', '#fff', 1.6) + ip('M57,102 H63 L62,122 H58 Z', '#9e1b32', 1.2) + ears()
    + ip('M38,48 C38,24 48,14 60,14 C72,14 82,24 82,48 C82,70 76,88 60,94 C44,88 38,70 38,48 Z', SK)
    + `<path d="M46,22 Q56,16 66,18" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>` + eyes() + brows() + lower() + shade(),
  'Magneto': ip('M14,122 C16,96 30,92 50,92 L70,92 C90,92 104,96 106,122 Z', '#6b3fa0') + neck() + shoulders('#9e1b32') + face()
    + ip('M34,58 C30,26 46,10 60,10 C74,10 90,26 86,58 L78,58 L78,44 C70,38 50,38 42,44 L42,58 Z', '#9e1b32')
    + ip('M54,10 L60,26 L66,10 Z', '#6b3fa0', 1.6) + eyes() + brows('M44,45 L57,48 M63,48 L76,45') + lower() + shade(),
  'Doctor Strange': ip('M12,122 C10,98 18,72 32,62 L44,96 L76,96 L88,62 C102,72 110,98 108,122 Z', '#b3231b') + neck() + shoulders('#24356a')
    + `<circle cx="60" cy="110" r="7" fill="#f1c04b" stroke="${INK}" stroke-width="2"/><circle cx="60" cy="110" r="3" fill="#2fbf62"/>` + ears() + face()
    + ip('M38,46 C36,22 52,14 64,16 C78,18 86,30 82,46 C78,38 72,32 62,32 C54,36 46,38 38,46 Z', '#2a2018')
    + `<path d="M38,46 L37,36 L43,42 Z M82,46 L83,36 L77,42 Z" fill="#d8d8d8" stroke="${INK}"/>` + eyes() + brows() + nose()
    + ip('M48,72 Q60,70 72,72 L68,90 Q60,94 52,90 Z', '#2a2018', 1.6) + ip('M52,78 Q60,76 68,78 Q60,82 52,78 Z', SK, 1.2) + shade(),
  'Wasp': ip('M24,90 C10,70 8,50 24,48 C32,58 40,74 44,92 Z M96,90 C110,70 112,50 96,48 C88,58 80,74 76,92 Z', '#cfe7ff', 1.6) + neck() + shoulders('#1d1c22')
    + ip('M30,122 L40,100 H80 L90,122 Z', '#f2b705', 1.8) + face()
    + ip('M36,62 C28,24 52,12 66,14 C82,16 92,30 84,62 L78,62 L78,40 C66,36 52,36 42,40 L42,62 Z', '#1d1c22')
    + il('M48,22 C44,10 40,6 36,4 M72,22 C76,10 80,6 84,4', 1.8) + eyes() + brows('M45,45 q6,-3 12,0 M63,45 q6,-3 12,0') + nose()
    + `<path d="M53,77 Q60,73 67,77 Q60,82 53,77 Z" fill="#c4213b" stroke="${INK}" stroke-width="1.4"/>` + shade(),
  'Green Goblin': neck('#6dab3e') + shoulders('#6b3fa0') + ip('M40,100 L60,112 L80,100 L80,106 L60,118 L40,106 Z', '#4f8f2f', 1.8)
    + ip('M38,52 L24,40 L40,46 Z', '#6dab3e') + ip('M82,52 L96,40 L80,46 Z', '#6dab3e') + ip(H.face, '#6dab3e')
    + ip('M34,40 C36,18 52,8 60,8 C70,8 84,18 86,40 L72,30 L60,36 L48,30 Z', '#6b3fa0') + ip('M60,8 C66,0 74,-2 80,2 C72,2 68,6 64,10 Z', '#6b3fa0', 1.6)
    + `<path d="M44,50 L56,48 L55,54 L46,54 Z M76,50 L64,48 L65,54 L74,54 Z" fill="#f2e21a" stroke="${INK}" stroke-width="1.6"/>` + brows('M43,44 L57,48 M63,48 L77,44') + nose()
    + ip('M46,72 Q60,86 74,72 Q60,78 46,72 Z', '#fff', 2) + il('M52,74 v5 M58,75 v7 M64,75 v6 M70,74 v4', 1.1) + shade(),
  'Kang': ip('M18,122 C16,92 28,86 44,84 L76,84 C92,86 104,92 102,122 Z', '#2f6b3a') + shoulders('#5b3a8c')
    + ip('M30,40 C30,18 46,8 60,8 C74,8 90,18 90,40 L94,84 L80,84 L80,40 L40,40 L40,84 L26,84 Z', '#2f6b3a')
    + ip('M40,40 H80 L78,72 C74,84 66,90 60,92 C54,90 46,84 42,72 Z', '#3b7dd8')
    + `<path d="M46,52 q5,-4 10,0 q-5,3 -10,0 Z M64,52 q5,-4 10,0 q-5,3 -10,0 Z" fill="#fff" stroke="${INK}" stroke-width="1.5"/>` + il('M50,78 H70', 2) + il('M30,62 H40 M80,62 H90', 2) + shade(),
  'Galactus': shoulders('#5b3a8c') + ip('M40,100 L60,92 L80,100 L80,122 H40 Z', '#2a5caa', 1.8) + ip('M36,48 C36,26 46,16 60,16 C74,16 84,26 84,48 C84,72 76,88 60,94 C44,88 36,72 36,48 Z', '#b8a6d9')
    + ip('M30,60 L18,4 L36,30 Z', '#5b3a8c', 2) + ip('M90,60 L102,4 L84,30 Z', '#5b3a8c', 2)
    + ip('M36,48 C36,22 48,12 60,12 C72,12 84,22 84,48 L76,46 L76,30 L44,30 L44,46 Z', '#5b3a8c') + ip('M54,12 H66 V30 H54 Z', '#2a5caa', 1.6)
    + eyes() + brows('M44,44 L57,46 M63,46 L76,44') + lower() + shade(),
  'Kingpin': neck() + ip('M2,122 C4,98 26,90 46,90 L74,90 C94,90 116,98 118,122 Z', '#f4f1e8') + ip('M50,92 L60,104 L70,92 L66,122 H54 Z', '#6b3fa0', 1.6)
    + ears() + ip('M30,52 C30,24 44,14 60,14 C76,14 90,24 90,52 C90,78 80,96 60,98 C40,96 30,78 30,52 Z', SK)
    + `<path d="M44,20 Q56,14 68,16" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>` + eyes() + brows('M44,45 L57,48 M63,48 L76,45') + nose() + mouth('M50,78 Q60,76 70,78') + il('M46,84 Q60,92 74,84', 1.4) + shade(),
  'Captain Marvel': hairLong('#f1c04b') + neck() + shoulders('#c8102e') + ip('M40,100 L60,112 L80,100 L80,106 L60,118 L40,106 Z', '#24459a', 1.8)
    + `<path d="M60,104 l2.5,6 h6.5 l-5,4 l2,6.5 l-6,-4 l-6,4 l2,-6.5 l-5,-4 h6.5 Z" fill="#f2b705" stroke="${INK}"/>` + face() + hairTop('#f1c04b')
    + eyes() + brows('M45,45 q6,-3 12,0 M63,45 q6,-3 12,0') + nose() + mouth() + shade(),
  'Ultron': neck('#a8b0b8') + shoulders('#7f8da0') + il('M30,110 H90 M60,98 V122', 1.6)
    + ip('M36,48 C36,22 48,12 60,12 C72,12 84,22 84,48 C84,72 76,90 60,96 C44,90 36,72 36,48 Z', '#c4cbd3')
    + il('M60,12 V40 M40,30 Q60,40 80,30 M38,64 L48,70 M82,64 L72,70', 1.4)
    + `<path d="M43,48 L57,52 L55,57 L44,54 Z M77,48 L63,52 L65,57 L76,54 Z" fill="#ff3b30" stroke="${INK}" stroke-width="1.6"/>`
    + ip('M48,74 Q60,70 72,74 L68,84 Q60,88 52,84 Z', '#ff3b30', 1.8) + il('M52,78 H68', 1.2) + shade(),
  'Vision': ip('M12,122 C14,98 26,90 40,88 L80,88 C94,90 106,98 108,122 Z', '#f2b705') + neck('#c8102e') + shoulders('#2e8b4a') + ip('M48,96 L60,112 L72,96 Z', '#f2b705', 1.6)
    + ip(H.mask, '#c8102e') + ip('M36,50 C36,26 47,16 60,16 C73,16 84,26 84,50 L76,50 C76,34 68,28 60,28 C52,28 44,34 44,50 Z', '#2e8b4a')
    + il('M44,34 Q52,38 56,44 M76,34 Q68,38 64,44 M50,74 Q60,70 70,74', 1.2)
    + `<path d="M55,30 L60,24 L65,30 L60,36 Z" fill="#f2e21a" stroke="${INK}" stroke-width="1.4"/>` + eyes() + mouth('M53,80 H67') + shade(),
  'Falcon': ip('M8,96 C18,70 30,64 44,70 L40,96 Z M112,96 C102,70 90,64 76,70 L80,96 Z', '#c8102e', 1.8) + il('M14,90 L36,74 M106,90 L84,74', 1.4)
    + neck(DK) + shoulders('#f4f1e8') + ip('M40,100 L60,112 L80,100 L80,106 L60,118 L40,106 Z', '#c8102e', 1.8) + ears(DK) + face(DK) + hairShort('#1d1c22')
    + ip('M38,44 H82 L80,56 L62,56 L60,52 L58,56 L40,56 Z', '#c8102e', 2) + `<path d="M42,47 H56 V53 H42 Z M64,47 H78 V53 H64 Z" fill="#ff7a70" opacity=".8"/>` + nose() + mouth() + il('M55,86 Q60,88 65,86', 1.4) + shade(),
  'Ghost Rider': ip('M10,122 C14,100 30,94 48,94 L72,94 C90,94 106,100 110,122 Z', '#1d1c22') + il('M30,104 l4,-6 l4,6 M82,104 l4,-6 l4,6', 2)
    + ip('M60,0 C66,14 80,8 76,24 C88,22 92,40 84,52 C96,62 88,82 78,86 L42,86 C32,82 24,62 36,52 C28,40 32,22 44,24 C40,8 54,14 60,0 Z', '#f08a24')
    + ip('M60,10 C64,22 72,18 70,30 C78,32 80,44 76,52 L44,52 C40,44 42,32 50,30 C48,18 56,22 60,10 Z', '#f6c22b', 1.4)
    + ip('M40,54 C40,34 48,26 60,26 C72,26 80,34 80,54 C80,66 74,72 72,80 H48 C46,72 40,66 40,54 Z', '#f4f1e8')
    + `<path d="M45,48 Q51,42 57,49 Q52,57 45,52 Z M75,48 Q69,42 63,49 Q68,57 75,52 Z" fill="${INK}"/><path d="M58,62 L60,58 L62,62 Z" fill="${INK}"/>`
    + ip('M48,70 H72 V84 H48 Z', '#f4f1e8', 1.6) + il('M52,70 V84 M56,70 V84 M60,70 V84 M64,70 V84 M68,70 V84', 1.2) + shade(),
  'Thanos': neck('#8a6fb0') + shoulders('#2a5caa') + ip('M30,122 L40,100 H80 L90,122 Z', '#f2b705', 1.8)
    + ip('M34,50 C34,24 46,14 60,14 C74,14 86,24 86,50 C88,78 78,96 60,98 C42,96 32,78 34,50 Z', '#8a6fb0')
    + il('M48,72 V92 M54,74 V96 M60,74 V98 M66,74 V96 M72,72 V92', 1.6)
    + ip('M34,50 C34,22 46,10 60,10 C74,10 86,22 86,50 L78,52 L76,34 C70,28 50,28 44,34 L42,52 Z', '#f2b705')
    + eyes() + brows('M44,44 L57,48 M63,48 L76,44') + nose() + mouth('M50,70 Q60,74 70,70') + shade(),
  'Shang-Chi': plain(SK, hairShort('#141414'), '#c8102e', il('M40,100 L60,114 L80,100', 2.6).replace(INK, '#f2b705')),
  'Blade': ip('M14,122 C14,90 30,82 46,84 L50,98 L70,98 L74,84 C90,82 106,90 106,122 Z', '#1d1c22') + neck(DK) + ears(DK) + face(DK)
    + ip('M40,38 V22 H80 V38 C72,34 48,34 40,38 Z', '#141414') + ip('M40,46 H80 L78,56 L62,56 L60,52 L58,56 L42,56 Z', '#141414', 2)
    + `<path d="M44,48 L54,48" stroke="#9aa1ab" stroke-width="1.6"/>` + nose() + mouth('M52,78 H68') + il('M48,86 Q60,90 72,86', 1.2) + shade(),
  'Killmonger': plain(MD, ip('M40,42 C38,26 50,18 60,18 C70,18 82,26 80,42 C74,36 66,34 60,34 C54,34 46,36 40,42 Z', '#1d1c22'), '#1d1c22',
    ip('M46,70 Q60,96 74,70 Q72,88 60,94 Q48,88 46,70 Z', '#1d1c22', 1.4) + [44, 52, 60, 68, 76].map(x => `<path d="M${x},100 l2,10 l2,-10 Z" fill="#f4f1e8" stroke="${INK}"/>`).join('') + il('M40,102 Q60,96 80,102', 1.6).replace(INK, '#d9a441')),
  'Wolverine': neck() + shoulders('#2a4fb8') + ip('M40,98 L60,112 L80,98 L80,122 H40 Z', '#f2b705', 1.8)
    + ip(H.cowl, '#f2b705') + ip('M38,40 L18,12 L40,30 Z', '#1d1c22', 2) + ip('M82,40 L102,12 L80,30 Z', '#1d1c22', 2)
    + ip('M40,40 Q48,36 58,46 L58,58 Q48,58 40,52 Z M80,40 Q72,36 62,46 L62,58 Q72,58 80,52 Z', '#1d1c22', 1.6)
    + `<path d="M44,48 Q50,44 56,50 Q50,54 44,50 Z M76,48 Q70,44 64,50 Q70,54 76,50 Z" fill="#fff"/>`
    + lowerFace() + `<path d="M44,72 q16,24 32,0" fill="none" stroke="${INK}" stroke-width=".8" stroke-dasharray="1 2"/>` + shade(),
  'Storm': ip('M34,50 C20,72 18,104 28,116 L44,104 L42,64 Z', '#f4f4f4') + ip('M86,50 C100,72 102,104 92,116 L76,104 L78,64 Z', '#f4f4f4')
    + neck(DK) + shoulders('#2b2b38') + il('M36,104 l8,-6 l-2,8 l8,-6 M76,104 l8,-6 l-2,8 l8,-6', 1.6).replace(INK, '#f2b705') + face(DK)
    + ip('M36,52 C30,22 52,10 66,14 C82,16 92,32 84,52 C80,40 72,30 60,30 C50,34 42,42 36,52 Z', '#f4f4f4')
    + ip('M44,34 L60,28 L76,34 L60,38 Z', '#f2b705', 1.6)
    + `<path d="M46,50 q5,-4 10,0 q-5,3 -10,0 Z M64,50 q5,-4 10,0 q-5,3 -10,0 Z" fill="#fff" stroke="${INK}" stroke-width="1.5"/>` + brows('M45,45 q6,-3 12,0 M63,45 q6,-3 12,0') + nose() + mouth() + shade(),
  'Gamora': hairLong('#5a1a3a') + neck('#5fa86a') + shoulders('#1d1c22') + face('#5fa86a') + hairTop('#5a1a3a')
    + `<path d="M42,56 l6,4 M42,62 l6,3 M78,56 l-6,4 M78,62 l-6,3" stroke="#f2b705" stroke-width="2" stroke-linecap="round"/>`
    + eyes() + brows('M45,45 q6,-3 12,0 M63,45 q6,-3 12,0') + nose() + mouth() + shade(),

  'Star-Lord': ip('M10,122 C12,98 28,90 46,90 L74,90 C92,90 108,98 110,122 Z', '#a8361d') + ip('M48,92 L60,106 L72,92 Z', '#1d1c22', 1.6)
    + ip(H.mask, '#7f8a8f') + ip('M38,40 Q60,30 82,40 L82,50 Q60,42 38,50 Z', '#5b6470', 1.6)
    + `<path d="M42,48 Q50,40 57,48 Q51,58 42,52 Z M78,48 Q70,40 63,48 Q69,58 78,52 Z" fill="#ff3b30" stroke="${INK}" stroke-width="2"/>`
    + il('M48,72 H72 M48,78 H72 M48,84 H72 M60,62 V88', 1.4) + `<circle cx="36" cy="60" r="4" fill="#5b6470" stroke="${INK}"/><circle cx="84" cy="60" r="4" fill="#5b6470" stroke="${INK}"/>` + shade(),
  'Rocket': shoulders('#d9771a') + ip('M44,98 H76 V122 H44 Z', '#2a2a30', 1.6)
    + ip('M34,40 L28,8 L48,26 Z', '#8a6a4a', 2) + ip('M86,40 L92,8 L72,26 Z', '#8a6a4a', 2) + `<path d="M36,32 L32,16 L44,28 Z M84,32 L88,16 L76,28 Z" fill="#e8b4a0"/>`
    + ip('M32,56 C32,30 46,20 60,20 C74,20 88,30 88,56 C88,76 74,92 60,92 C46,92 32,76 32,56 Z', '#9a8064')
    + ip('M32,50 C40,42 50,44 56,50 L58,62 C48,66 38,62 32,56 Z M88,50 C80,42 70,44 64,50 L62,62 C72,66 82,62 88,56 Z', '#3a2a1e', 1.6)
    + ip('M42,66 Q60,96 78,66 Q72,84 60,86 Q48,84 42,66 Z', '#f4f1e8', 1.6)
    + `<circle cx="49" cy="54" r="3" fill="#fff"/><circle cx="71" cy="54" r="3" fill="#fff"/><circle cx="49" cy="54" r="1.5" fill="${INK}"/><circle cx="71" cy="54" r="1.5" fill="${INK}"/>`
    + ip('M55,68 H65 L60,74 Z', INK, 1) + il('M54,80 Q60,84 66,80', 1.4) + shade(),
  'Mystique': neck('#2b5fb8') + ip('M40,92 L60,104 L80,92 L86,122 H34 Z', '#f4f1e8') + shoulders('#2b5fb8').replace('M10,122', 'M10,122') + ip('M40,92 L60,104 L80,92 L84,122 H36 Z', '#f4f1e8', 1.6)
    + ears('#2b5fb8') + face('#2b5fb8') + ip('M38,46 C36,22 50,12 62,14 C78,16 88,30 82,46 C80,34 72,28 62,28 C54,30 46,36 38,46 Z', '#c8102e')
    + `<path d="M46,50 q5,-4 10,0 q-5,3 -10,0 Z M64,50 q5,-4 10,0 q-5,3 -10,0 Z" fill="#f2e21a" stroke="${INK}" stroke-width="1.5"/><path d="M51,47 v6 M69,47 v6" stroke="${INK}" stroke-width="1.6"/>`
    + brows('M45,45 L57,47 M63,47 L75,45') + nose() + mouth('M52,78 Q62,80 68,75') + il('M44,64 q3,3 0,6 M76,64 q-3,3 0,6', 1).replace(INK, '#173a7a') + shade(),
  'Ant-Man': neck('#1d1c22') + shoulders('#b3231b') + ip('M44,98 H76 V122 H44 Z', '#1d1c22', 1.6)
    + il('M46,20 C40,6 32,2 26,4 M74,20 C80,6 88,2 94,4', 2) + ip(H.mask, '#b3231b')
    + ip('M42,44 C42,36 50,32 60,32 C70,32 78,36 78,44 L76,66 L44,66 Z', '#a8b0b8', 1.8)
    + `<circle cx="51" cy="50" r="6" fill="#ff3b30" stroke="${INK}" stroke-width="1.6"/><circle cx="69" cy="50" r="6" fill="#ff3b30" stroke="${INK}" stroke-width="1.6"/>`
    + il('M46,72 H74 M48,78 H72 M50,84 H70', 1.6) + `<circle cx="38" cy="58" r="4" fill="#a8b0b8" stroke="${INK}"/><circle cx="82" cy="58" r="4" fill="#a8b0b8" stroke="${INK}"/>` + shade(),
  'Rogue': hairLong('#6b3a1e') + neck() + shoulders('#2f8a4a') + ip('M30,122 L38,100 L48,100 L44,122 Z M90,122 L82,100 L72,100 L76,122 Z', '#6b4426', 1.6) + ip('M48,100 L60,108 L72,100 L70,122 H50 Z', '#f2b705', 1.6)
    + face() + ip('M36,52 C30,22 52,10 66,14 C82,16 92,32 84,52 C80,40 72,30 60,30 C50,34 42,42 36,52 Z', '#6b3a1e')
    + ip('M48,14 C54,12 60,12 64,14 L56,32 L48,40 C44,32 44,20 48,14 Z', '#f4f4f4', 1.4)
    + eyes() + brows('M45,45 q6,-3 12,0 M63,45 q6,-3 12,0') + nose() + `<path d="M53,77 Q60,73 67,77 Q60,82 53,77 Z" fill="#8a1a3a" stroke="${INK}" stroke-width="1.4"/>` + shade(),
  'Venom': neck('#151313') + shoulders('#151313') + ip('M46,98 L60,90 L74,98 L70,110 L60,104 L50,110 Z', '#f4f1e8', 1.6)
    + ip('M32,52 C32,24 46,12 60,12 C74,12 88,24 88,52 C88,80 76,96 60,98 C44,96 32,80 32,52 Z', '#1d1c22')
    + `<path d="M36,42 Q46,30 58,46 Q52,60 38,58 Z M84,42 Q74,30 62,46 Q68,60 82,58 Z" fill="#fff" stroke="${INK}" stroke-width="2"/>`
    + ip('M38,66 Q60,100 82,66 Q60,76 38,66 Z', '#8a1a2a', 2) + il('M42,68 l3,8 l3,-7 l3,9 l3,-8 l3,9 l3,-9 l3,9 l3,-8 l3,8 l3,-7 l3,7 l3,-8', 1.4).replace('fill="none"', 'fill="#fff"')
    + ip('M58,84 Q56,100 64,106 Q62,96 66,86 Z', '#e0566a', 1.4) + `<path d="M44,24 Q52,18 62,18" stroke="#6a6478" stroke-width="3" fill="none"/>`,
  'Gambit': neck() + ip('M6,122 C8,98 26,90 46,90 L74,90 C94,90 112,98 114,122 Z', '#6b4426') + ip('M48,92 L60,104 L72,92 L70,122 H50 Z', '#a8237a', 1.6)
    + ip('M34,56 C30,26 46,12 60,12 C74,12 90,26 86,56 L80,70 L80,46 C74,30 46,30 40,46 L40,70 Z', '#a8237a') + face()
    + ip('M42,40 C44,28 54,24 62,26 C72,26 78,32 78,40 C70,34 54,34 42,40 Z', '#6b3a1e')
    + `<path d="M46,50 q5,-4 10,0 q-5,3 -10,0 Z M64,50 q5,-4 10,0 q-5,3 -10,0 Z" fill="#1d1c22" stroke="${INK}" stroke-width="1.5"/><circle cx="51.5" cy="50" r="1.8" fill="#ff3b30"/><circle cx="68.5" cy="50" r="1.8" fill="#ff3b30"/>`
    + brows() + lower() + `<g transform="rotate(-14 96 108)"><rect x="88" y="94" width="16" height="22" rx="2" fill="#fff" stroke="${INK}" stroke-width="1.6"/><path d="M96,99 l3,5 l-3,5 l-3,-5 Z" fill="#c8102e"/><circle cx="96" cy="104" r="12" fill="#ff4da6" opacity=".3"/></g>` + shade(),
  'Miles Morales': shoulders('#1d1c22') + il('M30,110 L46,102 M90,110 L74,102 M60,100 V122', 1.2).replace(INK, '#c8102e')
    + `<path d="M54,108 l6,-4 l6,4 l-6,6 Z" fill="#c8102e"/>` + ip(H.mask, '#1d1c22')
    + `<path d="M60,16 V96 M36,50 H84 M38,36 Q60,42 82,36 M38,66 Q60,60 82,66 M44,82 Q60,76 76,82 M44,22 Q50,50 46,90 M76,22 Q70,50 74,90" fill="none" stroke="#c8102e" stroke-width="1.1"/>`
    + lens('#fff', 3.2) + shade(),
  'Ms. Marvel': neck(MD) + ip('M10,122 C14,104 34,98 50,97 L60,104 L70,97 C86,98 106,104 110,122 Z', '#2a4fb8') + ip('M44,98 L62,110 L56,112 L76,124 L52,110 L58,108 Z', '#f2b705', 1.4)
    + ip('M22,108 C30,96 40,94 50,97 L42,122 L24,122 Z', '#c8102e', 1.6) + ears(MD) + face(MD)
    + ip('M38,46 C36,22 50,14 62,16 C76,18 86,30 82,46 C78,36 68,32 60,32 C52,32 44,38 38,46 Z', '#141414')
    + ip('M40,44 Q50,40 58,46 L62,46 Q70,40 80,44 L78,56 Q70,52 62,56 L58,56 Q50,52 42,56 Z', '#c8102e', 1.8)
    + `<path d="M46,49 q5,-3 10,0 q-5,3 -10,0 Z M64,49 q5,-3 10,0 q-5,3 -10,0 Z" fill="#fff"/><circle cx="51" cy="49" r="1.6" fill="${INK}"/><circle cx="69" cy="49" r="1.6" fill="${INK}"/>` + lower() + shade(),
  'Spider-Gwen': shoulders('#f4f4f6') + il('M36,104 L48,98 M84,104 L72,98', 1.6).replace(INK, '#2fb3b8')
    + ip('M28,70 C24,26 42,6 60,6 C78,6 96,26 92,70 L84,98 L76,70 L44,70 L36,98 Z', '#f4f4f6')
    + `<path d="M40,30 Q48,14 60,12 M80,30 Q72,14 60,12" fill="none" stroke="#e04a8a" stroke-width="2"/>` + ip(H.mask, '#f4f4f6')
    + `<path d="M60,16 V40 M40,30 Q60,38 80,30" fill="none" stroke="#2a2a30" stroke-width="1" opacity=".5"/>` + lens('#fff', 3) + `<path d="M44,62 Q60,70 76,62 L78,72 Q60,78 42,72 Z" fill="#e04a8a" opacity=".85"/>` + shade(),
  'Red Skull': neck('#c8102e') + shoulders('#2f5a3a') + ip('M40,98 L60,110 L80,98 L80,104 L60,116 L40,104 Z', '#1d1c22', 1.8)
    + ip('M36,50 C36,24 46,14 60,14 C74,14 84,24 84,50 C84,66 78,74 74,84 L46,84 C42,74 36,66 36,50 Z', '#c8102e')
    + `<path d="M43,46 Q51,40 57,48 Q52,58 44,54 Z M77,46 Q69,40 63,48 Q68,58 76,54 Z" fill="${INK}"/><path d="M57,64 L60,58 L63,64 Z" fill="${INK}"/>`
    + ip('M46,72 H74 L72,90 H48 Z', '#c8102e', 1.8) + il('M50,72 V90 M55,72 V90 M60,72 V90 M65,72 V90 M70,72 V90 M47,80 H73', 1.2) + shade()
});

// Home page: the O's in the title are character portraits.
document.querySelectorAll('[data-head]').forEach(el => {
  if (heads[el.dataset.head]) el.innerHTML = `<svg viewBox="0 0 120 120" aria-hidden="true"><g filter="url(#rough)">${heads[el.dataset.head]}</g></svg>`;
});
window.LB = Object.assign(window.LB || {}, {headSVG: n => heads[n] ? `<svg viewBox="0 0 120 120" aria-hidden="true">${heads[n]}</svg>` : ''});
const headArt = c => `<svg class="pic" viewBox="0 0 120 120" aria-hidden="true"><g filter="url(#rough)">${heads[c.name] || ''}</g></svg>`;

if (on('cards')) {
const eras = ['All', 'MCU', 'X-Men films', 'Spider-Man films', 'Other films'];
const sides = [['all', 'Everyone'], ['hero', 'Heroes'], ['villain', 'Villains']];
let era = 'All';
let sideF = location.hash === '#villains' ? 'villain' : 'all';
$('chips').innerHTML = eras.map(e => `<button type="button" aria-pressed="${e === era}" data-e="${e}">${e}</button>`).join('');
$('sideChips').innerHTML = sides.map(([k, n]) => `<button type="button" aria-pressed="${k === sideF}" data-s="${k}">${n}</button>`).join('');
$('sideChips').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  sideF = b.dataset.s;
  $('sideChips').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
  drawCards();
});
const tilt = [-1.2, .8, -.4, 1.4, -.9, .5];
const drawCards = () => {
  const q = $('q').value.trim().toLowerCase();
  const list = chars.filter(c => (era === 'All' || c.series === era) && (sideF === 'all' || c.side === sideF) && (!q || (c.name + ' ' + c.actor + ' ' + c.film).toLowerCase().includes(q)));
  $('cards').innerHTML = list.map((c, i) => `
    <article class="card" style="--c:${c.c};--r:${tilt[i % tilt.length]}deg">
      <h2>${esc(c.name)}</h2>
      <div class="art">${headArt(c)}</div>
      <div class="body">
        <span class="yr">${c.filmYear}</span>
        <span class="iss">${esc(c.film)}</span>
        <p class="by">Played by ${esc(c.actor)}</p>
        <span class="tags"><span class="era">${esc(c.series)}</span>${c.side === 'villain' ? '<span class="vil">Villain</span>' : ''}</span>
        <button class="open" type="button" data-open="${esc(c.name)}">Open the file<span class="sr"> on ${esc(c.name)}</span></button>
      </div>
    </article>`).join('');
  $('none').hidden = list.length > 0;
  $('shown').textContent = `${list.length} of ${chars.length}`;
};
$('chips').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  era = b.dataset.e;
  $('chips').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
  drawCards();
});
$('q').addEventListener('input', drawCards);
drawCards();
}

/* ---------- 6. TV channel guide ---------- */
if (on('nShows')) $('nShows').textContent = shows.length;

if (on('screen')) {
let tvEra = 'All', tuned = shows[5];
let tvSeen = new Set(store.get('longbox-watched', []));
const drawTvCount = () => { $('tvCount').textContent = shows.filter(s => tvSeen.has(s.id)).length; };
const tvEras = ['All', 'Classic TV', '2010s TV', 'Disney+'];
$('tvChips').innerHTML = tvEras.map(e => `<button type="button" aria-pressed="${e === tvEra}" data-e="${e}">${e}</button>`).join('');
const drawScreen = () => {
  const s = tuned;
  $('screen').style.setProperty('--n', net[s.network]);
  $('screen').innerHTML = `<span class="chn">CH ${s.ch}</span>
    <strong>${esc(s.title)}</strong>
    <span class="meta">${esc(s.network)} · ${esc(s.years)} · ${esc(s.kind)}</span>
    <p>${esc(s.hook)}</p>${tvSeen.has(s.id) ? '<span class="seen">Watched</span>' : ''}`;
};
const drawListing = () => {
  $('listing').innerHTML = shows.filter(s => tvEra === 'All' || s.era === tvEra).map(s => `
    <li style="--n:${net[s.network]}"><button type="button" data-ch="${s.ch}" aria-current="${s === tuned}">
      <span class="ch">${s.ch}</span><span class="st">${esc(s.title)}</span><span class="nw">${esc(s.network)} · ${esc(s.years)}</span>
    </button><label class="tick" for="t-${s.id}"><input type="checkbox" id="t-${s.id}" data-id="${s.id}" ${tvSeen.has(s.id) ? 'checked' : ''}><span class="sr">Watched ${esc(s.title)}</span></label></li>`).join('');
};
$('tvChips').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  tvEra = b.dataset.e;
  $('tvChips').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
  drawListing();
});
$('listing').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  tuned = shows.find(s => s.ch === b.dataset.ch);
  $('screen').classList.remove('flick'); void $('screen').offsetWidth; $('screen').classList.add('flick');
  drawScreen(); drawListing();
  $('listing').querySelector('[aria-current=true]')?.focus({preventScroll: true});
  if (innerWidth < 900) document.querySelector('.set').scrollIntoView({block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
});
$('listing').addEventListener('change', e => {
  const id = e.target.dataset.id; if (!id) return;
  const all = new Set(store.get('longbox-watched', []));
  e.target.checked ? all.add(id) : all.delete(id);
  store.set('longbox-watched', [...all]);
  tvSeen = all; drawTvCount(); drawScreen();
  window.LB?.onWatched?.([...all]);
});
addEventListener('lb-watched', () => { tvSeen = new Set(store.get('longbox-watched', [])); drawTvCount(); drawScreen(); drawListing(); });
drawScreen(); drawListing(); drawTvCount();
$('tvTotal').textContent = shows.length;
}

/* ---------- 7. Personality quizzes (play page) ---------- */
const gem = c => `<svg class="gem" viewBox="0 0 120 120" aria-hidden="true">
  <ellipse cx="60" cy="108" rx="34" ry="6" fill="#000" opacity=".2"/>
  <path d="M60,10 L94,38 L84,92 L60,104 L36,92 L26,38 Z" fill="${c}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M60,10 L72,40 L60,104 L48,40 Z M26,38 L48,40 L36,92 M94,38 L72,40 L84,92" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M60,10 L48,40 L26,38 Z" fill="#fff" opacity=".45"/><path d="M72,40 L94,38 L84,92 L60,104 Z" fill="#000" opacity=".22"/>
  <path d="M44,22 l6,-4" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>`;
const quizzes = {
  hero: {
    qs: [
      ["It's Friday night. You are...", [['Tinkering on a project until 3am', 'iron spidey'], ['The loudest one at a big group dinner', 'thor pool'], ['Home, quietly getting ready for Monday', 'cap widow'], ['Out on a long walk with headphones in', 'hulk panther']]],
      ['Group project. Your role is...', [['The leader who makes the plan', 'cap panther'], ['The one who does it all the night before', 'iron spidey'], ['Quietly fixing everyone\'s mistakes', 'widow hulk'], ['Comic relief who somehow still gets an A', 'pool thor']]],
      ['Pick a skill:', [['Never forgetting a face', 'widow cap'], ['Fixing anything with duct tape', 'iron spidey'], ['Winning every arm-wrestle', 'hulk thor'], ['Talking your way out of anything', 'pool panther']]],
      ['Your biggest flaw:', [['Too stubborn about doing the right thing', 'cap panther'], ['Overthinking everything', 'spidey hulk'], ['A little bit of ego', 'iron thor'], ['Trust issues', 'widow pool']]],
      ['Pick a snack:', [['Shawarma', 'iron cap'], ['Pop-Tarts', 'thor hulk'], ['Chimichangas', 'pool spidey'], ['Anything homemade', 'panther widow']]],
      ['How do you deal with stress?', [['Make a list', 'cap widow'], ['Make a joke', 'spidey pool'], ['Hit the gym', 'thor hulk'], ['Build a fix', 'iron panther']]],
      ['What matters most to you?', [['Doing what\'s right', 'cap spidey'], ['Protecting my people', 'panther thor'], ['Being free to be myself', 'pool hulk'], ['Making up for my mistakes', 'widow iron']]]
    ],
    res: {
      cap: ['Captain America', 'You do the right thing even when nobody is watching, and people follow you because of it.'],
      iron: ['Iron Man', 'Big ideas, late nights, and a habit of fixing problems by building something.'],
      spidey: ['Spider-Man', 'Busy, funny and kind. You show up for your neighborhood even when you are running late.'],
      thor: ['Thor', 'Warm, loud and loyal. You lose your hammer sometimes, but never your heart.'],
      widow: ['Black Widow', 'Calm under pressure, sharp, and quietly the most capable person in the room.'],
      hulk: ['Hulk', 'Gentle until pushed too far. You feel things deeply, and you are smarter than people expect.'],
      panther: ['Black Panther', 'A thoughtful leader who carries your people with you wherever you go.'],
      pool: ['Deadpool', 'Chaotic, hilarious and secretly soft. You break the fourth wall in group chats.']
    }
  },
  stone: {
    qs: [
      ['Your ideal weekend:', [['A road trip somewhere new', 'space'], ['A long book or documentary', 'mind'], ['Making art or music', 'reality'], ['Competing in something', 'power']]],
      ['Friends come to you for...', [['Advice', 'mind soul'], ['Plans', 'time'], ['Motivation', 'power'], ['Adventures', 'space reality']]],
      ['Pick a class:', [['Philosophy', 'soul mind'], ['Physics', 'space time'], ['Art', 'reality'], ['Gym', 'power']]],
      ['Your fatal flaw:', [['Living in the past', 'time'], ['Restlessness', 'space'], ['Daydreaming', 'reality'], ['Being too intense', 'power']]],
      ['Your camera roll is mostly...', [['Photos of friends', 'soul'], ['Notes and reminders', 'time'], ['Screenshots of ideas', 'mind reality'], ['Places you have been', 'space']]],
      ['You would give anything for...', [['The people you love', 'soul'], ['The truth', 'mind'], ['A win', 'power'], ['A second chance', 'time']]]
    ],
    res: {
      space: ['The Space Stone', '#2f7cf6', 'You need room to move. New places recharge you.'],
      mind: ['The Mind Stone', '#f6c22b', 'Curious and observant. You understand people before they understand themselves.'],
      reality: ['The Reality Stone', '#e0261b', 'A dreamer who sees the world as it could be, then makes it.'],
      power: ['The Power Stone', '#8b46d9', 'Driven and intense. When you commit, you go all in.'],
      time: ['The Time Stone', '#2fbf62', 'Patient, a planner, and always thinking a few steps ahead.'],
      soul: ['The Soul Stone', '#f08a24', 'Loyal to the core. Your people are your whole world.']
    }
  }
};
if (on('pquiz')) {
let qk = 'hero', qn = 0, tally = {};
const drawQuiz = () => {
  const Q = quizzes[qk], box = $('pquiz');
  if (qn < Q.qs.length) {
    const [q, opts] = Q.qs[qn];
    box.innerHTML = `<div class="pq-top"><span>Question ${qn + 1} of ${Q.qs.length}</span>
      <span class="dots">${Q.qs.map((_, i) => `<i class="${i < qn ? 'on' : ''}"></i>`).join('')}</span></div>
      <h3>${esc(q)}</h3>
      <div class="pq-opts">${opts.map(([a, k], i) => `<button type="button" data-k="${k}"><b>${'ABCD'[i]}</b>${esc(a)}</button>`).join('')}</div>`;
    return;
  }
  const keys = Object.keys(Q.res), win = keys.reduce((a, b) => (tally[b] || 0) > (tally[a] || 0) ? b : a, keys[0]);
  const r = Q.res[win];
  // Kept on this device too, so a result from before signing up still reaches the account.
  const result = qk === 'hero' ? r[0] : r[0].replace(/^The | Stone$/g, '');
  store.set('longbox-' + qk, result);
  if (qk === 'hero') window.LB?.onHero?.(result); else window.LB?.onStone?.(result);
  const art = qk === 'hero' ? `<svg class="pic" viewBox="0 0 120 120" aria-hidden="true"><g filter="url(#rough)">${heads[r[0]]}</g></svg>` : gem(r[1]);
  box.innerHTML = `<div class="pq-res" style="--c:${qk === 'hero' ? chars.find(c => c.name === r[0]).c : r[1]}">
    <div class="pq-art">${art}</div>
    <div><p class="you">You are</p><h3>${esc(r[0])}</h3><p>${esc(qk === 'hero' ? r[1] : r[2])}</p>
    <div class="ctas"><button class="btn red" type="button" id="again">Take it again</button>
    ${qk === 'hero' ? `<button class="btn" type="button" data-open="${esc(r[0])}">Open their file</button>` : ''}
    <button class="btn" type="button" id="copyRes" data-text="I got ${esc(r[0])} on The Long Box. Which one are you?">Copy my result</button></div></div></div>`;
};
$('pquiz').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'again') { qn = 0; tally = {}; drawQuiz(); return; }
  if (b.dataset.open) { openFile(b.dataset.open); return; }
  if (b.id === 'copyRes') {
    navigator.clipboard?.writeText(`${b.dataset.text} ${location.href.split('#')[0]}`)
      .then(() => { b.textContent = 'Copied'; }, () => { b.textContent = 'Could not copy'; });
    return;
  }
  b.dataset.k.split(' ').forEach(k => tally[k] = (tally[k] || 0) + 1);
  qn++; drawQuiz();
  $('pquiz').querySelector('button').focus({preventScroll: true});
});
document.querySelectorAll('.qtabs button').forEach(b => b.addEventListener('click', () => {
  qk = b.dataset.q; qn = 0; tally = {};
  document.querySelectorAll('.qtabs button').forEach(x => x.setAttribute('aria-selected', x === b));
  drawQuiz();
}));

drawQuiz();
}

/* ---------- 9. Deep-dive character files ---------- */
const files = {
  'Namor': ['Namor McKenzie', 'Super-strength, flight with small wings on his ankles, and he can live underwater.',
    [['Marvel Comics #1 (1939)', 'One of his first stories, in the comic that launched Timely\'s heroes.'], ['Fantastic Four #4 (1962)', 'Johnny Storm finds him and brings him into the Marvel Age.']],
    'Tenoch Huerta Mejía in Black Panther: Wakanda Forever (2022), as the ruler of the undersea kingdom of Talokan.', 'He is often called Marvel\'s first mutant.'],

  'Captain America': ['Steve Rogers', 'Peak human strength and speed from the Super-Soldier Serum, plus a nearly unbreakable round shield.',
    [['Captain America Comics #1 (1941)', 'The debut.'], ['The Avengers #4 (1964)', 'The Avengers find him frozen in ice and bring him into the Marvel Age.'], ['Captain America: Winter Soldier (2005)', 'Ed Brubaker and Steve Epting\'s story that the second Cap movie is based on.']],
    'Chris Evans, from The First Avenger (2011) to Endgame (2019).', 'His first shield was shaped like a badge. The round shield showed up in issue #2.'],
  'Bucky': ['James Buchanan "Bucky" Barnes', 'Trained soldier and spy. As the Winter Soldier, he has a cybernetic arm.',
    [['Captain America Comics #1 (1941)', 'His debut as Cap\'s teen sidekick.'], ['Captain America: Winter Soldier (2005)', 'Revealed to be alive, as a brainwashed assassin.']],
    'Sebastian Stan, starting with The First Avenger (2011).', 'For decades Bucky was one of the few comic characters who stayed dead, until Ed Brubaker brought him back in 2005.'],
  'The Thing': ['Ben Grimm', 'Super-strength and a tough, rocky orange hide.',
    [['Fantastic Four #1 (1961)', 'The cosmic-ray accident that started the Marvel Age.'], ['Fantastic Four #51 (1966)', '"This Man... This Monster!", a classic Ben Grimm story.']],
    'Ebon Moss-Bachrach in The Fantastic Four: First Steps (2025).', 'His catchphrase is "It\'s clobberin\' time!"'],
  'Hulk': ['Bruce Banner', 'The angrier he gets, the stronger he gets.',
    [['The Incredible Hulk #1 (1962)', 'The gamma bomb test.'], ['Incredible Hulk #340 (1988)', 'Peter David and Todd McFarlane\'s Hulk versus Wolverine fight.'], ['Planet Hulk (2006)', 'Hulk is launched into space and becomes a gladiator.']],
    'Mark Ruffalo from The Avengers (2012) on. Edward Norton played him in 2008.', 'He was grey in his first issue. Trouble printing the grey helped turn him green.'],
  'Spider-Man': ['Peter Parker', 'Wall-crawling, spider-strength and a spider-sense for danger, plus web-shooters he built himself.',
    [['Amazing Fantasy #15 (1962)', 'The spider bite, and the lesson about power and responsibility.'], ['The Amazing Spider-Man #121–122 (1973)', '"The Night Gwen Stacy Died."']],
    'Tom Holland in the MCU, after Tobey Maguire and Andrew Garfield.', 'Amazing Fantasy #15 was the last issue of a series that was being cancelled.'],
  'Thor': ['Thor Odinson', 'God of Thunder: lightning, flight and the hammer Mjolnir.',
    [['Journey into Mystery #83 (1962)', 'The debut.'], ['Thor #337 (1983)', 'Walt Simonson\'s run begins, with Beta Ray Bill lifting the hammer.']],
    'Chris Hemsworth, starting with Thor (2011).', 'In his early comics, Thor shared a body with a human doctor named Donald Blake.'],
  'Iron Man': ['Tony Stark', 'A genius inventor in powered armor: flight, repulsors and constant upgrades.',
    [['Tales of Suspense #39 (1963)', 'The debut.'], ['Iron Man #120–128 (1979)', '"Demon in a Bottle", about Tony\'s alcoholism.'], ['Iron Man: Extremis (2005)', 'Warren Ellis and Adi Granov\'s update. Iron Man 3 borrows from it.']],
    'Robert Downey Jr., from Iron Man (2008) to Endgame (2019).', 'His first armor was grey. It turned gold in his second appearance.'],
  'Black Widow': ['Natasha Romanoff', 'An elite spy and fighter trained in the Soviet Red Room program.',
    [['Tales of Suspense #52 (1964)', 'Her debut, facing Iron Man.'], ['Black Widow (2014)', 'Nathan Edmondson and Phil Noto\'s spy series.']],
    'Scarlett Johansson, from Iron Man 2 (2010) to Black Widow (2021).', 'She started out as a Soviet spy and villain before joining the heroes.'],
  'Daredevil': ['Matt Murdock', 'Blinded as a boy by a radioactive chemical, his other senses became superhuman, including a radar sense.',
    [['Daredevil #1 (1964)', 'The debut.'], ['Daredevil #227–233 (1986)', '"Born Again" by Frank Miller and David Mazzucchelli.']],
    'Charlie Cox in Netflix\'s Daredevil (2015) and Daredevil: Born Again (2025).', 'His first costume was yellow and black. He switched to all red in issue #7.'],
  'Scarlet Witch': ['Wanda Maximoff', 'Hex powers that bend probability, and later reality itself.',
    [['The X-Men #4 (1964)', 'Her debut with her brother Quicksilver, in Magneto\'s Brotherhood.'], ['The Vision and the Scarlet Witch (1985)', 'Wanda and Vision\'s married life, a big influence on WandaVision.'], ['House of M (2005)', 'Wanda rewrites the whole world.']],
    'Elizabeth Olsen, from Age of Ultron (2015) to Doctor Strange in the Multiverse of Madness (2022).', 'She and Quicksilver joined the Avengers in Avengers #16 (1965), along with Hawkeye.'],
  'Hawkeye': ['Clint Barton', 'No powers. A world-class archer with trick arrows.',
    [['Tales of Suspense #57 (1964)', 'His debut, as a misunderstood villain.'], ['Hawkeye (2012)', 'Matt Fraction and David Aja\'s run, the basis for the Disney+ show.']],
    'Jeremy Renner, from Thor (2011) to Hawkeye (2021).', 'Kate Bishop, the other Hawkeye, debuted in Young Avengers #1 (2005).'],
  'Black Panther': ['T\'Challa', 'King of Wakanda, strengthened by the heart-shaped herb and armed with vibranium tech.',
    [['Fantastic Four #52 (1966)', 'The debut.'], ['Black Panther (1998)', 'Christopher Priest\'s run, a fan favorite.'], ['Black Panther (2016)', 'Written by Ta-Nehisi Coates.']],
    'Chadwick Boseman, from Civil War (2016) to Endgame (2019).', 'He is widely seen as the first Black superhero in mainstream American comics.'],
  'Silver Surfer': ['Norrin Radd', 'The Power Cosmic: he flies through space on his board and controls energy.',
    [['Fantastic Four #48–50 (1966)', 'The Galactus Trilogy.'], ['Silver Surfer #1 (1968)', 'His own series begins.']],
    'Doug Jones in Rise of the Silver Surfer (2007). In The Fantastic Four: First Steps (2025), the Surfer is Shalla-Bal, played by Julia Garner.', 'Jack Kirby added the Surfer to the Galactus story on his own. Stan Lee found him in the finished pages.'],
  'Deadpool': ['Wade Wilson', 'A healing factor that keeps him alive, and he knows he is in a comic.',
    [['The New Mutants #98 (1991)', 'The debut.'], ['Deadpool (1997)', 'Joe Kelly\'s run, where his comedy took off.']],
    'Ryan Reynolds, in Deadpool (2016) and Deadpool & Wolverine (2024).', 'He first appeared as a villain hired to take on Cable.']
};
Object.assign(files, moreFiles);
const dlg = $('dossier');
const slug = n => n.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const seenFilm = t => {
  const [, title, year] = t.match(/^(.*) \((\d{4})\)$/) || [];
  const film = releaseFilms.find(f => f.title === title && String(f.year) === year);
  return !!film && window.LB.watched().includes(film.id);
};
const openFile = name => {
  const c = chars.find(x => x.name === name), f = files[name];
  if (!c || !f) return;
  const [real, powers, reads, screen, comicFact] = f;
  const fact = movieFacts[name] || comicFact;
  $('dBody').innerHTML = `<div class="dos" style="--c:${c.c}">
    <div class="dpic"><span class="clip" aria-hidden="true"></span>${headArt(c)}<span class="stamp">File ${String(chars.indexOf(c) + 1).padStart(2, '0')}</span></div>
    <div class="dtext">
      <h2 id="dName">${esc(c.name)}</h2>
      <dl class="facts">
        <div><dt>Played by</dt><dd>${esc(c.actor)}</dd></div>
        <div><dt>Movie debut</dt><dd>${esc(c.film)} (${c.filmYear})</dd></div>
        <div><dt>Real name</dt><dd>${esc(real)}</dd></div>
        <div><dt>Powers</dt><dd>${esc(powers)}</dd></div>
      </dl>
      <h3>Movies to watch</h3>
      <ul class="reads">${c.watch.map(t => `<li>${esc(t)}${seenFilm(t) ? ' <em>Watched</em>' : ''}</li>`).join('')}</ul>
      <p class="dyk"><b>Did you know?</b> ${esc(fact)}</p>
      <p class="origin">From the comics: first appeared in ${esc(c.issue)} (${c.year}), created by ${esc(c.by)}.</p>
      <p class="flip"><button class="btn" type="button" data-step="-1">Previous file</button><button class="btn" type="button" data-step="1">Next file</button></p>
    </div></div>`;
  dlg.dataset.name = name;
  dlg.querySelector('.folder').scrollTop = 0;
  if (!dlg.open) { if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); }
  // The address bar follows the open file, so a file can be shared as a link.
  if (on('cards')) history.replaceState(null, '', '#' + slug(name));
};
$('dBody').addEventListener('click', e => {
  const b = e.target.closest('[data-step]'); if (!b) return;
  const step = +b.dataset.step, i = chars.findIndex(c => c.name === dlg.dataset.name);
  openFile(chars[(i + step + chars.length) % chars.length].name);
  $('dBody').querySelector(`[data-step="${step}"]`).focus({preventScroll: true});
});
dlg.addEventListener('close', () => { if (on('cards')) history.replaceState(null, '', location.pathname + location.search); });
$('dClose').addEventListener('click', () => dlg.close ? dlg.close() : dlg.removeAttribute('open'));
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
if (on('cards')) $('cards').addEventListener('click', e => {
  const b = e.target.closest('[data-open]'); if (b) openFile(b.dataset.open);
});
// characters.html#spider-man opens that file straight away.
const openHash = () => {
  const c = chars.find(x => '#' + slug(x.name) === location.hash);
  if (c && on('cards')) openFile(c.name);
};
addEventListener('hashchange', openHash);
openHash();

}
