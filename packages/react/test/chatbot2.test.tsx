import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Pager } from '@legend-ui/react';
import { MemoryScope } from '../../../patterns/examples/chatbot/MemoryScope';
import { RegenerationCarousel } from '../../../patterns/examples/chatbot/RegenerationCarousel';
import { RepairContract } from '../../../patterns/examples/chatbot/RepairContract';
import { ThreadBranching } from '../../../patterns/examples/chatbot/ThreadBranching';

describe('Pager', () => {
  it('is a named group that reads its position and steps both ways', () => {
    const onChange = vi.fn();
    render(<Pager label="Answer" page={2} count={3} onChange={onChange} />);
    const group = screen.getByRole('group', { name: 'Answer' });
    expect(within(group).getByText('Answer 2 of 3')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Previous answer' }));
    fireEvent.click(screen.getByRole('button', { name: 'Next answer' }));
    expect(onChange.mock.calls).toEqual([[1], [3]]);
  });

  it('keeps the end buttons focusable but refuses the step', () => {
    const onChange = vi.fn();
    render(<Pager label="Branch" page={1} count={1} onChange={onChange} />);
    const previous = screen.getByRole('button', { name: 'Previous branch' }) as HTMLButtonElement;
    expect(previous.disabled).toBe(false);
    expect(previous.getAttribute('aria-disabled')).toBe('true');
    fireEvent.click(previous);
    fireEvent.click(screen.getByRole('button', { name: 'Next branch' }));
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe('chatbot simulations, steering', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());
  const articles = () => screen.getAllByRole('article');
  // Each word schedules the next after React renders, so time moves on one word at a time.
  const finish = () => {
    for (let step = 0; step < 400; step += 1) act(() => void vi.advanceTimersByTime(15));
  };

  it('Regeneration carousel: a new answer is added, and the old ones stay reachable', () => {
    render(<RegenerationCarousel />);
    expect(screen.getByText('Answer 2 of 2')).toBeTruthy();
    const second = articles()[1].querySelector('p')!.textContent;
    fireEvent.click(screen.getByRole('button', { name: 'Regenerate' }));
    finish();
    expect(screen.getByText('Answer 3 of 3')).toBeTruthy();
    expect((screen.getByRole('button', { name: 'Regenerate' }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Previous answer' }));
    expect(articles()[1].querySelector('p')!.textContent).toBe(second);
  });

  it('Thread branching: an edited message becomes a new branch and the first is kept', () => {
    render(<ThreadBranching play />);
    finish();
    expect(screen.queryByRole('group', { name: 'Branch' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
    const send = screen.getByRole('button', { name: 'Send as a new branch' }) as HTMLButtonElement;
    expect(send.disabled).toBe(true);
    fireEvent.change(screen.getByRole('textbox', { name: 'Edit your message' }), { target: { value: 'Who owns db-replica-7?' } });
    fireEvent.click(send);
    finish();
    expect(screen.getByText('Branch 2 of 2')).toBeTruthy();
    expect(articles()[1].textContent).toContain('Lee Tanaka');
    fireEvent.click(screen.getByRole('button', { name: 'Previous branch' }));
    expect(articles()[0].textContent).toContain('Who owns vol-0a31f2?');
    expect(articles()[1].textContent).toContain('Dana Okafor');
  });

  it('Repair contract: the retry is marked Repaired and shows the changes it was given', () => {
    render(<RepairContract />);
    expect(articles()[1].textContent).toContain('Hi Lee');
    fireEvent.click(screen.getByRole('button', { name: 'Retry with these changes' }));
    finish();
    const repaired = articles()[1];
    expect(within(repaired).getByText('Repaired')).toBeTruthy();
    expect(repaired.textContent).toContain('Hi Dana');
    expect(repaired.textContent).toContain('Changed: Owner is Dana Okafor, not Lee Tanaka; Post in #payments, do not email.');
  });

  it('Memory scope: nothing is saved until the person presses Save, and the narrowest scope is the default', () => {
    render(<MemoryScope />);
    expect((screen.getByRole('radio', { name: 'This chat' }) as HTMLInputElement).checked).toBe(true);
    expect(screen.queryByText('Saved to memory')).toBeNull();
    fireEvent.click(screen.getByRole('radio', { name: 'This project' }));
    fireEvent.click(screen.getByRole('button', { name: 'Save to memory' }));
    expect(screen.getByText('Saved to memory')).toBeTruthy();
    expect(screen.getByRole('status').textContent).toContain('Kept for the Terra One project.');
    fireEvent.click(screen.getByRole('button', { name: 'Forget' }));
    expect(screen.getByRole('status').textContent).toContain('Not saved.');
  });
});
