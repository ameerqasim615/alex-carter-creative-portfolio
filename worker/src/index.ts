import { Hono } from 'hono';
import { cors } from 'hono/cors';

type Env = { DB: D1Database; JWT_SECRET?: string };
type Role = 'admin' | 'user';
type AuthUser = { id: number; name: string; email: string; role: Role };
type Vars = { user?: AuthUser };

const app = new Hono<{ Bindings: Env; Variables: Vars }>();

app.use('*', cors({ origin: (o) => o ?? '*', allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'], allowHeaders: ['Content-Type', 'Authorization'] }));
app.use('*', async (c, next) => {
  await next();
  c.header('X-Content-Type-Options', 'nosniff');
  c.header('X-Frame-Options', 'DENY');
  c.header('Referrer-Policy', 'strict-origin-when-cross-origin');
});

/* ---------- crypto (WebCrypto only) ---------- */
const enc = new TextEncoder();
const b64 = (buf: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(buf as ArrayBuffer)));
const unb64 = (s: string) => Uint8Array.from(atob(s), (ch) => ch.charCodeAt(0));
const b64url = (s: string) => btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64url = (s: string) => atob(s.replace(/-/g, '+').replace(/_/g, '/'));

async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 100_000, hash: 'SHA-256' }, key, 256);
  return `pbkdf2$100000$${b64(salt)}$${b64(bits)}`;
}
async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const parts = stored.split('$');
  if (parts.length !== 4 || parts[0] !== 'pbkdf2') return false;
  const salt = unb64(parts[2]);
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: parseInt(parts[1], 10), hash: 'SHA-256' }, key, 256);
  const expected = unb64(parts[3]); const actual = new Uint8Array(bits);
  if (expected.length !== actual.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected[i] ^ actual[i];
  return diff === 0;
}
async function signToken(user: AuthUser, secret: string): Promise<string> {
  const header = b64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = b64url(JSON.stringify({ sub: user.id, name: user.name, email: user.email, role: user.role, exp: Math.floor(Date.now() / 1000) + 7 * 24 * 3600 }));
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(`${header}.${payload}`));
  return `${header}.${payload}.${b64(sig).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`;
}
async function verifyToken(token: string, secret: string): Promise<AuthUser | null> {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
  let ok = false;
  try { ok = await crypto.subtle.verify('HMAC', key, unb64(parts[2].replace(/-/g, '+').replace(/_/g, '/')), enc.encode(`${parts[0]}.${parts[1]}`)); } catch { return null; }
  if (!ok) return null;
  try {
    const payload = JSON.parse(unb64url(parts[1]));
    if (!payload.sub || payload.exp < Math.floor(Date.now() / 1000)) return null;
    return { id: payload.sub, name: payload.name, email: payload.email, role: payload.role };
  } catch { return null; }
}

/* ---------- middleware / helpers ---------- */
const secret = (c: any): string => { if (!c.env.JWT_SECRET) throw new Error('JWT_SECRET is not configured'); return c.env.JWT_SECRET; };
async function optionalAuth(c: any, next: any) {
  const header = c.req.header('Authorization') || '';
  if (header.startsWith('Bearer ')) {
    const user = await verifyToken(header.slice(7), secret(c));
    if (user) {
      const row: any = await c.env.DB.prepare('SELECT id,name,email,role,is_active FROM users WHERE id=?').bind(user.id).first();
      if (row && row.is_active === 1) c.set('user', { id: row.id, name: row.name, email: row.email, role: row.role });
    }
  }
  await next();
}
app.use('/api/*', optionalAuth);
const requireAuth = async (c: any, next: any) => { if (!c.get('user')) return c.json({ error: 'Please log in to continue.' }, 401); await next(); };
const requireAdmin = async (c: any, next: any) => {
  const u = c.get('user');
  if (!u) return c.json({ error: 'Please log in to continue.' }, 401);
  if (u.role !== 'admin') return c.json({ error: 'Admin access required.' }, 403);
  await next();
};
const hits = new Map<string, number[]>();
const rateLimit = async (c: any, next: any) => {
  const ip = c.req.header('CF-Connecting-IP') || 'local';
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < 60_000);
  if (arr.length >= 60) return c.json({ error: 'Too many attempts. Try again in a minute.' }, 429);
  arr.push(now); hits.set(ip, arr);
  await next();
};
const emailOk = (e: unknown) => typeof e === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) && e.length <= 160;
const str = (v: unknown, min: number, max: number) => typeof v === 'string' && v.trim().length >= min && v.trim().length <= max;
const urlOk = (v: unknown) => v === null || v === undefined || v === '' || (typeof v === 'string' && /^https?:\/\/\S+$/.test(v) && v.length <= 600);
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 90) || 'item';
async function body(c: any) { try { return await c.req.json(); } catch { return {}; } }
async function log(db: D1Database, userId: number | null, action: string, entity = '', entityId: number | null = null) {
  try { await db.prepare('INSERT INTO activity_log (user_id,action,entity,entity_id) VALUES (?,?,?,?)').bind(userId, action, entity, entityId).run(); } catch { /* non-fatal */ }
}
function paging(c: any, defLimit = 12, maxLimit = 60) {
  const page = Math.max(1, parseInt(c.req.query('page') || '1', 10) || 1);
  const limit = Math.min(maxLimit, Math.max(1, parseInt(c.req.query('limit') || String(defLimit), 10) || defLimit));
  return { page, limit, offset: (page - 1) * limit };
}
const paged = (data: any[], total: number, page: number, limit: number) => ({ data, page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) });
const bool = (v: any) => (v === true || v === 1 || v === '1' ? 1 : 0);

