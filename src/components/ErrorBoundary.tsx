import React, { Component, ErrorInfo, ReactNode } from "react";
import { ShieldAlert, RefreshCw, Home, AlertTriangle } from "lucide-react";

interface ErrorBoundaryProps {
  children: ReactNode;
  fallbackTitle?: string;
  fallbackMessage?: string;
  sectionName?: string;
  onReset?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorId: string | null;
}

/**
 * Reusable Error Boundary for Campus Shield
 *
 * Catches unhandled JavaScript exceptions in child component trees,
 * prevents the entire application from crashing, and presents a graceful,
 * branded fallback interface with recovery actions without leaking stack traces.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    errorId: null,
  };

  public static getDerivedStateFromError(_: Error): ErrorBoundaryState {
    const errorId = `ERR-SEC-${Date.now().toString(36).toUpperCase()}-${Math.floor(
      1000 + Math.random() * 9000
    )}`;
    return { hasError: true, errorId };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error(
      `[Campus Shield Error Boundary] Caught exception in ${
        this.props.sectionName || "Component"
      } (${this.state.errorId}):`,
      error.message,
      errorInfo.componentStack
    );
  }

  private handleRetry = () => {
    if (this.props.onReset) {
      this.props.onReset();
    }
    this.setState({ hasError: false, errorId: null });
  };

  private handleReloadApp = () => {
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-slate-900 border border-rose-300 dark:border-rose-500/40 shadow-lg max-w-2xl mx-auto my-6 text-center space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-rose-50 dark:bg-rose-950/80 border border-rose-200 dark:border-rose-600/50 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-8 h-8 text-rose-600 dark:text-rose-400" />
          </div>

          <div className="space-y-2">
            <span className="text-[11px] font-mono font-bold px-3 py-1 rounded bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 inline-block">
              CAMPUS SHIELD FAULT ISOLATION ACTIVE
            </span>
            <h3 className="text-lg sm:text-xl font-bold font-mono text-slate-900 dark:text-white">
              {this.props.fallbackTitle ||
                `${this.props.sectionName || "Security Console"} Temporarily Unavailable`}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-sans max-w-md mx-auto leading-relaxed">
              {this.props.fallbackMessage ||
                "An unexpected subsystem error was intercepted. Campus security sensors and telemetry remain operational in the background."}
            </p>
          </div>

          {this.state.errorId && (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[11px] font-mono text-slate-600 dark:text-slate-400">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
              <span>
                Diagnostic Reference:{" "}
                <strong className="text-slate-900 dark:text-slate-200">{this.state.errorId}</strong>
              </span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              onClick={this.handleRetry}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-mono font-bold text-xs shadow-sm flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Retry Component</span>
            </button>
            <button
              onClick={this.handleReloadApp}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-mono font-semibold text-xs border border-slate-200 dark:border-slate-700 flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Home className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Reload Safe Console</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
