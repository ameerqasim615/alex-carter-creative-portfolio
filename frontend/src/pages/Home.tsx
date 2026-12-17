import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, ArrowUpRight, Briefcase, CheckCircle2, Code2, Gauge, MapPin, PenTool, Quote,
  Rocket, Send, ShoppingBag, Sparkles,
} from 'lucide-react';
import { api, type SiteData } from '../lib/api';
import { EmptyState, ErrorState, ProjectCard, SectionHead, Skeletons, Stars } from '../components/ui';
import { useApp } from '../context/AppContext';

const ICONS: Record<string, any> = { Code2, PenTool, Rocket, ShoppingBag, Briefcase, Gauge, Sparkles };
const iconFor = (n: string) => ICONS[n] || Sparkles;

export function ContactForm({ compact = false }: { compact?: boolean }) {
  const { user, toast } = useApp();
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '', subject: 'Project enquiry', budget: '', message: '' });
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const set = (k: string) => (e: any) => setForm({ ...form, [k]: e.target.value });
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.name.trim().length < 2) return toast('Please enter your name.', 'error');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return toast('Please enter a valid email.', 'error');
    if (form.message.trim().length < 5) return toast('Message is too short.', 'error');
    setBusy(true);
    try {
      await api('/api/contact', { method: 'POST', body: JSON.stringify(form) });
      setSent(true);
      toast('Message sent — saved to the admin inbox.');
      setForm({ name: user?.name || '', email: user?.email || '', subject: 'Project enquiry', budget: '', message: '' });
    } catch (err: any) { toast(err.message, 'error'); } finally { setBusy(false); }
  };
  if (sent) return (
    <div className="card flex flex-col items-center gap-3 px-6 py-12 text-center">
      <CheckCircle2 size={44} className="text-emerald-400" />
      <h3 className="font-display text-2xl font-bold">Message received!</h3>
      <p className="max-w-sm text-sm text-mist">It is stored in the database and visible in the admin inbox{user ? ' and in your dashboard' : ''}. (Demo site — no real email is sent.)</p>
      <button className="btn-ghost mt-2" onClick={() => setSent(false)}>Send another</button>
    </div>
  );
  return (
    <form onSubmit={submit} className={`card grid gap-4 p-6 sm:p-8 ${compact ? '' : 'sm:grid-cols-2'}`} noValidate>
      <div><label className="label" htmlFor="cf-name">Your name *</label><input id="cf-name" className="input" value={form.name} onChange={set('name')} placeholder="Jane Smith" required /></div>
      <div><label className="label" htmlFor="cf-email">Email *</label><input id="cf-email" type="email" className="input" value={form.email} onChange={set('email')} placeholder="jane@example.com" required /></div>
      <div><label className="label" htmlFor="cf-subject">Subject</label>
        <select id="cf-subject" className="input" value={form.subject} onChange={set('subject')}>
          {['Project enquiry', 'Freelance work', 'Full-time role', 'Collaboration', 'Just saying hello'].map((s) => <option key={s} className="bg-panel">{s}</option>)}
        </select></div>
      <div><label className="label" htmlFor="cf-budget">Budget (optional)</label><input id="cf-budget" className="input" value={form.budget} onChange={set('budget')} placeholder="e.g. $2k – $5k" /></div>
      <div className={compact ? '' : 'sm:col-span-2'}><label className="label" htmlFor="cf-msg">Message *</label>
        <textarea id="cf-msg" className="input min-h-32 resize-y" value={form.message} onChange={set('message')} placeholder="Tell me about your project, timeline and goals…" required /></div>
      <div className={compact ? '' : 'sm:col-span-2'}><button className="btn-primary w-full sm:w-auto" disabled={busy}><Send size={16} /> {busy ? 'Sending…' : 'Send message'}</button></div>
    </form>
  );
}

