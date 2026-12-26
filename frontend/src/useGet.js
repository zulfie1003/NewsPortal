import { useEffect, useState } from 'react';
import axios from 'axios';
import { useLanguage } from './language.jsx';
export default function useGet(url, params) {
  const { t, language } = useLanguage();
  const requestParams = url.startsWith('/api/news') ? { ...(params || {}), language } : params;
  const key = url + JSON.stringify(requestParams || {});
  const [state, set] = useState({});
  useEffect(() => {
    const c = new AbortController();
    set({});
    axios.get(url, { params: requestParams, signal: c.signal }).then((r) => set({ data: r.data }))
      .catch((e) => !axios.isCancel(e) && set({ error: t('loadError') }));
    return () => c.abort();
  }, [key]);
  return state;
}
