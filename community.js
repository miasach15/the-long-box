// The Long Box: daily polls, open polls and optional accounts, powered by Supabase.
// Voting needs no sign-up: each browser gets a guest session, so it is one vote per poll.
// Accounts (email + password) add a display name, a favorite hero and synced watch progress.
{
const C = window.LONGBOX_CONFIG || {};
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const pad = n => String(n).padStart(2, '0');
const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const prettyDay = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString(undefined, {weekday: 'long', month: 'long', day: 'numeric'}); };

// The Supabase library is only downloaded once the site has its keys (config.js).
const LIB = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js';
const configured = !!(C.supabaseUrl && C.supabaseAnonKey);
const accountsOpen = C.accountsOpen !== false;
const emailReady = C.emailReady !== false;
const loadLib = () => new Promise((ok, fail) => {
  const s = document.createElement('script');
  s.src = LIB; s.onload = ok; s.onerror = () => fail(new Error('Could not load the account system.'));
  document.head.append(s);
});
let sb = null;
let user = null, profile = null, daily = null, open = [], mine = new Map(), results = new Map(), streak = 0;
const isMember = () => user && !user.is_anonymous;

/* ---------- Polls ---------- */
const sample = {id: 0, question: 'Best Infinity Saga movie?', options: ['The Avengers', 'The Winter Soldier', 'Infinity War', 'Endgame'], day: today()};

