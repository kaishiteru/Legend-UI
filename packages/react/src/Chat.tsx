import { ArrowBendDownRight, ArrowUp, Sparkle, Stop } from '@phosphor-icons/react';
import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { AiLabel } from './AiLabel';
import { Avatar } from './Avatar';
import { Button } from './Button';
import { Kbd } from './Kbd';
import { cx } from './cx';

/**
 * @purpose The transcript of a conversation: ChatMessages in order, newest last.
 * @category AI
 * @use Around the ChatMessages of an assistant panel or a support thread.
 * @avoid A feed of events that nobody replies to. Use a NotificationList.
 * @a11y A `log` region: new messages are announced politely, without moving focus.
 * @a11y The person's messages sit on the right and the assistant's on the left, so a scan tells them apart.
 * @a11y Side is never the only cue: every message names its writer in its head, and AI messages carry the AiLabel.
 * @use `scroll` when the thread sits above a ChatInput in a panel: it stops growing at 360px and scrolls inside itself, starting at the newest message.
 * @a11y With `scroll`, the thread takes keyboard focus so the arrow keys scroll it, and a line and soft shadow along its bottom edge show when more messages wait below.
 * @example
 * <ChatThread label="Ask about this resource">
 *   <ChatMessage name="Priya Raman">Who created vol-0a31f2?</ChatMessage>
 *   <ChatMessage kind="ai" name="Assistant" sources={[{ label: 'CloudTrail, 3 March' }]}>Dana Okafor created it on 3 March.</ChatMessage>
 * </ChatThread>
 * @mistake
 * // Sides with no names: who said what is told by position alone, which a screen reader never hears.
 * <div style={{ textAlign: 'right' }}>{message}</div>
 */
export interface ChatThreadProps {
  /** Names the conversation for screen readers. */
  label: string;
  /** ChatMessages, oldest first. */
  children: ReactNode;
  /**
   * Stops the thread growing past 360px and scrolls it inside itself. It starts at the newest message and stays
   * there as messages arrive, unless the person has scrolled up to read.
   * @default false
   */
  scroll?: boolean;
  className?: string;
}

export function ChatThread({ label, children, scroll = false, className }: ChatThreadProps) {
  const log = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  // How far the thread could scroll when it was last measured. Null until then, when it starts at the newest message.
  const reach = useRef<number | null>(null);
  const [more, setMore] = useState(false);

  // Says whether messages wait below the bottom edge.
  const measure = () => {
    const node = log.current;
    if (!node) return;
    reach.current = node.scrollHeight - node.clientHeight;
    setMore(reach.current - node.scrollTop > 1);
  };

  // Keeps the newest message in view if the person was there before the thread changed size, then measures.
  // It reads where the thread is now, so a scroll made a moment ago counts even before its event arrives.
  const follow = () => {
    const node = log.current;
    if (!node) return;
    if (reach.current === null || reach.current - node.scrollTop <= 1) node.scrollTop = node.scrollHeight;
    measure();
  };

  // Follows new messages while the person is at the end; holds still when they have scrolled up to read.
  useLayoutEffect(() => {
    if (scroll) follow();
  });

  // The same when the thread or its messages change size without a render: a font loads, the panel is resized.
  useEffect(() => {
    const node = log.current;
    if (!scroll || !node || !list.current || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(follow);
    observer.observe(node);
    observer.observe(list.current);
    return () => observer.disconnect();
  }, [scroll]);

  if (!scroll) {
    return (
      <div role="log" aria-label={label} className={cx('lgd-chat-thread', className)}>
        {children}
      </div>
    );
  }
  return (
    <div className={cx('lgd-chat-scroll', className)} data-more={more || undefined}>
      <div ref={log} role="log" aria-label={label} tabIndex={0} className="lgd-chat-scroll__log" onScroll={measure}>
        <div ref={list} className="lgd-chat-thread">
          {children}
        </div>
      </div>
    </div>
  );
}

/**
 * @purpose One message in a conversation, from a person or from AI.
 * @category AI
 * @use Inside a ChatThread. `kind="ai"` for anything a model wrote: it carries the AiLabel and its sources.
 * @use `kind="person"` for what the person using the app wrote: it sits on the right, in a quiet box.
 * @use `kind="colleague"` for another person in the conversation, such as a support engineer: on the left, in an outlined box, with no AiLabel.
 * @use `pending` while an AI answer is still being written.
 * @avoid An AI message with no sources when it states facts. Pass `sources`, so people can check it.
 * @avoid Letting an AI message decide: it suggests, and a person confirms with a Button outside it.
 * @a11y Each message is an `article`; its head names the writer and the time.
 * @a11y An AI message is marked `data-ai` and shows the AiLabel, so it never reads as a person's words.
 * @a11y While `pending`, the message is `aria-busy` and says it is still being written, so a screen reader waits for the whole answer instead of reading every word as it lands.
 * @use `status` for a word on where it stands when stopped or rewritten: "Paused", "Stopped", "Shorter".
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
  kind?: 'person' | 'ai' | 'colleague';
  /** The writer's name: a person's full name, or the assistant's. */
  name: string;
  /** When it was sent, as people read it: "09:14". */
  time?: string;
  /** The message. */
  children?: ReactNode;
  /** Where an AI message's facts come from. Shown under it. */
  sources?: ReadonlyArray<{ label: string; href?: string }>;
  /**
   * An AI answer that is still being written. With text so far, a caret follows the last word.
   * @default false
   */
  pending?: boolean;
  /** One or two words on where the message stands, when that is not obvious: "Paused", "Stopped", "Shorter". */
  status?: string;
  /** Small Buttons under the message, such as Copy. */
  actions?: ReactNode;
  /** Lets other controls jump to this message: with an id it can take focus, though Tab still skips it. */
  id?: string;
  className?: string;
}

