import { useState } from 'react';
import { getColumns } from '../data/arithmetic';
import { NumberPad, QuestionAndPad } from './ui';

const PLACES = [
  { name: 'ones', one: 'one', short: 'O', color: 'text-blue-600' },
  { name: 'tens', one: 'ten', short: 'T', color: 'text-green-700' },
  { name: 'hundreds', one: 'hundred', short: 'H', color: 'text-red-600' },
];
const ACTIVE = 'border-yellow-400 bg-yellow-100';
const WRONG = 'border-red-400 bg-red-100';
const IDLE = 'border-gray-300 bg-white';

/**
 * The boxes to fill in, in working order: the ones digit, the carry above the
 * tens (if there is one), the tens digit, and so on.
 */
function getBoxes(columns) {
  return columns.flatMap(({ digit, carryIn }, place) => [
    ...(carryIn ? [{ id: `carry${place}`, place, isCarry: true, expected: carryIn }] : []),
    { id: `digit${place}`, place, isCarry: false, expected: digit },
  ]);
}

function getPrompt({ box, columns, isFixing, allFilled }) {
  if (allFilled && !isFixing) return 'All done? Tap ✓ to check!';
  const { place, isCarry } = box;
  if (isCarry) {
    return `The ${PLACES[place - 1].name} made 10 or more. Carry 1 ${PLACES[place].one} up here!`;
  }
  const { a, b, carryIn, sum, digit, carryOut } = columns[place];
  const question = [...(carryIn ? [carryIn] : []), a, b].join(' + ');
  const { name } = PLACES[place];
  if (!isFixing) return `Add the ${name}: ${question}`;
  return carryOut
    ? `Fix the ${name}: ${question} = ${sum}. Write ${digit}, carry 1.`
    : `Fix the ${name}: ${question} = ${sum}`;
}

/** Column addition, one digit at a time from the ones, with carrying. */
export default function LongAddition({ question, isFixing, onTap, onCheck }) {
  const columns = getColumns(question.a, question.b);
  const boxes = getBoxes(columns);
  const [values, setValues] = useState({});
  const [wrongIds, setWrongIds] = useState([]);
  const [activeId, setActiveId] = useState(boxes[0].id);

  const activeBox = boxes.find((box) => box.id === activeId);
  const isEmpty = (box) => values[box.id] === undefined;
  const allFilled = boxes.every((box) => box.isCarry || !isEmpty(box));

  const enter = (n) => {
    onTap();
    const stillWrong = wrongIds.filter((id) => id !== activeId);
    setValues({ ...values, [activeId]: n });
    setWrongIds(stillWrong);
    const next = boxes.find(
      (box) => box.id !== activeId && (isEmpty(box) || stillWrong.includes(box.id))
    );
    if (next) setActiveId(next.id);
  };

  // Clear this box, or step back to the last one filled in
  const clear = () => {
    onTap();
    const upToActive = boxes.slice(0, boxes.indexOf(activeBox) + 1);
    const target = upToActive.reverse().find((box) => !isEmpty(box));
    if (!target) return;
    const { [target.id]: _removed, ...rest } = values;
    setValues(rest);
    setWrongIds(wrongIds.filter((id) => id !== target.id));
    setActiveId(target.id);
  };

  const check = () => {
    const wrong = boxes.filter((box) => values[box.id] !== box.expected);
    // Carrying in your head is fine: only the answer digits have to be right
    const isCorrect = wrong.every((box) => box.isCarry);
    if (!isCorrect) {
      setWrongIds(wrong.map((box) => box.id));
      setActiveId(wrong.find((box) => !box.isCarry).id);
    }
    onCheck(Number([2, 1, 0].map((place) => values[`digit${place}`]).join('')));
  };

  const renderBox = (box, size) => {
    const style = wrongIds.includes(box.id) ? WRONG : IDLE;
    return (
      <button
        aria-label={`${PLACES[box.place].name} ${box.isCarry ? 'carry' : 'answer'} ${values[box.id] ?? ''}`.trim()}
        onClick={() => setActiveId(box.id)}
        className={`rounded-lg border-2 font-bold ${size} ${box.id === activeId ? ACTIVE : style}`}
      >
        {values[box.id] ?? ''}
      </button>
    );
  };

  const renderColumn = (place) => {
    const { a, b } = columns[place];
    const carryBox = boxes.find((box) => box.isCarry && box.place === place);
    const digitBox = boxes.find((box) => !box.isCarry && box.place === place);
    // The carry box only appears once the column before it has an answer
    const showCarry = carryBox && values[`digit${place - 1}`] !== undefined;
    return (
      <div key={place} className={`w-14 flex flex-col items-center ${PLACES[place].color}`}>
        <div className="text-xs font-bold" title={PLACES[place].name}>{PLACES[place].short}</div>
        <div className="h-9 flex items-center">
          {showCarry && renderBox(carryBox, 'w-11 h-9 text-lg')}
        </div>
        <div data-digit className="text-4xl leading-9 font-bold">{a}</div>
        <div data-digit className="text-4xl leading-9 font-bold">{b}</div>
        <div className="w-full border-t-4 border-gray-700 pt-1 flex justify-center">
          {renderBox(digitBox, 'w-12 h-11 text-3xl')}
        </div>
      </div>
    );
  };

  return (
    <QuestionAndPad
      question={
        <div className="flex-1 flex flex-col items-center justify-center">
          <div className="flex">
            <div className="w-8 flex flex-col justify-end">
              <div className="text-4xl leading-9 font-bold text-gray-700">+</div>
              <div className="h-[3.25rem] border-t-4 border-gray-700" />
            </div>
            {[2, 1, 0].map(renderColumn)}
          </div>
          <p className="min-h-9 flex items-center text-center text-sm leading-tight font-bold text-gray-700">
            {getPrompt({ box: activeBox, columns, isFixing, allFilled })}
          </p>
        </div>
      }
      pad={<NumberPad onNumber={enter} onClear={clear} onCheck={check} canCheck={allFilled} />}
    />
  );
}
