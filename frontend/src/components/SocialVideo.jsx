function embedUrl(value) {
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase().replace(/^www\./, '');
    if (host === 'youtu.be') return `https://www.youtube-nocookie.com/embed/${url.pathname.slice(1)}`;
    if (host === 'youtube.com' || host.endsWith('.youtube.com')) {
      const id = url.searchParams.get('v') || url.pathname.match(/^\/(?:shorts|embed)\/([^/]+)/)?.[1];
      return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
    }
    if (host === 'instagram.com' || host.endsWith('.instagram.com')) return `${url.href.replace(/\/$/, '')}/embed`;
    if (host === 'facebook.com' || host.endsWith('.facebook.com') || host === 'fb.watch') return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url.href)}&show_text=false`;
  } catch { /* Invalid links are rejected by the admin API. */ }
  return null;
}

export default function SocialVideo({ url }) {
  const source = embedUrl(url);
  if (!source) return <p className="mt-4 text-sm text-brand">This video link cannot be previewed. Paste a YouTube, Instagram, or Facebook video link.</p>;
  return <div className="mt-4 aspect-video overflow-hidden bg-black"><iframe className="h-full w-full" src={source} title="Embedded social video" allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share" allowFullScreen /></div>;
}
