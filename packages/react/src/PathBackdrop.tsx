import { useRef, type CSSProperties } from 'react';
import { cx } from './cx';
import { useOffscreenPause } from './useOffscreenPause';

type Pattern = 'flow' | 'crossing' | 'waves' | 'orbits';

// Drawn in a 1200 by 600 box and scaled to cover the backdrop, cropping the edges, like a background image.
const WIDTH = 1200;
const HEIGHT = 600;
const round = (n: number) => Math.round(n * 10) / 10;

interface Line {
  d: string;
  /** 0 for the faintest line of the set, 1 for the strongest. */
  weight: number;
}

// A fan of curves that sweeps in from the left edge and out through the right.
function flow(): Line[] {
  const count = 36;
  return Array.from({ length: count }, (_, i) => ({
    d: `M-100 ${120 + i * 6}C${300 + i * 4} ${-80 + i * 8} ${700 - i * 6} ${640 - i * 5} ${WIDTH + 100} ${300 + i * 7}`,
    weight: i / (count - 1),
  }));
}

// Stacked lines that rise and fall, each a little out of step with the one above.
function waves(): Line[] {
  const count = 18;
  return Array.from({ length: count }, (_, i) => {
    const y0 = 60 + i * 28;
    const points: string[] = [];
    for (let x = -50; x <= WIDTH + 50; x += 25) {
      const y = y0 + 18 * Math.sin(x / 160 + i * 0.35) + 10 * Math.sin(x / 70 - i * 0.5);
      points.push(`${x} ${round(y)}`);
    }
    return { d: `M${points.join('L')}`, weight: i / (count - 1) };
  });
}

// Wide ellipses, one inside the next, around the calm centre.
function orbits(cx: number, cy: number): Line[] {
  const count = 20;
  return Array.from({ length: count }, (_, i) => {
    const rx = 120 + i * 44;
    const ry = round(rx * 0.42);
    return {
      d: `M${cx - rx} ${cy}A${rx} ${ry} 0 1 0 ${cx + rx} ${cy}A${rx} ${ry} 0 1 0 ${cx - rx} ${cy}`,
      weight: 1 - i / (count - 1),
    };
  });
}

/**
 * @purpose Fine curved lines that drift slowly behind a hero banner, drawn in the neutral line colour.
 * @category Layout
 * @use Behind a Hero, through its `backdrop` prop, when a screen wants calm movement without pixels. It suits the enterprise theme's smooth, quiet look.
 * @use Pick a `pattern`: flow, crossing, waves or orbits. All share the same colour, line weights and calm centre.
 * @use Elsewhere, as the first child of an element with `position: relative` and `isolation: isolate`.
 * @avoid Working screens of an app. Motion behind content is a distraction when people are scanning.
 * @avoid More than one backdrop on a screen, or a PathBackdrop and a DitherBackdrop together.
 * @avoid Tinting it. It draws only in the `border-strong` token, because colour in Legend UI always means something.
 * @a11y Decorative: the drawing is hidden from screen readers and ignores the pointer.
 * @a11y Holds still for people who ask for reduced motion, and pauses while it is off screen or the tab is hidden.
 * @a11y The lines fade out around `center`, so the text over them sits on plain page colour.
 * @example
 * <Hero
 *   title="Every resource gets an owner"
 *   backdrop={<PathBackdrop pattern="crossing" center={[0.3, 0.5]} />}
 * />
 * @mistake
 * // Two backdrops on one screen: the motion doubles and neither reads as calm.
 * <Hero title="Owners" backdrop={<><PathBackdrop /><DitherBackdrop /></>} />
 */
export interface PathBackdropProps {
  /**
   * The lines. Flow sweeps across, crossing sweeps both ways, waves rise and fall, orbits circle the centre.
   * @default "flow"
   */
  pattern?: Pattern;
  /**
   * Where the calm centre sits, from 0 to 1 across and down. Put it under the text.
   * @default [0.5, 0.5]
   */
  center?: readonly [number, number];
  className?: string;
}

export function PathBackdrop({ pattern = 'flow', center = [0.5, 0.5], className }: PathBackdropProps) {
  const svg = useRef<SVGSVGElement>(null);

  useOffscreenPause(svg);

  const [x, y] = center;
  const lines = pattern === 'waves' ? waves() : pattern === 'orbits' ? orbits(x * WIDTH, y * HEIGHT) : flow();
  const style = { '--_x': `${x * 100}%`, '--_y': `${y * 100}%` } as CSSProperties;

  const draw = (set: Line[], key: string) =>
    set.map((line, i) => (
      <path
        key={`${key}-${i}`}
        className="lgd-path-backdrop__line"
        d={line.d}
        pathLength={1}
        strokeOpacity={round(0.2 + line.weight * 0.6)}
        strokeWidth={round(0.5 + line.weight)}
        vectorEffect="non-scaling-stroke"
        // A steady spread of speeds and starting points, so the lines never move in step.
        style={{ '--_speed': 0.8 + ((i * 37) % 10) / 25, '--_phase': ((i * 53) % 100) / 100 } as CSSProperties}
      />
    ));

  return (
    <svg
      ref={svg}
      className={cx('lgd-path-backdrop', className)}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
      style={style}
    >
      {draw(lines, 'a')}
      {pattern === 'crossing' ? <g transform={`translate(${WIDTH} 0) scale(-1 1)`}>{draw(flow(), 'b')}</g> : null}
    </svg>
  );
}
