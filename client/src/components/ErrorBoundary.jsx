import React from "react";
import Icon from "./Icon";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    if (import.meta.env.DEV) {
      console.error("ErrorBoundary caught an error:", error, errorInfo);
    }
    this.setState({ error, errorInfo });
  }

  handleReload = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  handleGoHome = () => {
    window.location.href = "/";
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-canvas p-4 text-ink">
          <div className="w-full max-w-md rounded-panel border border-line bg-surface p-8 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-rose/30 bg-rose/10 text-rose">
              <Icon name="alert" size={20} />
            </span>
            <h1 className="display-title mt-5 text-[32px] leading-tight">
              Something went wrong
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
              An unexpected error interrupted the workspace. Your saved cards
              are safe.
            </p>
            {import.meta.env.DEV && this.state.error && (
              <pre className="mt-5 overflow-auto rounded-control border border-line bg-canvas p-3 text-left font-mono text-xs text-rose">
                {this.state.error.toString()}
              </pre>
            )}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button type="button" onClick={this.handleReload} className="btn-gold flex-1">
                Try again
              </button>
              <button type="button" onClick={this.handleGoHome} className="btn-secondary flex-1">
                Go home
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
