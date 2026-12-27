import { useParams } from 'react-router-dom';
import useGet from '../useGet.js';
import { useLanguage } from '../language.jsx';
import SocialVideo from '../components/SocialVideo.jsx';
import { mediaUrl } from '../mediaUrl.js';
import { useSeo } from '../seo.js';
export default function Article() {
  const { language, t } = useLanguage();
  const { slug } = useParams();
  const { data: n, error } = useGet(`/api/news/${encodeURIComponent(slug)}`);
  const image = mediaUrl(n?.featuredImage);
  const title = n ? `${n.title} | CT News` : 'CT News | India and World News';
  const schema = n ? {
    '@context': 'https://schema.org', '@type': 'NewsArticle', headline: n.title,
    description: n.summary || n.content?.slice(0, 160), mainEntityOfPage: window.location.href,
    datePublished: n.publishedAt, dateModified: n.updatedAt || n.publishedAt,
    ...(image ? { image: [image] } : {}),
    ...(n.author ? { author: { '@type': 'Person', name: n.author } } : {}),
    publisher: { '@type': 'Organization', name: 'CT News' },
  } : undefined;
  useSeo({ title, description: n?.summary || n?.content?.slice(0, 160), image, type: n ? 'article' : 'website', schema });
  if (!n) return <p>{error || t('loading')}</p>;
  const articleUrl = window.location.href;
  const shareText = encodeURIComponent(`${n.title} ${articleUrl}`);
  const youtubeUrl = /^https?:\/\/(?:www\.)?(?:youtube\.com|youtu\.be)\//i.test(n.video || '') ? n.video : '';
  return (
    <article className="max-w-3xl mx-auto text-lg">
      <h1 className="text-3xl font-extrabold text-navy">{n.title}</h1>
      <p>{n.summary}</p>
      <p className="text-sm text-gray-500 my-2">{[n.author, new Date(n.publishedAt).toLocaleString(language === 'hi' ? 'hi-IN' : 'en-IN'), n.category, n.district, n.state, n.country].filter(Boolean).join(', ')}</p>
      {n.featuredImage && <img src={mediaUrl(n.featuredImage)} alt={n.title} className="w-full" />}
      <div className="whitespace-pre-line mt-4">{n.content}</div>
      {n.video && <SocialVideo url={n.video} />}
      {n.gallery?.length > 0 && <div className="mt-4 grid grid-cols-2 gap-3">{n.gallery.map((image, index) => <img key={`${image}-${index}`} src={mediaUrl(image)} alt={`Gallery image ${index + 1}`} className="aspect-video w-full object-cover" />)}</div>}
      <div className="mt-6 border-t pt-4"><p className="mb-3 text-sm font-bold text-navy">Share this news</p><div className="flex flex-wrap gap-3"><a className="rounded bg-green-600 px-3 py-2 text-sm font-bold text-white" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${shareText}`}>WhatsApp</a><a className="rounded bg-blue-700 px-3 py-2 text-sm font-bold text-white" target="_blank" rel="noreferrer" href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(articleUrl)}`}>Facebook</a><a className="rounded bg-black px-3 py-2 text-sm font-bold text-white" target="_blank" rel="noreferrer" href={`https://x.com/intent/post?text=${shareText}`}>X</a>{youtubeUrl && <a className="rounded bg-red-600 px-3 py-2 text-sm font-bold text-white" target="_blank" rel="noreferrer" href={youtubeUrl}>YouTube</a>}</div>{youtubeUrl && <p className="mt-2 text-xs text-gray-500">YouTube opens the original video. The video can be watched above without leaving CT News.</p>}</div>
    </article>
  );
}
