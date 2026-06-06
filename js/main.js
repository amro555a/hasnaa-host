// ============ Navbar scroll effect ============
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  if (window.scrollY > 50) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
});

// ============ Mobile menu ============
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const navLinks = document.querySelector('.nav-links');
if (mobileMenuBtn) {
  mobileMenuBtn.addEventListener('click', () => {
    navLinks.style.display = navLinks.style.display === 'flex' ? 'none' : 'flex';
    if (navLinks.style.display === 'flex') {
      navLinks.style.position = 'absolute';
      navLinks.style.top = '100%';
      navLinks.style.right = '0';
      navLinks.style.left = '0';
      navLinks.style.background = 'rgba(10, 10, 26, 0.98)';
      navLinks.style.flexDirection = 'column';
      navLinks.style.padding = '20px';
      navLinks.style.backdropFilter = 'blur(20px)';
    }
  });
}

// ============ Animated counter ============
const counters = document.querySelectorAll('.stat-num');
const speed = 50;

const animateCounter = (counter) => {
  const target = parseFloat(counter.getAttribute('data-target'));
  const isDecimal = target % 1 !== 0;
  const increment = target / speed;
  let current = 0;
  
  const update = () => {
    current += increment;
    if (current < target) {
      counter.textContent = isDecimal ? current.toFixed(1) : Math.floor(current).toLocaleString();
      requestAnimationFrame(update);
    } else {
      counter.textContent = isDecimal ? target.toFixed(1) : target.toLocaleString();
    }
  };
  
  update();
};

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

counters.forEach(counter => counterObserver.observe(counter));

// ============ Scroll reveal ============
const reveals = document.querySelectorAll('.feature-card, .service-card, .pricing-card, .testimonial-card, .section-header');

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.animationPlayState = 'running';
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

reveals.forEach(el => {
  el.style.animationPlayState = 'paused';
  revealObserver.observe(el);
});

// ============ Smooth scroll for anchor links ============
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const href = this.getAttribute('href');
    if (href === '#') return;
    e.preventDefault();
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ============ Console message ============
console.log('%c🌙 Hasnaa Host', 'font-size: 32px; font-weight: 900; background: linear-gradient(135deg, #a855f7, #06b6d4); -webkit-background-clip: text; -webkit-text-fill-color: transparent;');
console.log('%cWelcome! Want to join our team? contact@hasnaa-host.com', 'color: #a855f7; font-size: 14px;');
