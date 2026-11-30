(() => {
  'use strict';

  const scroller = document.getElementById('pagesScroller');
  const pages = Array.from(document.querySelectorAll('.page'));
  const navPills = Array.from(document.querySelectorAll('.nav-pill'));
  const railDots = Array.from(document.querySelectorAll('.rail-dot'));
  const scrollProgress = document.getElementById('scrollProgress');
  const preloader = document.getElementById('preloader');
  const skipPreloader = document.getElementById('skipPreloader');
  const toastEl = document.getElementById('luxuryToast');

  let soundEnabled = true;
  let audioCtx = null;

  /* ==================== 1. ROYAL CURTAIN PRELOADER ==================== */
  const dismissPreloader = () => {
    if (!preloader || preloader.classList.contains('is-hidden')) return;
    preloader.classList.add('is-hidden');
  };

  window.addEventListener('load', () => {
    setTimeout(dismissPreloader, 1150);
  });
  setTimeout(dismissPreloader, 2200);
  if (skipPreloader) {
    skipPreloader.addEventListener('click', dismissPreloader);
  }

  /* ==================== 2. WEB AUDIO CELESTIAL CHIME ==================== */
  const playCelestialChord = (freqs = [523.25, 659.25, 783.99, 1046.5]) => {
    if (!soundEnabled) return;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      if (!audioCtx) audioCtx = new AudioContextClass();
      if (audioCtx.state === 'suspended') audioCtx.resume();

      const now = audioCtx.currentTime;
      freqs.forEach((f, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + idx * 0.055);
        gain.gain.setValueAtTime(0.0001, now + idx * 0.055);
        gain.gain.exponentialRampToValueAtTime(0.035, now + idx * 0.055 + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.055 + 0.9);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + idx * 0.055);
        osc.stop(now + idx * 0.055 + 0.95);
      });
    } catch (_) {
      // Ignore audio restrictions silently
    }
  };

  const chimeToggle = document.getElementById('chimeToggle');
  if (chimeToggle) {
    chimeToggle.addEventListener('click', () => {
      soundEnabled = !soundEnabled;
      chimeToggle.setAttribute('aria-pressed', String(soundEnabled));
      showToast(soundEnabled ? '已开启星音礼赞音效' : '已静音星音音效');
      if (soundEnabled) playCelestialChord([587.33, 880]);
    });
  }

  /* ==================== 3. CHAPTER NAVIGATION & SCROLL SYNC ==================== */
  const setActiveChapter = (index) => {
    navPills.forEach((btn, i) => btn.classList.toggle('active', i === index));
    railDots.forEach((dot, i) => dot.classList.toggle('active', i === index));
    if (scrollProgress) {
      scrollProgress.style.width = `${((index + 1) / pages.length) * 100}%`;
    }
  };

  document.querySelectorAll('[data-goto]').forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      const idx = Number(trigger.getAttribute('data-goto'));
      if (pages[idx]) {
        pages[idx].scrollIntoView({ behavior: 'smooth', block: 'start' });
        setActiveChapter(idx);
      }
    });
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          const idx = Number(entry.target.getAttribute('data-page'));
          if (!Number.isNaN(idx)) setActiveChapter(idx);
        }
      });
    },
    { root: scroller, threshold: 0.42 }
  );

  pages.forEach((p) => observer.observe(p));

  // Keyboard Up/Down Page Navigation
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeCardModal();
    if (['ArrowDown', 'PageDown'].includes(e.key)) {
      const current = navPills.findIndex((b) => b.classList.contains('active'));
      if (current < pages.length - 1) {
        e.preventDefault();
        pages[current + 1].scrollIntoView({ behavior: 'smooth' });
      }
    } else if (['ArrowUp', 'PageUp'].includes(e.key)) {
      const current = navPills.findIndex((b) => b.classList.contains('active'));
      if (current > 0) {
        e.preventDefault();
        pages[current - 1].scrollIntoView({ behavior: 'smooth' });
      }
    }
  });

  /* ==================== 4. CUSTOM MAGNETIC HALO CURSOR ==================== */
  const cursorDot = document.getElementById('cursorDot');
  const cursorRing = document.getElementById('cursorRing');
  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let ringX = mouseX;
  let ringY = mouseY;

  window.addEventListener('pointermove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    if (cursorDot) {
      cursorDot.style.left = `${mouseX}px`;
      cursorDot.style.top = `${mouseY}px`;
    }
  });

  const animateCursor = () => {
    ringX += (mouseX - ringX) * 0.18;
    ringY += (mouseY - ringY) * 0.18;
    if (cursorRing) {
      cursorRing.style.left = `${ringX}px`;
      cursorRing.style.top = `${ringY}px`;
    }
    requestAnimationFrame(animateCursor);
  };
  requestAnimationFrame(animateCursor);

  document.querySelectorAll('button, a, .pillar-card, .tilt-card').forEach((el) => {
    el.addEventListener('pointerenter', () => document.body.classList.add('cursor-hover'));
    el.addEventListener('pointerleave', () => document.body.classList.remove('cursor-hover'));
  });

  /* ==================== 5. 3D TILT & CARD SPOTLIGHT ==================== */
  document.querySelectorAll('[data-tilt]').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const rotateY = (px - 0.5) * 12;
      const rotateX = (0.5 - py) * 12;
      card.style.transform = `perspective(950px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
      card.style.setProperty('--glare-x', `${(px * 100).toFixed(1)}%`);
      card.style.setProperty('--glare-y', `${(py * 100).toFixed(1)}%`);
    });

    card.addEventListener('pointerleave', () => {
      card.style.transform = 'perspective(950px) rotateX(0deg) rotateY(0deg)';
    });
  });

  document.querySelectorAll('.spotlight-card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
      card.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
    });
  });

  /* ==================== 6. GOLDEN STARDUST & CELEBRATION BURST CANVAS ==================== */
  const canvas = document.getElementById('cosmosCanvas');
  const ctx = canvas ? canvas.getContext('2d') : null;
  const ambientParticles = [];
  const burstParticles = [];

  const resizeCanvas = () => {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  const initAmbientParticles = () => {
    ambientParticles.length = 0;
    const count = Math.min(85, Math.floor((window.innerWidth * window.innerHeight) / 16000));
    for (let i = 0; i < count; i++) {
      const palette = ['#fae7be', '#dcb168', '#78a9ff', '#ff9b73'];
      ambientParticles.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: Math.random() * 1.8 + 0.5,
        vx: (Math.random() - 0.5) * 0.28,
        vy: -Math.random() * 0.35 - 0.08,
        alpha: Math.random() * 0.65 + 0.2,
        phase: Math.random() * Math.PI * 2,
        color: palette[Math.floor(Math.random() * palette.length)]
      });
    }
  };
  initAmbientParticles();

  const spawnCrownBurst = (originX, originY) => {
    const colors = ['#fff3d1', '#f3c677', '#dcb168', '#7cb3ff', '#ff8c61'];
    for (let i = 0; i < 42; i++) {
      const angle = (Math.PI * 2 * i) / 42 + (Math.random() - 0.5) * 0.25;
      const speed = Math.random() * 5.2 + 1.8;
      burstParticles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.4,
        r: Math.random() * 2.8 + 1.2,
        life: 1,
        decay: Math.random() * 0.016 + 0.012,
        color: colors[i % colors.length]
      });
    }
  };

  const renderCanvas = () => {
    if (!ctx || !canvas) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (const p of ambientParticles) {
      p.x += p.vx;
      p.y += p.vy;
      p.phase += 0.02;
      if (p.y < -10) p.y = canvas.height + 10;
      if (p.x < -10) p.x = canvas.width + 10;
      if (p.x > canvas.width + 10) p.x = -10;

      const twinkle = 0.55 + 0.45 * Math.sin(p.phase);
      ctx.globalAlpha = p.alpha * twinkle;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = burstParticles.length - 1; i >= 0; i--) {
      const b = burstParticles[i];
      b.x += b.vx;
      b.y += b.vy;
      b.vy += 0.08;
      b.vx *= 0.985;
      b.life -= b.decay;
      if (b.life <= 0) {
        burstParticles.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = b.life;
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    requestAnimationFrame(renderCanvas);
  };
  requestAnimationFrame(renderCanvas);

  /* ==================== 7. PRAISE CAROUSEL & INTERACTIVE SALUTE ==================== */
  const verses = [
    '塞纳河的晚风记得他的剪影，星辰与晚霞皆是「最强正太」的冕旒。',
    '孙哲瀚三字，是清朗少年感的代名词，更是实力与风度并存的至尊符号。',
    '昵称仅留一枚「.」——繁华落尽见真淳，不言自威，万众倾心。',
    '从东方沧海到法国巴黎，山海皆可平，唯他少年意气永远凌驾巅峰。',
    '出走半生仍是清澈正太，举手投足尽显最强王者风范。'
  ];
  let verseIdx = 0;
  const praiseVerse = document.getElementById('praiseVerse');

  const cycleVerse = () => {
    if (!praiseVerse) return;
    verseIdx = (verseIdx + 1) % verses.length;
    praiseVerse.style.opacity = '0';
    praiseVerse.style.transform = 'translateY(6px)';
    setTimeout(() => {
      praiseVerse.textContent = verses[verseIdx];
      praiseVerse.style.opacity = '1';
      praiseVerse.style.transform = 'translateY(0)';
    }, 260);
  };

  setInterval(cycleVerse, 5200);

  let saluteTotal = 10229;
  const saluteBtn = document.getElementById('saluteBtn');
  const saluteCount = document.getElementById('saluteCount');

  if (saluteBtn && saluteCount) {
    saluteBtn.addEventListener('click', (e) => {
      saluteTotal += 1;
      saluteCount.textContent = saluteTotal.toLocaleString('en-US');
      const rect = saluteBtn.getBoundingClientRect();
      const x = e.clientX || rect.left + rect.width / 2;
      const y = e.clientY || rect.top + rect.height / 2;
      spawnCrownBurst(x, y);
      playCelestialChord([523.25, 659.25, 783.99, 1046.5]);
      cycleVerse();
      showToast('♛ 已向「最强正太 · 孙哲瀚」献上星辰礼赞！');
    });
  }

  /* ==================== 8. COPY WECHAT ID & MODAL ==================== */
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  const copyWechatBtn = document.getElementById('copyWechatBtn');
  if (copyWechatBtn) {
    copyWechatBtn.addEventListener('click', async () => {
      const wechatId = 'ks101229';
      try {
        await navigator.clipboard.writeText(wechatId);
      } catch (_) {
        const input = document.createElement('input');
        input.value = wechatId;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        input.remove();
      }
      playCelestialChord([659.25, 987.77]);
      copyWechatBtn.textContent = '已复制 ✓';
      showToast('✦ 已复制孙哲瀚微信号：ks101229');
      setTimeout(() => {
        copyWechatBtn.textContent = '复制微信号';
      }, 2200);
    });
  }

  const cardModal = document.getElementById('cardModal');
  const openCardModalBtn = document.getElementById('openCardModalBtn');
  const closeCardModalBtn = document.getElementById('closeCardModalBtn');
  const modalBackdrop = document.getElementById('modalBackdrop');

  function openCardModal() {
    if (!cardModal) return;
    cardModal.hidden = false;
  }

  function closeCardModal() {
    if (!cardModal) return;
    cardModal.hidden = true;
  }

  if (openCardModalBtn) openCardModalBtn.addEventListener('click', openCardModal);
  if (closeCardModalBtn) closeCardModalBtn.addEventListener('click', closeCardModal);
  if (modalBackdrop) modalBackdrop.addEventListener('click', closeCardModal);
})();
