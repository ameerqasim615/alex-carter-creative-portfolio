import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Mail, MessageSquare } from 'lucide-react';
import { api, fmtDate, type ContactMessage, type Project } from '../lib/api';
import { EmptyState, ErrorState, ProjectCard, Skeletons } from '../components/ui';
import { useApp } from '../context/AppContext';

export default function Dashboard() {
  const { user } = useApp();
  const [favs, setFavs] = useState<Project[] | null>(null);
  const [msgs, setMsgs] = useState<ContactMessage[] | null>(null);
  const [err, setErr] = useState('');
  const load = () => {
    setErr('');
    Promise.all([
      api<{ data: Project[] }>('/api/me/favorites'),
      api<{ data: ContactMessage[] }>('/api/me/messages'),
    ]).then(([f, m]) => { setFavs(f.data); setMsgs(m.data); }).catch((e) => setErr(e.message));
  };
  useEffect(load, []);
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
      <p className="text-xs font-bold uppercase tracking-[0.25em] text-cyan-neon">User dashboard</p>
      <h1 className="mt-2 font-display text-4xl font-bold">Hello, <span className="grad-text">{user?.name.split(' ')[0]}</span></h1>
      <p className="mt-2 text-mist">{user?.email} · role: {user?.role}</p>
      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        <div className="card flex items-center gap-4 p-6"><span className="grad-bg flex h-12 w-12 items-center justify-center rounded-2xl"><Heart size={22} /></span>
          <div><p className="font-display text-3xl font-bold">{favs?.length ?? '–'}</p><p className="text-sm text-mist">Saved projects</p></div></div>
        <div className="card flex items-center gap-4 p-6"><span className="grad-bg flex h-12 w-12 items-center justify-center rounded-2xl"><MessageSquare size={22} /></span>
          <div><p className="font-display text-3xl font-bold">{msgs?.length ?? '–'}</p><p className="text-sm text-mist">Messages sent</p></div></div>
      </div>
      {err ? <div className="mt-10"><ErrorState msg={err} retry={load} /></div> : (
        <>
          <section className="mt-14">
            <div className="mb-6 flex items-center justify-between"><h2 className="font-display text-2xl font-bold">Saved projects</h2><Link to="/projects" className="btn-ghost !px-4 !py-2">Browse projects</Link></div>
            {!favs ? <Skeletons n={3} /> : favs.length === 0
              ? <EmptyState msg="Nothing saved yet — tap the heart on any project to pin it here." />
              : <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{favs.map((p, i) => <ProjectCard key={p.id} p={p} i={i} />)}</div>}
          </section>
          <section className="mt-14">
            <div className="mb-6 flex items-center justify-between"><h2 className="font-display text-2xl font-bold">My messages</h2><Link to="/contact" className="btn-ghost !px-4 !py-2"><Mail size={15} /> New message</Link></div>
            {!msgs ? <div className="skeleton h-40 rounded-3xl" /> : msgs.length === 0
              ? <EmptyState msg="You have not sent any messages yet. Messages sent while logged in appear here." />
              : <div className="grid gap-4">{msgs.map((m) => (
                  <article key={m.id} className="card p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display font-bold">{m.subject}</h3>
                      <span className={`badge ${m.is_read ? 'bg-emerald-400/15 text-emerald-300' : 'bg-amber-400/15 text-amber-300'}`}>{m.is_read ? 'Read by admin' : 'Unread'}</span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-mist">{m.message}</p>
                    <p className="mt-3 text-xs text-mist">{fmtDate(m.created_at)}{m.budget ? ` · Budget: ${m.budget}` : ''}</p>
                  </article>
                ))}</div>}
          </section>
        </>
      )}
    </div>
  );
}
