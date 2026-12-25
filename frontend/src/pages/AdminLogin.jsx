import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { setToken } from '../auth.js';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    setLoading(true); setError('');
    try {
      const { data } = await axios.post('/api/auth/login', { email, password });
      setToken(data.token);
      navigate('/wp-admin');
    } catch (requestError) {
      setError(requestError.response?.data?.error || 'Unable to sign in. Please try again.');
    } finally { setLoading(false); }
  }

  return <section className="mx-auto max-w-md rounded border bg-white p-6 shadow-sm">
    <h1 className="text-2xl font-extrabold text-navy">Admin login</h1>
    <p className="mt-1 text-sm text-gray-600">Sign in to view the Bharat Drishti dashboard.</p>
    <form onSubmit={submit} className="mt-5 space-y-4">
      <label className="block font-semibold">Email
        <input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1 w-full rounded border p-2" />
      </label>
      <label className="block font-semibold">Password
        <input required type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1 w-full rounded border p-2" />
      </label>
      {error && <p role="alert" className="text-sm text-brand">{error}</p>}
      <button disabled={loading} className="w-full rounded bg-navy px-4 py-2 font-bold text-white disabled:opacity-60">
        {loading ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  </section>;
}
