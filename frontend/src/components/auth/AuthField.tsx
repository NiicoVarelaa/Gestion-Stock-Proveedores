import type { HTMLInputTypeAttribute, ReactNode } from 'react';
import type { UseFormRegisterReturn } from 'react-hook-form';
import type { LucideIcon } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

interface AuthFieldProps {
  id: string;
  label: string;
  icon?: LucideIcon;
  registration: UseFormRegisterReturn;
  type?: HTMLInputTypeAttribute;
  placeholder?: string;
  autoComplete?: string;
  maxLength?: number;
  inputMode?: 'text' | 'numeric' | 'email';
  pattern?: string;
  error?: string;
  hint?: string;
  labelAction?: ReactNode;
  trailing?: ReactNode;
  inputClassName?: string;
}

export function AuthField({
  id,
  label,
  icon: Icon,
  registration,
  type = 'text',
  placeholder,
  autoComplete,
  maxLength,
  inputMode,
  pattern,
  error,
  hint,
  labelAction,
  trailing,
  inputClassName,
}: AuthFieldProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <Label htmlFor={id} className="text-sm font-medium text-foreground">
          {label}
        </Label>
        {labelAction}
      </div>
      <div className="relative">
        {Icon && (
          <Icon
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground/60"
          />
        )}
        <Input
          id={id}
          type={type}
          placeholder={placeholder}
          autoComplete={autoComplete}
          maxLength={maxLength}
          inputMode={inputMode}
          pattern={pattern}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
          className={cn(
            'h-11 rounded-xl border-border/80 bg-background/60 text-sm shadow-sm transition-colors placeholder:text-muted-foreground/50 focus-visible:border-blue-500/50 focus-visible:ring-4 focus-visible:ring-blue-500/10',
            Icon ? 'pl-10' : 'pl-3.5',
            trailing && 'pr-11',
            error &&
              'border-destructive/60 focus-visible:border-destructive/60 focus-visible:ring-destructive/10',
            inputClassName
          )}
          {...registration}
        />
        {trailing}
      </div>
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
