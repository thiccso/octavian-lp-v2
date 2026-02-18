/* ============================================================
   OCTAVIAN.AI — script.js
   Animations, interactions, theme toggle
   ============================================================ */

/* ---- THEME TOGGLE ---- */
const html       = document.documentElement;
const themeToggleBtn = document.getElementById('themeToggle');
const darkBtn    = document.getElementById('darkBtn');
const lightBtn   = document.getElementById('lightBtn');

function setTheme(theme) {
  html.setAttribute('data-theme', theme);
  localStorage.setItem('octavian-theme', theme);
  if (darkBtn && lightBtn) {
    darkBtn.classList.toggle('active', theme === 'dark');
    lightBtn.classList.toggle('active', theme === 'light');
  }
}

// Load saved preference
const savedTheme = localStorage.getItem('octavian-theme') || 'dark';
setTheme(savedTheme);

// Header toggle
if (themeToggleBtn) {
  themeToggleBtn.addEventListener('click', () => {
    const current = html.getAttribute('data-theme');
    setTheme(current === 'dark' ? 'light' : 'dark');
  });
}

// Footer selectors
if (darkBtn)  darkBtn.addEventListener('click',  () => setTheme('dark'));
if (lightBtn) lightBtn.addEventListener('click', () => setTheme('light'));

/* ---- SCROLL FADE-IN ANIMATIONS ---- */
const fadeEls = document.querySelectorAll('.fade-up');

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.12,
  rootMargin: '0px 0px -40px 0px'
});

fadeEls.forEach(el => observer.observe(el));

/* ---- PRODUCT FRAME 3D PARALLAX (RAF-throttled for smoothness) ---- */
const productFrame = document.getElementById('productFrame');
let parallaxTicking = false;

function handleProductParallax() {
  if (!productFrame) return;
  const section = productFrame.closest('.product-ui-section');
  if (!section) return;
  const rect = section.getBoundingClientRect();
  const progress = Math.max(0, Math.min(1, 1 - (rect.top / window.innerHeight)));
  const rotateX = 14 - (progress * 16);
  const scale = 0.88 + (progress * 0.1);
  productFrame.style.transform = `rotateX(${rotateX}deg) scale(${scale}) translateZ(0)`;
  parallaxTicking = false;
}

window.addEventListener('scroll', () => {
  if (!parallaxTicking) {
    requestAnimationFrame(handleProductParallax);
    parallaxTicking = true;
  }
}, { passive: true });
handleProductParallax();

/* ---- NAV SCROLL SHADOW (RAF-throttled) ---- */
const nav = document.getElementById('nav');
let navTicking = false;

function handleNavShadow() {
  if (window.scrollY > 20) {
    nav.style.boxShadow = '0 4px 24px rgba(0,0,0,0.3)';
  } else {
    nav.style.boxShadow = 'none';
  }
  navTicking = false;
}

window.addEventListener('scroll', () => {
  if (!navTicking) {
    requestAnimationFrame(handleNavShadow);
    navTicking = true;
  }
}, { passive: true });

/* ---- WHATSAPP CHAT ANIMATION ---- */
const typingBubble  = document.getElementById('typingBubble');
const botResponse1  = document.getElementById('botResponse1');
const userMsg2      = document.getElementById('userMsg2');
const botResponse2  = document.getElementById('botResponse2');
const userMsg3      = document.getElementById('userMsg3');
const botResponse3  = document.getElementById('botResponse3');

function showEl(el, delay) {
  return new Promise(resolve => {
    setTimeout(() => {
      if (el) {
        el.classList.remove('hidden');
        el.style.opacity = '0';
        el.style.transform = 'translateY(8px) translateZ(0)';
        el.style.willChange = 'opacity, transform';
        el.style.backfaceVisibility = 'hidden';
        requestAnimationFrame(() => {
          el.style.transition = 'opacity 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94), transform 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
          el.style.opacity = '1';
          el.style.transform = 'translateY(0) translateZ(0)';
        });
      }
      resolve();
    }, delay);
  });
}

function hideEl(el) {
  if (el) el.classList.add('hidden');
}

async function runChatAnimation() {
  // Typing indicator already visible
  await showEl(null, 1200);
  hideEl(typingBubble);
  await showEl(botResponse1, 50);

  await showEl(userMsg2, 2200);

  // Show typing again
  await showEl(null, 400);
  typingBubble.classList.remove('hidden');
  typingBubble.style.opacity = '1';
  typingBubble.style.transform = 'translateY(0)';

  await showEl(null, 1000);
  hideEl(typingBubble);
  await showEl(botResponse2, 50);

  await showEl(userMsg3, 2000);

  await showEl(null, 300);
  typingBubble.classList.remove('hidden');
  await showEl(null, 900);
  hideEl(typingBubble);
  await showEl(botResponse3, 50);

  // Loop after pause
  await showEl(null, 6000);
  restartChatAnimation();
}

function restartChatAnimation() {
  // Reset
  [botResponse1, userMsg2, botResponse2, userMsg3, botResponse3].forEach(el => {
    if (el) el.classList.add('hidden');
  });
  typingBubble.classList.remove('hidden');
  typingBubble.style.opacity = '1';
  typingBubble.style.transform = 'translateY(0)';
  runChatAnimation();
}

// Start chat animation when product section is in view
const productSection = document.querySelector('.product-ui-section');
let chatStarted = false;

const chatObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting && !chatStarted) {
      chatStarted = true;
      setTimeout(runChatAnimation, 600);
      chatObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });

if (productSection) chatObserver.observe(productSection);

/* ---- CTA FORM ---- */
const ctaForm = document.getElementById('ctaForm');
if (ctaForm) {
  ctaForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = ctaForm.querySelector('.cta-email');
    const btn   = ctaForm.querySelector('button[type="submit"]');
    if (!email || !btn) return;

    const original = btn.textContent;
    btn.textContent = 'You are in.';
    btn.style.background = '#00D4AA';
    btn.disabled = true;
    email.disabled = true;

    // In production: POST to backend / Mailchimp / etc.
    console.log('Early access signup:', email.value);
  });
}

/* ---- SMOOTH SCROLL for nav links ---- */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 72;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

/* ---- INTEGRATION ICONS scale on hover (Typa-style, GPU) ---- */
document.querySelectorAll('.integration-item').forEach(item => {
  item.style.transition = 'transform 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
  item.style.willChange = 'transform';
  item.addEventListener('mouseenter', () => {
    item.style.transform = 'scale(1.08) translateY(-2px) translateZ(0)';
  });
  item.addEventListener('mouseleave', () => {
    item.style.transform = 'scale(1) translateY(0) translateZ(0)';
  });
});