async function attachImages(db: D1Database, rows: any[], userId?: number) {
  if (!rows.length) return rows;
  const ids = rows.map((r) => r.id);
  const ph = ids.map(() => '?').join(',');
  const imgs = await db.prepare(`SELECT project_id,url,alt,sort_order FROM project_images WHERE project_id IN (${ph}) ORDER BY sort_order`).bind(...ids).all();
  let favs = new Set<number>();
  if (userId) {
    const f = await db.prepare(`SELECT project_id FROM favorites WHERE user_id=? AND project_id IN (${ph})`).bind(userId, ...ids).all();
    favs = new Set(f.results.map((r: any) => r.project_id));
  }
  for (const r of rows) {
    r.images = imgs.results.filter((i: any) => i.project_id === r.id).map((i: any) => ({ url: i.url, alt: i.alt }));
    r.featured = !!r.featured; r.is_published = !!r.is_published;
    r.is_favorite = favs.has(r.id);
    r.tech = r.tech_stack ? String(r.tech_stack).split(',').map((s: string) => s.trim()).filter(Boolean) : [];
  }
  return rows;
}

/* ---------- health & site ---------- */
app.get('/api/health', (c) => c.json({ ok: true, service: 'portfolio10-api' }));
app.get('/', (c) => c.json({ ok: true, service: 'portfolio10-api', docs: 'See README.md' }));

app.get('/api/site', async (c) => {
  const db = c.env.DB;
  const [profile, skills, services, testimonials, experience, featured, stats, categories] = await Promise.all([
    db.prepare('SELECT * FROM profile WHERE id=1').first(),
    db.prepare('SELECT * FROM skills WHERE is_visible=1 ORDER BY category, sort_order, id').all(),
    db.prepare('SELECT * FROM services WHERE is_visible=1 ORDER BY sort_order, id').all(),
    db.prepare('SELECT * FROM testimonials WHERE is_visible=1 ORDER BY sort_order, id').all(),
    db.prepare('SELECT * FROM experience WHERE is_visible=1 ORDER BY sort_order, id').all(),
    db.prepare('SELECT * FROM projects WHERE is_published=1 AND featured=1 ORDER BY sort_order, id LIMIT 6').all(),
    db.prepare(`SELECT (SELECT COUNT(*) FROM projects WHERE is_published=1) AS projects,
      (SELECT COUNT(*) FROM blog_posts WHERE is_published=1) AS posts,
      (SELECT COUNT(*) FROM testimonials WHERE is_visible=1) AS testimonials,
      (SELECT COUNT(*) FROM skills WHERE is_visible=1) AS skills`).first(),
    db.prepare('SELECT category, COUNT(*) AS n FROM projects WHERE is_published=1 GROUP BY category ORDER BY n DESC').all(),
  ]);
  await attachImages(db, featured.results as any[], c.get('user')?.id);
  return c.json({ profile, skills: skills.results, services: services.results, testimonials: testimonials.results, experience: experience.results, featured: featured.results, stats, categories: categories.results });
});

