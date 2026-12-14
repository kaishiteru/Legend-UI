import { Minus, Plus } from '@phosphor-icons/react';
import { createContext, useContext, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { cx } from './cx';

interface Group {
  isOpen: (id: string) => boolean;
  toggle: (id: string) => void;
}

const GroupContext = createContext<Group | null>(null);

/**
 * @purpose Coordinates a set of AccordionItems, with a hairline between each.
 * @category Actions
 * @use Several sections of secondary detail that a person opens one at a time: FAQs, settings, advanced options.
 * @use `singleOpen` when comparing sections is not needed and the page should stay short.
 * @avoid Content most people need. Show it; do not hide it behind a tap.
 * @avoid Steps in a flow, or peer views. Use Tabs.
 * @a11y Each item is a heading with a button, so headings navigation and Tab both reach it.
 * @example
 * <Accordion singleOpen>
 *   <AccordionItem id="clues" title="How was this owner suggested?">Three clues point to Dana Okafor.</AccordionItem>
 *   <AccordionItem id="wrong" title="What if the suggestion is wrong?">Pick someone else. Nothing changes until you confirm.</AccordionItem>
 * </Accordion>
 * @mistake
 * // The page's main content is hidden, so it takes a tap to see anything.
 * <Accordion>
 *   <AccordionItem title="Unowned resources">...</AccordionItem>
 * </Accordion>
 */
export interface AccordionProps {
  /**
   * Opening one item closes the others.
   * @default false
   */
  singleOpen?: boolean;
  /** The `id`s of the items that start open. */
  defaultOpenItems?: ReadonlyArray<string>;
  /** AccordionItems. */
  children: ReactNode;
  className?: string;
}

export function Accordion({ singleOpen = false, defaultOpenItems = [], children, className }: AccordionProps) {
  const [openItems, setOpenItems] = useState<ReadonlyArray<string>>(defaultOpenItems);
  const group = useMemo<Group>(
    () => ({
      isOpen: (id) => openItems.includes(id),
      toggle: (id) =>
        setOpenItems((now) => (now.includes(id) ? now.filter((item) => item !== id) : singleOpen ? [id] : [...now, id])),
    }),
    [openItems, singleOpen],
  );
  return (
    <GroupContext.Provider value={group}>
      <div className={cx('lgd-accordion', className)}>{children}</div>
    </GroupContext.Provider>
  );
}

/**
 * @purpose A heading that shows or hides the content under it.
 * @category Actions
 * @use Inside an Accordion, or alone for one optional block of detail.
 * @use Pass `open` and `onOpenChange` to control it from outside.
 * @avoid A title that does not say what is inside. "More" tells the reader nothing.
 * @avoid Nesting an item inside another item.
 * @a11y The trigger is a button inside a heading, with `aria-expanded` and `aria-controls`.
 * @a11y The content is a region named by its title, and is removed from the page while closed.
 * @a11y Open and closed differ by icon shape (plus, minus), never colour alone.
 * @a11y The panel grows open and shrinks closed. It opens and closes at once when the system asks for reduced motion.
 * @example
 * <AccordionItem title="How was this owner suggested?">
 *   Three clues point to Dana Okafor: CloudTrail, git blame and the cost-centre tag.
 * </AccordionItem>
 * @mistake
 * // Inside an Accordion, set which items start open on the group, not on the item.
 * <Accordion>
 *   <AccordionItem title="Clues" defaultOpen>...</AccordionItem>
 * </Accordion>
 */
export interface AccordionItemProps {
  /** The heading text. Says what is inside. */
  title: ReactNode;
  /** Identifies the item in an Accordion's `defaultOpenItems`. Generated if left out. */
  id?: string;
  /**
   * Starts open. Only for an item outside an Accordion.
   * @default false
   */
  defaultOpen?: boolean;
  /** Controlled open state. */
  open?: boolean;
  /** Called with the new state when the person toggles it. */
  onOpenChange?: (open: boolean) => void;
  /**
   * Stops it from opening or closing.
   * @default false
   */
  disabled?: boolean;
  /**
   * Heading level of the title.
   * @default 3
   */
  level?: 2 | 3 | 4;
  /** The content shown when open. */
  children: ReactNode;
  className?: string;
}

/** Whether the panel will animate: its stylesheet is loaded and the system has not asked for reduced motion. */
function moves(panel: HTMLElement | null) {
  if (!panel || typeof matchMedia !== 'function' || matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  return getComputedStyle(panel).getPropertyValue('--_moves').trim() === '1';
}

export function AccordionItem({
  title,
  id,
  defaultOpen = false,
  open,
  onOpenChange,
  disabled = false,
  level = 3,
  children,
  className,
}: AccordionItemProps) {
  const autoId = useId();
  const itemId = id ?? autoId;
  const group = useContext(GroupContext);
  const [own, setOwn] = useState(defaultOpen);
  const isOpen = open ?? (group ? group.isOpen(itemId) : own);
  const panel = useRef<HTMLDivElement>(null);

  // The panel moves while it opens and closes. While it closes, the content stays until the movement ends.
  // Where nothing will move (no stylesheet, or the system asks for reduced motion) it opens and closes at once.
  const [was, setWas] = useState(isOpen);
  const [phase, setPhase] = useState<'opening' | 'closing' | null>(null);
  if (was !== isOpen) {
    setWas(isOpen);
    setPhase(moves(panel.current) ? (isOpen ? 'opening' : 'closing') : null);
  }
  const closing = phase === 'closing';

  // A closing panel is on its way out: keep the keyboard and screen readers out of it.
  useEffect(() => {
    if (panel.current) panel.current.inert = closing;
  }, [closing]);

  const Heading = `h${level}` as 'h2' | 'h3' | 'h4';
  const Icon = isOpen ? Minus : Plus;

  function toggle() {
    if (open === undefined) {
      if (group) group.toggle(itemId);
      else setOwn(!isOpen);
    }
    onOpenChange?.(!isOpen);
  }

  return (
    <div className={cx('lgd-accordion-item', className)}>
      <Heading className="lgd-accordion-item__heading">
        <button
          type="button"
          id={`${itemId}-trigger`}
          aria-expanded={isOpen}
          aria-controls={`${itemId}-panel`}
          disabled={disabled}
          className="lgd-accordion-item__trigger"
          onClick={toggle}
        >
          <span>{title}</span>
          <Icon aria-hidden="true" className="lgd-accordion-item__icon" />
        </button>
      </Heading>
      <div
        ref={panel}
        id={`${itemId}-panel`}
        role="region"
        aria-labelledby={`${itemId}-trigger`}
        hidden={!isOpen && !closing}
        data-phase={phase ?? undefined}
        className="lgd-accordion-item__panel"
        onAnimationEnd={(event) => {
          if (event.target === event.currentTarget) setPhase(null);
        }}
      >
        <div className="lgd-accordion-item__clip">
          <div className="lgd-accordion-item__content">{isOpen || closing ? children : null}</div>
        </div>
      </div>
    </div>
  );
}
