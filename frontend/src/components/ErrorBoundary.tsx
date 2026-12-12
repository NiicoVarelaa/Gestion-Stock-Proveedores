import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, Home, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background p-4">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div className="absolute -top-32 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-destructive/10 blur-3xl" />
            <div className="absolute -bottom-40 right-0 h-80 w-80 rounded-full bg-primary/10 blur-3xl" />
          </div>

          <div
            role="alert"
            className="relative w-full max-w-md rounded-2xl border bg-card p-8 text-center shadow-xl shadow-black/5"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-destructive/15 bg-destructive/10 text-destructive">
              <AlertTriangle className="h-7 w-7" />
            </div>
            <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-destructive">
              Error inesperado
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground">
              Algo salió mal
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Ha ocurrido un error inesperado. Por favor, recarga la página.
            </p>

            {this.state.error && import.meta.env.DEV && (
              <pre className="mt-4 max-h-48 overflow-auto rounded-xl border bg-muted p-4 text-left text-xs text-muted-foreground">
                {this.state.error.message}
              </pre>
            )}

            <div className="mt-6 flex flex-col gap-2">
              <Button className="w-full" onClick={() => window.location.reload()}>
                <RefreshCw className="h-4 w-4" />
                Recargar página
              </Button>
              <Button asChild variant="outline" className="w-full">
                <a href="/">
                  <Home className="h-4 w-4" />
                  Volver al inicio
                </a>
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
