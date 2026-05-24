/* =========================================
   FUMIUNICO – app.js
   Funcionalidades:
   - Navbar scroll effect
   - Hamburger menu
   - Contador animado de estadísticas
   - Partículas flotantes en Hero
   - Scroll reveal para tarjetas
   - Testimonios con dots
   - Formulario → WhatsApp
========================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* ============================================================
     1. NAVBAR – Cambiar fondo al hacer scroll
  ============================================================ */
  const navbar = document.getElementById('navbar');

  const handleNavbarScroll = () => {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', handleNavbarScroll, { passive: true });
  handleNavbarScroll();


  /* ============================================================
     2. HAMBURGER MENU (mobile)
  ============================================================ */
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
  });

  // Cerrar menú al hacer clic en un enlace
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
    });
  });


  /* ============================================================
     3. PARTÍCULAS HERO
  ============================================================ */
  const heroParticles = document.getElementById('heroParticles');

  function createParticle() {
    const p = document.createElement('div');
    p.classList.add('particle');

    const size = Math.random() * 4 + 2;           // 2px – 6px
    const left = Math.random() * 100;             // posición horizontal %
    const duration = Math.random() * 12 + 8;     // 8s – 20s
    const delay = Math.random() * 6;             // 0s – 6s

    p.style.width  = `${size}px`;
    p.style.height = `${size}px`;
    p.style.left   = `${left}%`;
    p.style.bottom = `-${size}px`;
    p.style.animationDuration  = `${duration}s`;
    p.style.animationDelay     = `${delay}s`;
    p.style.opacity = '0';

    heroParticles.appendChild(p);

    // Eliminar y recrear al terminar la animación
    setTimeout(() => {
      p.remove();
      createParticle();
    }, (duration + delay) * 1000);
  }

  // Crear 18 partículas iniciales
  for (let i = 0; i < 18; i++) {
    createParticle();
  }


  /* ============================================================
     4. CONTADOR ANIMADO (hero stats)
  ============================================================ */
  const statNums = document.querySelectorAll('.stat-num');
  let statsAnimated = false;

  function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-target'), 10);
    const duration = 1600; // ms
    const step = 16;       // ~60fps
    const increment = target / (duration / step);
    let current = 0;

    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        current = target;
        clearInterval(timer);
      }
      el.textContent = Math.floor(current).toLocaleString('es-CO');
    }, step);
  }

  function checkStatsVisible() {
    if (statsAnimated) return;
    const firstStat = statNums[0];
    if (!firstStat) return;
    const rect = firstStat.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.88) {
      statsAnimated = true;
      statNums.forEach(el => animateCounter(el));
    }
  }

  window.addEventListener('scroll', checkStatsVisible, { passive: true });
  checkStatsVisible();


  /* ============================================================
     5. SCROLL REVEAL – Tarjetas de servicios
  ============================================================ */
  const serviceCards = document.querySelectorAll('.service-card');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const delay = parseInt(entry.target.getAttribute('data-delay') || '0', 10);
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, delay);
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  serviceCards.forEach(card => revealObserver.observe(card));


  /* ============================================================
     6. TESTIMONIALES – Rotación por dots
  ============================================================ */
  const testimonials = document.querySelectorAll('.testimonial');
  const dots         = document.querySelectorAll('.t-dot');
  let currentTestimonial = 0;
  let testimonialTimer;

  function showTestimonial(idx) {
    testimonials.forEach(t => t.classList.remove('active'));
    dots.forEach(d => d.classList.remove('active'));
    testimonials[idx].classList.add('active');
    dots[idx].classList.add('active');
    currentTestimonial = idx;
  }

  function autoRotate() {
    const next = (currentTestimonial + 1) % testimonials.length;
    showTestimonial(next);
  }

  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      clearInterval(testimonialTimer);
      showTestimonial(parseInt(dot.getAttribute('data-idx'), 10));
      testimonialTimer = setInterval(autoRotate, 5000);
    });
  });

  testimonialTimer = setInterval(autoRotate, 5000);


  /* ============================================================
     7. FORMULARIO → WHATSAPP
  ============================================================ */
  const sendBtn = document.getElementById('sendBtn');

  sendBtn.addEventListener('click', () => {
    const name    = document.getElementById('nameInput').value.trim();
    const phone   = document.getElementById('phoneInput').value.trim();
    const service = document.getElementById('serviceInput').value;
    const msg     = document.getElementById('msgInput').value.trim();

    // Validación básica
    if (!name || !phone) {
      shakeElement(sendBtn);
      showToast('Por favor completa tu nombre y teléfono.', 'error');
      return;
    }

    const whatsappNumber = '573164194757'; // 👈 Cambia este número

    const text = [
      `👋 *Hola FumiÚnico!*`,
      ``,
      `📋 *Solicitud de cotización:*`,
      `👤 Nombre: ${name}`,
      `📞 Teléfono: ${phone}`,
      service ? `🛡️ Servicio: ${service}` : '',
      msg     ? `💬 Mensaje: ${msg}` : '',
      ``,
      `_Enviado desde fumiunico.com_`
    ].filter(Boolean).join('\n');

    const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  });


  /* ============================================================
     8. HELPERS UI
  ============================================================ */

  // Vibrar elemento con error
  function shakeElement(el) {
    el.style.animation = 'none';
    void el.offsetWidth; // reflow
    el.style.animation = 'shake 0.4s ease';
    setTimeout(() => el.style.animation = '', 500);
  }

  // Inyectar animación shake en el documento
  const shakeStyle = document.createElement('style');
  shakeStyle.textContent = `
    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      20% { transform: translateX(-8px); }
      40% { transform: translateX(8px); }
      60% { transform: translateX(-5px); }
      80% { transform: translateX(5px); }
    }
    .toast {
      position: fixed;
      bottom: 5rem; left: 50%;
      transform: translateX(-50%) translateY(20px);
      background: #222;
      color: #fff;
      font-family: 'Barlow', sans-serif;
      font-weight: 600;
      font-size: 0.9rem;
      padding: 0.75rem 1.5rem;
      border-radius: 50px;
      border: 1px solid rgba(255,255,255,0.1);
      opacity: 0;
      transition: all 0.35s ease;
      z-index: 999;
      white-space: nowrap;
    }
    .toast.error { border-color: #e55; }
    .toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }
  `;
  document.head.appendChild(shakeStyle);

  // Toast notification
  function showToast(message, type = 'info') {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.classList.add('toast', type);
    toast.textContent = message;
    document.body.appendChild(toast);

    requestAnimationFrame(() => {
      toast.classList.add('show');
    });

    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 400);
    }, 3200);
  }


  /* ============================================================
     9. SMOOTH ACTIVE LINK en navbar al hacer scroll
  ============================================================ */
  const sections = document.querySelectorAll('section[id]');
  const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navAnchors.forEach(a => {
          a.style.color = a.getAttribute('href') === `#${id}`
            ? 'var(--orange)'
            : '';
        });
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  sections.forEach(s => sectionObserver.observe(s));

});
