import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertOctagon, RotateCcw } from 'lucide-react';
import { Button } from './Button';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('ErrorBoundary caught unhandled exception:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-[50vh] flex flex-col items-center justify-center p-8 text-center">
          <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 mb-4">
            <AlertOctagon className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-slate-100">Application Error</h2>
          <p className="text-sm text-slate-400 max-w-md mt-2">
            An unexpected error occurred while rendering this view.
          </p>
          {this.state.error && (
            <pre className="mt-4 p-3 bg-slate-900 border border-slate-800 text-xs text-rose-400 rounded-lg max-w-lg overflow-x-auto text-left font-mono">
              {this.state.error.message}
            </pre>
          )}
          <Button
            variant="primary"
            size="md"
            className="mt-6"
            leftIcon={<RotateCcw className="w-4 h-4" />}
            onClick={this.handleReset}
          >
            Reload Application
          </Button>
        </div>
      );
    }

    return this.props.children;
  }
}
