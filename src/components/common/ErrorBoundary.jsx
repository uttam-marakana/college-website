import { Component } from "react";

export default class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    // Replace with a monitoring service (e.g. Sentry) once one is configured.
    console.error("Unhandled UI error", error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <main className="container section" role="alert">
        <h1 style={{ fontSize: "1.6rem" }}>Something went wrong</h1>
        <p>
          Please refresh the page. If the problem continues, contact the college
          office.
        </p>
        <button
          className="btn btn-primary"
          onClick={() => window.location.reload()}
        >
          Refresh page
        </button>
      </main>
    );
  }
}
