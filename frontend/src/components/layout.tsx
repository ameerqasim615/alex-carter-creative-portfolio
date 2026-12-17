import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Dribbble, Github, LayoutDashboard, Linkedin, LogOut, Menu, ShieldCheck, Sparkles, Twitter, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

const NAV = [
  { to: '/', label: 'Home' }, { to: '/projects', label: 'Projects' },
  { to: '/blog', label: 'Blog' }, { to: '/contact', label: 'Contact' },
];

export function Layout() {
  const { user, logout, profile } = useApp();
  const [open, setOpen] = useState(false);
  const loc = useLocation(); const nav = useNavigate();
  useEffect(() => { setOpen(false); window.scrollTo({ top: 0 }); }, [loc.pathname]);
  const name = profile?.display_name || 'Alex Carter';
  const socials = [
    { url: profile?.github_url, Icon: Github, label: 'GitHub' },
    { url: profile?.linkedin_url, Icon: Linkedin, label: 'LinkedIn' },
    { url: profile?.twitter_url, Icon: Twitter, label: 'Twitter / X' },
    { url: profile?.dribbble_url, Icon: Dribbble, label: 'Dribbble' },
  ].filter((s) => s.url);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="fixed inset-x-0 top-0 z-50 border-b border-line/70 bg-void/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5 font-display text-lg font-bold">
            <span className="grad-bg flex h-9 w-9 items-center justify-center rounded-xl text-white"><Sparkles size={18} /></span>
            <span className="truncate">{name}<span className="grad-text">.</span></span>
            <span className="badge hidden bg-violet-neon/20 text-violet-300 sm:inline-flex">Demo</span>
          </Link>
          <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.to === '/'}
                className={({ isActive }) => `rounded-full px-4 py-2 text-sm font-semibold transition ${isActive ? 'bg-white/10 text-white' : 'text-mist hover:text-white'}`}>{n.label}</NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            {user ? (
              <>
                <Link to={user.role === 'admin' ? '/admin' : '/dashboard'} className="btn-ghost hidden !px-4 !py-2 sm:inline-flex">
                  {user.role === 'admin' ? <ShieldCheck size={16} /> : <LayoutDashboard size={16} />} {user.role === 'admin' ? 'Admin' : 'Dashboard'}
                </Link>
                <button onClick={() => { logout(); nav('/'); }} className="btn-ghost !px-3 !py-2" aria-label="Log out"><LogOut size={16} /></button>
              </>
            ) : (
              <>
                <Link to="/login" className="hidden rounded-full px-4 py-2 text-sm font-semibold text-mist transition hover:text-white sm:block">Log in</Link>
                <Link to="/contact" className="btn-primary hidden !px-5 !py-2.5 sm:inline-flex">Hire me</Link>
              </>
            )}
            <button className="btn-ghost !px-3 !py-2 md:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu">{open ? <X size={18} /> : <Menu size={18} />}</button>
          </div>
        </div>
        {open && (
          <nav className="border-t border-line px-4 py-3 md:hidden" aria-label="Mobile">
            {NAV.map((n) => <NavLink key={n.to} to={n.to} end={n.to === '/'} className="block rounded-xl px-4 py-3 font-semibold text-mist hover:bg-white/5 hover:text-white">{n.label}</NavLink>)}
            {user
              ? <Link to={user.role === 'admin' ? '/admin' : '/dashboard'} className="block rounded-xl px-4 py-3 font-semibold text-cyan-neon">{user.role === 'admin' ? 'Admin panel' : 'My dashboard'}</Link>
              : <Link to="/login" className="block rounded-xl px-4 py-3 font-semibold text-cyan-neon">Log in / Register</Link>}
          </nav>
        )}
      </header>

      <main className="flex-1 pt-16"><Outlet /></main>

      <footer className="border-t border-line bg-panel/60">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-3">
          <div>
            <p className="font-display text-2xl font-bold">{name}<span className="grad-text">.</span></p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-mist">{profile?.tagline || 'Creative developer & UI designer.'}</p>
            {socials.length > 0 && (
              <div className="mt-5 flex gap-2">
                {socials.map(({ url, Icon, label }) => (
                  <a key={label} href={url!} target="_blank" rel="noreferrer" aria-label={label} className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white/5 transition hover:border-violet-neon hover:text-cyan-neon"><Icon size={17} /></a>
                ))}
              </div>
            )}
          </div>
          <div>
            <p className="label">Explore</p>
            <ul className="space-y-2.5 text-sm text-mist">
              {NAV.map((n) => <li key={n.to}><Link className="hover:text-cyan-neon" to={n.to}>{n.label}</Link></li>)}
              <li><Link className="hover:text-cyan-neon" to="/login">Admin / user login</Link></li>
            </ul>
          </div>
          <div>
            <p className="label">Get in touch</p>
            <p className="text-sm text-mist">{profile?.availability}</p>
            {profile?.email && <a href={`mailto:${profile.email}`} className="mt-2 block break-all font-semibold text-cyan-neon hover:underline">{profile.email}</a>}
            {profile?.location && <p className="mt-1 text-sm text-mist">{profile.location}</p>}
          </div>
        </div>
        <div className="border-t border-line px-4 py-5 text-center text-xs leading-relaxed text-mist">
          <p>{profile?.demo_notice || 'Demo portfolio — fictional sample content.'}</p>
          <p className="mt-1">© {new Date().getFullYear()} {name} (demo). Built with React, Cloudflare Workers & D1 — free stack.</p>
        </div>
      </footer>
    </div>
  );
}
