import { act, fireEvent, render, screen } from '@testing-library/react';
import { StrictMode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Button, ConfirmSheet, Sheet, Toast, Tooltip } from '@legend-ui/react';

describe('Sheet', () => {
  it('opens as a modal dialog named by its title', () => {
    const { container, rerender } = render(
      <Sheet open={false} onClose={() => {}} title="vol-0a31f2">
        Details
      </Sheet>,
    );
    const dialog = container.querySelector('dialog')!;
    expect(dialog.hasAttribute('open')).toBe(false);
    expect(dialog.textContent).toBe('');
    rerender(
      <Sheet open onClose={() => {}} title="vol-0a31f2">
        Details
      </Sheet>,
    );
    expect(dialog.hasAttribute('open')).toBe(true);
    expect(screen.getByRole('dialog', { name: 'vol-0a31f2' })).toBeTruthy();
  });

  it('asks to close on Escape, on the close button and on the backdrop', () => {
    const onClose = vi.fn();
    const { container } = render(
      <Sheet open onClose={onClose} title="Details">
        Body
      </Sheet>,
    );
    const dialog = container.querySelector('dialog')!;
    fireEvent(dialog, new Event('cancel', { cancelable: true }));
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    fireEvent.click(dialog);
    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it('stays open when mounted open under StrictMode', async () => {
    const onClose = vi.fn();
    const { container } = render(
      <StrictMode>
        <Sheet open onClose={onClose} title="Details">
          Body
        </Sheet>
      </StrictMode>,
    );
    await act(async () => {});
    expect(container.querySelector('dialog')!.hasAttribute('open')).toBe(true);
    expect(onClose).not.toHaveBeenCalled();
  });

  it('does not close on a click inside', () => {
    const onClose = vi.fn();
    render(
      <Sheet open onClose={onClose} title="Details">
        <p>Body</p>
      </Sheet>,
    );
    fireEvent.click(screen.getByText('Body'));
    expect(onClose).not.toHaveBeenCalled();
  });
});

describe('ConfirmSheet', () => {
  it('asks a question, repeats the action and always offers Cancel', () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    render(
      <ConfirmSheet
        open
        title="Delete 2 resources?"
        confirmLabel="Delete 2 resources"
        onConfirm={onConfirm}
        onCancel={onCancel}
      >
        This can't be undone.
      </ConfirmSheet>,
    );
    const dialog = screen.getByRole('alertdialog', { name: 'Delete 2 resources?' });
    expect(document.getElementById(dialog.getAttribute('aria-describedby')!)?.textContent).toBe("This can't be undone.");
    const confirm = screen.getByRole('button', { name: 'Delete 2 resources' });
    expect(confirm.className).toContain('lgd-button--destructive');
    const cancel = screen.getAllByRole('button', { name: 'Cancel' }).find((b) => b.textContent === 'Cancel')!;
    expect(document.activeElement).toBe(cancel);
    fireEvent.click(confirm);
    fireEvent.click(cancel);
    expect(onConfirm).toHaveBeenCalledOnce();
    expect(onCancel).toHaveBeenCalledOnce();
  });
});

describe('Toast', () => {
  afterEach(() => vi.useRealTimers());

  it('leaves after 10 seconds when there is another way back', () => {
    vi.useFakeTimers();
    const onDismiss = vi.fn();
    render(
      <Toast open onDismiss={onDismiss}>
        Archived
      </Toast>,
    );
    act(() => void vi.advanceTimersByTime(9999));
    expect(onDismiss).not.toHaveBeenCalled();
    act(() => void vi.advanceTimersByTime(1));
    expect(onDismiss).toHaveBeenCalledOnce();
  });

  it('stays until dismissed when it persists', () => {
    vi.useFakeTimers();
    const onDismiss = vi.fn();
    render(
      <Toast open persist onDismiss={onDismiss}>
        Owner removed
      </Toast>,
    );
    act(() => void vi.advanceTimersByTime(60000));
    expect(onDismiss).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(onDismiss).toHaveBeenCalledOnce();
  });

  it('pauses the timer while hovered', () => {
    vi.useFakeTimers();
    const onDismiss = vi.fn();
    render(
      <Toast open onDismiss={onDismiss}>
        Archived
      </Toast>,
    );
    fireEvent.mouseEnter(screen.getByText('Archived').parentElement!);
    act(() => void vi.advanceTimersByTime(20000));
    expect(onDismiss).not.toHaveBeenCalled();
  });

  it('undoes, then dismisses', () => {
    const onUndo = vi.fn();
    const onDismiss = vi.fn();
    render(
      <Toast open onUndo={onUndo} onDismiss={onDismiss}>
        Archived
      </Toast>,
    );
    expect(screen.getByRole('status').textContent).toContain('Archived');
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(onUndo).toHaveBeenCalledOnce();
    expect(onDismiss).toHaveBeenCalledOnce();
  });
});

describe('Toast placement', () => {
  it('sits where it is placed, on an edge or in a corner', () => {
    render(
      <Toast open placement="top-right" onDismiss={() => {}}>
        Archived
      </Toast>,
    );
    expect(screen.getByRole('status').classList.contains('lgd-toast-region--top-right')).toBe(true);
  });
});

describe('Tooltip', () => {
  function example() {
    return render(
      <Tooltip content="Two of three clues agree.">
        <Button kind="quiet">Medium confidence</Button>
      </Tooltip>,
    );
  }

  it('opens on the side it is placed, lined up with the edge it is aligned to', () => {
    render(
      <Tooltip content="Archive" placement="right" align="end">
        <Button kind="quiet">Archive</Button>
      </Tooltip>,
    );
    const tooltip = screen.getByRole('tooltip', { hidden: true });
    expect(tooltip.classList.contains('lgd-tooltip__bubble--right')).toBe(true);
    expect(tooltip.classList.contains('lgd-tooltip__bubble--end')).toBe(true);
  });

  it('describes its trigger even while closed', () => {
    example();
    const trigger = screen.getByRole('button', { name: 'Medium confidence' });
    const tooltip = document.getElementById(trigger.getAttribute('aria-describedby')!)!;
    expect(tooltip.textContent).toBe('Two of three clues agree.');
    expect(tooltip.hidden).toBe(true);
  });

  it('opens on focus, hover and tap, and closes on Escape and blur', () => {
    example();
    const trigger = screen.getByRole('button', { name: 'Medium confidence' });
    const tooltip = document.getElementById(trigger.getAttribute('aria-describedby')!)!;

    fireEvent.focus(trigger);
    expect(tooltip.hidden).toBe(false);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(tooltip.hidden).toBe(true);

    fireEvent.mouseEnter(trigger.parentElement!);
    expect(tooltip.hidden).toBe(false);
    fireEvent.mouseLeave(trigger.parentElement!);
    expect(tooltip.hidden).toBe(true);

    fireEvent.click(trigger);
    expect(tooltip.hidden).toBe(false);
    fireEvent.blur(trigger);
    expect(tooltip.hidden).toBe(true);
  });
});
