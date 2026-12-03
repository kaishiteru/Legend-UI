import { MagnifyingGlass } from '@phosphor-icons/react';
import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cx } from './cx';

export interface CommandGroup {
  /** Names the group: "Go to", "Actions". */
  heading: string;
  items: ReadonlyArray<{
    /** Stays the same for the life of the item. Passed to `onPick`. */
    id: string;
    /** What it goes to or does: "db-replica-7", "Start a scan". */
    label: string;
    /** One more line: what kind of thing it is, or what will happen. */
    detail?: string;
    /** The keys that do the same from anywhere, written out: "Ctrl S". */
    shortcut?: string;
  }>;
}

/**
 * @purpose A search box in a dialog that finds any place or action by name and runs it from the keyboard.
 * @category Navigation
 * @use One way to reach everything in an app with many places and actions, opened with a shortcut such as Ctrl+K and with a visible button.
 * @use Group the results by what they do: places to go, actions to run, and asking the assistant with what was typed.
 * @avoid The only way to do something. Every item is also reachable through the normal screens.
 * @avoid Four or five choices. Use a Menu.
 * @avoid Running something that can't be undone straight from the list. Go to a ConfirmSheet first.
 * @a11y A dialog with a search field. The arrow keys move through the results while focus stays in the field, Enter runs the one marked, and Escape closes and returns focus to where it was.
 * @a11y The number of results is announced as it changes, and no results is said in words.
 * @a11y Every item is a 44px target, and can be pressed as well as chosen from the keyboard.
 * @example
 * <CommandBar open={open} onClose={() => setOpen(false)} label="Search or run a command" groups={groups} onPick={run} />
 * @mistake
 * // Opened only by a shortcut, with no button: people who don't know the keys never find it.
 * useHotkey('ctrl+k', () => setOpen(true));
 */
export interface CommandBarProps {
  /** Whether it is showing. */
  open: boolean;
  /** Called when it should close: Escape, a press outside, or after an item is picked. */
  onClose: () => void;
  /** Names the dialog and the search field, and is shown as the placeholder. */
  label: string;
  /** Every place and action, in groups. The bar filters them by what is typed. */
  groups: ReadonlyArray<CommandGroup>;
  /** Called with the chosen item's id and what was typed. The bar then closes. */
  onPick: (id: string, query: string) => void;
  /** An item offered at the end of every search, for what nothing else matches: "Ask the assistant". */
  fallback?: { id: string; label: (query: string) => string; detail?: string };
  /**
   * Said when nothing matches and there is no fallback.
   * @default "Nothing matches. Try a shorter word."
   */
  emptyText?: string;
  /** A line under the results, such as a reminder of the keys. */
  footer?: ReactNode;
  className?: string;
}

export function CommandBar({
  open,
  onClose,
  label,
  groups,
  onPick,
  fallback,
  emptyText = 'Nothing matches. Try a shorter word.',
  footer,
  className,
}: CommandBarProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const listId = useId();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const wanted = query.trim().toLowerCase();

  const shown = groups
    .map((group) => ({ ...group, items: group.items.filter((item) => `${item.label} ${item.detail ?? ''}`.toLowerCase().includes(wanted)) }))
    .filter((group) => group.items.length > 0);
  const flat = [
    ...shown.flatMap((group) => group.items),
    ...(fallback && wanted ? [{ id: fallback.id, label: fallback.label(query.trim()), detail: fallback.detail, shortcut: undefined }] : []),
  ];
  const at = Math.min(active, flat.length - 1);

  useLayoutEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) {
      setQuery('');
      setActive(0);
      element.showModal();
      field.current?.focus();
    } else if (!open && element.open) element.close();
  }, [open]);

  useEffect(() => {
    const element = dialog.current;
    return () => {
      if (element?.open) element.close();
    };
  }, []);

  // Keep the marked item in view as the arrow keys move through a long list.
  useEffect(() => {
    if (open) document.getElementById(`${listId}-${at}`)?.scrollIntoView?.({ block: 'nearest' });
  }, [open, listId, at]);

  function pick(id: string) {
    onPick(id, query.trim());
    onClose();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (flat.length === 0) return;
    // Home and End are left to the text field, where they move the caret.
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((at + (event.key === 'ArrowDown' ? 1 : -1) + flat.length) % flat.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      pick(flat[at].id);
    }
  }

  let index = -1;
  const option = (item: (typeof flat)[number]) => {
    index += 1;
    const mine = index;
    return (
      <li
        key={item.id}
        id={`${listId}-${mine}`}
        role="option"
        aria-selected={mine === at}
        className={cx('lgd-command-bar__item', mine === at && 'lgd-command-bar__item--active')}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => pick(item.id)}
      >
        <span className="lgd-command-bar__text">
          <span className="lgd-command-bar__label">{item.label}</span>
          {item.detail ? <span className="lgd-command-bar__detail">{item.detail}</span> : null}
        </span>
        {item.shortcut ? <kbd className="lgd-kbd">{item.shortcut}</kbd> : null}
      </li>
    );
  };

  return (
    <dialog
      ref={dialog}
      aria-label={label}
      className={cx('lgd-command-bar', className)}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={(event) => {
        if (open && !event.currentTarget.open) onClose();
      }}
      onClick={(event) => {
        // A click on the dialog element itself is a click on the backdrop.
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {open ? (
        <div className="lgd-command-bar__inner">
          <div className="lgd-command-bar__search">
            <MagnifyingGlass aria-hidden="true" />
            <input
              ref={field}
              type="text"
              role="combobox"
              className="lgd-command-bar__input"
              value={query}
              placeholder={label}
              aria-label={label}
              aria-expanded={flat.length > 0}
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={flat.length > 0 ? `${listId}-${at}` : undefined}
              autoComplete="off"
              spellCheck={false}
              onChange={(event) => {
                setQuery(event.target.value);
                setActive(0);
              }}
              onKeyDown={handleKeyDown}
            />
          </div>
          <div id={listId} role="listbox" aria-label={label} className="lgd-command-bar__results">
            {shown.map((group) => (
              <ul key={group.heading} role="group" aria-label={group.heading} className="lgd-command-bar__group">
                <li role="presentation" className="lgd-command-bar__heading">
                  {group.heading}
                </li>
                {group.items.map(option)}
              </ul>
            ))}
            {fallback && wanted ? (
              <ul role="group" aria-label="Or" className="lgd-command-bar__group">
                {option(flat[flat.length - 1])}
              </ul>
            ) : null}
          </div>
          <p className="lgd-command-bar__status" role="status">
            {flat.length === 0 ? emptyText : <span className="lgd-visually-hidden">{`${flat.length} ${flat.length === 1 ? 'result' : 'results'}`}</span>}
          </p>
          {footer ? <div className="lgd-command-bar__footer">{footer}</div> : null}
        </div>
      ) : null}
    </dialog>
  );
}
