import { Link } from 'react-router-dom';
import useGet from '../useGet.js';
import { useLanguage } from '../language.jsx';

export default function LiveTv() {
  const { t } = useLanguage();
  const { data = { items: [] }, error } = useGet('/api/news', { format: 'live' });
  const live = data.items;
  return <section><h1 className="border-b-4 border-brand text-2xl font-extrabold text-navy">{t('liveTv')}</h1>
    <p className="my-4 text-gray-600">{t('liveDescription')}</p>
    {error && <p>{error}</p>}
    {!error && live.length === 0 && <p>{t('noLive')}</p>}
    <div className="grid gap-6 md:grid-cols-2">{live.map((item) => <article key={item._id} className="overflow-hidden rounded border bg-white shadow-sm">
      {item.video && <video controls className="aspect-video w-full bg-black" src={item.video}>Your browser cannot play this stream.</video>}
      <div className="p-4"><span className="rounded bg-brand px-2 py-1 text-xs font-bold text-white">LIVE</span><Link className="mt-3 block text-xl font-bold hover:text-brand" to={`/news/${item.slug}`}>{item.title}</Link><p className="mt-1 text-gray-600">{item.summary}</p></div>
    </article>)}</div>
  </section>;
}