export function ChatMessage({ kind = 'person', name, time, children, sources, pending = false, status, actions, id, className }: ChatMessageProps) {
  const ai = kind === 'ai';
  const empty = children === undefined || children === null || children === '';
  return (
    <article
      id={id}
      tabIndex={id ? -1 : undefined}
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
        {status ? <span className="lgd-chat-message__status">{status}</span> : null}
      </div>
      <div className="lgd-chat-message__body">
        {/* Plain text gets a paragraph, so the caret has a last line to follow. */}
        {typeof children === 'string' && !empty ? <p>{children}</p> : children}
        {pending ? (
          <span className={empty ? 'lgd-chat-message__pending' : 'lgd-visually-hidden'}>{empty ? 'Writing an answer…' : 'Still writing…'}</span>
        ) : null}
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
 * @purpose Suggested next messages, as a short row of chips under an answer or in an empty chat.
 * @category AI
 * @use Two to four follow-up questions after an answer, so the next turn is one press away.
 * @use Starters in an empty chat, to show what the assistant can be asked.
 * @avoid Actions that change something. A chip only sends a message; a change needs a Button and a person's confirmation.
 * @avoid More than four. Past that, people stop reading them.
 * @a11y A group named by `label`, which is also shown above the chips.
 * @a11y Each chip is a button whose name is the full message it sends, so nothing is hidden behind a short label.
 * @example
 * <ChatSuggestions label="Ask next" items={['Who most likely owns db-replica-7?', 'List them by cost']} onPick={ask} />
 * @mistake
 * // Vague chips: nobody can tell what will be sent.
 * <ChatSuggestions label="Ask next" items={['More', 'Why?']} onPick={ask} />
 */
export interface ChatSuggestionsProps {
  /** Names the group. Shown above the chips: "Ask next". */
  label: string;
  /** The messages, each written out in full as it will be sent. */
  items: ReadonlyArray<string>;
  /** Called with the chosen message. */
  onPick: (item: string) => void;
  /**
   * Disables every chip, for example while an answer is being written.
   * @default false
   */
  disabled?: boolean;
  className?: string;
}

export function ChatSuggestions({ label, items, onPick, disabled = false, className }: ChatSuggestionsProps) {
  const labelId = useId();
  if (items.length === 0) return null;
  return (
    <div role="group" aria-labelledby={labelId} className={cx('lgd-chat-suggestions', className)}>
      <span id={labelId} className="lgd-chat-suggestions__label">
        {label}
      </span>
      <ul className="lgd-chat-suggestions__list">
        {items.map((item) => (
          <li key={item}>
            <Button size="sm" className="lgd-chat-suggestions__chip" disabled={disabled} onClick={() => onPick(item)}>
              <ArrowBendDownRight aria-hidden="true" />
              {item}
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * @purpose A message box that grows as you type, with a send button that turns into Stop while an answer is written.
 * @category AI
 * @use Under a ChatThread, to ask an assistant or reply in a thread.
 * @use `hint` to say what the assistant can see and that it can be wrong.
 * @use `busy` with `onStop` while an answer is being written.
 * @use `attachments` for what goes with the message, and `completion` to offer the rest of a word or sentence.
 * @use `suggestions` for a list to choose from while typing: commands after "/", or things to mention after "@".
 * @avoid A form field that is not a conversation. Use TextArea.
 * @a11y The label is the textarea's name and its placeholder; it is never only a placeholder.
 * @a11y Enter sends and Shift+Enter starts a new line. The send button is named "Send" and is disabled while the box is empty.
 * @a11y While `busy`, the button is named "Stop" so the answer can be cut short from the keyboard.
 * @a11y A list of suggestions is announced with its count. The arrow keys move through it while focus stays in the text, Enter or Tab chooses, and Escape closes it; while it is open, Enter does not send.
 * @a11y A completion is announced when it appears. Tab accepts it only while one is shown; otherwise Tab moves on as usual, so the box is never a keyboard trap. Escape dismisses it.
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
  /** What is going with the message, shown above the text: Tags for sources, FileCards for files. Each one removable. */
  attachments?: ReactNode;
  /** Text offered after what is typed, shown faint at the caret. Tab adds it; typing on ignores it. */
  completion?: string;
  /** Called when Escape is pressed while a completion is shown. Stop offering it. */
  onCompletionDismiss?: () => void;
  /** Things to choose from while typing, such as commands after "/" or sources after "@". Shown as a list above the text. */
  suggestions?: ReadonlyArray<{ id: string; label: string; detail?: string }>;
  /**
   * Names the list of suggestions: "Commands", "Mention".
   * @default "Suggestions"
   */
  suggestionsLabel?: string;
  /** Called with the chosen suggestion's id. Change `value` yourself, and clear `suggestions`. */
  onSuggestionPick?: (id: string) => void;
  /** Called when Escape is pressed while the list is shown. Clear `suggestions`. */
  onSuggestionsDismiss?: () => void;
  /**
   * Disables the box and the button.
   * @default false
   */
  disabled?: boolean;
  className?: string;
}

export function ChatInput({
  label,
  value,
  onChange,
  onSend,
  busy = false,
  onStop,
  hint,
  actions,
  attachments,
  completion,
  onCompletionDismiss,
  suggestions,
  suggestionsLabel = 'Suggestions',
  onSuggestionPick,
  onSuggestionsDismiss,
  disabled = false,
  className,
}: ChatInputProps) {
  const inputId = useId();
  const hintId = useId();
  const completionId = useId();
  const listId = useId();
  const options = suggestions && !busy && !disabled ? suggestions : [];
  const [active, setActive] = useState(0);
  // A new list starts on its first option.
  const listKey = options.map((option) => option.id).join('|');
  useEffect(() => setActive(0), [listKey]);
  const at = Math.min(active, options.length - 1);
  const box = useRef<HTMLTextAreaElement>(null);
  const ghost = useRef<HTMLDivElement>(null);
  const ready = value.trim().length > 0 && !busy && !disabled;
  // A list of suggestions and a completion would both want Tab, so the list wins while it is open.
  const offered = completion && !busy && !disabled && options.length === 0 ? completion : '';

  // Grows with the text, up to the cap set in CSS; after that it scrolls. A completion can add a line of its own.
  useLayoutEffect(() => {
    const element = box.current;
    if (!element) return;
    element.style.height = 'auto';
    // Empty, it stays one row high by itself, whichever font has loaded.
    if (value) element.style.height = `${Math.max(element.scrollHeight, ghost.current?.scrollHeight ?? 0)}px`;
  }, [value, offered]);

  function send() {
    if (ready) onSend(value.trim());
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    // While the list is open, the arrow keys move through it, Enter or Tab picks, and Escape closes it.
    if (options.length > 0) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        setActive((at + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length);
        return;
      }
      if ((event.key === 'Enter' || event.key === 'Tab') && !event.shiftKey && !event.nativeEvent.isComposing) {
        event.preventDefault();
        onSuggestionPick?.(options[at].id);
        return;
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        onSuggestionsDismiss?.();
        return;
      }
    }
    // Tab takes the completion only while one is shown and the caret is at the end. Otherwise Tab moves on as usual.
    if (offered && event.key === 'Tab' && !event.shiftKey && event.currentTarget.selectionStart === value.length) {
      event.preventDefault();
      onChange(value + offered);
      return;
    }
    if (offered && event.key === 'Escape') {
      event.preventDefault();
      onCompletionDismiss?.();
      return;
    }
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      send();
    }
  }

  return (
    <div className={cx('lgd-field lgd-chat-input', className)}>
      <div className={cx('lgd-chat-input__box', disabled && 'lgd-chat-input__box--disabled')}>
        {attachments ? <div className="lgd-chat-input__attachments">{attachments}</div> : null}
        <label htmlFor={inputId} className="lgd-visually-hidden">
          {label}
        </label>
        {options.length > 0 ? (
          <ul id={listId} role="listbox" aria-label={suggestionsLabel} className="lgd-chat-input__options">
            {options.map((option, index) => (
              <li
                key={option.id}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={index === at}
                className={cx('lgd-chat-input__option', index === at && 'lgd-chat-input__option--active')}
                // The pointer picks without taking focus from the text.
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => onSuggestionPick?.(option.id)}
              >
                <span className="lgd-chat-input__option-label">{option.label}</span>
                {option.detail ? <span className="lgd-chat-input__option-detail">{option.detail}</span> : null}
              </li>
            ))}
          </ul>
        ) : null}
        <div className="lgd-chat-input__text">
          {/* The completion is drawn behind the textarea, after an unseen copy of what is typed, so it sits at the caret. */}
          {offered ? (
            <div ref={ghost} className="lgd-chat-input__ghost" aria-hidden="true">
              <span className="lgd-chat-input__typed">{value}</span>
              {offered}
            </div>
          ) : null}
          <textarea
            ref={box}
            id={inputId}
            rows={1}
            className="lgd-chat-input__input"
            value={value}
            placeholder={label}
            disabled={disabled}
            enterKeyHint="send"
            aria-describedby={[offered ? completionId : null, hint ? hintId : null].filter(Boolean).join(' ') || undefined}
            aria-autocomplete={options.length > 0 ? 'list' : undefined}
            aria-controls={options.length > 0 ? listId : undefined}
            aria-activedescendant={options.length > 0 ? `${listId}-${at}` : undefined}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>
        <div className="lgd-chat-input__bar">
          {actions || offered ? (
            <div className="lgd-chat-input__actions">
              {actions}
              {offered ? (
                <span className="lgd-chat-input__accept" aria-hidden="true">
                  <Kbd>Tab</Kbd> to accept
                </span>
              ) : null}
            </div>
          ) : null}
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
      {/* Said once when a completion appears, and tied to the box so it is heard again on focus. */}
      <span id={completionId} className="lgd-visually-hidden" aria-live="polite">
        {offered ? `Suggestion: ${(value + offered).trim()}. Press Tab to accept, Escape to dismiss.` : ''}
      </span>
      <span className="lgd-visually-hidden" aria-live="polite">
        {options.length > 0
          ? `${suggestionsLabel}: ${options.length} ${options.length === 1 ? 'choice' : 'choices'}. Arrow keys to move, Enter to choose, Escape to close.`
          : ''}
      </span>
    </div>
  );
}
