import { Toaster } from 'sonner';
import { useTheme } from '@/components/theme-context';

/**
 * Toaster global alineado al lenguaje visual de la app.
 * Usa el tema resuelto para que los toasts sigan el modo claro/oscuro.
 */
export function AppToaster() {
  const { resolvedTheme } = useTheme();

  return (
    <Toaster
      position="top-right"
      theme={resolvedTheme}
      closeButton
      richColors
      offset={16}
      toastOptions={{
        classNames: {
          toast:
            'rounded-xl border border-border font-sans shadow-lg shadow-black/5 backdrop-blur',
          title: 'text-sm font-semibold',
          description: 'text-sm text-muted-foreground',
          actionButton: 'rounded-lg bg-primary px-3 font-medium text-primary-foreground',
          cancelButton: 'rounded-lg bg-muted px-3 font-medium text-muted-foreground',
          closeButton:
            'border-border bg-popover text-muted-foreground transition-colors hover:text-foreground',
        },
      }}
    />
  );
}
