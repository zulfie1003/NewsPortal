import { useState } from 'react';
import { useSeo } from '../seo.js';
import Card from '../components/Card.jsx';
import useGet from '../useGet.js';
import Listing from './Listing.jsx';
import { useLanguage } from '../language.jsx';
const states = 'Andhra Pradesh,Arunachal Pradesh,Assam,Bihar,Chhattisgarh,Goa,Gujarat,Haryana,Himachal Pradesh,Jharkhand,Karnataka,Kerala,Madhya Pradesh,Maharashtra,Manipur,Meghalaya,Mizoram,Nagaland,Odisha,Punjab,Rajasthan,Sikkim,Tamil Nadu,Telangana,Tripura,Uttar Pradesh,Uttarakhand,West Bengal,Andaman and Nicobar Islands,Chandigarh,Dadra and Nagar Haveli and Daman and Diu,Delhi,Jammu and Kashmir,Ladakh,Lakshadweep,Puducherry'.split(',');
export default function Home() {
  useSeo();
  const { t } = useLanguage();
  const [tab, setTab] = useState('India');
  const [state, setState] = useState('');
  const featured = useGet('/api/news/featured');
  const trending = useGet('/api/news/trending');
  const side = useGet('/api/news', tab === 'World' ? { world: 1 } : state ? { state } : { country: 'India' });
  const [top, ...rest] = featured.data || [];
  return (
    <div className="grid gap-6 lg:grid-cols-[23fr_52fr_25fr]">
      <div className="lg:order-2 min-w-0 space-y-4">
        {featured.error && <p>{featured.error}</p>}
        {top && <Card n={top} big />}
        <div className="grid sm:grid-cols-3 gap-3">{rest.slice(0, 3).map((n) => <Card key={n._id} n={n} />)}</div>
        <Listing title={t('latestNews')} params={{}} seo={false} />
      </div>
      <aside className="lg:order-1 space-y-3">
        <h2 className="text-xl font-extrabold text-navy border-b-4 border-brand">{t('featured')}</h2>
        {trending.data?.map((n) => <Card key={n._id} n={n} small />)}
      </aside>
      <aside className="lg:order-3 space-y-3">
        <div className="flex">{['World', 'India'].map((tabName) => <button key={tabName} aria-pressed={tab === tabName} onClick={() => setTab(tabName)} className={`flex-1 py-2 font-bold ${tab === tabName ? 'bg-brand text-white' : 'bg-gray-100'}`}>{tabName === 'World' ? t('world') : t('india')}</button>)}</div>
        {tab === 'India' && <label className="block">{t('chooseState')}
          <select value={state} onChange={(e) => setState(e.target.value)} className="w-full border p-2"><option value="">{t('allIndia')}</option>{states.map((s) => <option key={s}>{s}</option>)}</select></label>}
        {side.error && <p>{side.error}</p>}
        {side.data?.items.length === 0 && <p>{t('noNews')}</p>}
        {side.data?.items.map((n) => <Card key={n._id} n={n} small />)}
      </aside>
    </div>
  );
}
