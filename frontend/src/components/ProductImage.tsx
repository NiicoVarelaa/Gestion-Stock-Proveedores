import { Package } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ProductImageProps {
  src: string | null | undefined;
  alt: string;
  className?: string;
}

function ImageFallback({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'flex flex-shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground',
        className
      )}
    >
      <Package className="h-5 w-5" />
    </div>
  );
}

export function ProductImage({ src, alt, className = 'h-10 w-10' }: ProductImageProps) {
  if (!src) {
    return <ImageFallback className={className} />;
  }

  return (
    <img
      src={src}
      alt={alt}
      className={cn('flex-shrink-0 rounded-lg object-cover', className)}
      onError={(e) => {
        const target = e.target as HTMLImageElement;
        target.style.display = 'none';
        const fallback = target.nextElementSibling as HTMLElement;
        if (fallback) fallback.style.display = 'flex';
      }}
    />
  );
}

export function ProductImageWithFallback({
  src,
  alt,
  className = 'h-10 w-10',
}: ProductImageProps) {
  return (
    <div className="relative inline-flex">
      {src ? (
        <img
          src={src}
          alt={alt}
          className={cn('flex-shrink-0 rounded-lg object-cover', className)}
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.style.display = 'none';
          }}
        />
      ) : null}
      {!src && <ImageFallback className={className} />}
    </div>
  );
}
