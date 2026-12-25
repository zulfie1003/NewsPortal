import { useEffect, useState } from 'react';
import axios from 'axios';
import { useLanguage } from './language.jsx';
export default function useGet(url, params) {
  const { t } = useLanguage();
  const key = url + JSON.stringify(params || {});
  const [state, set] = useState({});
  useEffect(() => {
    const c = new AbortController();
    set({});
    axios.get(url, { params, signal: c.signal }).then((r) => set({ data: r.data }))
      .catch((e) => !axios.isCancel(e) && set({ error: t('loadError') }));
    return () => c.abort();
  }, [key]);
  return state;
}
