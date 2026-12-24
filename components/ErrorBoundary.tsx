'use client';

import React from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  override componentDidCatch(error: Error) {
    console.error('ReelLeaf ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      const isQuota = this.state.message.toLowerCase().includes('quota exceeded');
      let displayMsg = isQuota
        ? 'Daily Firestore free-tier quota exceeded. It resets at midnight Pacific.'
        : 'Something went wrong while loading this view. Please refresh and try again.';

      try {
        const parsed = JSON.parse(this.state.message) as { error?: string };
        if (parsed?.error) {
          displayMsg = parsed.error;
        }
      } catch {
        // non-JSON message
      }

      return (
        <div className="min-h-screen bg-light-surface text-light-on-surface flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-light-surface-container-lowest rounded-2xl p-8 shadow-sm border border-light-outline-variant/60 flex flex-col items-center text-center gap-4">
            <div className="w-12 h-12 rounded-full bg-light-error-container text-light-on-error-container flex items-center justify-center">
              <AlertCircle className="w-6 h-6" aria-hidden="true" />
            </div>
            <h1 className="font-headline text-[22px] leading-[28px] font-semibold text-light-on-surface">
              Unable to complete request
            </h1>
            <p className="text-sm text-light-on-surface-variant break-words max-w-full">
              {displayMsg}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-2 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary text-sm font-semibold hover:bg-light-primary-container transition-colors"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Reload page</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
