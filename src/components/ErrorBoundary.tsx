import React from 'react';
import { RefreshCw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  public state: State = { hasError: false, message: '' };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'Unexpected error occurred.',
    };
  }

  public componentDidCatch(error: Error) {
    console.error('App ErrorBoundary caught:', error);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-dvh bg-navy-mesh flex items-center justify-center p-6">
          <div className="glass-panel rounded-3xl max-w-md w-full p-6 text-center space-y-4">
            <h2 className="text-xl font-bold text-slate-100">Something went wrong</h2>
            <p className="text-sm text-slate-300 leading-relaxed break-words">
              {this.state.message.startsWith('{')
                ? 'Unable to reach cloud sync right now. Your offline progress is safely stored on this device.'
                : this.state.message}
            </p>
            <button
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.reload();
              }}
              className="primary-cta inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-sm font-semibold text-white whitespace-nowrap"
            >
              <RefreshCw className="w-4 h-4" />
              Reload Game
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
