import React, { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Play, RefreshCw, Search, Youtube } from 'lucide-react';
import { CmsSectionsRenderer, isValidCmsHex } from '../components/CmsSectionsRenderer';
import { SafeImage } from '../components/SharedUI';
import { useLanguage } from '../context/LanguageContext';
import { parseApiJson, syncYouTubeClientFallback } from '../lib/apiJson';
import { buildVideoSlug, buildVideosJsonLd, formatSeoVideoTitle } from '../lib/seoVideo';
import type { CmsPageSnapshot, VideoItem, VideosConfig } from '../types';

export function extractYouTubeId(input: string): string {
  const cleaned = input.trim();
  if (!cleaned) return '';
  if (/^[a-zA-Z0-9_-]{11}$/.test(cleaned)) return cleaned;
  const watchMatch = cleaned.match(/[?&]v=([a-zA-Z0-9_-]{6,20})/);
  if (watchMatch?.[1]) return watchMatch[1];
  const shortMatch = cleaned.match(/(?:youtu\.be|youtube\.com\/shorts|youtube\.com\/embed)\/([a-zA-Z0-9_-]{6,20})/);
  if (shortMatch?.[1]) return shortMatch[1];
  return '';
}

interface VideosPageProps {
  videosConfig: VideosConfig;
  onNavigate?: (path: string) => void;
  cmsPage?: CmsPageSnapshot;
}

const SAMPLE_PLACEHOLDER_IDS = new Set(['dQw4w9WgXcQ', 'ysz5S6PUM-U', 'jNQXAC9IVRw', 'aqz-KE-bpKQ']);

interface SyncedChannelInfo {
  title?: string;
  description?: string;
  avatarUrl?: string;
  handle?: string;
  channelUrl?: string;
}