/* ---------- projects (public) ---------- */
app.get('/api/projects', async (c) => {
  const { page, limit, offset } = paging(c, 9);
  const category = c.req.query('category') || '';
  const search = (c.req.query('search') || '').trim();
  const featuredOnly = c.req.query('featured') === '1';
  const where: string[] = ['is_published=1']; const binds: any[] = [];
  if (category && category !== 'All') { where.push('category=?'); binds.push(category); }
  if (featuredOnly) where.push('featured=1');
  if (search) { where.push('(title LIKE ? OR summary LIKE ? OR tech_stack LIKE ? OR category LIKE ?)'); const like = `%${search}%`; binds.push(like, like, like, like); }
  const w = where.join(' AND ');
  const total: any = await c.env.DB.prepare(`SELECT COUNT(*) AS n FROM projects WHERE ${w}`).bind(...binds).first();
  const rows = await c.env.DB.prepare(`SELECT * FROM projects WHERE ${w} ORDER BY featured DESC, sort_order, id DESC LIMIT ? OFFSET ?`).bind(...binds, limit, offset).all();
  await attachImages(c.env.DB, rows.results as any[], c.get('user')?.id);
  const categories = await c.env.DB.prepare('SELECT category, COUNT(*) AS n FROM projects WHERE is_published=1 GROUP BY category ORDER BY category').all();
  return c.json({ ...paged(rows.results, total.n, page, limit), categories: categories.results });
});

app.get('/api/projects/:slug', async (c) => {
  const row: any = await c.env.DB.prepare('SELECT * FROM projects WHERE slug=? AND is_published=1').bind(c.req.param('slug')).first();
  if (!row) return c.json({ error: 'Project not found.' }, 404);
  await attachImages(c.env.DB, [row], c.get('user')?.id);
  const related = await c.env.DB.prepare('SELECT * FROM projects WHERE is_published=1 AND id<>? AND category=? ORDER BY sort_order, id LIMIT 3').bind(row.id, row.category).all();
  if (!related.results.length) {
    const fb = await c.env.DB.prepare('SELECT * FROM projects WHERE is_published=1 AND id<>? ORDER BY featured DESC, sort_order LIMIT 3').bind(row.id).all();
    related.results = fb.results;
  }
  await attachImages(c.env.DB, related.results as any[], c.get('user')?.id);
  row.related = related.results;
  return c.json(row);
});

/* ---------- blog (public) ---------- */
app.get('/api/blog', async (c) => {
  const { page, limit, offset } = paging(c, 9);
  const search = (c.req.query('search') || '').trim();
  const tag = (c.req.query('tag') || '').trim();
  const where: string[] = ['is_published=1']; const binds: any[] = [];
  if (search) { where.push('(title LIKE ? OR excerpt LIKE ? OR tags LIKE ?)'); const like = `%${search}%`; binds.push(like, like, like); }
  if (tag) { where.push('tags LIKE ?'); binds.push(`%${tag}%`); }
  const w = where.join(' AND ');
  const total: any = await c.env.DB.prepare(`SELECT COUNT(*) AS n FROM blog_posts WHERE ${w}`).bind(...binds).first();
  const rows = await c.env.DB.prepare(`SELECT id,slug,title,excerpt,cover_url,tags,author_name,reading_minutes,views,is_published,published_at,created_at FROM blog_posts WHERE ${w} ORDER BY published_at DESC, id DESC LIMIT ? OFFSET ?`).bind(...binds, limit, offset).all();
  return c.json(paged(rows.results, total.n, page, limit));
});
app.get('/api/blog/:slug', async (c) => {
  const row: any = await c.env.DB.prepare('SELECT * FROM blog_posts WHERE slug=? AND is_published=1').bind(c.req.param('slug')).first();
  if (!row) return c.json({ error: 'Blog post not found.' }, 404);
  await c.env.DB.prepare('UPDATE blog_posts SET views=views+1 WHERE id=?').bind(row.id).run();
  row.views += 1;
  const related = await c.env.DB.prepare('SELECT id,slug,title,excerpt,cover_url,tags,author_name,reading_minutes,views,published_at FROM blog_posts WHERE is_published=1 AND id<>? ORDER BY published_at DESC LIMIT 3').bind(row.id).all();
  row.related = related.results;
  return c.json(row);
});

