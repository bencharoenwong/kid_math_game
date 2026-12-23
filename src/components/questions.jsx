// The picture and wording for each kind of question.

/** Shrink the pictures as the count grows, so they fit above the number pad. */
function emojiSize(count) {
  if (count <= 10) return 'text-2xl leading-7';
  if (count <= 20) return 'text-lg leading-6';
  return 'text-base leading-5';
}

const repeat = (count, render) => Array.from({ length: count }, (_, i) => render(i));

const Equation = ({ children }) => (
  <div className="text-5xl font-bold text-gray-800 whitespace-nowrap">{children} = ?</div>
);

export const AdditionQuestion = ({ a, b, answer }) => (
  <>
    <Equation>{a} + {b}</Equation>
    {answer <= 20 && (
      <div className={`flex items-center justify-center gap-3 ${emojiSize(answer)}`}>
        {[[a, '🔴'], [b, '🟡']].map(([count, emoji]) => (
          <div key={emoji} className="flex flex-wrap justify-center max-w-[8.5rem]">
            {repeat(count, (i) => <span key={i}>{emoji}</span>)}
          </div>
        ))}
      </div>
    )}
  </>
);

export const SubtractionQuestion = ({ a, b }) => (
  <>
    <Equation>{a} − {b}</Equation>
    {a <= 20 && (
      <>
        <div className={`flex flex-wrap justify-center max-w-[17rem] ${emojiSize(a)}`}>
          {repeat(a, (i) => (
            <span key={i} className={i >= a - b ? 'opacity-25' : ''}>🔵</span>
          ))}
        </div>
        <p className="text-gray-500 text-sm">Take away {b}... how many left?</p>
      </>
    )}
  </>
);

/** `a` rows of `b` stars, turned on its side when there are too many rows to fit. */
export const MultiplicationQuestion = ({ a, b, answer }) => {
  const sideways = a > 5;
  return (
    <>
      <Equation>{a} × {b}</Equation>
      {answer <= 25 && (
        <div className={`flex justify-center gap-1 ${sideways ? '' : 'flex-col'} ${emojiSize(answer)}`}>
          {repeat(a, (row) => (
            <div key={row} className={`flex justify-center ${sideways ? 'flex-col' : ''}`}>
              {repeat(b, (i) => <span key={i}>⭐</span>)}
            </div>
          ))}
        </div>
      )}
    </>
  );
};

export const GroupsQuestion = ({ a, b, answer, emoji }) => (
  <>
    <div className="text-xl font-bold text-green-700">{a} groups of {b}</div>
    <div className="flex flex-wrap justify-center gap-2">
      {repeat(a, (group) => (
        <div
          key={group}
          className={`flex flex-wrap justify-center items-center w-[5.5rem] p-1 bg-green-50 rounded-xl border-2 border-green-200 ${emojiSize(answer)}`}
        >
          {repeat(b, (i) => <span key={i}>{emoji}</span>)}
        </div>
      ))}
    </div>
    <p className="text-gray-600 text-sm">How many in all?</p>
  </>
);

const NumberTile = ({ className, children }) => (
  <div className={`w-11 h-11 flex items-center justify-center rounded-xl text-xl font-bold ${className}`}>
    {children}
  </div>
);
const BlankTile = () => <NumberTile className="bg-yellow-200 border-4 border-yellow-400">?</NumberTile>;

export const SkipCountQuestion = ({ by, sequence, missing }) => (
  <>
    <div className="text-xl font-bold text-purple-700">Count by {by}s! 🧠</div>
    <div className="flex justify-center gap-1.5">
      {sequence.map((n, i) =>
        i === missing ? (
          <BlankTile key={i} />
        ) : (
          <NumberTile key={i} className="bg-purple-100 text-purple-700">{n}</NumberTile>
        )
      )}
    </div>
  </>
);

export const PatternQuestion = ({ pattern, hint }) => (
  <>
    <div className="text-xl font-bold text-orange-700">What comes next? 🍕</div>
    <div className="flex justify-center gap-1.5">
      {pattern.map((n, i) => (
        <NumberTile key={i} className="bg-orange-100 text-orange-700">{n}</NumberTile>
      ))}
      <BlankTile />
    </div>
    <p className="text-gray-500 text-sm">Hint: {hint}</p>
  </>
);