const pollHTML = (p, opts = {}) => {
  const pick = mine.get(p.id), res = results.get(p.id);
  const head = p.day ? `Daily poll · ${esc(prettyDay(p.day))}` : 'Open poll';
  let body;
  if (pick === undefined || !res) {
    body = `<div class="popts">${p.options.map((o, i) => `<button type="button" data-poll="${p.id}" data-i="${i}" ${opts.disabled ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div>`;
  } else {
    const total = res.reduce((a, b) => a + b, 0) || 1;
    body = `<ul class="pres">${p.options.map((o, i) => {
      const pct = Math.round(res[i] / total * 100);
      return `<li class="${i === pick ? 'me' : ''}"><span><b>${esc(o)}</b>${i === pick ? ' <em>Your pick</em>' : ''}</span><span>${pct}%</span><i><b style="width:${pct}%"></b></i></li>`;
    }).join('')}</ul><p class="ptotal">${total} ${total === 1 ? 'vote' : 'votes'}</p>`;
  }
  return `<p class="phead">${head}</p><h3>${esc(p.question)}</h3>${body}`;
};

const nextIn = () => {
  const n = new Date(), m = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1);
  const mins = Math.max(1, Math.round((m - n) / 60000));
  return `${Math.floor(mins / 60)}h ${pad(mins % 60)}m`;
};
const drawDaily = () => {
  const el = $('daily');
  if (!daily) { el.innerHTML = `<p class="phead">Daily poll</p><h3>No poll today. Check back tomorrow.</h3>`; return; }
  el.innerHTML = pollHTML(daily) + `<div class="pfoot">
    <span class="streak"><b>${streak}</b> day${streak === 1 ? '' : 's'} in a row</span>
    <span>Next poll in <b id="nextIn">${nextIn()}</b></span></div>`;
};
const drawOpen = () => { $('morePolls').innerHTML = open.map(p => `<article class="poll mini">${pollHTML(p)}</article>`).join(''); };
setInterval(() => { const n = $('nextIn'); if (n) n.textContent = nextIn(); }, 30000);

const note = t => { if ($('pollNote')) $('pollNote').textContent = t; };

const loadResults = async ids => {
  await Promise.all(ids.map(async id => {
    const {data, error} = await sb.rpc('poll_results', {p: id});
    if (error) throw error;
    const p = [daily, ...open].find(x => x && x.id === id);
    const counts = p.options.map(() => 0);
    data.forEach(r => { counts[r.choice] = Number(r.n); });
    results.set(id, counts);
  }));
};
const calcStreak = days => {
  const set = new Set(days);
  const d = new Date();
  const key = x => `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`;
  if (!set.has(key(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (set.has(key(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
};
const loadPolls = async () => {
  if (!$('daily')) return;
  const [d, o] = await Promise.all([
    sb.from('polls').select('id,question,options,day').not('day', 'is', null).lte('day', today()).order('day', {ascending: false}).limit(1),
    sb.from('polls').select('id,question,options,day').is('day', null).order('id')
  ]);
  if (d.error) throw d.error;
  if (o.error) throw o.error;
  daily = d.data[0] || null; open = o.data;
  mine = new Map(); streak = 0;
  if (user) {
    const v = await sb.from('votes').select('poll_id,choice,polls(day)');
    if (v.error) throw v.error;
    v.data.forEach(r => mine.set(r.poll_id, r.choice));
    streak = calcStreak(v.data.map(r => r.polls?.day).filter(Boolean));
  }
  await loadResults([...mine.keys()].filter(id => id === daily?.id || open.some(p => p.id === id)));
  drawDaily(); drawOpen(); note('');
};

const vote = async (id, i) => {
  try {
    if (!user) {
      const {data, error} = await sb.auth.signInAnonymously();
      if (error) throw error;
      user = data.user;
    }
    const {error} = await sb.from('votes').insert({poll_id: id, choice: i});
    if (error && error.code !== '23505') throw error;
    await loadPolls();
  } catch (e) {
    note(`Your vote did not go through: ${e.message}`);
  }
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-poll]');
  if (!b || !sb) return;
  b.closest('.popts').querySelectorAll('button').forEach(x => { x.disabled = true; });
  vote(+b.dataset.poll, +b.dataset.i);
});

/* ---------- Accounts ---------- */
const dlg = $('acct');
let tab = 'in', confirmDelete = false, flash = '';
const field = (id, label, type, extra = '') => `<label for="${id}">${label}<input id="${id}" name="${id}" type="${type}" ${extra}></label>`;
/* Variant ID card: a copper-on-black, art deco member card. */
const idNo = id => {
  const n = String(parseInt((id || '').replace(/[^0-9a-f]/gi, '').slice(0, 10) || '0', 16)).padStart(12, '0').slice(-12);
  return `414-${n.slice(0, 6)}-${n.slice(6)}`;
};
const monthYear = d => new Date(d || Date.now()).toLocaleDateString(undefined, {month: 'short', year: 'numeric'});
const variantCard = sample => {
  const name = sample ? 'Your name' : (profile?.display_name || (user.email || '').split('@')[0] || 'Variant');
  const fav = sample ? 'Loki' : profile?.fav_hero;
  const count = sample ? 12 : (profile?.watched || []).length;
  const pic = fav && window.LB?.headSVG ? window.LB.headSVG(fav) : '';
  return `<figure class="vid${sample ? ' sample' : ''}" aria-label="${sample ? 'Sample variant ID card' : 'Your variant ID card'}">
    <div class="vid-in">
      <p class="vid-org">The Long Box · Variant registry</p>
      <p class="vid-no">${sample ? '414-000000-000000' : idNo(user.id)}</p>
      <p class="vid-mono" aria-hidden="true">L<i></i>B</p>
      <div class="vid-photo">${pic || '<span>?</span>'}</div>
      <p class="vid-name">${esc(name)}</p>
      <dl class="vid-facts">
        <div><dt>Favorite hero</dt><dd>${esc(fav || 'Take the quiz')}</dd></div>
        <div><dt>Watched</dt><dd>${count}</dd></div>
        <div><dt>Variant since</dt><dd>${esc(monthYear(sample ? null : user.created_at))}</dd></div>
      </dl>
      <div class="vid-foot" aria-hidden="true"><i></i><i></i><i></i></div>
    </div>
    ${sample ? `<figcaption>${accountsOpen ? 'Make an account to get your own Variant ID card.' : 'Every account will get its own Variant ID card.'}</figcaption>` : ''}
  </figure>`;
};
// Someone who voted as a guest confirms their email first and picks a password after:
// Supabase will not take a password for an unconfirmed address. Password resets land here too.
let recovering = /type=recovery/.test(location.hash);
const needsPassword = () => isMember() && (recovering || user.user_metadata?.needs_password);
const drawAcct = msg => {
  const m = msg ? `<p class="amsg" role="status">${esc(msg)}</p>` : '';
  if (!sb) {
    $('aBody').innerHTML = `<h2 id="aTitle">Accounts</h2>${variantCard(true)}<p>Accounts open when the site is connected to its database.</p>`;
    return;
  }
  if (needsPassword()) {
    $('aBody').innerHTML = `<h2 id="aTitle">Choose a password</h2>
      <p>${recovering ? 'Pick a new password for your account.' : 'Your email is confirmed. Pick a password so you can sign in on any device.'}</p>
      <form id="passForm" class="aform">
        ${field('aNew', 'New password', 'password', 'required minlength="8" autocomplete="new-password"')}
        <button class="btn red" type="submit">Save password</button>
      </form>${m}`;
    return;
  }
  if (isMember()) {
    $('aBody').innerHTML = `<h2 id="aTitle">Your account</h2>
      ${variantCard(false)}
      <p>Signed in as <b>${esc(user.email || '')}</b></p>
      <form id="profForm" class="aform">
        ${field('aName', 'Display name', 'text', `minlength="2" maxlength="24" autocomplete="nickname" value="${esc(profile?.display_name || '')}"`)}
        <p class="afact">Favorite hero: <b>${esc(profile?.fav_hero || 'Take the hero quiz to set one')}</b></p>
        <p class="afact">Movies and shows watched: <b>${(profile?.watched || []).length}</b>, synced across your devices</p>
        <button class="btn red" type="submit">Save</button>
      </form>
      ${m}
      <div class="arow">
        <button class="btn" type="button" id="aOut">Sign out</button>
        <button class="btn danger" type="button" id="aDel">${confirmDelete ? 'Yes, delete everything' : 'Delete my account'}</button>
      </div>
      ${confirmDelete ? '<p class="amsg">This removes your account, votes and saved progress for good. Press the button again to confirm.</p>' : ''}`;
    return;
  }
  if (!accountsOpen) {
    $('aBody').innerHTML = `<h2 id="aTitle">Accounts are coming soon</h2>${variantCard(true)}
      <p>You can already vote in the polls without one. Your ticks and quiz results are saved on this device, and they will move into your account when you make one here.</p>`;
    return;
  }
  $('aBody').innerHTML = `<h2 id="aTitle">${tab === 'in' ? 'Sign in' : 'Create an account'}</h2>
    ${tab === 'up' ? variantCard(true) : ''}
    <div class="atabs" role="tablist">
      <button type="button" role="tab" data-tab="in" aria-selected="${tab === 'in'}">Sign in</button>
      <button type="button" role="tab" data-tab="up" aria-selected="${tab === 'up'}">Create account</button>
    </div>
    <p>You can vote without an account. An account saves your display name, favorite hero and watch progress on every device.</p>
    <form id="authForm" class="aform">
      ${tab === 'up' ? field('aName', 'Display name', 'text', 'required minlength="2" maxlength="24" autocomplete="nickname"') : ''}
      ${field('aEmail', 'Email', 'email', 'required autocomplete="email"')}
      ${field('aPass', 'Password', 'password', `required minlength="8" autocomplete="${tab === 'in' ? 'current-password' : 'new-password'}"`)}
      ${tab === 'up' && !emailReady ? '<p class="afine">Save your password somewhere safe. The site cannot send reset emails yet.</p>' : ''}
      ${tab === 'up' ? `<label class="check" for="aAge"><input id="aAge" type="checkbox" required> I am 13 or older</label>
        <p class="afine">By signing up you agree to how we handle your data in the <a href="privacy.html">privacy page</a>.</p>` : ''}
      <button class="btn red" type="submit">${tab === 'in' ? 'Sign in' : 'Create account'}</button>
      ${tab === 'in' && emailReady ? '<button class="link" type="button" id="aForgot">Forgot your password?</button>' : ''}
    </form>${m}`;
};
// Signing in or out redraws the panel a moment later, so the message is kept for that redraw.
const plain = err => ({
  user_already_exists: 'That email already has an account. Sign in instead.',
  email_exists: 'That email already has an account. Sign in instead.',
  invalid_credentials: 'That email and password do not match.',
  weak_password: 'Pick a longer or less common password.',
  email_address_invalid: 'That email address does not look right. Check it for typos.',
  over_request_rate_limit: 'Too many tries from this connection. Wait a few minutes and try again.'
})[err.code] || err.message;
const say = msg => { flash = msg; drawAcct(msg); };
const openAcct = () => { confirmDelete = false; flash = ''; drawAcct(); dlg.showModal ? dlg.showModal() : dlg.setAttribute('open', ''); };
const drawBtn = () => { $('acctBtn').textContent = isMember() ? (profile?.display_name || 'My account') : accountsOpen ? 'Sign in' : 'Account'; };

const syncProfile = async () => {
  if (!isMember()) { profile = null; drawBtn(); return; }
  let {data, error} = await sb.from('profiles').select('*').eq('id', user.id).maybeSingle();
  if (error) throw error;
  const local = window.LB?.watched?.() || [];
  const norm = window.LB?.normIds || (x => x);
  const merged = norm([...(data?.watched || []), ...local]);
  const row = {id: user.id, display_name: data?.display_name || user.user_metadata?.display_name || null, fav_hero: data?.fav_hero || window.LB?.quizResult?.('hero') || null, fav_stone: data?.fav_stone || window.LB?.quizResult?.('stone') || null, watched: merged, updated_at: new Date().toISOString()};
  ({data, error} = await sb.from('profiles').upsert(row).select().single());
  if (error) throw error;
  profile = data;
  window.LB?.setWatched?.(merged);
  drawBtn();
};
const saveProfile = async patch => {
  if (!isMember()) return;
  const {data, error} = await sb.from('profiles').update({...patch, updated_at: new Date().toISOString()}).eq('id', user.id).select().single();
  if (error) throw error;
  profile = data; drawBtn();
};
let wTimer;
window.LB = Object.assign(window.LB || {}, {
  onWatched: ids => { if (!isMember()) return; clearTimeout(wTimer); wTimer = setTimeout(() => saveProfile({watched: ids}).catch(() => {}), 800); },
  onHero: name => { if (isMember()) saveProfile({fav_hero: name}).catch(() => {}); },
  onStone: name => { if (isMember()) saveProfile({fav_stone: name}).catch(() => {}); }
});

$('acctBtn').addEventListener('click', openAcct);
$('aClose').addEventListener('click', () => dlg.close ? dlg.close() : dlg.removeAttribute('open'));
dlg.addEventListener('click', async e => {
  if (e.target === dlg) { dlg.close(); return; }
  const t = e.target.closest('[data-tab]');
  if (t) { tab = t.dataset.tab; flash = ''; drawAcct(); return; }
  if (e.target.id === 'aForgot') {
    const email = $('aEmail');
    if (!email.reportValidity()) return;
    const address = email.value.trim();
    const {error} = await sb.auth.resetPasswordForEmail(address, {redirectTo: new URL('./', location.href).href});
    drawAcct(error ? error.message : 'If that address has an account, a reset link is on its way.');
    $('aEmail').value = address;
    return;
  }
  if (e.target.id === 'aOut') { tab = 'in'; flash = 'Signed out.'; await sb.auth.signOut(); return; }
  if (e.target.id === 'aDel') {
    if (!confirmDelete) { confirmDelete = true; drawAcct(); return; }
    const {error} = await sb.rpc('delete_me');
    if (error) { drawAcct(error.message); return; }
    tab = 'in'; flash = 'Your account and data are deleted.';
    await sb.auth.signOut();
  }
});
dlg.addEventListener('submit', async e => {
  e.preventDefault();
  flash = '';
  const v = id => $(id)?.value.trim();
  try {
    if (e.target.id === 'passForm') {
      const {data, error} = await sb.auth.updateUser({password: $('aNew').value, data: {needs_password: false}});
      if (error) throw error;
      user = data.user; recovering = false;
      say('Password saved.');
      return;
    }
    if (e.target.id === 'profForm') { await saveProfile({display_name: v('aName') || null}); say('Saved.'); return; }
    if (tab === 'in') {
      const {error} = await sb.auth.signInWithPassword({email: v('aEmail'), password: $('aPass').value});
      if (error) throw error;
      return;
    }
    const email = v('aEmail'), password = $('aPass').value, display_name = v('aName');
    const checkEmail = 'Check your email for a link to confirm your account.';
    if (!user?.is_anonymous) {
      const {data, error} = await sb.auth.signUp({email, password, options: {data: {display_name}}});
      if (error) throw error;
      say(data.session ? 'Account created.' : checkEmail);
      return;
    }
    // Turn the guest into a member, so the votes they already cast stay theirs.
    const {data, error} = await sb.auth.updateUser({email, data: {display_name, needs_password: true}});
    if (error?.code === 'email_exists') { tab = 'in'; say('That email already has an account. Sign in instead.'); return; }
    if (error) throw error;
    if (data.user.is_anonymous) { say(`${checkEmail} You will pick your password after that.`); return; }
    const done = await sb.auth.updateUser({password, data: {needs_password: false}});
    if (done.error) throw done.error;
    await sb.auth.refreshSession();
    user = done.data.user;
    await syncProfile();
    say('Account created.');
  } catch (err) {
    say(plain(err));
  }
});

/* ---------- Marvel Twins ---------- */
// Opt-in matching. Members only ever receive their top 3 twins and what they share, never emails or full lists.
const twinBox = $('twinBox');
const sampleTwins = [
  {display_name: 'QuillMixtape', fav_hero: 'Spider-Man', fav_stone: 'Soul', watched_count: 31, shared_watched: 24, shared_titles: ['film-iron-man', 'film-guardians-of-the-galaxy', 'tv-loki'], polls_together: 9, polls_agree: 7, match: 86, card_no: '414-208113-570942'},
  {display_name: 'WakandaWeekend', fav_hero: 'Black Panther', fav_stone: 'Mind', watched_count: 22, shared_watched: 17, shared_titles: ['film-black-panther', 'film-avengers-endgame'], polls_together: 6, polls_agree: 4, match: 71, card_no: '414-660291-031875'},
  {display_name: 'TimeVariant', fav_hero: 'Loki', fav_stone: 'Time', watched_count: 40, shared_watched: 19, shared_titles: ['tv-loki', 'film-thor'], polls_together: 8, polls_agree: 4, match: 58, card_no: '414-117450-884301'}
];
const twinCard = (t, mine) => {
  const titles = (t.shared_titles || []).map(id => window.LB?.titleOf?.(id)).filter(Boolean).slice(0, 3);
  const pic = (t.fav_hero && window.LB?.headSVG?.(t.fav_hero)) || '<span>?</span>';
  const same = (a, b) => a && b && a === b ? ' <em>Same as you</em>' : '';
  return `<article class="twin">
    <div class="tw-top"><span>Variant ${esc(t.card_no)}</span><b>${t.match}%</b></div>
    <div class="tw-pic">${pic}</div>
    <h3>${esc(t.display_name)}</h3>
    <ul>
      <li>Both watched <b>${t.shared_watched}</b>${titles.length ? `, including ${titles.map(esc).join(', ')}` : ''}</li>
      ${t.polls_together ? `<li>Agree on <b>${t.polls_agree}</b> of ${t.polls_together} polls you both voted in</li>` : ''}
      <li>Hero: <b>${esc(t.fav_hero || 'Not set')}</b>${same(t.fav_hero, mine?.fav_hero)}</li>
      <li>Stone: <b>${esc(t.fav_stone || 'Not set')}</b>${same(t.fav_stone, mine?.fav_stone)}</li>
    </ul>
  </article>`;
};
const drawTwins = async () => {
  if (!twinBox) return;
  if (!sb || (!accountsOpen && !isMember())) {
    twinBox.innerHTML = `<div class="twins">${sampleTwins.map(t => twinCard(t, {fav_hero: 'Spider-Man', fav_stone: 'Soul'})).join('')}</div>
      <p class="pnote">${sb ? 'Coming soon. These are sample twins: real matching starts when accounts open.' : 'Sample twins. Matching switches on once the site is connected to its database.'}</p>`;
    return;
  }
  if (!isMember()) {
    twinBox.innerHTML = `<div class="twin-cta"><p>Twins are for members. Make a free account, tick what you have watched, take the quizzes, and switch on Marvel Twins.</p>
      <button class="btn red" type="button" id="twinJoin">Make an account</button></div>`;
    return;
  }
  if (!profile?.twin_opt_in) {
    twinBox.innerHTML = `<div class="twin-cta">
      <p><b>What other twins will see:</b> your display name, your favorite hero and Infinity Stone, how many movies and shows you have watched, and what you have in common. Never your email.</p>
      ${profile?.display_name ? '' : `<label for="twinName">Pick a display name first<input id="twinName" type="text" minlength="2" maxlength="24" autocomplete="nickname"></label>`}
      <button class="btn red" type="button" id="twinOn">Switch on Marvel Twins</button></div>`;
    return;
  }
  twinBox.innerHTML = '<p class="pnote">Finding your twins…</p>';
  const {data, error} = await sb.rpc('find_twins');
  if (error) { twinBox.innerHTML = `<p class="pnote">Could not load twins: ${esc(error.message)}</p>`; return; }
  twinBox.innerHTML = (data.length
    ? `<div class="twins">${data.map(t => twinCard(t, profile)).join('')}</div>`
    : `<p class="twin-empty">No twins yet. Tick more movies, vote in a few polls and take both quizzes, then check back as more fans join.</p>`)
    + `<div class="arow"><button class="btn" type="button" id="twinRefresh">Refresh</button><button class="btn" type="button" id="twinOff">Switch off Marvel Twins</button></div>`;
};
twinBox?.addEventListener('click', async e => {
  const id = e.target.id;
  try {
    if (id === 'twinJoin') { tab = 'up'; openAcct(); }
    if (id === 'twinOn') {
      const name = $('twinName')?.value.trim();
      if (!profile?.display_name && (!name || name.length < 2)) { $('twinName').focus(); return; }
      await saveProfile(name ? {twin_opt_in: true, display_name: name} : {twin_opt_in: true});
      await drawTwins();
    }
    if (id === 'twinOff') { await saveProfile({twin_opt_in: false}); await drawTwins(); }
    if (id === 'twinRefresh') await drawTwins();
  } catch (err) {
    twinBox.insertAdjacentHTML('beforeend', `<p class="pnote">${esc(err.message)}</p>`);
  }
});

/* ---------- Start ---------- */
const start = async () => {
  if (configured) {
    try { await loadLib(); sb = window.supabase.createClient(C.supabaseUrl, C.supabaseAnonKey); } catch (e) { console.warn(e.message); }
  }
  if (!sb) {
    if ($('daily')) {
      $('daily').innerHTML = pollHTML(sample, {disabled: true});
      note(configured ? 'Could not reach the poll server. Try again in a minute.' : 'Sample poll. Live voting switches on once the site is connected to its database.');
    }
    drawBtn();
    drawTwins();
    return;
  }
  try {
    const {data} = await sb.auth.getSession();
    user = data.session?.user || null;
    await syncProfile();
    await loadPolls();
    await drawTwins();
    if (needsPassword()) openAcct();
  } catch (e) {
    if ($('daily')) {
      $('daily').innerHTML = pollHTML(sample, {disabled: true});
      note('Could not reach the poll server. Live polls and accounts work on the full site.');
    }
  }
  sb.auth.onAuthStateChange((evt, session) => {
    const was = user?.id;
    user = session?.user || null;
    if (evt === 'SIGNED_IN' || evt === 'SIGNED_OUT' || evt === 'USER_UPDATED' || user?.id !== was) {
      setTimeout(async () => {
        try { await syncProfile(); await loadPolls(); await drawTwins(); } catch (e) { note(e.message); }
        if (dlg.open) drawAcct(flash || (isMember() ? 'Signed in.' : ''));
      }, 0);
    }
  });
};
start();
}
