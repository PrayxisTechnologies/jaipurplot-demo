import { useState } from 'react';
import { LandPlot } from 'lucide-react';
import { cn } from '@/utils/cn';

interface ImageWithFallbackProps {
  src?: string;
  alt: string;
  className?: string;
  loading?: 'eager' | 'lazy';
  fetchPriority?: 'high' | 'low' | 'auto';
}

export function ImageWithFallback({
  src,
  alt,
  className,
  loading = 'lazy',
  fetchPriority = 'auto',
}: ImageWithFallbackProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn(
          'flex h-full w-full flex-col items-center justify-center gap-1.5 bg-[#F5F7F6] text-[#6B7771]',
          className,
        )}
      >
        <LandPlot className="h-7 w-7 text-[#08745B]/60" aria-hidden="true" />
        <span className="text-[11px] font-medium">Plot image unavailable</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      decoding="async"
      fetchPriority={fetchPriority}
      onError={() => setHasError(true)}
      className={cn('h-full w-full object-cover object-center', className)}
    />
  );
}