/* ---------- contact ---------- */
app.post('/api/contact', rateLimit, async (c) => {
  const b = await body(c);
  if (!str(b.name, 2, 80)) return c.json({ error: 'Please enter your name (2-80 characters).' }, 400);
  if (!emailOk(b.email)) return c.json({ error: 'Please enter a valid email address.' }, 400);
  if (!str(b.message, 5, 4000)) return c.json({ error: 'Message must be 5-4000 characters.' }, 400);
  if (b.subject && !str(b.subject, 0, 140)) return c.json({ error: 'Subject is too long.' }, 400);
  if (b.budget && !str(b.budget, 0, 60)) return c.json({ error: 'Budget label is too long.' }, 400);
  const user = c.get('user');
  const res = await c.env.DB.prepare('INSERT INTO contact_messages (user_id,name,email,subject,budget,message) VALUES (?,?,?,?,?,?)')
    .bind(user?.id ?? null, b.name.trim(), b.email.trim().toLowerCase(), (b.subject || 'General enquiry').trim(), (b.budget || '').trim(), b.message.trim()).run();
  await log(c.env.DB, user?.id ?? null, 'contact.create', 'contact_messages', Number(res.meta.last_row_id));
  return c.json({ ok: true, id: Number(res.meta.last_row_id), message: 'Thanks — your message has been saved to the inbox.' }, 201);
});

/* ---------- auth ---------- */
app.post('/api/auth/register', rateLimit, async (c) => {
  const b = await body(c);
  if (!str(b.name, 2, 80)) return c.json({ error: 'Name must be 2-80 characters.' }, 400);
  if (!emailOk(b.email)) return c.json({ error: 'Please enter a valid email address.' }, 400);
  if (!str(b.password, 8, 200)) return c.json({ error: 'Password must be at least 8 characters.' }, 400);
  const email = b.email.trim().toLowerCase();
  const existing = await c.env.DB.prepare('SELECT id FROM users WHERE email=?').bind(email).first();
  if (existing) return c.json({ error: 'An account with this email already exists. Try logging in.' }, 409);
  const hash = await hashPassword(b.password);
  const res = await c.env.DB.prepare("INSERT INTO users (name,email,password_hash,role) VALUES (?,?,?,'user')").bind(b.name.trim(), email, hash).run();
  const user: AuthUser = { id: Number(res.meta.last_row_id), name: b.name.trim(), email, role: 'user' };
  await log(c.env.DB, user.id, 'auth.register', 'users', user.id);
  return c.json({ token: await signToken(user, secret(c)), user }, 201);
});
app.post('/api/auth/login', rateLimit, async (c) => {
  const b = await body(c);
  if (!emailOk(b.email) || !str(b.password, 1, 200)) return c.json({ error: 'Enter your email and password.' }, 400);
  const row: any = await c.env.DB.prepare('SELECT * FROM users WHERE email=?').bind(b.email.trim().toLowerCase()).first();
  if (!row || !(await verifyPassword(b.password, row.password_hash))) return c.json({ error: 'Invalid email or password.' }, 401);
  if (!row.is_active) return c.json({ error: 'This account is disabled.' }, 403);
  const user: AuthUser = { id: row.id, name: row.name, email: row.email, role: row.role };
  await log(c.env.DB, user.id, 'auth.login', 'users', user.id);
  return c.json({ token: await signToken(user, secret(c)), user });
});
app.get('/api/auth/me', requireAuth, (c) => c.json({ user: c.get('user') }));

/* ---------- user dashboard: favorites + my messages ---------- */
app.post('/api/favorites/:projectId', requireAuth, async (c) => {
  const pid = parseInt(c.req.param('projectId'), 10);
  if (!pid) return c.json({ error: 'Invalid project.' }, 400);
  const project = await c.env.DB.prepare('SELECT id FROM projects WHERE id=? AND is_published=1').bind(pid).first();
  if (!project) return c.json({ error: 'Project not found.' }, 404);
  const uid = c.get('user')!.id;
  const existing = await c.env.DB.prepare('SELECT 1 AS x FROM favorites WHERE user_id=? AND project_id=?').bind(uid, pid).first();
  if (existing) {
    await c.env.DB.prepare('DELETE FROM favorites WHERE user_id=? AND project_id=?').bind(uid, pid).run();
    return c.json({ ok: true, is_favorite: false });
  }
  await c.env.DB.prepare('INSERT INTO favorites (user_id,project_id) VALUES (?,?)').bind(uid, pid).run();
  return c.json({ ok: true, is_favorite: true });
});
app.get('/api/me/favorites', requireAuth, async (c) => {
  const rows = await c.env.DB.prepare(`SELECT p.* FROM favorites f JOIN projects p ON p.id=f.project_id
    WHERE f.user_id=? AND p.is_published=1 ORDER BY f.created_at DESC`).bind(c.get('user')!.id).all();
  await attachImages(c.env.DB, rows.results as any[], c.get('user')!.id);
  return c.json({ data: rows.results });
});
app.get('/api/me/messages', requireAuth, async (c) => {
  const rows = await c.env.DB.prepare('SELECT id,subject,budget,message,is_read,created_at FROM contact_messages WHERE user_id=? ORDER BY created_at DESC LIMIT 50')
    .bind(c.get('user')!.id).all();
  return c.json({ data: rows.results });
});
app.get('/api/me/summary', requireAuth, async (c) => {
  const uid = c.get('user')!.id;
  const s: any = await c.env.DB.prepare(`SELECT (SELECT COUNT(*) FROM favorites WHERE user_id=?) AS favorites,
    (SELECT COUNT(*) FROM contact_messages WHERE user_id=?) AS messages`).bind(uid, uid).first();
  return c.json(s);
});

