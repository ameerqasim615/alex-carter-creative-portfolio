import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, Heart, Loader2, Star } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { api, type Project } from '../lib/api';
import { useApp } from '../context/AppContext';

export function SectionHead({ eyebrow, title, sub }: { eyebrow: string; title: ReactNode; sub?: string }) {
  return (
    <div className="rise mb-10 max-w-2xl">
      <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-cyan-neon">{eyebrow}</p>
      <h2 className="font-display text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">{title}</h2>
      {sub && <p className="mt-4 text-mist">{sub}</p>}
    </div>
  );
}
export const Skeletons = ({ n = 6, h = 'h-72' }: { n?: number; h?: string }) => (
  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: n }).map((_, i) => <div key={i} className={`skeleton rounded-3xl ${h}`} />)}</div>
);
export function ErrorState({ msg, retry }: { msg: string; retry?: () => void }) {
  return (
    <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center">
      <AlertTriangle className="text-amber-400" size={36} />
      <p className="font-semibold">{msg}</p>
      {retry && <button onClick={retry} className="btn-primary mt-2">Try again</button>}
    </div>
  );
}
export const EmptyState = ({ msg }: { msg: string }) => (
  <div className="card px-6 py-14 text-center text-mist">{msg}</div>
);
export function Stars({ n }: { n: number }) {
  return <div className="flex gap-0.5" aria-label={`${n} out of 5 stars`}>{Array.from({ length: 5 }).map((_, i) => <Star key={i} size={15} className={i < n ? 'fill-amber-400 text-amber-400' : 'text-line'} />)}</div>;
}

export function FavoriteButton({ project, className = '' }: { project: Project; className?: string }) {
  const { user, toast } = useApp();
  const [fav, setFav] = useState(!!project.is_favorite);
  const [busy, setBusy] = useState(false);
  const toggle = async (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    if (!user) { toast('Log in to save projects to your dashboard.', 'error'); return; }
    setBusy(true);
    try {
      const r = await api<{ is_favorite: boolean }>(`/api/favorites/${project.id}`, { method: 'POST' });
      setFav(r.is_favorite);
      toast(r.is_favorite ? 'Saved to your dashboard.' : 'Removed from saved projects.');
    } catch (err: any) { toast(err.message, 'error'); } finally { setBusy(false); }
  };
  return (
    <button onClick={toggle} disabled={busy} aria-label={fav ? 'Remove from saved' : 'Save project'}
      className={`flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/50 backdrop-blur transition hover:scale-110 ${className}`}>
      {busy ? <Loader2 size={17} className="animate-spin" /> : <Heart size={17} className={fav ? 'fill-pink-500 text-pink-500' : 'text-white'} />}
    </button>
  );
}

export function ProjectCard({ p, i = 0 }: { p: Project; i?: number }) {
  return (
    <article className="card group rise overflow-hidden transition duration-300 hover:-translate-y-1.5 hover:border-violet-neon/60" style={{ animationDelay: `${(i % 6) * 70}ms` }}>
      <Link to={`/projects/${p.slug}`} className="block">
        <div className="relative aspect-[16/10] overflow-hidden">
          {p.cover_url ? <img src={p.cover_url} alt={p.title} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
            : <div className="grad-bg h-full w-full opacity-60" />}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
          <span className="badge absolute left-4 top-4 bg-black/60 text-cyan-neon backdrop-blur">{p.category}</span>
          {p.year && <span className="badge absolute bottom-4 left-4 bg-white/10 text-white backdrop-blur">{p.year}</span>}
        </div>
      </Link>
      <div className="relative p-6">
        <FavoriteButton project={p} className="absolute -top-5 right-5" />
        <Link to={`/projects/${p.slug}`}><h3 className="font-display text-xl font-bold transition group-hover:text-cyan-neon">{p.title}</h3></Link>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-mist">{p.summary}</p>
        <div className="mt-4 flex flex-wrap gap-1.5">{p.tech.slice(0, 4).map((t) => <span key={t} className="chip !px-2.5 !py-0.5 !text-[11px]">{t}</span>)}</div>
        <Link to={`/projects/${p.slug}`} className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-violet-300 transition hover:gap-2.5 hover:text-cyan-neon">View case study <ArrowRight size={15} /></Link>
      </div>
    </article>
  );
}

export function Pagination({ page, pages, onPage }: { page: number; pages: number; onPage: (p: number) => void }) {
  if (pages <= 1) return null;
  return (
    <div className="mt-10 flex items-center justify-center gap-2">
      <button className="btn-ghost !px-4 !py-2" disabled={page <= 1} onClick={() => onPage(page - 1)}>Prev</button>
      {Array.from({ length: pages }).map((_, i) => (
        <button key={i} onClick={() => onPage(i + 1)} aria-current={page === i + 1 ? 'page' : undefined}
          className={`h-10 w-10 rounded-full text-sm font-bold transition ${page === i + 1 ? 'grad-bg text-white' : 'border border-line bg-white/5 hover:border-violet-neon'}`}>{i + 1}</button>
      ))}
      <button className="btn-ghost !px-4 !py-2" disabled={page >= pages} onClick={() => onPage(page + 1)}>Next</button>
    </div>
  );
}
