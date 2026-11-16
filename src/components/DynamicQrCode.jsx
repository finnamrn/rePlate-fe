import React from 'react';

export default function DynamicQrCode({ value = 'REPLATE-8492-CLAIM-2026', size = 110 }) {
  const matrixSize = 25;
  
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
    <div 
      style={{
        display: 'inline-block',
        position: 'relative',
        padding: '8px',
        backgroundColor: '#FFFFFF',
        borderRadius: '6px',
        border: '1px solid var(--border-subtle)',
        boxShadow: 'var(--shadow-subtle)'
      }}
    >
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
                  width={cellSize * 0.94}
                  height={cellSize * 0.94}
                  rx={cellSize * 0.1}
                  fill="#1C1E21"
                />
              );
            }
            return null;
          })
        )}
      </svg>
      {/* Central clean label */}
      <div 
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          backgroundColor: '#FFFFFF',
          border: '1px solid var(--border-strong)',
          borderRadius: '3px',
          padding: '1px 4px',
          fontSize: '8.5px',
          fontWeight: 700,
          color: 'var(--text-primary)',
          letterSpacing: '-0.02em',
          userSelect: 'none'
        }}
      >
        rePlate
      </div>
    </div>
  );
}
