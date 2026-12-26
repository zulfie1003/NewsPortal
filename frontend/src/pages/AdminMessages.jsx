import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function AdminMessages() {
  const [messages, setMessages] = useState();
  const [error, setError] = useState('');
  const navigate = useNavigate();
  useEffect(() => {
    axios.get('/api/admin/messages').then((response) => setMessages(response.data)).catch(() => { setError('Unable to load messages. Please sign in again.'); });
  }, []);
  if (error) return <p>{error} <Link className="text-brand underline" to="/wp-admin/login">Go to login</Link></p>;
  if (!messages) return <p>Loading contact messages…</p>;
  return <section className="mx-auto max-w-4xl"><div className="mb-5 flex items-center justify-between"><h1 className="text-2xl font-extrabold text-navy">Contact messages</h1><button onClick={() => navigate('/wp-admin')} className="text-navy underline">Back to dashboard</button></div>{messages.length === 0 ? <p>No contact messages yet.</p> : <div className="space-y-4">{messages.map((message) => <article key={message._id} className="rounded border bg-white p-5 shadow-sm"><div className="flex flex-wrap items-baseline justify-between gap-2"><h2 className="font-bold text-navy">{message.name}</h2><time className="text-sm text-gray-500">{new Date(message.createdAt).toLocaleString()}</time></div><a className="mt-1 block text-brand underline" href={`mailto:${message.email}`}>{message.email}</a><p className="mt-3 whitespace-pre-line">{message.message}</p></article>)}</div>}</section>;
}
