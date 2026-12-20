import { useState } from 'react';
import { OFFICIAL_LOGO_URL, isSafeHttpOrLocalUrl } from '@/src/utils/validators';

interface BrandLogoProps {
  logoUrl?: string;
  compact?: boolean;
}

export function BrandLogo({ logoUrl, compact = false }: BrandLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const src = isSafeHttpOrLocalUrl(logoUrl || '') ? logoUrl! : OFFICIAL_LOGO_URL;

  if (imgFailed) {
    return (
      <span className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#453532] whitespace-nowrap shrink-0">
        MijMary Rose
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-2.5 shrink-0">
      <img
        src={src}
        alt="MijMary Rose Beauty Studio"
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`${compact ? 'h-8 w-8' : 'h-9 w-9 sm:h-10 sm:w-10'} object-contain shrink-0`}
      />
      <span
        className={`font-display ${compact ? 'text-lg' : 'text-[19px] sm:text-[22px]'} font-semibold tracking-[0.01em] text-[#453532] whitespace-nowrap shrink-0`}
      >
        MijMary Rose
      </span>
    </span>
  );
}
