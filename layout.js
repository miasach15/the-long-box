// Shared header, menu, drawing defs and pop-ups for every page.
// Edit the menu here once and every page updates.
{
const pages = [
  ['index.html', 'Home', 'Today\'s poll and your Marvel twin'],
  ['movies.html', 'Movies', 'Every MCU movie, in story order'],
  ['doomsday.html', 'Doomsday', 'What to watch before Doomsday'],
  ['tv.html', 'TV', 'The channel guide, 1977 to now'],
  ['characters.html', 'Characters', 'Heroes and villains from the movies'],
  ['comics.html', 'Comics', 'How to read Marvel comics'],
  ['play.html', 'Play', 'The Gauntlet and personality quizzes']
];
const here = location.pathname.split('/').pop() || 'index.html';
const defs = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <defs>
    <filter id="rough"><feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="2.2"/></filter>
    <pattern id="ht" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.1" fill="#151313" opacity=".55"/></pattern>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="table" tableValues="0 .35"/></feComponentTransfer></filter>
  </defs>
</svg>`;
const header = `<a class="skip" href="#top">Skip to the page</a>
<header class="top">
  <a class="logo" href="index.html">The Long Box</a>
  <nav class="scroll" aria-label="Pages">
    ${pages.map(([href, name]) => `<a href="${href}"${href === here ? ' aria-current="page"' : ''}>${name}</a>`).join('')}
  </nav>
  <button class="acct" id="acctBtn" type="button">Account</button>
  <button class="menu-btn" id="menuBtn" type="button" aria-expanded="false" aria-controls="drawer" aria-label="Open the menu"><i></i><i></i><i></i></button>
</header>
<div class="drawer" id="drawer" hidden>
  <div class="drawer-panel" role="dialog" aria-modal="true" aria-label="Pages">
    <div class="drawer-top"><span class="logo">The Long Box</span><button class="drawer-x" id="drawerX" type="button" aria-label="Close the menu"><i></i><i></i></button></div>
    <nav aria-label="Pages">
      ${pages.map(([href, name, desc], i) => `<a href="${href}"${href === here ? ' aria-current="page"' : ''}><span class="dn">${String(i + 1).padStart(2, '0')}</span><b>${name}</b><span class="dd">${desc}</span></a>`).join('')}
    </nav>
    <p class="drawer-foot"><a href="privacy.html">Privacy</a></p>
  </div>
</div>`;
const dialogs = `<dialog id="acct" aria-labelledby="aTitle">
  <div class="acctbox">
    <button class="pill close" id="aClose" type="button">Close</button>
    <div id="aBody"></div>
  </div>
</dialog>

<dialog id="dossier" aria-labelledby="dName">
  <div class="folder">
    <button class="pill close" id="dClose" type="button">Close file</button>
    <div id="dBody"></div>
  </div>
</dialog>`;
document.currentScript.insertAdjacentHTML('afterend', defs + header + dialogs);

// Phone menu: the three-line button opens a side panel with every page.
const drawer = document.getElementById('drawer'), btn = document.getElementById('menuBtn');
const setMenu = open => {
  if (open) { drawer.hidden = false; requestAnimationFrame(() => drawer.classList.add('open')); }
  else { drawer.classList.remove('open'); setTimeout(() => { if (!drawer.classList.contains('open')) drawer.hidden = true; }, 250); }
  btn.setAttribute('aria-expanded', open);
  document.documentElement.classList.toggle('menu-open', open);
  document.querySelectorAll('header.top, main, footer').forEach(el => { el.inert = open; }); // keep Tab inside the panel
  (open ? drawer.querySelector('nav [aria-current=page]') || drawer.querySelector('nav a') : btn).focus();
};
btn.addEventListener('click', () => setMenu(true));
document.getElementById('drawerX').addEventListener('click', () => setMenu(false));
drawer.addEventListener('click', e => { if (e.target === drawer) setMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !drawer.hidden) setMenu(false); });
}
