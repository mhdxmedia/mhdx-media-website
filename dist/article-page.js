const root = document.documentElement;
const langButton = document.querySelector('.article-lang');
const grid = document.querySelector('#article-grid');
const empty = document.querySelector('#article-empty');
const search = document.querySelector('#article-search');
const filters = document.querySelector('#category-filters');
const menuButton = document.querySelector('.menu-toggle');
const mobileMenu = document.querySelector('.mobile-menu');
let language = localStorage.getItem('mhdx-language') === 'ar' ? 'ar' : 'en';
let articles = [];
let activeCategory = 'ALL';

const fallback = [
  { slug:'strategy-before-content',title_en:'STRATEGY BEFORE CONTENT',title_ar:'الاستراتيجية قبل المحتوى',excerpt_en:'Why posting more is not the same as marketing better.',excerpt_ar:'ليه النشر اكتر مش معناه ماركتنج احسن.',category:'STRATEGY',author:'MHDX MEDIA',published_at:'2026-12-10T09:00:00Z',cover_url:'' },
  { slug:'your-brand-does-not-need-another-random-post',title_en:'YOUR BRAND DOES NOT NEED ANOTHER RANDOM POST',title_ar:'براندك مش محتاج بوست عشوائي جديد',excerpt_en:'A clear idea beats a busy content calendar every time.',excerpt_ar:'الفكرة الواضحة تكسب جدول محتوى مليان كل مرة.',category:'CONTENT',author:'MHDX MEDIA',published_at:'2026-12-06T09:00:00Z',cover_url:'' }
];

const escapeHtml = (value='') => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'})[c]);

function applyLanguage(next){language=next;root.lang=next;root.dir=next==='ar'?'rtl':'ltr';document.querySelectorAll('[data-en][data-ar]').forEach(el=>el.innerHTML=el.dataset[next]);langButton.textContent=next==='en'?'AR':'EN';langButton.setAttribute('aria-label',next==='en'?'Switch to Arabic':'Switch to English');search.placeholder=next==='ar'?'دور...':'Search...';localStorage.setItem('mhdx-language',next);render();}

function renderFilters(){const categories=['ALL',...new Set(articles.map(a=>a.category||'INSIGHTS'))];filters.innerHTML=categories.map(category=>`<button class="${category===activeCategory?'active':''}" data-category="${escapeHtml(category)}">${category==='ALL'?(language==='ar'?'الكل':'ALL'):escapeHtml(category)}</button>`).join('');filters.querySelectorAll('button').forEach(button=>button.addEventListener('click',()=>{activeCategory=button.dataset.category;renderFilters();render();}));}

function render(){if(!grid)return;const query=search.value.trim().toLowerCase();const visible=articles.filter(article=>{const title=language==='ar'?(article.title_ar||article.title_en):article.title_en;const excerpt=language==='ar'?(article.excerpt_ar||article.excerpt_en):article.excerpt_en;return(activeCategory==='ALL'||(article.category||'INSIGHTS')===activeCategory)&&`${title} ${excerpt}`.toLowerCase().includes(query);});empty.hidden=visible.length>0;grid.innerHTML=visible.map(article=>{const title=language==='ar'?(article.title_ar||article.title_en):article.title_en;const excerpt=language==='ar'?(article.excerpt_ar||article.excerpt_en):article.excerpt_en;const date=new Intl.DateTimeFormat(language==='ar'?'ar-EG':'en-GB',{day:'numeric',month:'short',year:'numeric'}).format(new Date(article.published_at));const media=article.cover_url?`<figure><img src="${escapeHtml(article.cover_url)}" alt="" loading="lazy"><span>${escapeHtml(article.category||'INSIGHTS')}</span></figure>`:'';return`<a class="article-card ${article.cover_url?'has-cover':'no-cover'}" href="/articles/${encodeURIComponent(article.slug)}">${media}<div><time>${escapeHtml(date)}</time><p class="meta">${escapeHtml(article.author||'MHDX MEDIA')}</p><h3>${escapeHtml(title)}</h3><p>${escapeHtml(excerpt)}</p><strong>${language==='ar'?'اقرا المقال':'READ ARTICLE'} ↗</strong></div></a>`;}).join('');}

async function load(){try{const response=await fetch('/api/articles?limit=50');if(!response.ok)throw new Error();const data=await response.json();articles=data.articles?.length?data.articles:fallback;}catch{articles=fallback;}renderFilters();render();}

langButton.addEventListener('click',()=>applyLanguage(language==='en'?'ar':'en'));search.addEventListener('input',render);document.querySelector('#year').textContent=new Date().getFullYear();
if(menuButton&&mobileMenu){const closeMenu=()=>{mobileMenu.classList.remove('open');mobileMenu.setAttribute('aria-hidden','true');menuButton.setAttribute('aria-expanded','false');document.body.style.overflow='';};menuButton.addEventListener('click',()=>{const open=!mobileMenu.classList.contains('open');mobileMenu.classList.toggle('open',open);mobileMenu.setAttribute('aria-hidden',String(!open));menuButton.setAttribute('aria-expanded',String(open));document.body.style.overflow=open?'hidden':'';});mobileMenu.querySelectorAll('a').forEach(link=>link.addEventListener('click',closeMenu));}
applyLanguage(language);load();
