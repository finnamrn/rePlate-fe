import React, { useMemo } from 'react';
import tomatoImg from '../assets/tomato.svg';
import oliveImg from '../assets/olive.svg';
import brocoImg from '../assets/broco.svg';
import jerukImg from '../assets/jeruk.svg';

// Large food SVGs scattered across the entire viewport
const SPAWN_POINTS = [
  { top: '4%',  left: '6%',   size: 175, rot: 15,  anim: 'float-drift-1', dur: '7.5s', src: tomatoImg },
  { top: '5%',  left: '55%',  size: 170, rot: -22, anim: 'float-drift-2', dur: '9s',   src: jerukImg  },
  { top: '5%',  right: '5%',  size: 165, rot: 30,  anim: 'float-drift-3', dur: '8.5s', src: brocoImg  },
  { top: '38%', left: '3%',   size: 180, rot: -18, anim: 'float-drift-2', dur: '8s',   src: oliveImg  },
  { top: '40%', left: '72%',  size: 185, rot: 25,  anim: 'float-drift-1', dur: '9.5s', src: tomatoImg },
  { top: '72%', left: '18%',  size: 175, rot: -12, anim: 'float-drift-3', dur: '8s',   src: jerukImg  },
  { top: '75%', right: '4%',  size: 180, rot: 20,  anim: 'float-drift-2', dur: '7s',   src: brocoImg  },
  { top: '88%', left: '50%',  size: 170, rot: -28, anim: 'float-drift-1', dur: '8.5s', src: oliveImg  },
];

export default function FloatingFoodBackground() {
  const items = useMemo(() => {
    return SPAWN_POINTS.map((pt, idx) => ({
      ...pt,
      id: idx
    }));
  }, []);

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
        zIndex: 0
      }}
    >
      {items.map(item => (
        <img
          key={item.id}
          src={item.src}
          alt=""
          style={{
            position: 'absolute',
            top: item.top,
            left: item.left !== undefined ? item.left : 'auto',
            right: item.right !== undefined ? item.right : 'auto',
            width: `${item.size}px`,
            height: `${item.size}px`,
            opacity: 0.92,
            filter: 'drop-shadow(0 6px 14px rgba(0,0,0,0.22))',
            transform: `rotate(${item.rot}deg)`,
            animation: `${item.anim} ${item.dur} infinite ease-in-out alternate`
          }}
        />
      ))}
    </div>
  );
}
