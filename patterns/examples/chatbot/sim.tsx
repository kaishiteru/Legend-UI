// A stand-in for a model's stream, so the chatbot patterns can be shown without a model.
// In a real app, replace `useStream` with your stream; the components and the rules stay the same.
import { useEffect, useMemo, useState } from 'react';
import { Button } from '@legend-ui/react';

const ALL = Number.MAX_SAFE_INTEGER;
const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export interface StreamOptions {
  /** Start writing from the first word at once. Otherwise the text starts fully written. */
  play: boolean;
  /** When not playing, start stopped after this many words, as if someone pressed Stop. */
  from?: number;
  /** Milliseconds between words. */
  interval?: number;
}

/** Reveals `full` a word at a time, the way an answer arrives. People who ask for less motion get it whole. */
export function useStream(full: string, { play, from, interval = 45 }: StreamOptions) {
  const words = useMemo(() => full.split(/(?<=\s)/), [full]);
  const [running, setRunning] = useState(() => play && !reducedMotion());
  const [count, setCount] = useState(() => (play && !reducedMotion() ? 0 : from ?? ALL));
  const done = count >= words.length;

  useEffect(() => {
    if (!running) return;
    if (done) {
      setRunning(false);
      return;
    }
    const timer = setTimeout(() => setCount((now) => now + 1), interval);
    return () => clearTimeout(timer);
  }, [running, done, count, interval]);

  return {
    /** The words written so far. */
    text: words.slice(0, count).join(''),
    /** Every word is written. */
    done,
    /** Words are still arriving. */
    running: running && !done,
    /** Writes from the first word again. */
    start() {
      setCount(reducedMotion() ? ALL : 0);
      setRunning(!reducedMotion());
    },
    /** Stops where it is and keeps what is written. */
    stop() {
      setRunning(false);
    },
    /** Carries on from where it stopped. */
    resume() {
      if (reducedMotion()) setCount(ALL);
      else setRunning(true);
    },
  };
}

/** The one control every simulation shares: play it again from the start. */
export function Replay({ onReplay }: { onReplay: () => void }) {
  return (
    <div>
      <Button size="sm" kind="quiet" onClick={onReplay}>
        Replay simulation
      </Button>
    </div>
  );
}
