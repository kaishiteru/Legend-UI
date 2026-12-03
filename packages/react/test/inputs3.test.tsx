import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AiContextMenu } from '../../../patterns/examples/inputs/AiContextMenu';
import { MagicEdit, rewrite } from '../../../patterns/examples/inputs/MagicEdit';
import { PersonaSelector } from '../../../patterns/examples/inputs/PersonaSelector';
import { ToneSliders, noteAt } from '../../../patterns/examples/inputs/ToneSliders';

describe('input simulations, shaping the text', () => {
  it('Magic edit: nothing changes until the person replaces, and only the selection changes', () => {
    expect(rewrite('can you tell us if its yours??', 'grammar')).toBe("Can you tell us if it's yours?");
    render(<MagicEdit play />);
    const box = screen.getByRole('textbox', { name: 'Note to the owner' }) as HTMLTextAreaElement;
    const original = box.value;
    expect(screen.getByText('Nothing is selected.')).toBeTruthy();
    expect((screen.getByRole('button', { name: 'Shorter' }) as HTMLButtonElement).disabled).toBe(true);
    // Select the last sentence and ask for its grammar to be fixed.
    const from = original.indexOf('can you');
    const to = original.indexOf(' thanks');
    box.setSelectionRange(from, to);
    fireEvent.select(box);
    expect(screen.getByText('7 words selected.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Fix grammar' }));
    expect(screen.getByText("Can you tell us if it's yours?")).toBeTruthy();
    expect(box.value).toBe(original);
    fireEvent.click(screen.getByRole('button', { name: 'Replace my words' }));
    expect(box.value).toBe(`${original.slice(0, from)}Can you tell us if it's yours?${original.slice(to)}`);
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(box.value).toBe(original);
  });

  it('AI context menu: every block has its own menu, and the result is labelled and sourced', () => {
    render(<AiContextMenu play />);
    expect(screen.queryByText('generated')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Ask about paragraph 2' }));
    fireEvent.click(screen.getByRole('menuitem', { name: /^Summarise/ }));
    const result = screen.getByRole('status');
    expect(result.hasAttribute('data-ai')).toBe(true);
    expect(within(result).getByText('generated')).toBeTruthy();
    expect(result.textContent).toContain('Summary of this paragraph');
    expect(result.textContent).toContain('Three outside addresses read files from one folder, 14 times in all.');
    expect(result.textContent).toContain('From: S3 server access log, 09:02 to 12:10');
  });

  it('Tone sliders: every setting keeps the facts, and the text changes only on the button', () => {
    for (let tone = 1; tone <= 5; tone += 1) {
      for (let length = 1; length <= 3; length += 1) {
        const note = noteAt(tone, length);
        expect(note, `tone ${tone}, length ${length}`).toContain('vol-0a31f2');
        expect(note, `tone ${tone}, length ${length}`).toMatch(/\$412/);
      }
    }
    render(<ToneSliders />);
    const tone = screen.getByRole('slider', { name: 'Tone' });
    expect(tone.getAttribute('aria-valuetext')).toBe('Formal');
    fireEvent.change(tone, { target: { value: '1' } });
    expect(tone.getAttribute('aria-valuetext')).toBe('Casual');
    expect(screen.getByText(/^hey dana, vol-0a31f2 is doing nothing/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Use this version' }));
    expect(screen.getAllByText(noteAt(1, 2))).toHaveLength(2);
    fireEvent.click(screen.getByRole('button', { name: 'Back to my wording' }));
    expect(screen.getByText(/^hey dana, vol-0a31f2 is doing nothing/)).toBeTruthy();
  });

  it('Persona selector: the wording changes with the audience, the sources do not', () => {
    vi.useFakeTimers();
    render(<PersonaSelector />);
    const answer = () => screen.getAllByRole('article')[1];
    const sources = () => within(answer()).getAllByRole('listitem').map((item) => item.textContent);
    const before = sources();
    expect(within(answer()).getByText('For a newcomer')).toBeTruthy();
    fireEvent.click(screen.getByRole('radio', { name: 'A finance lead' }));
    for (let step = 0; step < 120; step += 1) act(() => void vi.advanceTimersByTime(50));
    vi.useRealTimers();
    expect(within(answer()).getByText('For a finance lead')).toBeTruthy();
    expect(answer().textContent).toContain('$4,944 a year');
    expect(sources()).toEqual(before);
  });
});
