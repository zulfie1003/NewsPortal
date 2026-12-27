import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { useSeo } from '../seo.js';
import Card from '../components/Card.jsx';
import { useLanguage } from '../language.jsx';
function Feed({ params, labels }) {
  const [feed, setFeed] = useState({ items: [] });
  const [error, setError] = useState(false);
  const busy = useRef(false), end = useRef();
  async function load() {
    if (busy.current || feed.cursor === null) return;
    busy.current = true; setError(false);
    try {
      const { data } = await axios.get('/api/news', { params: { ...params, cursor: feed.cursor } });
      setFeed((f) => ({ cursor: data.nextCursor, items: [...f.items, ...data.items.filter((n) => !f.items.some((o) => o._id === n._id))] }));
    } catch { setError(true); }
    busy.current = false;
  }
  useEffect(() => {
    if (feed.cursor === undefined) { load(); return; }
    const io = new IntersectionObserver(([e]) => e.isIntersecting && load());
    if (!error) io.observe(end.current);
    return () => io.disconnect();
  }, [feed.cursor, error]);
  return (<>
    <div className="grid sm:grid-cols-2 gap-4">{feed.items.map((n) => <Card key={n._id} n={n} />)}</div>
    <div ref={end} className="text-center py-4">
      {error && <p>{labels.t('loadError')}</p>}
      {feed.cursor === null ? <p>{feed.items.length ? labels.t('noMoreNews') : labels.t('noNews')}</p>
        : <button onClick={load} className="bg-navy text-white px-4 py-2">{labels.t('loadMore')}</button>}
    </div>
  </>);
}
export default function Listing({ title, params, seo = true }) {
  useSeo({ enabled: seo, title: title ? `${title} | CT News` : 'Latest News | CT News' });
  const { t, language } = useLanguage();
  const { name } = useParams();
  const p = params || { category: name };
  const filteredParams = { ...p, language };
  return <section><h1 className="text-2xl font-extrabold text-navy border-b-4 border-brand mb-4">{title || name}</h1><Feed key={JSON.stringify(filteredParams)} params={filteredParams} labels={{ t }} /></section>;
}
