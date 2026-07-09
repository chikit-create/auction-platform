import type { OverlayShape } from '../../lib/captureConfig';

/**
 * Renders a semi-transparent guide silhouette for a given shape key. Purely a
 * visual framing aid — no image analysis of any kind. Add a new `case` here
 * when a category needs a new silhouette.
 */
export function OverlayShapeGuide({
  shape,
  flip = false,
}: {
  shape: OverlayShape;
  flip?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 200 200"
      className="h-full w-full"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ transform: flip ? 'scaleX(-1)' : undefined }}
      aria-hidden="true"
    >
      <g strokeDasharray="7 7">{renderShape(shape)}</g>
    </svg>
  );
}

function renderShape(shape: OverlayShape) {
  switch (shape) {
    case 'shoe-side':
      return (
        <>
          <path d="M24,120 C42,96 74,98 100,95 C124,92 140,82 158,95 C172,105 178,118 178,126 C178,133 171,138 162,138 L40,138 C30,138 18,132 24,120 Z" />
          <line x1="40" y1="138" x2="162" y2="138" />
        </>
      );
    case 'shoe-front':
      return (
        <>
          <path d="M52,150 C52,92 72,66 100,66 C128,66 148,92 148,150 Z" />
          <line x1="46" y1="150" x2="154" y2="150" />
        </>
      );
    case 'shoe-sole':
      return (
        <>
          <path d="M100,26 C128,26 140,58 140,100 C140,150 126,176 100,176 C74,176 60,150 60,100 C60,58 72,26 100,26 Z" />
          <line x1="72" y1="118" x2="128" y2="118" />
        </>
      );
    case 'bag-front':
      return (
        <>
          <path d="M74,84 C74,52 126,52 126,84" />
          <path d="M56,84 L144,84 L154,158 C154,164 150,168 144,168 L56,168 C50,168 46,164 46,158 Z" />
        </>
      );
    case 'bag-side':
      return (
        <>
          <path d="M88,80 C88,58 112,58 112,80" />
          <rect x="80" y="80" width="40" height="92" rx="12" />
        </>
      );
    case 'watch-dial':
      return (
        <>
          <circle cx="100" cy="100" r="46" />
          <rect x="86" y="40" width="28" height="18" rx="4" />
          <rect x="86" y="142" width="28" height="18" rx="4" />
          <rect x="146" y="92" width="12" height="16" rx="3" />
        </>
      );
    case 'watch-side':
      return (
        <>
          <rect x="66" y="86" width="68" height="28" rx="8" />
          <line x1="66" y1="100" x2="30" y2="100" />
          <line x1="134" y1="100" x2="170" y2="100" />
          <rect x="134" y="94" width="14" height="12" rx="3" />
        </>
      );
    case 'strap':
      return (
        <>
          <path d="M30,88 L86,88 L86,112 L30,112" />
          <rect x="86" y="80" width="40" height="40" rx="6" />
          <path d="M170,88 L126,88 L126,112 L170,112" />
        </>
      );
    case 'frame':
    default:
      return <rect x="34" y="46" width="132" height="108" rx="16" />;
  }
}
