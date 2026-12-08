import * as React from 'react';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

type SearchInputProps = Omit<React.ComponentProps<typeof Input>, 'type'>;

export function SearchInput({ className, ...props }: SearchInputProps) {
  return (
    <div className={cn('relative w-full', className)}>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/70"
      />
      <Input
        type="search"
        className="h-10 bg-card pl-10"
        {...props}
      />
    </div>
  );
}
