import { CaretRight } from '@phosphor-icons/react';
import { useId, useMemo, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { cx } from './cx';

/** One item in a TreeView. Items with `children` can be expanded. */
export interface TreeNode {
  id: string;
  label: string;
  /** A short caption at the end of the row: a count, a cost, a size. */
  meta?: string;
  children?: ReadonlyArray<TreeNode>;
}

interface Visible {
  node: TreeNode;
  parent: string | null;
  level: number;
  setSize: number;
  position: number;
}

/**
 * @purpose A nested list that people expand and collapse: accounts, regions, folders, resources.
 * @category Navigation
 * @use Data that really is a hierarchy, more than two levels deep, where people move up and down it.
 * @use With `onSelect` and `selected` when picking an item opens it somewhere else on the page.
 * @avoid Two levels or fewer. Use a RowList with Section headings.
 * @avoid Long flat lists. A tree hides items; search and a list find them faster.
 * @avoid Actions inside rows. Put them in the panel that shows the selected item.
 * @a11y A `tree` of `treeitem`s with `aria-level`, `aria-setsize` and `aria-posinset`, so each item is named by its own row. Tab reaches it once; the selected item takes focus first.
 * @a11y Up and Down move, Right opens or steps in, Left closes or steps out, Home and End jump, Enter and Space select, a letter jumps to the next item starting with it.
 * @a11y Open and closed show by the caret turning, and the selected item by a bar and weight as well as colour.
 * @example
 * <TreeView
 *   label="Resources by account"
 *   selected={id}
 *   onSelect={setId}
 *   defaultExpanded={['production']}
 *   items={[
 *     { id: 'production', label: 'production', children: [{ id: 'vol-0a31f2', label: 'vol-0a31f2', meta: '$412' }] },
 *   ]}
 * />
 * @mistake
 * // A tree with no label: a screen reader announces "tree" and nothing more.
 * <TreeView label="" items={items} />
 */
export interface TreeViewProps {
  /** Names the tree: "Resources by account". */
  label: string;
  /** The top-level items. Ids must be unique across the whole tree. */
  items: ReadonlyArray<TreeNode>;
  /** The id of the selected item. */
  selected?: string;
  /** Called with an item's id when the person picks it. Turns on selection. */
  onSelect?: (id: string) => void;
  /** Ids of the items that start open. */
  defaultExpanded?: ReadonlyArray<string>;
  className?: string;
}

export function TreeView({ label, items, selected, onSelect, defaultExpanded = [], className }: TreeViewProps) {
  const base = useId();
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(() => new Set(defaultExpanded));
  const [focused, setFocused] = useState<string | null>(null);

  // The items a person can reach right now, in reading order.
  const visible = useMemo(() => {
    const out: Visible[] = [];
    const walk = (nodes: ReadonlyArray<TreeNode>, parent: string | null, level: number) => {
      nodes.forEach((node, index) => {
        out.push({ node, parent, level, setSize: nodes.length, position: index + 1 });
        if (node.children?.length && expanded.has(node.id)) walk(node.children, node.id, level + 1);
      });
    };
    walk(items, null, 1);
    return out;
  }, [items, expanded]);

  const isVisible = (id: string | null | undefined) => !!id && visible.some((item) => item.node.id === id);
  // Tab lands on the item last focused, else the selected one, else the first.
  const tabStop = isVisible(focused) ? focused : isVisible(selected) ? selected : visible[0]?.node.id;
  const domId = (id: string) => `${base}-${id}`;

  const focus = (id: string) => {
    setFocused(id);
    document.getElementById(domId(id))?.focus();
  };
  const toggle = (id: string) =>
    setExpanded((now) => {
      const next = new Set(now);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const activate = (node: TreeNode) => {
    onSelect?.(node.id);
    if (node.children?.length) toggle(node.id);
  };

  function onKeyDown(event: KeyboardEvent) {
    const index = visible.findIndex((item) => item.node.id === tabStop);
    const item = visible[index];
    if (!item) return;
    const { node } = item;
    const hasChildren = !!node.children?.length;
    const isOpen = expanded.has(node.id);
    let handled = true;
    switch (event.key) {
      case 'ArrowDown':
        if (index < visible.length - 1) focus(visible[index + 1].node.id);
        break;
      case 'ArrowUp':
        if (index > 0) focus(visible[index - 1].node.id);
        break;
      case 'Home':
        focus(visible[0].node.id);
        break;
      case 'End':
        focus(visible[visible.length - 1].node.id);
        break;
      case 'ArrowRight':
        if (hasChildren && !isOpen) toggle(node.id);
        else if (hasChildren) focus(node.children![0].id);
        break;
      case 'ArrowLeft':
        if (hasChildren && isOpen) toggle(node.id);
        else if (item.parent) focus(item.parent);
        break;
      case 'Enter':
      case ' ':
        activate(node);
        break;
      default: {
        // Type a letter to jump to the next item that starts with it.
        if (event.key.length === 1 && /\S/.test(event.key) && !event.ctrlKey && !event.metaKey && !event.altKey) {
          const letter = event.key.toLowerCase();
          const order = [...visible.slice(index + 1), ...visible.slice(0, index + 1)];
          const match = order.find((candidate) => candidate.node.label.toLowerCase().startsWith(letter));
          if (match) focus(match.node.id);
        } else {
          handled = false;
        }
      }
    }
    if (handled) event.preventDefault();
  }

  return (
    // A flat tree: every visible item is a sibling, and aria-level carries the nesting. An item then holds
    // only its own row, so its accessible name is exactly what is on screen.
    <ul role="tree" aria-label={label} className={cx('lgd-tree', className)} onKeyDown={onKeyDown}>
      {visible.map(({ node, level, setSize, position }) => {
        const hasChildren = !!node.children?.length;
        const isOpen = hasChildren && expanded.has(node.id);
        return (
          <li
            key={node.id}
            id={domId(node.id)}
            role="treeitem"
            aria-level={level}
            aria-setsize={setSize}
            aria-posinset={position}
            aria-expanded={hasChildren ? isOpen : undefined}
            aria-selected={onSelect ? node.id === selected : undefined}
            tabIndex={node.id === tabStop ? 0 : -1}
            className="lgd-tree__item"
            style={{ '--lgd-tree-depth': level - 1 } as CSSProperties}
            onFocus={() => setFocused(node.id)}
            onClick={() => {
              focus(node.id);
              activate(node);
            }}
          >
            <span className="lgd-tree__indent" />
            {hasChildren ? <CaretRight aria-hidden="true" className="lgd-tree__caret" /> : <span className="lgd-tree__caret" />}
            <span className="lgd-tree__label">{node.label}</span>
            {node.meta ? <span className="lgd-tree__meta lgd-tabular">{node.meta}</span> : null}
          </li>
        );
      })}
    </ul>
  );
}
