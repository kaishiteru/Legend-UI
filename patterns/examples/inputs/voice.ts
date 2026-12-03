// A stand-in for speech recognition, so the voice patterns can be shown without a microphone.
// In a real app, replace `useDictation` with the browser's speech recognition or your own service.
import { useEffect, useState } from 'react';

// How loud the pretend voice is, word by word. Fixed, so the meter moves the same way every time.
const LEVELS = [35, 62, 48, 80, 55, 71, 40, 66, 52, 77];

/** Hears a scripted sentence a word at a time while `listening`, and reports a level for the meter. */
export function useDictation(script: string, interval = 280) {
  const words = script.split(' ');
  const [heard, setHeard] = useState(0);
  const [listening, setListening] = useState(false);
  const done = heard >= words.length;

  useEffect(() => {
    if (!listening) return;
    if (done) {
      setListening(false);
      return;
    }
    const timer = setTimeout(() => setHeard((now) => now + 1), interval);
    return () => clearTimeout(timer);
  }, [listening, done, heard, interval]);

  return {
    /** The words heard so far. */
    text: words.slice(0, heard).join(' '),
    listening: listening && !done,
    /** Everything in the script has been heard. */
    done,
    /** From 0 to 100. Zero when not listening. */
    level: listening && !done ? LEVELS[heard % LEVELS.length] : 0,
    start() {
      setHeard(0);
      setListening(true);
    },
    stop() {
      setListening(false);
    },
    reset() {
      setHeard(0);
      setListening(false);
    },
  };
}
