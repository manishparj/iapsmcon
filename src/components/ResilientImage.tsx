import { useState } from 'react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle: string;
  fallbackSubtitle?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  fallbackSubtitle,
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-[#EFEAE0] text-[#183D7A] p-6 text-center border border-[#E0D8C8] ${className}`}
      >
        <svg
          width="40"
          height="40"
          viewBox="0 0 40 40"
          fill="none"
          aria-hidden="true"
          className="mb-3 opacity-80"
        >
          <path
            d="M8 32V18C8 11.5 13.5 7 20 5C26.5 7 32 11.5 32 18V32"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path d="M5 32H35" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="20" cy="18" r="3" stroke="#B07C25" strokeWidth="1.5" />
        </svg>
        <p className="font-serif text-base font-semibold text-[#171A21]">{fallbackTitle}</p>
        {fallbackSubtitle && (
          <p className="text-xs text-[#525866] mt-1">{fallbackSubtitle}</p>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}

/**
 * Deterministic high-contrast SVG QR pattern keyed to a delegate's unique registration ID.
 */
export function DeterministicQrSvg({
  value,
  size = 112,
}: {
  value: string;
  size?: number;
}) {
  const grid = 21;
  const cells: { x: number; y: number }[] = [];

  let seed = 2166136261;
  for (let i = 0; i < value.length; i++) {
    seed ^= value.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }

  const isFinder = (x: number, y: number) => {
    const inTopLeft = x < 7 && y < 7;
    const inTopRight = x >= grid - 7 && y < 7;
    const inBottomLeft = x < 7 && y >= grid - 7;
    return inTopLeft || inTopRight || inBottomLeft;
  };

  const finderFilled = (lx: number, ly: number) => {
    if (lx === 0 || lx === 6 || ly === 0 || ly === 6) return true;
    if (lx >= 2 && lx <= 4 && ly >= 2 && ly <= 4) return true;
    return false;
  };

  for (let y = 0; y < grid; y++) {
    for (let x = 0; x < grid; x++) {
      if (isFinder(x, y)) {
        const lx = x >= grid - 7 ? x - (grid - 7) : x;
        const ly = y >= grid - 7 ? y - (grid - 7) : y;
        if (finderFilled(lx, ly)) cells.push({ x, y });
      } else if (x === 7 || y === 7) {
        // Quiet separator around finders
        if ((x === 7 && y >= 7 && y < grid - 7) || (y === 7 && x >= 7 && x < grid - 7)) {
          if ((x + y) % 2 === 0) cells.push({ x, y });
        }
      } else {
        const hash = Math.abs(Math.imul(seed ^ (x * 73856093) ^ (y * 19349663), 2654435761));
        if (hash % 100 < 48) {
          cells.push({ x, y });
        }
      }
    }
  }

  const cellSize = size / grid;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      role="img"
      aria-label={`Digital pass QR code for ${value}`}
      className="bg-white p-1.5 border border-[#E0D8C8]"
    >
      <rect width={size} height={size} fill="#FFFFFF" />
      {cells.map((c) => (
        <rect
          key={`${c.x}-${c.y}`}
          x={c.x * cellSize}
          y={c.y * cellSize}
          width={cellSize + 0.15}
          height={cellSize + 0.15}
          fill="#171A21"
        />
      ))}
    </svg>
  );
}
