const express = require('express');
const path = require('path');
const fs = require('fs');
const C = require('./data/content');

const app = express();
const PORT = process.env.PORT || 3000;
const SUBMISSIONS = path.join(__dirname, 'data', 'submissions.json');

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const SITE = 'ヴェスタ株式会社';
const DESC = '人の暮らしをアップデートし、より豊かな社会を実現する';
app.use((req, res, next) => {
  res.locals.C = C; res.locals.nav = C.nav; res.locals.TEL = C.TEL;
  res.locals.path = req.path; res.locals.SITE = SITE;
  res.locals.pageTitle = SITE + ' | ' + DESC;
  res.locals.bodyClass = ''; res.locals.crumbs = []; res.locals.cta = null;
  next();
});
const title = (t) => t + ' | ' + SITE;

app.get('/', (req, res) => res.render('pages/home', { active: '/', bodyClass: 'home', pageTitle: SITE + ' | ' + DESC }));
app.get('/company', (req, res) => res.render('pages/company', { active: '/company/', pageTitle: title('会社情報'), crumbs: [['COMPANY']] }));
app.get('/service/:key', (req, res, next) => {
  const s = C.services[req.params.key];
  if (!s) return next();
  res.render('pages/service', { s, active: s.path, pageTitle: title(s.name), crumbs: [['SERVICE'], [s.en]] });
});
app.get('/ai', (req, res) => res.render('pages/ai', { active: '/ai/', bodyClass: 'dark-page', pageTitle: title('AI駆動開発'), crumbs: [['AI']] }));
app.get('/achievement', (req, res) => res.render('pages/achievement', { active: '/achievement/', pageTitle: title('導入実績'), crumbs: [['ACHIEVEMENT']] }));
app.get('/news', (req, res) => res.render('pages/news', { active: '/news/', pageTitle: title('お知らせ'), crumbs: [['NEWS']] }));
app.get('/news/:slug', (req, res, next) => {
  const n = C.news.find((x) => x.slug === req.params.slug);
  if (!n) return next();
  res.render('pages/news-detail', { n, active: '/news/', pageTitle: title(n.title), crumbs: [['NEWS', '/news/'], [n.title.length > 22 ? n.title.slice(0, 22) + '…' : n.title]] });
});
app.get('/recruit', (req, res) => res.render('pages/recruit', { active: '/recruit/', pageTitle: title('採用情報'), crumbs: [['RECRUIT']] }));
app.get('/contact', (req, res) => {
  const type = ['inquiry', 'document', 'recruit'].includes(req.query.type) ? req.query.type : 'inquiry';
  res.render('pages/contact', { active: '/contact/', pageTitle: title('お問い合わせ'), crumbs: [['CONTACT']], type, sent: req.query.sent === '1', errors: [], values: {} });
});
app.get('/contact/casual', (req, res) => res.redirect(302, '/contact/?type=recruit'));
app.get('/privacy', (req, res) => res.render('pages/privacy', { active: '', pageTitle: title('プライバシーポリシー'), crumbs: [['PRIVACY']] }));

// Contact form: validates and saves to data/submissions.json. It never sends email.
const TYPE_LABEL = { inquiry: 'お問い合わせ', document: '資料請求', recruit: '採用に関するお問い合わせ' };
function readSubs() { try { return JSON.parse(fs.readFileSync(SUBMISSIONS, 'utf8')); } catch { return []; } }
app.post('/contact', (req, res) => {
  const b = req.body || {};
  const v = {};
  ['company', 'name', 'kana', 'tel', 'email', 'type', 'message'].forEach((k) => { v[k] = String(b[k] || '').trim().slice(0, 5000); });
  const wantsJson = (req.headers.accept || '').includes('application/json') || req.is('application/json');
  if (b.website) { // honeypot ("Leave blank")
    return wantsJson ? res.json({ ok: true }) : res.redirect(303, '/contact/?sent=1');
  }
  const errors = [];
  if (!v.name) errors.push('お名前を入力してください。');
  if (!v.kana) errors.push('お名前（ふりがな）を入力してください。');
  if (!v.tel) errors.push('TELを入力してください。');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) errors.push('メールアドレスを正しく入力してください。');
  if (!TYPE_LABEL[v.type]) errors.push('お問合せ種別を選択してください。');
  if (!v.message) errors.push('お問い合わせ内容を入力してください。');
  if (!b.agree) errors.push('プライバシーポリシーへの同意が必要です。');
  if (errors.length) {
    if (wantsJson) return res.status(400).json({ ok: false, errors });
    return res.status(400).render('pages/contact', { active: '/contact/', pageTitle: title('お問い合わせ'), crumbs: [['CONTACT']], type: TYPE_LABEL[v.type] ? v.type : 'inquiry', sent: false, errors, values: v });
  }
  const subs = readSubs();
  const rec = { id: subs.length + 1, receivedAt: new Date().toISOString(), ...v, typeLabel: TYPE_LABEL[v.type], ip: req.ip };
  subs.push(rec);
  fs.writeFileSync(SUBMISSIONS, JSON.stringify(subs, null, 2));
  console.log('[contact] saved submission #' + rec.id, rec.typeLabel, rec.email);
  if (wantsJson) return res.json({ ok: true, id: rec.id });
  res.redirect(303, '/contact/?sent=1');
});

app.use((req, res) => res.status(404).render('pages/404', { active: '', pageTitle: title('404 Not Found'), crumbs: [['404']] }));
app.listen(PORT, () => console.log('VESTA site running at http://localhost:' + PORT));
