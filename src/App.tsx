import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { OfflineIndicator } from './components/OfflineIndicator';
import { SeoHead } from './components/SeoHead';
import { BackToTopButton, NotFoundView, PageLoader, ReadingProgressBar } from './components/SharedUI';
import { TawkToWidget } from './components/TawkToWidget';
import { ThemeBackdrop } from './components/ThemeBackdrop';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import {
  DEFAULT_BIOGRAPHY_CONFIG,
  DEFAULT_BLOG_POSTS,
  DEFAULT_ECOMMERCE_CONFIG,
  DEFAULT_HOMEPAGE_CONFIG,
  DEFAULT_MAIN_CONFIG,
  DEFAULT_MEDIA_ASSETS,
  DEFAULT_PROJECTS,
  DEFAULT_SEO_CONFIG,
  DEFAULT_SKILLS,
  DEFAULT_VIDEOS_CONFIG,
} from './data/seedData';
import { testFirestoreConnection } from './lib/firebase';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AuthPage } from './pages/AuthPage';
import { BiographyPage } from './pages/BiographyPage';
import { BlogDetailPage } from './pages/BlogDetailPage';
import { BlogListPage } from './pages/BlogListPage';
import { CmsManagedPageView } from './pages/CmsManagedPageView';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { PortfolioPage } from './pages/PortfolioPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { SkillsPage } from './pages/SkillsPage';
import { StorePage } from './pages/StorePage';
import { VideosPage } from './pages/VideosPage';
import {
  fetchBlogPosts,
  fetchMediaAssets,
  fetchProjects,
  fetchPublicCmsPages,
  fetchSiteConfigs,
  fetchSkills,
  fetchUserSavedItems,
  trackPageView,
  type PublicCmsPageEntry,
} from './services/dataService';
import type {
  BiographyConfig,
  BlogPostItem,
  EcommerceConfig,
  HomepageConfig,
  MediaAssetItem,
  ProjectItem,
  SavedItem,
  SeoConfig,
  SiteMainConfig,
  SkillItem,
  VideosConfig,
} from './types';

