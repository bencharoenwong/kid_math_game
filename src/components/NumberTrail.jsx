import { TRAIL_STEPS, WALKS_TO_PASS, getTrail } from '../data/trail';
import { TRAIL } from '../modes';
import { GameHeader, Page } from './ui';

/** Every step of the trail. Any step can be opened; the outlined one is suggested. */
export default function NumberTrail({ progress, onOpenStep, onHome }) {
  const { current, steps } = getTrail(progress);
  return (
    <Page className={TRAIL.theme.page}>
      <GameHeader title={TRAIL.label} onHome={onHome} />
      <button
        onClick={() => onOpenStep(current)}
        className="w-full min-h-12 mb-2 rounded-2xl bg-green-700 active:bg-green-800 text-white text-lg font-bold shadow-xl"
      >
        ▶ Go: {TRAIL_STEPS.find(({ id }) => id === current).label}
      </button>
      <ol className="flex-1 w-full grid grid-cols-3 sideways:grid-cols-6 gap-1.5">
        {TRAIL_STEPS.map(({ id, label }, i) => {
          const { good = 0, passed } = steps[id] ?? {};
          return (
            <li key={id} className="flex">
              <button
                onClick={() => onOpenStep(id)}
                aria-current={id === current ? 'step' : undefined}
                className={`w-full min-h-11 px-1 rounded-xl text-xs font-bold leading-tight active:scale-95 transition ${
                  passed ? 'bg-green-100 text-green-900' : 'bg-white text-gray-800'
                } ${id === current ? 'ring-4 ring-yellow-300' : ''}`}
              >
                <span className="block text-[0.7rem]">
                  {i + 1} {passed ? '✓' : good > 0 && `${good}/${WALKS_TO_PASS}`}
                </span>
                {label}
              </button>
            </li>
          );
        })}
      </ol>
    </Page>
  );
}
