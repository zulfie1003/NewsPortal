import { useState } from 'react';
import axios from 'axios';
import { useLanguage } from '../language.jsx';

export default function Contact() {
  const { language } = useLanguage();
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState('');
  const [sending, setSending] = useState(false);
  const copy = language === 'hi'
    ? { title: 'संपर्क करें', intro: 'सवाल, सुझाव या समाचार संबंधी जानकारी के लिए हमें संदेश भेजें।', name: 'नाम', email: 'ईमेल', message: 'संदेश', send: 'संदेश भेजें', sending: 'भेजा जा रहा है…', success: 'धन्यवाद। आपका संदेश भेज दिया गया है।', error: 'संदेश भेजा नहीं जा सका। कृपया दोबारा प्रयास करें।' }
    : { title: 'Contact Us', intro: 'Send us a message with questions, suggestions, or news-related information.', name: 'Name', email: 'Email', message: 'Message', send: 'Send message', sending: 'Sending…', success: 'Thank you. Your message has been sent.', error: 'Your message could not be sent. Please try again.' };
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  async function submit(event) {
    event.preventDefault(); setSending(true); setStatus('');
    try { await axios.post('/api/contact', form); setForm({ name: '', email: '', message: '' }); setStatus('success'); }
    catch { setStatus('error'); } finally { setSending(false); }
  }
  return <section className="mx-auto max-w-xl"><h1 className="border-b-4 border-brand pb-2 text-3xl font-extrabold text-navy">{copy.title}</h1><p className="mt-4">{copy.intro}</p><form onSubmit={submit} className="mt-6 space-y-4 rounded border bg-white p-5 shadow-sm"><label className="block font-semibold">{copy.name}<input required value={form.name} onChange={(event) => update('name', event.target.value)} className="mt-1 w-full rounded border p-2 font-normal" /></label><label className="block font-semibold">{copy.email}<input required type="email" value={form.email} onChange={(event) => update('email', event.target.value)} className="mt-1 w-full rounded border p-2 font-normal" /></label><label className="block font-semibold">{copy.message}<textarea required rows="6" value={form.message} onChange={(event) => update('message', event.target.value)} className="mt-1 w-full rounded border p-2 font-normal" /></label>{status && <p className={status === 'success' ? 'text-green-700' : 'text-brand'}>{status === 'success' ? copy.success : copy.error}</p>}<button disabled={sending} className="rounded bg-navy px-5 py-2 font-bold text-white disabled:opacity-60">{sending ? copy.sending : copy.send}</button></form></section>;
}
