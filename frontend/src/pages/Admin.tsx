import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase, FileText, FolderKanban, Gauge, Inbox as InboxIcon, LayoutDashboard, Menu, MessageSquareQuote,
  Pencil, Plus, Search, Settings, Sparkles, Trash2, Users, X,
} from 'lucide-react';
import { api, fmtDate, qs, type ContactMessage, type Paged, type Profile } from '../lib/api';
import { EmptyState, ErrorState, Pagination } from '../components/ui';
import { useApp } from '../context/AppContext';

type FieldType = 'text' | 'textarea' | 'number' | 'url' | 'bool' | 'select' | 'images';
interface Field { key: string; label: string; type: FieldType; options?: string[]; placeholder?: string; wide?: boolean }
interface EntityCfg { key: string; label: string; Icon: any; fields: Field[]; columns: { key: string; label: string }[]; titleKey: string }

const ENTITIES: EntityCfg[] = [
  {
    key: 'projects', label: 'Projects', Icon: FolderKanban, titleKey: 'title',
    columns: [{ key: 'title', label: 'Title' }, { key: 'category', label: 'Category' }, { key: 'year', label: 'Year' }, { key: 'is_published', label: 'Published' }, { key: 'featured', label: 'Featured' }],
    fields: [
      { key: 'title', label: 'Title *', type: 'text' }, { key: 'slug', label: 'Slug (auto if empty)', type: 'text' },
      { key: 'category', label: 'Category *', type: 'text', placeholder: 'Web App, UI/UX, Branding…' },
      { key: 'year', label: 'Year', type: 'number' }, { key: 'role', label: 'Your role', type: 'text' },
      { key: 'client_label', label: 'Client label', type: 'text', placeholder: 'Demo project (sample)' },
      { key: 'summary', label: 'Summary', type: 'textarea', wide: true }, { key: 'description', label: 'Description (blank line = new paragraph)', type: 'textarea', wide: true },
      { key: 'tech_stack', label: 'Tech stack (comma separated)', type: 'text', wide: true },
      { key: 'cover_url', label: 'Cover image URL', type: 'url', wide: true },
      { key: 'images', label: 'Gallery image URLs (one per line)', type: 'images', wide: true },
      { key: 'live_url', label: 'Live URL (optional)', type: 'url' }, { key: 'github_url', label: 'GitHub URL (optional)', type: 'url' },
      { key: 'sort_order', label: 'Sort order', type: 'number' },
      { key: 'featured', label: 'Featured on home', type: 'bool' }, { key: 'is_published', label: 'Published', type: 'bool' },
    ],
  },
  {
    key: 'blog', label: 'Blog posts', Icon: FileText, titleKey: 'title',
    columns: [{ key: 'title', label: 'Title' }, { key: 'tags', label: 'Tags' }, { key: 'views', label: 'Views' }, { key: 'is_published', label: 'Published' }],
    fields: [
      { key: 'title', label: 'Title *', type: 'text', wide: true }, { key: 'slug', label: 'Slug (auto if empty)', type: 'text' },
      { key: 'author_name', label: 'Author', type: 'text' }, { key: 'tags', label: 'Tags (comma separated)', type: 'text' },
      { key: 'reading_minutes', label: 'Reading minutes', type: 'number' },
      { key: 'excerpt', label: 'Excerpt', type: 'textarea', wide: true },
      { key: 'content', label: 'Content (## heading, blank line = paragraph)', type: 'textarea', wide: true },
      { key: 'cover_url', label: 'Cover image URL', type: 'url', wide: true },
      { key: 'is_published', label: 'Published', type: 'bool' },
    ],
  },
  {
    key: 'testimonials', label: 'Testimonials', Icon: MessageSquareQuote, titleKey: 'author_name',
    columns: [{ key: 'author_name', label: 'Author' }, { key: 'company', label: 'Company' }, { key: 'rating', label: 'Rating' }, { key: 'is_visible', label: 'Visible' }],
    fields: [
      { key: 'author_name', label: 'Author name *', type: 'text' }, { key: 'author_role', label: 'Role', type: 'text' },
      { key: 'company', label: 'Company', type: 'text' }, { key: 'rating', label: 'Rating (1-5)', type: 'number' },
      { key: 'quote', label: 'Quote *', type: 'textarea', wide: true },
      { key: 'avatar_url', label: 'Avatar URL', type: 'url', wide: true },
      { key: 'sort_order', label: 'Sort order', type: 'number' }, { key: 'is_visible', label: 'Visible', type: 'bool' },
    ],
  },
  {
    key: 'skills', label: 'Skills', Icon: Sparkles, titleKey: 'name',
    columns: [{ key: 'name', label: 'Skill' }, { key: 'category', label: 'Category' }, { key: 'level', label: 'Level' }, { key: 'is_visible', label: 'Visible' }],
    fields: [
      { key: 'name', label: 'Skill name *', type: 'text' }, { key: 'category', label: 'Category *', type: 'text', placeholder: 'Frontend, Backend, Design, Tools' },
      { key: 'level', label: 'Level', type: 'select', options: ['Core', 'Working knowledge', 'Exploring'] },
      { key: 'sort_order', label: 'Sort order', type: 'number' }, { key: 'is_visible', label: 'Visible', type: 'bool' },
    ],
  },
  {
    key: 'services', label: 'Services', Icon: Gauge, titleKey: 'title',
    columns: [{ key: 'title', label: 'Service' }, { key: 'price_label', label: 'Price label' }, { key: 'is_visible', label: 'Visible' }],
    fields: [
      { key: 'title', label: 'Title *', type: 'text', wide: true },
      { key: 'icon', label: 'Icon', type: 'select', options: ['Code2', 'PenTool', 'Rocket', 'ShoppingBag', 'Briefcase', 'Gauge', 'Sparkles'] },
      { key: 'price_label', label: 'Price label', type: 'text' },
      { key: 'description', label: 'Description', type: 'textarea', wide: true },
      { key: 'deliverables', label: 'Deliverables (comma separated)', type: 'text', wide: true },
      { key: 'sort_order', label: 'Sort order', type: 'number' }, { key: 'is_visible', label: 'Visible', type: 'bool' },
    ],
  },
  {
    key: 'experience', label: 'Experience', Icon: Briefcase, titleKey: 'role',
    columns: [{ key: 'role', label: 'Role' }, { key: 'company', label: 'Company' }, { key: 'period_label', label: 'Period' }, { key: 'is_visible', label: 'Visible' }],
    fields: [
      { key: 'role', label: 'Role *', type: 'text' }, { key: 'company', label: 'Company', type: 'text' },
      { key: 'location', label: 'Location', type: 'text' }, { key: 'period_label', label: 'Period', type: 'text', placeholder: '2023 — Present' },
      { key: 'description', label: 'Description', type: 'textarea', wide: true },
      { key: 'sort_order', label: 'Sort order', type: 'number' }, { key: 'is_visible', label: 'Visible', type: 'bool' },
    ],
  },
];

