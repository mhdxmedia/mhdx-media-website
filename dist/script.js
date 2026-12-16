const root = document.documentElement;
const body = document.body;
const header = document.querySelector('.site-header');
const progress = document.querySelector('.progress span');
const menuButton = document.querySelector('.menu-toggle');
const mobileMenu = document.querySelector('.mobile-menu');
const languageButtons = document.querySelectorAll('[data-lang-toggle]');
// Motion is an explicit part of this brand experience; keep it active consistently.
const reducedMotion = false;

let currentLanguage = localStorage.getItem('mhdx-language') === 'ar' ? 'ar' : 'en';
let ticking = false;
let latestArticles = [];

const applyLanguage = language => {
  currentLanguage = language;
  root.lang = language;
  root.dir = language === 'ar' ? 'rtl' : 'ltr';
  document.title = language === 'ar'
    ? 'MHDX Media | وكالة تسويق في القاهرة: إعلانات ومحتوى ومواقع'
    : 'MHDX Media | Marketing Agency in Cairo: Ads, Content & Websites';
  const description = document.querySelector('meta[name="description"]');
  if (description) {
    description.content = language === 'ar'
      ? 'وكالة تسويق في القاهرة لإدارة السوشيال ميديا وإعلانات ميتا والريلز والتصميم ومواقع ووردبريس للعيادات والمطاعم ومحلات الحلويات وبراندات الأثاث وبائعي الكورسات.'
      : 'Marketing agency in Cairo: social media, Meta ads, reels, design and WordPress websites for clinics, restaurants, sweets shops, furniture brands and course sellers.';
  }
  document.querySelectorAll('[data-en][data-ar]').forEach(element => {
    element.innerHTML = element.dataset[language];
  });
  languageButtons.forEach(button => {
    button.textContent = language === 'en' ? 'AR' : 'EN';
    button.setAttribute('aria-label', language === 'en' ? 'Switch to Arabic' : 'Switch to English');
  });
  menuButton.setAttribute('aria-label', language === 'en' ? 'Open menu' : 'افتح القائمة');
  localStorage.setItem('mhdx-language', language);
  if (latestArticles.length) renderLatestArticles();
};

languageButtons.forEach(button => button.addEventListener('click', () => {
  applyLanguage(currentLanguage === 'en' ? 'ar' : 'en');
}));
applyLanguage(currentLanguage);

const fallbackArticles = [
  { slug: 'strategy-before-content', title_en: 'STRATEGY BEFORE CONTENT', title_ar: 'الاستراتيجية قبل المحتوى', excerpt_en: 'Why posting more is not the same as marketing better.', excerpt_ar: 'ليه النشر اكتر مش معناه ماركتنج احسن.', category: 'STRATEGY', author: 'MHDX MEDIA', published_at: '2026-12-10T09:00:00Z', cover_url: '' },
  { slug: 'your-brand-does-not-need-another-random-post', title_en: 'YOUR BRAND DOES NOT NEED ANOTHER RANDOM POST', title_ar: 'براندك مش محتاج بوست عشوائي جديد', excerpt_en: 'A clear idea beats a busy content calendar every time.', excerpt_ar: 'الفكرة الواضحة تكسب جدول محتوى مليان كل مرة.', category: 'CONTENT', author: 'MHDX MEDIA', published_at: '2026-12-06T09:00:00Z', cover_url: '' }
];

function escapeArticleText(value = '') {
  return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[char]);
}

