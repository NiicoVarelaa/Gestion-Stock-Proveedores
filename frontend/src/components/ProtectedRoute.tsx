import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, initialized } = useAuthStore();

  if (!initialized) {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-label="Cargando sesión"
        className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background"
      >
        <div className="relative flex h-14 w-14 items-center justify-center">
          <span className="absolute inset-0 rounded-2xl border border-border bg-card shadow-sm" />
          <img
            src="/LogoFlowStock.webp"
            alt=""
            aria-hidden="true"
            className="relative h-8 w-auto"
          />
          <span
            aria-hidden="true"
            className="absolute -inset-1 animate-spin rounded-3xl border-2 border-transparent border-t-primary"
          />
        </div>
        <p className="text-sm font-medium text-muted-foreground">Cargando sesión…</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}
