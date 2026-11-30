import { CheckCircle, Warning, WarningOctagon } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { Button } from './Button';
import { Sheet } from './Sheet';

const ICONS = { success: CheckCircle, caution: Warning, critical: WarningOctagon } as const;
const WORDS = { success: 'Done.', caution: 'Needs a look.', critical: 'Failed.' } as const;

/**
 * @purpose Tells the person how something big turned out, and waits until they have read it.
 * @category Overlays
 * @use The end of a long or important flow: a review finished, an import failed, a migration needs a look.
 * @use `success` only when a real goal was reached. Green means a goal, not "nothing went wrong".
 * @use Pass a primary `action` for the obvious next step, such as "Try again" or "Open the report".
 * @avoid Small, reversible actions. Use a Toast with Undo.
 * @avoid Asking before an action. That is a ConfirmSheet.
 * @avoid Problems the person can fix on the page. Use a Note there instead of interrupting.
 * @a11y A centred modal on desktop and a bottom sheet on phones, named by its title. `critical` and `caution` are alert dialogs.
 * @a11y The tone is announced in words and shown by icon shape as well as colour.
 * @a11y Focus starts on the close button, and Escape closes it.
 * @example
 * <StatusSheet open={done} onClose={() => setDone(false)} tone="success" title="All 42 resources have an owner">
 *   The review is complete. Each owner was told by email.
 * </StatusSheet>
 * @mistake
 * // Green for something that is only "not broken": save success for a goal reached.
 * <StatusSheet open tone="success" title="Settings saved" onClose={close} />
 */
export interface StatusSheetProps {
  /** Whether the sheet is showing. */
  open: boolean;
  /** Called when the person closes it. Set `open` to false here. */
  onClose: () => void;
  /** How it turned out. */
  tone: 'success' | 'caution' | 'critical';
  /** The outcome, in plain words: "Import failed for 3 accounts". */
  title: string;
  /** What happened and what to do next. */
  children?: ReactNode;
  /** A primary Button for the next step. The close button then becomes secondary. */
  action?: ReactNode;
  /**
   * Label of the close button.
   * @default "Done"
   */
  closeLabel?: string;
}

export function StatusSheet({ open, onClose, tone, title, children, action, closeLabel = 'Done' }: StatusSheetProps) {
  const Icon = ICONS[tone];
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={title}
      role={tone === 'success' ? 'dialog' : 'alertdialog'}
      placement="center"
      footer={
        <>
          {action}
          <Button kind={action ? 'secondary' : 'primary'} data-autofocus="" onClick={onClose}>
            {closeLabel}
          </Button>
        </>
      }
    >
      <div className={`lgd-status lgd-status--${tone}`}>
        <Icon aria-hidden="true" weight="fill" className="lgd-status__icon" />
        <div className="lgd-status__body">
          <span className="lgd-visually-hidden">{WORDS[tone]} </span>
          {children}
        </div>
      </div>
    </Sheet>
  );
}
