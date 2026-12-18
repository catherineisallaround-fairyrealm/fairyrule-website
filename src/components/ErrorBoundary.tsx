import React from 'react';

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error('UI ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF9FC] text-[#1D162B] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border hairline-strong rounded-sm p-8 text-center">
            <p className="text-xs tracking-[0.14em] uppercase text-[#5B21B6] font-medium mb-2">
              FairyRule
            </p>
            <h1 className="font-serif text-2xl text-[#1D162B]">
              Etwas ist schiefgelaufen
            </h1>
            <p className="mt-3 text-sm text-[#584F68] leading-relaxed">
              Bitte lade die Seite neu. Falls das Problem weiterhin besteht, melde dich kurz direkt bei Cat the Fairy.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 px-5 py-2.5 text-xs font-medium bg-[#5B21B6] text-white rounded-sm hover:bg-[#4C1D95] transition-colors cursor-pointer"
            >
              Seite neu laden
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
