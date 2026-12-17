import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, Sparkles, UserRound } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Auth({ mode }: { mode: 'login' | 'register' }) {
  const { user, login, register, toast, loadingUser } = useApp();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  if (!loadingUser && user) return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />;
  const set = (k: string) => (e: any) => setForm({ ...form, [k]: e.target.value });
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'register' && form.name.trim().length < 2) return toast('Please enter your name.', 'error');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return toast('Please enter a valid email.', 'error');
    if (form.password.length < 8) return toast('Password must be at least 8 characters.', 'error');
    setBusy(true);
    try {
      const u = mode === 'login' ? await login(form.email, form.password) : await register(form.name, form.email, form.password);
      toast(`Welcome${mode === 'register' ? ' aboard' : ' back'}, ${u.name.split(' ')[0]}!`);
      nav(params.get('next') || (u.role === 'admin' ? '/admin' : '/dashboard'));
    } catch (err: any) { toast(err.message, 'error'); } finally { setBusy(false); }
  };
  return (
    <div className="grid-bg relative overflow-hidden">
      <div className="pointer-events-none absolute left-1/2 top-10 h-72 w-[30rem] -translate-x-1/2 rounded-full bg-violet-neon/25 blur-[110px]" />
      <div className="relative mx-auto max-w-md px-4 py-16 sm:py-20">
        <div className="card rise p-8 shadow-2xl">
          <span className="grad-bg mx-auto flex h-14 w-14 items-center justify-center rounded-2xl"><Sparkles size={26} /></span>
          <h1 className="mt-5 text-center font-display text-3xl font-bold">{mode === 'login' ? 'Welcome back' : 'Create account'}</h1>
          <p className="mt-2 text-center text-sm text-mist">{mode === 'login' ? 'Log in to your dashboard or the admin panel.' : 'Save favourite projects and track your messages.'}</p>
          <form onSubmit={submit} className="mt-7 grid gap-4" noValidate>
            {mode === 'register' && (
              <div><label className="label" htmlFor="auth-name">Full name</label>
                <div className="relative"><UserRound size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-mist" />
                <input id="auth-name" className="input !pl-11" value={form.name} onChange={set('name')} placeholder="Your name" autoComplete="name" /></div></div>
            )}
            <div><label className="label" htmlFor="auth-email">Email</label>
              <div className="relative"><Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-mist" />
              <input id="auth-email" type="email" className="input !pl-11" value={form.email} onChange={set('email')} placeholder="you@example.com" autoComplete="email" /></div></div>
            <div><label className="label" htmlFor="auth-pass">Password</label>
              <div className="relative"><Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-mist" />
              <input id="auth-pass" type={show ? 'text' : 'password'} className="input !pl-11 !pr-11" value={form.password} onChange={set('password')} placeholder="Minimum 8 characters" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
              <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-3 top-1/2 -translate-y-1/2 text-mist hover:text-white">{show ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></div>
            <button className="btn-primary w-full" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Create my account'}</button>
          </form>
          <p className="mt-5 text-center text-sm text-mist">
            {mode === 'login' ? <>New here? <Link to="/register" className="font-bold text-cyan-neon hover:underline">Create an account</Link></>
              : <>Already registered? <Link to="/login" className="font-bold text-cyan-neon hover:underline">Log in</Link></>}
          </p>
        </div>
      </div>
    </div>
  );
}
