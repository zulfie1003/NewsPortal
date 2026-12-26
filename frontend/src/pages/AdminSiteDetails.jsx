import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const blankPerson = { name: '', role: '', bio: '', image: '' };
const blankSocial = { instagram: '', facebook: '', youtube: '', x: '', whatsapp: '' };
const blank = { founder: blankPerson, coFounder: blankPerson, mission: '', vision: '', social: blankSocial };

export default function AdminSiteDetails() {
  const [form, setForm] = useState(blank);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const normalize = (data) => ({ founder: { ...blankPerson, ...data.founder }, coFounder: { ...blankPerson, ...data.coFounder }, mission: data.mission || '', vision: data.vision || '', social: { ...blankSocial, ...data.social } });
  useEffect(() => { axios.get('/api/admin/settings').then(({ data }) => setForm(normalize(data))).catch(() => setError('Unable to load site details.')).finally(() => setLoading(false)); }, []);
  const update = (person, key, value) => setForm((current) => ({ ...current, [person]: { ...current[person], [key]: value } }));
  async function upload(event, person) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(person); setError(''); setMessage('');
    try {
      const data = new FormData(); data.append('file', file);
      const response = await axios.post('/api/admin/media', data);
      const nextForm = { ...form, [person]: { ...form[person], image: response.data.url } };
      // Persist immediately so a successful upload always appears on the public About page.
      const saved = await axios.put('/api/admin/settings', nextForm);
      setForm(normalize(saved.data));
      setMessage('Photo uploaded and saved. It is now visible on the About Us page.');
    }
    catch (requestError) { setError(requestError.response?.data?.error || 'Photo upload failed.'); }
    finally { setUploading(''); event.target.value = ''; }
  }
  async function save(event) {
    event.preventDefault(); setSaving(true); setError(''); setMessage('');
    try { const { data } = await axios.put('/api/admin/settings', form); setForm(normalize(data)); setMessage('Site details saved.'); }
    catch (requestError) { setError(requestError.response?.data?.error || 'Could not save site details.'); }
    finally { setSaving(false); }
  }
  if (loading) return <p>Loading site details…</p>;
  return <section className="mx-auto max-w-4xl"><div className="mb-5 flex items-center justify-between"><div><h1 className="text-2xl font-extrabold text-navy">Site details</h1><p className="mt-1 text-gray-600">Manage CT News leadership, mission, vision, and social links.</p></div><Link className="text-navy underline" to="/wp-admin">Back to dashboard</Link></div><form onSubmit={save} className="space-y-6"><div className="grid gap-6 md:grid-cols-2">{[['founder', 'Founder'], ['coFounder', 'Co-founder']].map(([key, title]) => <fieldset key={key} className="rounded border bg-white p-5 shadow-sm"><legend className="px-1 font-bold text-navy">{title}</legend><div className="space-y-4"><label className="block font-semibold">Name<input required={key === 'founder'} value={form[key].name} onChange={(event) => update(key, 'name', event.target.value)} className="mt-1 w-full rounded border p-2 font-normal" /></label><label className="block font-semibold">Role<input placeholder={title} value={form[key].role} onChange={(event) => update(key, 'role', event.target.value)} className="mt-1 w-full rounded border p-2 font-normal" /></label><label className="block font-semibold">Professional bio<textarea rows="4" maxLength="1000" placeholder="Describe this person's role, expertise, and contribution to CT News." value={form[key].bio} onChange={(event) => update(key, 'bio', event.target.value)} className="mt-1 w-full rounded border p-2 font-normal" /></label><label className="block font-semibold">Photo<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={(event) => upload(event, key)} className="mt-1 block w-full text-sm" />{uploading === key && <span className="text-sm">Uploading and saving…</span>}</label>{form[key].image && <img src={form[key].image} alt={`${title} preview`} className="h-32 w-32 rounded object-cover" />}</div></fieldset>)}</div><div className="grid gap-6 md:grid-cols-2"><label className="block font-semibold">Our mission<textarea rows="4" maxLength="1500" value={form.mission} onChange={(event) => setForm((current) => ({ ...current, mission: event.target.value }))} className="mt-1 w-full rounded border p-2 font-normal" /></label><label className="block font-semibold">Our vision<textarea rows="4" maxLength="1500" value={form.vision} onChange={(event) => setForm((current) => ({ ...current, vision: event.target.value }))} className="mt-1 w-full rounded border p-2 font-normal" /></label></div><fieldset className="rounded border bg-white p-5 shadow-sm"><legend className="px-1 font-bold text-navy">Social media and WhatsApp</legend><p className="mb-4 text-sm text-gray-600">These links appear in the footer. Use a full URL; use the WhatsApp number with country code and no + sign.</p><div className="grid gap-4 sm:grid-cols-2">{[['instagram', 'Instagram URL'], ['facebook', 'Facebook URL'], ['youtube', 'YouTube URL'], ['x', 'X URL'], ['whatsapp', 'WhatsApp number']].map(([key, label]) => <label key={key} className="block font-semibold">{label}<input inputMode={key === 'whatsapp' ? 'tel' : 'url'} placeholder={key === 'whatsapp' ? '919876543210' : 'https://...'} value={form.social[key]} onChange={(event) => setForm((current) => ({ ...current, social: { ...current.social, [key]: event.target.value } }))} className="mt-1 w-full rounded border p-2 font-normal" /></label>)}</div></fieldset>{error && <p role="alert" className="text-brand">{error}</p>}{message && <p className="text-green-700">{message}</p>}<button disabled={saving || Boolean(uploading)} className="rounded bg-brand px-5 py-2 font-bold text-white disabled:opacity-60">{saving ? 'Saving…' : 'Save site details'}</button></form></section>;
}
