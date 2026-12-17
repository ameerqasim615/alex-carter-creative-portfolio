import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { api, qs, type Paged, type Project } from '../lib/api';
import { EmptyState, ErrorState, Pagination, ProjectCard, SectionHead, Skeletons } from '../components/ui';

export default function Projects() {
  const [data, setData] = useState<Paged<Project> | null>(null);
  const [err, setErr] = useState('');
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [page, setPage] = useState(1);
  useEffect(() => { const t = setTimeout(() => { setDebounced(search); setPage(1); }, 350); return () => clearTimeout(t); }, [search]);
  const load = () => {
    setErr('');
    api<Paged<Project>>(`/api/projects${qs({ category, search: debounced, page, limit: 9 })}`).then(setData).catch((e) => setErr(e.message));
  };
  useEffect(load, [category, debounced, page]);
  const cats = ['All', ...(data?.categories?.map((c) => c.category) || [])];
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
      <SectionHead eyebrow="Portfolio" title={<>All <span className="grad-text">projects</span></>} sub="Sample case studies stored in the database. Filter by category or search by title, tech or keyword." />
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Project categories">
          {cats.map((c) => (
            <button key={c} role="tab" aria-selected={category === c} onClick={() => { setCategory(c); setPage(1); }}
              className={`rounded-full px-4 py-2 text-sm font-bold transition ${category === c ? 'grad-bg text-white' : 'border border-line bg-white/5 text-mist hover:border-violet-neon hover:text-white'}`}>{c}</button>
          ))}
        </div>
        <label className="relative block w-full max-w-sm">
          <Search size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-mist" />
          <input className="input !pl-11" placeholder="Search projects or tech…" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search projects" />
        </label>
      </div>
      {err ? <ErrorState msg={err} retry={load} />
        : !data ? <Skeletons />
        : data.data.length === 0 ? <EmptyState msg={`No projects match “${debounced || category}”. Try a different search.`} />
        : <>
            <p className="mb-5 text-sm text-mist">{data.total} project{data.total === 1 ? '' : 's'} found</p>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{data.data.map((p, i) => <ProjectCard key={p.id} p={p} i={i} />)}</div>
            <Pagination page={data.page} pages={data.pages} onPage={setPage} />
          </>}
    </div>
  );
}
