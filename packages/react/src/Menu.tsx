import { CaretDown, Check } from '@phosphor-icons/react';
import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Button } from './Button';
import { cx } from './cx';

export interface MenuItem {
  /** Stays the same for the life of the item. Passed to `onPick`. */
  id: string;
  /** What the item does or is: "Search the web". */
  label: string;
  /** One more line: what choosing it means. */
  detail?: string;
  /** Shown but can't be chosen. Say why in `detail`. */
  disabled?: boolean;
}

/**
 * @purpose A button that opens a short list of actions, or of options to choose one from.
 * @category Actions
 * @use Three or more actions on one thing that would crowd a row: "Add context", "More".
 * @use Choosing one of several modes, with `value`: the button then shows the current choice, and the list marks it.
 * @avoid One or two actions. Show them as Buttons.
 * @avoid A choice in a form that is sent later. Use a Select or a RadioGroup.
 * @avoid Navigation between pages. Use links.
 * @a11y The button says it opens a menu. Arrow keys move through the items, Home and End jump to the ends, Enter or Space picks, Escape closes and returns focus to the button.
 * @a11y With `value`, items are radio items and the chosen one has a tick as well as being announced as checked.
 * @a11y On a phone the list rises from the bottom edge, so every item is a full-width 44px target.
 * @example
 * <Menu label="Add context" items={[{ id: 'resource', label: 'This resource' }, { id: 'costs', label: 'Cost report, March' }]} onPick={add} />
 * @mistake
 * // A menu for one action: an extra press to reach the only thing it holds.
 * <Menu label="More" items={[{ id: 'archive', label: 'Archive' }]} onPick={run} />
 */
export interface MenuProps {
  /** Names the menu. Shown on the button, before the current choice if there is one. */
  label: string;
  /** The items, in order. */
  items: ReadonlyArray<MenuItem>;
  /** Called with the chosen item's id. The menu then closes. */
  onPick: (id: string) => void;
  /** The chosen item's id, when the menu chooses one of several. */
  value?: string;
  /**
   * The button's size.
   * @default "sm"
   */
  size?: 'md' | 'sm';
  /**
   * The button's weight.
   * @default "secondary"
   */
  kind?: 'secondary' | 'quiet';
  /** Replaces what the button shows. The menu is still named by `label`. */
  children?: ReactNode;
  /**
   * Shows the down arrow on the button. Turn it off only when the button's own content already says it opens a
   * list, such as the "…" in Breadcrumbs.
   * @default true
   */
  caret?: boolean;
  /**
   * Disables the button.
   * @default false
   */
  disabled?: boolean;
  className?: string;
}

export function Menu({ label, items, onPick, value, size = 'sm', kind = 'secondary', children, caret = true, disabled = false, className }: MenuProps) {
  const menuId = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const choosing = value !== undefined;
  const current = items.find((item) => item.id === value);

  function close() {
    setOpen(false);
    trigger.current?.focus();
  }

  useLayoutEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) {
      element.showModal();
      // From tablet up the list hangs under the button, or above it when there is no room below. A phone ignores this.
      const anchor = trigger.current?.getBoundingClientRect();
      if (anchor) {
        const { width, height } = element.getBoundingClientRect();
        const gap = 8;
        const below = anchor.bottom + gap + height <= window.innerHeight;
        element.style.setProperty('--_anchor-top', `${below ? anchor.bottom + gap : Math.max(gap, anchor.top - gap - height)}px`);
        element.style.setProperty('--_anchor-left', `${Math.max(gap, Math.min(anchor.left, window.innerWidth - width - gap * 2))}px`);
      }
      // Start on the chosen item, or the first one that can be picked.
      const all = [...element.querySelectorAll<HTMLElement>('[role^="menuitem"]:not([aria-disabled="true"])')];
      (all.find((item) => item.getAttribute('aria-checked') === 'true') ?? all[0])?.focus();
    } else if (!open && element.open) element.close();
  }, [open]);

  useEffect(() => {
    const element = dialog.current;
    return () => {
      if (element?.open) element.close();
    };
  }, []);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const all = [...event.currentTarget.querySelectorAll<HTMLElement>('[role^="menuitem"]:not([aria-disabled="true"])')];
    const at = all.indexOf(document.activeElement as HTMLElement);
    const to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: all.length - 1 }[event.key];
    if (to === undefined || all.length === 0) return;
    event.preventDefault();
    all[(to + all.length) % all.length].focus();
  }

  return (
    <span className={cx('lgd-menu', className)}>
      <Button
        ref={trigger}
        size={size}
        kind={kind}
        disabled={disabled}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        className="lgd-menu__trigger"
        onClick={() => setOpen(true)}
      >
        {children ?? (choosing && current ? (
          <>
            <span className="lgd-visually-hidden">{label}:</span> {current.label}
          </>
        ) : (
          label
        ))}
        {caret ? <CaretDown aria-hidden="true" /> : null}
      </Button>
      <dialog
        ref={dialog}
        aria-label={label}
        className="lgd-menu__dialog"
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        onClose={(event) => {
          if (open && !event.currentTarget.open) setOpen(false);
        }}
        onClick={(event) => {
          // A click on the dialog element itself is a click on the backdrop.
          if (event.target === event.currentTarget) close();
        }}
      >
        {open ? (
          <div id={menuId} role="menu" aria-label={label} className="lgd-menu__list" onKeyDown={handleKeyDown}>
            {items.map((item) => {
              const checked = choosing && item.id === value;
              return (
                <button
                  key={item.id}
                  type="button"
                  role={choosing ? 'menuitemradio' : 'menuitem'}
                  aria-checked={choosing ? checked : undefined}
                  aria-disabled={item.disabled || undefined}
                  tabIndex={-1}
                  className={cx('lgd-menu__item', checked && 'lgd-menu__item--checked')}
                  onClick={() => {
                    if (item.disabled) return;
                    onPick(item.id);
                    close();
                  }}
                >
                  <span className="lgd-menu__tick" aria-hidden="true">
                    {checked ? <Check weight="bold" /> : null}
                  </span>
                  <span className="lgd-menu__text">
                    <span className="lgd-menu__label">{item.label}</span>
                    {item.detail ? <span className="lgd-menu__detail">{item.detail}</span> : null}
                  </span>
                </button>
              );
            })}
          </div>
        ) : null}
      </dialog>
    </span>
  );
}
