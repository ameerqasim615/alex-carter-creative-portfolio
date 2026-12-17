import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Calendar, Clock, Eye, Search } from 'lucide-react';
import { api, fmtDate, qs, type BlogPost, type Paged } from '../lib/api';
import { EmptyState, ErrorState, Pagination, SectionHead, Skeletons } from '../components/ui';

export function BlogCard({ post, i = 0 }: { post: BlogPost; i?: number }) {
  return (
    <article className="card group rise overflow-hidden transition hover:-translate-y-1.5 hover:border-violet-neon/60" style={{ animationDelay: `${(i % 6) * 70}ms` }}>
      <Link to={`/blog/${post.slug}`} className="block">
        <div className="relative aspect-[16/9] overflow-hidden">
          {post.cover_url ? <img src={post.cover_url} alt={post.title} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /> : <div className="grad-bg h-full w-full opacity-60" />}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        </div>
      </Link>
      <div className="p-6">
        <div className="flex flex-wrap gap-1.5">{post.tags.split(',').map((t) => t.trim()).filter(Boolean).slice(0, 3).map((t) => <span key={t} className="chip !px-2.5 !py-0.5 !text-[11px]">{t}</span>)}</div>
        <Link to={`/blog/${post.slug}`}><h3 className="mt-3 font-display text-xl font-bold leading-snug transition group-hover:text-cyan-neon">{post.title}</h3></Link>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-mist">{post.excerpt}</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-mist">
          <span className="flex items-center gap-1"><Calendar size={13} /> {fmtDate(post.published_at)}</span>
          <span className="flex items-center gap-1"><Clock size={13} /> {post.reading_minutes} min read</span>
          <span className="flex items-center gap-1"><Eye size={13} /> {post.views}</span>
        </div>
        <Link to={`/blog/${post.slug}`} className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-violet-300 transition hover:gap-2.5 hover:text-cyan-neon">Read article <ArrowRight size={15} /></Link>
      </div>
    </article>
  );
}

export default function Blog() {
  const [data, setData] = useState<Paged<BlogPost> | null>(null);
  const [err, setErr] = useState('');
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [page, setPage] = useState(1);
  useEffect(() => { const t = setTimeout(() => { setDebounced(search); setPage(1); }, 350); return () => clearTimeout(t); }, [search]);
  const load = () => { setErr(''); api<Paged<BlogPost>>(`/api/blog${qs({ search: debounced, page, limit: 9 })}`).then(setData).catch((e) => setErr(e.message)); };
  useEffect(load, [debounced, page]);
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
      <SectionHead eyebrow="Blog" title={<>Notes on design, code <span className="grad-text">& craft</span></>} sub="Sample articles stored in the database — write, edit and publish your own from the admin panel." />
      <label className="relative mb-8 block w-full max-w-md">
        <Search size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-mist" />
        <input className="input !pl-11" placeholder="Search articles or tags…" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search blog" />
      </label>
      {err ? <ErrorState msg={err} retry={load} />
        : !data ? <Skeletons />
        : data.data.length === 0 ? <EmptyState msg="No articles match your search." />
        : <><div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{data.data.map((post, i) => <BlogCard key={post.id} post={post} i={i} />)}</div>
            <Pagination page={data.page} pages={data.pages} onPage={setPage} /></>}
    </div>
  );
}

function renderContent(content: string) {
  return content.split(/\n\n+/).map((block, i) => {
    const t = block.trim();
    if (t.startsWith('## ')) return <h2 key={i} className="mt-10 font-display text-2xl font-bold">{t.slice(3)}</h2>;
    if (t.startsWith('# ')) return <h2 key={i} className="mt-10 font-display text-3xl font-bold">{t.slice(2)}</h2>;
    return <p key={i} className="mt-4 leading-[1.85] text-mist">{t}</p>;
  });
}

export function BlogDetail() {
  const { slug } = useParams();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [err, setErr] = useState('');
  const load = () => { setErr(''); setPost(null); api<BlogPost>(`/api/blog/${slug}`).then(setPost).catch((e) => setErr(e.message)); };
  useEffect(load, [slug]);
  useEffect(() => { if (post) document.title = `${post.title} — Alex Carter Demo Blog`; return () => { document.title = 'Alex Carter — Demo Portfolio'; }; }, [post]);
  if (err) return <div className="mx-auto max-w-4xl px-4 py-20 sm:px-6"><ErrorState msg={err} retry={load} /><Link to="/blog" className="btn-ghost mt-6"><ArrowLeft size={15} /> Back to blog</Link></div>;
  if (!post) return <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6"><div className="skeleton h-96 rounded-[2rem]" /></div>;
  return (
    <article className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:py-20">
      <Link to="/blog" className="inline-flex items-center gap-2 text-sm font-bold text-mist transition hover:text-cyan-neon"><ArrowLeft size={15} /> All articles</Link>
      <div className="mt-6 flex flex-wrap gap-1.5">{post.tags.split(',').map((t) => t.trim()).filter(Boolean).map((t) => <span key={t} className="chip">{t}</span>)}</div>
      <h1 className="mt-4 font-display text-4xl font-bold leading-tight sm:text-5xl">{post.title}</h1>
      <p className="mt-4 text-lg leading-relaxed text-mist">{post.excerpt}</p>
      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-line py-4 text-sm text-mist">
        <span className="font-semibold text-white">{post.author_name}</span>
        <span className="flex items-center gap-1.5"><Calendar size={14} /> {fmtDate(post.published_at)}</span>
        <span className="flex items-center gap-1.5"><Clock size={14} /> {post.reading_minutes} min read</span>
        <span className="flex items-center gap-1.5"><Eye size={14} /> {post.views} views</span>
      </div>
      {post.cover_url && <img src={post.cover_url} alt={post.title} className="mt-8 aspect-[16/9] w-full rounded-[2rem] border border-line object-cover" />}
      <div className="mt-4">{renderContent(post.content || '')}</div>
      {post.related && post.related.length > 0 && (
        <section className="mt-20">
          <h2 className="mb-8 font-display text-3xl font-bold">Keep <span className="grad-text">reading</span></h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{post.related.map((r, i) => <BlogCard key={r.id} post={r} i={i} />)}</div>
        </section>
      )}
    </article>
  );
}
