import { Link, useLocation } from 'react-router-dom';
import SocialVideo from '../components/SocialVideo.jsx';
import { useLanguage } from '../language.jsx';
import { mediaUrl } from '../mediaUrl.js';

export default function AdminPreview() {
  const { state } = useLocation();
  const { language, t } = useLanguage();
  const article = state?.article;
  if (!article) return <p>{t('previewUnavailable')} <Link className="text-brand underline" to="/wp-admin/articles">{t('backToArticles')}</Link></p>;
  const gallery = article.gallery.split('\n').map((image) => image.trim()).filter(Boolean);
  return <section className="mx-auto max-w-3xl"><div className="mb-5 flex items-center justify-between rounded border border-amber-300 bg-amber-50 px-4 py-3"><p className="font-semibold text-amber-900">{t('previewNotice')}</p><Link to="/wp-admin/articles/new" className="text-navy underline">{t('returnToEditor')}</Link></div>
    <article className="text-lg"><h1 className="text-3xl font-extrabold text-navy">{article.title || t('newArticle')}</h1>{article.summary && <p>{article.summary}</p>}<p className="my-2 text-sm text-gray-500">{[article.author, new Date().toLocaleString(language === 'hi' ? 'hi-IN' : 'en-IN'), article.category, article.district, article.state, article.country].filter(Boolean).join(', ')}</p>
      {article.featuredImage && <img src={mediaUrl(article.featuredImage)} alt="Preview" className="w-full" />}{article.content && <div className="mt-4 whitespace-pre-line">{article.content}</div>}{article.video && <SocialVideo url={article.video} />}{gallery.length > 0 && <div className="mt-4 grid grid-cols-2 gap-3">{gallery.map((image, index) => <img key={`${image}-${index}`} src={mediaUrl(image)} alt={`Gallery preview ${index + 1}`} className="aspect-video w-full object-cover" />)}</div>}</article>
  </section>;
}