/* ---------- admin ---------- */
app.get('/api/admin/stats', requireAdmin, async (c) => {
  const s: any = await c.env.DB.prepare(`SELECT
    (SELECT COUNT(*) FROM projects) AS projects,
    (SELECT COUNT(*) FROM projects WHERE is_published=1) AS published_projects,
    (SELECT COUNT(*) FROM blog_posts) AS posts,
    (SELECT COALESCE(SUM(views),0) FROM blog_posts) AS blog_views,
    (SELECT COUNT(*) FROM testimonials) AS testimonials,
    (SELECT COUNT(*) FROM skills) AS skills,
    (SELECT COUNT(*) FROM services) AS services,
    (SELECT COUNT(*) FROM contact_messages) AS messages,
    (SELECT COUNT(*) FROM contact_messages WHERE is_read=0) AS unread_messages,
    (SELECT COUNT(*) FROM users) AS users,
    (SELECT COUNT(*) FROM favorites) AS favorites`).first();
  const recent = await c.env.DB.prepare('SELECT * FROM contact_messages ORDER BY created_at DESC LIMIT 5').all();
  const activity = await c.env.DB.prepare('SELECT a.*, u.name AS user_name FROM activity_log a LEFT JOIN users u ON u.id=a.user_id ORDER BY a.id DESC LIMIT 10').all();
  return c.json({ stats: s, recent_messages: recent.results, activity: activity.results });
});

type FieldDef = { key: string; type: 'text' | 'int' | 'bool' | 'url'; required?: boolean; min?: number; max?: number; allowed?: string[] };
type EntityDef = { table: string; searchCols: string[]; order: string; fields: FieldDef[]; slugFrom?: string };
const ENTITIES: Record<string, EntityDef> = {
  projects: {
    table: 'projects', searchCols: ['title', 'category', 'tech_stack', 'summary'], order: 'sort_order, id DESC', slugFrom: 'title',
    fields: [
      { key: 'title', type: 'text', required: true, min: 2, max: 140 }, { key: 'category', type: 'text', required: true, min: 2, max: 60 },
      { key: 'summary', type: 'text', max: 500 }, { key: 'description', type: 'text', max: 8000 },
      { key: 'cover_url', type: 'url' }, { key: 'tech_stack', type: 'text', max: 400 }, { key: 'role', type: 'text', max: 120 },
      { key: 'client_label', type: 'text', max: 120 }, { key: 'year', type: 'int', min: 1990, max: 2100 },
      { key: 'live_url', type: 'url' }, { key: 'github_url', type: 'url' },
      { key: 'featured', type: 'bool' }, { key: 'is_published', type: 'bool' }, { key: 'sort_order', type: 'int', min: 0, max: 9999 },
    ],
  },
  blog: {
    table: 'blog_posts', searchCols: ['title', 'excerpt', 'tags'], order: 'published_at DESC, id DESC', slugFrom: 'title',
    fields: [
      { key: 'title', type: 'text', required: true, min: 3, max: 180 }, { key: 'excerpt', type: 'text', max: 600 },
      { key: 'content', type: 'text', max: 30000 }, { key: 'cover_url', type: 'url' }, { key: 'tags', type: 'text', max: 200 },
      { key: 'author_name', type: 'text', max: 80 }, { key: 'reading_minutes', type: 'int', min: 1, max: 120 },
      { key: 'is_published', type: 'bool' },
    ],
  },
  testimonials: {
    table: 'testimonials', searchCols: ['author_name', 'company', 'quote'], order: 'sort_order, id DESC',
    fields: [
      { key: 'author_name', type: 'text', required: true, min: 2, max: 80 }, { key: 'author_role', type: 'text', max: 100 },
      { key: 'company', type: 'text', max: 100 }, { key: 'quote', type: 'text', required: true, min: 5, max: 1000 },
      { key: 'rating', type: 'int', min: 1, max: 5 }, { key: 'avatar_url', type: 'url' },
      { key: 'is_visible', type: 'bool' }, { key: 'sort_order', type: 'int', min: 0, max: 9999 },
    ],
  },
  skills: {
    table: 'skills', searchCols: ['name', 'category'], order: 'category, sort_order, id',
    fields: [
      { key: 'name', type: 'text', required: true, min: 1, max: 60 }, { key: 'category', type: 'text', required: true, min: 1, max: 60 },
      { key: 'level', type: 'text', allowed: ['Core', 'Working knowledge', 'Exploring'] }, { key: 'icon', type: 'text', max: 40 },
      { key: 'is_visible', type: 'bool' }, { key: 'sort_order', type: 'int', min: 0, max: 9999 },
    ],
  },
  services: {
    table: 'services', searchCols: ['title', 'description'], order: 'sort_order, id',
    fields: [
      { key: 'title', type: 'text', required: true, min: 2, max: 100 }, { key: 'description', type: 'text', max: 1000 },
      { key: 'icon', type: 'text', max: 40 }, { key: 'deliverables', type: 'text', max: 600 },
      { key: 'price_label', type: 'text', max: 80 }, { key: 'is_visible', type: 'bool' }, { key: 'sort_order', type: 'int', min: 0, max: 9999 },
    ],
  },
  experience: {
    table: 'experience', searchCols: ['role', 'company'], order: 'sort_order, id',
    fields: [
      { key: 'role', type: 'text', required: true, min: 2, max: 120 }, { key: 'company', type: 'text', max: 120 },
      { key: 'location', type: 'text', max: 80 }, { key: 'period_label', type: 'text', max: 60 },
      { key: 'description', type: 'text', max: 2000 }, { key: 'is_visible', type: 'bool' }, { key: 'sort_order', type: 'int', min: 0, max: 9999 },
    ],
  },
};