function renderLatestArticles() {
  const grid = document.querySelector('#latest-articles');
  if (!grid) return;
  const articles = latestArticles.length ? latestArticles : fallbackArticles;
  const locale = currentLanguage === 'ar' ? 'ar-EG' : 'en-GB';
  grid.innerHTML = articles.slice(0, 2).map((article, index) => {
    const title = currentLanguage === 'ar' ? (article.title_ar || article.title_en) : article.title_en;
    const excerpt = currentLanguage === 'ar' ? (article.excerpt_ar || article.excerpt_en) : article.excerpt_en;
    const date = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(article.published_at));
    const media = article.cover_url ? `<figure><img src="${escapeArticleText(article.cover_url)}" alt="" loading="lazy"><span>0${index + 1}</span></figure>` : '';
    return `<a class="journal-card ${article.cover_url ? 'has-cover' : 'no-cover'} reveal visible" href="/articles/${encodeURIComponent(article.slug)}">${media}<div><p class="journal-meta">${escapeArticleText(article.category || 'INSIGHTS')} · ${escapeArticleText(date)}</p><h3>${escapeArticleText(title)}</h3><p>${escapeArticleText(excerpt)}</p><strong>${currentLanguage === 'ar' ? 'اقرا المقال' : 'READ ARTICLE'} ↗</strong></div></a>`;
  }).join('');
}

async function loadLatestArticles() {
  try {
    const response = await fetch('/api/articles?limit=2');
    if (!response.ok) throw new Error('Articles unavailable');
    const data = await response.json();
    latestArticles = Array.isArray(data.articles) ? data.articles : [];
  } catch {
    latestArticles = fallbackArticles;
  }
  renderLatestArticles();
}

loadLatestArticles();

const syncTickers = () => {
  document.querySelectorAll('.ticker-track').forEach(track => {
    const groups = track.querySelectorAll('.ticker-group');
    if (groups.length !== 2) return;
    const base = track.dataset.base || groups[0].innerHTML;
    track.dataset.base = base;
    groups[0].innerHTML = base;
    const minimumWidth = innerWidth * 1.15;
    let copies = 1;
    while (groups[0].getBoundingClientRect().width < minimumWidth && copies < 12) {
      groups[0].insertAdjacentHTML('beforeend', base);
      copies += 1;
    }
    groups[1].innerHTML = groups[0].innerHTML;
  });
};

syncTickers();
document.fonts?.ready.then(syncTickers);

document.querySelectorAll('.service-card,.project-card,.process-row,.principle').forEach((element, index) => {
  element.style.setProperty('--stagger', `${(index % 4) * 85}ms`);
});

const updateScroll = () => {
  const total = root.scrollHeight - innerHeight;
  const percent = total > 0 ? Math.min(100, Math.max(0, scrollY / total * 100)) : 0;
  progress.style.width = `${percent}%`;
  root.style.setProperty('--page-progress', percent.toFixed(2));
  header.classList.toggle('scrolled', scrollY > 40);

  document.querySelectorAll('section').forEach(section => {
    const rect = section.getBoundingClientRect();
    const travelled = innerHeight - rect.top;
    const sectionProgress = Math.min(100, Math.max(0, travelled / (rect.height + innerHeight) * 130));
    section.style.setProperty('--section-progress', `${sectionProgress}%`);
  });

  if (!reducedMotion) {
    document.querySelectorAll('.parallax').forEach(element => {
      const speed = Number(element.dataset.speed || 0);
      const rect = element.getBoundingClientRect();
      const offset = Math.max(-55, Math.min(55, (rect.top + rect.height / 2 - innerHeight / 2) * speed));
      element.style.translate = `0 ${offset.toFixed(2)}px`;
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
addEventListener('resize', () => {
  requestScrollUpdate();
  syncTickers();
}, { passive: true });
updateScroll();

const toggleMenu = force => {
  const open = typeof force === 'boolean' ? force : !mobileMenu.classList.contains('open');
  mobileMenu.classList.toggle('open', open);
  body.classList.toggle('menu-open', open);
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
  body.classList.add('motion-ready');
} else {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      entry.target.classList.toggle('visible', entry.isIntersecting);
    });
  }, { threshold: .1, rootMargin: '40px 0px -45px' });
  reveals.forEach(item => observer.observe(item));
  requestAnimationFrame(() => requestAnimationFrame(() => body.classList.add('motion-ready')));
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
