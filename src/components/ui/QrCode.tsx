import type { FC } from 'react';

/** A QR code as the server draws it: one path on a size x size grid (apps/contrib/qr.py) */
export interface Qr {
  size: number;
  path: string;
}

/** Black on white in both themes: a phone has to read it. */
export const QrCode: FC<{ qr: Qr; label: string; className?: string }> = ({ qr, label, className = '' }) => (
  <svg viewBox={`-3 -3 ${qr.size + 6} ${qr.size + 6}`} shapeRendering="crispEdges" role="img" aria-label={label}
    className={`rounded-panel border border-line bg-white ${className}`}>
    <path d={qr.path} fill="black" />
  </svg>
);
