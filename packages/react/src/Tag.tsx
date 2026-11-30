import { X } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { cx } from './cx';

/**
 * @purpose A neutral label for a category, a filter or a key-value pair.
 * @category Display
 * @use Metadata that describes a thing: a region, a team, `cost-centre: payments`.
 * @use An applied filter, with `onRemove` to take it off.
 * @avoid Anything that needs doing. That is a Badge, and it has a tone.
 * @avoid Colour. Tags are always neutral, so they never compete with a Badge.
 * @avoid Long text. A tag is one or two words.
 * @a11y Plain text to a screen reader. With `onRemove`, the button is named "Remove" plus the tag's text.
 * @a11y The remove button's touch target reaches 44px.
 * @example
 * <Tag onRemove={() => removeFilter('region')}>eu-west-1</Tag>
 * @mistake
 * // A status in a Tag: it needs action, so it should be a Badge with a tone.
 * <Tag>Public</Tag>
 */
export interface TagProps {
  /** One or two words. */
  children: ReactNode;
  /** Shows a remove button and is called when it is pressed. */
  onRemove?: () => void;
  /** Accessible name of the remove button. Defaults to "Remove" plus the tag's text. */
  removeLabel?: string;
  className?: string;
}

export function Tag({ children, onRemove, removeLabel, className }: TagProps) {
  const name = removeLabel ?? `Remove ${typeof children === 'string' ? children : ''}`.trim();
  return (
    <span className={cx('lgd-tag', onRemove ? 'lgd-tag--removable' : null, className)}>
      <span className="lgd-tag__label">{children}</span>
      {onRemove ? (
        <button type="button" className="lgd-tag__remove" aria-label={name} onClick={onRemove}>
          <X aria-hidden="true" />
        </button>
      ) : null}
    </span>
  );
}