const cell = (v: any) => v === 1 || v === true ? 'Yes' : v === 0 || v === false ? 'No' : (v ?? '—');

function EntityManager({ cfg }: { cfg: EntityCfg }) {
  const { toast } = useApp();
  const [data, setData] = useState<Paged<any> | null>(null);
  const [err, setErr] = useState('');
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<any | null>(null); // null=closed, {}=new
  const [form, setForm] = useState<Record<string, any>>({});
  const [busy, setBusy] = useState(false);
  useEffect(() => { const t = setTimeout(() => { setDebounced(search); setPage(1); }, 350); return () => clearTimeout(t); }, [search]);
  const load = useCallback(() => {
    setErr('');
    api<Paged<any>>(`/api/admin/${cfg.key}${qs({ search: debounced, page, limit: 10 })}`).then(setData).catch((e) => setErr(e.message));
  }, [cfg.key, debounced, page]);
  useEffect(load, [load]);

  const openNew = () => {
    const f: Record<string, any> = {};
    cfg.fields.forEach((fld) => { f[fld.key] = fld.type === 'bool' ? true : fld.type === 'select' ? fld.options![0] : fld.type === 'number' ? 0 : ''; });
    if (cfg.key === 'blog') f.reading_minutes = 3;
    if (cfg.key === 'testimonials') f.rating = 5;
    setForm(f); setEditing({});
  };
  const openEdit = (row: any) => {
    const f: Record<string, any> = { ...row };
    cfg.fields.forEach((fld) => {
      if (fld.type === 'bool') f[fld.key] = !!row[fld.key];
      if (fld.type === 'images') f[fld.key] = (row.images || []).map((i: any) => i.url).join('\n');
      if (f[fld.key] === null || f[fld.key] === undefined) f[fld.key] = '';
    });
    setForm(f); setEditing(row);
  };
  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true);
    const payload: Record<string, any> = { ...form };
    cfg.fields.forEach((fld) => {
      if (fld.type === 'images') payload[fld.key] = String(form[fld.key] || '').split('\n').map((s) => s.trim()).filter(Boolean);
      if (fld.type === 'number') payload[fld.key] = form[fld.key] === '' ? '' : Number(form[fld.key]);
    });
    try {
      if (editing?.id) { await api(`/api/admin/${cfg.key}/${editing.id}`, { method: 'PUT', body: JSON.stringify(payload) }); toast(`${cfg.label.slice(0, -1)} updated.`); }
      else { await api(`/api/admin/${cfg.key}`, { method: 'POST', body: JSON.stringify(payload) }); toast(`${cfg.label.slice(0, -1)} created.`); }
      setEditing(null); load();
    } catch (err2: any) { toast(err2.message, 'error'); } finally { setBusy(false); }
  };
  const remove = async (row: any) => {
    if (!window.confirm(`Delete “${row[cfg.titleKey]}”? This cannot be undone.`)) return;
    try { await api(`/api/admin/${cfg.key}/${row.id}`, { method: 'DELETE' }); toast('Deleted.'); load(); }
    catch (e: any) { toast(e.message, 'error'); }
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-bold">{cfg.label}</h2>
        <div className="flex flex-wrap gap-2">
          <label className="relative block">
            <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-mist" />
            <input className="input !w-56 !py-2.5 !pl-10" placeholder={`Search ${cfg.label.toLowerCase()}…`} value={search} onChange={(e) => setSearch(e.target.value)} aria-label={`Search ${cfg.label}`} />
          </label>
          <button className="btn-primary !py-2.5" onClick={openNew}><Plus size={16} /> Add new</button>
        </div>
      </div>
      {err ? <ErrorState msg={err} retry={load} />
        : !data ? <div className="skeleton h-64 rounded-3xl" />
        : data.data.length === 0 ? <EmptyState msg={`No ${cfg.label.toLowerCase()} found.`} />
        : (
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[640px]">
              <thead className="border-b border-line bg-white/[0.03]"><tr>
                {cfg.columns.map((c) => <th key={c.key} className="th">{c.label}</th>)}<th className="th text-right">Actions</th>
              </tr></thead>
              <tbody>
                {data.data.map((row) => (
                  <tr key={row.id} className="border-b border-line/60 transition hover:bg-white/[0.03]">
                    {cfg.columns.map((c, i) => <td key={c.key} className={`td ${i === 0 ? 'font-semibold' : 'text-mist'}`}>{String(cell(row[c.key])).slice(0, 60)}</td>)}
                    <td className="td"><div className="flex justify-end gap-2">
                      <button className="btn-ghost !px-3 !py-1.5" onClick={() => openEdit(row)} aria-label="Edit"><Pencil size={14} /></button>
                      <button className="btn-ghost !px-3 !py-1.5 hover:!border-red-400 hover:text-red-300" onClick={() => remove(row)} aria-label="Delete"><Trash2 size={14} /></button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      {data && <Pagination page={data.page} pages={data.pages} onPage={setPage} />}

      {editing && (
        <div className="fixed inset-0 z-[90] flex items-start justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm" role="dialog" aria-modal="true">
          <form onSubmit={save} className="card rise my-8 w-full max-w-2xl p-6 sm:p-8">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="font-display text-xl font-bold">{editing.id ? 'Edit' : 'Add'} {cfg.label.slice(0, -1).toLowerCase()}</h3>
              <button type="button" onClick={() => setEditing(null)} aria-label="Close" className="btn-ghost !px-2.5 !py-2"><X size={16} /></button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {cfg.fields.map((fld) => (
                <div key={fld.key} className={fld.wide ? 'sm:col-span-2' : ''}>
                  {fld.type === 'bool' ? (
                    <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-line bg-panel px-4 py-3 text-sm font-semibold">
                      <input type="checkbox" checked={!!form[fld.key]} onChange={(e) => setForm({ ...form, [fld.key]: e.target.checked })} className="h-4 w-4 accent-violet-500" /> {fld.label}
                    </label>
                  ) : (
                    <>
                      <label className="label" htmlFor={`f-${fld.key}`}>{fld.label}</label>
                      {fld.type === 'textarea' || fld.type === 'images'
                        ? <textarea id={`f-${fld.key}`} className={`input resize-y ${fld.key === 'content' || fld.key === 'description' ? 'min-h-40' : 'min-h-24'}`} value={form[fld.key] ?? ''} placeholder={fld.placeholder} onChange={(e) => setForm({ ...form, [fld.key]: e.target.value })} />
                        : fld.type === 'select'
                        ? <select id={`f-${fld.key}`} className="input" value={form[fld.key]} onChange={(e) => setForm({ ...form, [fld.key]: e.target.value })}>{fld.options!.map((o) => <option key={o} className="bg-panel">{o}</option>)}</select>
                        : <input id={`f-${fld.key}`} type={fld.type === 'number' ? 'number' : fld.type === 'url' ? 'url' : 'text'} className="input" value={form[fld.key] ?? ''} placeholder={fld.placeholder} onChange={(e) => setForm({ ...form, [fld.key]: e.target.value })} />}
                    </>
                  )}
                </div>
              ))}
            </div>
            <div className="mt-7 flex justify-end gap-2">
              <button type="button" className="btn-ghost" onClick={() => setEditing(null)}>Cancel</button>
              <button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : editing.id ? 'Save changes' : 'Create'}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function Overview() {
  const [data, setData] = useState<any>(null);
  const [err, setErr] = useState('');
  const load = () => { setErr(''); api('/api/admin/stats').then(setData).catch((e) => setErr(e.message)); };
  useEffect(load, []);
  if (err) return <ErrorState msg={err} retry={load} />;
  if (!data) return <div className="skeleton h-72 rounded-3xl" />;
  const s = data.stats;
  const cards = [
    ['Projects', `${s.published_projects}/${s.projects} published`], ['Blog posts', `${s.posts} · ${s.blog_views} views`],
    ['Messages', `${s.messages} total · ${s.unread_messages} unread`], ['Testimonials', s.testimonials],
    ['Skills / Services', `${s.skills} / ${s.services}`], ['Users / Favourites', `${s.users} / ${s.favorites}`],
  ];
  return (
    <div>
      <h2 className="mb-2 font-display text-2xl font-bold">Overview</h2>
      <p className="badge mb-6 bg-amber-400/10 text-amber-300">Demo content — replace sample projects, testimonials and timeline with real data before launch.</p>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(([label, value]) => (
          <div key={label as string} className="card p-6"><p className="text-xs font-bold uppercase tracking-wider text-mist">{label}</p><p className="mt-2 font-display text-2xl font-bold grad-text">{value}</p></div>
        ))}
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h3 className="font-display text-lg font-bold">Latest messages</h3>
          {data.recent_messages.length === 0 ? <p className="mt-3 text-sm text-mist">No messages yet.</p> : (
            <ul className="mt-4 space-y-3">{data.recent_messages.map((m: ContactMessage) => (
              <li key={m.id} className="rounded-xl bg-white/[0.04] px-4 py-3 text-sm">
                <span className="font-semibold">{m.name}</span> <span className="text-mist">· {m.subject}</span>
                {!m.is_read && <span className="badge ml-2 bg-amber-400/15 text-amber-300">Unread</span>}
                <p className="mt-1 line-clamp-1 text-mist">{m.message}</p>
              </li>))}</ul>
          )}
        </div>
        <div className="card p-6">
          <h3 className="font-display text-lg font-bold">Recent activity</h3>
          {data.activity.length === 0 ? <p className="mt-3 text-sm text-mist">No activity logged yet.</p> : (
            <ul className="mt-4 space-y-2.5 text-sm">{data.activity.map((a: any) => (
              <li key={a.id} className="flex justify-between gap-3"><span><span className="font-semibold text-cyan-neon">{a.action}</span> <span className="text-mist">{a.entity} #{a.entity_id ?? ''} {a.user_name ? `by ${a.user_name}` : ''}</span></span><span className="shrink-0 text-xs text-mist">{fmtDate(a.created_at)}</span></li>
            ))}</ul>
          )}
        </div>
      </div>
    </div>
  );
}

function Inbox() {
  const { toast } = useApp();
  const [data, setData] = useState<Paged<ContactMessage> | null>(null);
  const [err, setErr] = useState('');
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [page, setPage] = useState(1);
  useEffect(() => { const t = setTimeout(() => { setDebounced(search); setPage(1); }, 350); return () => clearTimeout(t); }, [search]);
  const load = useCallback(() => {
    setErr('');
    api<Paged<ContactMessage>>(`/api/admin/messages${qs({ search: debounced, status, page, limit: 10 })}`).then(setData).catch((e) => setErr(e.message));
  }, [debounced, status, page]);
  useEffect(load, [load]);
  const toggleRead = async (m: ContactMessage) => {
    try { await api(`/api/admin/messages/${m.id}`, { method: 'PATCH', body: JSON.stringify({ is_read: !m.is_read }) }); load(); }
    catch (e: any) { toast(e.message, 'error'); }
  };
  const remove = async (m: ContactMessage) => {
    if (!window.confirm(`Delete message from ${m.name}?`)) return;
    try { await api(`/api/admin/messages/${m.id}`, { method: 'DELETE' }); toast('Message deleted.'); load(); }
    catch (e: any) { toast(e.message, 'error'); }
  };
  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-bold">Contact inbox</h2>
        <div className="flex flex-wrap gap-2">
          {['', 'unread', 'read'].map((s) => (
            <button key={s || 'all'} onClick={() => { setStatus(s); setPage(1); }}
              className={`rounded-full px-4 py-2 text-sm font-bold capitalize transition ${status === s ? 'grad-bg text-white' : 'border border-line bg-white/5 text-mist hover:text-white'}`}>{s || 'All'}</button>
          ))}
          <label className="relative block"><Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-mist" />
            <input className="input !w-52 !py-2.5 !pl-10" placeholder="Search messages…" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search messages" /></label>
        </div>
      </div>
      {err ? <ErrorState msg={err} retry={load} />
        : !data ? <div className="skeleton h-64 rounded-3xl" />
        : data.data.length === 0 ? <EmptyState msg="No messages here. Send one from the contact page to test the inbox." />
        : <div className="grid gap-4">{data.data.map((m) => (
            <article key={m.id} className={`card p-5 ${m.is_read ? 'opacity-75' : 'border-violet-neon/50'}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-display font-bold">{m.subject} {!m.is_read && <span className="badge ml-1 bg-amber-400/15 text-amber-300">Unread</span>}</h3>
                  <p className="mt-0.5 break-all text-sm text-mist">{m.name} · {m.email} · {fmtDate(m.created_at)}{m.budget ? ` · Budget: ${m.budget}` : ''}</p>
                </div>
                <div className="flex gap-2">
                  <button className="btn-ghost !px-3.5 !py-1.5 !text-xs" onClick={() => toggleRead(m)}>{m.is_read ? 'Mark unread' : 'Mark read'}</button>
                  <a className="btn-ghost !px-3.5 !py-1.5 !text-xs" href={`mailto:${m.email}`}>Reply</a>
                  <button className="btn-ghost !px-3 !py-1.5 hover:!border-red-400 hover:text-red-300" onClick={() => remove(m)} aria-label="Delete message"><Trash2 size={14} /></button>
                </div>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-mist">{m.message}</p>
            </article>
          ))}</div>}
      {data && <Pagination page={data.page} pages={data.pages} onPage={setPage} />}
    </div>
  );
}

function UsersList() {
  const [data, setData] = useState<Paged<any> | null>(null);
  const [err, setErr] = useState('');
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [page, setPage] = useState(1);
  useEffect(() => { const t = setTimeout(() => { setDebounced(search); setPage(1); }, 350); return () => clearTimeout(t); }, [search]);
  const load = useCallback(() => { setErr(''); api<Paged<any>>(`/api/admin/users${qs({ search: debounced, page, limit: 10 })}`).then(setData).catch((e) => setErr(e.message)); }, [debounced, page]);
  useEffect(load, [load]);
  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-bold">Users</h2>
        <label className="relative block"><Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-mist" />
          <input className="input !w-56 !py-2.5 !pl-10" placeholder="Search users…" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search users" /></label>
      </div>
      {err ? <ErrorState msg={err} retry={load} /> : !data ? <div className="skeleton h-56 rounded-3xl" /> : (
        <div className="card overflow-x-auto"><table className="w-full min-w-[560px]">
          <thead className="border-b border-line bg-white/[0.03]"><tr><th className="th">Name</th><th className="th">Email</th><th className="th">Role</th><th className="th">Joined</th></tr></thead>
          <tbody>{data.data.map((u) => (
            <tr key={u.id} className="border-b border-line/60"><td className="td font-semibold">{u.name}</td><td className="td text-mist">{u.email}</td>
              <td className="td"><span className={`badge ${u.role === 'admin' ? 'bg-violet-neon/20 text-violet-300' : 'bg-white/5 text-mist'}`}>{u.role}</span></td>
              <td className="td text-mist">{fmtDate(u.created_at)}</td></tr>
          ))}</tbody></table></div>
      )}
      {data && <Pagination page={data.page} pages={data.pages} onPage={setPage} />}
    </div>
  );
}

const SETTING_FIELDS: { key: keyof Profile; label: string; type: 'text' | 'textarea' | 'url'; wide?: boolean }[] = [
  { key: 'display_name', label: 'Display name *', type: 'text' }, { key: 'headline', label: 'Headline *', type: 'text' },
  { key: 'tagline', label: 'Tagline', type: 'textarea', wide: true }, { key: 'about', label: 'About (blank line = paragraph)', type: 'textarea', wide: true },
  { key: 'location', label: 'Location', type: 'text' }, { key: 'availability', label: 'Availability badge', type: 'text' },
  { key: 'email', label: 'Contact email', type: 'text' }, { key: 'phone', label: 'Phone', type: 'text' },
  { key: 'avatar_url', label: 'Avatar URL', type: 'url' }, { key: 'hero_image_url', label: 'Hero image URL', type: 'url' },
  { key: 'resume_url', label: 'Résumé URL (optional)', type: 'url' }, { key: 'github_url', label: 'GitHub URL (optional)', type: 'url' },
  { key: 'linkedin_url', label: 'LinkedIn URL (optional)', type: 'url' }, { key: 'twitter_url', label: 'Twitter / X URL (optional)', type: 'url' },
  { key: 'dribbble_url', label: 'Dribbble URL (optional)', type: 'url' },
  { key: 'demo_notice', label: 'Footer demo notice', type: 'textarea', wide: true },
];

function SiteSettings() {
  const { toast, refreshProfile } = useApp();
  const [form, setForm] = useState<Record<string, any> | null>(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const load = () => { setErr(''); api<Profile>('/api/admin/settings').then((p) => setForm({ ...p })).catch((e) => setErr(e.message)); };
  useEffect(load, []);
  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true);
    try {
      const updated = await api<Profile>('/api/admin/settings', { method: 'PUT', body: JSON.stringify(form) });
      setForm({ ...updated }); await refreshProfile();
      toast('Site settings saved — the public site now shows the update.');
    } catch (e2: any) { toast(e2.message, 'error'); } finally { setBusy(false); }
  };
  if (err) return <ErrorState msg={err} retry={load} />;
  if (!form) return <div className="skeleton h-96 rounded-3xl" />;
  return (
    <div>
      <h2 className="mb-2 font-display text-2xl font-bold">Site settings / profile</h2>
      <p className="mb-6 max-w-2xl text-sm text-mist">Everything here is reflected on the public site immediately — hero, about, footer and contact details. Replace the demo persona with real details here.</p>
      <form onSubmit={save} className="card grid gap-4 p-6 sm:grid-cols-2 sm:p-8">
        {SETTING_FIELDS.map((f) => (
          <div key={f.key} className={f.wide ? 'sm:col-span-2' : ''}>
            <label className="label" htmlFor={`s-${f.key}`}>{f.label}</label>
            {f.type === 'textarea'
              ? <textarea id={`s-${f.key}`} className={`input resize-y ${f.key === 'about' ? 'min-h-36' : 'min-h-20'}`} value={form[f.key] ?? ''} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} />
              : <input id={`s-${f.key}`} type={f.type === 'url' ? 'url' : 'text'} className="input" value={form[f.key] ?? ''} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} />}
          </div>
        ))}
        <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
          <button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save settings'}</button>
          <Link to="/" className="btn-ghost">View public site</Link>
        </div>
      </form>
    </div>
  );
}

const TABS = [
  { key: 'overview', label: 'Overview', Icon: LayoutDashboard },
  ...ENTITIES.map((e) => ({ key: e.key, label: e.label, Icon: e.Icon })),
  { key: "inbox", label: "Inbox", Icon: InboxIcon },
  { key: 'users', label: 'Users', Icon: Users },
  { key: 'settings', label: 'Site settings', Icon: Settings },
];

export default function Admin() {
  const [tab, setTab] = useState('overview');
  const [sideOpen, setSideOpen] = useState(false);
  const cfg = ENTITIES.find((e) => e.key === tab);
  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[240px_1fr] lg:py-14">
      <div className="lg:hidden">
        <button className="btn-ghost w-full justify-between" onClick={() => setSideOpen(!sideOpen)}>
          <span className="flex items-center gap-2"><Menu size={16} /> {TABS.find((t) => t.key === tab)?.label}</span><span className="text-mist">Menu</span>
        </button>
      </div>
      <aside className={`${sideOpen ? 'block' : 'hidden'} lg:block`}>
        <div className="card sticky top-24 p-3">
          <p className="px-3 pb-2 pt-2 text-xs font-bold uppercase tracking-[0.2em] text-mist">Admin panel</p>
          <nav className="grid gap-1" aria-label="Admin">
            {TABS.map(({ key, label, Icon }) => (
              <button key={key} onClick={() => { setTab(key); setSideOpen(false); }}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition ${tab === key ? 'grad-bg text-white' : 'text-mist hover:bg-white/5 hover:text-white'}`}>
                <Icon size={17} /> {label}
              </button>
            ))}
          </nav>
          <p className="mt-3 rounded-xl bg-amber-400/10 px-3.5 py-3 text-xs leading-relaxed text-amber-200">All seeded content is fictional demo data. Replace it here before launch.</p>
        </div>
      </aside>
      <section className="min-w-0">
        {tab === 'overview' && <Overview />}
        {cfg && <EntityManager key={cfg.key} cfg={cfg} />}
        {tab === 'inbox' && <Inbox />}
        {tab === 'users' && <UsersList />}
        {tab === 'settings' && <SiteSettings />}
      </section>
    </div>
  );
}
