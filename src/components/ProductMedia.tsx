import { useState } from 'react';
import { Layers } from 'lucide-react';
import { PLATFORM_LABELS, type AffiliatePlatform } from '../lib/types';

interface ProductMediaProps {
  src?: string;
  alt: string;
  platform: AffiliatePlatform;
  category: string;
  className?: string;
}

export function ProductMedia({ src, alt, platform, category, className = '' }: ProductMediaProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`relative w-full h-full bg-gradient-to-br from-slate-100 via-slate-50 to-blue-50/70 flex flex-col items-center justify-center p-6 text-center select-none ${className}`}
      >
        <div className="w-11 h-11 rounded-lg border border-slate-200/90 bg-white flex items-center justify-center text-[#1D4ED8] mb-3 shadow-xs">
          <Layers className="w-5 h-5" />
        </div>
        <p className="text-xs font-medium text-slate-500 tracking-wide">
          {PLATFORM_LABELS[platform]} · {category}
        </p>
        <p className="mt-1 text-sm font-semibold text-slate-800 line-clamp-2 max-w-[220px]">
          {alt}
        </p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover ${className}`}
      loading="lazy"
    />
  );
}
