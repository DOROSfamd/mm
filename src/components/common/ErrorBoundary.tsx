import { Component, type ErrorInfo, type ReactNode } from 'react';

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { hasError: false, errorMessage: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, errorMessage: error.message || 'Непредвиденная ошибка интерфейса.' };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('UI ErrorBoundary caught:', error, info.componentStack);
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF7F4] text-[#453532] flex items-center justify-center px-6">
          <div className="max-w-md w-full border border-[#E0D5CE] bg-white p-8 text-center">
            <h1 className="font-display text-3xl font-medium mb-3">Произошёл сбой</h1>
            <p className="text-sm text-[#706460] mb-6 leading-relaxed">
              Не удалось отобразить этот раздел. Обновите страницу или вернитесь на главную.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-5 py-2.5 bg-[#453532] text-white text-sm font-medium hover:bg-[#332624] transition-colors cursor-pointer"
              >
                Обновить страницу
              </button>
              <a
                href={import.meta.env.BASE_URL || '/'}
                className="px-5 py-2.5 border border-[#D8CAC2] text-[#453532] text-sm font-medium hover:bg-[#F7E6E4]/60 transition-colors"
              >
                На главную
              </a>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