function AppShell() {
  const { user, authReady, getAuthHeaderToken } = useAuth();
  const { applySavedTheme } = useTheme();
  const { lang, t } = useLanguage();

  const [currentPath, setCurrentPath] = useState<string>(() => {
    if (typeof window === 'undefined') return '/';
    return window.location.pathname || '/';
  });

  const [loading, setLoading] = useState(true);
  const [mainConfig, setMainConfig] = useState<SiteMainConfig>(DEFAULT_MAIN_CONFIG);
  const [seoConfig, setSeoConfig] = useState<SeoConfig>(DEFAULT_SEO_CONFIG);
  const [homepage, setHomepage] = useState<HomepageConfig>(DEFAULT_HOMEPAGE_CONFIG);
  const [biography, setBiography] = useState<BiographyConfig>(DEFAULT_BIOGRAPHY_CONFIG);
  const [videosConfig, setVideosConfig] = useState<VideosConfig>(DEFAULT_VIDEOS_CONFIG);
  const [ecommerceConfig, setEcommerceConfig] = useState<EcommerceConfig>(DEFAULT_ECOMMERCE_CONFIG);
  const [projects, setProjects] = useState<ProjectItem[]>(DEFAULT_PROJECTS);
  const [skills, setSkills] = useState<SkillItem[]>(DEFAULT_SKILLS);
  const [posts, setPosts] = useState<BlogPostItem[]>(DEFAULT_BLOG_POSTS);
  const [mediaAssets, setMediaAssets] = useState<MediaAssetItem[]>(DEFAULT_MEDIA_ASSETS);
  const [cmsPages, setCmsPages] = useState<Record<string, PublicCmsPageEntry>>({});

  const [savedProjects, setSavedProjects] = useState<SavedItem[]>([]);
  const [bookmarks, setBookmarks] = useState<SavedItem[]>([]);

  const getAuthTokenRef = useRef(getAuthHeaderToken);
  getAuthTokenRef.current = getAuthHeaderToken;
  const userRoleRef = useRef(user?.role);
  userRoleRef.current = user?.role;
  const loadSeqRef = useRef(0);

  const loadData = useCallback(async () => {
    const seq = ++loadSeqRef.current;
    const isAdmin = userRoleRef.current === 'admin';
    const token = isAdmin ? await getAuthTokenRef.current() : null;
    const [configs, projList, skillList, postList, mediaList, publicPages] = await Promise.all([
      fetchSiteConfigs(),
      fetchProjects(),
      fetchSkills(),
      fetchBlogPosts(Boolean(isAdmin), token),
      fetchMediaAssets(),
      fetchPublicCmsPages(),
    ]);
    if (seq !== loadSeqRef.current) return;
    setMainConfig(configs.main);
    applySavedTheme({
      themeDefault: configs.main.themeDefault,
      themeAccent: configs.main.themeAccent,
      themeAnimation: configs.main.themeAnimation || 'auto',
      themeAnimationEnabled: configs.main.themeAnimationEnabled !== false,
      themeAnimationIntensity: configs.main.themeAnimationIntensity || 'medium',
      themePrimaryColor: configs.main.themePrimaryColor || '',
      themeSecondaryColor: configs.main.themeSecondaryColor || '',
      themeBgColor: configs.main.themeBgColor || '',
      themeSurfaceColor: configs.main.themeSurfaceColor || '',
      themeTextColor: configs.main.themeTextColor || '',
      themeButtonTextColor: configs.main.themeButtonTextColor || '',
    });
    setSeoConfig(configs.seo);
    setHomepage(configs.homepage);
    setBiography(configs.biography);
    setVideosConfig(configs.videos);
    setEcommerceConfig(configs.ecommerce);
    setProjects(projList);
    setSkills(skillList);
    setPosts(postList);
    setMediaAssets(mediaList);
    setCmsPages(publicPages);
  }, [applySavedTheme]);

  useEffect(() => {
    testFirestoreConnection();
    loadData().finally(() => setLoading(false));
  }, [loadData, user?.role]);

  useEffect(() => {
    if (!authReady || !user || user.authSource !== 'firebase') {
      setSavedProjects([]);
      setBookmarks([]);
      return;
    }
    fetchUserSavedItems(user.uid, 'saved_projects').then(setSavedProjects);
    fetchUserSavedItems(user.uid, 'bookmarks').then(setBookmarks);
  }, [authReady, user]);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((targetPath: string) => {
    const clean = targetPath.startsWith('/') ? targetPath : `/${targetPath}`;
    if (clean !== window.location.pathname) {
      window.history.pushState({}, '', clean);
    }
    setCurrentPath(clean);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    trackPageView(currentPath, document.title || mainConfig.siteTitle);
  }, [currentPath, mainConfig.siteTitle]);

  const savedProjectIds = useMemo(() => savedProjects.map((s) => s.itemId), [savedProjects]);
  const bookmarkedPostIds = useMemo(() => bookmarks.map((b) => b.itemId), [bookmarks]);

  const handleSavedProjectChange = (projectId: string, saved: boolean) => {
    if (saved) {
      const p = projects.find((item) => item.id === projectId);
      if (p) {
        setSavedProjects((prev) => [
          ...prev,
          { itemId: p.id, title: p.title, slug: p.slug, category: p.category, image: p.featuredImage },
        ]);
      }
    } else {
      setSavedProjects((prev) => prev.filter((item) => item.itemId !== projectId));
    }
  };

  const handleBookmarkChange = (postId: string, saved: boolean) => {
    if (saved) {
      const post = posts.find((item) => item.id === postId);
      if (post) {
        setBookmarks((prev) => [
          ...prev,
          { itemId: post.id, title: post.title, slug: post.slug, category: post.category, image: post.featuredImage },
        ]);
      }
    } else {
      setBookmarks((prev) => prev.filter((item) => item.itemId !== postId));
    }
  };

  // Route Resolution & Dynamic SEO Metadata
  const normalizedPath = currentPath === '/' ? '/' : currentPath.replace(/\/+$/, '');
  const projectSlugMatch = normalizedPath.startsWith('/portfolio/')
    ? normalizedPath.slice('/portfolio/'.length)
    : null;
  const blogSlugMatch = normalizedPath.startsWith('/blog/')
    ? normalizedPath.slice('/blog/'.length)
    : null;

  const activeProject = projectSlugMatch
    ? projects.find((p) => p.slug === projectSlugMatch || p.id === projectSlugMatch) || null
    : null;
  const activePost = blogSlugMatch
    ? posts.find((p) => p.slug === blogSlugMatch || p.id === blogSlugMatch) || null
    : null;

  const matchedCmsEntry = useMemo(() => {
    return (
      Object.values(cmsPages).find(
        (entry) => entry.category !== 'chrome' && entry.published.slug === normalizedPath,
      ) || null
    );
  }, [cmsPages, normalizedPath]);

  const seoMeta = useMemo(() => {
    if (activeProject) {
      return {
        title: `${activeProject.title} – ${t('পোর্টফোলিও', 'Portfolio')} | ${mainConfig.siteTitle}`,
        description: activeProject.summary,
        image: activeProject.featuredImage,
        type: 'website' as const,
        article: null,
        breadcrumbs: [
          { name: t('হোম', 'Home'), path: '/' },
          { name: t('পোর্টফোলিও', 'Portfolio'), path: '/portfolio' },
          { name: activeProject.title, path: normalizedPath },
        ],
      };
    }
    if (activePost) {
      const localizedTitle =
        lang === 'bn'
          ? activePost.titleBn || activePost.title
          : activePost.titleEn || activePost.title;
      const localizedExcerpt =
        lang === 'bn'
          ? activePost.excerptBn || activePost.excerpt
          : activePost.excerptEn || activePost.excerpt;
      return {
        title:
          lang === 'en'
            ? activePost.seoTitle || `${localizedTitle} | ${mainConfig.siteTitle}`
            : `${localizedTitle} | ${mainConfig.siteTitle}`,
        description:
          lang === 'en' ? activePost.seoDescription || localizedExcerpt : localizedExcerpt,
        image: activePost.featuredImage,
        type: 'article' as const,
        article: activePost,
        breadcrumbs: [
          { name: t('হোম', 'Home'), path: '/' },
          { name: t('ব্লগ', 'Journal'), path: '/blog' },
          { name: localizedTitle, path: normalizedPath },
        ],
      };
    }
    const routeKey = normalizedPath === '/' ? 'home' : normalizedPath.slice(1);
    const override = seoConfig.pageOverrides[routeKey];
    const cmsSeoTitle = matchedCmsEntry?.published.seoTitle?.trim();
    const cmsSeoDesc = matchedCmsEntry?.published.seoDescription?.trim();
    return {
      title: cmsSeoTitle || override?.title || seoConfig.defaultTitle,
      description: cmsSeoDesc || override?.description || seoConfig.defaultDescription,
      image: matchedCmsEntry?.published.heroImageUrl || seoConfig.ogImage,
      type: normalizedPath === '/biography' ? ('profile' as const) : ('website' as const),
      article: null,
      breadcrumbs: undefined,
    };
  }, [activeProject, activePost, normalizedPath, mainConfig.siteTitle, seoConfig, lang, t, matchedCmsEntry]);

  const renderPage = () => {
    if (loading) return <PageLoader />;
    if (normalizedPath === '/') {
      return (
        <HomePage
          onNavigate={navigate}
          mainConfig={mainConfig}
          homepage={homepage}
          projects={projects}
          skills={skills}
          posts={posts}
          cmsPage={cmsPages['home']?.published}
        />
      );
    }
    if (normalizedPath === '/biography') {
      return (
        <BiographyPage
          biography={biography}
          homepage={homepage}
          mainConfig={mainConfig}
          skills={skills}
          onNavigate={navigate}
          cmsPage={cmsPages['biography']?.published}
        />
      );
    }
    if (normalizedPath === '/videos') {
      return (
        <VideosPage
          videosConfig={videosConfig}
          onNavigate={navigate}
          cmsPage={cmsPages['videos']?.published}
        />
      );
    }
    if (normalizedPath === '/store') {
      return (
        <StorePage
          ecommerce={ecommerceConfig}
          onNavigate={navigate}
          cmsPage={cmsPages['store']?.published}
        />
      );
    }
    if (normalizedPath === '/portfolio') {
      return (
        <PortfolioPage
          projects={projects}
          savedProjectIds={savedProjectIds}
          onSavedChange={handleSavedProjectChange}
          onNavigate={navigate}
          cmsPage={cmsPages['portfolio']?.published}
        />
      );
    }
    if (projectSlugMatch) {
      return activeProject ? (
        <ProjectDetailPage
          project={activeProject}
          savedProjectIds={savedProjectIds}
          onSavedChange={handleSavedProjectChange}
          onNavigate={navigate}
        />
      ) : (
        <NotFoundView onNavigate={navigate} />
      );
    }
    if (normalizedPath === '/skills') {
      return (
        <SkillsPage
          skills={skills}
          onNavigate={navigate}
          cmsPage={cmsPages['skills']?.published}
        />
      );
    }
    if (normalizedPath === '/blog') {
      return (
        <BlogListPage
          posts={posts}
          bookmarkedPostIds={bookmarkedPostIds}
          onBookmarkChange={handleBookmarkChange}
          onNavigate={navigate}
          cmsPage={cmsPages['blog']?.published}
        />
      );
    }
    if (blogSlugMatch) {
      return activePost ? (
        <BlogDetailPage
          post={activePost}
          allPosts={posts}
          bookmarkedPostIds={bookmarkedPostIds}
          onBookmarkChange={handleBookmarkChange}
          onNavigate={navigate}
        />
      ) : (
        <NotFoundView onNavigate={navigate} />
      );
    }
    if (normalizedPath === '/contact') {
      return (
        <ContactPage
          mainConfig={mainConfig}
          onNavigate={navigate}
          cmsPage={cmsPages['contact']?.published}
        />
      );
    }
    if (normalizedPath === '/adminnazmul') {
      if (!authReady) return <PageLoader />;
      return <AuthPage onNavigate={navigate} />;
    }
    if (normalizedPath === '/admin') {
      if (!authReady) return <PageLoader />;
      if (!user || user.role !== 'admin') {
        return <NotFoundView onNavigate={navigate} />;
      }
      return (
        <AdminDashboardPage
          mainConfig={mainConfig}
          seoConfig={seoConfig}
          homepage={homepage}
          biography={biography}
          videosConfig={videosConfig}
          ecommerceConfig={ecommerceConfig}
          projects={projects}
          skills={skills}
          posts={posts}
          mediaAssets={mediaAssets}
          onDataRefresh={loadData}
          onMainConfigLiveUpdate={setMainConfig}
          onNavigate={navigate}
        />
      );
    }

    // Dynamic CMS-managed pages (/about, /services, /projects, /blog-posts, /faq, /privacy-policy, /terms, & custom pages)
    if (matchedCmsEntry) {
      return (
        <CmsManagedPageView
          pageId={matchedCmsEntry.id}
          snapshot={matchedCmsEntry.published}
          onNavigate={navigate}
          projects={projects}
          posts={posts}
        />
      );
    }

    return <NotFoundView onNavigate={navigate} />;
  };

  const navItems = cmsPages['navigation']?.published.navItems;
  const headerSnapshot = cmsPages['header']?.published;
  const footerSnapshot = cmsPages['footer']?.published;

  return (
    <div className="theme-shell relative min-h-screen flex flex-col transition-colors duration-200">
      <ThemeBackdrop mainConfig={mainConfig} />
      <SeoHead
        title={seoMeta.title}
        description={seoMeta.description}
        path={normalizedPath}
        image={seoMeta.image}
        type={seoMeta.type}
        article={seoMeta.article}
        seoConfig={seoConfig}
        mainConfig={mainConfig}
        breadcrumbs={seoMeta.breadcrumbs}
        noindex={normalizedPath === '/adminnazmul' || normalizedPath === '/admin'}
      />
      <ReadingProgressBar />
      <Navbar
        currentPath={normalizedPath}
        onNavigate={navigate}
        mainConfig={mainConfig}
        navItems={navItems}
        headerSnapshot={headerSnapshot}
      />
      <main className="relative z-10 flex-1">{renderPage()}</main>
      <Footer
        onNavigate={navigate}
        mainConfig={mainConfig}
        navItems={navItems}
        footerSnapshot={footerSnapshot}
      />
      <BackToTopButton />
      <TawkToWidget mainConfig={mainConfig} />
      <OfflineIndicator />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <ThemeProvider defaultTheme="light" defaultAccent="modern-tech-blue">
          <AuthProvider>
            <AppShell />
          </AuthProvider>
        </ThemeProvider>
      </LanguageProvider>
    </ErrorBoundary>
  );
}
