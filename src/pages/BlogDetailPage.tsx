import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Check,
  ChevronRight,
  Clock,
  Copy,
  ExternalLink,
  MessageSquare,
  Send,
  Share2,
} from 'lucide-react';
import { SafeImage } from '../components/SharedUI';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import {
  fetchCommentsForPost,
  submitBlogComment,
  toggleUserSavedItem,
} from '../services/dataService';
import type { BlogCommentItem, BlogPostItem } from '../types';

interface BlogDetailPageProps {
  post: BlogPostItem;
  allPosts: BlogPostItem[];
  bookmarkedPostIds: string[];
  onBookmarkChange: (postId: string, saved: boolean) => void;
  onNavigate: (path: string) => void;
}

function isSafeArticleUrl(raw?: string): boolean {
  if (!raw) return false;
  const url = raw.trim();
  if (!url) return false;
  if (url.startsWith('/') && !url.startsWith('//')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function formatCommentDate(createdAt: unknown, lang: 'en' | 'bn'): string {
  if (!createdAt) return lang === 'bn' ? 'এইমাত্র' : 'Just now';
  try {
    let d: Date | null = null;
    if (typeof createdAt === 'number') d = new Date(createdAt);
    else if (typeof createdAt === 'string') d = new Date(createdAt);
    else if (
      typeof createdAt === 'object' &&
      createdAt !== null &&
      'toDate' in createdAt &&
      typeof (createdAt as { toDate?: () => Date }).toDate === 'function'
    ) {
      d = (createdAt as { toDate: () => Date }).toDate();
    }
    if (!d || Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return '';
  }
}

function getInitials(name: string): string {
  return (name || 'R')
    .trim()
    .split(/\s+/)
    .map((p) => p[0] || '')
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

// Safely parses inline markdown tokens: linked images, standalone images, links, bold, italic
function renderInlineTokens(
  text: string,
  onNavigate: (path: string) => void,
  keyPrefix: string,
): React.ReactNode[] {
  const tokenRegex =
    /(\[!\[[^\]]*\]\([^)]+\)\]\([^)]+\)|!\[[^\]]*\]\([^)]+\)|\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  const parts = text.split(tokenRegex);
  return parts.map((part, idx) => {
    const key = `${keyPrefix}_${idx}`;
    if (!part) return null;

    // Linked image: [![alt](imgUrl)](targetUrl)
    const linkedImg = part.match(/^\[!\[([^\]]*)\]\(([^)]+)\)\]\(([^)]+)\)$/);
    if (linkedImg) {
      const [, alt, imgUrl, targetUrl] = linkedImg;
      if (!isSafeArticleUrl(imgUrl)) return null;
      const safeTarget = isSafeArticleUrl(targetUrl);
      const imageEl = (
        <span className="block rounded-2xl overflow-hidden border theme-border theme-surface-muted my-2">
          <SafeImage
            src={imgUrl.trim()}
            alt={alt || 'Article visual'}
            className="w-full h-auto max-h-[480px] object-cover hover:scale-[1.015] transition-transform duration-300"
            fallbackTitle={alt || 'Article image'}
          />
        </span>
      );
      if (!safeTarget) return <React.Fragment key={key}>{imageEl}</React.Fragment>;
      const isInternal = targetUrl.trim().startsWith('/') && !targetUrl.trim().startsWith('//');
      return isInternal ? (
        <a
          key={key}
          href={targetUrl.trim()}
          onClick={(e) => {
            e.preventDefault();
            onNavigate(targetUrl.trim());
          }}
          className="block group focus:outline-none"
        >
          {imageEl}
          {alt && (
            <span className="inline-flex items-center gap-1 text-xs theme-text-muted group-hover:text-[var(--brand-accent-text)] mt-1">
              <span>{alt}</span>
              <ExternalLink className="w-3 h-3" />
            </span>
          )}
        </a>
      ) : (
        <a
          key={key}
          href={targetUrl.trim()}
          target="_blank"
          rel="noopener noreferrer"
          className="block group focus:outline-none"
        >
          {imageEl}
          {alt && (
            <span className="inline-flex items-center gap-1 text-xs theme-text-muted group-hover:text-[var(--brand-accent-text)] mt-1">
              <span>{alt}</span>
              <ExternalLink className="w-3 h-3" />
            </span>
          )}
        </a>
      );
    }

    // Standalone image: ![alt](imgUrl)
    const imgMatch = part.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imgMatch) {
      const [, alt, imgUrl] = imgMatch;
      if (!isSafeArticleUrl(imgUrl)) return null;
      return (
        <figure key={key} className="my-2 space-y-1.5">
          <div className="rounded-2xl overflow-hidden border theme-border theme-surface-muted">
            <SafeImage
              src={imgUrl.trim()}
              alt={alt || 'Article visual'}
              className="w-full h-auto max-h-[480px] object-cover"
              fallbackTitle={alt || 'Article image'}
            />
          </div>
          {alt && <figcaption className="text-xs theme-text-muted">{alt}</figcaption>}
        </figure>
      );
    }

    // Hyperlink: [label](targetUrl)
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const [, label, targetUrl] = linkMatch;
      if (!isSafeArticleUrl(targetUrl)) return <span key={key}>{label}</span>;
      const cleanHref = targetUrl.trim();
      const isInternal = cleanHref.startsWith('/') && !cleanHref.startsWith('//');
      return isInternal ? (
        <a
          key={key}
          href={cleanHref}
          onClick={(e) => {
            e.preventDefault();
            onNavigate(cleanHref);
          }}
          className="font-semibold brand-text-accent underline underline-offset-4 hover:opacity-80"
        >
          {label}
        </a>
      ) : (
        <a
          key={key}
          href={cleanHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-semibold brand-text-accent underline underline-offset-4 hover:opacity-80"
        >
          <span>{label}</span>
          <ExternalLink className="w-3 h-3 shrink-0" />
        </a>
      );
    }

    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={key} className="font-semibold theme-text-primary">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return (
        <em key={key} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={key}>{part}</React.Fragment>;
  });
}

