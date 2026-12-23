/** Boxes of ten. The second group is stars; crossed-out ones are taken away. */
function Dots({ groups, crossed }) {
  const items = groups.flatMap((n, group) => Array(n).fill(group ? '⭐' : '🐢'));
  const boxes = Math.max(1, Math.ceil(items.length / 10));
  return (
    <div className="flex flex-wrap justify-center gap-2">
      {Array.from({ length: boxes }, (_, box) => (
        <div key={box} className="grid grid-cols-5 border-l-2 border-t-2 border-gray-400">
          {Array.from({ length: 10 }, (_, cell) => {
            const at = box * 10 + cell;
            const isCrossed = at < items.length && at >= items.length - crossed;
            return (
              <span key={cell} className="relative w-7 h-7 flex items-center justify-center text-lg border-r-2 border-b-2 border-gray-400">
                <span className={isCrossed ? 'opacity-40' : ''}>{items[at]}</span>
                {isCrossed && <span className="absolute text-2xl font-bold text-red-600">✕</span>}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}

/** A number line with one hop for each number added or taken away. */
function Line({ start, change }) {
  const end = start + change;
  const direction = Math.sign(change);
  const from = Math.max(0, Math.min(start, end) - 1);
  const to = Math.max(start, end) + 1;
  const x = (n) => 12 + ((n - from) * 296) / (to - from);
  return (
    <svg viewBox="0 0 320 68" className="w-full max-w-sm">
      <line x1="12" x2="308" y1="40" y2="40" stroke="#374151" strokeWidth="2" />
      {Array.from({ length: to - from + 1 }, (_, i) => from + i).map((n) => (
        <g key={n}>
          <line x1={x(n)} x2={x(n)} y1="35" y2="45" stroke="#374151" strokeWidth="2" />
          <text x={x(n)} y="61" textAnchor="middle" fontSize="14" fontWeight={n === start ? 900 : 500} fill="#111827">
            {n === end ? '?' : n}
          </text>
        </g>
      ))}
      <circle cx={x(start)} cy="40" r="5" fill="#be185d" />
      {Array.from({ length: Math.abs(change) }, (_, i) => start + i * direction).map((n) => (
        <path
          key={n}
          d={`M ${x(n)} 34 Q ${x(n + direction / 2)} 6 ${x(n + direction)} 34`}
          fill="none"
          stroke="#be185d"
          strokeWidth="2.5"
        />
      ))}
    </svg>
  );
}

/** Tall sticks are tens, small squares are ones. */
const Blocks = ({ numbers }) => (
  <div className="flex items-end justify-center gap-6">
    {numbers.map((n, i) => (
      <div key={i} className="flex items-end gap-1">
        {Array.from({ length: Math.floor(n / 10) }, (_, ten) => (
          <span key={ten} className="flex flex-col border border-gray-800 bg-pink-400">
            {Array.from({ length: 10 }, (_, one) => <span key={one} className="w-2 h-1.5 border-b border-gray-800/50" />)}
          </span>
        ))}
        <span className="grid grid-cols-3 gap-0.5 ml-1">
          {Array.from({ length: n % 10 }, (_, one) => <span key={one} className="w-2.5 h-2.5 border border-gray-800 bg-sky-300" />)}
        </span>
      </div>
    ))}
  </div>
);

const Rows = ({ rows }) => (
  <div>
    {rows.map((n, i) => (
      <div key={i} className="flex items-center text-sm leading-5">
        <span className="w-6 font-bold">{n}</span>
        {Array.from({ length: n }, (_, at) => <span key={at} className="w-5">🐢</span>)}
      </div>
    ))}
  </div>
);

const Words = ({ text }) => <p className="text-center font-bold text-pink-800">💡 {text}</p>;

const TYPES = { dots: Dots, line: Line, blocks: Blocks, rows: Rows, words: Words };

export default function TrailPicture({ picture }) {
  const Type = TYPES[picture.type];
  return <Type {...picture} />;
}
