import type { ReactNode } from 'react';
import { Button } from './Button';
import { Sheet } from './Sheet';

/**
 * @purpose Asks before an action that can't be taken back.
 * @category Overlays
 * @use Deleting, revoking, sending to other people: anything with no Undo.
 * @use Say in the body what will be lost and that it can't be undone.
 * @avoid Actions that can be reversed. Do them at once and show a Toast with Undo.
 * @avoid "Are you sure?" as the title. Ask about the action: "Delete 2 resources?"
 * @avoid "OK" or "Yes" as the confirm label. Repeat the action: "Delete 2 resources".
 * @a11y An `alertdialog` named by the question and described by the body.
 * @a11y Focus starts on Cancel, so Enter or Space never confirms by accident.
 * @a11y Cancel is always present; Escape and a tap outside also cancel.
 * @a11y A bottom sheet on phones and a centred modal on desktop.
 * @example
 * <ConfirmSheet
 *   open={asking}
 *   title="Delete 2 resources?"
 *   confirmLabel="Delete 2 resources"
 *   onConfirm={deleteSelected}
 *   onCancel={() => setAsking(false)}
 * >
 *   The volumes and their snapshots are removed for good. This can't be undone.
 * </ConfirmSheet>
 * @mistake
 * // A vague title and a vague button: the person can't tell what they are agreeing to.
 * <ConfirmSheet open title="Are you sure?" confirmLabel="OK" onConfirm={run} onCancel={close} />
 */
export interface ConfirmSheetProps {
  /** Whether the sheet is showing. */
  open: boolean;
  /** A question about the action: "Delete 2 resources?" */
  title: string;
  /** Repeats the action: "Delete 2 resources". */
  confirmLabel: string;
  /** Runs the action. Close the sheet here too. */
  onConfirm: () => void;
  /** Called on Cancel, Escape or a tap outside. Set `open` to false here. */
  onCancel: () => void;
  /**
   * Label of the cancel button.
   * @default "Cancel"
   */
  cancelLabel?: string;
  /**
   * `destructive` for removing or breaking something; `primary` for other one-way actions such as sending.
   * @default "destructive"
   */
  kind?: 'destructive' | 'primary';
  /** What will happen, in plain words, and that it can't be undone. */
  children?: ReactNode;
}

export function ConfirmSheet({
  open,
  title,
  confirmLabel,
  onConfirm,
  onCancel,
  cancelLabel = 'Cancel',
  kind = 'destructive',
  children,
}: ConfirmSheetProps) {
  return (
    <Sheet
      open={open}
      onClose={onCancel}
      title={title}
      role="alertdialog"
      placement="center"
      closeLabel={cancelLabel}
      footer={
        <>
          <Button kind={kind} onClick={onConfirm}>
            {confirmLabel}
          </Button>
          <Button data-autofocus="" onClick={onCancel}>
            {cancelLabel}
          </Button>
        </>
      }
    >
      {children}
    </Sheet>
  );
}