// Safe markdown block renderer avoiding raw HTML injection
const ArticleContentRenderer: React.FC<{
  content: string;
  onNavigate: (path: string) => void;
}> = ({ content, onNavigate }) => {
  const blocks = useMemo(() => content.split(/\n{2,}/), [content]);

  return (
    <div className="space-y-6 text-base theme-text-secondary leading-[1.8] max-w-[72ch]">
      {blocks.map((block, idx) => {
        const trimmed = block.trim();
        if (!trimmed) return null;

        // Linked image or standalone image block
        if (/^\[!\[[^\]]*\]\([^)]+\)\]\([^)]+\)$/.test(trimmed) || /^!\[[^\]]*\]\([^)]+\)$/.test(trimmed)) {
          return (
            <div key={idx} className="py-2">
              {renderInlineTokens(trimmed, onNavigate, `img_${idx}`)}
            </div>
          );
        }

        if (trimmed.startsWith('### ')) {
          return (
            <h3
              key={idx}
              className="font-display text-xl font-bold theme-text-primary pt-4"
            >
              {renderInlineTokens(trimmed.slice(4), onNavigate, `h3_${idx}`)}
            </h3>
          );
        }
        if (trimmed.startsWith('## ')) {
          return (
            <h2
              key={idx}
              className="font-display text-2xl font-bold theme-text-primary pt-6"
            >
              {renderInlineTokens(trimmed.slice(3), onNavigate, `h2_${idx}`)}
            </h2>
          );
        }
        if (trimmed.startsWith('# ')) {
          return (
            <h2
              key={idx}
              className="font-display text-2xl font-bold theme-text-primary pt-6"
            >
              {renderInlineTokens(trimmed.slice(2), onNavigate, `h1_${idx}`)}
            </h2>
          );
        }
        if (trimmed.startsWith('> ')) {
          return (
            <blockquote
              key={idx}
              className="rounded-2xl border theme-border theme-surface-muted px-6 py-4 italic theme-text-primary"
            >
              {renderInlineTokens(trimmed.slice(2), onNavigate, `bq_${idx}`)}
            </blockquote>
          );
        }
        const lines = trimmed.split('\n');
        if (lines.every((l) => l.trim().startsWith('- ') || l.trim().startsWith('* '))) {
          return (
            <ul key={idx} className="list-disc pl-6 space-y-2.5">
              {lines.map((l, li) => (
                <li key={li}>
                  {renderInlineTokens(l.trim().slice(2), onNavigate, `ul_${idx}_${li}`)}
                </li>
              ))}
            </ul>
          );
        }
        if (lines.every((l) => /^\d+\.\s/.test(l.trim()))) {
          return (
            <ol key={idx} className="list-decimal pl-6 space-y-2.5">
              {lines.map((l, li) => (
                <li key={li}>
                  {renderInlineTokens(
                    l.trim().replace(/^\d+\.\s/, ''),
                    onNavigate,
                    `ol_${idx}_${li}`,
                  )}
                </li>
              ))}
            </ol>
          );
        }
        return <p key={idx}>{renderInlineTokens(trimmed, onNavigate, `p_${idx}`)}</p>;
      })}
    </div>
  );
};

