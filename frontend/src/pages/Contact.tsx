import { Mail, MapPin, Phone } from 'lucide-react';
import { SectionHead } from '../components/ui';
import { ContactForm } from './Home';
import { useApp } from '../context/AppContext';

export default function Contact() {
  const { profile } = useApp();
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
      <div className="grid items-start gap-12 lg:grid-cols-[0.85fr_1.15fr]">
        <div>
          <SectionHead eyebrow="Contact" title={<>Let’s start a <span className="grad-text">conversation</span></>}
            sub="Tell me about your project. Your message is saved to the database inbox — log in as the demo admin afterwards to see it arrive." />
          <ul className="space-y-4 text-sm">
            {profile?.email && <li className="card flex items-center gap-4 p-5"><span className="grad-bg flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"><Mail size={19} /></span><span><span className="block text-xs font-bold uppercase tracking-wider text-mist">Email</span><a href={`mailto:${profile.email}`} className="break-all font-semibold text-cyan-neon hover:underline">{profile.email}</a></span></li>}
            {profile?.phone && <li className="card flex items-center gap-4 p-5"><span className="grad-bg flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"><Phone size={19} /></span><span><span className="block text-xs font-bold uppercase tracking-wider text-mist">Phone</span><span className="font-semibold">{profile.phone}</span></span></li>}
            {profile?.location && <li className="card flex items-center gap-4 p-5"><span className="grad-bg flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"><MapPin size={19} /></span><span><span className="block text-xs font-bold uppercase tracking-wider text-mist">Location</span><span className="font-semibold">{profile.location}</span></span></li>}
          </ul>
          <p className="badge mt-6 bg-amber-400/10 text-amber-300">Demo persona — contact details are fictional placeholders.</p>
        </div>
        <ContactForm />
      </div>
    </div>
  );
}
