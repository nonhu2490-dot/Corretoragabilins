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
      message: error.message || 'Ocorreu um erro inesperado.',
    };
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center px-6 bg-[var(--bg-canvas)] text-[var(--text-primary)]">
          <div className="max-w-lg w-full p-8 border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[var(--radius-card)] space-y-4">
            <h1 className="font-display text-2xl font-semibold">
              Não foi possível carregar esta seção
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Recarregue a página ou entre em contato com o suporte administrativo caso o problema persista.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 text-sm font-medium bg-[var(--accent-primary)] text-[var(--accent-contrast)] rounded-[var(--radius-btn)] hover:opacity-90 transition-opacity"
            >
              Recarregar página
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