export const BlogDetailPage: React.FC<BlogDetailPageProps> = ({
  post,
  allPosts,
  bookmarkedPostIds,
  onBookmarkChange,
  onNavigate,
}) => {
  const { user } = useAuth();
  const { lang, t } = useLanguage();
  const [comments, setComments] = useState<BlogCommentItem[]>([]);
  const [commentText, setCommentText] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [commentStatus, setCommentStatus] = useState<'idle' | 'submitting' | 'sent' | 'error'>('idle');
  const [commentError, setCommentError] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);

  const isBookmarked = bookmarkedPostIds.includes(post.id);

  const getTitle = (p: BlogPostItem) =>
    lang === 'bn' ? p.titleBn || p.title : p.titleEn || p.title;
  const getExcerpt = (p: BlogPostItem) =>
    lang === 'bn' ? p.excerptBn || p.excerpt : p.excerptEn || p.excerpt;
  const getContent = (p: BlogPostItem) =>
    lang === 'bn' ? p.contentBn || p.content : p.contentEn || p.content;
  const getCategory = (p: BlogPostItem) =>
    lang === 'bn' ? p.categoryBn || p.category : p.categoryEn || p.category;

  const displayTitle = getTitle(post);
  const displayExcerpt = getExcerpt(post);
  const displayContent = getContent(post);
  const displayCategory = getCategory(post);
  const safeHeroLink = isSafeArticleUrl(post.featuredImageLink)
    ? post.featuredImageLink!.trim()
    : '';

  const postTypeLabel =
    post.postType === 'news'
      ? t('আইটি নিউজ', 'IT News')
      : post.postType === 'guide'
        ? t('টেকনিক্যাল গাইড', 'Technical Guide')
        : post.postType === 'islamic'
          ? t('ইসলামিক গবেষণা', 'Islamic Research')
          : t('আর্টিকেল', 'Article');

  useEffect(() => {
    let active = true;
    fetchCommentsForPost(post.id, user?.role === 'admin', user?.uid).then((list) => {
      if (active) setComments(list);
    });
    return () => {
      active = false;
    };
  }, [post.id, user?.role, user?.uid]);

  const relatedPosts = useMemo(
    () =>
      allPosts
        .filter((p) => p.id !== post.id && p.status === 'published')
        .slice(0, 3),
    [allPosts, post.id],
  );

  const handleToggleBookmark = async () => {
    if (!user) return;
    if (user.authSource === 'firebase') {
      await toggleUserSavedItem(
        user.uid,
        'bookmarks',
        {
          itemId: post.id,
          title: displayTitle,
          slug: post.slug,
          category: displayCategory,
          image: post.featuredImage,
        },
        isBookmarked,
      );
    }
    onBookmarkChange(post.id, !isBookmarked);
  };

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const text = commentText.trim();
    if (text.length < 3) {
      setCommentStatus('error');
      setCommentError(t('অনুগ্রহ করে কমপক্ষে ৩টি অক্ষর লিখুন।', 'Please write at least 3 characters.'));
      return;
    }
    setCommentStatus('submitting');
    setCommentError('');
    try {
      const formattedContent = replyingTo ? `@${replyingTo}: ${text}` : text;
      if (user.authSource === 'firebase') {
        await submitBlogComment({
          postId: post.id,
          postSlug: post.slug,
          authorUid: user.uid,
          authorName: user.displayName,
          content: formattedContent,
        });
      }
      setComments((prev) => [
        {
          id: `local_${Date.now()}`,
          postId: post.id,
          postSlug: post.slug,
          authorUid: user.uid,
          authorName: user.displayName,
          content: formattedContent,
          status: 'pending',
          createdAt: Date.now(),
        },
        ...prev,
      ]);
      setCommentText('');
      setReplyingTo(null);
      setCommentStatus('sent');
    } catch {
      setCommentStatus('error');
      setCommentError(
        t(
          'মন্তব্য জমা দেওয়া যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।',
          'Could not submit comment. Ensure your email is verified.',
        ),
      );
    }
  };

  const shareUrl = typeof window !== 'undefined' ? encodeURIComponent(window.location.href) : '';
  const shareTitle = encodeURIComponent(displayTitle);

  const heroImageBlock = (
    <div className="relative rounded-3xl overflow-hidden border theme-border theme-surface-muted aspect-[16/9] group">
      <SafeImage
        src={post.featuredImage}
        alt={post.imageAlt || displayTitle}
        loading="eager"
        className="w-full h-full object-cover group-hover:scale-[1.015] transition-transform duration-300"
        fallbackTitle={displayTitle}
      />
      {safeHeroLink && (
        <span className="absolute bottom-3 right-3 px-3 py-1.5 rounded-xl bg-slate-950/75 text-white text-xs font-medium backdrop-blur-md inline-flex items-center gap-1.5 border border-white/20">
          <ExternalLink className="w-3.5 h-3.5" />
          <span>{t('লিংক খুলুন', 'Open Linked Resource')}</span>
        </span>
      )}
    </div>
  );

  return (
    <article className="max-w-4xl mx-auto px-6 py-12 space-y-10">
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs theme-text-muted">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
          className="hover:opacity-80"
        >
          {t('হোম', 'Home')}
        </a>
        <ChevronRight className="w-3.5 h-3.5" />
        <a
          href="/blog"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/blog');
          }}
          className="hover:opacity-80"
        >
          {t('ব্লগ ও নিউজ', 'Journal & IT News')}
        </a>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="theme-text-primary truncate max-w-[240px]">
          {displayTitle}
        </span>
      </nav>

      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onNavigate('/blog')}
          className="inline-flex items-center gap-2 text-sm font-medium theme-text-secondary hover:opacity-80"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t('সবগুলো আর্টিকেল ও নিউজ', 'All Articles & News')}</span>
        </button>

        {user && (
          <button
            type="button"
            onClick={handleToggleBookmark}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-semibold transition-colors ${
              isBookmarked ? 'brand-btn-primary' : 'brand-btn-secondary'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>
              {isBookmarked
                ? t('বুকমার্ক করা হয়েছে', 'Bookmarked')
                : t('আর্টিকেল বুকমার্ক করুন', 'Bookmark Article')}
            </span>
          </button>
        )}
      </div>

      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs theme-text-muted">
          <span className="font-semibold brand-text-accent">{postTypeLabel}</span>
          <span aria-hidden="true">&middot;</span>
          <span className="font-medium theme-text-primary">{displayCategory}</span>
          <span aria-hidden="true">&middot;</span>
          <span>{post.publishedAt}</span>
          <span aria-hidden="true">&middot;</span>
          <span className="inline-flex items-center gap-1 font-mono-tabular">
            <Clock className="w-3.5 h-3.5" />
            {post.readingTimeMinutes} {t('মিনিট পাঠ', 'min read')}
          </span>
          <span aria-hidden="true">&middot;</span>
          <span>{t(`লিখেছেন: ${post.authorName}`, `By ${post.authorName}`)}</span>
        </div>

        <h1 className="font-display text-3xl sm:text-5xl font-bold theme-text-primary tracking-tight text-balance leading-[1.12]">
          {displayTitle}
        </h1>

        <p className="text-lg theme-text-secondary leading-relaxed">
          {displayExcerpt}
        </p>
      </header>

      {/* Featured Image (supports optional admin hyperlink) */}
      {safeHeroLink ? (
        safeHeroLink.startsWith('/') ? (
          <a
            href={safeHeroLink}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(safeHeroLink);
            }}
            className="block"
          >
            {heroImageBlock}
          </a>
        ) : (
          <a href={safeHeroLink} target="_blank" rel="noopener noreferrer" className="block">
            {heroImageBlock}
          </a>
        )
      ) : (
        heroImageBlock
      )}

      <ArticleContentRenderer content={displayContent} onNavigate={onNavigate} />

      {/* Tags & Social Share Bar */}
      <div className="border-y theme-border py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="text-xs theme-text-muted">
          <span className="font-semibold theme-text-primary mr-2">
            {t('বিষয়সমূহ:', 'Topics:')}
          </span>
          <span>{post.tags.join(' · ')}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs theme-text-muted inline-flex items-center gap-1 mr-1">
            <Share2 className="w-3.5 h-3.5" />
            <span>{t('শেয়ার করুন:', 'Share:')}</span>
          </span>
          <a
            href={`https://twitter.com/intent/tweet?url=${shareUrl}&text=${shareTitle}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 rounded-lg brand-btn-secondary text-xs font-medium"
          >
            X / Twitter
          </a>
          <a
            href={`https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 rounded-lg brand-btn-secondary text-xs font-medium"
          >
            LinkedIn
          </a>
          <button
            type="button"
            onClick={handleCopyShareLink}
            className="px-3 py-1.5 rounded-lg brand-btn-secondary text-xs font-medium inline-flex items-center gap-1"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedLink ? t('কপি হয়েছে', 'Copied') : t('লিংক কপি করুন', 'Copy Link')}</span>
          </button>
        </div>
      </div>

      {/* Author Box */}
      <div className="rounded-2xl border theme-border theme-surface-solid p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-full brand-bg-soft border theme-border-strong flex items-center justify-center font-display font-bold text-sm shrink-0">
            {getInitials(post.authorName)}
          </div>
          <div>
            <p className="text-xs font-semibold brand-text-accent">
              {t('লেখক', 'Author')}
            </p>
            <p className="font-display text-lg font-bold theme-text-primary mt-0.5">
              {post.authorName}
            </p>
            <p className="text-sm theme-text-secondary mt-1">
              {t(
                'সফটওয়্যার আর্কিটেক্ট, মোবাইল ফোন হার্ডওয়্যার ও সফটওয়্যার টেকনিশিয়ান, এবং ইসলামিক ও প্রযুক্তি বিষয়ক লেখক।',
                'Software Architect, Mobile Hardware & Software Technician, and Writer on Technology, Islam & Science.',
              )}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('/biography')}
          className="px-4 py-2 rounded-xl brand-btn-secondary text-xs font-semibold whitespace-nowrap shrink-0"
        >
          {t('বায়োগ্রাফি পড়ুন', 'Read Biography')}
        </button>
      </div>

      {/* Upgraded Reader Discussion & Comment System */}
      <section className="rounded-3xl border theme-border theme-surface-solid p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b theme-border pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl brand-bg-soft flex items-center justify-center shrink-0">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold theme-text-primary">
                {t('পাঠক আলোচনা ও মন্তব্য', 'Reader Discussion')}
              </h2>
              <p className="text-xs theme-text-muted font-mono-tabular">
                {comments.length}{' '}
                {t(
                  comments.length === 1 ? 'টি মন্তব্য' : 'টি মন্তব্য',
                  comments.length === 1 ? 'comment' : 'comments',
                )}
              </p>
            </div>
          </div>
          <span className="text-xs theme-text-muted">
            {t('মডারেটেড কমিউনিটি', 'Moderated Community')}
          </span>
        </div>

        {user ? (
          <form onSubmit={handleSubmitComment} className="space-y-3">
            {replyingTo && (
              <div className="flex items-center justify-between text-xs px-3.5 py-2 rounded-xl theme-surface-muted border theme-border">
                <span className="theme-text-secondary">
                  {t(`${replyingTo}-এর মন্তব্যের উত্তর দিচ্ছেন`, `Replying to ${replyingTo}`)}
                </span>
                <button
                  type="button"
                  onClick={() => setReplyingTo(null)}
                  className="font-semibold brand-text-accent hover:underline"
                >
                  {t('বাতিল', 'Cancel')}
                </button>
              </div>
            )}
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full brand-bg-soft border theme-border-strong flex items-center justify-center font-display text-xs font-bold shrink-0 mt-0.5">
                {getInitials(user.displayName)}
              </div>
              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                rows={3}
                placeholder={t(
                  'আপনার মূল্যবান মতামত, অভিজ্ঞতা বা প্রশ্ন লিখুন...',
                  'Share a thoughtful perspective, experience, or question...',
                )}
                className="flex-1 rounded-2xl border theme-input p-4 text-sm leading-relaxed"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 pl-0 sm:pl-13">
              <p className="text-xs theme-text-muted">
                {t(
                  'অ্যাডমিন অনুমোদনের পর মন্তব্যটি সবার জন্য প্রকাশিত হবে।',
                  'Comments appear publicly after administrator moderation.',
                )}
              </p>
              <button
                type="submit"
                disabled={commentStatus === 'submitting'}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl brand-btn-primary text-xs font-semibold transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                <span>
                  {commentStatus === 'submitting'
                    ? t('জমা হচ্ছে...', 'Submitting...')
                    : t('মন্তব্য পোস্ট করুন', 'Post Comment')}
                </span>
              </button>
            </div>
            {commentStatus === 'sent' && (
              <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                {t(
                  'ধন্যবাদ! আপনার মন্তব্য জমা হয়েছে এবং অনুমোদনের অপেক্ষায় রয়েছে।',
                  'Thank you! Your comment has been submitted and is awaiting moderation approval.',
                )}
              </div>
            )}
            {commentStatus === 'error' && (
              <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-600 dark:text-rose-300">
                {commentError}
              </div>
            )}
          </form>
        ) : (
          <div className="rounded-2xl border theme-border theme-surface-muted p-6">
            <p className="font-display text-sm font-bold theme-text-primary">
              {t('পাঠকদের আলোচনা', 'Reader Discussion')}
            </p>
            <p className="text-xs sm:text-sm theme-text-secondary mt-1">
              {t(
                'নিচে অনুমোদিত পাঠক মন্তব্যসমূহ প্রদর্শিত হচ্ছে।',
                'Published reader comments moderated by the administrator are displayed below.',
              )}
            </p>
          </div>
        )}

        <div className="space-y-3 pt-2">
          {comments.length === 0 ? (
            <div className="rounded-2xl border theme-border theme-surface-muted p-8 text-center space-y-1.5">
              <p className="font-display text-sm font-semibold theme-text-primary">
                {t('এখনো কোনো মন্তব্য নেই', 'No comments yet')}
              </p>
              <p className="text-xs theme-text-muted">
                {t(
                  'এই লেখা সম্পর্কে প্রথম মতামতটি আপনিই দিন।',
                  'Be the first reader to share a perspective on this article.',
                )}
              </p>
            </div>
          ) : (
            comments.map((cmt) => {
              const dateLabel = formatCommentDate(cmt.createdAt, lang);
              return (
                <div
                  key={cmt.id}
                  className="rounded-2xl border theme-border theme-surface-muted p-5 flex items-start gap-3.5"
                >
                  <div className="w-10 h-10 rounded-full brand-bg-soft border theme-border-strong flex items-center justify-center font-display text-xs font-bold shrink-0">
                    {getInitials(cmt.authorName)}
                  </div>
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display font-bold theme-text-primary">
                          {cmt.authorName}
                        </span>
                        {dateLabel && (
                          <>
                            <span aria-hidden="true" className="theme-text-muted">&middot;</span>
                            <span className="theme-text-muted font-mono-tabular">{dateLabel}</span>
                          </>
                        )}
                      </div>
                      {cmt.status !== 'approved' && (
                        <span className="text-amber-600 dark:text-amber-400 font-semibold">
                          {cmt.status === 'pending'
                            ? t('অনুমোদনের অপেক্ষায়', 'Awaiting Approval')
                            : t('প্রত্যাখ্যাত', 'Rejected')}
                        </span>
                      )}
                    </div>
                    <p className="text-sm theme-text-secondary leading-relaxed whitespace-pre-line">
                      {cmt.content}
                    </p>
                    {user && cmt.status === 'approved' && (
                      <button
                        type="button"
                        onClick={() => setReplyingTo(cmt.authorName)}
                        className="text-xs font-semibold brand-text-accent hover:underline pt-1"
                      >
                        {t('উত্তর দিন', 'Reply')}
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Related Articles */}
      {relatedPosts.length > 0 && (
        <section className="border-t theme-border pt-10 space-y-5">
          <h2 className="font-display text-xl font-bold theme-text-primary">
            {t('সম্পর্কিত আরও লেখা ও নিউজ', 'Related Reading & IT News')}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {relatedPosts.map((rp) => (
              <div
                key={rp.id}
                onClick={() => onNavigate(`/blog/${rp.slug}`)}
                className="cursor-pointer rounded-2xl border theme-border theme-surface-solid overflow-hidden hover:border-[var(--brand-accent)] transition-colors flex flex-col"
              >
                <div className="w-full aspect-[16/10] overflow-hidden theme-surface-muted shrink-0">
                  <SafeImage
                    src={rp.featuredImage}
                    alt={rp.imageAlt || getTitle(rp)}
                    className="w-full h-full object-cover"
                    fallbackTitle={getTitle(rp)}
                  />
                </div>
                <div className="p-4 space-y-1.5">
                  <p className="text-xs brand-text-accent font-medium">
                    {getCategory(rp)} · {rp.readingTimeMinutes} {t('মিনিট পাঠ', 'min read')}
                  </p>
                  <h3 className="font-display text-sm font-bold theme-text-primary leading-snug line-clamp-2">
                    {getTitle(rp)}
                  </h3>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </article>
  );
};
