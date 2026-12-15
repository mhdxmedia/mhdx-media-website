import { escapeHtml, methodNotAllowed } from '../_lib/http.js';
import { sanitizeArticleHtml } from '../_lib/articles.js';

function paragraphs(value) {
  const source = String(value || '');
  if (/<\/?[a-z][\s\S]*>/i.test(source)) return sanitizeArticleHtml(source);
  return source
    .split(/\n\s*\n/)
    .filter(Boolean)
    .map((paragraph) => `<p>${escapeHtml(paragraph).replace(/\n/g, '<br>')}</p>`)
    .join('');
}

function page(article) {
  const titleEn = escapeHtml(article.title_en);
  const titleAr = escapeHtml(article.title_ar || article.title_en);
  const excerptEn = escapeHtml(article.excerpt_en || 'Straightforward marketing thinking from MHDX Media.');
  const excerptAr = escapeHtml(article.excerpt_ar || article.excerpt_en || 'افكار تسويقية واضحة من MHDX Media.');
  const category = escapeHtml(article.category || 'Insights');
  const author = escapeHtml(article.author || 'MHDX Media');
  const date = new Date(article.published_at || article.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  const cover = article.cover_url ? `<img class="cover" src="${escapeHtml(article.cover_url)}" alt="${titleEn}">` : '';
  return `<!doctype html>
<html lang="en" dir="ltr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${titleEn} | MHDX Media</title><meta name="description" content="${excerptEn}">
<link rel="icon" type="image/png" href="/assets/x-character.png">
<style>.content font[size="1"]{font-size:.72em}.content font[size="2"]{font-size:.86em}.content font[size="3"]{font-size:1em}.content font[size="4"]{font-size:1.2em}.content font[size="5"]{font-size:1.45em}.content font[size="6"]{font-size:1.75em}.content font[size="7"]{font-size:2.1em}</style>
<style>
@import url('https://fonts.googleapis.com/css2?family=Anton&family=Cairo:wght@500;700;800;900&display=swap');
:root{--purple:#2e1aaa;--orange:#ff5a33;--paper:#f6f4ee;--ink:#111;--line:rgba(17,17,17,.14)}*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:var(--paper);color:var(--ink);font-family:Arial,sans-serif;background-image:linear-gradient(var(--line) 1px,transparent 1px),linear-gradient(90deg,var(--line) 1px,transparent 1px);background-size:34px 34px}a{color:inherit}.top{position:sticky;top:0;z-index:5;display:flex;align-items:center;justify-content:space-between;padding:14px clamp(18px,5vw,72px);background:rgba(246,244,238,.94);border-bottom:3px solid #111;backdrop-filter:blur(8px)}.logo{font:40px Anton,sans-serif;text-decoration:none;letter-spacing:1px}.logo b{color:var(--orange)}.actions{display:flex;gap:10px}.button{border:2px solid #111;background:#fff;padding:10px 14px;font-weight:900;text-decoration:none;box-shadow:3px 3px 0 #111;cursor:pointer}.button.orange{background:var(--orange)}main{width:min(1040px,calc(100% - 36px));margin:56px auto 100px}.kicker{font:18px Anton,sans-serif;color:var(--orange);letter-spacing:1px}.title{font:clamp(50px,8vw,108px)/.94 Anton,Cairo,sans-serif;text-transform:uppercase;max-width:980px;margin:15px 0 22px}.meta{display:flex;gap:14px;flex-wrap:wrap;font-weight:900;margin-bottom:30px}.meta span{background:#fff;border:2px solid #111;padding:8px 12px}.cover{display:block;width:100%;max-height:600px;object-fit:cover;border:4px solid #111;box-shadow:10px 10px 0 var(--purple);margin:35px 0 60px}.lede{font-size:clamp(22px,3vw,34px);font-weight:900;line-height:1.25;max-width:850px;margin:38px 0}.content{font-size:clamp(18px,2vw,22px);line-height:1.8;max-width:780px}.content p{margin:0 0 1.4em}.content h2{font:700 clamp(32px,4.5vw,52px)/1.1 Anton,Cairo,sans-serif;margin:1.3em 0 .45em}.content h3{font:700 clamp(25px,3.5vw,38px)/1.2 Anton,Cairo,sans-serif;margin:1.2em 0 .4em}.content blockquote{margin:1.6em 0;padding:20px 24px;border-left:7px solid var(--orange);background:#fff;font-weight:700}.content img{display:block;max-width:100%;height:auto;margin:2.2em auto;border:4px solid var(--ink);box-shadow:9px 9px 0 var(--purple)}.content a{color:var(--purple);font-weight:700}.content li{margin:.45em 0}.article-lang[hidden]{display:none}.arabic{font-family:Cairo,Arial,sans-serif;direction:rtl;text-align:right}.arabic .title{text-transform:none;line-height:1.2}.arabic .content blockquote{border-left:0;border-right:7px solid var(--orange)}.back{display:inline-block;margin-top:40px;font-weight:900;color:var(--purple)}@media(max-width:600px){.top{padding:10px 14px}.logo{font-size:29px}.button{padding:8px 10px;font-size:12px}.title{font-size:45px}main{margin-top:34px}.cover{margin:25px 0 40px;box-shadow:6px 6px 0 var(--purple)}.content img{box-shadow:6px 6px 0 var(--purple)}}
</style></head><body>
<header class="top"><a class="logo" href="/">MHD<b>X</b></a><div class="actions"><a class="button" href="/articles/">ALL ARTICLES</a><button class="button orange" id="language" type="button">العربية</button></div></header>
<main>
<article class="article-lang english" data-lang="en"><div class="kicker">${category} / ${escapeHtml(date)}</div><h1 class="title">${titleEn}</h1><div class="meta"><span>BY ${author}</span><span>NO FLUFF. JUST THE POINT.</span></div>${cover}<p class="lede">${excerptEn}</p><div class="content">${paragraphs(article.content_en)}</div><a class="back" href="/articles/">← BACK TO ALL ARTICLES</a></article>
<article class="article-lang arabic" data-lang="ar" hidden><div class="kicker">${category} / ${escapeHtml(date)}</div><h1 class="title">${titleAr}</h1><div class="meta"><span>بواسطة ${author}</span><span>من غير كلام كتير</span></div>${cover}<p class="lede">${excerptAr}</p><div class="content">${paragraphs(article.content_ar || article.content_en)}</div><a class="back" href="/articles/">← كل المقالات</a></article>
</main><script>const b=document.getElementById('language'),nodes=document.querySelectorAll('.article-lang');function setLang(l){document.documentElement.lang=l;document.documentElement.dir=l==='ar'?'rtl':'ltr';nodes.forEach(n=>n.hidden=n.dataset.lang!==l);b.textContent=l==='ar'?'EN':'العربية';localStorage.setItem('mhdx-language',l)}let lang=localStorage.getItem('mhdx-language')==='ar'?'ar':'en';setLang(lang);b.addEventListener('click',()=>{lang=lang==='en'?'ar':'en';setLang(lang)});</script></body></html>`;
}

export async function onRequest(context) {
  if (context.request.method !== 'GET') return methodNotAllowed();
  if (!context.env.DB) return new Response('Database is not configured.', { status: 503 });
  const article = await context.env.DB.prepare("SELECT * FROM articles WHERE slug = ? AND status = 'published' LIMIT 1").bind(context.params.slug).first();
  if (!article) return new Response('Article not found.', { status: 404 });
  return new Response(page(article), { headers: { 'Content-Type': 'text/html; charset=UTF-8', 'Cache-Control': 'public, max-age=60' } });
}
