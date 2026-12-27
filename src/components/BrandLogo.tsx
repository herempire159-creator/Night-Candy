import React from 'react';

interface BrandLogoProps {
  variant?: 'dark' | 'light';
  showSubtitle?: boolean;
  className?: string;
}

export const CocoaEmblem: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <img
    src="/assets/images/night-candy-emblem.png"
    alt="Night Candy emblem"
    className={`object-contain rounded-full ${className}`}
  />
);

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'dark',
  showSubtitle = true,
  className = '',
}) => {
  const mainColor = variant === 'light' ? 'text-[#FFFCF8]' : 'text-[#24140F]';
  const accentColor = variant === 'light' ? 'text-[#C69A63]' : 'text-[#7A3516]';
  const subColor = variant === 'light' ? 'text-[#E9DFD3]/80' : 'text-[#593522]';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <span
        className={`w-10 h-10 rounded-full shrink-0 flex items-center justify-center overflow-hidden ${
          variant === 'light'
            ? 'bg-[#FFFCF8] p-0.5 ring-1 ring-[#C69A63]/50 shadow-sm'
            : 'bg-[#FFFCF8]'
        }`}
      >
        <img
          src="/assets/images/night-candy-emblem.png"
          alt="Night Candy"
          className="w-full h-full object-contain"
        />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`font-sans text-[19px] sm:text-[22px] font-medium tracking-[0.14em] uppercase whitespace-nowrap ${mainColor}`}
        >
          Night <span className={accentColor}>Candy</span>
        </span>
        {showSubtitle && (
          <span
            className={`text-[9px] tracking-[0.26em] font-medium uppercase mt-1 whitespace-nowrap ${subColor}`}
          >
            Intimacy &amp; Wellness
          </span>
        )}
      </span>
    </span>
  );
};
