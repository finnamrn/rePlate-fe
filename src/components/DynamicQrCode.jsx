import React from 'react';

export default function DynamicQrCode({ value = 'REPLATE-8492-CLAIM-2026', size = 140 }) {
  // Deterministic SVG QR pattern generator for visual authenticity
  // Uses matrix algorithm to simulate crisp QR codes with 3 finder patterns and timing strips
  const matrixSize = 25;
  
  // Hash function to deterministically set cells based on value
  const isDark = (r, c) => {
    // Top-left finder pattern (7x7)
    if (r < 7 && c < 7) {
      if (r === 0 || r === 6 || c === 0 || c === 6) return true;
      if (r >= 2 && r <= 4 && c >= 2 && c <= 4) return true;
      return false;
    }
    // Top-right finder pattern (7x7)
    if (r < 7 && c >= matrixSize - 7) {
      const oc = c - (matrixSize - 7);
      if (r === 0 || r === 6 || oc === 0 || oc === 6) return true;
      if (r >= 2 && r <= 4 && oc >= 2 && oc <= 4) return true;
      return false;
    }
    // Bottom-left finder pattern (7x7)
    if (r >= matrixSize - 7 && c < 7) {
      const or = r - (matrixSize - 7);
      if (or === 0 || or === 6 || c === 0 || c === 6) return true;
      if (or >= 2 && or <= 4 && c >= 2 && c <= 4) return true;
      return false;
    }
    // Timing strips
    if (r === 6 && c % 2 === 0) return true;
    if (c === 6 && r % 2 === 0) return true;

    // Center logo clearance (5x5 in center)
    const mid = Math.floor(matrixSize / 2);
    if (Math.abs(r - mid) <= 2 && Math.abs(c - mid) <= 2) {
      return false;
    }

    // Pseudo-random deterministic hash based on coordinates and string
    let hash = 0;
    const str = `${value}-${r}-${c}`;
    for (let i = 0; i < str.length; i++) {
      hash = (hash << 5) - hash + str.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash) % 3 === 0 || (r * c + r + c) % 5 === 0;
  };

  const cellSize = size / matrixSize;

  return (
    <div className="relative inline-block p-3 bg-white rounded-2xl shadow-md border border-slate-200">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <rect width={size} height={size} fill="#ffffff" />
        {Array.from({ length: matrixSize }).map((_, r) =>
          Array.from({ length: matrixSize }).map((_, c) => {
            if (isDark(r, c)) {
              return (
                <rect
                  key={`${r}-${c}`}
                  x={c * cellSize}
                  y={r * cellSize}
                  width={cellSize * 0.95}
                  height={cellSize * 0.95}
                  rx={cellSize * 0.2}
                  fill="#0F172A"
                />
              );
            }
            return null;
          })
        )}
      </svg>
      {/* Central rePlate Badge */}
      <div 
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-amber-500 text-slate-950 font-black text-[9px] w-6 h-6 rounded-lg flex items-center justify-center shadow-md border-2 border-white select-none"
      >
        rP
      </div>
    </div>
  );
}
