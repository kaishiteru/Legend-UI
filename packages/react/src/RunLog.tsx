import { Check, Circle, CircleNotch, HandPalm, Minus, X } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { cx } from './cx';

export type RunStepState = 'done' | 'now' | 'next' | 'approval' | 'failed' | 'skipped';

export interface RunStep {
  /** Stays the same for the life of the step. */
  id: string;
  /** What the step does, as a short sentence: "Find who created vol-0a31f2". */
  label: string;
  /** Where the step stands. */
  state: RunStepState;
  /** Replaces the state's usual word: "Will ask you" in place of "Needs approval". */
  stateLabel?: string;
  /** The tool the step uses: "CloudTrail". */
  tool?: string;
  /** What the tool was asked. */
  input?: string;
  /** What came back. Shown once the step is done or has failed. */
  output?: string;
  /** Buttons for this step, such as Approve. */
  action?: ReactNode;
}

const WORDS: Record<RunStepState, string> = {
  done: 'Done',
  now: 'Now',
  next: 'Next',
  approval: 'Needs approval',
  failed: 'Failed',
  skipped: 'Skipped',
};

const MARKS: Record<RunStepState, typeof Check> = {
  done: Check,
  now: CircleNotch,
  next: Circle,
  approval: HandPalm,
  failed: X,
  skipped: Minus,
};

/**
 * @purpose The steps of an agent's run, in order, each with its state written out and what its tool was asked and gave back.
 * @category AI
 * @use Showing what an agent did, is doing and will do: tool calls in an answer, a task waiting for approval, a plan before it runs.
 * @use `tool`, `input` and `output` on a step to show a tool call, so the answer built on it can be checked.
 * @use `action` on a step that needs a person: an Approve Button beside the step it approves.
 * @avoid Progress through a form or a wizard. Use Steps.
 * @avoid A feed of things that happened elsewhere. Use a NotificationList.
 * @a11y An ordered list named by `label`. Every step's state is a written word, never only an icon or a colour.
 * @a11y The step in progress is marked `aria-current="step"`.
 * @a11y Yellow marks only a step waiting for a person, and red only a failed one; everything else is neutral.
 * @example
 * <RunLog
 *   label="Claim vol-0a31f2"
 *   steps={[
 *     { id: 'find', label: 'Find who created it', state: 'done', tool: 'CloudTrail', input: 'resource = vol-0a31f2', output: 'd.okafor, 3 March' },
 *     { id: 'send', label: 'Send the note to Dana Okafor', state: 'approval', action: <Button size="sm">Approve</Button> },
 *   ]}
 * />
 * @mistake
 * // A spinner and "Working…": nobody can tell what the agent is doing or what it has already changed.
 * <p>Working…</p>
 */
export interface RunLogProps {
  /** Names the run for screen readers. */
  label: string;
  /** The steps, first to last. */
  steps: ReadonlyArray<RunStep>;
  className?: string;
}

export function RunLog({ label, steps, className }: RunLogProps) {
  return (
    <ol aria-label={label} className={cx('lgd-run-log', className)}>
      {steps.map((step) => {
        const Mark = MARKS[step.state];
        const settled = step.state === 'done' || step.state === 'failed';
        return (
          <li key={step.id} className={cx('lgd-run-log__step', `lgd-run-log__step--${step.state}`)} aria-current={step.state === 'now' ? 'step' : undefined}>
            <span className="lgd-run-log__mark" aria-hidden="true">
              <Mark weight="bold" />
            </span>
            <div className="lgd-run-log__body">
              <div className="lgd-run-log__head">
                <span className="lgd-run-log__label">{step.label}</span>
                <span className="lgd-run-log__state">{step.stateLabel ?? WORDS[step.state]}</span>
              </div>
              {step.tool || step.input ? (
                <p className="lgd-run-log__call">
                  {step.tool ? <span className="lgd-run-log__tool">{step.tool}</span> : null}
                  {step.input ? <code>{step.input}</code> : null}
                </p>
              ) : null}
              {step.output && settled ? (
                <p className="lgd-run-log__output">
                  <span className="lgd-visually-hidden">Result: </span>
                  {step.output}
                </p>
              ) : null}
              {step.action ? <div className="lgd-run-log__action">{step.action}</div> : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
