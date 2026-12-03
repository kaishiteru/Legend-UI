import { useEffect, useId, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { Button } from './Button';
import { FieldMessage } from './Field';
import { cx } from './cx';

/** One line drawn without lifting: points from 0 to 1 across and down the pad, so it redraws at any size. */
export type Stroke = ReadonlyArray<readonly [x: number, y: number]>;

/**
 * @purpose An area to draw on with a finger, a pen or a mouse: a signature, a mark on a picture, a gesture.
 * @category Inputs
 * @use A drawn signature, with a typed name beside it as the other way to sign.
 * @use Marking up what is shown behind it, passed as `children`: circling part of a screenshot or a chart.
 * @avoid The only way to give an answer. Drawing can't be done from a keyboard, so always pass `alternative`.
 * @avoid Text. If it can be typed, use a Field.
 * @a11y The pad is named by `label` and says in words whether anything is drawn. Clear is a real button.
 * @a11y Drawing needs a pointer, so `alternative` is where the keyboard and screen reader route goes: a Field, a Checkbox or a Menu that gives the same input.
 * @a11y Lines use the text colour, so they hold their contrast in dark and light.
 * @example
 * <SketchPad label="Signature" onChange={setStrokes} alternative={<Checkbox label="Use my typed name as my signature" />} />
 * @mistake
 * // A signature pad with no other way to sign: nobody on a keyboard can finish the form.
 * <SketchPad label="Signature" onChange={setStrokes} />
 */
export interface SketchPadProps {
  /** Names the pad. Always shown. */
  label: string;
  /** Called with every stroke drawn so far, after each one and after Clear. */
  onChange?: (strokes: Stroke[]) => void;
  /** Strokes to start with, such as a drawing saved earlier. */
  defaultValue?: ReadonlyArray<Stroke>;
  /** Another way to give the same input without drawing. Shown under the pad. */
  alternative?: ReactNode;
  /** Shown behind the drawing: a picture or a layout to mark up. */
  children?: ReactNode;
  /**
   * The Clear button's text.
   * @default "Clear"
   */
  clearLabel?: string;
  /** Help that stays visible under the pad. */
  hint?: ReactNode;
  /** What is wrong and how to fix it. Replaces the hint. */
  error?: ReactNode;
  /**
   * Stops drawing and disables Clear.
   * @default false
   */
  disabled?: boolean;
  className?: string;
}

export function SketchPad({ label, onChange, defaultValue, alternative, children, clearLabel = 'Clear', hint, error, disabled = false, className }: SketchPadProps) {
  const labelId = useId();
  const messageId = useId();
  const canvas = useRef<HTMLCanvasElement>(null);
  const drawing = useRef<Array<[number, number]> | null>(null);
  const [strokes, setStrokes] = useState<Stroke[]>(() => [...(defaultValue ?? [])]);

  // Redraw everything whenever the strokes or the pad's size change. Sizes are in device pixels, so lines stay sharp.
  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    const paint = () => {
      let context: CanvasRenderingContext2D | null = null;
      try {
        context = element.getContext('2d');
      } catch {
        // No canvas here, as in a test. The strokes are still kept and reported.
      }
      if (!context) return;
      const box = element.getBoundingClientRect();
      const ratio = window.devicePixelRatio || 1;
      element.width = Math.max(1, Math.round(box.width * ratio));
      element.height = Math.max(1, Math.round(box.height * ratio));
      context.lineWidth = 2 * ratio;
      context.lineCap = 'round';
      context.lineJoin = 'round';
      context.strokeStyle = getComputedStyle(element).color;
      for (const stroke of [...strokes, ...(drawing.current ? [drawing.current] : [])]) {
        context.beginPath();
        stroke.forEach(([x, y], index) => (index === 0 ? context!.moveTo(x * element.width, y * element.height) : context!.lineTo(x * element.width, y * element.height)));
        // A tap leaves a dot.
        if (stroke.length === 1) context.lineTo(stroke[0][0] * element.width + 0.1, stroke[0][1] * element.height);
        context.stroke();
      }
    };
    paint();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(paint);
    observer.observe(element);
    return () => observer.disconnect();
  }, [strokes]);

  const point = (event: PointerEvent<HTMLCanvasElement>): [number, number] => {
    const box = event.currentTarget.getBoundingClientRect();
    const clamp = (value: number) => Math.min(1, Math.max(0, value));
    return [clamp((event.clientX - box.left) / (box.width || 1)), clamp((event.clientY - box.top) / (box.height || 1))];
  };

  function finish() {
    if (!drawing.current) return;
    const next = [...strokes, drawing.current];
    drawing.current = null;
    setStrokes(next);
    onChange?.(next);
  }

  return (
    <div className={cx('lgd-field lgd-sketch-pad', className)}>
      <div className="lgd-sketch-pad__head">
        <span id={labelId} className="lgd-field__label">
          {label}
        </span>
        <Button
          size="sm"
          kind="quiet"
          disabled={disabled || strokes.length === 0}
          onClick={() => {
            setStrokes([]);
            onChange?.([]);
          }}
        >
          {clearLabel} <span className="lgd-visually-hidden">{label}</span>
        </Button>
      </div>
      <div className={cx('lgd-sketch-pad__area', error ? 'lgd-sketch-pad__area--invalid' : null, disabled && 'lgd-sketch-pad__area--disabled')}>
        {children ? <div className="lgd-sketch-pad__behind">{children}</div> : null}
        <canvas
          ref={canvas}
          role="img"
          aria-labelledby={labelId}
          aria-describedby={messageId}
          className="lgd-sketch-pad__canvas"
          onPointerDown={(event) => {
            if (disabled) return;
            event.currentTarget.setPointerCapture?.(event.pointerId);
            drawing.current = [point(event)];
          }}
          onPointerMove={(event) => {
            if (!drawing.current) return;
            drawing.current.push(point(event));
            // Repaint by nudging state only at the end; while drawing, paint the new segment straight away.
            const element = event.currentTarget;
            const context = element.getContext?.('2d');
            const line = drawing.current;
            if (context && line.length > 1) {
              const [fromX, fromY] = line[line.length - 2];
              const [toX, toY] = line[line.length - 1];
              context.beginPath();
              context.moveTo(fromX * element.width, fromY * element.height);
              context.lineTo(toX * element.width, toY * element.height);
              context.stroke();
            }
          }}
          onPointerUp={finish}
          onPointerCancel={finish}
        />
      </div>
      <p id={messageId} className="lgd-sketch-pad__state" aria-live="polite">
        {strokes.length === 0 ? 'Nothing drawn yet.' : `${strokes.length} ${strokes.length === 1 ? 'line' : 'lines'} drawn.`}
      </p>
      <FieldMessage id={`${messageId}-help`} hint={hint} error={error} />
      {alternative ? <div className="lgd-sketch-pad__alternative">{alternative}</div> : null}
    </div>
  );
}
