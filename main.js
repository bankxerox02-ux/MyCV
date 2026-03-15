/* =========================================
   MAIN.JS — Animations & Interactivity
   ========================================= */

(function () {
  'use strict';

  // ─── Particle Canvas ────────────────────────────────────────────────────────
  const canvas = document.getElementById('particles');
  const ctx    = canvas.getContext('2d');
  let particles = [];
  let animId;
  const COLORS = ['#6c63ff', '#00d4ff', '#a855f7', '#10b981'];

  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function rand(min, max) { return Math.random() * (max - min) + min; }

  function createParticle() {
    return {
      x: rand(0, canvas.width),
      y: rand(0, canvas.height),
      r: rand(0.8, 2.5),
      dx: rand(-0.3, 0.3),
      dy: rand(-0.3, 0.3),
      alpha: rand(0.2, 0.8),
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      pulse: rand(0, Math.PI * 2),
    };
  }

  function initParticles(n) {
    particles = Array.from({ length: n }, createParticle);
  }

  function drawParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      p.pulse += 0.015;
      const alpha = p.alpha * (0.6 + 0.4 * Math.sin(p.pulse));
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color + Math.round(alpha * 255).toString(16).padStart(2, '0');
      ctx.fill();

      // connections
      particles.forEach(q => {
        const d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < 120 && d > 0) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = p.color + Math.round((1 - d / 120) * 0.2 * 255).toString(16).padStart(2, '0');
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      });

      p.x += p.dx;
      p.y += p.dy;
      if (p.x < 0 || p.x > canvas.width)  p.dx *= -1;
      if (p.y < 0 || p.y > canvas.height) p.dy *= -1;
    });
    animId = requestAnimationFrame(drawParticles);
  }

  resize();
  initParticles(70);
  drawParticles();
  window.addEventListener('resize', () => {
    resize();
    initParticles(70);
  });

  // ─── Navbar Scroll ──────────────────────────────────────────────────────────
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  }, { passive: true });

  // Mobile nav toggle
  const toggle = document.getElementById('navToggle');
  toggle.addEventListener('click', () => {
    navbar.classList.toggle('nav-open');
  });
  document.querySelectorAll('.nav-links a').forEach(a => {
    a.addEventListener('click', () => navbar.classList.remove('nav-open'));
  });

  // ─── Scroll Reveal ──────────────────────────────────────────────────────────
  const revealEls = document.querySelectorAll(
    '.about-text, .about-info-cards, .stat-card, .info-card, ' +
    '.skill-category, .skill-bar-item, .timeline-item, ' +
    '.contact-info, .contact-form'
  );
  revealEls.forEach(el => el.classList.add('reveal'));

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.classList.add('visible');
          // animate skill bars when visible
          const fill = entry.target.querySelector('.skill-bar-fill');
          if (fill) {
            fill.style.width = fill.dataset.width + '%';
          }
        }, i * 80);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  revealEls.forEach(el => observer.observe(el));

  // Also observe individual stat cards with stagger
  document.querySelectorAll('.stat-card').forEach((el, i) => {
    const ob = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setTimeout(() => entry.target.classList.add('visible'), i * 120);
          ob.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    ob.observe(el);
  });

  // ─── Skill Bar Animation ────────────────────────────────────────────────────
  const skillBars = document.querySelectorAll('.skill-bar-fill');
  const barObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const fill = entry.target;
        setTimeout(() => {
          fill.style.width = fill.dataset.width + '%';
        }, 200);
        barObserver.unobserve(fill);
      }
    });
  }, { threshold: 0.5 });
  skillBars.forEach(bar => barObserver.observe(bar));

  // ─── Counter Animation ──────────────────────────────────────────────────────
  function animateCounter(el, target, suffix) {
    const duration = 1800;
    const start = performance.now();
    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target) + suffix;
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target.querySelector('.stat-number');
        const raw = el.textContent.replace(/\D/g, '');
        const suf = el.textContent.replace(/\d/g, '');
        animateCounter(el, parseInt(raw), suf);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.6 });
  document.querySelectorAll('.stat-card').forEach(c => counterObserver.observe(c));

  // ─── Contact Form ───────────────────────────────────────────────────────────
  const form = document.getElementById('contactForm');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    showToast('✅ ส่งข้อความสำเร็จ! จะติดต่อกลับเร็วๆ นี้');
    form.reset();
  });

  function showToast(msg) {
    const old = document.querySelector('.toast');
    if (old) old.remove();
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = msg;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3200);
  }

  // ─── Active Nav Link Highlight ──────────────────────────────────────────────
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a');

  function setActiveLink() {
    let current = '';
    sections.forEach(sec => {
      const top = sec.offsetTop - 100;
      if (window.scrollY >= top) current = sec.id;
    });
    navLinks.forEach(link => {
      link.style.color = link.getAttribute('href') === '#' + current
        ? 'var(--clr-primary)'
        : '';
    });
  }
  window.addEventListener('scroll', setActiveLink, { passive: true });

})();
