import { useEffect, useState } from 'react';
import { isSafeHttpOrLocalUrl } from '@/src/utils/validators';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  loading?: 'lazy' | 'eager';
  objectPosition?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  loading = 'lazy',
  objectPosition = 'center',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const validSrc = isSafeHttpOrLocalUrl(src) ? src : '';

  if (!validSrc || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F7E6E4] via-[#F2F0EB] to-[#EBD8D6] text-[#706460] px-4 text-center ${className}`}
      >
        <span className="font-display text-2xl tracking-wide text-[#453532]/70">MR</span>
        {fallbackLabel && (
          <span className="mt-1 text-xs leading-snug text-[#706460] max-w-[18ch]">{fallbackLabel}</span>
        )}
      </div>
    );
  }

  return (
    <img
      src={validSrc}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      style={{ objectPosition }}
    />
  );
}
