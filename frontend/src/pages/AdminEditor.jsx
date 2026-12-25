import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { adminHeaders, clearToken, getToken } from '../auth.js';
import { useLanguage } from '../language.jsx';

const blank = { title: '', slug: '', summary: '', content: '', category: '', country: 'India', state: '', district: '', location: '', author: '', sourceUrl: '', featuredImage: '', video: '', gallery: '', tags: '', format: 'article', language: 'hi', status: 'draft', isBreaking: false, isTrending: false, isFeatured: false };
const textFields = [['title', 'title'], ['slug', 'slug'], ['summary', 'summary'], ['category', 'category'], ['country', 'country'], ['state', 'state'], ['district', 'district'], ['location', 'location'], ['author', 'author'], ['sourceUrl', 'sourceUrl'], ['featuredImage', 'featuredImageLink'], ['video', 'socialVideoLink']];

export default function AdminEditor() {
  const { t } = useLanguage();
  const { id } = useParams();
  const [form, setForm] = useState(blank);
  const [loading, setLoading] = useState(id !== 'new');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState('');
  const [uploadMessage, setUploadMessage] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  useEffect(() => {
    if (!getToken()) { navigate('/wp-admin/login', { replace: true }); return; }
    if (id === 'new') return;
    axios.get(`/api/admin/articles/${id}`, { headers: adminHeaders() }).then(({ data }) => setForm({ ...blank, ...data, gallery: (data.gallery || []).join('\n'), tags: (data.tags || []).join('\n') }))
      .catch(() => { clearToken(); setError('Unable to load the article. Please sign in again.'); }).finally(() => setLoading(false));
  }, [id, navigate]);
  async function upload(event, field) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(field); setError(''); setUploadMessage('');
    try {
      const data = new FormData(); data.append('file', file);
      const response = await axios.post('/api/admin/media', data, { headers: adminHeaders() });
      update(field, field === 'gallery' ? [form.gallery, response.data.url].filter(Boolean).join('\n') : response.data.url);
      setUploadMessage(t('imageUploaded'));
    } catch (requestError) { setError(requestError.response?.data?.error || 'Upload failed.'); }
    finally { setUploading(''); event.target.value = ''; }
  }
  async function save(status) {
    setSaving(true); setError('');
    try {
      const payload = { ...form, status };
      const request = id === 'new' ? axios.post('/api/admin/articles', payload, { headers: adminHeaders() }) : axios.put(`/api/admin/articles/${id}`, payload, { headers: adminHeaders() });
      await request; navigate('/wp-admin/articles');
    } catch (requestError) { setError(requestError.response?.data?.error || 'Could not save the article.'); }
    finally { setSaving(false); }
  }
  if (loading) return <p>{t('loading')}</p>;
  return <section className="mx-auto max-w-4xl"><div className="mb-5 flex items-center justify-between"><h1 className="text-2xl font-extrabold text-navy">{id === 'new' ? t('newArticle') : t('editArticle')}</h1><Link to="/wp-admin/articles" className="text-navy underline">{t('backToArticles')}</Link></div>
    <form onSubmit={(event) => { event.preventDefault(); save('draft'); }} className="space-y-4 rounded border bg-white p-5 shadow-sm">
      <div className="grid gap-4 sm:grid-cols-2">{textFields.map(([key, label]) => <label key={key} className="block font-semibold">{t(label)}<input required={key === 'title' || key === 'slug'} inputMode={['sourceUrl', 'featuredImage', 'video'].includes(key) ? 'url' : undefined} placeholder={key === 'featuredImage' ? t('imageLinkPlaceholder') : key === 'video' ? t('videoLinkPlaceholder') : undefined} value={form[key]} onChange={(event) => update(key, event.target.value)} className="mt-1 w-full rounded border p-2 font-normal" /></label>)}</div>
      <label className="block font-semibold">{t('articleContent')}<textarea required rows="10" value={form.content} onChange={(event) => update('content', event.target.value)} className="mt-1 w-full rounded border p-2 font-normal" /></label>
      <label className="block font-semibold">{t('galleryLinks')}<textarea rows="3" placeholder="https://example.com/photo.jpg" value={form.gallery} onChange={(event) => update('gallery', event.target.value)} className="mt-1 w-full rounded border p-2 font-normal" /></label>
      <label className="block font-semibold">{t('tags')}<textarea rows="2" value={form.tags} onChange={(event) => update('tags', event.target.value)} className="mt-1 w-full rounded border p-2 font-normal" /></label>
      <label className="block font-semibold">{t('contentType')}<select value={form.format} onChange={(event) => update('format', event.target.value)} className="mt-1 w-full rounded border p-2 font-normal"><option value="article">{t('typeArticle')}</option><option value="image">{t('typeImage')}</option><option value="video">{t('typeVideo')}</option><option value="short">{t('typeShort')}</option><option value="live">{t('typeLive')}</option></select></label>
      <label className="block font-semibold">{t('articleLanguage')}<select value={form.language} onChange={(event) => update('language', event.target.value)} className="mt-1 w-full rounded border p-2 font-normal"><option value="hi">{t('hindi')}</option><option value="en">{t('english')}</option></select></label>
      <fieldset className="rounded border border-dashed p-4"><legend className="px-1 font-bold text-navy">{t('uploadImages')}</legend><p className="mb-3 text-sm text-gray-600">{t('uploadImagesHelp')}</p><div className="grid gap-4 sm:grid-cols-2"><label className="block font-semibold">{t('uploadFeatured')}<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={(event) => upload(event, 'featuredImage')} className="mt-1 block w-full text-sm" />{uploading === 'featuredImage' && <span className="text-sm">{t('uploading')}</span>}</label><label className="block font-semibold">{t('uploadGallery')}<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={(event) => upload(event, 'gallery')} className="mt-1 block w-full text-sm" />{uploading === 'gallery' && <span className="text-sm">{t('uploading')}</span>}</label></div></fieldset>
      <div className="flex flex-wrap gap-5">{[['isBreaking', 'breakingNews'], ['isTrending', 'trending'], ['isFeatured', 'featuredNews']].map(([key, label]) => <label key={key} className="flex items-center gap-2"><input type="checkbox" checked={form[key]} onChange={(event) => update(key, event.target.checked)} />{t(label)}</label>)}</div>
      {error && <p role="alert" className="text-brand">{error}</p>}{uploadMessage && <p className="text-sm text-green-700">{uploadMessage}</p>}<div className="flex flex-wrap gap-3"><button disabled={saving || Boolean(uploading)} className="rounded border border-navy px-5 py-2 font-bold text-navy disabled:opacity-60">{saving ? t('saving') : t('saveDraft')}</button><button type="button" onClick={() => save('published')} disabled={saving || Boolean(uploading)} className="rounded bg-brand px-5 py-2 font-bold text-white disabled:opacity-60">{saving ? t('publishing') : t('publishNow')}</button><button type="button" onClick={() => navigate('/wp-admin/preview', { state: { article: form } })} className="rounded border border-brand px-5 py-2 font-bold text-brand">{t('previewArticle')}</button></div>
    </form>
  </section>;
}
