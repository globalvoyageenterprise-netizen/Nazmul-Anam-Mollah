import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Eye,
  EyeOff,
  FilePlus2,
  Globe,
  History,
  Image as ImageIcon,
  Layout,
  Monitor,
  Navigation as NavIcon,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Send,
  Smartphone,
  Tablet,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { parseApiJson } from '../lib/apiJson';
import { CmsPagePreviewCanvas } from '../pages/CmsManagedPageView';
import {
  createCmsCustomPage,
  deleteCmsCustomPage,
  fetchAdminCmsPages,
  publishCmsPage,
  restoreCmsPageVersion,
  saveCmsPageDraft,
} from '../services/dataService';
import type {
  BlogPostItem,
  CmsContainerWidth,
  CmsNavItem,
  CmsPageRecord,
  CmsPageSnapshot,
  CmsSectionItem,
  CmsSectionLayout,
  CmsSpacingScale,
  CmsTypographyScale,
  MediaAssetItem,
  ProjectItem,
} from '../types';

interface PageCmsEditorProps {
  getAuthHeaderToken: () => Promise<string | null>;
  mediaAssets: MediaAssetItem[];
  projects: ProjectItem[];
  posts: BlogPostItem[];
  onPagesPublished: () => Promise<void>;
  notify: (msg: string, type: 'success' | 'error') => void;
}

type EditorTab = 'content' | 'style' | 'seo' | 'history';
type PreviewMode = 'edit' | 'desktop' | 'tablet' | 'mobile';

const PAGE_GROUPS: Array<{
  id: string;
  labelEn: string;
  labelBn: string;
  match: (p: CmsPageRecord) => boolean;
}> = [
  {
    id: 'core',
    labelEn: 'Core Pages',
    labelBn: 'মূল পেজসমূহ',
    match: (p) => p.category === 'core',
  },
  {
    id: 'content',
    labelEn: 'Content & Archives',
    labelBn: 'কনটেন্ট ও আর্কাইভ',
    match: (p) => p.category === 'content',
  },
  {
    id: 'legal',
    labelEn: 'FAQ & Legal',
    labelBn: 'FAQ ও নীতিমালা',
    match: (p) => p.category === 'legal',
  },
  {
    id: 'chrome',
    labelEn: 'Header, Navigation & Footer',
    labelBn: 'হেডার, মেনু ও ফুটার',
    match: (p) => p.category === 'chrome',
  },
  {
    id: 'custom',
    labelEn: 'Custom Pages',
    labelBn: 'কাস্টম পেজসমূহ',
    match: (p) => p.category === 'custom',
  },
];

