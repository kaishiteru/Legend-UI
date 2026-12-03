import { useEffect, useId, useRef, useState } from 'react';
import { Button } from './Button';
import { cx } from './cx';

/**
 * @purpose Shows code or a command in a box, with a name, a way to copy it and marks on the lines that matter.
 * @category Display
 * @use A command to run, a config file, a policy, a log excerpt: anything a person reads character by character or copies.
 * @use Two of them, labelled "Before" and "After", to show a change. Mark the lines that differ with `marked`.
 * @avoid Code inside a sentence. Use a `code` element.
 * @avoid A whole file a person will work in. Open it in a Sheet, or link to it with a FileCard.
 * @avoid Syntax colours. Legend's four colours have fixed meanings; structure is shown by indentation.
 * @a11y A figure named by `label`. Long lines wrap by default, so nothing scrolls sideways on a phone; with `wrap={false}` the code scrolls and the scroll area can be reached and scrolled from the keyboard.
 * @a11y A marked line is shown by a bar and a pointer in the gutter as well as by weight, and is read as "changed".
 * @a11y Copy says "Copied" in its own text and to screen readers, with no toast.
 * @example
 * <CodeBlock label="After" language="JSON" marked={[3]} code={policy} />
 * @mistake
 * // A bare pre in a Card: long lines push the page sideways on a phone, and there is no way to copy.
 * <Card><pre>{policy}</pre></Card>
 */
export interface CodeBlockProps {
  /** Names the code: a file name, "Before", "The command to run". Shown above it. */
  label: string;
  /** The code, with its own line breaks and indentation. */
  code: string;
  /** What kind of code it is, written out: "JSON", "Terraform", "Shell". */
  language?: string;
  /** The lines to mark as the ones that matter, counting from 1. */
  marked?: ReadonlyArray<number>;
  /**
   * Wraps long lines. Turn it off for code where a wrapped line would mislead, such as a table of output.
   * @default true
   */
  wrap?: boolean;
  /**
   * Shows the Copy button.
   * @default true
   */
  copy?: boolean;
  className?: string;
}

export function CodeBlock({ label, code, language, marked = [], wrap = true, copy = true, className }: CodeBlockProps) {
  const labelId = useId();
  const [copied, setCopied] = useState<'no' | 'yes' | 'failed'>('no');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied('yes');
    } catch {
      setCopied('failed');
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied('no'), 4000);
  }

  const lines = code.replace(/\n$/, '').split('\n');
  return (
    <figure className={cx('lgd-code-block', className)} aria-labelledby={labelId}>
      <figcaption className="lgd-code-block__head">
        <span id={labelId} className="lgd-code-block__label">
          {label}
        </span>
        {language ? <span className="lgd-code-block__language">{language}</span> : null}
        {copy ? (
          <Button size="sm" className="lgd-code-block__copy" onClick={copyCode}>
            {copied === 'yes' ? 'Copied' : 'Copy'} <span className="lgd-visually-hidden">{label}</span>
          </Button>
        ) : null}
      </figcaption>
      {/* A scrolling area needs to be reachable from the keyboard; a wrapping one does not scroll. */}
      <pre className={cx('lgd-code-block__pre', !wrap && 'lgd-code-block__pre--scroll')} tabIndex={wrap ? undefined : 0} role={wrap ? undefined : 'region'} aria-labelledby={wrap ? undefined : labelId}>
        <code>
          {lines.map((line, index) => {
            const isMarked = marked.includes(index + 1);
            return (
              <span key={index} className={cx('lgd-code-block__line', isMarked && 'lgd-code-block__line--marked')}>
                {isMarked ? <span className="lgd-visually-hidden">Changed: </span> : null}
                {line}
                {'\n'}
              </span>
            );
          })}
        </code>
      </pre>
      <span className="lgd-visually-hidden" role="status">
        {copied === 'yes' ? `${label} copied` : ''}
      </span>
      {copied === 'failed' ? <p className="lgd-code-block__failed">Copying was blocked. Select the code and copy it by hand.</p> : null}
    </figure>
  );
}
