import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import {
  ChatInput,
  ChatMessage,
  ChatThread,
  DatePicker,
  FileUpload,
  ImageUpload,
  OtpInput,
  Slider,
  TagInput,
  formatBytes,
  fromIsoDate,
  toIsoDate,
} from '@legend-ui/react';

describe('Slider', () => {
  it('is a range named by its label that reads its value with the unit', () => {
    const onChange = vi.fn();
    render(<Slider label="Snooze for" unit=" days" min={1} max={90} value={30} onChange={onChange} />);
    const slider = screen.getByRole('slider', { name: 'Snooze for' });
    expect(slider.getAttribute('aria-valuetext')).toBe('30 days');
    expect(screen.getByText('30 days')).toBeTruthy();
    fireEvent.change(slider, { target: { value: '45' } });
    expect(onChange).toHaveBeenCalledWith(45);
  });

  it('keeps the label and value inside the box when contained', () => {
    const { container } = render(<Slider kind="contained" label="Sample rate" unit="%" value={25} onChange={() => {}} />);
    const box = container.querySelector('.lgd-slider__box')!;
    expect(box.textContent).toBe('Sample rate25%');
    expect((container.firstChild as HTMLElement).style.getPropertyValue('--lgd-slider-fill')).toBe('25%');
  });
});

