import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error('UI error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-cream px-6 text-center">
          <h1 className="font-playfair text-3xl text-maroon">Something went quiet</h1>
          <p className="mt-3 max-w-md text-sm text-wine/70">
            The page stumbled. Refresh to continue planning your Rajasthan wedding.
          </p>
          <button className="btn-primary mt-6" onClick={() => window.location.reload()}>
            Refresh
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
