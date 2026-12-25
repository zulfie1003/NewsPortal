import { useParams } from 'react-router-dom';
import useGet from '../useGet.js';
import { useLanguage } from '../language.jsx';
import SocialVideo from '../components/SocialVideo.jsx';
export default function Article() {
  const { language, t } = useLanguage();
  const { slug } = useParams();
  const { data: n, error } = useGet(`/api/news/${encodeURIComponent(slug)}`);
  if (!n) return <p>{error || t('loading')}</p>;
  return (
    <article className="max-w-3xl mx-auto text-lg">
      <h1 className="text-3xl font-extrabold text-navy">{n.title}</h1>
      <p>{n.summary}</p>
      <p className="text-sm text-gray-500 my-2">{[n.author, new Date(n.publishedAt).toLocaleString(language === 'hi' ? 'hi-IN' : 'en-IN'), n.category, n.district, n.state, n.country].filter(Boolean).join(', ')}</p>
      <img src={n.featuredImage} alt="नमूना चित्र" className="w-full" />
      <div className="whitespace-pre-line mt-4">{n.content}</div>
      {n.video && <SocialVideo url={n.video} />}
      {n.gallery?.length > 0 && <div className="mt-4 grid grid-cols-2 gap-3">{n.gallery.map((image, index) => <img key={`${image}-${index}`} src={image} alt={`Gallery image ${index + 1}`} className="aspect-video w-full object-cover" />)}</div>}
      <div className="mt-5 flex flex-wrap gap-3"><a className="rounded bg-green-600 px-3 py-2 text-sm font-bold text-white" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`${n.title} ${location.href}`)}`}>WhatsApp</a><a className="rounded bg-sky-500 px-3 py-2 text-sm font-bold text-white" target="_blank" rel="noreferrer" href={`https://t.me/share/url?url=${encodeURIComponent(location.href)}&text=${encodeURIComponent(n.title)}`}>Telegram</a><a className="rounded bg-blue-700 px-3 py-2 text-sm font-bold text-white" target="_blank" rel="noreferrer" href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(location.href)}`}>Facebook</a></div>
    </article>
  );
}
