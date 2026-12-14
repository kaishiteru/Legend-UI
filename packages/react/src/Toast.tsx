import { X } from '@phosphor-icons/react';
import { useEffect, useState, type ReactNode } from 'react';
import { Button } from './Button';
import { cx } from './cx';

/**
 * @purpose Says what just happened and offers Undo.
 * @category Overlays
 * @use After an action that can be reversed: archive, assign, snooze, dismiss.
 * @use With `persist` when Undo here is the only way back.
 * @avoid Actions that can't be undone. Ask first with a ConfirmSheet.
 * @avoid Errors and anything the person must read. Use a Note in the page.
 * @avoid More than one at a time. A new toast replaces the old one.
 * @a11y A polite live region: announced without moving focus.
 * @a11y Stays 10 seconds, and the timer pauses while it is hovered or focused. With `persist` it stays until dismissed.
 * @a11y Sits under any open Sheet, so it never covers one.
 * @use `placement` to keep it clear of what the person is working on: a corner away from a busy panel, or the top when the bottom holds a SelectionBar.
 * @a11y On a phone every toast runs the full width; `placement` then sets only whether it sits at the top, the middle or the bottom.
 * @example
 * <Toast open={archived} onUndo={restore} onDismiss={() => setArchived(false)}>
 *   vol-0a31f2 archived
 * </Toast>
 * @mistake
 * // Undo is the only way back, but the toast disappears on its own.
 * <Toast open onUndo={restoreOwner} onDismiss={close}>Owner removed</Toast>
 */
export interface ToastProps {
  /** Whether the toast is showing. */
  open: boolean;
  /** What happened, in a few words. */
  children: ReactNode;
  /** Called when the toast is dismissed or times out. Set `open` to false here. */
  onDismiss: () => void;
  /** Reverses the action. Shows the Undo button. */
  onUndo?: () => void;
  /**
   * Keeps the toast until it is dismissed. Set it when Undo here is the only way back.
   * @default false
   */
  persist?: boolean;
  /**
   * Milliseconds before it leaves on its own.
   * @default 10000
   */
  duration?: number;
  /**
   * Where on the screen it appears: an edge or a corner.
   * @default "bottom"
   */
  placement?: 'top' | 'top-right' | 'right' | 'bottom-right' | 'bottom' | 'bottom-left' | 'left' | 'top-left';
  /**
   * Label of the undo button.
   * @default "Undo"
   */
  undoLabel?: string;
  /**
   * Accessible name of the dismiss button.
   * @default "Dismiss"
   */
  dismissLabel?: string;
  className?: string;
}

export function Toast({
  open,
  children,
  onDismiss,
  onUndo,
  persist = false,
  duration = 10000,
  undoLabel = 'Undo',
  dismissLabel = 'Dismiss',
  placement = 'bottom',
  className,
}: ToastProps) {
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!open || persist || paused) return;
    const timer = setTimeout(onDismiss, duration);
    return () => clearTimeout(timer);
  }, [open, persist, paused, duration, onDismiss]);

  return (
    <div className={`lgd-toast-region lgd-toast-region--${placement}`} role="status" aria-live="polite">
      {open ? (
        <div
          className={cx('lgd-toast', className)}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          <p className="lgd-toast__message">{children}</p>
          <div className="lgd-toast__actions">
            {onUndo ? (
              <Button
                kind="quiet"
                onClick={() => {
                  onUndo();
                  onDismiss();
                }}
              >
                {undoLabel}
              </Button>
            ) : null}
            <Button kind="quiet" className="lgd-toast__dismiss" aria-label={dismissLabel} onClick={onDismiss}>
              <X aria-hidden="true" />
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