function cleanEntity(def: EntityDef, b: any): { values: Record<string, any> } | { error: string } {
  const values: Record<string, any> = {};
  for (const f of def.fields) {
    let v = b[f.key];
    if (f.type === 'bool') { values[f.key] = bool(v); continue; }
    if (f.type === 'int') {
      if (v === '' || v === null || v === undefined) { values[f.key] = f.key === 'year' ? null : (f.min ?? 0); continue; }
      v = parseInt(v, 10);
      if (!Number.isFinite(v) || (f.min !== undefined && v < f.min) || (f.max !== undefined && v > f.max)) return { error: `Invalid ${f.key}.` };
      values[f.key] = v; continue;
    }
    if (f.type === 'url') {
      if (!urlOk(v)) return { error: `${f.key} must be a valid http(s) URL or empty.` };
      values[f.key] = v ? String(v).trim() : null; continue;
    }
    v = typeof v === 'string' ? v.trim() : '';
    if (f.required && v.length < (f.min ?? 1)) return { error: `${f.key} is required.` };
    if (f.max && v.length > f.max) return { error: `${f.key} is too long (max ${f.max}).` };
    if (f.allowed && v && !f.allowed.includes(v)) return { error: `Invalid ${f.key}.` };
    values[f.key] = v;
  }
  return { values };
}

async function uniqueSlug(db: D1Database, table: string, base: string, excludeId?: number): Promise<string> {
  let slug = slugify(base); let n = 1;
  for (;;) {
    const row: any = await db.prepare(`SELECT id FROM ${table} WHERE slug=?`).bind(slug).first();
    if (!row || row.id === excludeId) return slug;
    n += 1; slug = `${slugify(base)}-${n}`;
  }
}

