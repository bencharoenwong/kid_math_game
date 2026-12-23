import { useState } from 'react';
import { pickRandom } from '../utils/random';

const COLORS = ['#ef4444', '#3b82f6', '#a855f7', '#f97316', '#22c55e', '#eab308'];

const makePiece = () => {
  const size = Math.random() * 8 + 4;
  return {
    left: `${Math.random() * 100}%`,
    top: '-20px',
    width: size,
    height: size,
    backgroundColor: pickRandom(COLORS),
    borderRadius: pickRandom(['50%', '2px']),
    animationDelay: `${Math.random() * 0.5}s`,
  };
};

/** One burst of confetti. Give it a new `key` to play it again. */
export default function Confetti() {
  const [pieces] = useState(() => Array.from({ length: 50 }, makePiece));
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-50">
      {pieces.map((style, i) => <div key={i} className="absolute animate-confetti" style={style} />)}
    </div>
  );
}
