import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu } from 'lucide-react';
import useGet from '../useGet.js';
import { useLanguage } from '../language.jsx';
const nav = [['home','/'],['latest','/latest'],['liveTv','/live-tv'],['shorts','/shorts'],['videos','/videos'],['images','/images'],['india','/india'],['world','/world'],['uttarPradesh','/uttar-pradesh'],['about','/about'],['contact','/contact'],
  ['महाराजगंज','/uttar-pradesh/maharajganj'], ...['Politics','Crime','Business','Sports','Entertainment','Technology'].map((c) => [c, `/category/${c}`])];
export default function Layout({ children }) {
  const [open, setOpen] = useState(false);
  const { language, setLanguage, t } = useLanguage();
  const { pathname } = useLocation();
  const { data = [] } = useGet('/api/news/breaking');
  useEffect(() => { setOpen(false); window.scrollTo(0, 0); }, [pathname]);
  return (<>
    <header className="sticky top-0 z-10 bg-white">
      <div className="px-4 py-2 flex items-center justify-between">
        <Link to="/" className="text-3xl font-extrabold text-navy">भारत <span className="text-brand">दृष्टि</span>
          <span className="block text-xs">BHARAT DRISHTI: भारत की नज़र, दुनिया की खबर।</span></Link>
        <div className="hidden sm:flex items-center gap-3"><span className="text-sm">{new Date().toLocaleDateString(language === 'hi' ? 'hi-IN' : 'en-IN', { dateStyle: 'full' })}</span><div className="rounded border p-1 text-sm"><button onClick={() => setLanguage('hi')} className={`px-2 ${language === 'hi' ? 'bg-navy text-white' : ''}`}>हिंदी</button><button onClick={() => setLanguage('en')} className={`px-2 ${language === 'en' ? 'bg-navy text-white' : ''}`}>EN</button></div></div>
        <div className="flex items-center gap-2 md:hidden"><button onClick={() => setLanguage(language === 'hi' ? 'en' : 'hi')} className="rounded border px-2 py-1 text-xs font-bold">{language === 'hi' ? 'EN' : 'हिंदी'}</button><button aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}><Menu /></button></div>
      </div>
      <nav className={`bg-navy text-white ${open ? 'block' : 'hidden'} md:flex flex-wrap justify-center`}>
        {nav.map(([label, to]) => <NavLink key={to} to={to} end className={({ isActive }) => `block px-3 py-2 font-semibold ${isActive ? 'bg-brand' : ''}`}>{t(label)}</NavLink>)}
      </nav>
      {data.length > 0 && <div className="flex border-b-2 border-brand">
        <strong className="bg-brand text-white px-3 py-1 shrink-0 z-10">{t('breaking').replace(/\s*\((DEMO|डेमो)\)/, '')}</strong>
        <div className="wrap overflow-hidden flex-1"><div className="ticker py-1">
          {[...data, ...data].map((n, i) => <Link key={i} to={`/news/${n.slug}`} className="px-8 whitespace-nowrap">{n.title}</Link>)}
        </div></div>
      </div>}
    </header>
    <p className="text-center text-sm bg-amber-100 py-1">{t('demo')}</p>
    <main className="max-w-7xl mx-auto p-4">{children}</main>
  </>);
}
