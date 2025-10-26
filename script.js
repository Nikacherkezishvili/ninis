// Full interactive logic: intro + parallax (mouse + scroll) + tilt + small interactions
document.addEventListener('DOMContentLoaded', () => {
  const intro = document.getElementById('intro');
  const progressBar = document.getElementById('progressBar');
  const loadingText = document.getElementById('loadingText');
  const site = document.getElementById('site');
  const toast = document.getElementById('toast');
  const hero = document.getElementById('hero');

  // -------- Intro simulation (staged) --------
  const stages = [
    { t: 600, text: 'initializing future environment...' },
    { t: 380, text: 'spawning procedural color engine...' },
    { t: 520, text: 'calibrating kinetic weave parameters...' },
    { t: 360, text: 'syncing adaptive silhouettes...' },
    { t: 420, text: 'finalizing shaders & neon mesh...' },
  ];

  let total = stages.reduce((s, st) => s + st.t, 0);
  let elapsed = 0, idx = 0, introFinished = false;

  function stepStage() {
    if (idx >= stages.length) { finishIntro(); return; }
    const st = stages[idx];
    loadingText.textContent = st.text;
    const start = performance.now();
    const interval = setInterval(() => {
      const now = performance.now();
      const diff = now - start;
      const portion = Math.min(1, diff / st.t);
      const percent = Math.min(100, Math.round(((elapsed + diff) / total) * 100));
      progressBar.style.width = percent + '%';
      if (portion >= 1) {
        clearInterval(interval);
        elapsed += st.t;
        idx++;
        setTimeout(stepStage, 180);
      }
    }, 16);
  }

  function finishIntro(){
    if (introFinished) return;
    introFinished = true;
    progressBar.style.width = '100%';
    loadingText.textContent = 'launching…';
    intro.style.transition = 'opacity 520ms ease, transform 520ms ease';
    intro.style.opacity = '0';
    intro.style.transform = 'translateY(-8px)';
    setTimeout(() => {
      intro.classList.add('hidden');
      intro.setAttribute('aria-hidden','true');
      site.classList.remove('hidden');
      site.setAttribute('aria-hidden','false');
      // reveal main with small animation
      document.querySelector('.main').style.opacity = '0';
      document.querySelector('.main').style.transform = 'translateY(8px)';
      setTimeout(() => {
        document.querySelector('.main').style.transition = 'opacity 560ms ease, transform 560ms ease';
        document.querySelector('.main').style.opacity = '1';
        document.querySelector('.main').style.transform = 'translateY(0)';
      }, 80);
    }, 640);
    // cleanup listeners
    intro.removeEventListener('click', skipIntro);
    document.removeEventListener('keydown', skipIntro);
  }

  function skipIntro(){ finishIntro(); }

  intro.addEventListener('click', skipIntro);
  document.addEventListener('keydown', skipIntro, { once: true });
  stepStage();

  // -------- Parallax effect (mouse move + scroll) --------
  const parallaxLayers = document.querySelectorAll('.parallax-layer');
  // on mousemove, translate layers slightly based on cursor
  window.addEventListener('mousemove', (e) => {
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    const dx = (e.clientX - cx) / cx;
    const dy = (e.clientY - cy) / cy;
    parallaxLayers.forEach(layer => {
      const speed = parseFloat(layer.dataset.speed || 0.3);
      const tx = dx * 12 * speed;
      const ty = dy * 12 * speed;
      layer.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
    });
  });

  // on scroll, apply vertical parallax offset
  window.addEventListener('scroll', () => {
    const sc = window.scrollY;
    parallaxLayers.forEach(layer => {
      const speed = parseFloat(layer.dataset.speed || 0.3);
      const ty = sc * speed * -0.06; // subtle inverse
      // combine with existing mouse transform (read current)
      const current = layer.style.transform || '';
      // remove previous translateY if present then add new
      layer.style.transform = current.replace(/translate3d\([^)]+\)/, '').trim();
      layer.style.transform += ` translateY(${ty}px)`;
    });
  }, { passive:true });

  // -------- 3D tilt for cards (pointer) --------
  const tiltable = document.querySelectorAll('[data-tilt]');
  tiltable.forEach(el => {
    el.addEventListener('pointermove', handleTilt);
    el.addEventListener('pointerleave', resetTilt);
  });

  function handleTilt(e){
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = (py - 0.5) * 8; // rotateX
    const ry = (px - 0.5) * -10; // rotateY
    el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(6px)`;
    el.style.boxShadow = `${(ry*1.5).toFixed(1)}px ${Math.abs(rx*2).toFixed(1)}px 40px rgba(0,0,0,0.6)`;
  }
  function resetTilt(e){
    const el = e.currentTarget;
    el.style.transform = `perspective(900px) rotateX(0deg) rotateY(0deg)`;
    el.style.boxShadow = '';
  }

  // -------- Simple "Add to cart" toast --------
  document.body.addEventListener('click', (e) => {
    const target = e.target;
    if (target.tagName === 'BUTTON' && (target.classList.contains('small') || target.classList.contains('buy') || target.textContent.trim().toLowerCase()==='add')) {
      showToast('Added to cart ✓');
    }
  });

  let toastTimer = null;
  function showToast(message){
    if (!toast) return;
    toast.textContent = message;
    toast.classList.remove('hidden');
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
      toast.classList.add('hidden');
    }, 1600);
  }

  // -------- Accessibility: keyboard focus outlines for buttons --------
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') document.body.classList.add('show-focus');
  });

  // -------- Small performance: reduce motion if user prefers reduced-motion --------
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (mq.matches) {
    // disable mousemove parallax
    window.removeEventListener('mousemove', () => {});
    tiltable.forEach(el => {
      el.removeEventListener('pointermove', handleTilt);
      el.removeEventListener('pointerleave', resetTilt);
      el.style.transform = '';
    });
  }

});
