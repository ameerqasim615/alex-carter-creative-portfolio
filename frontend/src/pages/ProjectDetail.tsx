import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, ExternalLink, Github, Layers, UserRound } from 'lucide-react';
import { api, type Project } from '../lib/api';
import { ErrorState, FavoriteButton, ProjectCard, Skeletons } from '../components/ui';

export default function ProjectDetail() {
  const { slug } = useParams();
  const [p, setP] = useState<Project | null>(null);
  const [err, setErr] = useState('');
  const [active, setActive] = useState(0);
  const load = () => { setErr(''); setP(null); setActive(0); api<Project>(`/api/projects/${slug}`).then(setP).catch((e) => setErr(e.message)); };
  useEffect(load, [slug]);
  useEffect(() => { if (p) document.title = `${p.title} — Alex Carter Demo Portfolio`; return () => { document.title = 'Alex Carter — Demo Portfolio'; }; }, [p]);
  if (err) return <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6"><ErrorState msg={err} retry={load} /><Link to="/projects" className="btn-ghost mt-6"><ArrowLeft size={15} /> Back to projects</Link></div>;
  if (!p) return <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6"><Skeletons n={3} h="h-96" /></div>;
  const gallery = p.images.length ? p.images : (p.cover_url ? [{ url: p.cover_url, alt: p.title }] : []);
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
      <Link to="/projects" className="inline-flex items-center gap-2 text-sm font-bold text-mist transition hover:text-cyan-neon"><ArrowLeft size={15} /> All projects</Link>
      <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-3xl">
          <span className="badge bg-violet-neon/20 text-violet-300">{p.category}</span>
          <h1 className="mt-4 font-display text-4xl font-bold leading-tight sm:text-5xl">{p.title}</h1>
          <p className="mt-4 text-lg leading-relaxed text-mist">{p.summary}</p>
        </div>
        <FavoriteButton project={p} className="!h-12 !w-12" />
      </div>

      {gallery.length > 0 && (
        <div className="mt-10">
          <div className="relative overflow-hidden rounded-[2rem] border border-line">
            <img src={gallery[active]?.url} alt={gallery[active]?.alt || p.title} className="aspect-[16/9] w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
          </div>
          {gallery.length > 1 && (
            <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
              {gallery.map((g, i) => (
                <button key={i} onClick={() => setActive(i)} aria-label={`View image ${i + 1}`}
                  className={`shrink-0 overflow-hidden rounded-2xl border-2 transition ${active === i ? 'border-cyan-neon' : 'border-line opacity-60 hover:opacity-100'}`}>
                  <img src={g.url} alt="" className="h-20 w-32 object-cover" loading="lazy" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_340px]">
        <div>
          <h2 className="font-display text-2xl font-bold">About this project</h2>
          {p.description.split(/\n\n+/).map((para, i) => <p key={i} className="mt-4 leading-relaxed text-mist">{para}</p>)}
        </div>
        <aside className="card h-fit p-6">
          <h2 className="font-display text-lg font-bold">Project details</h2>
          <dl className="mt-4 space-y-3.5 text-sm">
            <div className="flex justify-between gap-3"><dt className="flex items-center gap-1.5 text-mist"><Layers size={14} /> Category</dt><dd className="font-semibold">{p.category}</dd></div>
            {p.year && <div className="flex justify-between gap-3"><dt className="flex items-center gap-1.5 text-mist"><Calendar size={14} /> Year</dt><dd className="font-semibold">{p.year}</dd></div>}
            {p.role && <div className="flex justify-between gap-3"><dt className="flex items-center gap-1.5 text-mist"><UserRound size={14} /> Role</dt><dd className="text-right font-semibold">{p.role}</dd></div>}
            <div className="flex justify-between gap-3"><dt className="text-mist">Client</dt><dd className="text-right font-semibold">{p.client_label}</dd></div>
          </dl>
          <p className="label mt-6">Tech stack</p>
          <div className="flex flex-wrap gap-1.5">{p.tech.map((t) => <span key={t} className="chip">{t}</span>)}</div>
          {(p.live_url || p.github_url) && (
            <div className="mt-6 grid gap-2">
              {p.live_url && <a href={p.live_url} target="_blank" rel="noreferrer" className="btn-primary w-full">Live demo <ExternalLink size={15} /></a>}
              {p.github_url && <a href={p.github_url} target="_blank" rel="noreferrer" className="btn-ghost w-full"><Github size={15} /> Source code</a>}
            </div>
          )}
          {!p.live_url && !p.github_url && <p className="mt-6 rounded-xl bg-white/5 px-4 py-3 text-xs leading-relaxed text-mist">Demo project — no live or source links set. Add them in the admin panel and they will appear here.</p>}
        </aside>
      </div>

      {p.related && p.related.length > 0 && (
        <section className="mt-20">
          <h2 className="mb-8 font-display text-3xl font-bold">More <span className="grad-text">projects</span></h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{p.related.map((r, i) => <ProjectCard key={r.id} p={r} i={i} />)}</div>
        </section>
      )}
    </div>
  );
}
