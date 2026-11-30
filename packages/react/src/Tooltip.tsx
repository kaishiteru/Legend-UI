import { cloneElement, useEffect, useId, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { cx } from './cx';

/**
 * @purpose A short explanation that opens beside a control on tap, hover and focus.
 * @category Overlays
 * @use Explaining a term or a value in a sentence: what "Medium confidence" means.
 * @use Naming an icon-only button.
 * @avoid Anything the person needs in order to act. Put that in the page.
 * @avoid Links, buttons or long text inside it.
 * @avoid A trigger that is not focusable. Wrap a Button or a link.
 * @a11y The trigger is described by the tooltip text, whether or not the tooltip is open.
 * @a11y Opens on hover, focus and tap. Closes on Escape, on blur and on a tap outside.
 * @a11y Stays open while the pointer is over the tooltip itself.
 * @example
 * <Tooltip content="Two of three clues point to the same person.">
 *   <Button kind="quiet">Medium confidence</Button>
 * </Tooltip>
 * @mistake
 * // A plain span can't be focused or tapped, so keyboard and touch users never see the tooltip.
 * <Tooltip content="Two of three clues agree."><span>Medium</span></Tooltip>
 */
export interface TooltipProps {
  /** The explanation. Plain text, a sentence at most. */
  content: ReactNode;
  /** One focusable element: a Button or a link. */
  children: ReactElement<{ 'aria-describedby'?: string }>;
  /**
   * Which side of the trigger it opens on.
   * @default "top"
   */
  placement?: 'top' | 'bottom';
  /**
   * Which edge of the trigger it lines up with. Use `end` near the right edge of the screen.
   * @default "start"
   */
  align?: 'start' | 'end';
  className?: string;
}

export function Tooltip({ content, children, placement = 'top', align = 'start', className }: TooltipProps) {
  const [open, setOpen] = useState(false);
  const wrapper = useRef<HTMLSpanElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!wrapper.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <span
      ref={wrapper}
      className={cx('lgd-tooltip', className)}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onClick={() => setOpen(true)}
    >
      {cloneElement(children, { 'aria-describedby': id })}
      <span
        role="tooltip"
        id={id}
        hidden={!open}
        className={cx('lgd-tooltip__bubble', `lgd-tooltip__bubble--${placement}`, `lgd-tooltip__bubble--${align}`)}
      >
        {content}
      </span>
    </span>
  );
}
