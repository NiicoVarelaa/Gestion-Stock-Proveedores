import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Compass, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageContainer } from '@/components/layout/PageContainer';

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <PageContainer>
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 py-16 text-center">
        <div className="relative">
          <span
            aria-hidden="true"
            className="absolute inset-0 -z-10 rounded-full bg-primary/20 blur-3xl"
          />
          <span className="flex h-20 w-20 items-center justify-center rounded-3xl border border-primary/15 bg-primary/10 text-primary shadow-sm">
            <Compass className="h-9 w-9" />
          </span>
        </div>

        <p className="mt-7 bg-linear-to-r from-primary via-sky-500 to-sky-400 bg-clip-text text-7xl font-black tracking-tighter text-transparent sm:text-8xl">
          404
        </p>

        <h1 className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Página no encontrada
        </h1>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
          La ruta que buscás no existe o se movió de lugar. Revisá la dirección o volvé
          al inicio para continuar.
        </p>

        <div className="mt-8 flex w-full max-w-xs flex-col gap-2 sm:max-w-none sm:flex-row sm:justify-center">
          <Button asChild size="lg">
            <Link to="/">
              <Home className="h-4 w-4" />
              Volver al inicio
            </Link>
          </Button>
          <Button size="lg" variant="outline" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-4 w-4" />
            Ir atrás
          </Button>
        </div>

        <p className="mt-8 text-xs text-muted-foreground/70">
          Si creés que es un error, verificá la URL ingresada.
        </p>
      </div>
    </PageContainer>
  );
}
