import { useState } from 'react';
import { localDate } from '../hooks/useStats';
import { createBackup, readBackup } from '../utils/backup';
import { saveFile } from '../utils/saveFile';
import { CHARACTERS } from './CharacterSelect';

const starList = (heroes) =>
  CHARACTERS.filter(({ id }) => heroes[id])
    .map(({ id, name }) => `${name} ⭐ ${heroes[id].stats.totalStars}`)
    .join(', ') || 'no stars yet';

const Button = ({ color, onClick, children }) => (
  <button onClick={onClick} className={`flex-1 min-h-11 px-3 rounded-full font-bold text-white ${color}`}>
    {children}
  </button>
);

/** Save every hero's progress to a file, or put it back from one. */
export default function Backup({ currentHeroId, heroes, answers, onRestore }) {
  const [pending, setPending] = useState(null); // a backup waiting for "are you sure?"
  const [message, setMessage] = useState('');

  const save = () => {
    setMessage('');
    saveFile(`math-heroes-backup-${localDate()}.txt`, createBackup({ heroId: currentHeroId, heroes, answers }));
  };

  const chooseFile = async (event) => {
    const input = event.target;
    const [file] = input.files;
    if (!file) return;
    const backup = readBackup(await file.text(), CHARACTERS.map(({ id }) => id));
    input.value = ''; // so the same file can be chosen again
    setPending(backup);
    setMessage(backup ? '' : "That isn't a Math Heroes backup file. Nothing was changed.");
  };

  const restore = () => {
    onRestore(pending);
    setPending(null);
    setMessage('Progress restored!');
  };

  return (
    <section className="w-full bg-gray-800 rounded-2xl p-3 mt-3 border border-gray-700">
      <h2 className="font-bold text-green-400">Backup</h2>
      {pending ? (
        <div className="text-sm text-gray-200">
          <p>
            <b>Backup from {new Date(pending.savedAt).toLocaleDateString()}:</b> {starList(pending.heroes)}
          </p>
          <p className="my-1">
            <b>On this device now:</b> {starList(heroes)}
          </p>
          <p className="mb-2 text-yellow-300">Restoring replaces everything on this device, for all heroes.</p>
          <div className="flex gap-2">
            <Button color="bg-gray-600" onClick={() => setPending(null)}>Cancel</Button>
            <Button color="bg-red-700" onClick={restore}>Replace</Button>
          </div>
        </div>
      ) : (
        <>
          <p className="text-sm text-gray-300 mb-2">
            Save all heroes' stars and answers to a file, to keep safe or move to another device.
          </p>
          <div className="flex gap-2">
            <Button color="bg-blue-600" onClick={save}>💾 Back up</Button>
            <label className="flex-1 min-h-11 px-3 rounded-full font-bold text-white bg-gray-600 flex items-center justify-center cursor-pointer focus-within:ring-2">
              📂 Restore
              <input type="file" accept=".txt,text/plain" onChange={chooseFile} className="sr-only" />
            </label>
          </div>
        </>
      )}
      <p role="status" className="text-sm text-yellow-300 mt-2 empty:hidden">{message}</p>
    </section>
  );
}
