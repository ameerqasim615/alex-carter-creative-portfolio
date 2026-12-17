/* Automated API tests. Usage: node scripts/test-api.mjs [baseUrl] */
const BASE = process.argv[2] || 'http://127.0.0.1:8787';
let pass = 0, fail = 0;
const results = [];
function check(name, cond, extra = '') {
  if (cond) { pass++; results.push(`PASS ${name}`); }
  else { fail++; results.push(`FAIL ${name} ${extra}`); }
}
async function req(path, { method = 'GET', token, body } = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

const health = await req('/api/health');
check('health 200 + ok', health.status === 200 && health.data.ok === true);

const site = await req('/api/site');
check('site profile/skills/services/testimonials/experience/featured', site.status === 200 && !!site.data.profile
  && site.data.skills.length >= 10 && site.data.services.length >= 5 && site.data.testimonials.length >= 4
  && site.data.experience.length >= 4 && site.data.featured.length >= 3, JSON.stringify(site.data.stats));

const projects = await req('/api/projects?limit=50');
check('projects list >=8', projects.status === 200 && projects.data.total >= 8, `total=${projects.data.total}`);
const cat = projects.data.categories?.[0]?.category;
const filtered = await req(`/api/projects?category=${encodeURIComponent(cat)}&limit=50`);
check('projects category filter', filtered.status === 200 && filtered.data.data.every((p) => p.category === cat) && filtered.data.total >= 1);
const searched = await req('/api/projects?search=React&limit=50');
check('projects search', searched.status === 200 && searched.data.total >= 1);
const noMatch = await req('/api/projects?search=zzz-no-such-project-zzz');
check('projects search empty', noMatch.status === 200 && noMatch.data.total === 0);
const slug = projects.data.data[0].slug;
const detail = await req(`/api/projects/${slug}`);
check('project detail + gallery + related', detail.status === 200 && detail.data.slug === slug && detail.data.images.length >= 1 && Array.isArray(detail.data.related));
check('project detail 404', (await req('/api/projects/no-such-slug-xyz')).status === 404);

const blog = await req('/api/blog?limit=50');
check('blog list >=4', blog.status === 200 && blog.data.total >= 4, `total=${blog.data.total}`);
const post = await req(`/api/blog/${blog.data.data[0].slug}`);
check('blog detail + content + views', post.status === 200 && post.data.content.length > 100 && post.data.views >= 1);
check('blog 404', (await req('/api/blog/no-such-post-xyz')).status === 404);

const contact = await req('/api/contact', { method: 'POST', body: { name: 'Test Visitor', email: 'visitor@example.com', subject: 'Project enquiry', budget: '$1k', message: 'Automated test message from test-api.mjs' } });
check('contact create 201', contact.status === 201 && contact.data.ok === true);
check('contact validation 400', (await req('/api/contact', { method: 'POST', body: { name: 'X', email: 'bad', message: 'hi' } })).status === 400);

const email = `test-${Date.now()}@example.com`;
const reg = await req('/api/auth/register', { method: 'POST', body: { name: 'Test User', email, password: 'TestPass@123' } });
check('register 201 + token + user role', reg.status === 201 && !!reg.data.token && reg.data.user.role === 'user');
check('register duplicate 409', (await req('/api/auth/register', { method: 'POST', body: { name: 'Test User', email, password: 'TestPass@123' } })).status === 409);
const login = await req('/api/auth/login', { method: 'POST', body: { email, password: 'TestPass@123' } });
check('login 200', login.status === 200 && !!login.data.token);
check('login wrong password 401', (await req('/api/auth/login', { method: 'POST', body: { email, password: 'wrong-password' } })).status === 401);
const userToken = login.data.token;

const pid = projects.data.data[0].id;
const fav1 = await req(`/api/favorites/${pid}`, { method: 'POST', token: userToken });
check('favorite toggle on', fav1.status === 200 && fav1.data.is_favorite === true);
const favs = await req('/api/me/favorites', { token: userToken });
check('my favorites contains project', favs.status === 200 && favs.data.data.some((p) => p.id === pid));
const fav2 = await req(`/api/favorites/${pid}`, { method: 'POST', token: userToken });
check('favorite toggle off', fav2.status === 200 && fav2.data.is_favorite === false);
const myMsg = await req('/api/contact', { method: 'POST', token: userToken, body: { name: 'Test User', email, subject: 'Hello', message: 'Message from logged-in test user' } });
const myMsgs = await req('/api/me/messages', { token: userToken });
check('my messages', myMsg.status === 201 && myMsgs.data.data.length >= 1);

check('protected 401 (no token)', (await req('/api/me/favorites')).status === 401);
check('admin 401 (no token)', (await req('/api/admin/stats')).status === 401);
check('non-admin 403', (await req('/api/admin/stats', { token: userToken })).status === 403);
check('non-admin CRUD 403', (await req('/api/admin/projects', { method: 'POST', token: userToken, body: { title: 'Nope Project', category: 'Web App' } })).status === 403);

const admin = await req('/api/auth/login', { method: 'POST', body: { email: 'admin@alexcarter.demo', password: 'Admin@123' } });
check('demo admin login', admin.status === 200 && admin.data.user.role === 'admin');
const at = admin.data.token;
const stats = await req('/api/admin/stats', { token: at });
check('admin stats', stats.status === 200 && stats.data.stats.projects >= 8 && stats.data.stats.unread_messages >= 1);

const newProject = await req('/api/admin/projects', { method: 'POST', token: at, body: { title: 'Automated Test Project', category: 'Web App', summary: 'Created by tests', description: 'Test description', tech_stack: 'React,Test', year: 2026, featured: false, is_published: true, images: ['https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80'] } });
check('admin create project 201 + slug + image', newProject.status === 201 && newProject.data.slug === 'automated-test-project' && newProject.data.images.length === 1);
const updProject = await req(`/api/admin/projects/${newProject.data.id}`, { method: 'PUT', token: at, body: { ...newProject.data, title: 'Automated Test Project Updated', images: [] } });
check('admin update project', updProject.status === 200 && updProject.data.title.endsWith('Updated'));
const pubCheck = await req('/api/projects/automated-test-project');
check('created project public by slug', pubCheck.status === 200);
check('admin delete project', (await req(`/api/admin/projects/${newProject.data.id}`, { method: 'DELETE', token: at })).status === 200);

const newPost = await req('/api/admin/blog', { method: 'POST', token: at, body: { title: 'Automated Test Post', excerpt: 'Test excerpt', content: '## Hello\n\nTest content body.', tags: 'Test', reading_minutes: 2, is_published: true } });
check('admin create blog 201', newPost.status === 201 && newPost.data.slug === 'automated-test-post');
check('admin update blog', (await req(`/api/admin/blog/${newPost.data.id}`, { method: 'PUT', token: at, body: { ...newPost.data, excerpt: 'Updated excerpt' } })).data.excerpt === 'Updated excerpt');
check('admin delete blog', (await req(`/api/admin/blog/${newPost.data.id}`, { method: 'DELETE', token: at })).status === 200);

const newTesti = await req('/api/admin/testimonials', { method: 'POST', token: at, body: { author_name: 'Test Person (demo)', author_role: 'Tester', company: 'Test Co', quote: 'A wonderful automated test testimonial.', rating: 5, is_visible: true } });
check('admin create testimonial 201', newTesti.status === 201);
check('admin delete testimonial', (await req(`/api/admin/testimonials/${newTesti.data.id}`, { method: 'DELETE', token: at })).status === 200);
for (const [entity, payload] of [
  ['skills', { name: 'Test Skill', category: 'Tools', level: 'Exploring', is_visible: true }],
  ['services', { title: 'Test Service', description: 'Desc', icon: 'Sparkles', deliverables: 'A,B', is_visible: true }],
  ['experience', { role: 'Test Role (demo)', company: 'Test Co', period_label: '2026', description: 'Desc', is_visible: true }],
]) {
  const created = await req(`/api/admin/${entity}`, { method: 'POST', token: at, body: payload });
  check(`admin CRUD ${entity} create`, created.status === 201);
  check(`admin CRUD ${entity} delete`, (await req(`/api/admin/${entity}/${created.data.id}`, { method: 'DELETE', token: at })).status === 200);
}
check('admin validation 400', (await req('/api/admin/projects', { method: 'POST', token: at, body: { title: 'X' } })).status === 400);

const inbox = await req('/api/admin/messages?status=unread&limit=50', { token: at });
check('admin inbox unread filter', inbox.status === 200 && inbox.data.data.every((m) => m.is_read === 0) && inbox.data.total >= 1);
const target = inbox.data.data.find((m) => m.id === contact.data.id) || inbox.data.data[0];
const marked = await req(`/api/admin/messages/${target.id}`, { method: 'PATCH', token: at, body: { is_read: true } });
check('admin mark message read', marked.status === 200 && marked.data.is_read === 1);
check('admin delete message', (await req(`/api/admin/messages/${target.id}`, { method: 'DELETE', token: at })).status === 200);

const settings = await req('/api/admin/settings', { token: at });
check('admin get settings', settings.status === 200 && settings.data.display_name.length > 2);
const originalTagline = settings.data.tagline;
const updated = await req('/api/admin/settings', { method: 'PUT', token: at, body: { ...settings.data, tagline: 'Automated test tagline — reflected on public site.' } });
check('admin update settings', updated.status === 200 && updated.data.tagline.startsWith('Automated test tagline'));
const siteAfter = await req('/api/site');
check('settings reflected on public site', siteAfter.data.profile.tagline.startsWith('Automated test tagline'));
await req('/api/admin/settings', { method: 'PUT', token: at, body: { ...updated.data, tagline: originalTagline } });
check('settings restored', (await req('/api/site')).data.profile.tagline === originalTagline);

const adminList = await req('/api/admin/projects?search=Nebula', { token: at });
check('admin table search', adminList.status === 200 && adminList.data.total >= 1);
const users = await req('/api/admin/users', { token: at });
check('admin users list (no password hashes)', users.status === 200 && users.data.total >= 2 && !JSON.stringify(users.data).includes('password'));

console.log(results.join('\n'));
console.log(`\n${pass} passed, ${fail} failed (base: ${BASE})`);
process.exit(fail ? 1 : 0);
