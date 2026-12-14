CREATE TABLE IF NOT EXISTS articles (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title_en TEXT NOT NULL,
  title_ar TEXT NOT NULL DEFAULT '',
  excerpt_en TEXT NOT NULL DEFAULT '',
  excerpt_ar TEXT NOT NULL DEFAULT '',
  content_en TEXT NOT NULL,
  content_ar TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'Insights',
  author TEXT NOT NULL DEFAULT 'MHDX Media',
  cover_url TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft', 'published')),
  featured INTEGER NOT NULL DEFAULT 0,
  published_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_articles_status_published ON articles(status, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_articles_updated ON articles(updated_at DESC);

CREATE TABLE IF NOT EXISTS login_attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ip TEXT NOT NULL,
  attempted_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_login_attempts_ip_time ON login_attempts(ip, attempted_at);

INSERT OR IGNORE INTO articles (id, slug, title_en, title_ar, excerpt_en, excerpt_ar, content_en, content_ar, category, author, cover_url, status, featured, published_at, created_at, updated_at) VALUES
('seed-strategy', 'strategy-before-content', 'Strategy Before Content. Every Time.', 'الاستراتيجية قبل المحتوى. كل مرة.', 'Posting more is not a strategy. Knowing why you are posting is.', 'النشر اكتر مش استراتيجية. المهم تعرف ليه بتنشر.', 'Most brands do not have a content problem. They have a clarity problem.\n\nBefore the camera, the calendar, or the campaign, answer three things: who are we talking to, what should they believe, and what should they do next?\n\nWhen those answers are clear, content stops being noise and starts doing a job.', 'معظم البراندات مش عندها مشكلة محتوى. عندها مشكلة وضوح.\n\nقبل الكاميرا والكالندر والكامبين، جاوب على تلات اسئلة: بنكلم مين، عاوزينه يصدق ايه، ويعمل ايه بعد كده؟\n\nلما الاجابات تبقى واضحة، المحتوى بيبطل دوشة ويبدأ يعمل شغله.', 'Strategy', 'MHDX Media', '', 'published', 1, '2026-12-10T09:00:00.000Z', '2026-12-10T09:00:00.000Z', '2026-12-10T09:00:00.000Z'),
('seed-random-post', 'your-brand-does-not-need-another-random-post', 'Your Brand Does Not Need Another Random Post.', 'البراند مش محتاج بوست عشوائي جديد.', 'A pretty post with no point is still a post with no point.', 'البوست الحلو من غير هدف لسه بوست من غير هدف.', 'Design matters. So does timing. But neither can rescue an idea that has no job.\n\nEvery post should earn its place: teach something, build trust, start a conversation, or move someone closer to a decision.\n\nIf it does none of those, the answer is not make the logo bigger. The answer is go back to the idea.', 'التصميم مهم والتوقيت مهم. بس الاتنين مش هيصلحوا فكرة ملهاش وظيفة.\n\nكل بوست لازم يستحق مكانه: يعلم حاجة، يبني ثقة، يفتح كلام، او يقرب حد من قرار.\n\nلو مش بيعمل حاجة من دول، الحل مش اننا نكبر اللوجو. الحل اننا نرجع للفكرة.', 'Content', 'MHDX Media', '', 'published', 0, '2026-12-06T09:00:00.000Z', '2026-12-06T09:00:00.000Z', '2026-12-06T09:00:00.000Z');
