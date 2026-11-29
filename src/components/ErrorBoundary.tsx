import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || '알 수 없는 오류가 발생했습니다.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  private getFriendlyMessage(raw: string): string {
    try {
      const parsed = JSON.parse(raw) as { error?: string; operationType?: string; path?: string };
      if (parsed.error && parsed.error.toLowerCase().includes('permission')) {
        return `데이터베이스 접근 권한 확인이 필요합니다. (${parsed.operationType || 'read'} · ${parsed.path || 'firestore'})`;
      }
      if (parsed.error) return parsed.error;
    } catch {
      // plain string message
    }
    return raw;
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#fdf8f5] text-[#1c1b19] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-sm border border-[#e6e2de] bg-[#ffffff] p-6 space-y-4 shadow-sm">
            <div className="flex items-center gap-2.5 text-[#92361e]">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              <h2 className="text-base font-bold">화면을 불러오는 중 문제가 발생했습니다</h2>
            </div>
            <p className="text-xs leading-relaxed text-[#56423d] break-words">
              {this.getFriendlyMessage(this.state.message)}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-1.5 rounded-sm bg-[#92361e] px-4 py-2 text-xs font-semibold text-[#fdf8f5] hover:bg-[#b24d33] transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>새로고침</span>
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
