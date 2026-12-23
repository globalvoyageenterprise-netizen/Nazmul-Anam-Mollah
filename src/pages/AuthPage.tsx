import React, { useEffect, useState } from 'react';
import { KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { parseApiJson } from '../lib/apiJson';

interface AuthPageProps {
  onNavigate: (path: string) => void;
}

interface AdminSetupStatus {
  claimed: boolean;
  adminInitialized: boolean;
  adminSetupCompleted: boolean;
  setupLocked: boolean;
  accountCreatedAt?: string | null;
}

export const AuthPage: React.FC<AuthPageProps> = ({ onNavigate }) => {
  const {
    user,
    loginWithPassword,
    claimInitialAdmin,
    changePassword,
    logout,
  } = useAuth();
  const { t } = useLanguage();

  const [mode, setMode] = useState<'login' | 'claim'>('login');
  const [adminStatus, setAdminStatus] = useState<AdminSetupStatus | null>(null);
  const [statusLoading, setStatusLoading] = useState(true);
  const [backendOffline, setBackendOffline] = useState(false);

  const [displayName, setDisplayName] = useState('Nazmul Anam Mollah');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user && user.role === 'admin' && !user.mustChangePassword) {
      onNavigate('/admin');
    }
  }, [user, onNavigate]);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/admin-status', { cache: 'no-store' })
      .then((r) => parseApiJson<AdminSetupStatus>(r))
      .then((parsed) => {
        if (!active) return;
        if (parsed.ok && parsed.data) {
          setAdminStatus(parsed.data);
          setBackendOffline(false);
          const setupOpen =
            parsed.data.adminSetupCompleted === false &&
            parsed.data.setupLocked === false &&
            parsed.data.claimed === false;
          setMode(setupOpen ? 'claim' : 'login');
        } else {
          setBackendOffline(true);
          setMode('login');
        }
      })
      .catch(() => {
        if (!active) return;
        setBackendOffline(true);
        setMode('login');
      })
      .finally(() => {
        if (active) setStatusLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (user && user.mustChangePassword) {
    const handleForcedChange = async (e: React.FormEvent) => {
      e.preventDefault();
      setError('');
      if (password.length < 8) {
        setError(t('নতুন পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।', 'New password must be at least 8 characters.'));
        return;
      }
      if (password !== confirmPassword) {
        setError(t('পাসওয়ার্ড মিলেনি।', 'Passwords do not match.'));
        return;
      }
      setLoading(true);
      try {
        await changePassword(currentPassword, password);
        onNavigate('/admin');
      } catch (err) {
        setError(err instanceof Error ? err.message : t('পাসওয়ার্ড পরিবর্তন করা যায়নি।', 'Unable to change password.'));
      } finally {
        setLoading(false);
      }
    };

    return (
      <div className="max-w-md mx-auto px-6 py-20">
        <div className="rounded-2xl border theme-border theme-surface-solid p-8 space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-500">
              <KeyRound className="w-4 h-4" />
              <span>{t('নিরাপত্তা নির্দেশনা', 'Security Action Required')}</span>
            </div>
            <h1 className="font-display text-2xl font-bold theme-text-primary">
              {t('আপনার প্রাথমিক পাসওয়ার্ড পরিবর্তন করুন', 'Update Your Initial Password')}
            </h1>
            <p className="text-sm theme-text-secondary">
              {t(
                'অ্যাকাউন্টের নিরাপত্তার জন্য অ্যাডমিন স্টুডিওতে প্রবেশের আগে একটি নতুন ব্যক্তিগত পাসওয়ার্ড সেট করুন।',
                'For account protection, please set a new personal password before entering the Admin Studio.',
              )}
            </p>
          </div>

          <form onSubmit={handleForcedChange} className="space-y-4">
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder={t('বর্তমান প্রাথমিক পাসওয়ার্ড', 'Current initial password')}
              className="w-full px-4 py-2.5 rounded-xl border theme-input text-sm"
            />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t('নতুন পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)', 'New password (min 8 chars)')}
              className="w-full px-4 py-2.5 rounded-xl border theme-input text-sm"
            />
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder={t('নতুন পাসওয়ার্ড নিশ্চিত করুন', 'Confirm new password')}
              className="w-full px-4 py-2.5 rounded-xl border theme-input text-sm"
            />
            {error && <p className="text-xs text-rose-500">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl brand-btn-primary text-sm font-semibold"
            >
              {loading
                ? t('আপডেট হচ্ছে...', 'Updating...')
                : t('নতুন পাসওয়ার্ড সংরক্ষণ করুন ও এগিয়ে যান', 'Save New Password & Continue')}
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (user && user.role !== 'admin') {
    return (
      <div className="max-w-md mx-auto px-6 py-20 text-center space-y-5">
        <div className="rounded-3xl border theme-border theme-surface-solid p-8 space-y-4">
          <h1 className="font-display text-2xl font-bold theme-text-primary">
            {t('অ্যাডমিন অনুমতি প্রয়োজন', 'Administrator Access Required')}
          </h1>
          <p className="text-sm theme-text-secondary">
            {t(
              `আপনি বর্তমানে ${user.email} হিসেবে লগইন আছেন, যা অ্যাডমিন অ্যাকাউন্ট নয়।`,
              `You are currently signed in as ${user.email}, which does not have administrator access.`,
            )}
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={async () => {
                await logout();
              }}
              className="px-5 py-2.5 rounded-xl brand-btn-primary text-sm font-semibold"
            >
              {t('লগআউট করে অ্যাডমিন অ্যাকাউন্টে প্রবেশ করুন', 'Sign Out & Switch Account')}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="px-5 py-2.5 rounded-xl border theme-border text-sm font-semibold theme-text-primary"
            >
              {t('হোমে ফিরে যান', 'Return Home')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (user && user.role === 'admin') {
    return (
      <div className="max-w-md mx-auto px-6 py-20 text-center space-y-5">
        <h1 className="font-display text-2xl font-bold theme-text-primary">
          {t(`${user.displayName} হিসেবে লগইন করা হয়েছে`, `Signed in as ${user.displayName}`)}
        </h1>
        <p className="text-sm theme-text-secondary">{user.email}</p>
        <div className="flex justify-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('/admin')}
            className="px-5 py-2.5 rounded-xl brand-btn-primary text-sm font-semibold"
          >
            {t('অ্যাডমিন স্টুডিও খুলুন', 'Open Admin Studio')}
          </button>
        </div>
      </div>
    );
  }

  const setupAllowed = Boolean(
    adminStatus &&
      adminStatus.adminSetupCompleted === false &&
      adminStatus.setupLocked === false &&
      adminStatus.claimed === false,
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        if (backendOffline) {
          throw new Error(
            t(
              'ইমেইল ও পাসওয়ার্ড লগইনের জন্য Node.js ব্যাকএন্ড (/api) চালু থাকা প্রয়োজন। শুধু dist/ ফোল্ডার আপলোড না করে সার্ভারে npm start রান করুন।',
              'Email and password login requires the Node.js backend (/api) to be running. Start the server with npm start instead of uploading only static dist/.',
            ),
          );
        }
        const logged = await loginWithPassword(email, password);
        if (logged.role !== 'admin') {
          await logout();
          throw new Error(
            t(
              'এই অ্যাকাউন্টটি অ্যাডমিন নয়।',
              'This account does not have administrator access.',
            ),
          );
        }
        if (!logged.mustChangePassword) {
          onNavigate('/admin');
        }
      } else if (mode === 'claim') {
        if (!setupAllowed) {
          throw new Error(
            t(
              'অ্যাডমিন সেটআপ স্থায়ীভাবে লক করা আছে। অনুগ্রহ করে সাইন ইন করুন।',
              'Initial administrator setup is permanently locked. Please sign in.',
            ),
          );
        }
        if (password.length < 8) {
          throw new Error(
            t('পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।', 'Password must be at least 8 characters.'),
          );
        }
        if (password !== confirmPassword) {
          throw new Error(t('পাসওয়ার্ড মিলেনি।', 'Passwords do not match.'));
        }
        await claimInitialAdmin(
          email.trim(),
          password,
          confirmPassword,
          displayName || 'Nazmul Anam Mollah',
        );
        setAdminStatus({
          claimed: true,
          adminInitialized: true,
          adminSetupCompleted: true,
          setupLocked: true,
        });
        setMode('login');
        onNavigate('/admin');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t('লগইন ব্যর্থ হয়েছে।', 'Authentication failed.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto px-6 py-16">
      <div className="rounded-3xl border theme-border theme-surface-solid p-8 space-y-6">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold brand-text-accent">
            <ShieldCheck className="w-4 h-4" />
            <span>{t('সুরক্ষিত অ্যাডমিন পোর্টাল', 'Protected Admin Portal')}</span>
          </div>
          <h1 className="font-display text-2xl font-bold theme-text-primary">
            {mode === 'claim'
              ? t('লোকাল অ্যাডমিন অ্যাকাউন্ট সেটআপ', 'Setup Local Admin Account')
              : t('অ্যাডমিন লগইন', 'Admin Sign In')}
          </h1>
          <p className="text-sm theme-text-secondary">
            {mode === 'claim'
              ? t(
                  'প্রথমবারের জন্য আপনার অ্যাডমিন ইমেইল ও পাসওয়ার্ড তৈরি করুন। এটি সার্ভারে স্থায়ীভাবে সংরক্ষিত থাকবে।',
                  'First-time Node.js setup: create your local Administrator email and password. Saved permanently on your server.',
                )
              : t(
                  'অ্যাডমিন স্টুডিওতে প্রবেশ করতে সরাসরি আপনার ইমেইল ও পাসওয়ার্ড দিয়ে লগইন করুন।',
                  'Sign in directly with your administrator email and password to enter Admin Studio.',
                )}
          </p>
        </div>

        {backendOffline && (
          <div className="rounded-2xl border theme-border brand-bg-soft px-4 py-3 text-xs theme-text-primary leading-relaxed space-y-1">
            <p className="font-semibold">
              {t('Node.js API সার্ভার বন্ধ আছে', 'Node.js API server is offline')}
            </p>
            <p className="theme-text-secondary">
              {t(
                'শুধু dist/ ফোল্ডার আপলোড করলে ইমেইল ও পাসওয়ার্ড যাচাইয়ের /api সার্ভার চালু থাকে না। সরাসরি ইমেইল ও পাসওয়ার্ড দিয়ে লগইন করতে পুরো প্রোজেক্টটি Node.js হোস্টে npm start দিয়ে রান করুন।',
                'Uploading only the static dist/ folder does not start the /api server required for email and password verification. Deploy the full project and run npm start on a Node.js host.',
              )}
            </p>
          </div>
        )}

        {setupAllowed && (
          <div className="flex gap-1 p-1 rounded-xl theme-surface-muted">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-colors ${
                mode === 'login'
                  ? 'theme-surface-solid theme-text-primary shadow-sm'
                  : 'theme-text-muted'
              }`}
            >
              {t('লগইন', 'Sign In')}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('claim');
                setError('');
              }}
              className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-colors ${
                mode === 'claim'
                  ? 'theme-surface-solid brand-text-accent shadow-sm'
                  : 'theme-text-muted'
              }`}
            >
              {t('অ্যাডমিন সেটআপ', 'Setup Admin')}
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'claim' && (
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold theme-text-secondary">
                {t('পূর্ণ নাম', 'Full Name')}
              </label>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Nazmul Anam Mollah"
                className="w-full px-4 py-2.5 rounded-xl border theme-input text-sm"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold theme-text-secondary">
              {t('অ্যাডমিন ইমেইল বা ইউজারনেম', 'Admin Email or Username')}
            </label>
            <input
              type="text"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@yourdomain.com"
              className="w-full px-4 py-2.5 rounded-xl border theme-input text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold theme-text-secondary">
              {t('পাসওয়ার্ড', 'Password')}
            </label>
            <input
              type="password"
              required
              autoComplete={mode === 'claim' ? 'new-password' : 'current-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t('আপনার পাসওয়ার্ড লিখুন', 'Enter your password')}
              className="w-full px-4 py-2.5 rounded-xl border theme-input text-sm"
            />
          </div>

          {mode === 'claim' && (
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold theme-text-secondary">
                {t('অ্যাডমিন পাসওয়ার্ড নিশ্চিত করুন', 'Confirm Admin Password')}
              </label>
              <input
                type="password"
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder={t('পুনরায় পাসওয়ার্ড দিন', 'Repeat password')}
                className="w-full px-4 py-2.5 rounded-xl border theme-input text-sm"
              />
            </div>
          )}

          {error && (
            <p className="text-xs text-rose-500 font-medium leading-relaxed">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading || statusLoading}
            className="w-full py-3 rounded-xl brand-btn-primary text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
          >
            <Lock className="w-4 h-4" />
            <span>
              {statusLoading
                ? t('অবস্থা যাচাই হচ্ছে...', 'Checking server...')
                : loading
                  ? t('অপেক্ষা করুন...', 'Please wait...')
                  : mode === 'claim'
                    ? t('লোকাল অ্যাডমিন অ্যাকাউন্ট তৈরি করুন', 'Create Local Admin Account')
                    : t('অ্যাডমিন স্টুডিওতে প্রবেশ করুন', 'Sign In to Admin Studio')}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
};