export default function Home() {
  const [site, setSite] = useState<SiteData | null>(null);
  const [err, setErr] = useState('');
  const load = () => { setErr(''); api<SiteData>('/api/site').then(setSite).catch((e) => setErr(e.message)); };
  useEffect(load, []);
  const skillGroups = useMemo(() => {
    const g: Record<string, SiteData['skills']> = {};
    site?.skills.forEach((s) => { (g[s.category] ||= []).push(s); });
    return Object.entries(g);
  }, [site]);

  if (err) return <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6"><ErrorState msg={err} retry={load} /></div>;
  if (!site) return <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6"><div className="skeleton mb-8 h-96 rounded-[2rem]" /><Skeletons /></div>;
  const p = site.profile;

  return (
    <>
      {/* HERO */}
      <section className="grid-bg relative overflow-hidden">
        <div className="pointer-events-none absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-violet-neon/25 blur-[120px]" />
        <div className="pointer-events-none absolute right-0 top-40 h-80 w-80 rounded-full bg-cyan-neon/20 blur-[120px]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-20 pt-14 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:pb-28 lg:pt-24">
          <div className="rise">
            <span className="badge border border-emerald-400/40 bg-emerald-400/10 text-emerald-300"><span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" /> {p.availability}</span>
            <h1 className="mt-6 font-display text-5xl font-bold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
              Hi, I’m {p.display_name.split(' ')[0]}.<br />I build <span className="grad-text">bold digital</span><br />experiences.
            </h1>
            <p className="mt-5 font-display text-xl font-semibold text-violet-300">{p.headline}</p>
            <p className="mt-3 max-w-xl leading-relaxed text-mist">{p.tagline}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/projects" className="btn-primary">View my work <ArrowRight size={16} /></Link>
              <Link to="/contact" className="btn-ghost">Start a project <ArrowUpRight size={16} /></Link>
              {p.resume_url && <a href={p.resume_url} target="_blank" rel="noreferrer" className="btn-ghost">Download résumé</a>}
            </div>
            <dl className="mt-12 grid max-w-lg grid-cols-3 gap-6">
              {[[site.stats.projects, 'Sample projects'], [site.stats.skills, 'Skills listed'], [site.stats.posts, 'Blog posts']].map(([n, label]) => (
                <div key={label as string}><dt className="sr-only">{label}</dt><dd className="font-display text-3xl font-bold grad-text">{n}+</dd><dd className="mt-1 text-xs font-semibold uppercase tracking-wider text-mist">{label}</dd></div>
              ))}
            </dl>
          </div>
          <div className="rise relative mx-auto w-full max-w-md" style={{ animationDelay: '120ms' }}>
            <div className="grad-bg absolute -inset-2 rounded-[2.2rem] opacity-30 blur-2xl" />
            <img src={p.hero_image_url || p.avatar_url || ''} alt={`${p.display_name} workspace (demo image)`}
              className="glow relative aspect-[4/5] w-full rounded-[2rem] border border-line object-cover" />
            <div className="floaty card absolute -bottom-6 -left-3 flex items-center gap-3 px-5 py-4 shadow-2xl sm:-left-8">
              {p.avatar_url && <img src={p.avatar_url} alt="" className="h-11 w-11 rounded-full object-cover ring-2 ring-violet-neon" />}
              <div><p className="font-display font-bold leading-tight">{p.display_name}</p><p className="flex items-center gap-1 text-xs text-mist"><MapPin size={12} /> {p.location} · Demo persona</p></div>
            </div>
          </div>
        </div>
        {site.skills.length > 0 && (
          <div className="relative overflow-hidden border-y border-line bg-panel/70 py-4" aria-hidden="true">
            <div className="marquee flex w-max gap-10 pr-10">
              {[...site.skills, ...site.skills].map((s, i) => <span key={i} className="font-display text-sm font-bold uppercase tracking-[0.2em] text-mist">{s.name} <span className="text-violet-neon">✦</span></span>)}
            </div>
          </div>
        )}
      </section>

      {/* ABOUT + SKILLS */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <SectionHead eyebrow="About me" title={<>Design taste meets <span className="grad-text">engineering rigour</span></>} />
            {p.about.split(/\n\n+/).map((para, i) => <p key={i} className="mb-4 leading-relaxed text-mist">{para}</p>)}
            <p className="badge mt-2 bg-amber-400/10 text-amber-300">{p.demo_notice}</p>
          </div>
          <div>
            <SectionHead eyebrow="Skills & technologies" title="My toolbox" sub="Grouped by area with honest level labels (demo data — editable in admin). No invented percentage bars." />
            <div className="grid gap-4 sm:grid-cols-2">
              {skillGroups.map(([cat, skills]) => (
                <div key={cat} className="card p-5">
                  <h3 className="font-display font-bold text-cyan-neon">{cat}</h3>
                  <ul className="mt-3 space-y-2.5">
                    {skills.map((s) => (
                      <li key={s.id} className="flex items-center justify-between gap-2 text-sm">
                        <span className="font-semibold">{s.name}</span>
                        <span className={`badge ${s.level === 'Core' ? 'bg-violet-neon/20 text-violet-300' : 'bg-white/5 text-mist'}`}>{s.level}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section className="border-y border-line bg-panel/40">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-24">
          <SectionHead eyebrow="Services" title={<>What I can <span className="grad-text">build for you</span></>} sub="Sample service offerings stored in the database — edit titles, deliverables and pricing labels from the admin panel." />
          {site.services.length === 0 ? <EmptyState msg="No services published yet." /> : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {site.services.map((s, i) => {
                const Icon = iconFor(s.icon);
                return (
                  <article key={s.id} className="card group rise p-7 transition hover:-translate-y-1.5 hover:border-cyan-neon/50" style={{ animationDelay: `${i * 60}ms` }}>
                    <span className="grad-bg flex h-12 w-12 items-center justify-center rounded-2xl text-white transition group-hover:scale-110"><Icon size={22} /></span>
                    <h3 className="mt-5 font-display text-xl font-bold">{s.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-mist">{s.description}</p>
                    <ul className="mt-4 space-y-1.5 text-sm text-mist">
                      {s.deliverables.split(',').map((d) => d.trim()).filter(Boolean).map((d) => <li key={d} className="flex gap-2"><CheckCircle2 size={15} className="mt-0.5 shrink-0 text-cyan-neon" />{d}</li>)}
                    </ul>
                    {s.price_label && <p className="mt-5 font-display font-bold grad-text">{s.price_label}</p>}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* FEATURED PROJECTS */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHead eyebrow="Selected work" title={<>Featured <span className="grad-text">projects</span></>} sub="Sample case studies. Save favourites with the heart — they appear in your user dashboard." />
          <Link to="/projects" className="btn-ghost mb-10">All projects <ArrowRight size={15} /></Link>
        </div>
        {site.featured.length === 0 ? <EmptyState msg="No featured projects yet — mark some as featured in admin." />
          : <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{site.featured.map((pr, i) => <ProjectCard key={pr.id} p={pr} i={i} />)}</div>}
      </section>

      {/* EXPERIENCE */}
      <section className="border-y border-line bg-panel/40">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-24">
          <SectionHead eyebrow="Experience (demo timeline)" title={<>The journey <span className="grad-text">so far</span></>} sub="Fictional sample timeline — replace every entry with real experience from the admin panel before using this template." />
          <ol className="relative ml-3 space-y-8 border-l-2 border-line pl-8 sm:ml-6">
            {site.experience.map((e) => (
              <li key={e.id} className="relative">
                <span className="grad-bg absolute -left-[43px] top-1.5 h-4 w-4 rounded-full ring-4 ring-void sm:-left-[43px]" />
                <p className="badge bg-violet-neon/20 text-violet-300">{e.period_label}</p>
                <h3 className="mt-2 font-display text-xl font-bold">{e.role}</h3>
                <p className="text-sm font-semibold text-cyan-neon">{e.company}{e.location ? ` · ${e.location}` : ''}</p>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-mist">{e.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-24">
        <SectionHead eyebrow="Testimonials (sample)" title={<>Kind words, <span className="grad-text">demo edition</span></>} sub="These quotes are fictional placeholders showing the layout — swap in real testimonials via admin." />
        {site.testimonials.length === 0 ? <EmptyState msg="No testimonials yet." /> : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {site.testimonials.map((t, i) => (
              <figure key={t.id} className="card rise flex flex-col p-6 transition hover:-translate-y-1 hover:border-violet-neon/50" style={{ animationDelay: `${i * 60}ms` }}>
                <Quote className="text-violet-neon" size={24} />
                <Stars n={t.rating} />
                <blockquote className="mt-3 flex-1 text-sm leading-relaxed text-mist">“{t.quote}”</blockquote>
                <figcaption className="mt-5 flex items-center gap-3">
                  {t.avatar_url && <img src={t.avatar_url} alt="" className="h-10 w-10 rounded-full object-cover" />}
                  <div className="min-w-0"><p className="truncate text-sm font-bold">{t.author_name}</p><p className="truncate text-xs text-mist">{t.author_role} · {t.company}</p></div>
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </section>

      {/* CTA + CONTACT */}
      <section className="relative overflow-hidden border-t border-line">
        <div className="pointer-events-none absolute left-1/2 top-0 h-72 w-[36rem] -translate-x-1/2 rounded-full bg-violet-neon/20 blur-[110px]" />
        <div className="relative mx-auto grid max-w-7xl items-start gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:py-24">
          <div>
            <SectionHead eyebrow="Contact" title={<>Have an idea? <span className="grad-text">Let’s build it.</span></>} sub="Messages are stored in the database and land in the admin inbox — try it, then log in as the demo admin to see it arrive." />
            <div className="space-y-3 text-sm text-mist">
              {p.email && <p>Email: <a className="font-semibold text-cyan-neon hover:underline" href={`mailto:${p.email}`}>{p.email}</a></p>}
              {p.phone && <p>Phone: <span className="font-semibold text-white">{p.phone}</span></p>}
              {p.location && <p>Location: <span className="font-semibold text-white">{p.location}</span></p>}
            </div>
          </div>
          <ContactForm />
        </div>
      </section>
    </>
  );
}
