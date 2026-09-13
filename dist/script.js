const root = document.documentElement;
const header = document.querySelector('.site-header');
const progress = document.querySelector('.progress span');
const menuButton = document.querySelector('.menu-toggle');
const mobileMenu = document.querySelector('.mobile-menu');
const languageButtons = document.querySelectorAll('[data-lang-toggle]');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let currentLanguage = localStorage.getItem('mhdx-language') === 'ar' ? 'ar' : 'en';
let ticking = false;

const applyLanguage = language => {
  currentLanguage = language;
  root.lang = language;
  root.dir = language === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-en][data-ar]').forEach(element => {
    element.innerHTML = element.dataset[language];
  });
  languageButtons.forEach(button => {
    button.textContent = language === 'en' ? 'AR' : 'EN';
    button.setAttribute('aria-label', language === 'en' ? 'Switch to Arabic' : 'Switch to English');
  });
  menuButton.setAttribute('aria-label', language === 'en' ? 'Open menu' : 'افتح القائمة');
  localStorage.setItem('mhdx-language', language);
};

languageButtons.forEach(button => button.addEventListener('click', () => {
  applyLanguage(currentLanguage === 'en' ? 'ar' : 'en');
}));
applyLanguage(currentLanguage);

const updateScroll = () => {
  const total = document.documentElement.scrollHeight - innerHeight;
  progress.style.width = `${total > 0 ? (scrollY / total) * 100 : 0}%`;
  header.classList.toggle('scrolled', scrollY > 40);
  if (!reducedMotion) {
    document.querySelectorAll('.parallax').forEach(element => {
      const speed = Number(element.dataset.speed || 0);
      const rect = element.getBoundingClientRect();
      const offset = (rect.top + rect.height / 2 - innerHeight / 2) * speed;
      element.style.translate = `0 ${offset}px`;
    });
  }
  ticking = false;
};

const requestScrollUpdate = () => {
  if (!ticking) {
    requestAnimationFrame(updateScroll);
    ticking = true;
  }
};
addEventListener('scroll', requestScrollUpdate, { passive: true });
addEventListener('resize', requestScrollUpdate, { passive: true });
updateScroll();

const toggleMenu = force => {
  const open = typeof force === 'boolean' ? force : !mobileMenu.classList.contains('open');
  mobileMenu.classList.toggle('open', open);
  document.body.classList.toggle('menu-open', open);
  mobileMenu.setAttribute('aria-hidden', String(!open));
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? (currentLanguage === 'en' ? 'Close menu' : 'اقفل القائمة') : (currentLanguage === 'en' ? 'Open menu' : 'افتح القائمة'));
};
menuButton.addEventListener('click', () => toggleMenu());
mobileMenu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => toggleMenu(false)));
addEventListener('keydown', event => { if (event.key === 'Escape') toggleMenu(false); });

const reveals = document.querySelectorAll('.reveal');
if (reducedMotion) {
  reveals.forEach(item => item.classList.add('visible'));
} else {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: .12, rootMargin: '0px 0px -35px' });
  reveals.forEach((item, index) => {
    item.style.transitionDelay = `${Math.min(index % 4, 3) * 70}ms`;
    observer.observe(item);
  });
}

if (!reducedMotion && matchMedia('(pointer:fine)').matches) {
  document.querySelectorAll('[data-tilt]').forEach(card => {
    card.addEventListener('pointermove', event => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      card.style.transform = `perspective(900px) rotateX(${-y * 6}deg) rotateY(${x * 6}deg)`;
    });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  });

  const cursor = document.querySelector('.cursor-dot');
  addEventListener('pointermove', event => {
    cursor.style.left = `${event.clientX}px`;
    cursor.style.top = `${event.clientY}px`;
    cursor.classList.add('visible');
  }, { passive: true });
  document.querySelectorAll('a,button,[data-tilt]').forEach(element => {
    element.addEventListener('pointerenter', () => cursor.classList.add('active'));
    element.addEventListener('pointerleave', () => cursor.classList.remove('active'));
  });
}

document.querySelector('#year').textContent = new Date().getFullYear();
