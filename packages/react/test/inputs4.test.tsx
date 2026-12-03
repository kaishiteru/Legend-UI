import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SketchPad, type Stroke } from '@legend-ui/react';
import { BatchInput } from '../../../patterns/examples/inputs/BatchInput';
import { FilePreview } from '../../../patterns/examples/inputs/FilePreview';
import { GestureInput, readGesture } from '../../../patterns/examples/inputs/GestureInput';
import { InputModeToggle } from '../../../patterns/examples/inputs/InputModeToggle';
import { VoiceInput } from '../../../patterns/examples/inputs/VoiceInput';

describe('SketchPad', () => {
  it('reports each stroke, says what is drawn in words, and Clear empties it', () => {
    const onChange = vi.fn();
    const { container } = render(<SketchPad label="Signature" onChange={onChange} alternative={<button>Use my typed name</button>} />);
    const pad = screen.getByRole('img', { name: 'Signature' });
    // jsdom gives every element a zero-size box, so give the pad a real one to draw in.
    pad.getBoundingClientRect = () => ({ left: 0, top: 0, width: 200, height: 100, right: 200, bottom: 100, x: 0, y: 0, toJSON: () => ({}) });
    expect(screen.getByText('Nothing drawn yet.')).toBeTruthy();
    expect((screen.getByRole('button', { name: 'Clear Signature' }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.pointerDown(pad, { clientX: 20, clientY: 50, pointerId: 1 });
    fireEvent.pointerMove(pad, { clientX: 100, clientY: 50, pointerId: 1 });
    fireEvent.pointerUp(pad, { clientX: 100, clientY: 50, pointerId: 1 });
    expect(onChange).toHaveBeenCalledWith([[[0.1, 0.5], [0.5, 0.5]]]);
    expect(screen.getByText('1 line drawn.')).toBeTruthy();
    // The other way in is always there.
    expect(container.querySelector('.lgd-sketch-pad__alternative button')?.textContent).toBe('Use my typed name');
    fireEvent.click(screen.getByRole('button', { name: 'Clear Signature' }));
    expect(onChange).toHaveBeenLastCalledWith([]);
    expect(screen.getByText('Nothing drawn yet.')).toBeTruthy();
  });

  it('starts with strokes it is given, and does not draw when disabled', () => {
    const onChange = vi.fn();
    render(<SketchPad label="Signature" disabled onChange={onChange} defaultValue={[[[0.1, 0.1], [0.9, 0.9]]]} />);
    expect(screen.getByText('1 line drawn.')).toBeTruthy();
    fireEvent.pointerDown(screen.getByRole('img'), { clientX: 5, clientY: 5, pointerId: 1 });
    fireEvent.pointerUp(screen.getByRole('img'), { clientX: 5, clientY: 5, pointerId: 1 });
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe('input simulations, other ways in', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());
  const advance = (ms: number) => {
    for (let passed = 0; passed < ms; passed += 40) act(() => void vi.advanceTimersByTime(40));
  };
  const states = (name: string) =>
    within(screen.getByRole('list', { name })).getAllByRole('listitem').map((item) => item.querySelector('.lgd-run-log__state')!.textContent);

  it('Gesture: a loop is a circle, a wide line is a strike, and anything else is not guessed at', () => {
    const loop: Stroke = Array.from({ length: 13 }, (_, step) => [0.5 + Math.cos((step / 12) * Math.PI * 2) * 0.2, 0.17 + Math.sin((step / 12) * Math.PI * 2) * 0.1] as const);
    expect(readGesture(loop, 3)).toEqual({ gesture: 'circle', row: 0 });
    expect(readGesture([[0.1, 0.85], [0.9, 0.86]], 3)).toEqual({ gesture: 'strike', row: 2 });
    expect(readGesture([[0.1, 0.1], [0.5, 0.9]], 3)).toBeNull();
    expect(readGesture([[0.5, 0.5]], 3)).toBeNull();
  });

  it('Gesture: the drawing is read back and waits, and the same can be done without drawing', () => {
    render(<GestureInput />);
    expect(screen.getByText(/Read your drawing as a circle round vol-0a31f2\./)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'That is not what I meant' }));
    expect(screen.queryByText(/Read your drawing/)).toBeNull();
    fireEvent.change(screen.getByRole('combobox', { name: 'Or choose without drawing' }), { target: { value: 'db-replica-7' } });
    fireEvent.click(screen.getByRole('button', { name: 'Leave it out' }));
    expect(screen.getByRole('status').textContent).toContain('Leave db-replica-7 out of this review.');
  });

  it('Voice input: words arrive in the box, typing waits while listening, and nothing is sent until Send', () => {
    render(<VoiceInput play />);
    const box = screen.getByRole('textbox') as HTMLTextAreaElement;
    expect(screen.getByRole('status').textContent).toBe('Not listening.');
    fireEvent.click(screen.getByRole('button', { name: 'Dictate' }));
    advance(900);
    expect(screen.getByRole('status').textContent).toContain('Listening.');
    expect(box.disabled).toBe(true);
    expect(box.value.split(' ').length).toBeGreaterThan(1);
    expect(screen.getByRole('meter', { name: 'Hearing you' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Stop listening' }));
    const heard = box.value;
    advance(2000);
    expect(box.value).toBe(heard);
    expect(box.disabled).toBe(false);
    expect(screen.getByRole('status').textContent).toContain('Check the words');
    expect(screen.queryByRole('log')).toBeNull();
  });

  it('Input mode toggle: each mode says when it sends, and changing mode turns the microphone off', () => {
    render(<InputModeToggle />);
    expect(screen.getByText('You type. The microphone is off.')).toBeTruthy();
    fireEvent.click(screen.getByRole('radio', { name: 'Talk' }));
    expect(screen.getByText(/each sentence is sent when you pause/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Start talking' }));
    advance(400);
    expect(within(screen.getByRole('group', { name: 'Microphone' })).getByText('Listening')).toBeTruthy();
    fireEvent.click(screen.getByRole('radio', { name: 'Dictate' }));
    expect(screen.queryByRole('group', { name: 'Microphone' })).toBeNull();
    expect((screen.getByRole('textbox') as HTMLTextAreaElement).value).toBe('');
    expect(screen.getByRole('button', { name: 'Dictate' })).toBeTruthy();
  });

  it('File preview: the file is read and shown before it is used, including what was not read', () => {
    render(<FilePreview />);
    expect(screen.getByText('Read. Not sent yet.', { exact: false })).toBeTruthy();
    expect(screen.getByText('Nothing was skipped. All 412 rows were read.')).toBeTruthy();
    expect(screen.getByText('generated')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Use this file' }));
    expect(screen.getByRole('status').textContent).toBe('Attached. It goes with your next question, and nowhere else.');
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
    expect(screen.getByRole('group', { name: 'A file to ask about' })).toBeTruthy();
  });

  it('Batch input: one bad file is named and counted, the rest carry on, and leaving it out is a choice', () => {
    render(<BatchInput play />);
    advance(2000);
    expect(states('Read 5 cost reports').slice(0, 3)).toEqual(['Done', 'Done', 'Now']);
    advance(5000);
    expect(states('Read 5 cost reports')).toEqual(['Done', 'Done', 'Failed', 'Done', 'Done']);
    expect(screen.getByText('1 of 5 files could not be read')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Go on with the 4 that were read' }));
    expect(states('Read 5 cost reports')[2]).toBe('Skipped');
    expect(screen.getByRole('status').textContent).toContain('4 of 5 files are ready to ask about. cost-report-q1.csv was left out');
  });
});
