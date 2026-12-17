export type Role = 'admin' | 'user';
export interface User { id: number; name: string; email: string; role: Role; is_active?: number; created_at?: string }
export interface Profile {
  id: number; display_name: string; headline: string; tagline: string; about: string; location: string;
  email: string; phone: string; avatar_url: string | null; hero_image_url: string | null; resume_url: string | null;
  availability: string; github_url: string | null; linkedin_url: string | null; twitter_url: string | null;
  dribbble_url: string | null; demo_notice: string; updated_at?: string;
}
export interface Skill { id: number; name: string; category: string; level: string; icon: string; sort_order: number; is_visible: number }
export interface Service { id: number; title: string; description: string; icon: string; deliverables: string; price_label: string; sort_order: number; is_visible: number }
export interface Project {
  id: number; slug: string; title: string; category: string; summary: string; description: string;
  cover_url: string | null; tech_stack: string; tech: string[]; role: string; client_label: string; year: number | null;
  live_url: string | null; github_url: string | null; featured: boolean; is_published: boolean; sort_order: number;
  images: { url: string; alt: string }[]; is_favorite?: boolean; related?: Project[]; created_at: string;
}
export interface Testimonial { id: number; author_name: string; author_role: string; company: string; quote: string; rating: number; avatar_url: string | null; is_visible: number; sort_order: number }
export interface Experience { id: number; role: string; company: string; location: string; period_label: string; description: string; sort_order: number; is_visible: number }
export interface BlogPost {
  id: number; slug: string; title: string; excerpt: string; content?: string; cover_url: string | null; tags: string;
  author_name: string; reading_minutes: number; views: number; is_published?: number; published_at: string; related?: BlogPost[];
}
export interface ContactMessage { id: number; user_id: number | null; name: string; email: string; subject: string; budget: string; message: string; is_read: number; created_at: string }
export interface SiteData {
  profile: Profile; skills: Skill[]; services: Service[]; testimonials: Testimonial[]; experience: Experience[];
  featured: Project[]; stats: { projects: number; posts: number; testimonials: number; skills: number };
  categories: { category: string; n: number }[];
}
export interface Paged<T> { data: T[]; page: number; limit: number; total: number; pages: number; categories?: { category: string; n: number }[] }

const BASE = (import.meta.env.VITE_API_URL as string | undefined) || '';
export const getToken = () => localStorage.getItem('portfolio10_token');
export const setToken = (t: string | null) => (t ? localStorage.setItem('portfolio10_token', t) : localStorage.removeItem('portfolio10_token'));

export class ApiError extends Error { status: number; constructor(msg: string, status: number) { super(msg); this.status = status; } }

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(options.headers || {}) },
    });
  } catch {
    throw new ApiError('Cannot reach the server. Is the API running?', 0);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError((data as any).error || `Request failed (${res.status})`, res.status);
  return data as T;
}

export const qs = (params: Record<string, string | number | undefined>) => {
  const p = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => { if (v !== undefined && v !== '') p.set(k, String(v)); });
  const s = p.toString();
  return s ? `?${s}` : '';
};
export const fmtDate = (s?: string) => {
  if (!s) return '';
  const d = new Date(s.replace(' ', 'T') + (s.includes('Z') ? '' : 'Z'));
  return isNaN(d.getTime()) ? s : d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
};
