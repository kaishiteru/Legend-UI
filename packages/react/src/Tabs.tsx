import { useRef, type KeyboardEvent, type ReactNode } from 'react';
import { cx } from './cx';
import { useSelectionMark } from './useSelectionMark';

/**
 * @purpose Switches between sections of a screen. Pair each tab with a TabPanel.
 * @category Navigation
 * @use Peer sections that each have their own content: Overview, Evidence, History.
 * @avoid Steps in a flow. Tabs do not imply an order.
 * @avoid Two or three short filter options. Use Segments.
 * @use `kind="contained"` inside a card or panel, where an underline would clash with the card's own edges.
 * @a11y A tablist: Tab reaches the selected tab, arrow keys, Home and End move between tabs.
 * @a11y The selected tab uses `action-text` and an underline, never colour alone.
 * @a11y Scrolls sideways at 320px rather than wrapping or shrinking.
 * @a11y The underline or outline slides to the new tab. It jumps instead when the system asks for reduced motion.
 * @a11y `kind="contained"` draws the tabs inside an outlined box; the selected tab gets a full outline instead of an underline.
 * @example
 * <Tabs
 *   id="resource"
 *   label="Resource"
 *   items={[{ value: 'evidence', label: 'Evidence' }, { value: 'history', label: 'History' }]}
 *   value={tab}
 *   onChange={setTab}
 * />
 * <TabPanel tabsId="resource" value="evidence" selected={tab === 'evidence'}>...</TabPanel>
 * <TabPanel tabsId="resource" value="history" selected={tab === 'history'}>...</TabPanel>
 * @mistake
 * // Tabs with no TabPanels: a screen reader is told about panels that do not exist.
 * <Tabs id="resource" label="Resource" items={items} value={tab} onChange={setTab} />
 * {tab === 'evidence' && <div>...</div>}
 */
export interface TabsProps {
  /** Shared by the tabs and their TabPanels to link them. */
  id: string;
  /** Accessible name for the tab list. */
  label: string;
  /** The tabs, in order. */
  items: ReadonlyArray<{ value: string; label: string }>;
  /** The selected tab's value. */
  value: string;
  /** Called with the newly selected value. */
  onChange: (value: string) => void;
  /**
   * `underline` sits on a hairline; `contained` sits in an outlined box.
   * @default "underline"
   */
  kind?: 'underline' | 'contained';
  className?: string;
}

export function Tabs({ id, label, items, value, onChange, kind = 'underline', className }: TabsProps) {
  const list = useRef<HTMLDivElement>(null);
  useSelectionMark(list, '[aria-selected="true"]', value);

  function onKeyDown(event: KeyboardEvent) {
    const index = items.findIndex((item) => item.value === value);
    const next =
      event.key === 'ArrowRight'
        ? (index + 1) % items.length
        : event.key === 'ArrowLeft'
          ? (index - 1 + items.length) % items.length
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? items.length - 1
              : -1;
    if (next < 0) return;
    event.preventDefault();
    onChange(items[next].value);
    list.current?.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus();
  }

  return (
    <div ref={list} role="tablist" aria-label={label} className={cx('lgd-tabs', kind === 'contained' && 'lgd-tabs--contained', className)} onKeyDown={onKeyDown}>
      <span aria-hidden="true" className="lgd-tabs__mark" />
      {items.map((item) => {
        const selected = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            id={`${id}-tab-${item.value}`}
            aria-controls={`${id}-panel-${item.value}`}
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            className="lgd-tab"
            onClick={() => onChange(item.value)}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

/**
 * @purpose The content that belongs to one tab.
 * @category Navigation
 * @use One per tab, with the same `tabsId` as the Tabs and the tab's `value`.
 * @avoid Use without Tabs.
 * @a11y A `tabpanel` named by its tab. Hidden panels stay in the page so `aria-controls` always resolves.
 * @a11y Focusable, so keyboard users can move from the tab straight into the content.
 * @example
 * <TabPanel tabsId="resource" value="history" selected={tab === 'history'}>
 *   <LeadList>...</LeadList>
 * </TabPanel>
 * @mistake
 * // A different id from the Tabs: the panel is no longer linked to its tab.
 * <TabPanel tabsId="other" value="history" selected>...</TabPanel>
 */
export interface TabPanelProps {
  /** The `id` of the Tabs this panel belongs to. */
  tabsId: string;
  /** The `value` of the tab this panel belongs to. */
  value: string;
  /** Whether this panel's tab is selected. */
  selected: boolean;
  children: ReactNode;
  className?: string;
}

export function TabPanel({ tabsId, value, selected, children, className }: TabPanelProps) {
  return (
    <div
      role="tabpanel"
      id={`${tabsId}-panel-${value}`}
      aria-labelledby={`${tabsId}-tab-${value}`}
      hidden={!selected}
      tabIndex={0}
      className={cx('lgd-tab-panel', className)}
    >
      {selected ? children : null}
    </div>
  );
}
