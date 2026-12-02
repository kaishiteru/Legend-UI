// A stand-in for a real agent, so the agent patterns can be shown without one.
// In a real app, replace `useRun` with your agent's events; the components and the rules stay the same.
import { useEffect, useState } from 'react';
import type { RunStep } from '@legend-ui/react';

export { Replay } from '../chatbot/sim';

const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export interface ScriptStep {
  id: string;
  label: string;
  tool?: string;
  input?: string;
  output?: string;
}

export interface RunOptions {
  /** Start running from the first step at once. Otherwise the run rests where `at` says. */
  play: boolean;
  /** When not playing, how many steps are already done. Defaults to all of them. */
  at?: number;
  /** True for a step the agent must not start without a person's approval. */
  gate?: (step: ScriptStep, index: number) => boolean;
  /** Milliseconds a step takes. */
  interval?: number;
}

/**
 * Plays a scripted run one step at a time. It stops by itself in front of every gated step and waits for
 * `approve` or `skip`. People who ask for less motion get each stretch between gates at once.
 */
export function useRun(script: ReadonlyArray<ScriptStep>, { play, at, gate, interval = 900 }: RunOptions) {
  const [done, setDone] = useState(() => (play ? 0 : at ?? script.length));
  const [running, setRunning] = useState(play);
  const [approved, setApproved] = useState<string[]>([]);
  const [skipped, setSkipped] = useState<string[]>([]);

  const current = script[done];
  const finished = done >= script.length;
  const waiting = !finished && Boolean(gate?.(current, done)) && !approved.includes(current.id);

  useEffect(() => {
    if (!running || finished || waiting) return;
    const timer = setTimeout(() => setDone((now) => now + 1), reducedMotion() ? 0 : interval);
    return () => clearTimeout(timer);
  }, [running, finished, waiting, done, interval]);

  const steps: RunStep[] = script.map((step, index) => ({
    ...step,
    state: skipped.includes(step.id)
      ? 'skipped'
      : index < done
        ? 'done'
        : index > done
          ? 'next'
          : waiting
            ? 'approval'
            : running
              ? 'now'
              : 'next',
  }));

  return {
    steps,
    /** How many steps are behind it. */
    done,
    /** Every step is done or skipped. */
    finished,
    /** Stopped in front of a step that needs a person. */
    waiting,
    /** Steps are being worked through right now. */
    running: running && !finished && !waiting,
    /** The step it is on or waiting at. */
    current: finished ? undefined : current,
    /** Runs again from the first step, forgetting every approval. */
    start() {
      setDone(0);
      setApproved([]);
      setSkipped([]);
      setRunning(true);
    },
    pause() {
      setRunning(false);
    },
    resume() {
      setRunning(true);
    },
    /** Lets the step it is waiting at go ahead. */
    approve() {
      if (!current) return;
      setApproved((now) => [...now, current.id]);
      setRunning(true);
    },
    /** Passes over the step it is waiting at, and carries on. */
    skip() {
      if (!current) return;
      setSkipped((now) => [...now, current.id]);
      setDone((now) => now + 1);
      setRunning(true);
    },
  };
}

export interface FrameOptions {
  /** Start at the first frame and move on by itself. Otherwise rest at `at`. */
  play: boolean;
  /** When not playing, the frame to rest on. Defaults to the last one. */
  at?: number;
  /** Frames where it stops by itself and waits for a person. */
  stops?: ReadonlyArray<number>;
  /** Milliseconds a frame is shown. */
  interval?: number;
}

/**
 * Steps through a scripted sequence of moments, for runs that fail, retry or change course, which `useRun` can't
 * express. It stops by itself at the last frame and at every frame listed in `stops`.
 */
export function useFrames(count: number, { play, at, stops = [], interval = 1000 }: FrameOptions) {
  const [frame, setFrame] = useState(() => (play ? 0 : at ?? count - 1));
  const [running, setRunning] = useState(play);
  const held = frame >= count - 1 || stops.includes(frame);

  useEffect(() => {
    if (!running) return;
    if (held) {
      setRunning(false);
      return;
    }
    const timer = setTimeout(() => setFrame((now) => now + 1), reducedMotion() ? 0 : interval);
    return () => clearTimeout(timer);
  }, [running, held, frame, interval]);

  return {
    frame,
    /** Frames are still advancing. */
    running: running && !held,
    /** Goes to a frame and carries on from it. */
    go(to: number) {
      setFrame(to);
      setRunning(true);
    },
    /** Goes to a frame and stays there. */
    rest(to: number) {
      setFrame(to);
      setRunning(false);
    },
  };
}
