import React, { useState } from 'react';
import { CocoaEmblem } from './BrandLogo.tsx';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = '',
  loading = 'lazy',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#321B14] to-[#24140F] text-[#C69A63] p-4 ${className}`}
        role="img"
        aria-label={alt}
      >
        <CocoaEmblem className="w-8 h-8 opacity-80 mb-1" />
        <span className="text-[11px] font-serif text-[#E9DFD3] text-center line-clamp-2">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