export const PageCmsEditor: React.FC<PageCmsEditorProps> = ({
  getAuthHeaderToken,
  mediaAssets,
  projects,
  posts,
  onPagesPublished,
  notify,
}) => {
  const { lang, t } = useLanguage();
  const [pages, setPages] = useState<CmsPageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [selectedId, setSelectedId] = useState<string>('home');
  const [draft, setDraft] = useState<CmsPageSnapshot | null>(null);
  const [editorTab, setEditorTab] = useState<EditorTab>('content');
  const [previewMode, setPreviewMode] = useState<PreviewMode>('edit');
  const [previewLang, setPreviewLang] = useState<'en' | 'bn'>(lang);
  const [publishSummary, setPublishSummary] = useState('');
  const [confirmPublish, setConfirmPublish] = useState(false);
  const [confirmDeleteCustom, setConfirmDeleteCustom] = useState(false);
  const [confirmRestore, setConfirmRestore] = useState<{
    versionId: string;
    versionNumber: number;
    mode: 'draft' | 'publish';
  } | null>(null);

  // Media Picker target: 'hero' | sectionId
  const [mediaPickerTarget, setMediaPickerTarget] = useState<string | null>(null);
  const [uploadingSlot, setUploadingSlot] = useState<string | null>(null);

  const handleDirectCmsImageUpload = async (file: File, target: 'hero' | number) => {
    const slotKey = target === 'hero' ? 'hero' : `sec_${target}`;
    setUploadingSlot(slotKey);
    try {
      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read file.'));
        reader.readAsDataURL(file);
      });
      const token = await getAuthHeaderToken();
      if (!token) throw new Error('Authentication token unavailable.');
      const res = await fetch('/api/media/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          filename: file.name,
          mimeType: file.type,
          base64Data,
        }),
      });
      const parsed = await parseApiJson<{ url?: string; error?: string }>(res);
      const resolvedUrl = parsed.isHtmlFallback ? base64Data : parsed.data?.url || '';
      if (!parsed.isHtmlFallback && (!parsed.ok || !resolvedUrl)) {
        throw new Error(parsed.data?.error || parsed.errorMessage || 'Upload failed.');
      }
      if (target === 'hero') {
        setDraft((prev) =>
          prev ? { ...prev, heroImageUrl: resolvedUrl, heroImageAlt: prev.heroImageAlt || file.name } : prev,
        );
      } else {
        updateSection(target, { imageUrl: resolvedUrl, imageAlt: file.name });
      }
      notify(t('ছবি আপলোড হয়েছে।', 'Image uploaded.'), 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : t('আপলোড ব্যর্থ হয়েছে।', 'Upload failed.'), 'error');
    } finally {
      setUploadingSlot(null);
    }
  };

  // New custom page modal state
  const [showNewPageForm, setShowNewPageForm] = useState(false);
  const [newTitleEn, setNewTitleEn] = useState('');
  const [newTitleBn, setNewTitleBn] = useState('');
  const [newSlug, setNewSlug] = useState('');
  const [newSubtitleEn, setNewSubtitleEn] = useState('');

  const loadPages = useCallback(
    async (preserveId?: string) => {
      setLoading(true);
      try {
        const token = await getAuthHeaderToken();
        if (!token) throw new Error('Administrator sign-in required.');
        const list = await fetchAdminCmsPages(token);
        setPages(list);
        const targetId = preserveId || selectedId;
        const found = list.find((p) => p.id === targetId) || list[0];
        if (found) {
          setSelectedId(found.id);
          setDraft(structuredClone(found.draft));
        }
      } catch (err) {
        notify(
          err instanceof Error ? err.message : t('পেজ তালিকা লোড করা যায়নি।', 'Failed to load CMS pages.'),
          'error',
        );
      } finally {
        setLoading(false);
      }
    },
    [getAuthHeaderToken, notify, selectedId, t],
  );

  useEffect(() => {
    loadPages('home');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedRecord = useMemo(
    () => pages.find((p) => p.id === selectedId) || null,
    [pages, selectedId],
  );

  const selectPage = (page: CmsPageRecord) => {
    setSelectedId(page.id);
    setDraft(structuredClone(page.draft));
    setConfirmPublish(false);
    setConfirmDeleteCustom(false);
    setConfirmRestore(null);
    setMediaPickerTarget(null);
  };

  const hasUnsavedLocalEdits = useMemo(() => {
    if (!selectedRecord || !draft) return false;
    return JSON.stringify(draft) !== JSON.stringify(selectedRecord.draft);
  }, [selectedRecord, draft]);

  const hasUnpublishedVsLive = useMemo(() => {
    if (!selectedRecord || !draft) return false;
    return (
      selectedRecord.hasUnpublishedChanges ||
      JSON.stringify(draft) !== JSON.stringify(selectedRecord.published)
    );
  }, [selectedRecord, draft]);

  const replaceRecordInList = (updated: CmsPageRecord) => {
    setPages((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    setDraft(structuredClone(updated.draft));
  };

  const handleSaveDraft = async () => {
    if (!selectedRecord || !draft) return;
    setBusy(true);
    try {
      const token = await getAuthHeaderToken();
      if (!token) throw new Error('Session expired.');
      const updated = await saveCmsPageDraft(selectedRecord.id, draft, token);
      replaceRecordInList(updated);
      notify(
        t(
          `"${updated.draft.titleEn}"-এর ড্রাফট সংরক্ষিত হয়েছে (পাবলিক সাইটে এখনো প্রকাশিত হয়নি)।`,
          `Draft saved for "${updated.draft.titleEn}". Live visitors still see the published version until you publish.`,
        ),
        'success',
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : t('ড্রাফট সংরক্ষণ ব্যর্থ।', 'Failed to save draft.'), 'error');
    } finally {
      setBusy(false);
    }
  };

  const handlePublishChanges = async () => {
    if (!selectedRecord || !draft) return;
    setBusy(true);
    try {
      const token = await getAuthHeaderToken();
      if (!token) throw new Error('Session expired.');
      const updated = await publishCmsPage(
        selectedRecord.id,
        draft,
        publishSummary.trim() || `Published ${draft.titleEn}`,
        token,
      );
      replaceRecordInList(updated);
      setConfirmPublish(false);
      setPublishSummary('');
      await onPagesPublished();
      notify(
        t(
          `"${updated.published.titleEn}" (v${updated.currentVersionNumber}) লাইভ ওয়েবসাইটে প্রকাশিত হয়েছে।`,
          `Published "${updated.published.titleEn}" (v${updated.currentVersionNumber}) to the live website.`,
        ),
        'success',
      );
    } catch (err) {
      notify(
        err instanceof Error ? err.message : t('পরিবর্তন প্রকাশ করা যায়নি।', 'Failed to publish changes.'),
        'error',
      );
    } finally {
      setBusy(false);
    }
  };

  const handleDiscardToPublished = async () => {
    if (!selectedRecord) return;
    const reverted = structuredClone(selectedRecord.published);
    setDraft(reverted);
    setBusy(true);
    try {
      const token = await getAuthHeaderToken();
      if (!token) return;
      const updated = await saveCmsPageDraft(selectedRecord.id, reverted, token);
      replaceRecordInList(updated);
      notify(t('ড্রাফট লাইভ ভার্সনে ফিরিয়ে আনা হয়েছে।', 'Draft reset to current published version.'), 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to discard draft.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleCreateCustomPage = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const token = await getAuthHeaderToken();
      if (!token) throw new Error('Session expired.');
      const created = await createCmsCustomPage(
        {
          titleEn: newTitleEn,
          titleBn: newTitleBn || newTitleEn,
          slug: newSlug,
          subtitleEn: newSubtitleEn,
        },
        token,
      );
      setPages((prev) => [...prev, created]);
      setSelectedId(created.id);
      setDraft(structuredClone(created.draft));
      setShowNewPageForm(false);
      setNewTitleEn('');
      setNewTitleBn('');
      setNewSlug('');
      setNewSubtitleEn('');
      await onPagesPublished();
      notify(
        t(`নতুন পেজ "${created.published.slug}" তৈরি ও প্রকাশিত হয়েছে।`, `Created page "${created.published.slug}".`),
        'success',
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : t('পেজ তৈরি করা যায়নি।', 'Unable to create page.'), 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteCustomPage = async () => {
    if (!selectedRecord || selectedRecord.isCore) return;
    setBusy(true);
    try {
      const token = await getAuthHeaderToken();
      if (!token) throw new Error('Session expired.');
      await deleteCmsCustomPage(selectedRecord.id, token);
      const remaining = pages.filter((p) => p.id !== selectedRecord.id);
      setPages(remaining);
      const next = remaining[0] || null;
      if (next) {
        setSelectedId(next.id);
        setDraft(structuredClone(next.draft));
      } else {
        setDraft(null);
      }
      setConfirmDeleteCustom(false);
      await onPagesPublished();
      notify(t('কাস্টম পেজ মুছে ফেলা হয়েছে।', 'Custom page deleted.'), 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : t('পেজ মোছা যায়নি।', 'Unable to delete page.'), 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmRestore = async () => {
    if (!selectedRecord || !confirmRestore) return;
    setBusy(true);
    try {
      const token = await getAuthHeaderToken();
      if (!token) throw new Error('Session expired.');
      const updated = await restoreCmsPageVersion(
        selectedRecord.id,
        confirmRestore.versionId,
        confirmRestore.mode,
        token,
      );
      replaceRecordInList(updated);
      setConfirmRestore(null);
      if (confirmRestore.mode === 'publish') {
        await onPagesPublished();
      }
      notify(
        confirmRestore.mode === 'publish'
          ? t(
              `ভার্সন v${confirmRestore.versionNumber} পুনরুদ্ধার ও প্রকাশ করা হয়েছে।`,
              `Restored and published version v${confirmRestore.versionNumber}.`,
            )
          : t(
              `ভার্সন v${confirmRestore.versionNumber} ড্রাফটে লোড করা হয়েছে।`,
              `Loaded version v${confirmRestore.versionNumber} into Draft.`,
            ),
        'success',
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : t('পুনরুদ্ধার ব্যর্থ।', 'Restore failed.'), 'error');
    } finally {
      setBusy(false);
    }
  };

  // --- Section Helpers ---
  const addSection = () => {
    if (!draft) return;
    const nextSec: CmsSectionItem = {
      id: `sec_${Date.now().toString(36)}`,
      visible: true,
      headingEn: 'New Content Section',
      headingBn: 'নতুন কনটেন্ট সেকশন',
      subheadingEn: '',
      subheadingBn: '',
      bodyEn: 'Write your section content here.',
      bodyBn: 'এখানে আপনার সেকশনের বিস্তারিত লিখুন।',
      spacing: 'standard',
      layout: 'stack',
    };
    setDraft({ ...draft, sections: [...(draft.sections || []), nextSec] });
  };

  const updateSection = (idx: number, patch: Partial<CmsSectionItem>) => {
    if (!draft) return;
    const next = [...(draft.sections || [])];
    next[idx] = { ...next[idx], ...patch };
    setDraft({ ...draft, sections: next });
  };

  const moveSection = (idx: number, dir: -1 | 1) => {
    if (!draft) return;
    const list = [...(draft.sections || [])];
    const target = idx + dir;
    if (target < 0 || target >= list.length) return;
    const [removed] = list.splice(idx, 1);
    list.splice(target, 0, removed);
    setDraft({ ...draft, sections: list });
  };

  const removeSection = (idx: number) => {
    if (!draft) return;
    setDraft({ ...draft, sections: (draft.sections || []).filter((_, i) => i !== idx) });
  };

  // --- Navigation Item Helpers ---
  const addNavItem = () => {
    if (!draft) return;
    const nextItem: CmsNavItem = {
      id: `nav_${Date.now().toString(36)}`,
      labelEn: 'New Link',
      labelBn: 'নতুন লিংক',
      path: '/about',
      visible: true,
      showInNavbar: true,
      showInFooter: true,
    };
    setDraft({ ...draft, navItems: [...(draft.navItems || []), nextItem] });
  };

  const updateNavItem = (idx: number, patch: Partial<CmsNavItem>) => {
    if (!draft) return;
    const next = [...(draft.navItems || [])];
    next[idx] = { ...next[idx], ...patch };
    setDraft({ ...draft, navItems: next });
  };

  const moveNavItem = (idx: number, dir: -1 | 1) => {
    if (!draft) return;
    const list = [...(draft.navItems || [])];
    const target = idx + dir;
    if (target < 0 || target >= list.length) return;
    const [removed] = list.splice(idx, 1);
    list.splice(target, 0, removed);
    setDraft({ ...draft, navItems: list });
  };

  const removeNavItem = (idx: number) => {
    if (!draft) return;
    setDraft({ ...draft, navItems: (draft.navItems || []).filter((_, i) => i !== idx) });
  };

  const formatTimestamp = (iso?: string) => {
    if (!iso) return '—';
    try {
      return new Date(iso).toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-US', {
        dateStyle: 'medium',
        timeStyle: 'short',
      });
    } catch {
      return iso;
    }
  };

  if (loading && pages.length === 0) {
    return (
      <div className="rounded-2xl border theme-border theme-surface-solid p-10 text-center text-sm theme-text-muted">
        {t('পেজ CMS ডেটা লোড হচ্ছে...', 'Loading Website Pages CMS...')}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Studio Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold theme-text-primary">
            {t('সম্পূর্ণ ওয়েবসাইট পেজ ম্যানেজমেন্ট (CMS)', 'Complete Website Page Management Studio')}
          </h1>
          <p className="text-xs theme-text-muted mt-1">
            {t(
              'প্রতিটি পেজ, হেডার, নেভিগেশন, ফুটার ও কাস্টম পেজ এডিট, প্রিভিউ এবং ভার্সন হিস্ট্রি সহ প্রকাশ করুন।',
              'Edit every page, header, navigation menu, footer, and custom landing page with live responsive preview & version rollback.',
            )}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => setShowNewPageForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl brand-btn-primary text-xs font-semibold"
          >
            <FilePlus2 className="w-4 h-4" />
            <span>{t('নতুন কাস্টম পেজ', 'New Custom Page')}</span>
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => loadPages(selectedId)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl brand-btn-secondary text-xs font-semibold"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{t('রিফ্রেশ', 'Refresh')}</span>
          </button>
        </div>
      </div>

      {/* New Custom Page Form */}
      {showNewPageForm && (
        <form
          onSubmit={handleCreateCustomPage}
          className="rounded-2xl border border-[var(--brand-accent)] theme-surface-solid p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-bold theme-text-primary">
              {t('নতুন কাস্টম ওয়েবসাইট পেজ তৈরি করুন', 'Create New Custom Website Page')}
            </h2>
            <button
              type="button"
              onClick={() => setShowNewPageForm(false)}
              className="p-1 theme-text-muted hover:theme-text-primary"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              type="text"
              required
              value={newTitleEn}
              onChange={(e) => setNewTitleEn(e.target.value)}
              placeholder={t('পেজ শিরোনাম (English)*', 'Page Title (English)*')}
              className="px-3 py-2 rounded-xl border theme-input text-xs"
            />
            <input
              type="text"
              value={newTitleBn}
              onChange={(e) => setNewTitleBn(e.target.value)}
              placeholder={t('পেজ শিরোনাম (বাংলা)', 'Page Title (Bengali)')}
              className="px-3 py-2 rounded-xl border theme-input text-xs"
            />
            <input
              type="text"
              required
              value={newSlug}
              onChange={(e) => setNewSlug(e.target.value)}
              placeholder="/my-custom-page"
              className="px-3 py-2 rounded-xl border theme-input text-xs font-mono-tabular"
            />
            <input
              type="text"
              value={newSubtitleEn}
              onChange={(e) => setNewSubtitleEn(e.target.value)}
              placeholder={t('সংক্ষিপ্ত সাবটাইটেল', 'Short Subtitle (Optional)')}
              className="px-3 py-2 rounded-xl border theme-input text-xs"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNewPageForm(false)}
              className="px-3 py-1.5 rounded-lg brand-btn-secondary text-xs font-semibold"
            >
              {t('বাতিল', 'Cancel')}
            </button>
            <button
              type="submit"
              disabled={busy}
              className="px-4 py-1.5 rounded-lg brand-btn-primary text-xs font-semibold"
            >
              {t('পেজ তৈরি করুন', 'Create Page')}
            </button>
          </div>
        </form>
      )}

      {/* Main Split Studio */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Page Navigator */}
        <aside className="xl:col-span-3 rounded-2xl border theme-border theme-surface-solid p-4 space-y-4 max-h-[820px] overflow-y-auto">
          {PAGE_GROUPS.map((group) => {
            const items = pages.filter(group.match);
            if (items.length === 0) return null;
            return (
              <div key={group.id} className="space-y-1.5">
                <p className="px-2 text-[10px] font-bold uppercase tracking-[0.14em] theme-text-muted">
                  {lang === 'bn' ? group.labelBn : group.labelEn}
                </p>
                <div className="space-y-1">
                  {items.map((page) => {
                    const isSelected = page.id === selectedId;
                    const label = lang === 'bn' ? page.draft.titleBn || page.draft.titleEn : page.draft.titleEn;
                    return (
                      <button
                        key={page.id}
                        type="button"
                        onClick={() => selectPage(page)}
                        className={`w-full text-left px-3 py-2 rounded-xl transition-colors flex items-center justify-between gap-2 ${
                          isSelected
                            ? 'brand-btn-primary'
                            : 'theme-text-secondary hover:bg-[var(--brand-surface-muted)]'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold truncate">{label}</p>
                          <p
                            className={`text-[10px] font-mono-tabular truncate ${
                              isSelected ? 'opacity-85' : 'theme-text-muted'
                            }`}
                          >
                            {page.published.slug} · v{page.currentVersionNumber}
                          </p>
                        </div>
                        {page.hasUnpublishedChanges && (
                          <span
                            title={t('অপ্রকাশিত ড্রাফট রয়েছে', 'Unpublished draft changes')}
                            className="w-2 h-2 rounded-full bg-amber-400 shrink-0"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </aside>

        {/* Right Editor & Visual Preview */}
        {selectedRecord && draft && (
          <div className="xl:col-span-9 space-y-5 min-w-0">
            {/* Page Control Bar */}
            <div className="rounded-2xl border theme-border theme-surface-solid p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-lg font-bold theme-text-primary truncate">
                      {lang === 'bn' ? draft.titleBn || draft.titleEn : draft.titleEn}
                    </h2>
                    <span className="text-[11px] font-mono-tabular px-2 py-0.5 rounded border theme-border theme-surface-muted theme-text-secondary">
                      {draft.slug}
                    </span>
                    <span className="text-[11px] font-mono-tabular px-2 py-0.5 rounded bg-[var(--brand-accent-soft)] brand-text-accent font-semibold">
                      Live v{selectedRecord.currentVersionNumber}
                    </span>
                    {(hasUnsavedLocalEdits || hasUnpublishedVsLive) && (
                      <span className="text-[11px] px-2 py-0.5 rounded bg-amber-500/15 text-amber-600 dark:text-amber-400 font-semibold">
                        {hasUnsavedLocalEdits
                          ? t('অসংরক্ষিত এডিট', 'Unsaved Edits')
                          : t('ড্রাফট অপ্রকাশিত', 'Draft Pending Publish')}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] theme-text-muted font-mono-tabular">
                    {t('সর্বশেষ পরিবর্তন:', 'Last modified:')} {formatTimestamp(selectedRecord.lastModifiedAt)} ·{' '}
                    {selectedRecord.lastModifiedBy}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {!selectedRecord.isCore && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setConfirmDeleteCustom((v) => !v)}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-rose-500/40 text-rose-500 hover:bg-rose-500/10 text-xs font-semibold"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{t('পেজ মুছুন', 'Delete Page')}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleDiscardToPublished}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl brand-btn-secondary text-xs font-semibold"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{t('ড্রাফট বাতিল', 'Reset to Live')}</span>
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleSaveDraft}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl brand-btn-secondary text-xs font-semibold border-[var(--brand-accent)]"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{t('ড্রাফট সেভ', 'Save Draft')}</span>
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setConfirmPublish((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl brand-btn-primary text-xs font-semibold"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{t('পরিবর্তন প্রকাশ করুন', 'Publish Changes')}</span>
                  </button>
                </div>
              </div>

              {/* Publish Confirmation Box */}
              {confirmPublish && (
                <div className="rounded-xl border border-[var(--brand-accent)] bg-[var(--brand-accent-soft)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex-1 space-y-2">
                    <p className="text-xs font-bold theme-text-primary">
                      {t(
                        'প্রকাশ নিশ্চিত করুন — এটি লাইভ ওয়েবসাইটে সব ভিজিটরের জন্য প্রদর্শিত হবে এবং নতুন ভার্সন তৈরি করবে।',
                        'Confirm Publishing — Changes go live immediately for all visitors and create a new restore point.',
                      )}
                    </p>
                    <input
                      type="text"
                      value={publishSummary}
                      onChange={(e) => setPublishSummary(e.target.value)}
                      placeholder={t('ভার্সন নোট (ঐচ্ছিক, যেমন: Hero copy updated)', 'Version summary note (optional)')}
                      className="w-full px-3 py-1.5 rounded-lg border theme-input text-xs"
                    />
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setConfirmPublish(false)}
                      className="px-3 py-1.5 rounded-lg brand-btn-secondary text-xs font-semibold"
                    >
                      {t('বাতিল', 'Cancel')}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handlePublishChanges}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg brand-btn-primary text-xs font-semibold"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{t('এখনই প্রকাশ করুন', 'Confirm & Publish')}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Custom Page Delete Confirmation */}
              {confirmDeleteCustom && !selectedRecord.isCore && (
                <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs font-semibold theme-text-primary">
                    {t(
                      `আপনি কি নিশ্চিত "${draft.titleEn}" (${draft.slug}) স্থায়ীভাবে মুছে ফেলতে চান?`,
                      `Permanently delete custom page "${draft.titleEn}" (${draft.slug})?`,
                    )}
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteCustom(false)}
                      className="px-3 py-1.5 rounded-lg brand-btn-secondary text-xs font-semibold"
                    >
                      {t('বাতিল', 'Cancel')}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleDeleteCustomPage}
                      className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
                    >
                      {t('মুছে ফেলা নিশ্চিত করুন', 'Confirm Delete')}
                    </button>
                  </div>
                </div>
              )}

              {/* Editor Mode + Responsive Preview Switcher */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t theme-border">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { id: 'content', label: t('কনটেন্ট ও সেকশন', 'Content & Sections'), icon: <Layout className="w-3.5 h-3.5" /> },
                      { id: 'style', label: t('লেআউট ও ডিজাইন', 'Layout & Styling'), icon: <Globe className="w-3.5 h-3.5" /> },
                      { id: 'seo', label: t('SEO মেটাডেটা', 'SEO Metadata'), icon: <Search className="w-3.5 h-3.5" /> },
                      { id: 'history', label: t(`ভার্সন (${selectedRecord.versions.length})`, `History (${selectedRecord.versions.length})`), icon: <History className="w-3.5 h-3.5" /> },
                    ] as Array<{ id: EditorTab; label: string; icon: React.ReactNode }>
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setEditorTab(tab.id);
                        setPreviewMode('edit');
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                        editorTab === tab.id && previewMode === 'edit'
                          ? 'brand-btn-primary'
                          : 'theme-text-secondary hover:bg-[var(--brand-surface-muted)]'
                      }`}
                    >
                      {tab.icon}
                      <span>{tab.label}</span>
                    </button>
                  ))}
                </div>

                {/* Responsive Preview Mode Bar */}
                <div className="flex items-center gap-1 rounded-xl border theme-border theme-surface-muted p-1">
                  <button
                    type="button"
                    onClick={() => setPreviewMode('edit')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                      previewMode === 'edit' ? 'brand-btn-primary' : 'theme-text-secondary'
                    }`}
                  >
                    {t('এডিট', 'Editor')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode('desktop')}
                    title="Desktop Preview"
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                      previewMode === 'desktop' ? 'brand-btn-primary' : 'theme-text-secondary'
                    }`}
                  >
                    <Monitor className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Desktop</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode('tablet')}
                    title="Tablet Preview"
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                      previewMode === 'tablet' ? 'brand-btn-primary' : 'theme-text-secondary'
                    }`}
                  >
                    <Tablet className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Tablet</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode('mobile')}
                    title="Mobile Preview"
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                      previewMode === 'mobile' ? 'brand-btn-primary' : 'theme-text-secondary'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Mobile</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Responsive Draft Live Preview Viewport */}
            {previewMode !== 'edit' && (
              <div className="rounded-2xl border theme-border theme-surface-muted p-4 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs font-bold theme-text-primary">
                    {t('লাইভ ড্রাফট প্রিভিউ — প্রকাশের আগে ডিজাইন যাচাই করুন', 'Live Draft Preview — Inspect before publishing')} ({previewMode.toUpperCase()})
                  </p>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPreviewLang('en')}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                        previewLang === 'en' ? 'brand-btn-primary' : 'brand-btn-secondary'
                      }`}
                    >
                      EN
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewLang('bn')}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                        previewLang === 'bn' ? 'brand-btn-primary' : 'brand-btn-secondary'
                      }`}
                    >
                      বাংলা
                    </button>
                  </div>
                </div>

                <div className="w-full overflow-x-auto flex justify-center py-2">
                  <div
                    className={`rounded-2xl border theme-border bg-[var(--brand-canvas)] shadow-lg overflow-hidden transition-all ${
                      previewMode === 'mobile'
                        ? 'w-[390px]'
                        : previewMode === 'tablet'
                          ? 'w-[768px]'
                          : 'w-full'
                    }`}
                  >
                    <CmsPagePreviewCanvas
                      pageId={selectedRecord.id}
                      snapshot={draft}
                      onNavigate={() => {}}
                      projects={projects}
                      posts={posts}
                      previewLang={previewLang}
                      isPreviewFrame={true}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Editor Sub-tab 1: Content & Sections */}
            {previewMode === 'edit' && editorTab === 'content' && (
              <div className="space-y-5">
                {/* Main Page Copy Card */}
                <div className="rounded-2xl border theme-border theme-surface-solid p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-base font-bold theme-text-primary">
                      {t('মূল পেজ শিরোনাম, বিবরণ ও হিরো মিডিয়া', 'Page Heading, Description & Hero Media')}
                    </h3>
                    {selectedRecord.category === 'custom' && (
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-semibold theme-text-muted">Slug:</span>
                        <input
                          type="text"
                          value={draft.slug}
                          onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
                          className="px-2.5 py-1 rounded-lg border theme-input text-xs font-mono-tabular"
                        />
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <label className="space-y-1 text-xs font-semibold theme-text-secondary">
                      <span>{t('শিরোনাম (English)', 'Title (English)')}</span>
                      <input
                        type="text"
                        value={draft.titleEn}
                        onChange={(e) => setDraft({ ...draft, titleEn: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                      />
                    </label>
                    <label className="space-y-1 text-xs font-semibold theme-text-secondary">
                      <span>{t('শিরোনাম (বাংলা)', 'Title (Bengali)')}</span>
                      <input
                        type="text"
                        value={draft.titleBn}
                        onChange={(e) => setDraft({ ...draft, titleBn: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                      />
                    </label>
                    <label className="space-y-1 text-xs font-semibold theme-text-secondary">
                      <span>{t('সাবটাইটেল (English)', 'Subtitle (English)')}</span>
                      <input
                        type="text"
                        value={draft.subtitleEn}
                        onChange={(e) => setDraft({ ...draft, subtitleEn: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                      />
                    </label>
                    <label className="space-y-1 text-xs font-semibold theme-text-secondary">
                      <span>{t('সাবটাইটেল (বাংলা)', 'Subtitle (Bengali)')}</span>
                      <input
                        type="text"
                        value={draft.subtitleBn}
                        onChange={(e) => setDraft({ ...draft, subtitleBn: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                      />
                    </label>
                    <label className="space-y-1 text-xs font-semibold theme-text-secondary">
                      <span>{t('ব্যাজ / লেবেল (English)', 'Eyebrow Badge (English)')}</span>
                      <input
                        type="text"
                        value={draft.badgeEn || ''}
                        onChange={(e) => setDraft({ ...draft, badgeEn: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                      />
                    </label>
                    <label className="space-y-1 text-xs font-semibold theme-text-secondary">
                      <span>{t('ব্যাজ / লেবেল (বাংলা)', 'Eyebrow Badge (Bengali)')}</span>
                      <input
                        type="text"
                        value={draft.badgeBn || ''}
                        onChange={(e) => setDraft({ ...draft, badgeBn: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <label className="space-y-1 text-xs font-semibold theme-text-secondary">
                      <span>{t('মূল বিবরণ (English)', 'Body / Description (English)')}</span>
                      <textarea
                        rows={4}
                        value={draft.descriptionEn}
                        onChange={(e) => setDraft({ ...draft, descriptionEn: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                      />
                    </label>
                    <label className="space-y-1 text-xs font-semibold theme-text-secondary">
                      <span>{t('মূল বিবরণ (বাংলা)', 'Body / Description (Bengali)')}</span>
                      <textarea
                        rows={4}
                        value={draft.descriptionBn}
                        onChange={(e) => setDraft({ ...draft, descriptionBn: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                      />
                    </label>
                  </div>

                  {/* Header-specific Guest CTA */}
                  {selectedRecord.id === 'header' && (
                    <div className="rounded-xl border theme-border theme-surface-muted p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <label className="space-y-1 text-xs font-semibold theme-text-secondary">
                        <span>{t('গেস্ট বাটন (EN)', 'Sign In Button Label (EN)')}</span>
                        <input
                          type="text"
                          value={draft.headerCtaGuestLabelEn || ''}
                          onChange={(e) => setDraft({ ...draft, headerCtaGuestLabelEn: e.target.value })}
                          className="w-full px-3 py-1.5 rounded-lg border theme-input text-xs"
                        />
                      </label>
                      <label className="space-y-1 text-xs font-semibold theme-text-secondary">
                        <span>{t('গেস্ট বাটন (BN)', 'Sign In Button Label (BN)')}</span>
                        <input
                          type="text"
                          value={draft.headerCtaGuestLabelBn || ''}
                          onChange={(e) => setDraft({ ...draft, headerCtaGuestLabelBn: e.target.value })}
                          className="w-full px-3 py-1.5 rounded-lg border theme-input text-xs"
                        />
                      </label>
                      <label className="space-y-1 text-xs font-semibold theme-text-secondary">
                        <span>{t('বাটন লিংক', 'CTA Link')}</span>
                        <input
                          type="text"
                          value={draft.headerCtaGuestLink || ''}
                          onChange={(e) => setDraft({ ...draft, headerCtaGuestLink: e.target.value })}
                          className="w-full px-3 py-1.5 rounded-lg border theme-input text-xs font-mono-tabular"
                        />
                      </label>
                    </div>
                  )}

                  {/* Footer-specific Newsletter & Copyright */}
                  {selectedRecord.id === 'footer' && (
                    <div className="rounded-xl border theme-border theme-surface-muted p-4 space-y-3">
                      <p className="text-xs font-bold theme-text-primary">
                        {t('ফুটার কপিরাইট ও নিউজলেটার টেক্সট', 'Footer Copyright & Newsletter Copy')}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={draft.footerNewsletterTitleEn || ''}
                          onChange={(e) => setDraft({ ...draft, footerNewsletterTitleEn: e.target.value })}
                          placeholder="Newsletter Heading (EN)"
                          className="px-3 py-1.5 rounded-lg border theme-input text-xs"
                        />
                        <input
                          type="text"
                          value={draft.footerNewsletterTitleBn || ''}
                          onChange={(e) => setDraft({ ...draft, footerNewsletterTitleBn: e.target.value })}
                          placeholder="Newsletter Heading (BN)"
                          className="px-3 py-1.5 rounded-lg border theme-input text-xs"
                        />
                        <input
                          type="text"
                          value={draft.footerNewsletterDescEn || ''}
                          onChange={(e) => setDraft({ ...draft, footerNewsletterDescEn: e.target.value })}
                          placeholder="Newsletter Description (EN)"
                          className="px-3 py-1.5 rounded-lg border theme-input text-xs"
                        />
                        <input
                          type="text"
                          value={draft.footerNewsletterDescBn || ''}
                          onChange={(e) => setDraft({ ...draft, footerNewsletterDescBn: e.target.value })}
                          placeholder="Newsletter Description (BN)"
                          className="px-3 py-1.5 rounded-lg border theme-input text-xs"
                        />
                        <input
                          type="text"
                          value={draft.footerCopyrightEn || ''}
                          onChange={(e) => setDraft({ ...draft, footerCopyrightEn: e.target.value })}
                          placeholder="Copyright Line (EN)"
                          className="px-3 py-1.5 rounded-lg border theme-input text-xs"
                        />
                        <input
                          type="text"
                          value={draft.footerCopyrightBn || ''}
                          onChange={(e) => setDraft({ ...draft, footerCopyrightBn: e.target.value })}
                          placeholder="Copyright Line (BN)"
                          className="px-3 py-1.5 rounded-lg border theme-input text-xs"
                        />
                      </div>
                    </div>
                  )}

                  {/* Standard Page CTA & Hero Image (not needed on chrome navigation) */}
                  {selectedRecord.category !== 'chrome' && (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t theme-border">
                        <label className="space-y-1 text-xs font-semibold theme-text-secondary">
                          <span>{t('বাটন টেক্সট (EN)', 'Primary Button (EN)')}</span>
                          <input
                            type="text"
                            value={draft.primaryButtonLabelEn || ''}
                            onChange={(e) => setDraft({ ...draft, primaryButtonLabelEn: e.target.value })}
                            placeholder="Explore Work"
                            className="w-full px-3 py-1.5 rounded-lg border theme-input text-xs"
                          />
                        </label>
                        <label className="space-y-1 text-xs font-semibold theme-text-secondary">
                          <span>{t('বাটন টেক্সট (BN)', 'Primary Button (BN)')}</span>
                          <input
                            type="text"
                            value={draft.primaryButtonLabelBn || ''}
                            onChange={(e) => setDraft({ ...draft, primaryButtonLabelBn: e.target.value })}
                            placeholder="কাজ দেখুন"
                            className="w-full px-3 py-1.5 rounded-lg border theme-input text-xs"
                          />
                        </label>
                        <label className="space-y-1 text-xs font-semibold theme-text-secondary">
                          <span>{t('বাটন লিংক URL', 'Button Link')}</span>
                          <input
                            type="text"
                            value={draft.primaryButtonLink || ''}
                            onChange={(e) => setDraft({ ...draft, primaryButtonLink: e.target.value })}
                            placeholder="/contact"
                            className="w-full px-3 py-1.5 rounded-lg border theme-input text-xs font-mono-tabular"
                          />
                        </label>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t theme-border">
                        <div className="space-y-1">
                          <label className="text-xs font-semibold theme-text-secondary flex flex-wrap items-center justify-between gap-2">
                            <span>{t('হিরো ছবির URL', 'Hero Image URL')}</span>
                            <span className="inline-flex items-center gap-2.5">
                              <label className="cursor-pointer inline-flex items-center gap-1 text-[11px] brand-text-accent hover:underline">
                                <Upload className="w-3 h-3" />
                                <span>
                                  {uploadingSlot === 'hero'
                                    ? t('আপলোড...', 'Uploading...')
                                    : t('আপলোড', 'Upload File')}
                                </span>
                                <input
                                  type="file"
                                  accept="image/jpeg,image/png,image/webp,image/svg+xml"
                                  className="hidden"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    e.target.value = '';
                                    if (file) void handleDirectCmsImageUpload(file, 'hero');
                                  }}
                                />
                              </label>
                              <button
                                type="button"
                                onClick={() =>
                                  setMediaPickerTarget(mediaPickerTarget === 'hero' ? null : 'hero')
                                }
                                className="inline-flex items-center gap-1 text-[11px] brand-text-accent hover:underline"
                              >
                                <ImageIcon className="w-3 h-3" />
                                <span>{t('মিডিয়া থেকে বাছুন', 'Pick from Media')}</span>
                              </button>
                            </span>
                          </label>
                          <input
                            type="text"
                            value={draft.heroImageUrl || ''}
                            onChange={(e) => setDraft({ ...draft, heroImageUrl: e.target.value })}
                            placeholder="https://... or /uploads/..."
                            className="w-full px-3 py-1.5 rounded-lg border theme-input text-xs"
                          />
                        </div>
                        <label className="space-y-1 text-xs font-semibold theme-text-secondary">
                          <span>{t('ছবির Alt টেক্সট', 'Hero Image Alt Text')}</span>
                          <input
                            type="text"
                            value={draft.heroImageAlt || ''}
                            onChange={(e) => setDraft({ ...draft, heroImageAlt: e.target.value })}
                            className="w-full px-3 py-1.5 rounded-lg border theme-input text-xs"
                          />
                        </label>
                        <label className="space-y-1 text-xs font-semibold theme-text-secondary">
                          <span>{t('ছবির ক্যাপশন (EN)', 'Image Caption (EN)')}</span>
                          <input
                            type="text"
                            value={draft.heroImageCaptionEn || ''}
                            onChange={(e) => setDraft({ ...draft, heroImageCaptionEn: e.target.value })}
                            className="w-full px-3 py-1.5 rounded-lg border theme-input text-xs"
                          />
                        </label>
                        <label className="space-y-1 text-xs font-semibold theme-text-secondary">
                          <span>{t('ছবির ক্যাপশন (BN)', 'Image Caption (BN)')}</span>
                          <input
                            type="text"
                            value={draft.heroImageCaptionBn || ''}
                            onChange={(e) => setDraft({ ...draft, heroImageCaptionBn: e.target.value })}
                            className="w-full px-3 py-1.5 rounded-lg border theme-input text-xs"
                          />
                        </label>
                      </div>
                    </>
                  )}

                  {/* Quick Media Library Picker */}
                  {mediaPickerTarget && mediaAssets.length > 0 && (
                    <div className="rounded-xl border border-[var(--brand-accent)] theme-surface-muted p-4 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold theme-text-primary">
                          {t('মিডিয়া লাইব্রেরি থেকে ছবি নির্বাচন করুন', 'Select Image from Media Library')}
                        </p>
                        <button
                          type="button"
                          onClick={() => setMediaPickerTarget(null)}
                          className="text-xs theme-text-muted hover:theme-text-primary"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2 max-h-48 overflow-y-auto">
                        {mediaAssets.map((asset) => (
                          <button
                            key={asset.id}
                            type="button"
                            onClick={() => {
                              if (mediaPickerTarget === 'hero') {
                                setDraft({
                                  ...draft,
                                  heroImageUrl: asset.url,
                                  heroImageAlt: draft.heroImageAlt || asset.altText || asset.name,
                                });
                              } else {
                                const idx = (draft.sections || []).findIndex(
                                  (s) => s.id === mediaPickerTarget,
                                );
                                if (idx >= 0) {
                                  updateSection(idx, {
                                    imageUrl: asset.url,
                                    imageAlt: asset.altText || asset.name,
                                  });
                                }
                              }
                              setMediaPickerTarget(null);
                            }}
                            className="rounded-lg border theme-border overflow-hidden text-left hover:border-[var(--brand-accent)] bg-black/5"
                          >
                            <img
                              src={asset.url}
                              alt={asset.altText || asset.name}
                              className="w-full h-16 object-cover"
                            />
                            <p className="text-[10px] p-1 truncate theme-text-secondary">
                              {asset.name}
                            </p>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Navigation Menu Builder (only for 'navigation' page) */}
                {selectedRecord.id === 'navigation' && (
                  <div className="rounded-2xl border theme-border theme-surface-solid p-6 space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <NavIcon className="w-4 h-4 brand-text-accent" />
                        <h3 className="font-display text-base font-bold theme-text-primary">
                          {t('নেভিগেশন মেনু লিংকসমূহ (রিঅর্ডার ও নিয়ন্ত্রণ)', 'Navigation Menu Links (Order & Visibility)')}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={addNavItem}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl brand-btn-primary text-xs font-semibold"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{t('লিংক যোগ করুন', 'Add Nav Item')}</span>
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      {(draft.navItems || []).map((item, idx) => (
                        <div
                          key={item.id}
                          className="rounded-xl border theme-border theme-surface-muted p-3.5 space-y-2.5"
                        >
                          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                            <input
                              type="text"
                              value={item.labelEn}
                              onChange={(e) => updateNavItem(idx, { labelEn: e.target.value })}
                              placeholder="Label (EN)"
                              className="sm:col-span-3 px-2.5 py-1.5 rounded-lg border theme-input text-xs font-semibold"
                            />
                            <input
                              type="text"
                              value={item.labelBn}
                              onChange={(e) => updateNavItem(idx, { labelBn: e.target.value })}
                              placeholder="Label (BN)"
                              className="sm:col-span-3 px-2.5 py-1.5 rounded-lg border theme-input text-xs"
                            />
                            <input
                              type="text"
                              value={item.path}
                              onChange={(e) => updateNavItem(idx, { path: e.target.value })}
                              placeholder="/path or https://..."
                              className="sm:col-span-4 px-2.5 py-1.5 rounded-lg border theme-input text-xs font-mono-tabular"
                            />
                            <div className="sm:col-span-2 flex items-center justify-end gap-1">
                              <button
                                type="button"
                                onClick={() => moveNavItem(idx, -1)}
                                disabled={idx === 0}
                                aria-label="Move up"
                                className="p-1.5 rounded-lg theme-surface-solid border theme-border disabled:opacity-40"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => moveNavItem(idx, 1)}
                                disabled={idx === (draft.navItems || []).length - 1}
                                aria-label="Move down"
                                className="p-1.5 rounded-lg theme-surface-solid border theme-border disabled:opacity-40"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => removeNavItem(idx)}
                                aria-label="Remove nav link"
                                className="p-1.5 text-rose-500 hover:bg-rose-500/10 rounded-lg"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-4 text-[11px] font-semibold theme-text-secondary">
                            <label className="inline-flex items-center gap-1.5 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={item.visible !== false}
                                onChange={(e) => updateNavItem(idx, { visible: e.target.checked })}
                                className="accent-[var(--brand-accent)]"
                              />
                              <span>{t('দৃশ্যমান', 'Visible')}</span>
                            </label>
                            <label className="inline-flex items-center gap-1.5 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={item.showInNavbar !== false}
                                onChange={(e) => updateNavItem(idx, { showInNavbar: e.target.checked })}
                                className="accent-[var(--brand-accent)]"
                              />
                              <span>{t('শীর্ষ মেনুতে দেখান', 'Show in Top Navbar')}</span>
                            </label>
                            <label className="inline-flex items-center gap-1.5 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={item.showInFooter !== false}
                                onChange={(e) => updateNavItem(idx, { showInFooter: e.target.checked })}
                                className="accent-[var(--brand-accent)]"
                              />
                              <span>{t('ফুটারে দেখান', 'Show in Footer')}</span>
                            </label>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Dynamic Sections Builder */}
                {selectedRecord.id !== 'navigation' && (
                  <div className="rounded-2xl border theme-border theme-surface-solid p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="font-display text-base font-bold theme-text-primary">
                          {t('পেজ সেকশন বিল্ডার', 'Page Sections Builder')}
                        </h3>
                        <p className="text-xs theme-text-muted">
                          {t(
                            'সেকশন যোগ, মুছে ফেলা, উপরে-নিচে সাজানো, লুকানো এবং টেক্সট/ছবি/বাটন পরিবর্তন করুন।',
                            'Add, remove, reorder, hide, or customize headings, paragraphs, images, buttons, spacing, and colors.',
                          )}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={addSection}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl brand-btn-primary text-xs font-semibold"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{t('নতুন সেকশন যোগ', 'Add Section')}</span>
                      </button>
                    </div>

                    {/* One-Click Section Templates */}
                    <div className="flex flex-wrap items-center gap-2 pt-1 pb-2 border-b theme-border">
                      <span className="text-[11px] font-semibold theme-text-muted mr-1">
                        {t('কুইক টেমপ্লেট:', 'Quick Templates:')}
                      </span>
                      {[
                        {
                          label: t('ইমেজ + বিবরণ', 'Image + Story'),
                          layout: 'split-right' as CmsSectionLayout,
                          headingEn: 'Precision Craftsmanship & Process',
                          headingBn: 'নির্ভুল কাজের প্রক্রিয়া',
                          subheadingEn: 'Highlight Block',
                          subheadingBn: 'বিশেষ অংশ',
                          bodyEn: 'Describe how your service or project solves real customer problems with clear outcomes.',
                          bodyBn: 'আপনার সেবা বা প্রজেক্ট কীভাবে গ্রাহকদের বাস্তব সমস্যার সমাধান করে তা লিখুন।',
                          imageUrl: mediaAssets[0]?.url || '/src/assets/images/project_aether_web_1797100966174.jpg',
                          buttonLabelEn: 'Learn More',
                          buttonLabelBn: 'বিস্তারিত',
                          buttonLink: '/contact',
                        },
                        {
                          label: t('ফিচার গ্রিড', 'Feature Grid'),
                          layout: 'grid' as CmsSectionLayout,
                          headingEn: 'Core Capabilities & Standards',
                          headingBn: 'মূল সক্ষমতা ও মানদণ্ড',
                          subheadingEn: 'Why Choose Us',
                          subheadingBn: 'কেন আমাদের বেছে নেবেন',
                          bodyEn: 'Share concise highlights separated by blank lines to present key strengths cleanly.',
                          bodyBn: 'গুরুত্বপূর্ণ বৈশিষ্ট্য ও সেবার মান সংক্ষিপ্ত প্যারাগ্রাফে তুলে ধরুন।',
                          buttonLabelEn: 'Explore Services',
                          buttonLabelBn: 'সেবাসমূহ দেখুন',
                          buttonLink: '/services',
                        },
                        {
                          label: t('ঘোষণা / ব্যানার', 'Announcement Banner'),
                          layout: 'stack' as CmsSectionLayout,
                          headingEn: 'Important Update or Featured Announcement',
                          headingBn: 'গুরুত্বপূর্ণ আপডেট বা ঘোষণা',
                          subheadingEn: 'Notice',
                          subheadingBn: 'বিজ্ঞপ্তি',
                          bodyEn: 'Announce new product launches, China parts restocks, or upcoming IT news series.',
                          bodyBn: 'নতুন প্রোডাক্ট, চায়না পার্টস স্টক বা নতুন আইটি নিউজ সিরিজের ঘোষণা দিন।',
                          buttonLabelEn: 'Contact Now',
                          buttonLabelBn: 'যোগাযোগ করুন',
                          buttonLink: '/contact',
                        },
                      ].map((tpl) => (
                        <button
                          key={tpl.label}
                          type="button"
                          onClick={() => {
                            const newSec: CmsSectionItem = {
                              id: `sec_${Date.now().toString(36)}`,
                              visible: true,
                              headingEn: tpl.headingEn,
                              headingBn: tpl.headingBn,
                              subheadingEn: tpl.subheadingEn,
                              subheadingBn: tpl.subheadingBn,
                              bodyEn: tpl.bodyEn,
                              bodyBn: tpl.bodyBn,
                              imageUrl: tpl.imageUrl,
                              buttonLabelEn: tpl.buttonLabelEn,
                              buttonLabelBn: tpl.buttonLabelBn,
                              buttonLink: tpl.buttonLink,
                              layout: tpl.layout,
                              spacing: 'standard',
                            };
                            setDraft({ ...draft, sections: [...(draft.sections || []), newSec] });
                            notify(t(`"${tpl.label}" সেকশন যোগ হয়েছে।`, `Added "${tpl.label}" template section.`), 'success');
                          }}
                          className="px-2.5 py-1.5 rounded-lg brand-btn-secondary text-[11px] font-semibold"
                        >
                          + {tpl.label}
                        </button>
                      ))}
                    </div>

                    {(draft.sections || []).length === 0 ? (
                      <div className="rounded-xl border theme-border theme-surface-muted p-6 text-center text-xs theme-text-muted">
                        {t(
                          'এখনো কোনো অতিরিক্ত সেকশন যোগ করা হয়নি। শুরু করতে "নতুন সেকশন যোগ" ক্লিক করুন।',
                          'No custom sections yet. Click "Add Section" to build rich content blocks.',
                        )}
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {(draft.sections || []).map((sec, idx) => (
                          <div
                            key={sec.id}
                            className={`rounded-xl border p-4 space-y-3.5 transition-opacity ${
                              sec.visible === false
                                ? 'theme-border theme-surface-muted opacity-70'
                                : 'theme-border theme-surface-muted'
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b theme-border">
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="font-mono-tabular text-[11px] font-bold px-2 py-0.5 rounded brand-btn-secondary">
                                  #{idx + 1}
                                </span>
                                <span className="text-xs font-bold theme-text-primary truncate">
                                  {sec.headingEn || sec.headingBn || t('শিরোনামহীন সেকশন', 'Untitled Section')}
                                </span>
                                {sec.visible === false && (
                                  <span className="text-[10px] font-semibold text-amber-500">
                                    ({t('লুকানো', 'Hidden')})
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => updateSection(idx, { visible: sec.visible === false })}
                                  title={sec.visible === false ? 'Show Section' : 'Hide Section'}
                                  className="p-1.5 rounded-lg border theme-border theme-surface-solid theme-text-secondary"
                                >
                                  {sec.visible === false ? (
                                    <EyeOff className="w-3.5 h-3.5" />
                                  ) : (
                                    <Eye className="w-3.5 h-3.5" />
                                  )}
                                </button>
                                <button
                                  type="button"
                                  disabled={idx === 0}
                                  onClick={() => moveSection(idx, -1)}
                                  title="Move Up"
                                  className="p-1.5 rounded-lg border theme-border theme-surface-solid disabled:opacity-40"
                                >
                                  <ArrowUp className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  disabled={idx === (draft.sections || []).length - 1}
                                  onClick={() => moveSection(idx, 1)}
                                  title="Move Down"
                                  className="p-1.5 rounded-lg border theme-border theme-surface-solid disabled:opacity-40"
                                >
                                  <ArrowDown className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => removeSection(idx)}
                                  title="Delete Section"
                                  className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <input
                                type="text"
                                value={sec.headingEn}
                                onChange={(e) => updateSection(idx, { headingEn: e.target.value })}
                                placeholder="Section Heading (EN)"
                                className="px-3 py-1.5 rounded-lg border theme-input text-xs font-semibold"
                              />
                              <input
                                type="text"
                                value={sec.headingBn}
                                onChange={(e) => updateSection(idx, { headingBn: e.target.value })}
                                placeholder="Section Heading (BN)"
                                className="px-3 py-1.5 rounded-lg border theme-input text-xs font-semibold"
                              />
                              <input
                                type="text"
                                value={sec.subheadingEn || ''}
                                onChange={(e) => updateSection(idx, { subheadingEn: e.target.value })}
                                placeholder="Eyebrow / Subheading (EN)"
                                className="px-3 py-1.5 rounded-lg border theme-input text-xs"
                              />
                              <input
                                type="text"
                                value={sec.subheadingBn || ''}
                                onChange={(e) => updateSection(idx, { subheadingBn: e.target.value })}
                                placeholder="Eyebrow / Subheading (BN)"
                                className="px-3 py-1.5 rounded-lg border theme-input text-xs"
                              />
                              <textarea
                                rows={3}
                                value={sec.bodyEn}
                                onChange={(e) => updateSection(idx, { bodyEn: e.target.value })}
                                placeholder="Paragraph Content (EN) — blank line splits cards in Grid layout"
                                className="px-3 py-1.5 rounded-lg border theme-input text-xs"
                              />
                              <textarea
                                rows={3}
                                value={sec.bodyBn}
                                onChange={(e) => updateSection(idx, { bodyBn: e.target.value })}
                                placeholder="Paragraph Content (BN)"
                                className="px-3 py-1.5 rounded-lg border theme-input text-xs"
                              />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                              <div className="space-y-1">
                                <div className="flex items-center justify-between text-[11px] font-semibold theme-text-muted">
                                  <span>{t('ছবির URL', 'Image URL')}</span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setMediaPickerTarget(
                                        mediaPickerTarget === sec.id ? null : sec.id,
                                      )
                                    }
                                    className="brand-text-accent hover:underline"
                                  >
                                    {t('বাছুন', 'Pick')}
                                  </button>
                                </div>
                                <input
                                  type="text"
                                  value={sec.imageUrl || ''}
                                  onChange={(e) => updateSection(idx, { imageUrl: e.target.value })}
                                  placeholder="https://..."
                                  className="w-full px-2.5 py-1.5 rounded-lg border theme-input text-xs"
                                />
                              </div>
                              <div className="space-y-1">
                                <span className="text-[11px] font-semibold theme-text-muted">
                                  {t('ছবির Alt টেক্সট', 'Image Alt')}
                                </span>
                                <input
                                  type="text"
                                  value={sec.imageAlt || ''}
                                  onChange={(e) => updateSection(idx, { imageAlt: e.target.value })}
                                  className="w-full px-2.5 py-1.5 rounded-lg border theme-input text-xs"
                                />
                              </div>
                              <div className="space-y-1">
                                <span className="text-[11px] font-semibold theme-text-muted">
                                  {t('ক্যাপশন (EN / BN)', 'Caption (EN)')}
                                </span>
                                <input
                                  type="text"
                                  value={sec.imageCaptionEn || ''}
                                  onChange={(e) => updateSection(idx, { imageCaptionEn: e.target.value })}
                                  className="w-full px-2.5 py-1.5 rounded-lg border theme-input text-xs"
                                />
                              </div>
                              <input
                                type="text"
                                value={sec.buttonLabelEn || ''}
                                onChange={(e) => updateSection(idx, { buttonLabelEn: e.target.value })}
                                placeholder="Button Label (EN)"
                                className="px-2.5 py-1.5 rounded-lg border theme-input text-xs"
                              />
                              <input
                                type="text"
                                value={sec.buttonLabelBn || ''}
                                onChange={(e) => updateSection(idx, { buttonLabelBn: e.target.value })}
                                placeholder="Button Label (BN)"
                                className="px-2.5 py-1.5 rounded-lg border theme-input text-xs"
                              />
                              <input
                                type="text"
                                value={sec.buttonLink || ''}
                                onChange={(e) => updateSection(idx, { buttonLink: e.target.value })}
                                placeholder="Button Link (/contact or https://)"
                                className="px-2.5 py-1.5 rounded-lg border theme-input text-xs font-mono-tabular"
                              />
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t theme-border">
                              <label className="space-y-1 text-[11px] font-semibold theme-text-muted">
                                <span>{t('লেআউট', 'Layout')}</span>
                                <select
                                  value={sec.layout || 'stack'}
                                  onChange={(e) =>
                                    updateSection(idx, { layout: e.target.value as CmsSectionLayout })
                                  }
                                  className="w-full px-2 py-1.5 rounded-lg border theme-input text-xs"
                                >
                                  <option value="stack">Stack (Full Width)</option>
                                  <option value="split-right">Split (Image Right)</option>
                                  <option value="split-left">Split (Image Left)</option>
                                  <option value="grid">Two-Column Grid</option>
                                </select>
                              </label>
                              <label className="space-y-1 text-[11px] font-semibold theme-text-muted">
                                <span>{t('স্পেসিং', 'Spacing')}</span>
                                <select
                                  value={sec.spacing || 'standard'}
                                  onChange={(e) =>
                                    updateSection(idx, { spacing: e.target.value as CmsSpacingScale })
                                  }
                                  className="w-full px-2 py-1.5 rounded-lg border theme-input text-xs"
                                >
                                  <option value="compact">Compact</option>
                                  <option value="standard">Standard</option>
                                  <option value="spacious">Spacious</option>
                                </select>
                              </label>
                              <label className="space-y-1 text-[11px] font-semibold theme-text-muted">
                                <span>{t('ব্যাকগ্রাউন্ড কালার', 'Background')}</span>
                                <div className="flex items-center gap-1">
                                  <input
                                    type="color"
                                    value={sec.backgroundColor || '#0f172a'}
                                    onChange={(e) =>
                                      updateSection(idx, { backgroundColor: e.target.value })
                                    }
                                    className="w-7 h-7 rounded border theme-border cursor-pointer p-0.5"
                                  />
                                  <input
                                    type="text"
                                    value={sec.backgroundColor || ''}
                                    placeholder="Auto"
                                    onChange={(e) =>
                                      updateSection(idx, { backgroundColor: e.target.value })
                                    }
                                    className="w-full px-2 py-1 rounded-lg border theme-input text-[11px] font-mono-tabular"
                                  />
                                </div>
                              </label>
                              <label className="space-y-1 text-[11px] font-semibold theme-text-muted">
                                <span>{t('টেক্সট কালার', 'Text Color')}</span>
                                <div className="flex items-center gap-1">
                                  <input
                                    type="color"
                                    value={sec.textColor || '#f8fafc'}
                                    onChange={(e) => updateSection(idx, { textColor: e.target.value })}
                                    className="w-7 h-7 rounded border theme-border cursor-pointer p-0.5"
                                  />
                                  <input
                                    type="text"
                                    value={sec.textColor || ''}
                                    placeholder="Auto"
                                    onChange={(e) => updateSection(idx, { textColor: e.target.value })}
                                    className="w-full px-2 py-1 rounded-lg border theme-input text-[11px] font-mono-tabular"
                                  />
                                </div>
                              </label>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Editor Sub-tab 2: Layout & Styling */}
            {previewMode === 'edit' && editorTab === 'style' && (
              <div className="rounded-2xl border theme-border theme-surface-solid p-6 space-y-5">
                <h3 className="font-display text-base font-bold theme-text-primary">
                  {t('পেজ লেআউট, স্পেসিং, টাইপোগ্রাফি ও কালার ওভাররাইড', 'Page Layout, Spacing, Typography & Color Overrides')}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <label className="space-y-1.5 text-xs font-semibold theme-text-secondary">
                    <span>{t('কনটেইনার প্রস্থ', 'Container Width')}</span>
                    <select
                      value={draft.containerWidth || 'standard'}
                      onChange={(e) =>
                        setDraft({ ...draft, containerWidth: e.target.value as CmsContainerWidth })
                      }
                      className="w-full px-3 py-2 rounded-xl border theme-input text-xs"
                    >
                      <option value="narrow">Narrow (4xl Reading Focus)</option>
                      <option value="standard">Standard (6xl Balanced)</option>
                      <option value="wide">Wide (1440px Showcase)</option>
                    </select>
                  </label>
                  <label className="space-y-1.5 text-xs font-semibold theme-text-secondary">
                    <span>{t('সেকশন স্পেসিং', 'Section Spacing')}</span>
                    <select
                      value={draft.spacing || 'standard'}
                      onChange={(e) =>
                        setDraft({ ...draft, spacing: e.target.value as CmsSpacingScale })
                      }
                      className="w-full px-3 py-2 rounded-xl border theme-input text-xs"
                    >
                      <option value="compact">Compact</option>
                      <option value="standard">Standard</option>
                      <option value="spacious">Spacious</option>
                    </select>
                  </label>
                  <label className="space-y-1.5 text-xs font-semibold theme-text-secondary">
                    <span>{t('টাইপোগ্রাফি স্কেল', 'Typography Scale')}</span>
                    <select
                      value={draft.typographyScale || 'modern'}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          typographyScale: e.target.value as CmsTypographyScale,
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border theme-input text-xs"
                    >
                      <option value="editorial">Editorial (Refined)</option>
                      <option value="modern">Modern (Default)</option>
                      <option value="bold">Bold Display</option>
                    </select>
                  </label>
                </div>

                {/* One-Click Color Style Presets */}
                <div className="space-y-2 pt-2 border-t theme-border">
                  <p className="text-xs font-semibold theme-text-secondary">
                    {t('কুইক কালার প্রিসেট (এক ক্লিকে ডিজাইন বদলান)', 'Quick Page Style Presets')}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      {
                        label: t('থিম ডিফল্ট', 'Theme Default'),
                        bg: '',
                        surface: '',
                        text: '',
                      },
                      {
                        label: t('ক্রিস্প লাইট', 'Clean Light'),
                        bg: '#f4f7fb',
                        surface: '#ffffff',
                        text: '#0f172a',
                      },
                      {
                        label: t('ডিপ নেভি ডার্ক', 'Deep Navy'),
                        bg: '#060e1d',
                        surface: '#0c172e',
                        text: '#f8fafc',
                      },
                      {
                        label: t('ওয়ার্ম এডিটোরিয়াল', 'Warm Editorial'),
                        bg: '#faf7f0',
                        surface: '#ffffff',
                        text: '#1c1917',
                      },
                      {
                        label: t('এমেরাল্ড সফট', 'Emerald Soft'),
                        bg: '#f2f9f6',
                        surface: '#ffffff',
                        text: '#062820',
                      },
                    ].map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            backgroundColor: preset.bg,
                            surfaceColor: preset.surface,
                            textColor: preset.text,
                          })
                        }
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg brand-btn-secondary text-xs font-semibold"
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/15"
                          style={{ backgroundColor: preset.bg || 'var(--brand-canvas)' }}
                        />
                        <span>{preset.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t theme-border">
                  {(
                    [
                      { key: 'backgroundColor', label: t('পেজ ব্যাকগ্রাউন্ড', 'Page Background'), fallback: '#f1f6fd' },
                      { key: 'surfaceColor', label: t('কার্ড / সারফেস', 'Card / Surface'), fallback: '#ffffff' },
                      { key: 'textColor', label: t('পেজ টেক্সট কালার', 'Page Text Color'), fallback: '#0c1a30' },
                    ] as const
                  ).map((field) => {
                    const val = draft[field.key] || '';
                    return (
                      <div key={field.key} className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold theme-text-secondary">
                            {field.label}
                          </span>
                          {val && (
                            <button
                              type="button"
                              onClick={() => setDraft({ ...draft, [field.key]: '' })}
                              className="text-[11px] brand-text-accent hover:underline"
                            >
                              {t('অটো', 'Reset')}
                            </button>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={val || field.fallback}
                            onChange={(e) => setDraft({ ...draft, [field.key]: e.target.value })}
                            className="w-9 h-9 rounded-lg border theme-border cursor-pointer p-0.5 shrink-0"
                          />
                          <input
                            type="text"
                            value={val}
                            placeholder={t('থিম অনুযায়ী অটো', 'Auto from Site Theme')}
                            onChange={(e) => setDraft({ ...draft, [field.key]: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border theme-input text-xs font-mono-tabular"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Editor Sub-tab 3: SEO & Metadata */}
            {previewMode === 'edit' && editorTab === 'seo' && (
              <div className="rounded-2xl border theme-border theme-surface-solid p-6 space-y-4">
                <h3 className="font-display text-base font-bold theme-text-primary">
                  {t('পেজ SEO শিরোনাম, মেটা বিবরণ ও কীওয়ার্ড', 'Page SEO Title, Meta Description & Keywords')}
                </h3>
                <label className="block space-y-1 text-xs font-semibold theme-text-secondary">
                  <span>{t('SEO শিরোনাম (Title Tag)', 'SEO Meta Title')}</span>
                  <input
                    type="text"
                    value={draft.seoTitle}
                    onChange={(e) => setDraft({ ...draft, seoTitle: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                  />
                </label>
                <label className="block space-y-1 text-xs font-semibold theme-text-secondary">
                  <span>{t('মেটা বিবরণ (Meta Description)', 'SEO Meta Description')}</span>
                  <textarea
                    rows={3}
                    value={draft.seoDescription}
                    onChange={(e) => setDraft({ ...draft, seoDescription: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                  />
                </label>
                <label className="block space-y-1 text-xs font-semibold theme-text-secondary">
                  <span>{t('কীওয়ার্ড (কমা দিয়ে আলাদা)', 'SEO Keywords (comma separated)')}</span>
                  <input
                    type="text"
                    value={(draft.seoKeywords || []).join(', ')}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        seoKeywords: e.target.value
                          .split(',')
                          .map((k) => k.trim())
                          .filter(Boolean),
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border theme-input text-sm"
                  />
                </label>

                <div className="rounded-xl border theme-border theme-surface-muted p-4 space-y-1">
                  <p className="text-[11px] theme-text-muted">
                    {t('গুগল সার্চ প্রিভিউ', 'Search Engine Snippet Preview')}
                  </p>
                  <p className="text-sm font-semibold brand-text-accent truncate">
                    {draft.seoTitle || draft.titleEn}
                  </p>
                  <p className="text-xs text-emerald-600 dark:text-emerald-400 font-mono-tabular truncate">
                    https://nazmulanammollah.dev{draft.slug}
                  </p>
                  <p className="text-xs theme-text-secondary line-clamp-2">
                    {draft.seoDescription || draft.subtitleEn}
                  </p>
                </div>
              </div>
            )}

            {/* Editor Sub-tab 4: Version History & Rollback */}
            {previewMode === 'edit' && editorTab === 'history' && (
              <div className="rounded-2xl border theme-border theme-surface-solid p-6 space-y-4">
                <div>
                  <h3 className="font-display text-base font-bold theme-text-primary">
                    {t('ভার্সন ইতিহাস ও রোলব্যাক', 'Version History & Safe Rollback')}
                  </h3>
                  <p className="text-xs theme-text-muted mt-0.5">
                    {t(
                      'প্রতিটি প্রকাশিত সংস্করণ এখানে সংরক্ষিত থাকে। যেকোনো পুরোনো সংস্করণ ড্রাফটে অথবা সরাসরি লাইভ সাইটে পুনরুদ্ধার করুন।',
                      'Every published snapshot is preserved. Load any prior version into Draft or Restore & Publish safely.',
                    )}
                  </p>
                </div>

                {confirmRestore && (
                  <div className="rounded-xl border border-amber-500/40 bg-amber-500/12 p-4 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs font-semibold theme-text-primary">
                      {confirmRestore.mode === 'publish'
                        ? t(
                            `ভার্সন v${confirmRestore.versionNumber} পুনরুদ্ধার করে সরাসরি লাইভ ওয়েবসাইটে প্রকাশ করবেন?`,
                            `Restore version v${confirmRestore.versionNumber} and publish immediately to all visitors?`,
                          )
                        : t(
                            `ভার্সন v${confirmRestore.versionNumber} ড্রাফটে লোড করবেন? (বর্তমান অপ্রকাশিত ড্রাফট প্রতিস্থাপিত হবে)`,
                            `Load version v${confirmRestore.versionNumber} into Draft? Unsaved draft edits will be replaced.`,
                          )}
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmRestore(null)}
                        className="px-3 py-1.5 rounded-lg brand-btn-secondary text-xs font-semibold"
                      >
                        {t('বাতিল', 'Cancel')}
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={handleConfirmRestore}
                        className="px-3.5 py-1.5 rounded-lg brand-btn-primary text-xs font-semibold"
                      >
                        {t('নিশ্চিত করুন', 'Confirm Restore')}
                      </button>
                    </div>
                  </div>
                )}

                <div className="space-y-2.5">
                  {selectedRecord.versions.map((ver) => (
                    <div
                      key={ver.versionId}
                      className="rounded-xl border theme-border theme-surface-muted p-4 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono-tabular text-xs font-bold px-2 py-0.5 rounded brand-btn-primary">
                            v{ver.versionNumber}
                          </span>
                          <span className="text-xs font-bold theme-text-primary">
                            {ver.summary || `Snapshot v${ver.versionNumber}`}
                          </span>
                          {ver.versionNumber === selectedRecord.currentVersionNumber && (
                            <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                              {t('বর্তমান লাইভ', 'Current Live')}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] theme-text-muted font-mono-tabular">
                          {formatTimestamp(ver.publishedAt)} · {ver.modifiedBy} ({ver.modifiedByEmail})
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            setConfirmRestore({
                              versionId: ver.versionId,
                              versionNumber: ver.versionNumber,
                              mode: 'draft',
                            })
                          }
                          className="px-3 py-1.5 rounded-lg brand-btn-secondary text-xs font-semibold"
                        >
                          {t('ড্রাফটে লোড', 'Load to Draft')}
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            setConfirmRestore({
                              versionId: ver.versionId,
                              versionNumber: ver.versionNumber,
                              mode: 'publish',
                            })
                          }
                          className="px-3 py-1.5 rounded-lg brand-btn-primary text-xs font-semibold"
                        >
                          {t('পুনরুদ্ধার ও প্রকাশ', 'Restore & Publish')}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
