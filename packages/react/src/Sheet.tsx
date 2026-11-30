import { X } from '@phosphor-icons/react';
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { Button } from './Button';
import { cx } from './cx';

/**
 * @purpose A panel for one focused task: a bottom sheet on phones, a side panel or centred modal on desktop.
 * @category Overlays
 * @use Detail or a short task that should keep the page behind it in view.
 * @use Put the task's actions in `footer`, with at most one `primary`.
 * @use `placement="center"` for a short, self-contained task that does not need the page beside it.
 * @avoid Confirming an action. Use ConfirmSheet.
 * @avoid A sheet opened from a sheet. Finish one task, then start the next.
 * @avoid Long multi-step flows. Give them a page.
 * @a11y A modal dialog named by its title. Focus is trapped inside and returns to the opener on close.
 * @a11y Closes on Escape, on the close button and on a tap outside.
 * @a11y Focus starts on the first control, or on the element marked `data-autofocus`.
 * @example
 * <Sheet open={open} onClose={() => setOpen(false)} title="vol-0a31f2" footer={<Button kind="primary">Confirm owner</Button>}>
 *   <LeadList>...</LeadList>
 * </Sheet>
 * @mistake
 * // No way to close it from the app's side: `onClose` must set `open` to false.
 * <Sheet open title="Details" onClose={() => {}}>...</Sheet>
 */
export interface SheetProps {
  /** Whether the sheet is showing. */
  open: boolean;
  /** Called when the person asks to close it. Set `open` to false here. */
  onClose: () => void;
  /** Names the sheet. Shown as its heading. */
  title: ReactNode;
  /** Buttons for the task, shown under the content. */
  footer?: ReactNode;
  /**
   * `alertdialog` is for sheets that interrupt to ask a question, as ConfirmSheet does.
   * @default "dialog"
   */
  role?: 'dialog' | 'alertdialog';
  /**
   * Where it sits on desktop. On phones it is always a bottom sheet.
   * @default "side"
   */
  placement?: 'side' | 'center';
  /**
   * Accessible name of the close button.
   * @default "Close"
   */
  closeLabel?: string;
  children?: ReactNode;
  className?: string;
}

export function Sheet({
  open,
  onClose,
  title,
  footer,
  role = 'dialog',
  placement = 'side',
  closeLabel = 'Close',
  children,
  className,
}: SheetProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const bodyId = useId();

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) {
      element.showModal();
      element.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    } else if (!open && element.open) {
      element.close();
    }
  }, [open]);

  // Leave the top layer if the sheet is unmounted while open.
  useEffect(() => {
    const element = dialog.current;
    return () => {
      if (element?.open) element.close();
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      role={role}
      aria-labelledby={titleId}
      aria-describedby={role === 'alertdialog' && children ? bodyId : undefined}
      className={cx('lgd-sheet', placement === 'center' && 'lgd-sheet--center', className)}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={(event) => {
        // Only when the browser closed it by itself. The event arrives late, so check it is still closed.
        if (open && !event.currentTarget.open) onClose();
      }}
      onClick={(event) => {
        // A click on the dialog element itself is a click on the backdrop.
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {open ? (
        <div className="lgd-sheet__inner">
          <div className="lgd-sheet__head">
            <h2 id={titleId} className="lgd-sheet__title">
              {title}
            </h2>
            <Button kind="quiet" className="lgd-sheet__close" aria-label={closeLabel} onClick={onClose}>
              <X aria-hidden="true" />
            </Button>
          </div>
          {children ? (
            <div id={bodyId} className="lgd-sheet__body">
              {children}
            </div>
          ) : null}
          {footer ? <div className="lgd-sheet__footer">{footer}</div> : null}
        </div>
      ) : null}
    </dialog>
  );
}
