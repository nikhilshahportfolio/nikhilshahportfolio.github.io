// ///windows xp skin///
// turns every yellow sheet into a draggable xp window, and adds desktop icons,
// a taskbar and a start menu. remove this script + Styles/xp.css to undo.
(function xp() {
  // ---- wallpaper: a new one each visit, never the same as last visit, kept while you move between pages ----
  const WALLS = ['bliss', 'fish', 'mountain', 'stonehenge', 'autumn', 'island', 'desert'];
  const store = (box, val) => { try { return val ? box.setItem('xp-wall', val) : box.getItem('xp-wall'); } catch { return null; } };
  let wall = store(sessionStorage);
  if (!WALLS.includes(wall)) {
    const last = store(localStorage);
    const pool = WALLS.filter((w) => w !== last);
    wall = pool[Math.floor(Math.random() * pool.length)];
    store(sessionStorage, wall);
    store(localStorage, wall);
  }
  const wallUrl = (size) => `url("${new URL(`Images/xp/walls/${wall}-${size}.webp`, location.href).href}")`;
  document.documentElement.style.setProperty('--xp-wall', wallUrl('lg'));
  document.documentElement.style.setProperty('--xp-wall-sm', wallUrl('sm'));

  const sheets = [...document.querySelectorAll('.paper, .project-card, .project-card-casestudy')];
  if (!sheets.length) return;

  // a small notepad page, used on the title bars, the taskbar tabs and the start button
  const ICON = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><path d="M3 2.5h8.5l2 2V15H3z" fill="#fff" stroke="#5a7bb5"/><path d="M11.5 2.5v2h2" fill="#d6e3f7" stroke="#5a7bb5"/><path d="M3 2h8v2.2H3z" fill="#3a78d8"/><path d="M5 7h6.5M5 9h6.5M5 11h6.5M5 13h4" stroke="#7d9bd8"/></svg>');
  const page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const onHome = page === 'index.html' || page === '';
  const pageName = document.title.split(' — ')[0];
  // home is a desktop: the page does not scroll, every window scrolls inside itself
  const desk = onHome;
  if (desk) document.documentElement.classList.add('xp-desk');

  const svg = {
    folder: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M2 7h10l3 3h15v17H2z" fill="#e8b93c"/><path d="M2 12h28v15H2z" fill="#fcd462"/><path d="M2 12h28v2H2z" fill="#fff3b8"/></svg>',
    doc: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M7 3h13l6 6v20H7z" fill="#fff" stroke="#6b84b8"/><path d="M20 3v6h6" fill="#dbe6f8" stroke="#6b84b8"/><path d="M10 14h12M10 18h12M10 22h9" stroke="#7d9bd8" stroke-width="1.5"/></svg>',
    mail: '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="3" y="7" width="26" height="18" rx="2" fill="#fff" stroke="#6b84b8"/><path d="M3 9l13 9 13-9" fill="none" stroke="#3a6fd8" stroke-width="2"/></svg>',
    globe: '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13" fill="#3d95e8"/><path d="M9 9c3 1 4 4 7 4s2 4-1 5-3 4-1 7c-5-1-9-6-9-9 0-3 2-6 4-7zM20 6c3 1 5 3 6 6-2 0-4-1-5-3s-2-2-1-3z" fill="#58b84a"/><circle cx="16" cy="16" r="13" fill="none" stroke="#1d5bb8"/></svg>',
    lab: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M12 3h8M13 3v9L5 26a2 2 0 0 0 2 3h18a2 2 0 0 0 2-3l-8-14V3" fill="#e4f1ff" stroke="#4a6ea8" stroke-width="1.5"/><path d="M8 22h16l2 4a1 1 0 0 1-1 2H7a1 1 0 0 1-1-2z" fill="#4cc069"/></svg>',
  };

  // ---- title bars ----
  let top = 10;
  const wins = sheets.map((el, i) => {
    const head = el.querySelector('.project-title, .about-head');
    let title = head ? head.textContent.trim() : (onHome ? 'nikhil shah' : pageName);
    title = title.toLowerCase();

    const bar = document.createElement('div');
    bar.className = 'xp-bar';
    bar.innerHTML = `<img src="${ICON}" alt="" width="16" height="16"><span class="xp-bar-title"></span>
      <button type="button" class="xp-btn xp-min" aria-label="minimise ${title}"></button>
      <button type="button" class="xp-btn xp-max" aria-label="maximise ${title}"></button>
      <button type="button" class="xp-btn xp-close" aria-label="close ${title}"></button>`;
    bar.querySelector('.xp-bar-title').textContent = title;
    if (desk) {
      const body = document.createElement('div');
      body.className = 'xp-body';
      body.append(...el.childNodes);
      el.append(body);
    }
    el.prepend(bar);

    const w = { el, bar, title, x: 0, y: 0, tab: null };
    bar.querySelector('.xp-min').addEventListener('click', () => hide(w));
    bar.querySelector('.xp-max').addEventListener('click', () => zoom(w));
    bar.querySelector('.xp-close').addEventListener('click', () => {
      // a case study is one window: closing it goes back to the desktop (home)
      if (sheets.length === 1 && !onHome) location.href = 'index.html';
      else hide(w);
    });
    bar.addEventListener('dblclick', e => { if (!e.target.closest('.xp-btn')) zoom(w); });
    el.addEventListener('pointerdown', () => focus(w));
    el.addEventListener('focusin', () => focus(w));
    drag(w);
    if (i) el.classList.add('xp-off');
    el.style.zIndex = top - i;   // the first window sits in front, the rest go back in order
    return w;
  });

  function focus(w) {
    wins.forEach(o => {
      const on = o === w;
      o.el.classList.toggle('xp-off', !on);
      if (o.tab) o.tab.classList.toggle('is-on', on && !o.el.classList.contains('xp-hidden'));
    });
    w.el.style.zIndex = ++top;
  }

  function hide(w) {
    w.el.classList.add('xp-hidden');
    w.tab.classList.remove('is-on');
  }

  function show(w) {
    w.el.classList.remove('xp-hidden');
    focus(w);
    if (!desk) w.el.scrollIntoView({ block: 'start' });
  }

  function zoom(w) {
    if (!wide.matches) return;
    w.el.classList.toggle('xp-zoomed');
  }

  // ---- dragging, only with a mouse on a wide screen; phones keep normal scrolling ----
  const wide = matchMedia('(pointer: fine) and (min-width: 700px)');

  // Fn.js redraws the dotted lines to the left labels on resize: ask it to after a move
  let queued = false;
  function relink() {
    if (desk || queued) return;   // no labels on the desktop
    queued = true;
    requestAnimationFrame(() => { queued = false; dispatchEvent(new Event('resize')); });
  }

  // ---- desktop layout on home: windows spread across the screen, overlapping ----
  const BAR = 30, TASK = 34;
  function clamp(w) {
    if (!desk || !wide.matches || w.el.classList.contains('xp-hidden')) return;
    const r = w.el.getBoundingClientRect();
    const baseLeft = r.left - w.x, baseTop = r.top - w.y;
    w.x = Math.min(innerWidth - 60 - baseLeft, Math.max(60 - baseLeft - r.width, w.x));
    w.y = Math.min(innerHeight - TASK - BAR - baseTop, Math.max(-baseTop, w.y));
    w.el.style.translate = `${w.x}px ${w.y}px`;
  }
  // a messy desk: where each window lands, as a share of the free room (0 = left/top, 1 = right/bottom)
  const SPOTS = [[0, 0], [0.55, 0.2], [0.28, 1], [0.86, 0.62], [0.1, 0.62], [0.68, 0.95], [1, 0.04]];
  function layout() {
    if (!desk) return;
    if (!wide.matches) {
      // phones: every window fills the screen; the taskbar switches between them
      wins.forEach(w => { w.x = w.y = 0; w.el.style.translate = ''; });
      return;
    }
    const right = innerWidth > 1060 ? 110 : 12;          // room for the desktop icons
    const roomW = innerWidth - right - 12, roomH = innerHeight - TASK - 8;
    wins.forEach((w, i) => {
      const [fx, fy] = SPOTS[i % SPOTS.length];
      // the window keeps its paper size; a closed window can't be measured, so use the paper's own height
      const ww = w.el.offsetWidth || 556;
      const wh = w.el.offsetHeight || Math.min(roomH - 4, w.el.classList.contains('project-card') ? 680 : 600);
      w.el.style.setProperty('--x', Math.round(12 + fx * Math.max(0, roomW - ww)) + 'px');
      w.el.style.setProperty('--y', Math.round(6 + fy * Math.max(0, roomH - wh)) + 'px');
    });
    requestAnimationFrame(() => wins.forEach(clamp));
  }

  function drag(w) {
    let sx, sy, ox, oy, id = null;
    w.bar.addEventListener('pointerdown', e => {
      if (!wide.matches || e.button !== 0 || e.target.closest('.xp-btn')) return;
      if (w.el.classList.contains('xp-zoomed')) return;
      id = e.pointerId;
      sx = e.clientX; sy = e.clientY; ox = w.x; oy = w.y;
      w.bar.setPointerCapture(id);
      w.el.classList.add('xp-dragging');
      e.preventDefault();
    });
    w.bar.addEventListener('pointermove', e => {
      if (e.pointerId !== id) return;
      // keep the title bar reachable: never fully off the left/right edge
      const r = w.el.getBoundingClientRect();
      const baseLeft = r.left - w.x, baseTop = r.top - w.y;
      const minX = 60 - baseLeft - r.width, maxX = innerWidth - 60 - baseLeft;
      w.x = Math.min(maxX, Math.max(minX, ox + e.clientX - sx));
      w.y = oy + e.clientY - sy;
      if (desk) w.y = Math.min(innerHeight - TASK - BAR - baseTop, Math.max(-baseTop, w.y));   // title bar stays on screen
      w.el.style.translate = `${w.x}px ${w.y}px`;
      relink();
    });
    const end = e => {
      if (e.pointerId !== id) return;
      id = null;
      w.el.classList.remove('xp-dragging');
      relink();
    };
    w.bar.addEventListener('pointerup', end);
    w.bar.addEventListener('pointercancel', end);
  }

  layout();
  addEventListener('resize', layout);
  wide.addEventListener('change', layout);

  // ---- desktop icons ----
  const resume = 'https://drive.google.com/file/d/1DSEnWFs2Wst05y2El5zXqVqwUKyXH17c/view?usp=sharing';
  const places = [
    ['index.html', 'my works', svg.folder],
    ['aechlabs.html', 'aech labs', svg.lab],
    ['https://www.are.na/aech', 'are.na', svg.globe],
    [resume, 'resume', svg.doc],
    ['mailto:shahniku2004@gmail.com', 'e-mail', svg.mail],
  ];
  const icons = document.createElement('ul');
  icons.className = 'xp-icons';
  icons.setAttribute('aria-label', 'desktop');
  icons.innerHTML = places.map(([href, name, ic]) =>
    `<li><a href="${href}">${ic}<span>${name}</span></a></li>`).join('');
  document.body.append(icons);
  // on the desktop, "my works" brings every closed window back instead of reloading
  if (desk) icons.querySelector('a').addEventListener('click', e => {
    e.preventDefault();
    wins.forEach(w => { w.el.classList.remove('xp-hidden'); w.x = w.y = 0; w.el.style.translate = ''; });
    wins.slice().reverse().forEach(focus);
  });

  // ---- start menu ----
  const works = [
    ['index.html', 'home'],
    ['Ministryofmisconduct.html', 'ministry of misconduct'],
    ['Zupto.html', 'zupto'],
    ['Pouras.html', 'pou-ras'],
    ['LearningCommons.html', 'navigating the learning commons'],
    ['Gharjohumpichechhodaaye.html', 'ghar jo hum piche chhod aaye'],
  ];
  const item = ([href, name], ic) => {
    const cur = href.toLowerCase() === page ? ' aria-current="page"' : '';
    return `<li><a href="${href}"${cur}>${ic}<span>${name}</span></a></li>`;
  };
  const menu = document.createElement('nav');
  menu.className = 'xp-menu';
  menu.id = 'xp-menu';
  menu.hidden = true;
  menu.setAttribute('aria-label', 'start menu');
  menu.innerHTML = `
    <div class="xp-menu-head"><img src="Images/Me_new-264.webp" alt="" width="42" height="42" loading="lazy">nikhil shah</div>
    <ul>
      ${works.map(w => item(w, w[0] === 'index.html' ? svg.folder : svg.doc)).join('')}
      <li class="xp-sep" role="separator"></li>
      ${item(['aechlabs.html', 'aech labs'], svg.lab)}
      ${item(['https://www.are.na/aech', 'are.na'], svg.globe)}
      ${item([resume, 'resume'], svg.doc)}
      ${item(['mailto:shahniku2004@gmail.com', 'shahniku2004@gmail.com'], svg.mail)}
    </ul>
    <div class="xp-menu-foot">interaction designer</div>`;

  // ---- taskbar ----
  const task = document.createElement('div');
  task.className = 'xp-task';
  task.innerHTML = `
    <button type="button" class="xp-start" aria-expanded="false" aria-controls="xp-menu"><img src="${ICON}" alt="" width="20" height="20">start</button>
    <div class="xp-tasks" role="group" aria-label="open windows"></div>
    <div class="xp-tray"><time></time></div>`;
  const tasks = task.querySelector('.xp-tasks');
  wins.forEach((w, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'xp-tab' + (i === 0 ? ' is-on' : '');
    // on the desktop the tabs are numbered (home, project 1, project 2 … about); the window keeps its name
    const nav = w.el.dataset.nav || '';
    const label = desk && nav ? nav.toLowerCase().replace(/^project(\d+)$/, 'project $1') : w.title;
    b.title = w.title;
    b.innerHTML = `<img src="${ICON}" alt="" width="16" height="16"><span></span>`;
    b.querySelector('span').textContent = label;
    b.addEventListener('click', () => {
      const shown = !w.el.classList.contains('xp-hidden');
      if (shown && b.classList.contains('is-on')) hide(w);
      else show(w);
    });
    w.tab = b;
    tasks.append(b);
  });
  document.body.append(menu, task);
  // the site opens on the home window alone; the rest wait on the taskbar
  if (desk) wins.slice(1).forEach(hide);

  const start = task.querySelector('.xp-start');
  const setMenu = open => {
    menu.hidden = !open;
    start.setAttribute('aria-expanded', open);
    if (open) menu.querySelector('a').focus({ preventScroll: true });
  };
  start.addEventListener('click', () => setMenu(menu.hidden));
  document.addEventListener('pointerdown', e => {
    if (!menu.hidden && !menu.contains(e.target) && !start.contains(e.target)) setMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !menu.hidden) { setMenu(false); start.focus(); }
  });

  // tray clock, india time like the clock on the home page
  const clock = task.querySelector('.xp-tray time');
  const tick = () => {
    clock.textContent = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' });
  };
  tick();
  setInterval(tick, 30000);
})();
