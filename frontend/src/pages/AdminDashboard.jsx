import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { clearToken, getToken } from '../auth.js';

export default function AdminDashboard() {
  const [data, setData] = useState();
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const token = getToken();
    if (!token) { navigate('/wp-admin/login', { replace: true }); return; }
    axios.get('/api/admin/dashboard')
      .then((response) => setData(response.data))
      .catch(() => { clearToken(); setError('Your session has expired. Please sign in again.'); });
  }, [navigate]);

  if (error) return <p>{error} <Link className="text-brand underline" to="/wp-admin/login">Go to login</Link></p>;
  if (!data) return <p>Loading admin dashboard…</p>;
  const stats = [['Total articles', data.totalArticles], ['Published', data.publishedArticles], ['Drafts', data.draftArticles]];
  return <section>
    <div className="mb-5 flex items-center justify-between"><h1 className="text-2xl font-extrabold text-navy">Admin dashboard</h1><div className="flex flex-wrap gap-3"><Link to="/wp-admin/articles" className="rounded bg-brand px-3 py-1 font-semibold text-white">Manage articles</Link><Link to="/wp-admin/messages" className="rounded border border-navy px-3 py-1 text-navy">Contact messages</Link><Link to="/wp-admin/site-details" className="rounded border border-navy px-3 py-1 text-navy">Site details</Link>
      <button onClick={async () => { await axios.post('/api/auth/logout'); clearToken(); navigate('/wp-admin/login'); }} className="rounded border border-navy px-3 py-1 text-navy">Sign out</button></div></div>
    <div className="grid gap-4 sm:grid-cols-3">{stats.map(([label, value]) => <div key={label} className="rounded border bg-white p-4 shadow-sm"><p className="text-sm text-gray-500">{label}</p><p className="text-3xl font-extrabold text-navy">{value}</p></div>)}</div>
    <h2 className="mt-8 border-b-4 border-brand text-xl font-extrabold text-navy">Recently updated</h2>
    <ul className="divide-y">{data.recentArticles.map((article) => <li key={article._id} className="py-3"><Link className="font-semibold hover:text-brand" to={`/news/${article.slug}`}>{article.title}</Link><span className="ml-2 text-sm text-gray-500">{article.status}</span></li>)}</ul>
  </section>;
}
