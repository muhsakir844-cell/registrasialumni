import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'Terjadi kendala saat memuat halaman.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('UI ErrorBoundary caught:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center px-6">
          <div className="max-w-md w-full bg-white border border-stone-200 rounded-xl p-8 text-center">
            <h1 className="font-display text-3xl font-semibold text-[#0B3D2E] mb-3">
              Terjadi Kendala Teknis
            </h1>
            <p className="text-sm text-stone-600 leading-relaxed mb-6">
              Maaf, halaman mengalami gangguan tak terduga. Silakan muat ulang halaman untuk
              melanjutkan.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 text-sm font-medium text-white bg-[#0B3D2E] rounded-lg hover:bg-[#0F4C3A] transition-colors cursor-pointer"
            >
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
