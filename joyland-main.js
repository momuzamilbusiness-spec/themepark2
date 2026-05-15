/* ════════════════════════════════════
   JOYLAND — Shared JavaScript
   ════════════════════════════════════ */

const IS_TOUCH = !window.matchMedia('(hover:hover) and (pointer:fine)').matches;
const IS_MOBILE = window.innerWidth < 768;

// ── PARTICLES ──
(function initParticles() {
  const canvas = document.getElementById('bgCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const DOT_COUNT = IS_MOBILE ? 55 : 120;

  function resize() { canvas.width = innerWidth; canvas.height = innerHeight; }
  resize();
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 150);
  }, { passive: true });

  const COLORS = ['#FF6B35','#F7C948','#9B5DE5','#4FC3F7','rgba(255,255,255,.8)'];
  class Dot {
    constructor() { this.reset(); }
    reset() {
      this.x  = Math.random() * canvas.width;
      this.y  = Math.random() * canvas.height;
      this.r  = Math.random() * 1.4 + .3;
      this.dx = (Math.random() - .5) * .22;
      this.dy = (Math.random() - .5) * .22;
      this.a  = Math.random() * .4 + .08;
      this.c  = COLORS[0 | Math.random() * COLORS.length];
    }
    step() {
      this.x += this.dx; this.y += this.dy;
      if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) this.reset();
    }
    draw() {
      ctx.globalAlpha = this.a;
      ctx.fillStyle = this.c;
      ctx.beginPath(); ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2); ctx.fill();
    }
  }

  const dots = Array.from({ length: DOT_COUNT }, () => new Dot());
  let raf;
  function loop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    dots.forEach(d => { d.step(); d.draw(); });
    ctx.restore();
    raf = requestAnimationFrame(loop);
  }
  loop();

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else loop();
  });
})();

// ── CURSOR (desktop/pointer only) ──
(function initCursor() {
  if (IS_TOUCH) return;
  const cur  = document.getElementById('cursor');
  const ring = document.getElementById('cursorRing');
  if (!cur || !ring) return;

  cur.style.willChange  = 'transform';
  ring.style.willChange = 'transform';

  let mx = 0, my = 0, fx = 0, fy = 0;
  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    cur.style.transform = `translate3d(calc(${mx}px - 50%),calc(${my}px - 50%),0)`;
  }, { passive: true });

  let raf;
  (function anim() {
    fx += (mx - fx) * .12; fy += (my - fy) * .12;
    ring.style.transform = `translate3d(calc(${fx}px - 50%),calc(${fy}px - 50%),0)`;
    raf = requestAnimationFrame(anim);
  })();

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else (function anim() { fx += (mx - fx)*.12; fy += (my - fy)*.12; ring.style.transform=`translate3d(calc(${fx}px - 50%),calc(${fy}px - 50%),0)`; raf=requestAnimationFrame(anim); })();
  });

  document.querySelectorAll('a, button, .ride-card, .ticket-card, .pkg-row, .c-card, .sec-card, .school-pkg').forEach(el => {
    el.addEventListener('mouseenter', () => { cur.classList.add('big'); ring.classList.add('big'); });
    el.addEventListener('mouseleave', () => { cur.classList.remove('big'); ring.classList.remove('big'); });
  });
})();

// ── NAVIGATION ──
window.addEventListener('scroll', () => {
  document.querySelector('nav')?.classList.toggle('scrolled', scrollY > 50);
}, { passive: true });

function toggleMenu() {
  document.getElementById('navLinks')?.classList.toggle('open');
}
document.querySelectorAll('.nav-links a').forEach(a =>
  a.addEventListener('click', () => document.getElementById('navLinks')?.classList.remove('open'))
);

// ── SCROLL REVEAL ──
const revealObs = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); revealObs.unobserve(e.target); } });
}, { threshold: .08, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.rev, .rev-l, .rev-r').forEach(el => revealObs.observe(el));

// ── COUNTER ANIMATION ──
function animateCount(el) {
  const target = +el.dataset.target;
  const dur = 1600;
  const step = target / (dur / 16);
  let cur = 0;
  const id = setInterval(() => {
    cur += step;
    if (cur >= target) { cur = target; clearInterval(id); }
    el.textContent = Math.floor(cur);
  }, 16);
}
const countObs = new IntersectionObserver(entries => {
  if (entries[0].isIntersecting) {
    document.querySelectorAll('.count').forEach(animateCount);
    countObs.disconnect();
  }
}, { threshold: .3 });
const heroEl = document.getElementById('hero');
if (heroEl) countObs.observe(heroEl);

// ── TOAST ──
function showToast(msg, type = 'ok') {
  const t = document.getElementById('toast');
  const m = document.getElementById('toastMsg');
  if (!t || !m) return;
  m.innerHTML = msg;
  t.className = 'toast' + (type === 'err' ? ' err' : '') + ' show';
  t.querySelector('i').className = 'fas ' + (type === 'err' ? 'fa-exclamation-circle' : 'fa-check-circle');
  setTimeout(() => t.classList.remove('show'), 3500);
}

// ── TICKET CARD TILT (pointer devices only) ──
if (!IS_TOUCH) {
  document.querySelectorAll('.ticket-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width  - .5;
      const y = (e.clientY - r.top)  / r.height - .5;
      card.style.transform = `translateY(-10px) rotateX(${y * -12}deg) rotateY(${x * 12}deg)`;
    });
    card.addEventListener('mouseleave', () => { card.style.transform = ''; });
  });
}

// ── RIDE CARD TAP-TO-FLIP (touch devices) ──
if (IS_TOUCH) {
  document.querySelectorAll('.ride-card').forEach(card => {
    card.addEventListener('click', () => {
      const inner = card.querySelector('.rc-inner');
      if (inner) inner.classList.toggle('flipped');
    });
  });
}