for (const [name, def] of Object.entries(ENTITIES)) {
  app.get(`/api/admin/${name}`, requireAdmin, async (c) => {
    const { page, limit, offset } = paging(c, 10, 50);
    const search = (c.req.query('search') || '').trim();
    const where: string[] = []; const binds: any[] = [];
    if (search) { where.push(`(${def.searchCols.map((col) => `${col} LIKE ?`).join(' OR ')})`); def.searchCols.forEach(() => binds.push(`%${search}%`)); }
    const w = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const total: any = await c.env.DB.prepare(`SELECT COUNT(*) AS n FROM ${def.table} ${w}`).bind(...binds).first();
    const rows = await c.env.DB.prepare(`SELECT * FROM ${def.table} ${w} ORDER BY ${def.order} LIMIT ? OFFSET ?`).bind(...binds, limit, offset).all();
    if (name === 'projects') await attachImages(c.env.DB, rows.results as any[]);
    return c.json(paged(rows.results, total.n, page, limit));
  });

  app.post(`/api/admin/${name}`, requireAdmin, async (c) => {
    const b = await body(c);
    const cleaned = cleanEntity(def, b);
    if ('error' in cleaned) return c.json({ error: cleaned.error }, 400);
    const values = cleaned.values;
    if (def.slugFrom) values.slug = await uniqueSlug(c.env.DB, def.table, b.slug ? String(b.slug) : String(values[def.slugFrom]));
    const cols = Object.keys(values);
    const res = await c.env.DB.prepare(`INSERT INTO ${def.table} (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`)
      .bind(...cols.map((k) => values[k])).run();
    const id = Number(res.meta.last_row_id);
    if (name === 'projects' && Array.isArray(b.images)) {
      let i = 0;
      for (const img of b.images.slice(0, 12)) {
        const url = typeof img === 'string' ? img : img?.url;
        if (url && urlOk(url)) await c.env.DB.prepare('INSERT INTO project_images (project_id,url,alt,sort_order) VALUES (?,?,?,?)').bind(id, url, values.title, i++).run();
      }
    }
    await log(c.env.DB, c.get('user')!.id, `${name}.create`, def.table, id);
    const row: any = await c.env.DB.prepare(`SELECT * FROM ${def.table} WHERE id=?`).bind(id).first();
    if (name === 'projects') await attachImages(c.env.DB, [row]);
    return c.json(row, 201);
  });

  app.put(`/api/admin/${name}/:id`, requireAdmin, async (c) => {
    const id = parseInt(c.req.param('id'), 10);
    const existing: any = await c.env.DB.prepare(`SELECT * FROM ${def.table} WHERE id=?`).bind(id).first();
    if (!existing) return c.json({ error: 'Record not found.' }, 404);
    const b = await body(c);
    const cleaned = cleanEntity(def, { ...existing, ...b });
    if ('error' in cleaned) return c.json({ error: cleaned.error }, 400);
    const values = cleaned.values;
    if (def.slugFrom && b.slug && slugify(String(b.slug)) !== existing.slug) values.slug = await uniqueSlug(c.env.DB, def.table, String(b.slug), id);
    const cols = Object.keys(values);
    const extra = def.table === 'projects' || def.table === 'blog_posts' ? ", updated_at=datetime('now')" : '';
    await c.env.DB.prepare(`UPDATE ${def.table} SET ${cols.map((k) => `${k}=?`).join(',')}${extra} WHERE id=?`)
      .bind(...cols.map((k) => values[k]), id).run();
    if (name === 'projects' && Array.isArray(b.images)) {
      await c.env.DB.prepare('DELETE FROM project_images WHERE project_id=?').bind(id).run();
      let i = 0;
      for (const img of b.images.slice(0, 12)) {
        const url = typeof img === 'string' ? img : img?.url;
        if (url && urlOk(url)) await c.env.DB.prepare('INSERT INTO project_images (project_id,url,alt,sort_order) VALUES (?,?,?,?)').bind(id, url, values.title, i++).run();
      }
    }
    await log(c.env.DB, c.get('user')!.id, `${name}.update`, def.table, id);
    const row: any = await c.env.DB.prepare(`SELECT * FROM ${def.table} WHERE id=?`).bind(id).first();
    if (name === 'projects') await attachImages(c.env.DB, [row]);
    return c.json(row);
  });

  app.delete(`/api/admin/${name}/:id`, requireAdmin, async (c) => {
    const id = parseInt(c.req.param('id'), 10);
    const res = await c.env.DB.prepare(`DELETE FROM ${def.table} WHERE id=?`).bind(id).run();
    if (!res.meta.changes) return c.json({ error: 'Record not found.' }, 404);
    await log(c.env.DB, c.get('user')!.id, `${name}.delete`, def.table, id);
    return c.json({ ok: true });
  });
}

