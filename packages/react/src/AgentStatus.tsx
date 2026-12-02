import { Circle, CircleNotch, HandPalm, Pause, X } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { cx } from './cx';

export type AgentState = 'working' | 'waiting' | 'paused' | 'idle' | 'failed';

const WORDS: Record<AgentState, string> = {
  working: 'Working',
  waiting: 'Needs you',
  paused: 'Paused',
  idle: 'Idle',
  failed: 'Failed',
};

const MARKS: Record<AgentState, typeof Circle> = {
  working: CircleNotch,
  waiting: HandPalm,
  paused: Pause,
  idle: Circle,
  failed: X,
};

/**
 * @purpose Says what an agent is doing right now: its name, its state in a word, one line of detail and one way to step in.
 * @category AI
 * @use A bar that stays in view for as long as an agent runs unattended, with Stop as its `action`.
 * @use `size="sm"` beside a header or in a side column, so the agent's state can be seen from any screen. Keep it out of anything that folds away on a phone.
 * @avoid The steps of a run. Use RunLog, and put an AgentStatus above it.
 * @avoid Decoration. If no agent can act on this screen, show nothing.
 * @a11y A group named by the agent. The state is a written word and is announced when it changes; the detail is not, so a running count does not interrupt.
 * @a11y Yellow marks only "Needs you" and red only "Failed". Working is neutral: orange is kept for things you can press.
 * @a11y In the small size the detail is still read by screen readers.
 * @example
 * <AgentStatus label="Ops agent" state="working" action={<Button size="sm" onClick={stop}>Stop</Button>}>
 *   Asking the owners of unowned resources. 12 of 42 done. It will not ask before each one.
 * </AgentStatus>
 * @mistake
 * // A pulsing dot with no words: nobody can tell whether it is working, waiting or stuck.
 * <span className="dot dot--pulse" />
 */
export interface AgentStatusProps {
  /** Names the agent: "Ops agent". */
  label: string;
  /** What it is doing. */
  state: AgentState;
  /** Replaces the state's usual word: "Working without asking" in place of "Working". */
  stateLabel?: string;
  /** One line of detail: the task, how far it is, and what it will and won't do unasked. */
  children?: ReactNode;
  /** One small Button to step in: Stop, Resume or Review. */
  action?: ReactNode;
  /**
   * `sm` is a chip for a header or a side column.
   * @default "md"
   */
  size?: 'md' | 'sm';
  className?: string;
}

export function AgentStatus({ label, state, stateLabel, children, action, size = 'md', className }: AgentStatusProps) {
  const Mark = MARKS[state];
  return (
    <div role="group" aria-label={label} className={cx('lgd-agent-status', `lgd-agent-status--${state}`, size === 'sm' && 'lgd-agent-status--sm', className)}>
      <span className="lgd-agent-status__mark" aria-hidden="true">
        <Mark weight="bold" />
      </span>
      <div className="lgd-agent-status__text">
        <p className="lgd-agent-status__head">
          <span className="lgd-agent-status__label">{label}</span>
          <span className="lgd-agent-status__state" aria-live="polite">
            {stateLabel ?? WORDS[state]}
          </span>
        </p>
        {children ? <p className={size === 'sm' ? 'lgd-visually-hidden' : 'lgd-agent-status__detail'}>{children}</p> : null}
      </div>
      {action ? <div className="lgd-agent-status__action">{action}</div> : null}
    </div>
  );
}
