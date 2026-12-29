import React from 'react';

interface BrandLogoProps {
  /** Custom uploaded logo URL from admin panel (when set, renders the image directly) */
  customLogoUrl?: string;
  commercialName?: string;
  /** Compact size for navbar vs larger for footer/admin preview */
  size?: 'sm' | 'md' | 'lg';
  /** Show subtitle line below the name */
  showSubtitle?: boolean;
  subtitle?: string;
  className?: string;
}

/**
 * Architectural transparent monogram ("GL") + editorial serif wordmark for Gabriela Lins.
 * Clean geometric lines with champagne bronze accent across light & dark theme presets.
 * If the broker uploads a custom logo via /admin, that image is rendered seamlessly instead.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  customLogoUrl,
  commercialName = 'Gabriela Lins',
  size = 'md',
  showSubtitle = false,
  subtitle = 'RE/MAX Prospera · Brasília/DF',
  className = '',
}) => {
  const isLegacyOrDefault =
    !customLogoUrl ||
    customLogoUrl === '/logo-dilciane.png' ||
    customLogoUrl === '/logo-abelardo-ferrari.jpg' ||
    customLogoUrl === 'brand-monogram';

  if (!isLegacyOrDefault && customLogoUrl) {
    const heightClass =
      size === 'lg' ? 'h-14' : size === 'sm' ? 'h-9' : 'h-11';
    return (
      <img
        src={customLogoUrl}
        alt={commercialName}
        referrerPolicy="no-referrer"
        className={`${heightClass} w-auto object-contain bg-transparent ${className}`}
      />
    );
  }

  const iconSize = size === 'lg' ? 40 : size === 'sm' ? 30 : 34;
  const titleSize =
    size === 'lg'
      ? 'text-[1.12rem] sm:text-[1.45rem] tracking-[0.09em] sm:tracking-[0.14em]'
      : size === 'sm'
        ? 'text-[0.9rem] sm:text-[0.95rem] tracking-[0.08em] sm:tracking-[0.12em]'
        : 'text-[0.98rem] sm:text-[1.18rem] tracking-[0.09em] sm:tracking-[0.14em]';
  const subSize =
    size === 'lg'
      ? 'text-[9.5px] sm:text-[10.5px] tracking-[0.1em] sm:tracking-[0.2em]'
      : size === 'sm'
        ? 'text-[8px] sm:text-[8.5px] tracking-[0.08em] sm:tracking-[0.16em]'
        : 'text-[8.5px] sm:text-[9px] tracking-[0.1em] sm:tracking-[0.18em]';

  const displayMain = commercialName.split('·')[0].trim() || 'Gabriela Lins';

  return (
    <span className={`inline-flex items-center gap-2 sm:gap-2.5 select-none bg-transparent max-w-full min-w-0 ${className}`}>
      {/* RE/MAX Prospera balloon pin shown automatically when remax_prospera theme is active */}
      <img
        src="/assets/aistudio/image_33ac1c4c.png"
        alt=""
        aria-hidden="true"
        style={{ width: iconSize, height: iconSize }}
        className="brand-remax-pin shrink-0 object-contain rounded-full"
      />

      {/* Interlocking geometric GL architectural monogram (100% transparent SVG) */}
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="brand-gl-monogram shrink-0"
      >
        {/* Hairline framing ticks */}
        <path
          d="M10 11H54"
          stroke="url(#gl-gold-grad)"
          strokeWidth="1.2"
          strokeOpacity="0.6"
        />
        {/* Letter G */}
        <path
          d="M32 21.5C29.8 19.6 26.8 18.5 23.4 18.5C15.5 18.5 10.5 24 10.5 32.5C10.5 41 15.5 46.5 23.6 46.5C29.2 46.5 33.2 43.4 33.2 38.2V33H23.8"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="square"
          strokeLinejoin="miter"
          className="text-[var(--text-primary)]"
        />
        {/* Letter L in theme accent gradient */}
        <path
          d="M39.5 18.5V46.5H54"
          stroke="url(#gl-gold-grad)"
          strokeWidth="3.2"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        <path
          d="M10 53H54"
          stroke="url(#gl-gold-grad)"
          strokeWidth="1.2"
          strokeOpacity="0.45"
        />
        <defs>
          <linearGradient
            id="gl-gold-grad"
            x1="10"
            y1="12"
            x2="54"
            y2="54"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" style={{ stopColor: 'var(--logo-accent-start)' }} />
            <stop offset="50%" style={{ stopColor: 'var(--logo-accent-mid)' }} />
            <stop offset="100%" style={{ stopColor: 'var(--logo-accent-end)' }} />
          </linearGradient>
        </defs>
      </svg>

      <span className="flex flex-col items-start leading-none text-left min-w-0 max-w-full">
        <span
          className={`font-display font-semibold uppercase text-[var(--text-primary)] whitespace-nowrap ${titleSize}`}
        >
          {displayMain}
        </span>
        {showSubtitle && (
          <span
            className={`mt-1.5 font-sans font-medium uppercase text-[var(--text-secondary)] whitespace-normal sm:whitespace-nowrap leading-snug break-words max-w-full ${subSize}`}
          >
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );
};
