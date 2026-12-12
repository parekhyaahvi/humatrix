import { Component } from "react";
import type { ErrorInfo, ReactNode } from "react";
import { RotateCcw } from "lucide-react";

type Props = { children: ReactNode };
type State = { failed: boolean };

/**
 * Keeps one broken page from blanking the whole site. The navigation, theme and
 * AI settings stay usable, and the visitor can retry or go to another page.
 * App.tsx remounts <main> per route, so changing page also resets this boundary.
 */
export default class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Developer diagnostics only; nothing is sent anywhere.
    console.error("HUMATRIX page error:", error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    const onHome = ["", "#", "#overview"].includes(location.hash);
    return (
      <section className="panel page-error" role="alert" aria-labelledby="page-error-title">
        <h2 id="page-error-title">This page could not be displayed</h2>
        <p>
          Something went wrong while showing this page. Your inputs on other
          pages are unchanged. Try again, or choose another page from the
          navigation.
        </p>
        <div className="form-actions">
          <button
            type="button"
            className="button"
            onClick={() => this.setState({ failed: false })}
          >
            <RotateCcw size={18} aria-hidden="true" />
            Try again
          </button>
          {!onHome && (
            <a className="button secondary" href="#overview">
              Go to Home
            </a>
          )}
        </div>
      </section>
    );
  }
}
