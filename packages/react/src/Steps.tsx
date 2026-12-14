import { Check } from '@phosphor-icons/react';
import { cx } from './cx';

const HIDDEN_STATE = { done: 'Done: ', current: '', todo: 'To do: ' } as const;

/**
 * @purpose Shows where the person is in a flow with a fixed number of steps.
 * @category Navigation
 * @use Flows of three to six steps that happen in order: set up, claim, review.
 * @use Above the content of the current step, so people know how far they have to go.
 * @avoid Steps that can be done in any order. Use Tabs or a checklist.
 * @avoid As navigation. Steps are not links; move between them with the flow's own buttons.
 * @avoid Green for finished steps. A step done is not a goal reached; save green for the end of the flow.
 * @a11y An ordered list named by its label. The current step has `aria-current="step"`; the others are announced as done or to do.
 * @a11y State shows by shape as well as colour: a tick for done, a heavy ring for current, a thin ring for to do.
 * @a11y A column on phones and a row from tablet width up. With `orientation="vertical"` it stays a column at every width.
 * @use `orientation="vertical"` beside the content in a side panel, or when the steps carry a line of detail each.
 * @example
 * <Steps
 *   label="Claim a resource"
 *   current={1}
 *   steps={[{ label: 'Find' }, { label: 'Suggest' }, { label: 'Confirm' }, { label: 'Record' }]}
 * />
 * @mistake
 * // Steps used as tabs: clicking a step skips the work in between.
 * <Steps label="Setup" current={step} steps={steps} onClick={jumpTo} />
 */
export interface StepsProps {
  /** Names the flow: "Claim a resource". */
  label: string;
  /** The steps in order. A short label each, and an optional line of detail. */
  steps: ReadonlyArray<{ label: string; description?: string }>;
  /** The index of the current step, from 0. Steps before it are done. Use `steps.length` when all are done. */
  current: number;
  /**
   * `horizontal` is a row from tablet width up and a column on phones; `vertical` is a column at every width.
   * @default "horizontal"
   */
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}

export function Steps({ label, steps, current, orientation = 'horizontal', className }: StepsProps) {
  return (
    <ol role="list" aria-label={label} className={cx('lgd-steps', `lgd-steps--${orientation}`, className)}>
      {steps.map((step, index) => {
        const state = index < current ? 'done' : index === current ? 'current' : 'todo';
        return (
          <li
            key={`${step.label}-${index}`}
            aria-current={state === 'current' ? 'step' : undefined}
            className={cx('lgd-step', `lgd-step--${state}`)}
          >
            <div className="lgd-step__track" aria-hidden="true">
              <span className="lgd-step__marker">{state === 'done' ? <Check weight="bold" /> : index + 1}</span>
              {index < steps.length - 1 ? <span className="lgd-step__line" /> : null}
            </div>
            <div className="lgd-step__text">
              <span className="lgd-step__label">
                {HIDDEN_STATE[state] ? <span className="lgd-visually-hidden">{HIDDEN_STATE[state]}</span> : null}
                {step.label}
              </span>
              {step.description ? <span className="lgd-step__description">{step.description}</span> : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
