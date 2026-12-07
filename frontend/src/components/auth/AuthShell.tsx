import type { ReactNode } from 'react';
import { ArrowLeftRight, Package, Sparkles, Truck } from 'lucide-react';

const highlights = [
  {
    icon: Package,
    title: 'Inventario en tiempo real',
    description: 'Stock actualizado al instante, sin planillas.',
  },
  {
    icon: Truck,
    title: 'Proveedores organizados',
    description: 'Contactos y compras centralizados.',
  },
  {
    icon: ArrowLeftRight,
    title: 'Movimientos trazables',
    description: 'Cada entrada y salida queda registrada.',
  },
];

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen bg-background lg:grid lg:grid-cols-[1.08fr_1fr]">
      {/* Brand panel */}
      <aside className="relative hidden overflow-hidden bg-[#061530] text-white lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -left-32 -top-32 h-[26rem] w-[26rem] rounded-full bg-blue-600/25 blur-3xl" />
          <div className="absolute -bottom-40 -right-24 h-[30rem] w-[30rem] rounded-full bg-sky-500/20 blur-3xl" />
          <div
            className="absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage:
                'linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)',
              backgroundSize: '56px 56px',
              maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 78%)',
              WebkitMaskImage: 'radial-gradient(ellipse at center, black 30%, transparent 78%)',
            }}
          />
        </div>

        <div className="relative z-10">
          <div className="inline-flex items-center rounded-2xl bg-white p-3.5 shadow-2xl shadow-blue-950/50 ring-1 ring-white/10">
            <img src="/LogoFlowStock.webp" alt="Flow Stock Logo" className="h-16 w-auto" />
          </div>

          <div className="mt-14 max-w-md">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-blue-200 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" />
              Gestión de stock y proveedores
            </span>
            <h2 className="mt-6 text-4xl font-bold leading-[1.1] tracking-tight xl:text-[2.75rem]">
              Todo tu inventario,
              <span className="block bg-linear-to-r from-blue-300 via-sky-200 to-white bg-clip-text text-transparent">
                siempre bajo control.
              </span>
            </h2>
            <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-blue-100/70">
              Productos, proveedores y movimientos en una sola vista clara, rápida y siempre
              actualizada.
            </p>
          </div>
        </div>

        <ul className="relative z-10 mt-12 space-y-5">
          {highlights.map(({ icon: Icon, title, description }) => (
            <li key={title} className="flex items-start gap-3.5">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.07] text-blue-300 backdrop-blur">
                <Icon className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-semibold text-white">{title}</p>
                <p className="mt-0.5 text-[13px] leading-relaxed text-blue-100/60">
                  {description}
                </p>
              </div>
            </li>
          ))}
        </ul>

        <p className="relative z-10 mt-12 text-xs text-blue-100/40">
          Flow Stock © {new Date().getFullYear()} · Hecho para simplificar tu día a día
        </p>
      </aside>

      {/* Form panel */}
      <main className="relative flex min-h-screen flex-col overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -right-40 -top-40 h-[28rem] w-[28rem] rounded-full bg-blue-500/[0.04] blur-3xl dark:bg-blue-500/[0.07]" />
        </div>

        <header className="relative flex items-center px-6 py-5 sm:px-10 lg:justify-end">
          <div className="flex items-center gap-2.5 lg:hidden">
            <img
              src="/LogoFlowStock.webp"
              alt=""
              aria-hidden="true"
              className="h-9 w-auto"
            />
            <span className="text-base font-bold tracking-tight text-foreground">
              Flow Stock
            </span>
          </div>
        </header>

        <div className="relative flex flex-1 items-center justify-center px-6 pb-10 sm:px-10">
          <div className="w-full max-w-[26rem]">{children}</div>
        </div>

        <footer className="relative px-6 pb-6 text-center text-xs text-muted-foreground sm:px-10">
          © {new Date().getFullYear()} Flow Stock · Gestión de stock y proveedores
        </footer>
      </main>
    </div>
  );
}
