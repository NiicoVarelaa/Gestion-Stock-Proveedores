import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

interface FormFieldProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  labelAction?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function FormField({
  id,
  label,
  error,
  hint,
  required,
  labelAction,
  children,
  className,
}: FormFieldProps) {
  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex items-center justify-between gap-3">
        <Label htmlFor={id} className="text-sm font-medium text-foreground">
          {label}
          {required && (
            <span aria-hidden="true" className="text-destructive">
              *
            </span>
          )}
        </Label>
        {labelAction}
      </div>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-xs font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

interface FormInputProps extends React.ComponentProps<typeof Input> {
  icon?: LucideIcon;
  trailing?: ReactNode;
  invalid?: boolean;
}

export function FormInput({
  icon: Icon,
  trailing,
  invalid,
  className,
  ...props
}: FormInputProps) {
  return (
    <div className="relative">
      {Icon && (
        <Icon
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground/60"
        />
      )}
      <Input
        {...props}
        aria-invalid={invalid || props['aria-invalid'] || undefined}
        className={cn(
          'h-11 rounded-xl border-border/80 bg-background/60',
          Icon && 'pl-10',
          trailing && 'pr-11',
          invalid &&
            'border-destructive/60 focus-visible:border-destructive/60 focus-visible:ring-destructive/10',
          className
        )}
      />
      {trailing && (
        <div className="absolute right-3 top-1/2 -translate-y-1/2">{trailing}</div>
      )}
    </div>
  );
}
