import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { adminHeaders, clearToken, getToken } from '../auth.js';

export default function AdminArticles() {
  const [articles, setArticles] = useState();
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const load = () => axios.get('/api/admin/articles', { headers: adminHeaders() }).then((response) => setArticles(response.data));
  useEffect(() => {
    if (!getToken()) { navigate('/wp-admin/login', { replace: true }); return; }
    load().catch(() => { clearToken(); setError('Your session has expired. Please sign in again.'); });
  }, [navigate]);
  async function remove(id) {
    if (!window.confirm('Delete this article? This cannot be undone.')) return;
    try { await axios.delete(`/api/admin/articles/${id}`, { headers: adminHeaders() }); setArticles((items) => items.filter((item) => item._id !== id)); }
    catch { setError('Could not delete the article.'); }
  }
  if (error) return <p>{error} <Link className="text-brand underline" to="/wp-admin/login">Go to login</Link></p>;
  if (!articles) return <p>Loading articles…</p>;
  return <section>
    <div className="mb-5 flex items-center justify-between"><h1 className="text-2xl font-extrabold text-navy">Manage articles</h1><Link to="/wp-admin/articles/new" className="rounded bg-brand px-4 py-2 font-bold text-white">New article</Link></div>
    <div className="overflow-x-auto rounded border bg-white"><table className="w-full text-left"><thead className="bg-gray-100 text-sm"><tr><th className="p-3">Title</th><th className="p-3">Status</th><th className="p-3">Updated</th><th className="p-3">Actions</th></tr></thead>
      <tbody>{articles.map((article) => <tr key={article._id} className="border-t"><td className="p-3"><p className="font-semibold">{article.title}</p><p className="text-sm text-gray-500">{article.category || 'Uncategorized'}</p></td><td className="p-3 capitalize">{article.status}</td><td className="p-3 text-sm">{new Date(article.updatedAt).toLocaleDateString()}</td><td className="p-3 whitespace-nowrap"><Link className="mr-3 text-navy underline" to={`/wp-admin/articles/${article._id}`}>Edit</Link><button onClick={() => remove(article._id)} className="text-brand underline">Delete</button></td></tr>)}</tbody>
    </table></div>
  </section>;
}
