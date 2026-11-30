import { MagnifyingGlass, X } from '@phosphor-icons/react';
import { useId, useRef } from 'react';
import { cx } from './cx';

/**
 * @purpose A search field with an icon and a clear button.
 * @category Inputs
 * @use Finding items in a list, a table or the whole product.
 * @use Filter as the person types with `onChange`; run a full search on Enter with `onSearch`.
 * @avoid Any other kind of text entry. Use Field.
 * @avoid A search that silently shows nothing. Say "No resources match" and offer to clear.
 * @a11y A `search` landmark named by its label, so screen-reader users can jump to it.
 * @a11y The label is the placeholder and the accessible name.
 * @a11y The clear button is a 44px target, appears only when there is text, and returns focus to the field.
 * @example
 * <SearchBar label="Search resources" value={query} onChange={setQuery} />
 * @mistake
 * // The label says nothing about what is being searched.
 * <SearchBar label="Search" value={query} onChange={setQuery} />
 */
export interface SearchBarProps {
  /** Says what is searched: "Search resources". Used as the placeholder and the accessible name. */
  label: string;
  /** The current query. */
  value: string;
  /** Called with the new query on every change, and with an empty string on clear. */
  onChange: (value: string) => void;
  /** Called with the query when the person presses Enter. */
  onSearch?: (value: string) => void;
  /**
   * Accessible name of the clear button.
   * @default "Clear search"
   */
  clearLabel?: string;
  className?: string;
}

export function SearchBar({ label, value, onChange, onSearch, clearLabel = 'Clear search', className }: SearchBarProps) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  return (
    <form
      role="search"
      aria-label={label}
      className={cx('lgd-search-bar', className)}
      onSubmit={(event) => {
        event.preventDefault();
        onSearch?.(value);
      }}
    >
      <MagnifyingGlass aria-hidden="true" className="lgd-search-bar__icon" />
      <label htmlFor={id} className="lgd-visually-hidden">
        {label}
      </label>
      <input
        ref={input}
        id={id}
        type="search"
        className="lgd-search-bar__input"
        placeholder={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {value ? (
        <button
          type="button"
          className="lgd-search-bar__clear"
          aria-label={clearLabel}
          onClick={() => {
            onChange('');
            input.current?.focus();
          }}
        >
          <X aria-hidden="true" />
        </button>
      ) : null}
    </form>
  );
}
