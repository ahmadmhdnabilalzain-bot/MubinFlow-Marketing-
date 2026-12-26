import { Component, type ReactNode } from 'react';

interface Props {
  fallback: ReactNode;
  children: ReactNode;
}

/** Catches Canvas creation or render failures and shows the still. */
export class ErrorBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.warn('[spatial] canvas failed, showing still:', error);
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
