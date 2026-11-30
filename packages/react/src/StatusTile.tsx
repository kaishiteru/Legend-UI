import { useId, type ReactNode } from 'react';
import { cx } from './cx';

const STATUS = { neutral: 'healthy', caution: 'needs a look', critical: 'critical' } as const;

/**
 * @purpose One unit in the rack: a 48px tile whose border shows its health.
 * @category Display
 * @use Many similar things whose health you scan at once: hosts, volumes, jobs.
 * @use Inside a TileGroup, which names the bay the tiles belong to.
 * @avoid A single status. Use a Badge or plain text.
 * @avoid More than three characters inside a tile.
 * @avoid Green tiles for healthy. Healthy is neutral, so the rack stays calm until something is wrong.
 * @a11y Health is shown by border style as well as colour: thin solid is healthy, dashed needs a look, heavy solid is critical.
 * @a11y Named "label, status", for example "db-07, critical". Override the status words with `status`.
 * @a11y With `onPress` it is a button; without, an image.
 * @example
 * <StatusTile label="db-07" tone="critical" onPress={() => open('db-07')}>07</StatusTile>
 * @mistake
 * // Colour alone, set by hand, and no name for a screen reader.
 * <div className="tile" style={{ borderColor: 'red' }}>07</div>
 */
export interface StatusTileProps {
  /** Names the unit: "db-07". */
  label: string;
  /**
   * Health. `neutral` is healthy.
   * @default "neutral"
   */
  tone?: 'neutral' | 'caution' | 'critical';
  /** Words for the health, read after the label. Defaults to "healthy", "needs a look" or "critical". */
  status?: string;
  /** Makes the tile a button. */
  onPress?: () => void;
  /** Up to three characters shown in the tile. */
  children?: ReactNode;
  className?: string;
}

export function StatusTile({ label, tone = 'neutral', status, onPress, children, className }: StatusTileProps) {
  const name = `${label}, ${status ?? STATUS[tone]}`;
  const classes = cx('lgd-status-tile', `lgd-status-tile--${tone}`, className);
  if (onPress) {
    return (
      <button type="button" className={classes} aria-label={name} onClick={onPress}>
        {children}
      </button>
    );
  }
  return (
    <span role="img" aria-label={name} className={classes}>
      {children}
    </span>
  );
}

/**
 * @purpose A labelled bay of StatusTiles.
 * @category Display
 * @use Grouping tiles by something real: a region, a cluster, a team.
 * @avoid Grouping by health. The border already shows it, and position should stay stable.
 * @a11y A group named by its visible label.
 * @example
 * <TileGroup label="eu-west-1">
 *   <StatusTile label="db-01">01</StatusTile>
 *   <StatusTile label="db-02" tone="caution">02</StatusTile>
 * </TileGroup>
 * @mistake
 * // Tiles re-sorted by health on every refresh: nothing stays where the eye left it.
 * <TileGroup label="Critical first">{tiles.sort(byHealth)}</TileGroup>
 */
export interface TileGroupProps {
  /** Names the bay. */
  label: ReactNode;
  /** StatusTiles. */
  children: ReactNode;
  className?: string;
}

export function TileGroup({ label, children, className }: TileGroupProps) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className={cx('lgd-tile-group', className)}>
      <p id={id} className="lgd-tile-group__label">
        {label}
      </p>
      <div className="lgd-tile-group__tiles">{children}</div>
    </div>
  );
}