/* admin: messages inbox */
app.get('/api/admin/messages', requireAdmin, async (c) => {
  const { page, limit, offset } = paging(c, 10, 50);
  const search = (c.req.query('search') || '').trim();
  const status = c.req.query('status') || '';
  const where: string[] = []; const binds: any[] = [];
  if (status === 'unread') where.push('is_read=0');
  if (status === 'read') where.push('is_read=1');
  if (search) { where.push('(name LIKE ? OR email LIKE ? OR subject LIKE ? OR message LIKE ?)'); const like = `%${search}%`; binds.push(like, like, like, like); }
  const w = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const total: any = await c.env.DB.prepare(`SELECT COUNT(*) AS n FROM contact_messages ${w}`).bind(...binds).first();
  const rows = await c.env.DB.prepare(`SELECT * FROM contact_messages ${w} ORDER BY is_read ASC, created_at DESC LIMIT ? OFFSET ?`).bind(...binds, limit, offset).all();
  return c.json(paged(rows.results, total.n, page, limit));
});
app.patch('/api/admin/messages/:id', requireAdmin, async (c) => {
  const id = parseInt(c.req.param('id'), 10);
  const b = await body(c);
  const res = await c.env.DB.prepare('UPDATE contact_messages SET is_read=? WHERE id=?').bind(bool(b.is_read), id).run();
  if (!res.meta.changes) return c.json({ error: 'Message not found.' }, 404);
  return c.json({ ok: true, is_read: bool(b.is_read) });
});
app.delete('/api/admin/messages/:id', requireAdmin, async (c) => {
  const id = parseInt(c.req.param('id'), 10);
  const res = await c.env.DB.prepare('DELETE FROM contact_messages WHERE id=?').bind(id).run();
  if (!res.meta.changes) return c.json({ error: 'Message not found.' }, 404);
  await log(c.env.DB, c.get('user')!.id, 'messages.delete', 'contact_messages', id);
  return c.json({ ok: true });
});

/* admin: users (read-only list) */
app.get('/api/admin/users', requireAdmin, async (c) => {
  const { page, limit, offset } = paging(c, 10, 50);
  const search = (c.req.query('search') || '').trim();
  const w = search ? 'WHERE name LIKE ? OR email LIKE ?' : '';
  const binds = search ? [`%${search}%`, `%${search}%`] : [];
  const total: any = await c.env.DB.prepare(`SELECT COUNT(*) AS n FROM users ${w}`).bind(...binds).first();
  const rows = await c.env.DB.prepare(`SELECT id,name,email,role,is_active,created_at FROM users ${w} ORDER BY id LIMIT ? OFFSET ?`).bind(...binds, limit, offset).all();
  return c.json(paged(rows.results, total.n, page, limit));
});

/* admin: profile / site settings */
const PROFILE_FIELDS = ['display_name', 'headline', 'tagline', 'about', 'location', 'email', 'phone', 'availability', 'demo_notice'] as const;
const PROFILE_URLS = ['avatar_url', 'hero_image_url', 'resume_url', 'github_url', 'linkedin_url', 'twitter_url', 'dribbble_url'] as const;
app.get('/api/admin/settings', requireAdmin, async (c) => {
  const row = await c.env.DB.prepare('SELECT * FROM profile WHERE id=1').first();
  return c.json(row);
});
app.put('/api/admin/settings', requireAdmin, async (c) => {
  const b = await body(c);
  const existing: any = await c.env.DB.prepare('SELECT * FROM profile WHERE id=1').first();
  if (!existing) return c.json({ error: 'Profile not initialised. Run the seed first.' }, 500);
  const values: Record<string, any> = {};
  for (const f of PROFILE_FIELDS) {
    const v = typeof b[f] === 'string' ? b[f].trim() : existing[f];
    if ((f === 'display_name' || f === 'headline') && !str(v, 2, 140)) return c.json({ error: `${f} is required.` }, 400);
    if (typeof v === 'string' && v.length > 4000) return c.json({ error: `${f} is too long.` }, 400);
    values[f] = v;
  }
  if (values.email && !emailOk(values.email)) return c.json({ error: 'Profile email must be valid.' }, 400);
  for (const f of PROFILE_URLS) {
    const v = b[f] === undefined ? existing[f] : b[f];
    if (!urlOk(v)) return c.json({ error: `${f} must be a valid http(s) URL or empty.` }, 400);
    values[f] = v ? String(v).trim() : null;
  }
  const cols = Object.keys(values);
  await c.env.DB.prepare(`UPDATE profile SET ${cols.map((k) => `${k}=?`).join(',')}, updated_at=datetime('now') WHERE id=1`)
    .bind(...cols.map((k) => values[k])).run();
  await log(c.env.DB, c.get('user')!.id, 'settings.update', 'profile', 1);
  const row = await c.env.DB.prepare('SELECT * FROM profile WHERE id=1').first();
  return c.json(row);
});

app.notFound((c) => c.json({ error: 'Not found.' }, 404));
app.onError((err, c) => { console.error(err); return c.json({ error: 'Internal server error.' }, 500); });

export default app;