export const VideosPage: React.FC<VideosPageProps> = ({ videosConfig, onNavigate, cmsPage }) => {
  const { lang, t } = useLanguage();
  const [liveFeedVideos, setLiveFeedVideos] = useState<VideoItem[]>([]);
  const [channelInfo, setChannelInfo] = useState<SyncedChannelInfo | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncNotice, setSyncNotice] = useState('');
  const [lastSyncedAt, setLastSyncedAt] = useState<string>(videosConfig.lastSyncedAt || '');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const channelDisplayName =
    channelInfo?.title || videosConfig.channelTitle || 'Anamz Tech Zone';

  const allVideos = useMemo(() => {
    const manualNonPlaceholder = (videosConfig.videos || []).filter(
      (v) => liveFeedVideos.length === 0 || !SAMPLE_PLACEHOLDER_IDS.has(v.videoId),
    );
    const merged = [...liveFeedVideos, ...manualNonPlaceholder];
    const seen = new Set<string>();
    return merged
      .filter((v) => {
        const key = v.videoId || v.id;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .map((v) => ({
        ...v,
        rawTitle: v.rawTitle || v.title,
        title: formatSeoVideoTitle(v.title, channelDisplayName),
      }));
  }, [liveFeedVideos, videosConfig.videos, channelDisplayName]);

  const [activeVideoId, setActiveVideoId] = useState<string>(
    allVideos[0]?.videoId || 'R10fGCkMEjw',
  );

  const handleSyncChannel = async (silent = false) => {
    setSyncing(true);
    if (!silent) setSyncNotice('');
    try {
      const channelUrl = videosConfig.channelUrl || '';
      const handle = videosConfig.channelHandle || '@anamztechzone';
      const params = new URLSearchParams();
      if (channelUrl) params.set('url', channelUrl);
      if (handle) params.set('handle', handle);
      const res = await fetch(`/api/youtube/channel?${params.toString()}`);
      const parsed = await parseApiJson<{
        ok?: boolean;
        channelHandle?: string;
        channelUrl?: string;
        channelInfo?: SyncedChannelInfo;
        videos?: VideoItem[];
      }>(res);

      let data = parsed.ok ? parsed.data : null;
      if (!data || !data.ok || !Array.isArray(data.videos) || data.videos.length === 0) {
        const clientSync = await syncYouTubeClientFallback(channelUrl, handle);
        if (clientSync) {
          data = clientSync;
        }
      }

      if (data?.channelInfo) {
        setChannelInfo(data.channelInfo);
      }
      if (data?.ok && Array.isArray(data.videos) && data.videos.length > 0) {
        setLiveFeedVideos(data.videos);
        setActiveVideoId((prev) => prev || data.videos![0].videoId);
        setLastSyncedAt(new Date().toISOString());
        const label = data.channelInfo?.title || data.channelHandle || handle;
        if (!silent) {
          setSyncNotice(
            t(
              `${label} চ্যানেল থেকে সর্বশেষ ${data.videos.length}টি ভিডিও সিংক হয়েছে।`,
              `Synced ${data.videos.length} latest uploads from ${label}.`,
            ),
          );
        }
      } else if (!silent) {
        setSyncNotice(
          t(
            `${handle}-এর সংরক্ষিত ভিডিও তালিকা দেখানো হচ্ছে।`,
            `Showing saved video catalog for ${handle}.`,
          ),
        );
      }
    } catch {
      const clientSync = await syncYouTubeClientFallback(
        videosConfig.channelUrl || '',
        videosConfig.channelHandle || '@anamztechzone',
      );
      if (clientSync && clientSync.videos.length > 0) {
        if (clientSync.channelInfo) setChannelInfo(clientSync.channelInfo);
        setLiveFeedVideos(clientSync.videos);
        setActiveVideoId(clientSync.videos[0].videoId);
        if (!silent) {
          const label = clientSync.channelInfo?.title || videosConfig.channelHandle || '@anamztechzone';
          setSyncNotice(
            t(
              `${label} চ্যানেল থেকে সর্বশেষ ${clientSync.videos.length}টি ভিডিও সিংক হয়েছে।`,
              `Synced ${clientSync.videos.length} latest uploads from ${label}.`,
            ),
          );
        }
      } else if (!silent) {
        const handleLabel = videosConfig.channelHandle || '@anamztechzone';
        setSyncNotice(
          t(
            `${handleLabel}-এর সংরক্ষিত ভিডিও তালিকা দেখানো হচ্ছে।`,
            `Showing saved video catalog for ${handleLabel}.`,
          ),
        );
      }
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    handleSyncChannel(true);
    const autoSyncTimer = window.setInterval(() => {
      handleSyncChannel(true);
    }, 10 * 60 * 1000);
    return () => window.clearInterval(autoSyncTimer);
  }, [videosConfig.channelUrl, videosConfig.channelHandle]);

  useEffect(() => {
    if (allVideos.length === 0 || typeof document === 'undefined') return;
    const origin = window.location.origin;
    const channelLink =
      /^https?:\/\//i.test(videosConfig.channelUrl || '')
        ? videosConfig.channelUrl
        : channelInfo?.channelUrl || 'https://www.youtube.com/@anamztechzone';
    const jsonLd = buildVideosJsonLd(allVideos, origin, channelDisplayName, channelLink);
    let script = document.querySelector<HTMLScriptElement>('script[data-videos-jsonld="true"]');
    if (!script) {
      script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-videos-jsonld', 'true');
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(jsonLd);
    return () => {
      script?.remove();
    };
  }, [allVideos, channelDisplayName, videosConfig.channelUrl, channelInfo?.channelUrl]);

  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    allVideos.forEach((v) => {
      if (v.category) set.add(v.category);
    });
    return Array.from(set);
  }, [allVideos]);

  const filteredVideos = useMemo(() => {
    return allVideos.filter((v) => {
      const matchesCat = selectedCategory === 'All' || v.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        v.title.toLowerCase().includes(q) ||
        v.description.toLowerCase().includes(q) ||
        v.category.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [allVideos, selectedCategory, searchQuery]);

  const activeVideo =
    allVideos.find((v) => v.videoId === activeVideoId) || filteredVideos[0] || allVideos[0];

  const safeChannelUrl = /^https?:\/\//i.test(videosConfig.channelUrl || '')
    ? videosConfig.channelUrl
    : channelInfo?.channelUrl || 'https://www.youtube.com/@anamztechzone';

  const displayHandle =
    channelInfo?.handle || videosConfig.channelHandle || '@anamztechzone';
  const displayAvatar = channelInfo?.avatarUrl || videosConfig.channelAvatar || '';
  const displayTitle =
    (lang === 'bn' ? cmsPage?.titleBn || cmsPage?.titleEn : cmsPage?.titleEn) ||
    videosConfig.sectionTitle ||
    (channelInfo?.title
      ? `${channelInfo.title} · ${t('ভিডিও চ্যানেল', 'Video Channel')}`
      : t('ভিডিও চ্যানেল', 'Video Channel'));
  const displaySubtitle =
    (lang === 'bn' ? cmsPage?.subtitleBn || cmsPage?.subtitleEn : cmsPage?.subtitleEn) ||
    videosConfig.sectionSubtitle ||
    channelInfo?.description ||
    '';

  const pageStyle: React.CSSProperties = {};
  if (isValidCmsHex(cmsPage?.backgroundColor)) pageStyle.backgroundColor = cmsPage!.backgroundColor;
  if (isValidCmsHex(cmsPage?.textColor)) pageStyle.color = cmsPage!.textColor;

  return (
    <div style={pageStyle} className="max-w-7xl mx-auto px-6 py-16 space-y-12">
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-4 max-w-3xl">
          <div className="flex items-center gap-3">
            {displayAvatar && (
              <div className="w-11 h-11 rounded-full overflow-hidden border theme-border-strong shrink-0 theme-surface-muted">
                <SafeImage
                  src={displayAvatar}
                  alt={channelInfo?.title || displayHandle}
                  className="w-full h-full object-cover"
                  fallbackTitle={displayHandle}
                />
              </div>
            )}
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium brand-text-accent">
              <span>{t('ইউটিউব চ্যানেল', 'YouTube Channel')}</span>
              <span aria-hidden="true">&middot;</span>
              <span>{channelInfo?.title || videosConfig.channelTitle || displayHandle}</span>
              <span aria-hidden="true">&middot;</span>
              <span>{displayHandle}</span>
            </div>
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-bold theme-text-primary tracking-tight text-balance">
            {displayTitle}
          </h1>
          <p className="text-base theme-text-secondary leading-relaxed">
            {displaySubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleSyncChannel(false)}
            disabled={syncing}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl brand-btn-secondary text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
            <span>{syncing ? t('ফিড সিংক হচ্ছে...', 'Syncing Feed...') : t('চ্যানেল ফিড রিফ্রেশ', 'Refresh Channel Feed')}</span>
          </button>

          <a
            href={safeChannelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl brand-btn-primary text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <Youtube className="w-4 h-4" />
            <span>{t(`${displayHandle} ভিজিট করুন`, `Visit ${displayHandle}`)}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs theme-text-muted">
        <span>
          {t(
            'অটো-সিংক চালু: প্রতি ১০ মিনিট পর পর YouTube থেকে স্বয়ংক্রিয়ভাবে আপডেট হয়',
            'Auto-sync active: updates automatically from YouTube every 10 minutes',
          )}
          {lastSyncedAt
            ? ` · ${t('সর্বশেষ সিংক:', 'Last synced:')} ${new Date(lastSyncedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
            : ''}
        </span>
        {syncNotice && <span className="font-medium brand-text-accent">{syncNotice}</span>}
      </div>

      {/* Featured Interactive Video Player */}
      {activeVideo && (
        <section className="rounded-3xl border theme-border theme-surface-solid overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-8 bg-slate-950 aspect-video relative">
            {activeVideo.videoId && /^[a-zA-Z0-9_-]{6,20}$/.test(activeVideo.videoId) ? (
              <iframe
                key={activeVideo.videoId}
                src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(activeVideo.videoId)}?rel=0`}
                title={activeVideo.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full border-0"
              />
            ) : (
              <SafeImage
                src={activeVideo.thumbnailUrl}
                alt={activeVideo.title}
                className="w-full h-full object-cover"
                fallbackTitle={activeVideo.title}
              />
            )}
          </div>

          <div className="lg:col-span-4 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs theme-text-muted">
                <span className="brand-text-accent font-semibold">{activeVideo.category}</span>
                <span aria-hidden="true">&middot;</span>
                <span className="font-mono-tabular">{activeVideo.duration}</span>
                {activeVideo.publishedAt && (
                  <>
                    <span aria-hidden="true">&middot;</span>
                    <span>{activeVideo.publishedAt}</span>
                  </>
                )}
              </div>

              <h2 className="font-display text-xl sm:text-2xl font-bold theme-text-primary leading-snug text-balance">
                {activeVideo.title}
              </h2>

              <p className="text-sm theme-text-secondary leading-relaxed">
                {activeVideo.description}
              </p>
            </div>

            <div className="pt-4 border-t theme-border flex flex-wrap gap-3">
              <a
                href={
                  /^https?:\/\//i.test(activeVideo.youtubeUrl)
                    ? activeVideo.youtubeUrl
                    : safeChannelUrl
                }
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl brand-btn-primary text-xs font-semibold transition-colors"
              >
                <Play className="w-3.5 h-3.5" />
                <span>{t('ইউটিউবে দেখুন', 'Watch on YouTube')}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </section>
      )}

      {/* Search & Category Filter */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 border-y theme-border py-5">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === cat
                  ? 'brand-btn-primary'
                  : 'theme-text-secondary hover:opacity-80'
              }`}
            >
              {cat === 'All' && lang === 'bn' ? 'সবগুলো' : cat}
            </button>
          ))}
        </div>

        <div className="relative md:w-72">
          <Search className="w-4 h-4 theme-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('ভিডিও খুঁজুন...', 'Search videos...')}
            aria-label={t('চ্যানেল ভিডিও খুঁজুন', 'Search channel videos')}
            className="w-full pl-10 pr-4 py-2 rounded-xl border theme-input text-sm"
          />
        </div>
      </div>

      {/* Video Catalog Grid */}
      {filteredVideos.length === 0 ? (
        <div className="rounded-2xl border theme-border theme-surface-solid p-10 text-center text-sm theme-text-muted">
          {t(
            'আপনার ফিল্টারের সাথে কোনো ভিডিও মিলেনি। সার্চ মুছে ফেলুন অথবা সবগুলো নির্বাচন করুন।',
            'No videos matched your filter. Try clearing the search or selecting All.',
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filteredVideos.map((video) => {
            const isActive = activeVideo?.videoId === video.videoId;
            return (
              <article
                key={video.id}
                id={buildVideoSlug(video.title, video.videoId)}
                className={`group rounded-2xl border theme-surface-solid overflow-hidden flex flex-col justify-between transition-all ${
                  isActive
                    ? 'border-[var(--brand-accent)] ring-2 ring-[var(--brand-accent-soft)]'
                    : 'theme-border hover:border-[var(--brand-accent)]'
                }`}
              >
                <div>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveVideoId(video.videoId);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="block w-full aspect-video relative overflow-hidden bg-slate-900 text-left"
                  >
                    <SafeImage
                      src={video.thumbnailUrl}
                      alt={video.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      fallbackTitle={video.title}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent flex items-center justify-center">
                      <span className="w-12 h-12 rounded-full brand-btn-primary flex items-center justify-center shadow-lg">
                        <Play className="w-5 h-5 ml-0.5" />
                      </span>
                    </div>
                  </button>

                  <div className="p-6 space-y-2.5">
                    <div className="flex items-center gap-2 text-xs theme-text-muted">
                      <span className="brand-text-accent font-semibold">{video.category}</span>
                      <span aria-hidden="true">&middot;</span>
                      <span className="font-mono-tabular">{video.duration}</span>
                      {video.publishedAt && (
                        <>
                          <span aria-hidden="true">&middot;</span>
                          <span>{video.publishedAt}</span>
                        </>
                      )}
                    </div>
                    <h3 className="font-display text-base font-bold theme-text-primary leading-snug">
                      {video.title}
                    </h3>
                    <p className="text-sm theme-text-secondary line-clamp-2 leading-relaxed">
                      {video.description}
                    </p>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-3 border-t theme-border flex items-center justify-between text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveVideoId(video.videoId);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="brand-text-accent hover:underline inline-flex items-center gap-1.5"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>{isActive ? t('এখন চলছে', 'Now Playing') : t('এখানে চালান', 'Play Here')}</span>
                  </button>
                  <a
                    href={
                      /^https?:\/\//i.test(video.youtubeUrl) ? video.youtubeUrl : safeChannelUrl
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="theme-text-secondary hover:opacity-80 inline-flex items-center gap-1"
                  >
                    <span>YouTube</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {cmsPage?.sections && cmsPage.sections.length > 0 && (
        <section className="border-t theme-border pt-10">
          <CmsSectionsRenderer
            sections={cmsPage.sections}
            containerWidth={cmsPage.containerWidth}
            defaultSpacing={cmsPage.spacing}
            onNavigate={onNavigate || (() => {})}
          />
        </section>
      )}
    </div>
  );
};
