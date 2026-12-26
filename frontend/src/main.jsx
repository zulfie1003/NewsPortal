import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import axios from 'axios';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import Article from './pages/Article.jsx';
import Listing from './pages/Listing.jsx';
import AdminLogin from './pages/AdminLogin.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import AdminArticles from './pages/AdminArticles.jsx';
import AdminEditor from './pages/AdminEditor.jsx';
import LiveTv from './pages/LiveTv.jsx';
import AdminPreview from './pages/AdminPreview.jsx';
import AdminMessages from './pages/AdminMessages.jsx';
import AdminSiteDetails from './pages/AdminSiteDetails.jsx';
import About from './pages/About.jsx';
import Contact from './pages/Contact.jsx';
import { LanguageProvider, useLanguage } from './language.jsx';
import { clearToken, setToken } from './auth.js';
import './index.css';
// Required when the frontend and API use different trusted hostnames, such as Render services.
axios.defaults.withCredentials = true;
axios.defaults.baseURL = import.meta.env.VITE_API_URL?.replace(/\/$/, '') || '';
const pages = [['/india','India',{ country: 'India' }],['/world','World',{ world: 1 }],['/uttar-pradesh','उत्तर प्रदेश',{ state: 'Uttar Pradesh' }],
  ['/uttar-pradesh/maharajganj','महाराजगंज',{ state: 'Uttar Pradesh', district: 'Maharajganj' }]];
function AdminGuard({ children }) {
  const [allowed, setAllowed] = useState();
  useEffect(() => {
    axios.get('/api/auth/me').then(() => { setToken(); setAllowed(true); }).catch(() => { clearToken(); setAllowed(false); });
  }, []);
  if (allowed === undefined) return <p className="p-4">Checking session…</p>;
  return allowed ? children : <Navigate to="/wp-admin/login" replace />;
}
function App() {
  const { t } = useLanguage();
  return <BrowserRouter><Layout><Routes>
    <Route path="/" element={<Home />} />
    <Route path="/news/:slug" element={<Article />} />
    <Route path="/latest" element={<Listing title={t('latestNews')} params={{}} />} />
    <Route path="/shorts" element={<Listing title={t('shorts')} params={{ format: 'short' }} />} />
    <Route path="/videos" element={<Listing title={t('videos')} params={{ format: 'video' }} />} />
    <Route path="/images" element={<Listing title={t('imageNews')} params={{ media: 'image' }} />} />
    <Route path="/live-tv" element={<LiveTv />} />
    <Route path="/about" element={<About />} />
    <Route path="/contact" element={<Contact />} />
    <Route path="/wp-admin/login" element={<AdminLogin />} />
    <Route path="/wp-admin" element={<AdminGuard><AdminDashboard /></AdminGuard>} />
    <Route path="/wp-admin/articles" element={<AdminGuard><AdminArticles /></AdminGuard>} />
    <Route path="/wp-admin/articles/:id" element={<AdminGuard><AdminEditor /></AdminGuard>} />
    <Route path="/wp-admin/preview" element={<AdminGuard><AdminPreview /></AdminGuard>} />
    <Route path="/wp-admin/messages" element={<AdminGuard><AdminMessages /></AdminGuard>} />
    <Route path="/wp-admin/site-details" element={<AdminGuard><AdminSiteDetails /></AdminGuard>} />
    {pages.map(([path, title, params]) => <Route key={path} path={path} element={<Listing title={title} params={params} />} />)}
    <Route path="/category/:name" element={<Listing />} />
    <Route path="*" element={<p>{t('pageNotFound')}</p>} />
  </Routes></Layout></BrowserRouter>;
}
createRoot(document.getElementById('root')).render(<LanguageProvider><App /></LanguageProvider>);
