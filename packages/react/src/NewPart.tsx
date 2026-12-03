import type { HTMLAttributes, ReactNode } from 'react';

/**
 * @purpose Wraps a part you had to build because no Legend component does the job, and labels it so it can be found and reviewed.
 * @category Layout
 * @use Only after checking `decision-map.md`, including its "Not built" list, and finding no component for the job.
 * @use `base` when the part starts from a component that needed to change: name that component.
 * @use Give every class inside it the `x-` prefix, and build its styles from tokens like any other.
 * @avoid Restyling a component with `className` or `style`. Build the new look here, with `base`.
 * @avoid A job a component already does. Use the component, even if it is not exactly what you pictured.
 * @avoid Leaving `job` or `why` vague. "Custom UI" tells the reviewer nothing; say what a person does with it and what was missing.
 * @a11y Adds no role and no name of its own. The part inside still needs its own labels, focus states and 44px targets.
 * @a11y The label is in `data-new`, `data-job`, `data-why` and `data-base`, where tools can read it and people never see it.
 * @example
 * <NewPart name="signature-pad" job="Let the driver sign for a delivery with a finger" why="No component takes freehand drawing" className="x-signature">
 *   <canvas className="x-signature__canvas" aria-label="Signature" />
 * </NewPart>
 * @mistake
 * // A part built outside the kit with no label: nobody knows the kit is missing something.
 * <div className="signature-pad">...</div>
 */
export interface NewPartProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /** A short name for the part, in lower case with hyphens: "signature-pad". The same name wherever it is used. */
  name: string;
  /** What a person does with it, as one sentence. */
  job: string;
  /** Why no component fits: what is missing, or what had to change. */
  why: string;
  /** The component it started from, if any: "Field". */
  base?: string;
  /**
   * The element to render.
   * @default "div"
   */
  as?: 'div' | 'section' | 'span' | 'li' | 'figure';
  /** The part. */
  children?: ReactNode;
}

export function NewPart({ name, job, why, base, as: Tag = 'div', children, ...rest }: NewPartProps) {
  return (
    <Tag data-new={name} data-job={job} data-why={why} data-base={base} {...rest}>
      {children}
    </Tag>
  );
}
