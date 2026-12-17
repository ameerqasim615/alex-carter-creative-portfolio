import { Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/layout';
import Home from './pages/Home';
import Projects from './pages/Projects';
import ProjectDetail from './pages/ProjectDetail';
import Blog, { BlogDetail } from './pages/Blog';
import Contact from './pages/Contact';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import Admin from './pages/Admin';
import { useApp } from './context/AppContext';
import type { ReactNode } from 'react';

function Guard({ children, adminOnly = false }: { children: ReactNode; adminOnly?: boolean }) {
  const { user, loadingUser } = useApp();
  if (loadingUser) return <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6"><div className="skeleton h-72 rounded-3xl" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-28 text-center">
      <p className="font-display text-8xl font-bold grad-text">404</p>
      <h1 className="mt-4 font-display text-3xl font-bold">This page drifted into deep space</h1>
      <p className="mt-3 text-mist">The page you are looking for does not exist (or was unpublished in admin).</p>
      <a href="/" className="btn-primary mt-8">Back to home</a>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="projects" element={<Projects />} />
        <Route path="projects/:slug" element={<ProjectDetail />} />
        <Route path="blog" element={<Blog />} />
        <Route path="blog/:slug" element={<BlogDetail />} />
        <Route path="contact" element={<Contact />} />
        <Route path="login" element={<Auth mode="login" />} />
        <Route path="register" element={<Auth mode="register" />} />
        <Route path="dashboard" element={<Guard><Dashboard /></Guard>} />
        <Route path="admin" element={<Guard adminOnly><Admin /></Guard>} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
