(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const body = document.body;

  /* Loader */
  (() => {
    const bar = $('.loader__bar span');
    const imgs = $$('img').filter(i => !i.loading || i.loading !== 'lazy');
    let done = 0;
    const total = Math.max(imgs.length, 1);
    const step = () => { done++; bar.style.transform = `scaleX(${Math.min(done / total, 1)})`; };
    imgs.forEach(i => (i.complete ? step() : (i.addEventListener('load', step, { once: true }), i.addEventListener('error', step, { once: true }))));
    let ready = false;
    const go = () => {
      if (ready) return; ready = true;
      bar.style.transform = 'scaleX(1)';
      setTimeout(() => { body.classList.add('is-ready'); body.classList.remove('is-loading'); }, reduce ? 0 : 450);
      setTimeout(() => $('.loader').remove(), 2200);
    };
    window.addEventListener('load', () => setTimeout(go, 700));
    setTimeout(go, 3500);
  })();

  /* Year */
  $$('[data-year]').forEach(e => (e.textContent = new Date().getFullYear()));

  /* Mobile nav */
  const burger = $('.hdr__burger');
  burger.addEventListener('click', () => {
    const open = body.classList.toggle('nav-open');
    burger.setAttribute('aria-expanded', open);
    $('.mnav').setAttribute('aria-hidden', !open);
  });
  $$('.mnav a').forEach(a => a.addEventListener('click', () => { body.classList.remove('nav-open'); burger.setAttribute('aria-expanded', false); }));

  /* Header */
  const hdr = $('.hdr');
  let lastY = 0;

  /* Custom cursor */
  const cur = $('.cursor');
  const mouse = { x: innerWidth / 2, y: innerHeight / 2 };
  const ring = { x: mouse.x, y: mouse.y };
  addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
  if (fine) {
    document.addEventListener('mouseover', e => {
      const t = e.target;
      cur.classList.toggle('is-view', !!t.closest('.g, .hz__item, .spot__media'));
      cur.classList.toggle('is-link', !!t.closest('a, button') && !t.closest('.g, .hz__item'));
    });
  }

  /* Magnetic buttons */
  if (fine && !reduce) {
    $$('.magnet').forEach(b => {
      b.addEventListener('mousemove', e => {
        const r = b.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * .25;
        const y = (e.clientY - r.top - r.height / 2) * .35;
        b.style.transform = `translate(${x}px, ${y}px)`;
      });
      b.addEventListener('mouseleave', () => (b.style.transform = ''));
    });
  }

  /* Tilt */
  if (fine && !reduce) {
    $$('.tilt').forEach(el => {
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - .5;
        const py = (e.clientY - r.top) / r.height - .5;
        el.style.setProperty('--ry', `${px * 10}deg`);
        el.style.setProperty('--rx', `${-py * 10}deg`);
      });
      el.addEventListener('mouseleave', () => { el.style.setProperty('--ry', '0deg'); el.style.setProperty('--rx', '0deg'); });
    });
  }

  /* Reveal */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .15, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal, .fact').forEach(el => io.observe(el));
  // clip-path hides the box from IntersectionObserver in Chromium, so check these by position
  let clipEls = $$('.reveal-img');
  const checkClip = () => {
    if (!clipEls.length) return;
    const vh = innerHeight;
    clipEls = clipEls.filter(el => {
      const r = el.getBoundingClientRect();
      if (r.top < vh * .9 && r.bottom > 0) { el.classList.add('in'); return false; }
      return true;
    });
  };

  /* Stagger siblings */
  $$('.facts, .gal__grid').forEach(g => [...g.children].forEach((c, i) => (c.style.transitionDelay = `${(i % 4) * .09}s`)));

  /* Counters */
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    cio.unobserve(e.target);
    const el = e.target, to = +el.dataset.count, t0 = performance.now(), d = 1800;
    const f = t => { const p = clamp((t - t0) / d, 0, 1); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 4))); if (p < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  }), { threshold: .6 });
  $$('[data-count]').forEach(el => cio.observe(el));

  /* Word by word */
  const words = $('[data-words]');
  words.innerHTML = words.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(' ');
  const wspans = $$('.w', words);

  /* Hero parallax cards */
  const hcards = $$('.hcard');
  const hp = { x: 0, y: 0 };
  const heroBg = $('.hero__bg');

  /* Zoom section */
  const zoom = $('.zoom'), zMedia = $('.zoom__media'), zText = $('.zoom__text');

  /* Horizontal */
  const hz = $('.hz'), hzTrack = $('.hz__track'), hzProg = $('.hz__progress');
  const hzImgs = $$('.hz__img img');
  let hzDist = 0;
  const sizeHz = () => {
    hzDist = Math.max(0, hzTrack.scrollWidth - innerWidth + parseFloat(getComputedStyle(hzTrack).paddingLeft));
    hz.style.height = `${innerHeight + hzDist}px`;
  };
  sizeHz();
  addEventListener('resize', sizeHz);
  addEventListener('load', sizeHz);

  /* Category hover image */
  const float = $('.cats__float'), floatIn = $('.cats__float-in');
  const fpos = { x: 0, y: 0, vx: 0 };
  let catOn = false;
  if (fine) {
    $$('.cat').forEach(c => {
      c.addEventListener('mouseenter', () => { floatIn.style.backgroundImage = `url(${c.dataset.img})`; float.classList.add('on'); catOn = true; });
      c.addEventListener('mouseleave', () => { float.classList.remove('on'); catOn = false; });
    });
    $$('.cat').forEach(c => { const i = new Image(); i.src = c.dataset.img; });
  } else {
    $$('.cat').forEach(c => c.addEventListener('click', () => {
      const was = c.classList.contains('open');
      $$('.cat.open').forEach(o => o.classList.remove('open'));
      if (!was) c.classList.add('open');
    }));
  }

  /* Main loop */
  const loop = () => {
    const y = scrollY, vh = innerHeight;

    // header
    hdr.classList.toggle('is-solid', y > 60);
    hdr.classList.toggle('is-hidden', y > lastY && y > 500 && !body.classList.contains('nav-open'));
    lastY = y;
    checkClip();

    // cursor
    if (fine) {
      ring.x = lerp(ring.x, mouse.x, .18); ring.y = lerp(ring.y, mouse.y, .18);
      cur.firstElementChild.style.transform = `translate(${mouse.x}px, ${mouse.y}px) translate(-50%, -50%)`;
      cur.lastElementChild.style.transform = `translate(${ring.x}px, ${ring.y}px) translate(-50%, -50%)`;
    }

    if (!reduce) {
      // hero
      if (y < vh * 1.2) {
        hp.x = lerp(hp.x, mouse.x / innerWidth - .5, .06);
        hp.y = lerp(hp.y, mouse.y / vh - .5, .06);
        hcards.forEach((c, i) => {
          const d = +c.dataset.depth;
          c.style.transform = `translate3d(${hp.x * d}px, ${hp.y * d - y * (.08 + i * .07)}px, 0)`;
        });
        heroBg.style.transform = `translate3d(0, ${y * .25}px, 0)`;
      }

      // category float
      if (fine) {
        const nx = lerp(fpos.x, mouse.x, .14);
        fpos.vx = lerp(fpos.vx, nx - fpos.x, .2);
        fpos.x = nx; fpos.y = lerp(fpos.y, mouse.y, .14);
        float.style.left = `${fpos.x}px`; float.style.top = `${fpos.y}px`;
        float.style.setProperty('--rot', `${clamp(fpos.vx * .6, -12, 12)}deg`);
      }
    }

    // words
    {
      const r = words.getBoundingClientRect();
      const p = clamp((vh * .85 - r.top) / (r.height + vh * .35), 0, 1);
      const n = Math.round(p * wspans.length);
      wspans.forEach((s, i) => s.classList.toggle('on', i < n));
    }

    // zoom
    {
      const r = zoom.getBoundingClientRect();
      const p = clamp(-r.top / (r.height - vh), 0, 1);
      const e = 1 - Math.pow(1 - clamp(p / .6, 0, 1), 3);
      zMedia.style.setProperty('--ci', `${lerp(28, 0, e)}%`);
      zMedia.style.setProperty('--cx', `${lerp(30, 0, e)}%`);
      zMedia.style.setProperty('--cr', `${lerp(24, 0, e)}px`);
      zMedia.style.setProperty('--zs', lerp(1.35, 1, e));
      zMedia.style.setProperty('--zo', lerp(0, .5, clamp((p - .4) / .3, 0, 1)));
      zText.style.setProperty('--to', clamp((p - .5) / .25, 0, 1));
    }

    // horizontal
    {
      const r = hz.getBoundingClientRect();
      const p = clamp(-r.top / (r.height - vh || 1), 0, 1);
      hzTrack.style.transform = `translate3d(${-p * hzDist}px, 0, 0)`;
      hzProg.style.setProperty('--hp', p);
      if (!reduce && r.top < vh && r.bottom > 0) {
        hzImgs.forEach(img => {
          const b = img.parentElement.getBoundingClientRect();
          const c = (b.left + b.width / 2) / innerWidth - .5;
          img.style.setProperty('--px', `${-8 - c * 8}%`);
        });
      }
    }

    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  /* Reviews */
  const revs = $$('.rev'), dots = $$('.revs__dots button');
  let ri = 0, rt;
  const showRev = i => {
    ri = (i + revs.length) % revs.length;
    revs.forEach((r, k) => r.classList.toggle('is-active', k === ri));
    dots.forEach((d, k) => d.classList.toggle('is-active', k === ri));
    clearTimeout(rt); rt = setTimeout(() => showRev(ri + 1), 5500);
  };
  dots.forEach((d, k) => d.addEventListener('click', () => showRev(k)));
  showRev(0);

  /* ================= Box builder ================= */
  const box = $('.box'), grid = $('.box__grid'), cnv = $('.box__fx'), ctx = cnv.getContext('2d');
  const roll = $('[data-roll]'), capEl = $('[data-cap]'), barEl = $('.bill__bar'), list = $('.bill__list');
  const orderBtn = $('[data-act="order"]');
  const pieces = Object.fromEntries($$('.piece').map(b => [b.dataset.id, { btn: b, name: b.dataset.name, src: $('img', b).getAttribute('src') }]));
  const COLS = { 12: 4, 20: 5, 30: 6 };
  let size = 12, slots = [], pending = 0;

  const build = () => {
    const keep = slots.slice(0, size);
    slots = Array.from({ length: size }, (_, i) => keep[i] || null);
    grid.style.setProperty('--cols', COLS[size]);
    grid.innerHTML = slots.map(() => '<div class="slot"></div>').join('');
    slots.forEach((id, i) => id && placeImg(i, id, false));
    update();
  };

  const placeImg = (i, id, anim) => {
    const s = grid.children[i];
    s.innerHTML = '';
    const img = new Image();
    img.src = pieces[id].src; img.alt = pieces[id].name; img.title = 'Çıxarmaq üçün toxun';
    if (anim) img.classList.add('land');
    img.addEventListener('click', () => removeAt(i));
    s.appendChild(img);
  };

  const freeIndex = () => slots.findIndex((v, i) => v === null && !grid.children[i].dataset.busy);

  const update = (tick) => {
    const n = slots.filter(Boolean).length;
    if (tick && roll.textContent !== String(n)) { roll.classList.remove('tick'); void roll.offsetWidth; roll.classList.add('tick'); }
    roll.textContent = n;
    capEl.textContent = size;
    barEl.firstElementChild.style.width = `${(n / size) * 100}%`;
    barEl.classList.toggle('full', n === size);
    $$('.slot', grid).forEach(s => s.classList.remove('next'));
    const f = freeIndex();
    if (f > -1) grid.children[f].classList.add('next');

    const counts = {};
    slots.forEach(id => id && (counts[id] = (counts[id] || 0) + 1));
    Object.entries(pieces).forEach(([id, p]) => {
      const c = $('.piece__c', p.btn), v = counts[id] || 0;
      if (c.textContent !== String(v) && v) { c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); }
      c.textContent = v; p.btn.classList.toggle('has', v > 0);
    });
    const rows = Object.entries(counts);
    const prev = new Set($$('li[data-id]', list).map(l => l.dataset.id));
    list.innerHTML = rows.length
      ? rows.map(([id, c]) => `<li data-id="${id}"${prev.has(id) ? ' style="animation:none"' : ''}><span>${pieces[id].name}</span><b>× ${c}</b></li>`).join('')
      : '<li class="bill__empty">Qutu hələ boşdur</li>';

    orderBtn.classList.toggle('is-disabled', n === 0);
    const msg = `Salam! Hanoğlu saytından ${size} ədədlik qutu sifariş etmək istəyirəm:\n` +
      rows.map(([id, c]) => `• ${pieces[id].name}: ${c} ədəd`).join('\n') +
      (n < size ? `\n(Qutuda ${n} / ${size} ədəd seçilib)` : '');
    orderBtn.href = `https://wa.me/994507161661?text=${encodeURIComponent(msg)}`;
  };

  // Particles
  let parts = [], running = false;
  const sizeCanvas = () => {
    const r = cnv.getBoundingClientRect(), d = devicePixelRatio || 1;
    cnv.width = r.width * d; cnv.height = r.height * d; ctx.setTransform(d, 0, 0, d, 0, 0);
  };
  const burst = (x, y) => {
    if (reduce) return;
    const cols = ['#9DB540', '#7E9632', '#C8D96A', '#E2C27F', '#C09232'];
    for (let k = 0; k < 18; k++) {
      const a = Math.random() * Math.PI * 2, sp = 1.5 + Math.random() * 3.5;
      parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2.5, s: 1.5 + Math.random() * 2.6, r: Math.random() * 6, vr: (Math.random() - .5) * .3, life: 1, c: cols[k % cols.length] });
    }
    if (!running) { running = true; requestAnimationFrame(tickFx); }
  };
  const tickFx = () => {
    const r = cnv.getBoundingClientRect();
    ctx.clearRect(0, 0, r.width, r.height);
    parts = parts.filter(p => p.life > 0);
    parts.forEach(p => {
      p.vy += .22; p.x += p.vx; p.y += p.vy; p.vx *= .98; p.r += p.vr; p.life -= .022;
      ctx.save(); ctx.globalAlpha = clamp(p.life, 0, 1); ctx.translate(p.x, p.y); ctx.rotate(p.r);
      ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * .7); ctx.restore();
    });
    if (parts.length) requestAnimationFrame(tickFx); else running = false;
  };
  addEventListener('resize', sizeCanvas);

  const shake = () => box.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(7px)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(0)' }], { duration: 420, easing: 'ease-out' });

  const add = (id) => {
    const i = freeIndex();
    if (i < 0) { shake(); return false; }
    const slot = grid.children[i];
    slot.dataset.busy = '1';
    slot.classList.remove('next');
    box.classList.add('is-open');
    const from = $('img', pieces[id].btn).getBoundingClientRect();
    const to = slot.getBoundingClientRect();
    const done = () => {
      delete slot.dataset.busy;
      slots[i] = id; placeImg(i, id, true);
      const cr = cnv.getBoundingClientRect();
      burst(to.left - cr.left + to.width / 2, to.top - cr.top + to.height / 2);
      update(true);
    };
    if (reduce) { done(); return true; }
    const fl = new Image();
    fl.src = pieces[id].src; fl.className = 'flyer';
    Object.assign(fl.style, { left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px` });
    document.body.appendChild(fl);
    const dx = to.left + to.width / 2 - (from.left + from.width / 2);
    const dy = to.top + to.height / 2 - (from.top + from.height / 2);
    const sc = to.width / from.width;
    const lift = Math.min(-120, dy - 160);
    const rot = (Math.random() - .5) * 60;
    const a = fl.animate([
      { transform: 'translate(0,0) scale(1) rotate(0deg)', offset: 0 },
      { transform: `translate(${dx * .5}px, ${lift}px) scale(${(1 + sc) / 2 * 1.25}) rotate(${rot}deg)`, offset: .45 },
      { transform: `translate(${dx}px, ${dy - 26}px) scale(${sc * 1.15}) rotate(${rot / 4}deg)`, offset: .82 },
      { transform: `translate(${dx}px, ${dy}px) scale(${sc}) rotate(0deg)`, offset: 1 }
    ], { duration: 720, easing: 'cubic-bezier(.45,.05,.4,1)' });
    pending++;
    a.onfinish = () => { fl.remove(); pending--; done(); };
    return true;
  };

  const removeAt = (i) => {
    const img = $('img', grid.children[i]);
    if (!img || img.classList.contains('out')) return;
    img.classList.add('out');
    setTimeout(() => { slots[i] = null; grid.children[i].innerHTML = ''; update(true); }, reduce ? 0 : 380);
  };

  $$('.piece').forEach(b => b.addEventListener('click', () => add(b.dataset.id)));

  $$('.bld__sizes button').forEach(b => b.addEventListener('click', () => {
    if (pending) return;
    $$('.bld__sizes button').forEach(x => { x.classList.toggle('is-active', x === b); x.setAttribute('aria-selected', x === b); });
    size = +b.dataset.size; box.dataset.size = size;
    build(); sizeCanvas();
  }));

  $('[data-act="mix"]').addEventListener('click', () => {
    const ids = Object.keys(pieces);
    const free = slots.filter(v => v === null).length;
    for (let k = 0; k < free; k++) setTimeout(() => add(ids[Math.floor(Math.random() * ids.length)]), k * (reduce ? 0 : 110));
    if (!free) shake();
  });
  $('[data-act="clear"]').addEventListener('click', () => {
    slots.forEach((v, i) => v && setTimeout(() => removeAt(i), i * (reduce ? 0 : 40)));
  });

  // Open the lid when the builder comes into view
  new IntersectionObserver((es, o) => es.forEach(e => {
    if (e.isIntersecting) { setTimeout(() => box.classList.add('is-open'), 300); o.disconnect(); }
  }), { threshold: .5 }).observe(box);

  build();
  sizeCanvas();
})();
