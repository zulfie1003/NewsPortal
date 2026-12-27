import { useEffect } from 'react';

const defaultDescription = 'CT News delivers reliable, timely news from India and around the world.';

function setMeta(attribute, key, content) {
  if (!content) return;
  let element = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

function setCanonical(url) {
  let element = document.head.querySelector('link[rel="canonical"]');
  if (!element) {
    element = document.createElement('link');
    element.setAttribute('rel', 'canonical');
    document.head.appendChild(element);
  }
  element.setAttribute('href', url);
}

export function useSeo({ enabled = true, title = 'CT News | India and World News', description = defaultDescription, image = '', type = 'website', schema } = {}) {
  useEffect(() => {
    if (!enabled) return undefined;
    const canonical = window.location.href.split('#')[0];
    document.title = title;
    document.documentElement.lang = title.match(/[\u0900-\u097F]/) ? 'hi' : 'en';
    setCanonical(canonical);
    setMeta('name', 'description', description);
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:type', type);
    setMeta('property', 'og:url', canonical);
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);
    if (image) {
      setMeta('property', 'og:image', image);
      setMeta('name', 'twitter:image', image);
    }
    let data = document.head.querySelector('#ct-news-structured-data');
    if (schema) {
      if (!data) {
        data = document.createElement('script');
        data.id = 'ct-news-structured-data';
        data.type = 'application/ld+json';
        document.head.appendChild(data);
      }
      data.textContent = JSON.stringify(schema);
    } else if (data) data.remove();
    return undefined;
  }, [enabled, title, description, image, type, schema]);
}
