// Sound effects made with the Web Audio API, so there are no audio files to load.

let audioContext = null;

/** Play notes one after another. Fails silently where audio isn't supported. */
function play(notes, { volume, length, gap = 0, attack = 0, slideTo }) {
  try {
    audioContext ??= new (window.AudioContext || window.webkitAudioContext)();
    // iOS suspends audio when the app goes to the background
    if (audioContext.state !== 'running') audioContext.resume();

    notes.forEach((frequency, i) => {
      const start = audioContext.currentTime + i * gap;
      const osc = audioContext.createOscillator();
      const gain = audioContext.createGain();
      osc.connect(gain);
      gain.connect(audioContext.destination);

      osc.frequency.setValueAtTime(frequency, start);
      if (slideTo) osc.frequency.linearRampToValueAtTime(slideTo, start + length);
      gain.gain.setValueAtTime(attack ? 0 : volume, start);
      if (attack) gain.gain.linearRampToValueAtTime(volume, start + attack);
      gain.gain.linearRampToValueAtTime(0, start + length);

      osc.start(start);
      osc.stop(start + length);
    });
  } catch {
    // Audio not supported
  }
}

export const playCorrectSound = () =>
  play([523.25, 659.25], { volume: 0.3, length: 0.3, gap: 0.1, attack: 0.05 });

export const playWrongSound = () => play([330], { volume: 0.2, length: 0.3, slideTo: 220 });

export const playStarSound = () =>
  play([523.25, 659.25, 783.99, 1046.5], { volume: 0.25, length: 0.4, gap: 0.08, attack: 0.03 });

export const playTapSound = () => play([800], { volume: 0.1, length: 0.05 });
