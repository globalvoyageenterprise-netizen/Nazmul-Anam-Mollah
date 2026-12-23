import React, { useEffect } from 'react';
import type { BlogPostItem, SeoConfig, SiteMainConfig } from '../types';

interface SeoHeadProps {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: 'website' | 'article' | 'profile';
  article?: BlogPostItem | null;
  seoConfig: SeoConfig;
  mainConfig: SiteMainConfig;
  breadcrumbs?: Array<{ name: string; path: string }>;
  noindex?: boolean;
}

function upsertMeta(selector: string, attrName: string, attrValue: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export const SeoHead: React.FC<SeoHeadProps> = ({
  title,
  description,
  path,
  image,
  type = 'website',
  article,
  seoConfig,
  mainConfig,
  breadcrumbs,
  noindex = false,
}) => {
  useEffect(() => {
    const origin =
      typeof window !== 'undefined' ? window.location.origin : seoConfig.canonicalBaseUrl;
    const canonicalUrl = `${origin}${path}`;
    const resolvedImage =
      image ||
      seoConfig.ogImage ||
      '/assets/brand/nazmul-anam-mollah-smartphone-website-it-services.jpeg';
    const fullImage = resolvedImage.startsWith('http') ? resolvedImage : `${origin}${resolvedImage}`;

    document.title = title;
    upsertMeta('meta[name="description"]', 'name', 'description', description);
    upsertMeta('meta[name="robots"]', 'name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow');
    const mergedKeywords = Array.from(
      new Set([
        ...(article?.keywords || []),
        ...(seoConfig.defaultKeywords || []),
      ].filter(Boolean)),
    );
    if (mergedKeywords.length > 0) {
      upsertMeta('meta[name="keywords"]', 'name', 'keywords', mergedKeywords.join(', '));
    }
    upsertMeta('meta[property="og:title"]', 'property', 'og:title', title);
    upsertMeta('meta[property="og:description"]', 'property', 'og:description', description);
    upsertMeta('meta[property="og:type"]', 'property', 'og:type', type);
    upsertMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    upsertMeta('meta[property="og:image"]', 'property', 'og:image', fullImage);
    upsertMeta('meta[property="og:site_name"]', 'property', 'og:site_name', mainConfig.siteTitle);
    upsertMeta('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
    upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title);
    upsertMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description);
    upsertMeta('meta[name="twitter:image"]', 'name', 'twitter:image', fullImage);

    if (mainConfig.googleSearchConsoleCode) {
      upsertMeta(
        'meta[name="google-site-verification"]',
        'name',
        'google-site-verification',
        mainConfig.googleSearchConsoleCode,
      );
    }

    let linkCanonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!linkCanonical) {
      linkCanonical = document.createElement('link');
      linkCanonical.setAttribute('rel', 'canonical');
      document.head.appendChild(linkCanonical);
    }
    linkCanonical.setAttribute('href', canonicalUrl);

    // Schema.org JSON-LD (Person, WebSite, BlogPosting, BreadcrumbList)
    const graph: Record<string, unknown>[] = [
      {
        '@type': 'Person',
        name: seoConfig.structuredDataPersonName || mainConfig.siteTitle,
        jobTitle: seoConfig.structuredDataJobTitle || mainConfig.tagline,
        url: origin,
        sameAs: mainConfig.socialLinks.map((s) => s.url).filter(Boolean),
      },
      {
        '@type': 'WebSite',
        name: mainConfig.siteTitle,
        url: origin,
        description: seoConfig.defaultDescription,
      },
    ];

    if (article) {
      graph.push({
        '@type': 'BlogPosting',
        headline: article.seoTitle || article.title,
        description: article.seoDescription || article.excerpt,
        image: fullImage,
        datePublished: article.publishedAt || new Date().toISOString().split('T')[0],
        author: {
          '@type': 'Person',
          name: article.authorName || mainConfig.siteTitle,
        },
        keywords: article.keywords.join(', '),
      });
    }

    if (breadcrumbs && breadcrumbs.length > 0) {
      graph.push({
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs.map((b, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: b.name,
          item: `${origin}${b.path}`,
        })),
      });
    }

    let ldScript = document.querySelector<HTMLScriptElement>('script[data-seo-jsonld="true"]');
    if (!ldScript) {
      ldScript = document.createElement('script');
      ldScript.type = 'application/ld+json';
      ldScript.setAttribute('data-seo-jsonld', 'true');
      document.head.appendChild(ldScript);
    }
    ldScript.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': graph,
    });
  }, [title, description, path, image, type, article, seoConfig, mainConfig, breadcrumbs, noindex]);

  return null;
};
