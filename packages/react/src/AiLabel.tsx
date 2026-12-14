import { cx } from './cx';

/**
 * @purpose Marks content as written by AI: a small chip with the letters "AI".
 * @category AI
 * @use Beside the heading of any AI-written suggestion, summary, explanation or draft.
 * @use Together with the sources and the confidence of what it labels.
 * @avoid Content a person wrote or a rule computed.
 * @avoid As a button or a brand mark. It is a label, nothing more.
 * @a11y Reads as "AI generated" to a screen reader.
 * @a11y Neutral colour: orange is kept for things you can press.
 * @a11y As tall as the AI mark beside a chat message, so the two line up in a message head.
 * @example
 * <h2>Suggested owner <AiLabel /></h2>
 * @mistake
 * // AI text with no label, so it reads as fact.
 * <h2>Owner</h2>
 * <p>{aiGuess.name}</p>
 */
export interface AiLabelProps {
  className?: string;
}

export function AiLabel({ className }: AiLabelProps) {
  return (
    <span className={cx('lgd-ai-label', className)}>
      AI<span className="lgd-visually-hidden"> generated</span>
    </span>
  );
}
