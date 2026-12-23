import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected rendering error occurred.',
    };
  }

  override componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Application ErrorBoundary:', error, info);
  }

  override render() {
    if (this.state.hasError) {
      let parsedMsg = this.state.message;
      try {
        const json = JSON.parse(this.state.message) as { error?: string; operationType?: string; path?: string };
        if (json.error) {
          parsedMsg = `${json.error} (${json.operationType || 'operation'} on ${json.path || 'resource'})`;
        }
      } catch {
        // Keep raw message
      }
      const isBn =
        typeof window !== 'undefined' && window.localStorage.getItem('nam_lang_pref') === 'bn';
      return (
        <div className="min-h-screen flex items-center justify-center theme-shell p-6">
          <div className="max-w-lg w-full border theme-border-strong rounded-2xl theme-surface-solid p-8">
            <h2 className="text-xl font-semibold theme-text-primary mb-2">
              {isBn ? 'কিছু একটা সমস্যা হয়েছে' : 'Something went wrong'}
            </h2>
            <p className="text-sm theme-text-secondary mb-6 break-words">
              {parsedMsg}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-lg brand-btn-primary text-sm font-medium transition-colors"
            >
              {isBn ? 'অ্যাপ্লিকেশন রিলোড করুন' : 'Reload Application'}
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