describe('TagInput', () => {
  function Example({ validate, max }: { validate?: (tag: string) => string | undefined; max?: number }) {
    const [tags, setTags] = useState(['eu-west-1']);
    return <TagInput label="Regions" value={tags} onChange={setTags} validate={validate} max={max} />;
  }
  const tags = () => within(screen.getByRole('list', { name: 'Regions' })).getAllByRole('listitem').map((item) => item.textContent);

  it('adds on Enter and comma, skips duplicates, and removes the last on Backspace', () => {
    render(<Example />);
    const input = screen.getByRole('textbox', { name: 'Regions' });
    fireEvent.change(input, { target: { value: 'us-east-1' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    fireEvent.change(input, { target: { value: 'eu-west-1' } });
    fireEvent.keyDown(input, { key: ',' });
    expect(tags()).toEqual(['eu-west-1', 'us-east-1']);
    expect(screen.getByText('Added us-east-1')).toBeTruthy();
    fireEvent.keyDown(input, { key: 'Backspace' });
    expect(tags()).toEqual(['eu-west-1']);
  });

  it('removes a tag from its button and says why a value is refused', () => {
    render(<Example validate={(tag) => (tag.includes(' ') ? `${tag} has a space. Use a region code.` : undefined)} />);
    fireEvent.click(screen.getByRole('button', { name: 'Remove eu-west-1' }));
    expect(screen.queryByRole('list')).toBeNull();
    const input = screen.getByRole('textbox', { name: 'Regions' });
    fireEvent.change(input, { target: { value: 'eu west' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByText('eu west has a space. Use a region code.')).toBeTruthy();
  });

  it('splits a pasted list and stops at the maximum', () => {
    render(<Example max={2} />);
    const input = screen.getByRole('textbox', { name: 'Regions' });
    fireEvent.paste(input, { clipboardData: { getData: () => 'us-east-1, ap-south-1' } });
    expect(screen.getByText('You can add up to 2. Remove one to add another.')).toBeTruthy();
  });
});

describe('OtpInput', () => {
  it('is one input that keeps digits only and calls onComplete once full', () => {
    const onComplete = vi.fn();
    function Example() {
      const [code, setCode] = useState('');
      return <OtpInput label="Verification code" value={code} onChange={setCode} onComplete={onComplete} />;
    }
    const { container } = render(<Example />);
    const input = screen.getByRole('textbox', { name: 'Verification code' });
    expect(input.getAttribute('autocomplete')).toBe('one-time-code');
    fireEvent.change(input, { target: { value: '12a3' } });
    expect((input as HTMLInputElement).value).toBe('123');
    fireEvent.change(input, { target: { value: '123 456 7' } });
    expect((input as HTMLInputElement).value).toBe('123456');
    expect(onComplete).toHaveBeenCalledWith('123456');
    expect([...container.querySelectorAll('.lgd-otp__slot')].map((slot) => slot.textContent).join('')).toBe('123456');
  });
});

describe('DatePicker', () => {
  it('reads dates as local days', () => {
    expect(toIsoDate(fromIsoDate('2026-03-03')!)).toBe('2026-03-03');
    expect(fromIsoDate('03/03/2026')).toBeNull();
  });

  function Example({ min }: { min?: string }) {
    const [value, setValue] = useState('2026-03-03');
    return <DatePicker label="Snooze until" value={value} onChange={setValue} min={min} />;
  }

  it('opens a calendar on the chosen day and picks a day with the keyboard', () => {
    render(<Example />);
    const button = screen.getByRole('button', { name: /^Snooze until/ });
    expect(button.getAttribute('aria-haspopup')).toBe('dialog');
    fireEvent.click(button);
    const grid = screen.getByRole('grid');
    const day = (iso: string) => grid.querySelector<HTMLButtonElement>(`[data-date="${iso}"]`)!;
    expect(day('2026-03-03').closest('td')?.getAttribute('aria-selected')).toBe('true');
    expect(day('2026-03-03').tabIndex).toBe(0);
    fireEvent.keyDown(grid, { key: 'ArrowDown' });
    expect(day('2026-03-10').tabIndex).toBe(0);
    fireEvent.keyDown(grid, { key: 'PageDown' });
    expect(grid.querySelector('[data-date="2026-04-10"]')).toBeTruthy();
    fireEvent.click(grid.querySelector('[data-date="2026-04-10"]')!);
    expect(screen.queryByRole('grid')).toBeNull();
    expect(button.textContent).toContain('2026');
    expect(button.textContent).not.toContain('Choose a date');
  });

  it('shows days before min but refuses them', () => {
    render(<Example min="2026-03-05" />);
    fireEvent.click(screen.getByRole('button', { name: /^Snooze until/ }));
    const early = screen.getByRole('grid').querySelector<HTMLButtonElement>('[data-date="2026-03-04"]')!;
    expect(early.getAttribute('aria-disabled')).toBe('true');
    fireEvent.click(early);
    expect(screen.getByRole('grid')).toBeTruthy();
  });
});

describe('FileUpload', () => {
  const file = (name: string, size: number, type = '') => new File([new Uint8Array(size)], name, { type });

  it('passes the files that fit and names the one that does not', () => {
    const onFiles = vi.fn();
    const { container } = render(<FileUpload label="Evidence" accept=".csv,.tf" maxSize={1024} onFiles={onFiles} />);
    expect(screen.getByRole('group', { name: 'Evidence' })).toBeTruthy();
    const input = container.querySelector('input[type="file"]')!;
    fireEvent.change(input, { target: { files: [file('owners.csv', 10), file('photo.png', 10, 'image/png'), file('main.tf', 4096)] } });
    expect(onFiles).toHaveBeenCalledWith([expect.objectContaining({ name: 'owners.csv' })]);
    expect(screen.getByText('photo.png is not a type this field takes. Choose .csv, .tf.')).toBeTruthy();
  });

  it('takes dropped files too', () => {
    const onFiles = vi.fn();
    render(<FileUpload label="Evidence" onFiles={onFiles} />);
    fireEvent.drop(screen.getByRole('group', { name: 'Evidence' }), { dataTransfer: { files: [file('a.txt', 1)], types: ['Files'] } });
    expect(onFiles).toHaveBeenCalledOnce();
  });

  it('writes sizes as people read them', () => {
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(1536)).toBe('1.5 KB');
    expect(formatBytes(24 * 1024 * 1024)).toBe('24 MB');
  });
});

describe('ImageUpload', () => {
  it('shows a saved picture with its alt text, and Remove clears it', () => {
    const onChange = vi.fn();
    render(<ImageUpload label="Team logo" value="/logo.png" alt="Payments team logo" onChange={onChange} />);
    expect(screen.getByRole('img', { name: 'Payments team logo' }).getAttribute('src')).toBe('/logo.png');
    expect(screen.getByRole('button', { name: 'Replace image' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Remove image' }));
    expect(onChange).toHaveBeenCalledWith(null);
  });
});

describe('Chat', () => {
  it('marks AI messages and shows their sources, in a log', () => {
    render(
      <ChatThread label="Ask about vol-0a31f2">
        <ChatMessage name="Priya Raman">Who made it?</ChatMessage>
        <ChatMessage kind="ai" name="Assistant" sources={[{ label: 'CloudTrail', href: '/ct' }]}>
          Dana Okafor.
        </ChatMessage>
        <ChatMessage kind="ai" name="Assistant" pending />
      </ChatThread>,
    );
    const log = screen.getByRole('log', { name: 'Ask about vol-0a31f2' });
    const [person, ai, pending] = within(log).getAllByRole('article');
    expect(person.hasAttribute('data-ai')).toBe(false);
    expect(ai.hasAttribute('data-ai')).toBe(true);
    expect(within(ai).getByText('generated')).toBeTruthy();
    expect(within(ai).getByRole('link', { name: 'CloudTrail' }).getAttribute('href')).toBe('/ct');
    expect(pending.getAttribute('aria-busy')).toBe('true');
    expect(pending.textContent).toContain('Writing an answer…');
  });

  it('sends on Enter, not on Shift+Enter, and turns into Stop while busy', () => {
    const onSend = vi.fn();
    const onStop = vi.fn();
    function Example({ busy }: { busy: boolean }) {
      const [draft, setDraft] = useState('');
      return <ChatInput label="Ask" value={draft} onChange={setDraft} onSend={onSend} busy={busy} onStop={onStop} />;
    }
    const { rerender } = render(<Example busy={false} />);
    const box = screen.getByRole('textbox', { name: 'Ask' });
    expect((screen.getByRole('button', { name: 'Send' }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.change(box, { target: { value: '  Who owns it?  ' } });
    fireEvent.keyDown(box, { key: 'Enter', shiftKey: true });
    expect(onSend).not.toHaveBeenCalled();
    fireEvent.keyDown(box, { key: 'Enter' });
    expect(onSend).toHaveBeenCalledWith('Who owns it?');
    rerender(<Example busy />);
    act(() => screen.getByRole('button', { name: 'Stop' }).click());
    expect(onStop).toHaveBeenCalledOnce();
  });
});
