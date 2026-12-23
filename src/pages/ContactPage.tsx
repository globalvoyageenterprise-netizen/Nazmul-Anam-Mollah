import React, { useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { CmsSectionsRenderer, isValidCmsHex } from '../components/CmsSectionsRenderer';
import { useLanguage } from '../context/LanguageContext';
import { submitContactMessage } from '../services/dataService';
import type { CmsPageSnapshot, SiteMainConfig } from '../types';

interface ContactPageProps {
  mainConfig: SiteMainConfig;
  onNavigate?: (path: string) => void;
  cmsPage?: CmsPageSnapshot;
}

export const ContactPage: React.FC<ContactPageProps> = ({ mainConfig, onNavigate, cmsPage }) => {
  const { lang, t } = useLanguage();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [lastSubmitAt, setLastSubmitAt] = useState(0);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Spam honeypot check
    if (honeypot.trim().length > 0) {
      setStatus('success');
      setFeedback(t('বার্তা গৃহীত হয়েছে।', 'Message received.'));
      return;
    }

    if (Date.now() - lastSubmitAt < 10_000) {
      setStatus('error');
      setFeedback(
        t(
          'আরেকটি বার্তা পাঠানোর আগে অনুগ্রহ করে কয়েক সেকেন্ড অপেক্ষা করুন।',
          'Please wait a few seconds before sending another inquiry.',
        ),
      );
      return;
    }

    if (name.trim().length < 2) {
      setStatus('error');
      setFeedback(
        t(
          'অনুগ্রহ করে আপনার পূর্ণ নাম লিখুন (কমপক্ষে ২টি অক্ষর)।',
          'Please enter your full name (at least 2 characters).',
        ),
      );
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setStatus('error');
      setFeedback(
        t('অনুগ্রহ করে একটি সঠিক ইমেইল ঠিকানা লিখুন।', 'Please enter a valid email address.'),
      );
      return;
    }
    if (subject.trim().length < 2) {
      setStatus('error');
      setFeedback(
        t('অনুগ্রহ করে আপনার বার্তার বিষয় লিখুন।', 'Please provide a subject for your inquiry.'),
      );
      return;
    }
    if (message.trim().length < 5) {
      setStatus('error');
      setFeedback(
        t(
          'অনুগ্রহ করে আপনার প্রজেক্ট বা প্রয়োজন সম্পর্কে সংক্ষেপে লিখুন।',
          'Please include a brief description of your project or inquiry.',
        ),
      );
      return;
    }

    setStatus('submitting');
    setFeedback('');

    try {
      await submitContactMessage({ name, email, subject, message });
      setLastSubmitAt(Date.now());
      setStatus('success');
      setFeedback(
        t(
          'আপনার বার্তা নিরাপদে সংরক্ষিত হয়েছে। নাজমুল আনাম মোল্লা শীঘ্রই উত্তর দেবেন।',
          'Your inquiry has been stored securely. Nazmul Anam Mollah will review and respond promptly.',
        ),
      );
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch {
      setStatus('error');
      setFeedback(
        t(
          'এই মুহূর্তে বার্তা পাঠানো যাচ্ছে না। অনুগ্রহ করে সরাসরি ইমেইল করুন।',
          'Unable to send your message right now. Please try emailing directly.',
        ),
      );
    }
  };

  const pageStyle: React.CSSProperties = {};
  if (isValidCmsHex(cmsPage?.backgroundColor)) pageStyle.backgroundColor = cmsPage!.backgroundColor;
  if (isValidCmsHex(cmsPage?.textColor)) pageStyle.color = cmsPage!.textColor;

  const heading =
    (lang === 'bn' ? cmsPage?.titleBn || cmsPage?.titleEn : cmsPage?.titleEn) ||
    t('চলুন একসাথে অসাধারণ কিছু গড়ে তুলি', "Let’s Architect Something Remarkable");
  const subheading =
    (lang === 'bn' ? cmsPage?.subtitleBn || cmsPage?.subtitleEn : cmsPage?.subtitleEn) ||
    t(
      'মোবাইল সার্ভিসিং, চায়না পার্টস পাইকারি আমদানি, UI/UX ও ওয়েব ডেভেলপমেন্ট অথবা টেকনিক্যাল পরামর্শের জন্য যোগাযোগ করুন।',
      'Reach out for mobile phone servicing, China parts wholesale sourcing, UI/UX product design, full-stack web architecture, or technical consulting.',
    );

  return (
    <div style={pageStyle} className="max-w-7xl mx-auto px-6 py-16 space-y-12">
      <header className="space-y-4 max-w-3xl">
        <div className="flex items-center gap-2 text-xs font-medium brand-text-accent">
          <span>{t('যোগাযোগ', 'Contact')}</span>
          <span aria-hidden="true">&middot;</span>
          <span>{t('সরাসরি পরামর্শ ও অনুসন্ধান', 'Direct Inquiry & Advisory')}</span>
        </div>
        <h1 className="font-display text-3xl sm:text-5xl font-bold theme-text-primary tracking-tight text-balance">
          {heading}
        </h1>
        <p className="text-base theme-text-secondary leading-relaxed">
          {subheading}
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Contact Details & Social Channels */}
        <aside className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border theme-border theme-surface-solid p-7 space-y-5">
            <h2 className="font-display text-lg font-bold theme-text-primary">
              {t('সরাসরি যোগাযোগ মাধ্যম', 'Direct Channels')}
            </h2>
            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 brand-text-accent mt-1 shrink-0" />
                <div>
                  <p className="text-xs theme-text-muted">{t('ইমেইল', 'Email')}</p>
                  <a
                    href={`mailto:${mainConfig.contactEmail}`}
                    className="font-medium theme-text-primary hover:opacity-80"
                  >
                    {mainConfig.contactEmail}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 brand-text-accent mt-1 shrink-0" />
                <div>
                  <p className="text-xs theme-text-muted">{t('ফোন', 'Phone')}</p>
                  <p className="font-mono-tabular font-medium theme-text-primary">
                    {mainConfig.contactPhone}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 brand-text-accent mt-1 shrink-0" />
                <div>
                  <p className="text-xs theme-text-muted">{t('অবস্থান', 'Location')}</p>
                  <p className="font-medium theme-text-primary">
                    {mainConfig.location}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-1">
              {mainConfig.tawkToEnabled &&
                /^[a-zA-Z0-9]{10,40}$/.test((mainConfig.tawkToPropertyId || '').trim()) && (
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (window.Tawk_API?.maximize) {
                          window.Tawk_API.maximize();
                        } else if (window.Tawk_API?.toggle) {
                          window.Tawk_API.toggle();
                        }
                      }}
                      className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl brand-btn-primary text-xs font-semibold transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>{t('লাইভ চ্যাট শুরু করুন (Tawk.to)', 'Start Live Chat (Tawk.to)')}</span>
                    </button>
                    <a
                      href={`https://tawk.to/chat/${encodeURIComponent(
                        mainConfig.tawkToPropertyId.trim(),
                      )}/${encodeURIComponent((mainConfig.tawkToWidgetId || 'default').trim())}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-4 rounded-xl brand-btn-secondary text-xs font-semibold transition-colors"
                    >
                      <span>{t('সরাসরি Tawk.to চ্যাট খুলুন', 'Open Direct Tawk.to Chat')}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}

              {mainConfig.whatsappNumber && (
                <a
                  href={`https://wa.me/${mainConfig.whatsappNumber.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-emerald-500/40 bg-emerald-500/12 text-emerald-500 text-xs font-semibold hover:bg-emerald-500/20 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{t('হোয়াটসঅ্যাপে চ্যাট করুন', 'Chat on WhatsApp')}</span>
                </a>
              )}
            </div>
          </div>

          <div className="rounded-2xl border theme-border theme-surface-solid p-7 space-y-4">
            <h2 className="font-display text-lg font-bold theme-text-primary">
              {t('সোশ্যাল প্ল্যাটফর্ম', 'Social Platforms')}
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {mainConfig.socialLinks.map((link) => (
                <a
                  key={link.platform}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between px-3.5 py-2.5 rounded-xl brand-btn-secondary text-xs font-semibold transition-colors"
                >
                  <span>{link.label || link.platform}</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-60" />
                </a>
              ))}
            </div>
          </div>
        </aside>

        {/* Contact Form */}
        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border theme-border theme-surface-solid p-7 sm:p-9 space-y-5"
          >
            {/* Hidden spam protection field */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="company_website">Website</label>
              <input
                id="company_website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label
                  htmlFor="contact-name"
                  className="block text-xs font-semibold theme-text-secondary"
                >
                  {t('পূর্ণ নাম', 'Full Name')}
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t('আপনার নাম', 'Your name')}
                  className="w-full px-4 py-2.5 rounded-xl border theme-input text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="contact-email"
                  className="block text-xs font-semibold theme-text-secondary"
                >
                  {t('ইমেইল ঠিকানা', 'Email Address')}
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="w-full px-4 py-2.5 rounded-xl border theme-input text-sm"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="contact-subject"
                className="block text-xs font-semibold theme-text-secondary"
              >
                {t('বিষয়', 'Subject')}
              </label>
              <input
                id="contact-subject"
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder={t(
                  'মোবাইল পার্টস অর্ডার, সার্ভিসিং, ওয়েব ডিজাইন...',
                  'Mobile Parts Order, Repair Consultation, Web Architecture...',
                )}
                className="w-full px-4 py-2.5 rounded-xl border theme-input text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="contact-message"
                className="block text-xs font-semibold theme-text-secondary"
              >
                {t('বিস্তারিত বার্তা', 'Message')}
              </label>
              <textarea
                id="contact-message"
                required
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={t(
                  'আপনার সময়সীমা, লক্ষ্য ও প্রয়োজনীয় তথ্য এখানে লিখুন...',
                  'Tell me about your timeline, goals, and key deliverables...',
                )}
                className="w-full px-4 py-3 rounded-xl border theme-input text-sm"
              />
            </div>

            {feedback && (
              <div
                role="alert"
                className={`rounded-xl p-3.5 text-xs font-medium flex items-center gap-2 ${
                  status === 'success'
                    ? 'bg-emerald-500/12 text-emerald-500 border border-emerald-500/35'
                    : 'bg-rose-500/12 text-rose-500 border border-rose-500/35'
                }`}
              >
                {status === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                <span>{feedback}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={status === 'submitting'}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl brand-btn-primary text-sm font-semibold transition-colors w-full sm:w-auto"
            >
              <Send className="w-4 h-4" />
              <span>
                {status === 'submitting'
                  ? t('বার্তা পাঠানো হচ্ছে...', 'Sending Inquiry...')
                  : t('বার্তা পাঠান', 'Send Message')}
              </span>
            </button>
          </form>
        </div>
      </div>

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
