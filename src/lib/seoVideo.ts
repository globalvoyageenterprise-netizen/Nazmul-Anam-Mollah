import type { VideoItem } from '../types';

/**
 * Normalizes raw YouTube upload titles into clean, search-engine-friendly titles
 * that preserve core keywords while stripping noisy channel tags/pipes/spam.
 */
export function formatSeoVideoTitle(rawTitle: string, channelTitle = 'Anamz Tech Zone'): string {
  const original = String(rawTitle || '').trim();
  if (!original) return `${channelTitle} Tech Tutorial`;

  let cleaned = original
    // Remove bracketed/piped short brand tags like |ATZ|, |Anamz Tech Zone|, [ATZ]
    .replace(/\|\s*(?:ATZ|Anamz\s*Tech\s*Zone)\s*\|?/gi, ' ')
    .replace(/\[\s*(?:ATZ|Anamz\s*Tech\s*Zone)\s*\]/gi, ' ')
    // Replace slashes between distinct phrases with readable separators
    .replace(/\s*\/\s*/g, ' – ')
    // Collapse repeated pipes, hyphens, exclamation marks, and spaces
    .replace(/[|]+/g, ' – ')
    .replace(/!{2,}/g, '!')
    .replace(/\s*[–—-]{2,}\s*/g, ' – ')
    .replace(/\s{2,}/g, ' ')
    .replace(/^[\s–—\-:|]+|[\s–—\-:|]+$/g, '')
    .trim();

  // Fix awkward spacing before punctuation
  cleaned = cleaned.replace(/\s+([?,.:!])/g, '$1');

  // If title is short and lacks channel context, enrich gently for brand SEO
  const lower = cleaned.toLowerCase();
  const brandLower = channelTitle.toLowerCase();
  if (cleaned.length < 44 && !lower.includes('anamz') && !lower.includes('nazmul')) {
    cleaned = `${cleaned} – ${channelTitle}`;
  } else if (cleaned.length > 96) {
    cleaned = cleaned.slice(0, 93).replace(/\s+\S*$/, '').trim() + '…';
  }

  return cleaned || original || `${brandLower} video guide`;
}

export function buildVideoSlug(title: string, videoId: string): string {
  const base = formatSeoVideoTitle(title)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 64);
  return base ? `${base}-${videoId}` : videoId;
}

export function buildVideosJsonLd(
  videos: VideoItem[],
  origin: string,
  channelName: string,
  channelUrl: string,
): Record<string, unknown> {
  const items = videos.slice(0, 20).map((v, idx) => {
    const seoTitle = formatSeoVideoTitle(v.title, channelName);
    const thumb =
      v.thumbnailUrl && /^https?:\/\//i.test(v.thumbnailUrl)
        ? v.thumbnailUrl
        : v.videoId
          ? `https://i.ytimg.com/vi/${encodeURIComponent(v.videoId)}/hqdefault.jpg`
          : '';
    return {
      '@type': 'ListItem',
      position: idx + 1,
      item: {
        '@type': 'VideoObject',
        name: seoTitle,
        description:
          (v.description || `${seoTitle} — step-by-step tech tutorial from ${channelName}.`).slice(
            0,
            260,
          ),
        thumbnailUrl: thumb ? [thumb] : undefined,
        uploadDate: v.publishedAt || new Date().toISOString().slice(0, 10),
        embedUrl: v.videoId
          ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.videoId)}`
          : undefined,
        contentUrl:
          v.youtubeUrl && /^https?:\/\//i.test(v.youtubeUrl) ? v.youtubeUrl : channelUrl,
        publisher: {
          '@type': 'Organization',
          name: channelName,
          url: origin,
        },
      },
    };
  });

  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `${channelName} – Tech Tutorials & Video Guides`,
    url: `${origin}/videos`,
    numberOfItems: items.length,
    itemListElement: items,
  };
}
