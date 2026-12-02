import { ArrowUp, Sparkle, Stop } from '@phosphor-icons/react';
import { useId, useLayoutEffect, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { AiLabel } from './AiLabel';
import { Avatar } from './Avatar';
import { Button } from './Button';
import { cx } from './cx';

/**
 * @purpose The transcript of a conversation: ChatMessages in order, newest last.
 * @category AI
 * @use Around the ChatMessages of an assistant panel or a support thread.
 * @avoid A feed of events that nobody replies to. Use a NotificationList.
 * @a11y A `log` region: new messages are announced politely, without moving focus.
 * @a11y Messages share one left edge; who wrote each one is written in its head, not shown by which side it sits on.
 * @example
 * <ChatThread label="Ask about this resource">
 *   <ChatMessage name="Priya Raman">Who created vol-0a31f2?</ChatMessage>
 *   <ChatMessage kind="ai" name="Assistant" sources={[{ label: 'CloudTrail, 3 March' }]}>Dana Okafor created it on 3 March.</ChatMessage>
 * </ChatThread>
 * @mistake
 * // Bubbles on both sides: two left edges, and who said what is told by position alone.
 * <div style={{ textAlign: 'right' }}>{message}</div>
 */
export interface ChatThreadProps {
  /** Names the conversation for screen readers. */
  label: string;
  /** ChatMessages, oldest first. */
  children: ReactNode;
  className?: string;
}

export function ChatThread({ label, children, className }: ChatThreadProps) {
  return (
    <div role="log" aria-label={label} className={cx('lgd-chat-thread', className)}>
      {children}
    </div>
  );
}

/**
 * @purpose One message in a conversation, from a person or from AI.
 * @category AI
 * @use Inside a ChatThread. `kind="ai"` for anything a model wrote: it carries the AiLabel and its sources.
 * @use `pending` while an AI answer is still being written.
 * @avoid An AI message with no sources when it states facts. Pass `sources`, so people can check it.
 * @avoid Letting an AI message decide: it suggests, and a person confirms with a Button outside it.
 * @a11y Each message is an `article`; its head names the writer and the time.
 * @a11y An AI message is marked `data-ai` and shows the AiLabel, so it never reads as a person's words.
 * @a11y While `pending`, the message is `aria-busy` and says it is still being written.
 * @example
 * <ChatMessage kind="ai" name="Assistant" time="09:15" sources={[{ label: 'CloudTrail, 3 March', href: '/evidence/cloudtrail' }]}>
 *   Dana Okafor created vol-0a31f2 on 3 March. Confirm her as owner from the resource page.
 * </ChatMessage>
 * @mistake
 * // An AI answer dressed as a person's message: no label, no sources.
 * <ChatMessage name="Assistant">Dana owns it.</ChatMessage>
 */
export interface ChatMessageProps {
  /**
   * Who wrote it.
   * @default "person"
   */
  kind?: 'person' | 'ai';
  /** The writer's name: a person's full name, or the assistant's. */
  name: string;
  /** When it was sent, as people read it: "09:14". */
  time?: string;
  /** The message. */
  children?: ReactNode;
  /** Where an AI message's facts come from. Shown under it. */
  sources?: ReadonlyArray<{ label: string; href?: string }>;
  /**
   * An AI answer that is still being written.
   * @default false
   */
  pending?: boolean;
  /** Small Buttons under the message, such as Copy. */
  actions?: ReactNode;
  className?: string;
}

export function ChatMessage({ kind = 'person', name, time, children, sources, pending = false, actions, className }: ChatMessageProps) {
  const ai = kind === 'ai';
  return (
    <article
      className={cx('lgd-chat-message', `lgd-chat-message--${kind}`, className)}
      data-ai={ai ? '' : undefined}
      aria-busy={pending || undefined}
    >
      <div className="lgd-chat-message__head">
        {ai ? (
          <span className="lgd-chat-message__mark" aria-hidden="true">
            <Sparkle weight="fill" />
          </span>
        ) : (
          <Avatar name={name} size="sm" />
        )}
        <span className="lgd-chat-message__name">{name}</span>
        {ai ? <AiLabel /> : null}
        {time ? <span className="lgd-chat-message__time lgd-tabular">{time}</span> : null}
      </div>
      <div className="lgd-chat-message__body">
        {children}
        {pending ? <span className="lgd-chat-message__pending">{children ? 'Still writing…' : 'Writing an answer…'}</span> : null}
      </div>
      {sources && sources.length > 0 ? (
        <div className="lgd-chat-message__sources">
          <span className="lgd-chat-message__sources-label">Sources</span>
          <ul>
            {sources.map((source) => (
              <li key={source.label}>{source.href ? <a href={source.href}>{source.label}</a> : source.label}</li>
            ))}
          </ul>
        </div>
      ) : null}
      {actions ? <div className="lgd-chat-message__actions">{actions}</div> : null}
    </article>
  );
}

/**
 * @purpose A message box that grows as you type, with a send button that turns into Stop while an answer is written.
 * @category AI
 * @use Under a ChatThread, to ask an assistant or reply in a thread.
 * @use `hint` to say what the assistant can see and that it can be wrong.
 * @use `busy` with `onStop` while an answer is being written.
 * @avoid A form field that is not a conversation. Use TextArea.
 * @a11y The label is the textarea's name and its placeholder; it is never only a placeholder.
 * @a11y Enter sends and Shift+Enter starts a new line. The send button is named "Send" and is disabled while the box is empty.
 * @a11y While `busy`, the button is named "Stop" so the answer can be cut short from the keyboard.
 * @example
 * <ChatInput label="Ask about vol-0a31f2" value={draft} onChange={setDraft} onSend={ask} hint="The assistant sees this resource's evidence. It can be wrong." />
 * @mistake
 * // No way to stop a long answer, and no hint that the assistant can be wrong.
 * <ChatInput label="Ask" value={draft} onChange={setDraft} onSend={ask} busy />
 */
export interface ChatInputProps {
  /** Names the box. Read by screen readers and shown as the placeholder. */
  label: string;
  /** The draft. */
  value: string;
  /** Called with the new draft as it is typed. */
  onChange: (value: string) => void;
  /** Called with the trimmed draft when it is sent. Clear `value` yourself. */
  onSend: (value: string) => void;
  /**
   * An answer is being written: send turns into Stop.
   * @default false
   */
  busy?: boolean;
  /** Called when Stop is pressed. */
  onStop?: () => void;
  /** One line under the box: what the assistant can see, and that it can be wrong. */
  hint?: ReactNode;
  /** Small quiet Buttons at the start of the toolbar, such as Attach. */
  actions?: ReactNode;
  /**
   * Disables the box and the button.
   * @default false
   */
  disabled?: boolean;
  className?: string;
}

export function ChatInput({ label, value, onChange, onSend, busy = false, onStop, hint, actions, disabled = false, className }: ChatInputProps) {
  const inputId = useId();
  const hintId = useId();
  const box = useRef<HTMLTextAreaElement>(null);
  const ready = value.trim().length > 0 && !busy && !disabled;

  // Grows with the text, up to the cap set in CSS; after that it scrolls.
  useLayoutEffect(() => {
    const element = box.current;
    if (!element) return;
    element.style.height = 'auto';
    element.style.height = `${element.scrollHeight}px`;
  }, [value]);

  function send() {
    if (ready) onSend(value.trim());
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      send();
    }
  }

  return (
    <div className={cx('lgd-field lgd-chat-input', className)}>
      <div className={cx('lgd-chat-input__box', disabled && 'lgd-chat-input__box--disabled')}>
        <label htmlFor={inputId} className="lgd-visually-hidden">
          {label}
        </label>
        <textarea
          ref={box}
          id={inputId}
          rows={1}
          className="lgd-chat-input__input"
          value={value}
          placeholder={label}
          disabled={disabled}
          enterKeyHint="send"
          aria-describedby={hint ? hintId : undefined}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
        />
        <div className="lgd-chat-input__bar">
          {actions ? <div className="lgd-chat-input__actions">{actions}</div> : null}
          {busy ? (
            <Button size="sm" className="lgd-chat-input__send" aria-label="Stop" disabled={!onStop} onClick={onStop}>
              <Stop weight="fill" aria-hidden="true" />
            </Button>
          ) : (
            <Button size="sm" kind="primary" className="lgd-chat-input__send" aria-label="Send" disabled={!ready} onClick={send}>
              <ArrowUp weight="bold" aria-hidden="true" />
            </Button>
          )}
        </div>
      </div>
      {hint ? (
        <p id={hintId} className="lgd-field__hint">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
